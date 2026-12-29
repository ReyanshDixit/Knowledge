# Knowledge

A responsive AI engineering learning guide with licensed DM Sans typography, a minimal home page, searchable topic navigation, and structured lessons from AI foundations through production systems. The original Fine-tuning lesson remains unchanged in `content/fine-tuning.md`.

## Live preview

```bash
python3 KnowledgeLive.py
```

Open `http://127.0.0.1:8080/`. The dependency-free launcher checks GitHub main every 10 seconds and refreshes the browser after a change. On iPhone, keep the IDE active in its in-app browser.

## Courses

- **Harness:** 45 chapters covering AI and LLM foundations, model integration, context, RAG, tool calling, MCP, security, telemetry, evaluation, and production architecture; four practical labs.
- **AI Agents:** 54 chapters covering agent loops, planning, routing, multi-agent workflows, real-world integrations, security, testing, deployment, and an eight-week learning roadmap; three practical labs.
- **Fine-tuning:** the original verbatim Hinglish lesson and its saved language packs.
- [**LangChain Ecosystem**](content/courses/langchain-ecosystem/README.md): 5 parts, 28 chapters, English/Roman Hinglish, 28 static diagrams and 28 mobile Python labs; published supplemental course.
- [**Evaluation Engineering for AI Systems**](content/courses/evaluation-engineering/README.md): 3 parts, 12 chapters, English/Roman Hinglish, 12 static diagrams, 12 mobile Python labs and an offline Acme Learning Shop capstone; published supplemental course.

The two new courses contain original Hinglish explanations, linked primary-source reading references, and eight YouTube learning links each. All courses open from the animated left sidebar, which supports course and chapter search, concise English topic labels, and independent saved reading progress. Returning to the same browser restores the last active course and reading position automatically; progress is stored locally, not in a tracking service. A first-visit guide appears once per browser profile using local storage; no IP collection or tracking is used. Code examples use synthetic data; the Python labs run offline without a model or API key. English is the initial language preference, and the complete saved English Fine-tuning lesson opens by default; later selections persist locally and replace only the active lesson. Harness now has a complete source-reviewed English course pack (45 chapters, 180 paragraphs and four labs), and the original Hinglish remains selectable. AI Agents also has a complete source-reviewed English course pack (54 chapters, 216 paragraphs and three labs). All three courses now open in English by default, with original Hinglish available as an explicit choice. The course translation manifest and loader support future complete packs without changing original source, lab code, or source links. Only complete language packs available for the active course are listed; the home page reports coverage for the 13 canonical courses. New eligible packs appear automatically from their verified manifests. Unavailable locales are not presented to readers.

Verify the new content and runnable labs with:

```bash
python3 scripts/verify_courses.py
```

## Saved translations

Complete each locale across every current course before moving to the next locale. The homepage language picker reports coverage across the 13 canonical courses; each course still exposes its own verified packs. Supplemental course availability is reported separately. Use `python scripts/translation_coverage.py` to report the number of completed courses, missing courses and fully covered locales. A published Fine-tuning pack alone does not mean the locale is available across the curriculum.

The translation catalog supports 194 language codes, while the picker exposes only completed packs for the active course. It loads a complete, versioned translation from `content/translations/<language>.json` only when that language has been prepared. It makes no translation API calls at reading time and requires no API key. The original Hinglish lesson is always available.

The current published Fine-tuning language list is maintained in `content/translations/manifest.json`. Every complete pack must preserve all 1,307 indexed blocks, 181 headings, original code examples, and citation markers. Literal language and tokenization examples remain unchanged where necessary. Repository validation checks structure and source provenance; source-level semantic review is still required for translation quality. The separate course translation manifest tracks available packs for each other course.

## Generate further static packs

On a suitable GPU host:

```bash
python -m pip install torch transformers accelerate sentencepiece
python scripts/translation_packs.py generate --languages fr,en,hi --device cuda
python scripts/translation_packs.py verify
```

The optional offline builder uses [MADLAD-400-3B-MT](https://huggingface.co/google/madlad400-3b-mt). It checks target-token availability, requires a complete block count, preserves code and source citation markers, rejects missing/truncated outputs, and resumes completed language packs. Use `--languages all` for a batch; unsupported target locales are explicitly reported rather than substituted. Translation quality must be reviewed, especially for mixed Roman Hindi and English.

For document translation, the same tool exports indexed DOCX and imports a translated document:

```bash
python -m pip install python-docx
python scripts/translation_packs.py export-docx lesson.docx
python scripts/translation_packs.py import-docx fr translated.docx
```

If a translator removes any index markers, manually verify those exact source positions before using `--allow-missing-markers`. The pack manifest reports only complete validated packs.

## Editorial presentation

The documentation layout takes inspiration from the [OpenAI Developers guides](https://developers.openai.com/api/docs/guides/agents): 16 px body text with 25.6 px line-height, centered 28 px page headings, 20 px section headings, compact 12 px plain navigation links, and a restrained desktop layout. Mobile page headings are 26 px. Only display prefixes such as "Step 1" are visually hidden; full original heading text and IDs remain intact. The white light theme is enforced even if the device prefers dark mode. It uses the existing licensed DM Sans (rather than bundling OpenAI Sans); on phones the separate reading navigation is replaced by the two-line menu with Topics and Selected topic tabs. Desktop navigation uses short English links. The reader preserves semantic lists and inline links to independently verified technical references. Fourteen distinct educational diagrams show token IDs, independent dataset splits, training and agent loops, low-rank matrices, retrieval, function-call sequences, authorization gates, and production connections. Nine have opt-in animated GIFs with a static default and accessible descriptions; diagrams are illustrative, not screenshots of live services or benchmarks. All visual assets are local and the lesson source and translation packs are unchanged. `content/lesson-sources.js` maps the original citation identifiers to relevant supporting sources; the original provider URLs were not available in the exported transcript. Citation identifiers remain preserved in the canonical lesson and saved translation packs. Rendering replaces those raw identifiers with readable links while retaining the original lesson text and order.

## Verification

Original content remains unchanged. The shared renderer preserves the exact text and order of all 1,307 blocks and 181 headings across every saved translation, while grouping selected paragraphs into 32 semantic lists. Tested the French pack and original restoration at 393 CSS pixels in Chromium. Verified all 1,307 source blocks, the 181 headings, no horizontal overflow, no runtime translation POST requests, and the 28px borderless search field.

The documentation UI regression test exercises 393, 768, and 1440 CSS-pixel viewports, the one-time mobile guide, both topic-menu tabs, English default and short English labels, the compact 8 px language picker, in-page German and Arabic switching, muted unavailable locales, figure loading and GIF controls, RTL, and horizontal overflow. It uses an installed Chromium browser (override its path with `CHROMIUM_PATH`).

```bash
python scripts/verify_courses.py
python scripts/translation_packs.py verify
python scripts/verify_course_translations.py
python scripts/verify_docs_ui.py
```

The illustrative images are reproducible with `python scripts/build_visuals.py` (Pillow and DejaVu Sans installed).

This is an independent educational project, not affiliated with Apple or OpenAI.

## AI engineering curriculum

The following English-original courses complement the existing Harness, Fine-tuning and AI Agents lessons. Each includes detailed chapters, architecture explanations, offline Python labs, primary-source links and recommended YouTube learning. Original English is available immediately; additional languages are shown only when a complete reviewed translation exists.

- AI Foundations: 30 chapters and four labs.

- Machine Learning: 36 chapters and four labs.

- Deep Learning: 33 chapters and four labs.

- LLM Architecture: 38 chapters and four labs.

- Data Engineering for AI: 31 chapters and four labs.

- RAG & Retrieval Systems: 30 chapters and four labs.

- AI Systems, Deployment and MLOps: 34 chapters and four labs.

- AI Libraries: 36 chapters and four labs.

- Cloud Computing: 41 chapters and four labs.

## Interactive flow diagrams

The reader includes 65 responsive, chapter-specific flowcharts across all twelve courses. The diagrams explain individual steps, decisions, feedback loops and real system boundaries. They use local SVG rendering, play/pause and manual step controls, an accessible text equivalent, and reduced-motion support. Small screens use readable stacked layouts. Diagram captions are English and supplemental; the original translated lesson blocks, references and lab code remain unchanged.

Run `python scripts/verify_integrated_flowcharts.py` with Playwright and Chromium installed to check the diagrams inside the reader.

## Worked examples

Each of the twelve courses has two additional, original English worked-example lessons, with 12 responsive vector illustrations, concrete synthetic cases, arithmetic where useful, and independent reference links. These sections are rendered separately from the original course data; they do not change the Fine-tuning transcript, source hashes, code labs, or saved translation packs. The written supplements appear only on English lessons until reviewed language-specific supplements are available. Translation coverage continues to describe the canonical courses, not the supplemental examples. All diagrams are original, locally rendered illustrations; example numbers are explicitly illustrative, not measured product performance or live provider rates.

Verify the supplements, original block invariants, direct navigation, language switching and diagrams at 320, 393, 768 and 1440 CSS pixels:

```bash
python scripts/verify_worked_examples.py
```

## Programming Languages

The Programming Languages library opens with three essential tracks: Rust, Go and Python. Each starts from the first executable program and explains every concept with worked teaching points, operators, branching, input/output, loops, collections, functions, errors, testing and advanced AI-engineering applications. The expanded curriculum preserves the previous lessons and includes 126 chapters, 531 explanations, 126 editable code examples and five offline Python labs. Python teaches NumPy arrays and Pandas operations in declared exercise-specific runtimes. Additional TypeScript/JavaScript, SQL and Bash tracks remain available under More languages. Original unrelated courses and their source hashes remain unchanged.

Each track lazily mounts an editable syntax-highlighted **Shell** for every chapter with a line-number gutter, real output, a reset button and cancellation. The dark appearance follows a compact desktop terminal, while the editor and output scroll independently on small screens. The shell is an educational code runner, not access to the user's Mac terminal.

Python, TypeScript/JavaScript and SQL run in an isolated browser worker. Python exercises may explicitly declare NumPy or Pandas; only the verified pinned package dependency set for that exercise is loaded. No arbitrary package installation or network calls are allowed. On first use, Python (Pyodide), the TypeScript compiler, and SQLite (sql.js) load version-pinned, SHA-256-verified assets from their CDN. The worker is placed in an opaque-origin iframe with a restrictive content security policy; runtime assets are passed into it, and user code stays in the local browser. TypeScript is transpiled for execution; this is not a complete type-checking project environment. SQL uses an in-memory database. Package installation, external network calls and access to host files are not supported.

Rust, Go and Bash require the optional local Docker runner on the same computer as the browser. A static website, including the iPhone preview, cannot natively compile or execute these languages without an isolated execution environment. The UI reports an unavailable runtime honestly and never substitutes simulated output or unrestricted host execution.

### Optional local runner

On a computer with Docker installed and running, obtain the pinned official container images first:

```bash
python3 KnowledgeRunner.py --images
```

Run the displayed pull commands explicitly, then start the local service:

```bash
python3 KnowledgeRunner.py
python3 KnowledgeLive.py
```

The second command can run in another terminal. Open the usual Knowledge preview at `http://127.0.0.1:8080/`. The runner binds only to loopback port 8787, accepts only the local Knowledge preview origin, and runs each program inside a disposable, non-root, network-disabled, read-only container with bounded tmpfs, CPU, memory, process count, output and time. No host files are mounted and no fallback interpreter runs code on the host. Stop the runner when no longer needed; do not expose it on a public network. On computers without Docker, its API fails closed. Browser-only languages remain available independently when their verified assets are accessible.

Validate the course source, real browser shell behavior and local runner boundary:

```bash
python3 scripts/verify_programming_course.py
python3 scripts/verify_catalog_courses.py
python3 scripts/verify_programming_runner.py
python3 scripts/verify_programming_shell.py
```

## LangChain Ecosystem

The [LangChain Ecosystem course](content/courses/langchain-ecosystem/README.md) adds 28 original chapters in English and Roman Hinglish, with LCEL, Runnable, RAG, LangGraph, LangSmith, Langfuse, OpenTelemetry, secure production workflows and migration guidance. Open it from the topic drawer or search for LangChain in the interactive reader. Each chapter includes a diagram and an editable mobile-browser Python mock lab; optional native framework / SDK commands are identified separately. The [assessment and reference capstone](eval/langchain-ecosystem-assessment.md) provide a repeatable synthetic project and regression gate.

This supplemental course has its own source hash and reviewed language availability. It does not change the existing 13-course canonical language coverage. The [supplemental course catalog](content/supplemental-course-catalog.js) registers its five ordered parts, chapter deep links, aliases, prerequisites, static diagram assets and lab paths without inserting the supplement into the canonical course loader.

Regenerate and verify the catalog after approved metadata changes:

```bash
python3 scripts/build_langchain_course.py
python3 scripts/build_supplemental_catalog.py --check
python3 scripts/verify_catalog_courses.py
python3 scripts/verify_langchain_course.py
python3 scripts/verify_langchain_integration_browser.py
python3 scripts/translation_coverage.py
```

The coverage command lists canonical and supplemental availability separately. LangChain has 28/28 English and Roman Hinglish lesson chapters; static diagram text and code identifiers remain English in both packs for technical consistency. The live SDK modes are optional and not required for reading. The [integration report](integration/langchain-ecosystem-integration-report.md) records the link graph, parity safeguards and checks.

## Evaluation Engineering

The [Evaluation Engineering course](content/courses/evaluation-engineering/README.md) follows the approved [12-chapter outline](design/evaluation-engineering-outline.md): from task contracts and data leakage to classification, retrieval, grounded answers, agent action boundaries, human grading and judge calibration, comparable experiments, tracing and release decisions. It uses synthetic examples, local standard-library Python labs and explicitly labeled synthetic outcomes, not live model performance claims. Search for EVA, golden dataset, macro-F1, groundedness or release gate, or choose the course from the topic drawer. The course has a separate supplemental manifest with English and Roman Hinglish; the canonical 13-course coverage remains unchanged.

```bash
python3 scripts/build_supplemental_catalog.py --check
python3 scripts/verify_evaluation_engineering.py
python3 scripts/verify_evaluation_engineering_browser.py
python3 scripts/translation_coverage.py
```

## Curriculum design and verification

- [Curriculum audit and ranked gaps](audit/gap-matrix.md)
- [Target curriculum architecture](design/curriculum-proposal.md)
- [Evaluation Engineering course outline](design/evaluation-engineering-outline.md)
- [LangChain course outline](design/langchain-ecosystem-outline.md) and [assessment](eval/langchain-ecosystem-assessment.md)
- [LangChain presentation audit](audit/presentation-consistency-langchain.md)
- [LangChain integration report](integration/langchain-ecosystem-integration-report.md)
- [Final consolidation and verification report](integration/step-7-final-verification.md)
- [Evaluation Engineering and header final verification](integration/step-8-final-verification.md)
