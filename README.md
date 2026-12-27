# Knowledge

A responsive technical documentation reader with a minimal topic dock, licensed DM Sans typography, chapter navigation, and structured lessons on LLM harnesses, fine-tuning, and AI agents. The original Fine-tuning lesson remains unchanged in `content/fine-tuning.md`.

## Live preview

```bash
python3 KnowledgeLive.py
```

Open `http://127.0.0.1:8080/`. The dependency-free launcher checks GitHub main every 10 seconds and refreshes the browser after a change. On iPhone, keep the IDE active in its in-app browser.

## Courses

- **Harness:** 45 chapters covering AI and LLM foundations, model integration, context, RAG, tool calling, MCP, security, telemetry, evaluation, and production architecture; four practical labs.
- **AI Agents:** 54 chapters covering agent loops, planning, routing, multi-agent workflows, real-world integrations, security, testing, deployment, and an eight-week learning roadmap; three practical labs.
- **Fine-tuning:** the original verbatim Hinglish lesson and its saved language packs.

The two new courses contain original Hinglish explanations, linked primary-source reading references, and eight YouTube learning links each. Both open directly from the topic dock and support searching chapter titles. The navigation uses concise English labels, with mobile Topics and Selected topic tabs in the two-line menu. A first-visit guide appears once per browser profile using local storage; no IP collection or tracking is used. Code examples use synthetic data; the Python labs run offline without a model or API key. English is the initial language preference, and the complete saved English Fine-tuning lesson opens by default; later selections persist locally and replace only the active lesson. Harness now has a complete source-reviewed English course pack (45 chapters, 180 paragraphs and four labs), and the original Hinglish remains selectable. AI Agents also has a complete source-reviewed English course pack (54 chapters, 216 paragraphs and three labs). All three courses now open in English by default, with original Hinglish available as an explicit choice. The course translation manifest and loader support future complete packs without changing original source, lab code, or source links. Unavailable languages remain listed in a muted style without status badges; choosing one explains that its translation is not yet available.

Verify the new content and runnable labs with:

```bash
python3 scripts/verify_courses.py
```

## Saved translations

The language picker lists 194 language codes. It loads a complete, versioned translation from `content/translations/<language>.json` only when that language has been prepared. It makes no translation API calls at reading time and requires no API key. The original Hinglish lesson is always available.

Ten complete machine-translated packs are currently available: Arabic, English, French, German, Hindi, Japanese, Portuguese, Russian, Simplified Chinese, and Spanish. Each preserves all 1,307 indexed blocks, 181 headings, original code examples, and citation markers. Missing or duplicated index markers were individually checked against their source paragraphs, and identified untranslated prose was corrected. The literal language and tokenization examples are retained where necessary. Hindi, Spanish, German, Japanese, Portuguese, and Russian use the English pack as a translation pivot. Source-reviewed corrections address mistranslated technical terms, negations, and safety guidance across the available packs. Structural checks passed; full human semantic review remains outstanding. The remaining 184 language codes are pending.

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
