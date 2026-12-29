# Evaluation Engineering and header final verification

## Revised scope and fresh repository scan

The revised Step 8 assumptions are tested against the repository, not taken
as fact. On 2026-12-29 a new full checkout confirmed clean main at
`2bcf42090c86900c9c9674fc341da1798deac15a` (tree
`21adf9891883673de902bec90b50745e0f08883f`). All required prerequisites,
EVA, the shared header repair and the previous final verification report
were already merged; the open PR collection was empty. The requested
deliverable is therefore the missing comparison-driven evidence, focused
bilingual misconception review boxes, and a fresh regression run. No
duplicate course or UI repair is warranted.

All seven exact commands, including the unabridged first 50 lines of
each grep command, are in the [verbatim scan transcript](step-8-repository-scan.txt).
`git checkout main && git pull --ff-only` returned:

```text
Already on 'main'
Your branch is up to date with 'origin/main'.
Already up to date.
```

The EVA existence command returned `EXISTS`. The transcript preserves
the full 30-commit log, directory listings, script register and grep
results, without rewriting command output.

| Item | Expected | Observed | Status |
| --- | --- | --- | --- |
| Step 1 | audit/gap-matrix.md merged | [File](../audit/gap-matrix.md), [#308](https://github.com/ReyanshDixit/Knowledge/pull/308) merged | Pass |
| Step 2 | design/curriculum-proposal.md merged | [File](../design/curriculum-proposal.md), [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) merged | Pass |
| Step 3 | design/evaluation-engineering-outline.md merged | [File](../design/evaluation-engineering-outline.md), [#310](https://github.com/ReyanshDixit/Knowledge/pull/310) merged | Pass |
| Step 4 | 28 LangChain chapters merged | [Manifest](../content/courses/langchain-ecosystem/manifest.json), [#311](https://github.com/ReyanshDixit/Knowledge/pull/311) merged | Pass |
| Step 5 | presentation audit merged | [File](../audit/presentation-consistency-langchain.md), [#314](https://github.com/ReyanshDixit/Knowledge/pull/314) merged | Pass |
| Step 6 | integration report merged | [File](langchain-ecosystem-integration-report.md), [#315](https://github.com/ReyanshDixit/Knowledge/pull/315) merged | Pass |
| EVA directory | Missing before revised work | EXISTS; [#318](https://github.com/ReyanshDixit/Knowledge/pull/318) merged | Fail (assumption only; deliverable exists) |
| Header fix | Missing before revised work | [Shared CSS](../content/knowledge-header.css), [#317](https://github.com/ReyanshDixit/Knowledge/pull/317) merged | Fail (assumption only; deliverable exists) |
| Final report | Missing before revised work | This file already merged in [#319](https://github.com/ReyanshDixit/Knowledge/pull/319) | Fail (assumption only; deliverable exists) |
| Open failing PRs | None | Zero open PRs | Pass |
| Script inventory | Every verification script identified | Raw ls and per-script results below | Pass |

No backfill is needed. All 12 outline chapters are unchanged and the
prior header patch remains authoritative.

## Comparison 1: outline coverage

The chapter file, aligned English/Hinglish paragraphs, synthetic example,
input/output and failure/recovery process, diagram sources, runnable lab and
source array were inspected against the numbered outline. Each row's
"all six" means concept, process, example, diagram, lab and sources are
present, not a claim that a learner has independently mastered the outcome.
The shared reader provides the per-chapter mobile quick-start, run command
and expected output. EVA-O4 human-reference calibration is taught and
simulated; independent human raters are not claimed.

| Chapter # | Outline title | Chapter file created | Required blocks present | Outcome ID covered | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Define success before choosing a model | [chapters/01.json](../content/courses/evaluation-engineering/chapters/01.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/01.md), [lab](../content/courses/evaluation-engineering/labs/01.py); 3 source(s) | EVA-O1 | Pass |
| 2 | Construct a golden dataset with meaningful coverage | [chapters/02.json](../content/courses/evaluation-engineering/chapters/02.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/02.md), [lab](../content/courses/evaluation-engineering/labs/02.py); 2 source(s) | EVA-O1, EVA-O2 | Pass |
| 3 | Prevent leakage and freeze comparable splits | [chapters/03.json](../content/courses/evaluation-engineering/chapters/03.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/03.md), [lab](../content/courses/evaluation-engineering/labs/03.py); 2 source(s) | EVA-O2 | Pass |
| 4 | Measure classification rather than counting correct answers | [chapters/04.json](../content/courses/evaluation-engineering/chapters/04.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/04.md), [lab](../content/courses/evaluation-engineering/labs/04.py); 2 source(s) | EVA-O3 | Pass |
| 5 | Evaluate retrieval and ranking separately from generation | [chapters/05.json](../content/courses/evaluation-engineering/chapters/05.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/05.md), [lab](../content/courses/evaluation-engineering/labs/05.py); 2 source(s) | EVA-O3 | Pass |
| 6 | Check grounded answers, citations and abstention | [chapters/06.json](../content/courses/evaluation-engineering/chapters/06.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/06.md), [lab](../content/courses/evaluation-engineering/labs/06.py); 2 source(s) | EVA-O3, EVA-O4 | Pass |
| 7 | Test agents, tools and action boundaries | [chapters/07.json](../content/courses/evaluation-engineering/chapters/07.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/07.md), [lab](../content/courses/evaluation-engineering/labs/07.py); 3 source(s) | EVA-O3, EVA-O5 | Pass |
| 8 | Build human grading rubrics and resolve disagreement | [chapters/08.json](../content/courses/evaluation-engineering/chapters/08.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/08.md), [lab](../content/courses/evaluation-engineering/labs/08.py); 2 source(s) | EVA-O4 | Pass |
| 9 | Calibrate a judge and test bias | [chapters/09.json](../content/courses/evaluation-engineering/chapters/09.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/09.md), [lab](../content/courses/evaluation-engineering/labs/09.py); 3 source(s) | EVA-O4 | Pass |
| 10 | Run baseline and candidate under identical conditions | [chapters/10.json](../content/courses/evaluation-engineering/chapters/10.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/10.md), [lab](../content/courses/evaluation-engineering/labs/10.py); 3 source(s) | EVA-O5, EVA-O6 | Pass |
| 11 | Trace errors and reproduce the first failing boundary | [chapters/11.json](../content/courses/evaluation-engineering/chapters/11.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/11.md), [lab](../content/courses/evaluation-engineering/labs/11.py); 3 source(s) | EVA-O5, EVA-O6 | Pass |
| 12 | Make a defensible release decision and rehearse rollback | [chapters/12.json](../content/courses/evaluation-engineering/chapters/12.json) | All six; [diagram](../content/courses/evaluation-engineering/diagrams/12.md), [lab](../content/courses/evaluation-engineering/labs/12.py); 3 source(s) | EVA-O1–O6 | Pass |

The [course README](../content/courses/evaluation-engineering/README.md#common-misunderstandings)
adds five short bilingual GitHub review boxes contrasting confusing concepts
and explaining what metrics catch and miss. Probability calibration is
supported by the [official scikit-learn guide](https://scikit-learn.org/stable/modules/calibration.html).
The existing chapter explanations, formula examples, 10-question bilingual
assessments, rubric and Acme capstone remain intact. The boxes are supplemental
review notes, not new chapters or a change to the learner reader's clean layout.

## Comparison 2: schema parity

Canonical representative: [AI Foundations](../content/courses/ai-foundations.json).
Both supplements are intentionally separate, as specified by the
[Step 6 integration report](langchain-ecosystem-integration-report.md).
They share the supplemental registry and reader conventions; they do not
pretend to be the canonical schema.

| Schema aspect | Canonical JSON course | LangChain Ecosystem | EVA course | Action taken |
| --- | --- | --- | --- | --- |
| Directory layout | content/courses/ai-foundations.json | content/courses/langchain-ecosystem/ | content/courses/evaluation-engineering/ | Preserve supplemental layout |
| Chapter file naming | Sections embedded in one JSON | chapters/01.json–28.json | chapters/01.json–12.json | Exact numbered outline |
| JSON block structure | parts/sections: title, paragraphs, sources; top-level labs/videos | Same basic nesting, stable chapter IDs/slug, standalone chapter assets | Same supplemental nesting and standalone assets | Reuse supplemental reader |
| Field names | title, parts, labs, videos; lab id/title/intro/code/explain | Adds language, chapter_id/slug, lab path, expected, optional_install/command | Same supplemental fields | No canonical schema mutation |
| Locale/Hinglish pack layout | content/course-translations/ai-foundations/{locale}.json | Course-local course.json (en) and hi-Latn.json | Course-local course.json and hi-Latn.json | 12/12 in both locales |
| Manifest entry | content/course-translations/manifest.json courses, source_sha256/ready | supplemental_courses.langchain-ecosystem + local manifest | supplemental_courses.evaluation-engineering + local manifest | Keep canonical denominator 13 |
| Catalog registration path | content/course-catalog.js | content/supplemental-course-catalog.js | content/supplemental-course-catalog.js | Same generated registry |
| Search alias format | Canonical headings and generated course aliases | Per-chapter titles, aliases, langchain-NN, reader.html?chapter=N | Same keys, eva-NN, reader.html?chapter=N | Existing search matcher, no ID collision |

## Comparison 3: header across views and widths

The fresh before tree is the actual pre-repair commit
[`406f66b`](https://github.com/ReyanshDixit/Knowledge/commit/406f66b068cba657c009b8eb1e00e83b7139263f);
the after tree is the inspected main `2bcf420`. Both ran in Chromium
158 with reduced motion and dark preference. The before captures use
the original Harness reader and LangChain (EVA did not exist then).
The after evidence includes Harness, LangChain and EVA, top and scrolled.

| View | Width (px) | Before (gap present? cause) | After (full-bleed white to top edge?) | Screenshot path | Status |
| --- | --- | --- | --- | --- | --- |
| Browse courses | 320 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-320.png) / [After](step-8-header-before-after/after-320.png) | Pass |
| Browse courses | 393 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-393.png) / [After](step-8-header-before-after/after-393.png) | Pass |
| Browse courses | 768 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-768.png) / [After](step-8-header-before-after/after-768.png) | Pass |
| Browse courses | 1440 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-1440.png) / [After](step-8-header-before-after/after-1440.png) | Pass |
| Search results | 320 | Yes: modal backdrop, RGB170; translucent header | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-320.png) / [After](step-8-header-before-after/after-320.png) | Pass |
| Search results | 393 | Yes: modal backdrop, RGB170; translucent header | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-393.png) / [After](step-8-header-before-after/after-393.png) | Pass |
| Search results | 768 | Yes: modal backdrop, RGB170; translucent header | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-768.png) / [After](step-8-header-before-after/after-768.png) | Pass |
| Search results | 1440 | Yes: modal backdrop, RGB170; translucent header | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-1440.png) / [After](step-8-header-before-after/after-1440.png) | Pass |
| Harness reader at top | 320 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-320.png) / [After](step-8-header-before-after/after-320.png) | Pass |
| Harness reader at top | 393 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-393.png) / [After](step-8-header-before-after/after-393.png) | Pass |
| Harness reader at top | 768 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-768.png) / [After](step-8-header-before-after/after-768.png) | Pass |
| Harness reader at top | 1440 | No visible gap in this sample; header alpha 0.94 | Yes: RGB255; x=0, y=0; no overflow | [Before](step-8-header-before-after/before-1440.png) / [After](step-8-header-before-after/after-1440.png) | Pass |

All 12 required combinations pass. The [screenshot gallery](step-8-header-before-after/README.md)
also has the 393px simulated 32px safe-area pair and 80 raw measurement
records (35 before, 45 after). Minimum computed contrast over visible
header text and interactive controls was 15.91:1 against white, exceeding
4.5:1. Every after capture passed geometry and pixel checks, no horizontal
overflow and no main/dialog overlap. At the inset, the header was 88px
and the controls sat below the inset; top edge remained RGB255.

### Root cause with line-level evidence

- Historical [index.html lines 112 and 179](https://github.com/ReyanshDixit/Knowledge/blob/406f66b068cba657c009b8eb1e00e83b7139263f/index.html#L112)
  define `dialog::backdrop{background:#0005;backdrop-filter:blur(5px)}`
  and [line 179](https://github.com/ReyanshDixit/Knowledge/blob/406f66b068cba657c009b8eb1e00e83b7139263f/index.html#L179)
  sets the translucent `rgba(255,255,255,.94)` header with blur.
  The old search backdrop painted RGB170 over the top strip. The defect
  was compositing, not a positive margin or sticky top offset.
- Historical [index.html line 5](https://github.com/ReyanshDixit/Knowledge/blob/406f66b068cba657c009b8eb1e00e83b7139263f/index.html#L5)
  and [LangChain reader line 5](https://github.com/ReyanshDixit/Knowledge/blob/406f66b068cba657c009b8eb1e00e83b7139263f/content/courses/langchain-ecosystem/reader.html#L5)
  omitted `viewport-fit=cover`; the 32px emulated inset left the old
  header at 56px.
- On main, [shared CSS lines 3–7, 16–34 and 52–70](../content/knowledge-header.css)
  implement safe-inset variables, y=0 sticky white band, zero borders,
  shadow and radius, and clip/offset overlay elements below the header.
  Main `index.html:285,288`, LangChain and EVA readers `reader.html:79,85`
  link and apply the identical shared header. The previous PR #317 fixed
  the actual cause. No second CSS edit is required.

## Earlier delivery and integrity evidence

The following record preserves the previous full verification at the
functional tree now being re-audited, including all prior PRs,
known baseline issues and exact source digests.

### Previous audit scope and scan

The requested Step 8 described EVA and the header repair as potentially absent.
The repository state, rather than that assumption, is authoritative. A fresh
clean checkout of `main`, followed by `git checkout main && git pull --ff-only`,
confirmed revision `b4195ffcd53aca197e068c514a97c0a8c4c1ffc5`, tree
`b76dc87e9e2173828e178d143cda0a6288de1aca`. The open pull request collection
was empty. No prerequisite was missing.

| Deliverable | Verified path or status | Merged PR |
| --- | --- | --- |
| Curriculum audit | [Gap matrix](../audit/gap-matrix.md) | [#308](https://github.com/ReyanshDixit/Knowledge/pull/308) |
| Curriculum architecture | [Proposal](../design/curriculum-proposal.md) | [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) |
| Authoritative EVA outline | [12 chapters](../design/evaluation-engineering-outline.md) | [#310](https://github.com/ReyanshDixit/Knowledge/pull/310) |
| LangChain ecosystem | [28 chapters](../content/courses/langchain-ecosystem/README.md) | [#311](https://github.com/ReyanshDixit/Knowledge/pull/311) |
| Presentation parity | [Audit](../audit/presentation-consistency-langchain.md) | [#312](https://github.com/ReyanshDixit/Knowledge/pull/312), [#313](https://github.com/ReyanshDixit/Knowledge/pull/313), [#314](https://github.com/ReyanshDixit/Knowledge/pull/314) |
| Integration | [Report](langchain-ecosystem-integration-report.md) | [#315](https://github.com/ReyanshDixit/Knowledge/pull/315) |
| Initial verification | [Report](step-7-final-verification.md) | [#316](https://github.com/ReyanshDixit/Knowledge/pull/316) |
| Full-bleed header | [Shared CSS](../content/knowledge-header.css) and [before/after evidence](step-7-header-before-after/README.md) | [#317](https://github.com/ReyanshDixit/Knowledge/pull/317) |
| Evaluation Engineering | [Course and reader](../content/courses/evaluation-engineering/README.md), 12 chapters | [#318](https://github.com/ReyanshDixit/Knowledge/pull/318) |

All 11 PRs in the table were verified merged through the GitHub API. No
backfill or second implementation is necessary. The only requested artifact
not already present is this report. The fresh replay also found one stale
chapter-navigation test selector, so this delivery contains the report, a
root README link and a narrowly scoped test correction. No course, header,
build logic, translation pack or source hash needs to change. The Part B branch is not
recreated because the header repair is already on main. Both original
feature branches are absent from the remote. The final heads of PR #317
(`b279d93`) and PR #318 (`6facf3a`) each had successful hosted build and
GitGuardian checks.

## Evaluation Engineering course

The existing [course source](../content/courses/evaluation-engineering/course.json)
and [Roman Hinglish pack](../content/courses/evaluation-engineering/hi-Latn.json)
match the approved outline. The 12 ordered titles are in three parts,
with seven original concept/process/example/failure/verification paragraphs
per chapter (84 aligned paragraphs in each language). Everyday analogies
introduce the concepts; the process text names inputs and outputs and identifies
recoverable failures. Each chapter has a primary-source list, a static SVG and
Mermaid/ASCII equivalents, and a short, self-contained Python standard-library
lab with deterministic mock output. All examples use synthetic data.
The course manifest covers 77 artifact digests.

The [English assessment](../content/courses/evaluation-engineering/assessment.md)
and [Roman Hinglish assessment](../content/courses/evaluation-engineering/assessment-hi-Latn.md)
contain quiz/answer key, measurable lab rubric and capstone checklist.
The [reference capstone](../content/courses/evaluation-engineering/labs/capstone.py)
uses the fictional Acme Learning Shop: 60 frozen held-out cases across
four task families, four development cases and 20 separate synthetic
calibration pairs. The healthy baseline and candidate pass the educational
gate; a deliberately unauthorized synthetic action, missing case and missing
task family block release. No real services or PII are used. Scripted judge
evidence is advisory, not a real model or independent human evaluation.

Integration is registered in the [supplemental catalog](../content/supplemental-course-catalog.js)
and [parent translation manifest](../content/course-translations/manifest.json).
EVA is a separate supplemental entry (12/12 English and Roman Hinglish), not
an alteration to the 13 canonical courses or their coverage denominator.
The reader, sidebar, aliases, chapter routes, diagram index and SEO overview
all use that same registered course metadata.

## Header diagnosis and repair

The previous gap was not a body margin: the old top navigation used a
translucent white layer (RGBA alpha 0.94) and blur, and the un-clipped modal
backdrop darkened the viewport's top strip; the original layout did not
account for the mobile top safe area. The before-search screenshot recorded
RGB170 at the top edge. Merged PR #317 made the header solid white, sticky
at inset zero, removed its borders, shadows and radius, clipped overlays
below the header, and added `viewport-fit=cover` and
`env(safe-area-inset-top)` padding. Both supplemental readers and the main
reader link the same shared header CSS; the generated static pages do too.

The existing [before/after screenshots](step-7-header-before-after/README.md)
and [EVA header evidence](step-7-eva-header/README.md) are on main. The new
EVA course has no pre-repair EVA screenshot, because it was introduced
after the shared fix. Fresh EVA header replay regenerated four committed
EVA screenshot sheets byte-for-byte (320px dark, 393px with simulated safe
area, 768px dark, 1440px dark). No duplicate image or header change is needed.

## Integrity and acceptance

No protected source or translation content was modified. The original
Fine-tuning source SHA-256 in its manifest is
`a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b`.
Raw SHA-256 digests at inspected main:

| Artifact | SHA-256 |
| --- | --- |
| `content/fine-tuning.md` | `ce1365a810c527f03c0b962e23c53043bfd377879061f06e59b931f7e42e4e59` |
| `content/fine-tuning.js` | `354c7178f65a92c27608d8aaa5deb9f734f7cd1dfea0186df94d715d88c7846b` |
| `content/translations/manifest.json` | `ebd997e75102e268705775c75efb57370e87a2764631ae717d71b5a0816a4026` |
| LangChain English course | `e75e09c6d59a785a0110cf508a1b0f575f9ad9c72b69b26449692ac99ced585e` |
| LangChain Roman Hinglish | `4fda15aa716c96cb0b5e7ed638d124b4c1ba157ecaae55307693f24865988777` |
| EVA English course | `4714bee452152a2e0898e61ef83a9a36ffd09d06cbf9c6576176864221f4e40d` |
| Shared header CSS | `d4e6858fa123b6236c569e1fa5e85157207563b09f99fa5d16440b71dda09d3c` |

## Fresh verification results

Environment: CPython 3.12.16, Chromium 158.0.8127.0, actual pinned
Pyodide interpreter assets checked by SHA-256, browser device emulation
with touch and CDP safe-area override. No live credentials were needed.

### Reproduced regression and correction

The first clean-main replay of `scripts/verify_chapter_navigation.py`
failed in Playwright strict mode: its old selector
`#supplemental-menu-list .menu-course-meta` matched both course indicators
after EVA was registered. The actual browser showed LangChain at 3% and
EVA at 0%, which is correct. The test had been run before the additive
catalog entry was assembled in the previous delivery; the new full
settled-tree replay exposed the ambiguity.

The targeted fix scopes the original 3% assertion to the LangChain
course by `data-course-id` and adds a separate EVA 0% assertion. This
preserves the original expected value, verifies independent progress and
does not alter UI behavior or weaken any check. The complete corrected
replay passed at 320, 393, 768 and 1440 CSS pixels, including all 13
canonical courses, LangChain resume, and separate EVA progress.

### Course, translation and header gates

| Check | Observed result |
| --- | --- |
| `verify_evaluation_engineering.py` | Pass: exact outline titles, 84 aligned bilingual paragraphs, 77 hashes, 12 isolated offline lab outputs, capstone and catalog. |
| `verify_evaluation_engineering_browser.py` | Pass at 393 and 1440 CSS pixels: 12 aliases, 12 reachable chapters, 22 adjacent transitions per viewport, diagrams, EN/Hinglish, overflow, sticky header. Actual Pyodide execution for labs 1, 4 and 9 at 393px; separate pinned-Pyodide capstone replay matched the native output with nonlocal network denied. |
| `verify_eva_header.py` | Pass: 61 real Chromium captures, 320/393/768/1440 widths, light/dark, top and scrolled, mobile drawer and search. Simulated CDP 32px top inset: header 88px, RGB255 at top edge, no exposed background or overlap. |
| `verify_header_full_bleed.py` | Pass: 106 captures of browse/search/main/LC reader and generated indexes, width 320/393/768/1440, dark/light and simulated safe area. |
| `verify_langchain_mobile.py` | Pass: 28/28 real Pyodide lab executions at mobile-emulated width and locale switching; 320/1440 deep links; 12/12 healthy capstone cases and known-bad 11/12 blocked with nonlocal network denied. |
| `verify_courses.py`, `verify_catalog_courses.py`, `verify_course_translations.py` | Pass: original sources, 278 structured language packs, exact repository content schema, supplemental registration. |
| `build_langchain_course.py --check`, `build_supplemental_catalog.py --check` | Pass: both supplements, 40 chapters in eight parts. |
| `translation_packs.py verify`, `translation_coverage.py` | Pass: 24 verified Fine-tuning packs, canonical 13-course coverage retained; LangChain 28/28 and EVA 12/12 English and Roman Hinglish. |
| Static SEO build and `verify_seo_site.py` | Pass: 13,238 index pages, 15 courses, 319 published course-language versions, canonical sitemap, reciprocal hreflang and crawlable internal links. |
| `test_seo_slugs.py`, `verify_seo_browser.py` | Pass: seven slug tests, 12,915 canonical chapter URLs; no-JS course anchor and live learner links at 393/1440. |
| Full Markdown scan | One unchanged MD047 trailing-newline violation in the immutable original `content/fine-tuning.md`. All eligible tracked Markdown and changed deliverables pass with the established project lint configuration. The source is not rewritten to satisfy the lint. |
| External HTTP links | 527 distinct normalized (fragment removed) public destinations checked: 493 HTTP 200, 31 HTTP 403, two HTTP 503 and one HTTP 410; nine initial timeouts recovered on retry. All 16 EVA references returned HTTP 200. The 34 non-200 URLs are exactly the same set recorded in the [previous external link report](step-7-external-links.md#evaluation-engineering-follow-up); no new broken link. HTTP 403 is access denial rather than proof of absence; HTTP 503 is transient unavailability; the HTTP 410 canonical TensorFlow URL remains a deferred source correction. |

The original header before/after evidence remains authoritative. Fresh
replay verifies header x=0/y=0, full viewport width, white RGB255 paint
in dark and light preference, no border/shadow/radius, no horizontal
scroll at 320/393/768px, no overlap and adequate control contrast.

### Full regression execution record

All 43 Python verification scripts and all six Node verification scripts
finished with exit 0 on the fresh integrated checkout, after the single
targeted test correction described above. The 30 unchanged canonical
verification scripts ran after EVA was already on main; this is a fresh
settled-tree replay, not only a restatement of the earlier audit.
The corrected chapter-navigation script was rerun separately in full
and passed at all four widths. The actual pinned worker engine checks
also passed here without weakening their timeout. The LangChain
presentation replay passed all 84 chapter/width combinations and separately
clicked all 28 search links and all 28 sidebar entries at mobile and desktop.
The original 65 interactive diagrams passed at all four widths.

The complete script register (all final exits 0) is:

```text
verify_additional_language_examples.py
verify_agents_harness_workshops.py
verify_catalog_browser.py
verify_catalog_courses.py
verify_chapter_navigation.py
verify_cloud_production_workshops.py
verify_course_translations.py
verify_courses.py
verify_docs_ui.py
verify_english_course_browser.py
verify_eva_header.py
verify_evaluation_engineering.py
verify_evaluation_engineering_browser.py
verify_fine_tuning_workshop_browser.py
verify_flow_routing.py
verify_foundation_llm_lab_browser.py
verify_header_full_bleed.py
verify_home_navigation.py
verify_integrated_flowcharts.py
verify_langchain_course.py
verify_langchain_integration_browser.py
verify_langchain_mobile.py
verify_langchain_presentation.py
verify_language_coverage.py
verify_learning_presentation.py
verify_libraries_programming_workshops.py
verify_ml_dl_lab_browser.py
verify_programming_course.py
verify_programming_course_browser.py
verify_programming_runner.py
verify_programming_shell.py
verify_programming_shell_ui.py
verify_programming_walkthroughs.py
verify_programming_workshop_templates.py
verify_rag_data_workshops.py
verify_reading_ui.py
verify_seo_browser.py
verify_seo_site.py
verify_supplemental_integration.py
verify_technical_depth.py
verify_technical_depth_browser.py
verify_worked_examples.py
verify_workshop_links.py
verify_browser_worker_engines.cjs
verify_fine_tuning_lab_model.cjs
verify_foundation_llm_lab_model.cjs
verify_libraries_programming_workshops.cjs
verify_ml_dl_lab_model.cjs
verify_rag_data_workshops.cjs
```

The generated-site verification additionally used a fresh build with
`--base-url https://knowledge.example/`, sitemap/canonical/hreflang
validation, seven SEO slug tests and a no-JavaScript and interactive
browser navigation crawl. The internal Markdown path audit found
681 relative document links and zero missing paths. Generated HTML
anchors and previous/next links were validated separately.

## Remaining limitations and delivery

- Physical iPhone/Android browsers and native Pydroid, Termux and Replit
  mobile environments were not run; actual 393px touch-emulated Chromium
  and pinned Pyodide execution is the verified mobile evidence.
- Independent human calibration agreement, live judge/model evaluation
  and deployed production performance remain unverified. All learner
  lab and capstone outputs are explicitly synthetic.
- The exactly unchanged 34 external HTTP exceptions and the original
  immutable Fine-tuning Markdown newline are documented rather than
  repaired without authorization.
- No production deployment or domain configuration was attempted.

The delivery branch is `curriculum/step-8-evaluation-engineering`. Only
this report, its README link and the two-course progress-test assertion
change; there is no live application or source-content change. All
prior merged artifacts remain intact. The delivery PR's hosted checks
and live merge status are the authoritative final release record;
squash merge is allowed only on green checks at the exact PR head.
Rollback is a normal revert of this narrowly scoped PR; it restores
the previous report index and selector without removing EVA, LangChain
or the independently merged header repair.

## Revised fresh verification results

The new settled-tree replay ran all 43 Python verification scripts,
all six Node verification scripts and all eight executable builder,
coverage and slug-test scripts (57 total). CPython 3.12.16,
Node 24.24.0 and Chromium 158.0.8127.0 were used. Runtime assets
were fetched from their pinned public URLs and checked against their
SHA-256 digests. All final script exits were zero.

The first `verify_programming_shell_ui.py` run encountered a CDN fetch
failure (browser output: `Loading verified local runtime… Failed to fetch`)
while concurrent browser tests were running. The unmodified direct-CDN
retry completed at both 393px and 1440px with real Python stdin and reset.
A second independent replay used the same assertions and hash-verified
pinned interpreter bytes; it also passed both widths. No script, timeout,
runtime pin, network guard, or product behavior was weakened.

| Executable check | Final result |
| --- | --- |
| `build_course_catalog.py` | Pass (exit 0) |
| `build_langchain_course.py` | Pass (exit 0) |
| `build_seo_site.py` | Pass (exit 0) |
| `build_supplemental_catalog.py` | Pass (exit 0) |
| `build_visuals.py` | Pass (exit 0) |
| `test_seo_slugs.py` | Pass (exit 0) |
| `translation_coverage.py` | Pass (exit 0) |
| `translation_packs.py` | Pass (exit 0) |
| `verify_additional_language_examples.py` | Pass (exit 0) |
| `verify_agents_harness_workshops.py` | Pass (exit 0) |
| `verify_browser_worker_engines.cjs` | Pass (exit 0) |
| `verify_catalog_browser.py` | Pass (exit 0) |
| `verify_catalog_courses.py` | Pass (exit 0) |
| `verify_chapter_navigation.py` | Pass (exit 0) |
| `verify_cloud_production_workshops.py` | Pass (exit 0) |
| `verify_course_translations.py` | Pass (exit 0) |
| `verify_courses.py` | Pass (exit 0) |
| `verify_docs_ui.py` | Pass (exit 0) |
| `verify_english_course_browser.py` | Pass (exit 0) |
| `verify_eva_header.py` | Pass (exit 0) |
| `verify_evaluation_engineering.py` | Pass (exit 0) |
| `verify_evaluation_engineering_browser.py` | Pass (exit 0) |
| `verify_fine_tuning_lab_model.cjs` | Pass (exit 0) |
| `verify_fine_tuning_workshop_browser.py` | Pass (exit 0) |
| `verify_flow_routing.py` | Pass (exit 0) |
| `verify_foundation_llm_lab_browser.py` | Pass (exit 0) |
| `verify_foundation_llm_lab_model.cjs` | Pass (exit 0) |
| `verify_header_full_bleed.py` | Pass (exit 0) |
| `verify_home_navigation.py` | Pass (exit 0) |
| `verify_integrated_flowcharts.py` | Pass (exit 0) |
| `verify_langchain_course.py` | Pass (exit 0) |
| `verify_langchain_integration_browser.py` | Pass (exit 0) |
| `verify_langchain_mobile.py` | Pass (exit 0) |
| `verify_langchain_presentation.py` | Pass (exit 0) |
| `verify_language_coverage.py` | Pass (exit 0) |
| `verify_learning_presentation.py` | Pass (exit 0) |
| `verify_libraries_programming_workshops.cjs` | Pass (exit 0) |
| `verify_libraries_programming_workshops.py` | Pass (exit 0) |
| `verify_ml_dl_lab_browser.py` | Pass (exit 0) |
| `verify_ml_dl_lab_model.cjs` | Pass (exit 0) |
| `verify_programming_course.py` | Pass (exit 0) |
| `verify_programming_course_browser.py` | Pass (exit 0) |
| `verify_programming_runner.py` | Pass (exit 0) |
| `verify_programming_shell.py` | Pass (exit 0) |
| `verify_programming_shell_ui.py` | Pass (direct retry and pinned offline replay) |
| `verify_programming_walkthroughs.py` | Pass (exit 0) |
| `verify_programming_workshop_templates.py` | Pass (exit 0) |
| `verify_rag_data_workshops.cjs` | Pass (exit 0) |
| `verify_rag_data_workshops.py` | Pass (exit 0) |
| `verify_reading_ui.py` | Pass (exit 0) |
| `verify_seo_browser.py` | Pass (exit 0) |
| `verify_seo_site.py` | Pass (exit 0) |
| `verify_supplemental_integration.py` | Pass (exit 0) |
| `verify_technical_depth.py` | Pass (exit 0) |
| `verify_technical_depth_browser.py` | Pass (exit 0) |
| `verify_worked_examples.py` | Pass (exit 0) |
| `verify_workshop_links.py` | Pass (exit 0) |

The two catalog/visual builders and `translation_packs.py verify` were
executed in a disposable checkout. The latter reserializes its existing
manifest; that change was discarded and never staged. The two
supplemental builders used `--check`. The SEO builder used
`--output` in a temporary destination with `https://knowledge.example/`
as the placeholder domain. No deployment was attempted.

| Additional acceptance check | Final result |
| --- | --- |
| Outline and chapter blocks | Pass: 12/12 exact titles, six required components, 84 aligned English/Roman Hinglish paragraphs, 77 artifact hashes, 12 isolated offline labs and capstone. |
| EVA mobile and navigation | Pass: 393 and 1440px, 12 aliases, 12 chapters and 22 previous/next transitions each; 3 actual Pyodide labs at 393px. |
| LangChain parity and mobile | Pass: 28/28 actual mock labs, 84 chapter/width presentation combinations, all sidebar/search links, offline capstone. |
| Header geometry and visual evidence | Pass: 106 shared header captures, 61 EVA captures, 80 comparison captures; 12/12 view-width combinations, RGB255 top, 15.91:1 minimum contrast, 32px inset, 0 overflow at 320px. |
| Internal links and deep links | Pass: 777 relative Markdown paths, zero missing; generated HTML canonical sitemap/hreflang and anchors verified, 13,238 pages, 15 courses. |
| Translation manifests, schema and content hashes | Pass: 278 structured packs, 24 Fine-tuning packs, separate supplements, canonical denominator 13. Both catalogs, manifests, source files, chapter JSON and shared header are byte-identical to inspected main. |
| Markdown lint | Eligible files pass. Full scan reports only pre-existing MD047 single trailing newline in immutable `content/fine-tuning.md`; no canonical rewrite allowed. |
| External HTTP links | 551 distinct public destinations across base and added document links: 516 HTTP 200, 32 HTTP 403, two HTTP 503, one HTTP 410. All 16 EVA chapter URLs and new calibration source return HTTP 200. The new observed 403 on the unchanged EC2 instance quota reference is an access denial, not a new link regression. Other 34 exceptions remain those in the previous external-link report. |
| Physical mobile device/native app | Unverified: actual browser-based Python with touch/mobile emulation passed, but no physical Pydroid, Termux or Replit mobile-device session was available. |
| Real evaluator and deployment | Unverified/out of scope: synthetic judges are not independent human calibration, and no live production model or custom domain was tested. |

The additional course README review boxes are paired English and Roman
Hinglish and do not change any chapter or translation pack. The original
canonical Fine-tuning source SHA-256 and raw source hashes remain exactly
as recorded above. The only changes in this delivery are the EVA review
notes, this report, the verbatim command transcript and before/after
evidence. All source and UI functionality is the same as `2bcf420`.

### PR delivery

| PR | Work | Status |
| --- | --- | --- |
| [#317](https://github.com/ReyanshDixit/Knowledge/pull/317) | Shared full-bleed header | Merged |
| [#318](https://github.com/ReyanshDixit/Knowledge/pull/318) | EVA course, registration and verification | Merged |
| [#319](https://github.com/ReyanshDixit/Knowledge/pull/319) | Full verification and scoped navigation-test correction | Merged |
| [#320](https://github.com/ReyanshDixit/Knowledge/pull/320) | Revised comparison verification and screenshots | Local checks pass; live PR records exact hosted checks and squash-merge state |

Branch: `curriculum/step-8-integration-verify`. No new Part A or Part B
branch is needed because their implementation is already merged.
Only squash-merge #320 after both hosted checks pass at its final head;
delete the branch and confirm this exact report and evidence on main.
The PR description will record the resulting merge SHA and branch deletion.
Normal revert of #320 removes the revised evidence only, retaining the
course, original header fix and original verification.
