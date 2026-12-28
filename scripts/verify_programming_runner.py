"""Unit/API checks and an optional real Docker integration test (never host execution)."""
import argparse
import http.client
import json
from pathlib import Path
import sys
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import KnowledgeRunner as kr


class RunnerTests(unittest.TestCase):
    def test_fixed_command_hardening_and_immutable_images(self):
        for language in kr.LANGUAGES:
            command = kr.make_command(["docker", "--host", "unix:///var/run/docker.sock"], language, "knowledge-shell-test")
            for required in ("--rm", "--pull=never", "--network=none", "--read-only", "--cap-drop=ALL", "--security-opt=no-new-privileges", "--user=65534:65534", "--pids-limit=96", "--memory=768m", "--memory-swap=768m", "--cpus=1.0", "--log-driver=none"):
                self.assertIn(required, command, language)
            self.assertIn("@sha256:", command[-3])
            self.assertFalse(any(arg.startswith(("--volume", "--mount", "-v", "--privileged", "--env-file", "--device")) for arg in command))
            self.assertIn("timeout 30s", command[-1])
            self.assertIn("base64 -d", command[-1])
            self.assertIn("/tmp/", command[-1])

    def test_invalid_payload(self):
        for item in (None, [], {"language": "host-shell", "code": "id"}, {"language": "python", "code": 5}, {"language": "python", "code": "X" * (kr.MAX_CODE + 1)}, {"language": "python", "code": "hi", "image": "custom"}, {"language": "python", "code": "", "input": "x" * (kr.MAX_INPUT + 1)}):
            with self.assertRaises(ValueError):
                kr.validate_payload(item)
        self.assertEqual(kr.validate_payload({"language": "go", "code": "package main"}), ("go", "package main", ""))

    def test_lesson_byte_limits(self):
        self.assertEqual((kr.MAX_CODE, kr.MAX_INPUT, kr.MAX_OUTPUT), (8192, 4096, 16384))
        self.assertEqual(kr.validate_payload({"language": "python", "code": "é" * 4096, "input": "é" * 2048})[0], "python")
        for payload in ({"language": "python", "code": "é" * 4097}, {"language": "python", "code": "", "input": "é" * 2049}):
            with self.assertRaisesRegex(ValueError, "8 KiB code, 4 KiB input"):
                kr.validate_payload(payload)
        output, clipped = kr.bounded_output({"stdout": bytearray(b"\xff" * kr.MAX_OUTPUT), "stderr": bytearray(b"error")})
        self.assertTrue(clipped)
        self.assertLessEqual(sum(len(value.encode("utf-8")) for value in output.values()), kr.MAX_OUTPUT)

    def test_no_docker_never_uses_host(self):
        with patch.object(kr, "docker_command", return_value=None), patch.object(kr.subprocess, "Popen", side_effect=AssertionError("Host fallback forbidden")):
            status, response = kr.run_program("python", "print('hello')", "")
        self.assertEqual(status, 503)
        self.assertIn("No code ran", response["message"])

    def test_http_origin_host_payload_and_fail_closed(self):
        server = kr.Server((kr.HOST, 0), kr.Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        port = server.server_address[1]
        def request(method="POST", origin="http://127.0.0.1:8080", host=f"127.0.0.1:{kr.PORT}", payload=None, extras=None):
            connection = http.client.HTTPConnection(kr.HOST, port, timeout=3)
            headers = {"Origin": origin, "Host": host, **(extras or {})}
            body = None if payload is None else json.dumps(payload)
            if body is not None:
                headers["Content-Type"] = "application/json"
            connection.request(method, "/run", body, headers)
            response = connection.getresponse()
            output = response.read()
            result = (response.status, response.getheader("Access-Control-Allow-Origin"), output)
            connection.close()
            return result
        try:
            p = {"language": "python", "code": "print(1)"}
            with patch.object(kr, "docker_command", return_value=None):
                self.assertEqual(request(payload=p, origin="https://evil.example")[:2], (403, None))
                self.assertEqual(request(payload=p, host=f"evil.example:{kr.PORT}")[:2], (403, None))
                self.assertEqual(request(payload=p, origin="null")[:2], (403, None))
                self.assertEqual(request(payload={"language": "bad", "code": "x"})[0], 400)
                self.assertEqual(request(payload=p)[0], 503)
                self.assertEqual(request(method="OPTIONS", extras={"Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"})[:2], (204, "http://127.0.0.1:8080"))
                self.assertEqual(request(method="OPTIONS", extras={"Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "authorization"})[0], 403)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(2)


def integration():
    if kr.docker_command() is None:
        raise SystemExit("Docker Unix socket absent: native isolated execution not tested.")
    examples = {
        "python": ("print(sum([1, 2, 3]))", "6"),
        "rust": ('fn main() { println!("{}", 2 + 4); }', "6"),
        "go": ('package main\nimport "fmt"\nfunc main(){fmt.Println(2+4)}', "6"),
        "typescript": ('const x: number = 6; console.log(x);', "6"),
        "sql": ("select 2+4 as value;", "6"),
        "bash": ('printf "%s\\n" $((2+4))', "6"),
    }
    for language, (code, wanted) in examples.items():
        status, result = kr.run_program(language, code, "")
        assert status == 200 and result["exitCode"] == 0 and wanted in result["stdout"], (language, status, result)
        print(f"sandbox execution {language}: PASS")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--docker", action="store_true")
    args = parser.parse_args()
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(RunnerTests))
    if not result.wasSuccessful():
        raise SystemExit(1)
    if args.docker:
        integration()
