"""Opt-in, loopback-only code execution for the Knowledge learning editor.

Runs submitted programs inside short-lived, restricted Docker containers. No
native host interpreter fallback. Never expose this service to the internet.
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import selectors
import select
import shutil
import socket
import stat
import subprocess
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "127.0.0.1"
PORT = 8787
ORIGINS = frozenset({"http://127.0.0.1:8080", "http://localhost:8080"})
MAX_CODE = 8192
MAX_INPUT = 4096
MAX_BODY = 98304
MAX_OUTPUT = 16384
RUN_LIMIT = 2
RUN_TIMEOUT = 35
PYTHON = "python@sha256:fd95fa221297a88e1cf49c55ec1828edd7c5a428187e67b5d1805692d11588db"
RUST = "rust@sha256:57d415bbd61ce11e2d5f73de068103c7bd9f3188dc132c97cef4a8f62989e944"
GO = "golang@sha256:29d97266c1d341b7424e2f5085440b74654ae0b61ecdba206bc12d6264844e21"
NODE = "node@sha256:557e52a0fcb928ee113df7e1fb5d4f60c1341dbda53f55e3d815ca10807efdce"
BASH = "bash@sha256:9618063e12f983aa9994780f5f01098e79112e1430d764d2cf4544417b78741f"
SQL = """import sqlite3
from pathlib import Path
connection = sqlite3.connect(':memory:')
source = Path('/tmp/main.sql').read_text()
buffer = ''
for character in source:
    buffer += character
    if character == ';' and sqlite3.complete_statement(buffer):
        cursor = connection.execute(buffer)
        if cursor.description:
            print('  |  '.join(column[0] for column in cursor.description))
            for index, row in enumerate(cursor):
                if index >= 200:
                    print('… row limit reached')
                    break
                print('  |  '.join('NULL' if item is None else str(item) for item in row))
        else:
            print('Statement completed.')
        buffer = ''
if buffer.strip():
    cursor = connection.execute(buffer)
    if cursor.description:
        print('  |  '.join(column[0] for column in cursor.description))
        for index, row in enumerate(cursor):
            if index >= 200:
                print('… row limit reached')
                break
            print('  |  '.join('NULL' if item is None else str(item) for item in row))
connection.close()
"""
LANGUAGES = {
    "python": (PYTHON, "main.py", "exec python -I -u /tmp/main.py < /tmp/input"),
    "rust": (RUST, "main.rs", "rustc --edition=2021 -C debuginfo=0 /tmp/main.rs -o /tmp/main && exec /tmp/main < /tmp/input"),
    "go": (GO, "main.go", "export GOCACHE=/tmp/gocache GOPATH=/tmp/gopath GO111MODULE=off GOTOOLCHAIN=local GOPROXY=off GOSUMDB=off GOMAXPROCS=2 CGO_ENABLED=0; exec go run /tmp/main.go < /tmp/input"),
    "typescript": (NODE, "main.ts", "exec node --disable-warning=ExperimentalWarning --experimental-transform-types /tmp/main.ts < /tmp/input"),
    "javascript": (NODE, "main.js", "exec node /tmp/main.js < /tmp/input"),
    "bash": (BASH, "main.sh", "exec bash --noprofile --norc /tmp/main.sh < /tmp/input"),
    "sql": (PYTHON, "main.sql", "exec python -I -u -c " + "'" + SQL.replace("'", "'\"'\"'") + "'"),
}


def docker_command() -> list[str] | None:
    executable = shutil.which("docker")
    if not executable or os.name != "posix":
        return None
    sockets = [Path("/var/run/docker.sock"), Path.home() / ".docker/run/docker.sock", Path(f"/run/user/{os.getuid()}/docker.sock")]
    for path in sockets:
        try:
            if stat.S_ISSOCK(path.stat().st_mode):
                return [executable, "--host", f"unix://{path}"]
        except OSError:
            continue
    return None


def validate_payload(value: object) -> tuple[str, str, str]:
    if not isinstance(value, dict) or set(value) - {"language", "code", "input"}:
        raise ValueError("Expected only language, code and optional input.")
    language = value.get("language")
    code = value.get("code")
    stdin = value.get("input", "")
    if not isinstance(language, str) or language not in LANGUAGES:
        raise ValueError("Unsupported language.")
    if not isinstance(code, str) or not isinstance(stdin, str):
        raise ValueError("Code and input must be strings.")
    if len(code.encode("utf-8")) > MAX_CODE or len(stdin.encode("utf-8")) > MAX_INPUT:
        raise ValueError("Code or input exceeds the lesson limits (8 KiB code, 4 KiB input). No code was run.")
    return language, code, stdin


def make_command(docker: list[str], language: str, name: str) -> list[str]:
    image, filename, execution = LANGUAGES[language]
    bootstrap = "set -eu; IFS= read -r source; IFS= read -r input; "
    bootstrap += f"printf '%s' \"$source\" | base64 -d > /tmp/{filename}; "
    bootstrap += "printf '%s' \"$input\" | base64 -d > /tmp/input; "
    bootstrap += execution
    return [*docker, "run", "--rm", "--interactive", "--name", name,
            "--pull=never", "--network=none", "--read-only", "--cap-drop=ALL",
            "--security-opt=no-new-privileges", "--user=65534:65534", "--init",
            "--pids-limit=96", "--memory=768m", "--memory-swap=768m", "--cpus=1.0",
            "--log-driver=none", "--ulimit=nofile=128:128", "--stop-timeout=1",
            "--tmpfs=/tmp:rw,exec,nosuid,nodev,size=256m,mode=1777", "--workdir=/tmp",
            "--env=HOME=/tmp", "--env=TMPDIR=/tmp", "--entrypoint=/bin/sh", image,
            "-c", "exec timeout 30s /bin/sh -c " + "'" + bootstrap.replace("'", "'\"'\"'") + "'"]


def sanitized_env() -> dict[str, str]:
    return {key: os.environ[key] for key in ("PATH", "HOME", "USER", "LANG", "LC_ALL", "TMPDIR") if key in os.environ}


def bounded_output(chunks: dict[str, bytearray]) -> tuple[dict[str, str], bool]:
    output = {}
    remaining = MAX_OUTPUT
    clipped = False
    for key, value in chunks.items():
        encoded = value.decode("utf-8", errors="replace").encode("utf-8")
        if len(encoded) > remaining:
            clipped = True
        output[key] = encoded[:remaining].decode("utf-8", errors="ignore")
        remaining -= len(output[key].encode("utf-8"))
    return output, clipped


def run_program(language: str, code: str, stdin: str, cancelled=lambda: False) -> tuple[int, dict]:
    docker = docker_command()
    if docker is None:
        return 503, {"stdout": "", "stderr": "", "exitCode": None, "message": "Docker's local Unix socket is unavailable. No code ran; native host execution is disabled."}
    name = f"knowledge-shell-{uuid.uuid4().hex}"
    command = make_command(docker, language, name)
    payload = base64.b64encode(code.encode()) + b"\n" + base64.b64encode(stdin.encode()) + b"\n"
    chunks = {"stdout": bytearray(), "stderr": bytearray()}
    total = 0
    reason = None
    process = None
    selector = selectors.DefaultSelector()
    env = sanitized_env()
    try:
        process = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, start_new_session=True)
        for stream, label in ((process.stdout, "stdout"), (process.stderr, "stderr")):
            os.set_blocking(stream.fileno(), False)
            selector.register(stream, selectors.EVENT_READ, label)
        os.set_blocking(process.stdin.fileno(), False)
        selector.register(process.stdin, selectors.EVENT_WRITE, "stdin")
        written = 0
        deadline = time.monotonic() + RUN_TIMEOUT
        while selector.get_map():
            if cancelled():
                reason = "Execution cancelled."
                break
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                reason = "Execution timed out."
                break
            for key, _event in selector.select(min(remaining, 0.3)):
                stream = key.fileobj
                label = key.data
                if label == "stdin":
                    try:
                        written += os.write(stream.fileno(), payload[written:written + 4096])
                    except BrokenPipeError:
                        written = len(payload)
                    except BlockingIOError:
                        continue
                    if written >= len(payload):
                        selector.unregister(stream)
                        stream.close()
                else:
                    try:
                        data = os.read(stream.fileno(), 4096)
                    except BlockingIOError:
                        continue
                    if not data:
                        selector.unregister(stream)
                        stream.close()
                        continue
                    room = MAX_OUTPUT - total
                    chunks[label].extend(data[:room])
                    total += min(len(data), room)
                    if len(data) > room or total >= MAX_OUTPUT:
                        reason = "Output limit reached."
                        break
            if reason:
                break
        if not reason:
            try:
                process.wait(timeout=max(0.1, deadline - time.monotonic()))
            except subprocess.TimeoutExpired:
                reason = "Execution timed out."
        status = process.returncode if not reason else None
        if status == 124:
            reason = "Execution timed out."
        if status == 125:
            reason = "The pinned local image or sandbox is unavailable. No native fallback was attempted. See setup instructions."
        result, clipped = bounded_output(chunks)
        if clipped:
            reason = reason or "Output limit reached."
        result.update(exitCode=status, message=reason or f"Exit code {status}.")
        return (503 if status == 125 else 200), result
    except OSError:
        return 503, {"stdout": "", "stderr": "", "exitCode": None, "message": "Could not start the local Docker sandbox. No code ran on the host."}
    finally:
        selector.close()
        if process is not None:
            if process.poll() is None:
                process.kill()
                try:
                    process.wait(timeout=2)
                except subprocess.TimeoutExpired:
                    pass
            for stream in (process.stdin, process.stdout, process.stderr):
                if stream is not None and not stream.closed:
                    stream.close()
            try:
                subprocess.run([*docker, "rm", "--force", name], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=4, env=env, check=False)
            except (OSError, subprocess.TimeoutExpired):
                pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    workers = threading.BoundedSemaphore(RUN_LIMIT)
    connections = threading.BoundedSemaphore(8)

    def get_request(self):
        connection, address = super().get_request()
        connection.settimeout(8)
        return connection, address

    def process_request(self, request, client_address):
        if not self.connections.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self.connections.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.connections.release()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"
    server_version = "KnowledgeRunner/1"

    def log_message(self, format, *args):
        return

    def trusted(self) -> bool:
        return self.client_address[0] == HOST and self.headers.get("Host") in {f"127.0.0.1:{PORT}", f"localhost:{PORT}"} and self.headers.get("Origin") in ORIGINS

    def reply(self, status: int, body: dict, cors: bool = True):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Connection", "close")
        if cors and self.trusted():
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Vary", "Origin")
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError, socket.timeout):
            pass

    def do_OPTIONS(self):
        if self.path != "/run" or not self.trusted() or self.headers.get("Access-Control-Request-Method") != "POST":
            self.reply(403, {"message": "Origin not allowed."}, cors=False)
            return
        requested = {item.strip().lower() for item in self.headers.get("Access-Control-Request-Headers", "").split(",") if item.strip()}
        if requested - {"content-type"}:
            self.reply(403, {"message": "Headers not allowed."}, cors=False)
            return
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
        self.send_header("Access-Control-Allow-Methods", "POST")
        self.send_header("Access-Control-Allow-Headers", "content-type")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Vary", "Origin")
        self.send_header("Content-Length", "0")
        self.send_header("Connection", "close")
        self.end_headers()

    def do_GET(self):
        self.reply(405, {"message": "Use POST /run."})

    def disconnected(self) -> bool:
        try:
            readable, _, _ = select.select([self.connection], [], [], 0)
            if not readable:
                return False
            return self.connection.recv(1, socket.MSG_PEEK | socket.MSG_DONTWAIT) == b""
        except (OSError, ValueError):
            return True

    def do_POST(self):
        if self.path != "/run" or not self.trusted():
            self.reply(403, {"message": "Origin not allowed."}, cors=False)
            return
        if self.headers.get("Transfer-Encoding") or self.headers.get_content_type() != "application/json":
            self.reply(415, {"message": "Only fixed-length application/json requests are accepted."})
            return
        try:
            size = int(self.headers["Content-Length"])
            if not 0 < size <= MAX_BODY:
                raise ValueError("Body exceeds permitted size.")
            language, code, stdin = validate_payload(json.loads(self.rfile.read(size)))
        except (ValueError, TypeError, KeyError, UnicodeError, socket.timeout) as error:
            self.reply(400, {"message": str(error) or "Invalid request."})
            return
        if not self.server.workers.acquire(blocking=False):
            self.reply(429, {"message": "Two sandbox runs are already active. Try again shortly."})
            return
        try:
            status, result = run_program(language, code, stdin, self.disconnected)
            self.reply(status, result)
        finally:
            self.server.workers.release()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--images", action="store_true", help="Print commands to manually pull the pinned official images.")
    options = parser.parse_args()
    if options.images:
        for image in sorted({value[0] for value in LANGUAGES.values()}):
            print("docker pull " + image)
        return
    print(f"Knowledge Runner listening only on http://{HOST}:{PORT} for the localhost Knowledge preview.", flush=True)
    if docker_command() is None:
        print("Docker local socket is unavailable; execution requests will fail closed.", flush=True)
    with Server((HOST, PORT), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
