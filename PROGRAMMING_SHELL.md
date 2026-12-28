# Running examples in Knowledge

The editor runs real programs, not a saved answer or a simulated console. Edit any example and press Run. Ctrl/Command shortcuts are browser-dependent; the Run, Stop and Reset controls always work in supported browsers. Each run starts a fresh execution environment; input is optional. The output view reports errors and limits instead of pretending a failed program succeeded.

## Lesson libraries on iPhone or the static site

Python runs through [Pyodide](https://pyodide.org/en/0.27.7/usage/quickstart.html), SQL through [sql.js](https://github.com/sql-js/sql.js), and TypeScript using the [TypeScript compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API) followed by JavaScript execution. JavaScript also executes directly. TypeScript browser execution transpiles syntax (it does not perform whole-program type checking), and the browser examples use script-style code without external package imports. Python uses the bundled CPython standard library and, only in lessons which explicitly declare `requires: ["numpy"]` or `requires: ["pandas"]`, their pinned [NumPy or Pandas Pyodide packages](https://pyodide.org/en/0.27.7/usage/loading-packages.html). A NumPy lesson receives NumPy 2.0.2 only. A Pandas lesson receives Pandas 2.2.3 with its lockfile-required dependencies NumPy 2.0.2, python-dateutil 2.9.0.post0, six 1.16.0 and pytz 2024.1. Each wheel filename, version and SHA-256 is pinned and verified before its bytes reach the worker; the Pyodide lockfile itself is also hash pinned. Editing a program does not grant new packages. Arbitrary pip installs and network calls are deliberately unsupported, including Telegram, HTTP APIs, external apps and host filesystem access. Imports outside the standard library and the lesson’s declared dependency graph fail with an explicit error. SQL starts with a fresh, in-memory SQLite database each run. The first run for Python, SQL or TypeScript downloads version-pinned public runtime assets from jsDelivr, checks their SHA-256 digests, and caches verified assets for that page. This requires HTTPS or localhost, connectivity to the asset CDN, and a browser with WebAssembly and Workers. Program text is not in those asset requests and is never sent to a remote code-execution provider.

Execution takes place in a fresh worker inside an opaque-origin sandboxed iframe, with Content Security Policy disallowing network connections and external scripts. The worker reads only verified compiler/runtime bytes provided by the editor; its filesystem is ephemeral. Each editor fixes its language and dependency graph at mount time, limits code to 8 KiB UTF-8, input to 4 KiB, output to 16 KiB and SQL results to 200 rows per statement. Runtime downloads/initialization have separate bounded timers (120/60 seconds) before the 20-second program watchdog starts; learner code cannot extend that watchdog by posting runtime messages. The local runner enforces the same 8/4/16 KiB byte bounds independently. These are technical capability limits, not a claim that software can reliably decide whether arbitrary edited code is semantically related to a lesson. Learners may vary calculations and practice safely inside the permitted offline capabilities. Stop terminates the browser worker; reopening and resetting never reuse the previous runtime's state. This is a learning sandbox, not a promise that a browser can safely run all arbitrarily malicious programs: memory-intensive programs may still exhaust browser memory. Do not enter real credentials or secrets.

## Rust, Go and Bash on a Mac or Linux computer

Static browser pages cannot safely invoke a native compiler or the operating-system shell. These languages require the **optional local Docker runner**. A static page on an iPhone cannot use the Mac's local-only Docker service remotely. The code still remains editable and the UI reports the missing runner clearly. Do not weaken the isolation or expose a port to solve this limitation.

Install Docker from its official distribution, then explicitly pull the immutable official image references printed by the following command. They pin Python, Rust, Go, Node and Bash versions and work with available architectures in the image indexes.

```sh
python3 KnowledgeRunner.py --images
```

Run the appropriate printed `docker pull` commands once. Start the runner on a Mac or Linux host with a working Docker Unix socket:

```sh
python3 KnowledgeRunner.py
```

Open the Knowledge preview from `KnowledgeLive.py` at `http://127.0.0.1:8080/` (or `http://localhost:8080/`). The service binds only to `127.0.0.1:8787`, accepts only these exact preview origins and fixed-length JSON, rejects other origins and Host values, and accepts code only for allowlisted languages. It does not start Docker, download images automatically, mount the host filesystem, forward host credentials or use a native host interpreter if the sandbox is missing. Every accepted run uses a fresh official pinned container image, `--network=none`, `--read-only`, `--user=65534:65534`, dropped Linux capabilities, `no-new-privileges`, private bounded `/tmp`, CPU/memory/process limits, a timeout and a bounded output pipe. The runner uses a fixed local Unix Docker socket, not an environment-selected remote daemon. It removes the named container after each run, including on timeout or output-limit cancellation. It also checks for client disconnects; the in-container watchdog is a fallback if the local request is stopped. See [Docker's container run reference](https://docs.docker.com/reference/cli/docker/container/run/) and [none network driver](https://docs.docker.com/engine/network/drivers/none/). This service is only for trusted local learning. Docker shares a kernel (or VM) and does not make running arbitrary hostile code safe for multi-tenant public hosting. Do not publicly expose it.

The local endpoint also supports Python, JavaScript/TypeScript and SQL, but the current frontend intentionally uses their browser runtimes when available. Browser initialization failure remains a clear error rather than silently changing execution environment or uploading code.

## Verification

```sh
python3 scripts/verify_programming_runner.py
CHROMIUM_PATH='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' python3 scripts/verify_programming_shell.py
python3 scripts/verify_programming_runner.py --docker
```

The first command checks fixed sandbox options, unsupported requests, CORS/Host handling, and fail-closed behavior; it does **not** prove Docker execution. The browser check uses real browser runtime assets, not a mocked output, and verifies NumPy/Pandas declared packages, rejected unauthorized imports, isolation after another lesson has loaded a package, Python/JavaScript network rejection, host filesystem absence, and multibyte input/output limits. The last command requires a working Docker Unix socket and explicitly pre-pulled images; it executes sample programs inside the isolation and reports failures if the environment is unavailable. No tool calls run arbitrary learner code in the host interpreter.
