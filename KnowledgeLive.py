import hashlib
import io
import mimetypes
import threading
import time
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

REPO = "ReyanshDixit/Knowledge"
BRANCH = "main"
POLL_SECONDS = 10
PORT = 8080
OPEN_BROWSER = True
MAX_BYTES = 100 * 1024 * 1024

ARCHIVE = f"https://codeload.github.com/{REPO}/zip/refs/heads/{BRANCH}"
snapshot = ("", {})
etag = None
lock = threading.Lock()
stop = threading.Event()

def download_main():
    global snapshot, etag
    headers = {"User-Agent": "Knowledge-Live-Preview/1.0", "Cache-Control": "no-cache"}
    if etag:
        headers["If-None-Match"] = etag

    try:
        with urlopen(Request(ARCHIVE, headers=headers), timeout=25) as response:
            archive = response.read(MAX_BYTES + 1)
            new_etag = response.headers.get("ETag")
    except HTTPError as error:
        if error.code == 304:
            return False
        raise

    if len(archive) > MAX_BYTES:
        raise ValueError("Repository archive exceeds 100 MB")

    files = {}
    total = 0
    with zipfile.ZipFile(io.BytesIO(archive)) as bundle:
        for member in bundle.infolist():
            if member.is_dir():
                continue
            parts = member.filename.split("/")[1:]
            if not parts or any(part in ("", ".", "..") for part in parts):
                raise ValueError("Invalid archive path")
            total += member.file_size
            if total > MAX_BYTES:
                raise ValueError("Unpacked repository exceeds 100 MB")
            files["/".join(parts)] = bundle.read(member)

    if "index.html" not in files:
        raise ValueError("index.html is missing; this preview supports a static frontend")

    digest = hashlib.sha256()
    for name in sorted(files):
        digest.update(name.encode() + b"\0")
        digest.update(hashlib.sha256(files[name]).digest())
    version = digest.hexdigest()

    with lock:
        changed = version != snapshot[0]
        if changed:
            snapshot = (version, files)
        etag = new_etag
    return changed

class PreviewHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = unquote(urlsplit(self.path).path).lstrip("/")
        with lock:
            version, files = snapshot

        if path == "__knowledge_version":
            body = version.encode()
            content_type = "text/plain; charset=utf-8"
        else:
            path = path or "index.html"
            if path not in files:
                self.send_error(404)
                return
            body = files[path]
            content_type = mimetypes.guess_type(path)[0] or "application/octet-stream"
            if path.endswith(".html"):
                content_type = "text/html; charset=utf-8"
                live_reload = (
                    '<script>(()=>{const version=' + repr(version) +
                    ';setInterval(async()=>{try{const r=await fetch("/__knowledge_version",{cache:"no-store"});'
                    'if(r.ok&&(await r.text())!==version)location.reload();}catch(e){}},1500);})();</script>'
                ).encode()
                lower = body.lower()
                position = lower.rfind(b"</body>")
                body = body[:position] + live_reload + body[position:] if position >= 0 else body + live_reload
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        pass

def watch_main():
    while not stop.wait(POLL_SECONDS):
        try:
            if download_main():
                print("New main snapshot loaded. Browser will refresh.", flush=True)
        except Exception as error:
            print("Sync failed; preserving last good preview:", error, flush=True)

def main():
    print("Downloading Knowledge from GitHub...", flush=True)
    download_main()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), PreviewHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    threading.Thread(target=watch_main, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    print("Preview:", url, flush=True)
    print(f"Checking main every {POLL_SECONDS} seconds. Keep this IDE running.", flush=True)
    try:
        if OPEN_BROWSER:
            try:
                webbrowser.open(url)
            except Exception:
                print("Open the preview URL manually in your IDE's browser.", flush=True)
        while not stop.wait(1):
            pass
    except KeyboardInterrupt:
        pass
    finally:
        stop.set()
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
