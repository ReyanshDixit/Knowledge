# LangChain Ecosystem

Learn why orchestration frameworks exist, how LangChain and LangGraph compose models, retrieval and tools, and how LangSmith, Langfuse and OpenTelemetry support evaluation and operation.

Start with the [course reader](reader.html) in the normal Knowledge local preview. English and Roman Hinglish are both available in this supplemental course. All 28 chapters include problem-first concepts, an implementation process, synthetic examples, failure/recovery, sources, a diagram and a practical Python exercise. This course is tracked separately from the existing 13-course canonical translation coverage; no previous course source or language pack is changed.

## Mobile quick-start

Default scripts use only Python 3.10+ standard library, and do not require an API key, GPU, server, Docker, IDE plugin, or network. Download or copy a chapter's script from `labs/`. Open a terminal relative to this course directory.

```sh
python labs/01.py
```

In the interactive reader, click Run in the existing isolated browser shell. It uses a pinned, integrity-checked Python runtime; the first load requires a network connection to the runtime CDN. After assets are loaded, the lesson code operates locally without network access. The reader runs only the default offline mode; optional installed SDK modes require native Python.

| Platform | Install / run |
|---|---|
| Google Colab (mobile browser/app shortcut) | Create a Python notebook, upload the script, run `%run 01.py` in a cell. Standard-library mode needs no pip install. |
| Pydroid 3 (Android) | Open the downloaded Python script in the editor and press Run. No additional package is needed for mock mode. |
| Termux (Android) | `pkg install python`, move the file into the working directory, then `python 01.py`. |
| Replit (mobile web) | Create/open a Python workspace, add the script, then run `python 01.py` in the Shell. |
| Knowledge mobile browser | Open the chapter in the local reader, press Run; first-use pinned Pyodide assets need a connection. |

These are supported setup paths for standard-library Python, not a promise that every optional compiled dependency installs on every phone. The same script is provided for each chapter; all optional SDK dependencies and commands are listed next to that lab. A lesson labeled MOCK demonstrates a mechanism locally, not actual model quality or a live LangSmith/Langfuse trace. Actual framework modes, where provided, are explicitly marked. Never enter real customer data into any exercise, and never paste API keys into a lesson; use private environment variables in an explicitly opted-in native live mode.

## Study sequence

- Foundations (1–8): provider abstraction, package layout, messages/prompts, models, structured outputs, LCEL and execution patterns.
- Building blocks (9–14): embeddings, retrievers, documents, RAG, tools, conversation state, callbacks and tracing fundamentals.
- Agents and state graphs (15–18): LangGraph state, persistence, interrupts, resumability, bounded multi-agent patterns and tool permissions.
- Observability and evaluation (19–23): LangSmith, Langfuse, evaluator design, OpenTelemetry and vendor choice.
- Production (24–28): prompt versioning, regression gates, measured versus estimated performance, deployment, security and migration.

### Foundations

- [Why orchestration frameworks exist](reader.html?chapter=1)
- [LLM API basics and the provider abstraction](reader.html?chapter=2)
- [LangChain package layout and v1 changes](reader.html?chapter=3)
- [Messages, prompts and prompt templates](reader.html?chapter=4)
- [Chat models, completion models and the Runnable interface](reader.html?chapter=5)
- [Output parsers and structured output](reader.html?chapter=6)
- [LCEL fundamentals](reader.html?chapter=7)
- [Chaining, branching, parallelism and streaming](reader.html?chapter=8)

### Building blocks and tracing basics

- [Embeddings, vector stores, and retrievers](reader.html?chapter=9)
- [Document loaders and text splitters](reader.html?chapter=10)
- [A RAG chain end to end](reader.html?chapter=11)
- [Tools, function calling, and tool-using chains](reader.html?chapter=12)
- [Memory and conversation state](reader.html?chapter=13)
- [Callbacks, tracing hooks, and run metadata](reader.html?chapter=14)

### Agents and state graphs

- [LangGraph fundamentals: state, nodes and edges](reader.html?chapter=15)
- [State machines, checkpointing and human review](reader.html?chapter=16)
- [Multi-agent patterns: routing and bounded workers](reader.html?chapter=17)
- [Graph tool calling: sandboxing and permissions](reader.html?chapter=18)

### Observability and evaluation

- [LangSmith: projects, runs, traces and datasets](reader.html?chapter=19)
- [LangSmith evaluators, experiments and judge calibration](reader.html?chapter=20)
- [Langfuse: traces, prompts, evals and self-hosting](reader.html?chapter=21)
- [OpenTelemetry: framework-agnostic tracing](reader.html?chapter=22)
- [Choosing LangSmith, Langfuse or a portable alternative](reader.html?chapter=23)

### Advanced engineering and production

- [Evaluation-driven development and prompt versioning](reader.html?chapter=24)
- [Cost, latency and token tracking](reader.html?chapter=25)
- [Production deployment and recovery](reader.html?chapter=26)
- [Security: prompt injection, tool misuse and privacy](reader.html?chapter=27)
- [Migration to LangChain v1 and LangGraph v1](reader.html?chapter=28)

For chapter diagrams, see `diagrams/NN.md` (Mermaid rendered on GitHub and terminal-friendly ASCII), `diagrams/NN.mmd` / `NN.txt` (sources) and the rendered SVG images used by the reader. The course index, full titles, stable IDs and scoped locales are listed in [manifest.json](manifest.json) and the [supplemental catalog](../../supplemental-course-catalog.js). The architecture and scope rationale are in the [curriculum outline](../../../design/langchain-ecosystem-outline.md).

## Assessment and reference project

Read the [quiz, lab rubric and capstone](assessment.md). The [capstone reference solution](labs/capstone.py) demonstrates a scoped RAG assistant and mock tool action with explicit permission/confirmation, local tracing, a fixed synthetic evaluation dataset and a blocking negative regression. Run:

```sh
python labs/capstone.py
```

Optional real framework/SDK modes are documented in the assessment. Do not enable external trace export until you have understood the provider's configuration and privacy boundaries. The required offline path makes no model or observability service calls.

## Troubleshooting on phones

- Python not installed: follow your native Python app's installer, or run the default script in the browser shell; avoid installing large model stacks for these examples.
- pip wheel unavailable: platform-specific compiled dependencies may be unavailable on Android/iOS; use default standard-library mock mode or a CPU Colab/Replit workspace. Do not force an incompatible wheel or switch to unsafe host execution.
- Memory or browser runtime download errors: close unused tabs, run one small lab at a time, avoid optional dependencies, and reopen the page if the runtime download was interrupted. Preserve the expected output; do not invent results.
- Network, certificate, or rate-limit problems only affect first-use browser assets or optional SDK mode. Do not disable HTTPS verification; run the native offline mock instead.
- Credentials missing: live modes must refuse or explicitly report unavailable; default mock still works. Do not store a key in source code, a shared notebook, a trace or a commit.
- Unexpected results: compare the exact expected output, check Python version and optional SDK version, then rerun the initial fixture. A successful mock is not a verified provider request.

## Integrity

At the repository root, run:

```sh
python scripts/build_langchain_course.py --check
python scripts/verify_langchain_course.py
```

The compiler derives the standard `parts / sections / labs / videos` course schema and a structure-aligned Hinglish pack from reviewed bilingual chapter records. The supplement manifest hashes the source, pack, scripts, diagrams and assessment. The existing Fine-tuning transcript, all original course sources, original translation entries and 24 × 13 coverage are unaffected.
