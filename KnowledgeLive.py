import hashlib
import json
import os
import re
import getpass
from pathlib import Path
import io
import mimetypes
import threading
import time
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.parse import unquote, urlsplit, urlencode
from urllib.request import Request, urlopen

REPO = "ReyanshDixit/Knowledge"
BRANCH = "main"
POLL_SECONDS = 10
PORT = 8080
OPEN_BROWSER = True
ASK_FOR_TRANSLATION_KEY = False
MAX_TRANSLATION_CHARACTERS_PER_RUN = 450_000
API_KEY = os.environ.get("GOOGLE_TRANSLATE_API_KEY", "").strip()
TRANSLATION_URL = "https://translation.googleapis.com/language/translate/v2"
CACHE_DIR = Path.home() / ".knowledge-translation-cache"
translation_lock = threading.Lock()
translation_cache = {}
translation_characters = 0
MAX_BYTES = 25 * 1024 * 1024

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
        raise ValueError("Repository archive exceeds 25 MB")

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
                raise ValueError("Unpacked repository exceeds 25 MB")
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


def parse_script(files, path, prefix):
    text = files[path].decode("utf-8")
    if not text.startswith(prefix) or not text.rstrip().endswith(";"):
        raise ValueError("Unexpected content format")
    return json.loads(text[len(prefix):].rstrip()[:-1])

def get_lesson():
    with lock:
        _, files = snapshot
    markup = parse_script(files, "content/fine-tuning.js", "window.knowledgeFineTuningMarkup = ")
    languages = parse_script(files, "content/languages.js", "window.knowledgeLanguages = ")
    allowed = {item["code"] for item in languages}
    pattern = re.compile(r"<(p|h[1-6]|pre)(?:\s[^>]*)?>.*?</\1>", re.S)
    blocks = []
    cursor = 0
    for match in pattern.finditer(markup):
        if markup[cursor:match.start()].strip():
            raise ValueError("Unexpected lesson structure")
        blocks.append(match.group(0))
        cursor = match.end()
    if markup[cursor:].strip() or not blocks:
        raise ValueError("Incomplete lesson structure")
    return hashlib.sha256(markup.encode()).hexdigest(), blocks, allowed

def google_translate_batch(batch, target):
    payload = json.dumps({"q": batch, "target": target, "format": "html"}).encode("utf-8")
    url = TRANSLATION_URL + "?" + urlencode({"key": API_KEY})
    request = Request(url, data=payload, headers={
        "Content-Type": "application/json",
        "User-Agent": "Knowledge-Live-Preview/2.0"
    }, method="POST")
    try:
        with urlopen(request, timeout=45) as response:
            data = json.load(response)
    except HTTPError as error:
        raise RuntimeError("Translation provider returned HTTP " + str(error.code)) from None
    except Exception:
        raise RuntimeError("Cannot reach the translation provider") from None
    translated = data["data"]["translations"]
    result = [entry["translatedText"] for entry in translated]
    if len(result) != len(batch) or any(not isinstance(text, str) or not text.strip() for text in result):
        raise RuntimeError("Translation provider returned an incomplete batch")
    return result

def translate_lesson(target):
    global translation_characters
    if not API_KEY:
        raise RuntimeError("Translation provider is not configured. Set GOOGLE_TRANSLATE_API_KEY privately or enable the local key prompt in KnowledgeLive.py.")
    source_hash, blocks, allowed = get_lesson()
    if target not in allowed:
        raise ValueError("Unsupported language")
    cache_key = source_hash + "-" + target
    path = CACHE_DIR / (cache_key + ".json")
    with translation_lock:
        if cache_key in translation_cache:
            return translation_cache[cache_key]
        try:
            saved = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(saved, list) and len(saved) == len(blocks) and all(isinstance(x, str) and x for x in saved):
                translation_cache[cache_key] = saved
                return saved
        except (OSError, ValueError):
            pass
        work = [(i, block) for i, block in enumerate(blocks) if not block.startswith("<pre")]
        characters = sum(len(block) for _, block in work)
        if translation_characters + characters > MAX_TRANSLATION_CHARACTERS_PER_RUN:
            raise RuntimeError("Local translation budget reached. Raise the cap only if you accept possible provider charges.")
        output = list(blocks)
        batch = []
        size = 0
        def flush():
            nonlocal batch, size
            global translation_characters
            if not batch:
                return
            translation_characters += size
            translated = google_translate_batch([text for _, text in batch], target)
            for (index, _), text in zip(batch, translated):
                output[index] = text
            batch = []
            size = 0
        for index, block in work:
            if len(block) > 4500:
                raise ValueError("A lesson block exceeds the translation batch limit")
            if batch and (size + len(block) > 4500 or len(batch) >= 100):
                flush()
            batch.append((index, block))
            size += len(block)
        flush()
        translation_cache[cache_key] = output
        try:
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            temporary = path.with_suffix(".tmp")
            temporary.write_text(json.dumps(output, ensure_ascii=False), encoding="utf-8")
            temporary.replace(path)
        except OSError:
            pass
        return output

class PreviewHandler(BaseHTTPRequestHandler):
    def send_json(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if urlsplit(self.path).path != '/__knowledge_translate':
            self.send_error(404)
            return
        origin = self.headers.get('Origin')
        port = self.server.server_port
        if origin and origin not in (f'http://127.0.0.1:{port}',f'http://localhost:{port}'):
            self.send_json(403,{'error':'Origin rejected'})
            return
        try:
            count = int(self.headers.get('Content-Length','0'))
            if not 0 < count <= 1024 or self.headers.get_content_type() != 'application/json':
                raise ValueError('Invalid request')
            target = json.loads(self.rfile.read(count)).get('target')
            if not isinstance(target,str) or not re.fullmatch(r'[A-Za-z-]{2,12}',target):
                raise ValueError('Invalid language')
            self.send_json(200,{'status':'ok','blocks':translate_lesson(target)})
        except ValueError as error:
            self.send_json(400,{'status':'error','error':str(error)})
        except RuntimeError as error:
            self.send_json(503,{'status':'error','error':str(error)})
        except Exception:
            self.send_json(502,{'status':'error','error':'Translation failed; original lesson preserved.'})

    def do_GET(self):
        path = unquote(urlsplit(self.path).path).lstrip("/")
        if path == "__knowledge_translation_status":
            self.send_json(200, {"enabled": bool(API_KEY), "provider": "google-cloud"})
            return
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
    global API_KEY
    if ASK_FOR_TRANSLATION_KEY and not API_KEY:
        API_KEY = getpass.getpass("Google Cloud Translation API key (local only; Enter skips): ").strip()
    print("Downloading Knowledge from GitHub...", flush=True)
    download_main()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), PreviewHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    threading.Thread(target=watch_main, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    print("Preview:", url, flush=True)
    print(f"Checking main every {POLL_SECONDS} seconds. Keep this IDE running.", flush=True)
    print("Translation provider:", "Google Cloud (usage may be billed)" if API_KEY else "not configured", flush=True)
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
