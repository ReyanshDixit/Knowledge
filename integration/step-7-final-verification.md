# Final curriculum verification

## Assumptions and scope

Consolidate the existing curriculum and verify the actual website. No chapter
prose, canonical Fine-tuning source, translation pack, original diagram or lab
is rewritten. The two PRs separate the contributor index and consolidated audit
from the full-bleed header implementation and screenshot evidence.

## Fresh main scan

Main before any edits: ced944c7bf5aa4cd49b6061513f37fa32273682f.
All requested artifacts existed, LangChain had 28 chapters, and the GitHub
merged-PR search returned #308–315. The open PR search returned zero results.
Nothing from Steps 1–6 was missing. Steps 1–2 used normal merge commits;
later work used squash merges. No direct-to-main delivery of these artifacts
was identified; history is unchanged.

| Artifact | Main status | PR |
| --- | --- | --- |
| [Gap matrix](../audit/gap-matrix.md) | Pass | [#308](https://github.com/ReyanshDixit/Knowledge/pull/308) |
| [Curriculum proposal](../design/curriculum-proposal.md) | Pass | [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) |
| [Evaluation engineering outline](../design/evaluation-engineering-outline.md) | Pass | [#310](https://github.com/ReyanshDixit/Knowledge/pull/310) |
| [LangChain course](../content/courses/langchain-ecosystem/README.md) | Pass | [#311](https://github.com/ReyanshDixit/Knowledge/pull/311) |
| [Presentation audit](../audit/presentation-consistency-langchain.md) | Pass | [#312](https://github.com/ReyanshDixit/Knowledge/pull/312), [#313](https://github.com/ReyanshDixit/Knowledge/pull/313), [#314](https://github.com/ReyanshDixit/Knowledge/pull/314) |
| [Integration report](langchain-ecosystem-integration-report.md) | Pass | [#315](https://github.com/ReyanshDixit/Knowledge/pull/315) |

## Acceptance matrix

Pass denotes observed repository/verification evidence; unverified is not a pass.

| Step | File | Linked for contributors | Merged PR | Acceptance evidence and limitation |
| --- | --- | --- | --- | --- |
| 1 | Pass | Fixed: root README index | Pass | Pass: 13-course baseline matrix, file evidence, top ten ranked gaps; historical audited revision is not today's counts. Live source availability separately checked below. |
| 2 | Pass | Fixed: root README index | Pass | Pass: three prioritized proposals, measurable outcomes, explicit process inputs/outputs/failures/recovery, dependencies and estimates. Proposals are designs, not implemented releases. |
| 3 | Pass | Fixed: root README index | Pass | Pass: 12 Evaluation Engineering chapters, concept/process, labs, primary source register, ten-question quiz/key, rubric and capstone. Step 4 explicitly changed scope to LangChain; the Evaluation Engineering implementation is not implied by the outline. |
| 4 | Pass | Pass: course/index/README | Pass | Pass: 5 parts, 28 chapters, 28 labs and diagrams, two locale packs; actual Pyodide mobile-emulated execution and capstone; physical Colab/Pydroid/Termux/Replit devices and live vendor exports unverified. |
| 5 | Pass | Fixed: root README index | Pass | Pass: README editorial measurements, original SVGs/packs unchanged, mobile-only Chapters and desktop rails; prior audit backfilled in #314. Header backdrop issue identified in Step 7, addressed separately below. |
| 6 | Pass | Pass: root README index | Pass | Pass: supplemental catalog, alias routes, five parts, 28 chapters, related reading, manifests, static diagram index, verification. No established reciprocal canonical chapter-link pattern to extend. |
| 7 | Pass | Pass: root README index | [#316](https://github.com/ReyanshDixit/Knowledge/pull/316) merged; [#317](https://github.com/ReyanshDixit/Knowledge/pull/317) records exact merge/check status | Pass: full-bleed white paint, sticky geometry, 32px simulated safe-area inset, screenshot pairs, complete regression and navigation crawl; external/physical-device exceptions explicit. |

The old design artifacts were reachable through the integration report but not
prominently linked directly from the root README. The contributor index now links
all six deliverables and the final report. No prior artifact was rewritten.

## Cross-artifact consistency

- The canonical catalog remains separate (13 courses, 24 approved locales).
  The supplemental catalog, manifest, five part headings, 28 chapters, 28
  diagram entries and 28 lab paths agree. English and Roman Hinglish are
  complete for all 28 lesson chapters; diagram labels/code are intentionally
  English shared technical assets, not English-only lesson chapters.
- [Registry verifier](../scripts/verify_supplemental_integration.py) checks
  hashes, sources, citation presence, lab/diagram assets and prerequisite
  anchors. The 65 canonical interactive diagrams and static LangChain registry
  remain separate.
- [Integration browser verifier](../scripts/verify_langchain_integration_browser.py)
  confirms all ten alias deep links, chapter order and all 54 adjacent
  transitions in both mobile and desktop views and checks the five prerequisite
  targets. No reverse metadata links were invented where no reciprocal pattern
  existed.
- The existing Fine-tuning source/pack invariant is protected. Canonical
  source and translation manifests and LangChain chapter/diagram/lab hashes
  are compared byte-for-byte with the scanned main revision.

## Verification results

Fresh baseline: all 40 routine Python/Node verification scripts passed.
The separate SEO build verified 13,236 pages, internal links, sitemap/canonical
agreement and reciprocal hreflang; seven slug tests and no-JS/interactive SEO
browser checks at 393/1440 passed. The three baseline mobile-emulated Pyodide
labs (chapters 1, 19, 21) produced their exact expected outputs.
The canonical translation verifier passed 278 structured packs and 24
Fine-tuning packs; deterministic course/catalog generation and scoped
coverage (13 original courses, 24 selected locales; supplement 28/28 in each
of en and hi-Latn) passed.

Markdown lint passed for README and the Step 1–7 documents under the documented
editorial conventions: line length, inline HTML, first-heading and compact
table formatting allowed; MD024 restricted to sibling headings, since
repeated “What it is”/“How it works” under distinct chapters are intentional.
473 relative documentation links resolved. [External link evidence](step-7-external-links.md):
476/522 HTTP 200, 43 HTTP 403 access denials, two HTTP 503 unavailable and one
HTTP 410 on the canonical AI Libraries TensorFlow citation. The official
no-query TensorFlow guide returned 200; the original source remains unchanged
because rewriting its URL would alter the canonical hash. These 46 exceptions
are explicitly open, not claimed as passed.

| Check | Fresh baseline | Header candidate |
| --- | --- | --- |
| [verify_additional_language_examples.py](../scripts/verify_additional_language_examples.py) | PASS | PASS |
| [verify_agents_harness_workshops.py](../scripts/verify_agents_harness_workshops.py) | PASS | PASS |
| [verify_catalog_browser.py](../scripts/verify_catalog_browser.py) | PASS | PASS |
| [verify_catalog_courses.py](../scripts/verify_catalog_courses.py) | PASS | PASS |
| [verify_chapter_navigation.py](../scripts/verify_chapter_navigation.py) | PASS | PASS |
| [verify_cloud_production_workshops.py](../scripts/verify_cloud_production_workshops.py) | PASS | PASS |
| [verify_course_translations.py](../scripts/verify_course_translations.py) | PASS | PASS |
| [verify_courses.py](../scripts/verify_courses.py) | PASS | PASS |
| [verify_docs_ui.py](../scripts/verify_docs_ui.py) | PASS | PASS |
| [verify_english_course_browser.py](../scripts/verify_english_course_browser.py) | PASS | PASS |
| [verify_fine_tuning_lab_model.cjs](../scripts/verify_fine_tuning_lab_model.cjs) | PASS | PASS |
| [verify_fine_tuning_workshop_browser.py](../scripts/verify_fine_tuning_workshop_browser.py) | PASS | PASS |
| [verify_flow_routing.py](../scripts/verify_flow_routing.py) | PASS | PASS |
| [verify_foundation_llm_lab_browser.py](../scripts/verify_foundation_llm_lab_browser.py) | PASS | PASS |
| [verify_foundation_llm_lab_model.cjs](../scripts/verify_foundation_llm_lab_model.cjs) | PASS | PASS |
| [verify_home_navigation.py](../scripts/verify_home_navigation.py) | PASS | PASS |
| [verify_integrated_flowcharts.py](../scripts/verify_integrated_flowcharts.py) | PASS | PASS |
| [verify_langchain_course.py](../scripts/verify_langchain_course.py) | PASS | PASS |
| [verify_langchain_integration_browser.py](../scripts/verify_langchain_integration_browser.py) | PASS | PASS |
| [verify_language_coverage.py](../scripts/verify_language_coverage.py) | PASS | PASS |
| [verify_learning_presentation.py](../scripts/verify_learning_presentation.py) | PASS | PASS |
| [verify_libraries_programming_workshops.cjs](../scripts/verify_libraries_programming_workshops.cjs) | PASS | PASS |
| [verify_libraries_programming_workshops.py](../scripts/verify_libraries_programming_workshops.py) | PASS | PASS |
| [verify_ml_dl_lab_browser.py](../scripts/verify_ml_dl_lab_browser.py) | PASS | PASS |
| [verify_ml_dl_lab_model.cjs](../scripts/verify_ml_dl_lab_model.cjs) | PASS | PASS |
| [verify_programming_course.py](../scripts/verify_programming_course.py) | PASS | PASS |
| [verify_programming_course_browser.py](../scripts/verify_programming_course_browser.py) | PASS | PASS |
| [verify_programming_runner.py](../scripts/verify_programming_runner.py) | PASS | PASS |
| [verify_programming_shell.py](../scripts/verify_programming_shell.py) | PASS | PASS |
| [verify_programming_shell_ui.py](../scripts/verify_programming_shell_ui.py) | PASS | PASS |
| [verify_programming_walkthroughs.py](../scripts/verify_programming_walkthroughs.py) | PASS | PASS |
| [verify_programming_workshop_templates.py](../scripts/verify_programming_workshop_templates.py) | PASS | PASS |
| [verify_rag_data_workshops.cjs](../scripts/verify_rag_data_workshops.cjs) | PASS | PASS |
| [verify_rag_data_workshops.py](../scripts/verify_rag_data_workshops.py) | PASS | PASS |
| [verify_reading_ui.py](../scripts/verify_reading_ui.py) | PASS | PASS |
| [verify_supplemental_integration.py](../scripts/verify_supplemental_integration.py) | PASS | PASS |
| [verify_technical_depth.py](../scripts/verify_technical_depth.py) | PASS | PASS |
| [verify_technical_depth_browser.py](../scripts/verify_technical_depth_browser.py) | PASS | PASS |
| [verify_worked_examples.py](../scripts/verify_worked_examples.py) | PASS | PASS |
| [verify_workshop_links.py](../scripts/verify_workshop_links.py) | PASS | PASS |
| [SEO static build](../scripts/build_seo_site.py) and [sitemap/links](../scripts/verify_seo_site.py) | PASS (13,236 pages) | PASS |
| [SEO browser](../scripts/verify_seo_browser.py) and [slug tests](../scripts/test_seo_slugs.py) | PASS (2 viewports; 7 tests) | PASS |
| [Mobile-emulated actual runtime](../scripts/verify_langchain_mobile.py) | PASS (3 labs) | PASS (28/28 labs and capstone) |
| [Pinned worker VM](../scripts/verify_browser_worker_engines.cjs) and capstone | Prior Step 6 PASS; unchanged engine | PASS (exact asset hashes and actual VM outputs; network-denied capstone 12/12, broken 11/12 blocked) |
| [Header geometry, pixel and notch test](../scripts/verify_header_full_bleed.py) | Baseline defect confirmed | PASS at 320/393/768/1440, both appearance modes; safe area 32px |
| Markdown/source link checks | PASS under conventions; 46 external exceptions | PASS under conventions; same external exceptions retained |
| [Presentation and chapter crawl](../scripts/verify_langchain_presentation.py) | Step 5/6 evidence | PASS (84 viewport/chapter pairs; every search and sidebar chapter at 393/1440) |

Final header candidate: **40/40 Python verification scripts and 6/6 Node
verification scripts passed**, plus deterministic build/catalog/translation
verification and seven SEO slug tests. The new header verifier and presentation
crawler are included in the 40 Python count. All 28 LangChain titles were
searched and clicked individually; all 28 sidebar entries and direct catalog
links resolved. The existing integration verifier also exercised all 54
adjacent transitions per viewport. The rendered course has 28 accessible
static diagrams; the 65 dynamic canonical flowcharts still pass at all four
widths. The SEO static index/anchor check remained green.

The shared header source, interactive shells and SEO template are the only
site presentation changes. The Fine-tuning manifest source SHA-256 remains
a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b.
All original source, translation, chapter, lab, and diagram files are unchanged.
The 13-course canonical coverage and 24 selected locales remain identical.

## Header defect and change boundary

The baseline main header used translucent white and backdrop blur. The
full-screen native dialog backdrop painted its top grey in search; the drawer
occupied the header band. The standalone LangChain shell had a different
header and no safe-area top padding. Generated index pages had a transparent,
bordered, non-sticky header. These are UI issues, not curriculum defects.

Header changes are confined to [shared header CSS](../content/knowledge-header.css),
the [main reader](../index.html), [LangChain reader](../content/courses/langchain-ecosystem/reader.html)
and [section tracking](../content/courses/langchain-ecosystem/reader.js), the
[SEO template](../scripts/build_seo_site.py), and two browser verifiers.
Both readers and generated indexes use viewport-fit=cover. The header is
solid white, full width, sticky at y=0, without top border/radius/shadow.
Drawer and modal backdrops are clipped below the white band; dialogs stay
below the header and chapter offsets include the actual safe-area top.

[Before/after screenshots](step-7-header-before-after/README.md) show the
same views at 393/768/1440 and a 32px simulated notch, plus full mobile search.
Before search top paint was RGB(170,170,170); after is RGB(255,255,255).
The mobile band is 56px (88px with simulated inset), desktop 64px.
Both preference modes and 320/393/768/1440px passed pixel, contrast,
header geometry, no overlap, and no horizontal overflow assertions.
The actual CSS environment variable was set by Chromium CDP; this is not
physical iOS Safari validation.

Reproduce the header check using a fresh static build, Chromium and Pillow:

```bash
python scripts/build_seo_site.py --output /tmp/knowledge-header-check --base-url https://knowledge.example/
python scripts/verify_header_full_bleed.py --site /tmp/knowledge-header-check --output /tmp/knowledge-header-evidence
python scripts/verify_langchain_presentation.py
```

## Unverified and deferred scope

- Structural bilingual parity is not independent human semantic review of
  every one of the existing translations.
- Actual device browsers (especially iOS Safari notches), native Android
  Python apps, and live LangSmith/Langfuse exports are unverified here; mock
  behavior is verified in a real mobile-emulated Chromium runtime.
- A source URL status is not proof every quoted technical claim is correct.
  External services unavailable to the checker are recorded, not silently
  treated as broken or valid. Immutable sources are not rewritten.
- Implementing the Evaluation Engineering curriculum and remaining ranked gaps
  belongs to future explicitly requested work, not this consolidation.

## PRs and rollback

[Consolidation PR #316](https://github.com/ReyanshDixit/Knowledge/pull/316) squash-merged at 406f66b, both hosted checks passed, branch deleted. It adds this report, the external link evidence and the contributor index. The second [PR #317](https://github.com/ReyanshDixit/Knowledge/pull/317) addresses only the header, verification and evidence; exact hosted check and merge status are recorded on the PR. Reverting the header PR restores
the original reader chrome; reverting the consolidation PR removes only the
new links/report. No canonical content or locale identity is changed.

## Evaluation Engineering follow-up

The expanded Step 7 also implements the approved EVA outline. The preceding report
records the initial consolidation and header repair; the following is the fresh
scan and additive course-delivery audit. No prior artifact was missing. Main
before this addition was `5c573d073ab7a5f166876ecba0e840ac405531aa`; the fresh
checkout was clean and up to date, and the GitHub open PR collection was empty.

| Prior deliverable | Verified main artifact | Merged PR |
| --- | --- | --- |
| Gap matrix | `audit/gap-matrix.md` | [#308](https://github.com/ReyanshDixit/Knowledge/pull/308) |
| Curriculum proposal | `design/curriculum-proposal.md` | [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) |
| EVA outline | `design/evaluation-engineering-outline.md` | [#310](https://github.com/ReyanshDixit/Knowledge/pull/310) |
| LangChain course | 28 chapters, 5 parts | [#311](https://github.com/ReyanshDixit/Knowledge/pull/311) |
| Presentation audit | `audit/presentation-consistency-langchain.md` | [#312–314](https://github.com/ReyanshDixit/Knowledge/pull/314) |
| Integration | `integration/langchain-ecosystem-integration-report.md` | [#315](https://github.com/ReyanshDixit/Knowledge/pull/315) |
| Header and initial verification | Report, shared CSS, 10 screenshots | [#316](https://github.com/ReyanshDixit/Knowledge/pull/316), [#317](https://github.com/ReyanshDixit/Knowledge/pull/317) |

The new [Evaluation Engineering course](../content/courses/evaluation-engineering/README.md)
implements the 12 exact outline titles across three ordered parts. Each chapter
has seven aligned original paragraphs (English and Roman Hinglish), an everyday
analogy, process inputs/outputs and failure/recovery, a synthetic worked example,
references, a static SVG with Mermaid/ASCII equivalents, and an editable
standard-library-only Python mock lab. The [English assessment](../content/courses/evaluation-engineering/assessment.md)
and [Hinglish assessment](../content/courses/evaluation-engineering/assessment-hi-Latn.md)
include the quiz, rubric and Acme Learning Shop capstone. The
[reference capstone](../content/courses/evaluation-engineering/labs/capstone.py)
uses 60 frozen held-out cases across four task families, four development cases,
20 separate scripted calibration pairs, actual local measurements, a blocked
unauthorized synthetic action, blocked missing cases and deterministic baseline
restoration. Scripted judge evidence is advisory; it is not independent human
or live-model validation.

Catalog, search and navigation use a separate `evaluation-engineering`
supplemental entry; canonical coverage stays 13 courses and existing locale packs
are unchanged. The shared reader reuses the existing header CSS and maintains
separate saved progress and locale keys. The SEO builder generates two additional
crawlable bilingual course indexes. The 12 deep links, aliases, diagram assets,
labs, and related prerequisite anchors are registered. Existing LangChain
lesson text and translations are byte-identical.

The exact old header cause was a translucent white top region over a blurred
background, compounded by the dialog backdrop painting over the top and absent
safe-area padding. PR #317 already fixed it on main. A fresh baseline replay of
106 screenshots and 84 LangChain chapter presentation comparisons passed;
all five replayed after-screenshots match the committed images byte for byte.
No second header patch or duplicate PR is justified. The new EVA reader
inherits the same full-bleed style. Its [new screenshot evidence](step-7-eva-header/README.md)
records 61/61 Chromium checks, at widths 320/393/768/1440, light and dark
preference, top and scrolled, browse/search/chapter drawers and direct reader
links, plus actual CDP simulated top inset of 32 CSS pixels. Top pixels were
white RGB255, controls had adequate contrast, no overflow or overlap, and
header height stayed 56/64px or 88px with the simulated inset.
[Original before/after evidence](step-7-header-before-after/README.md) remains
unchanged.

### EVA and regression evidence

- All 12 standard-library scripts ran successfully in isolated local Python with
  network access blocked and matched fixed expected outputs; both language
  packs, 77 hashed artifacts, diagrams and exact source-to-pack schema verified.
- Capstone known-bad adapter blocked; the healthy candidates passed; missing
  rows and an entire missing task family block rather than crash or pass.
- Actual pinned Pyodide at 393 CSS pixels ran labs 1, 4 and 9 in the editable
  reader with exact output. All 12 chapter aliases, all 12 chapters, diagrams,
  English/Hinglish parity and 22 adjacent links per tested width passed at
  393 and 1440. Physical mobile execution remains unverified.
- All 16 EVA primary source URLs returned HTTP 200. Full baseline external
  replay normalized by removing fragments found 487 HTTP 200, 31 HTTP 403,
  two HTTP 503, one HTTP 410. Existing exceptions remain documented in the
  [external link report](step-7-external-links.md). No canonical source was
  modified solely to repair an external link.
- The Fine-tuning Markdown and JavaScript SHA-256 digests remain
  `ce1365a810c527f03c0b962e23c53043bfd377879061f06e59b931f7e42e4e59` and
  `354c7178f65a92c27608d8aaa5deb9f734f7cd1dfea0186df94d715d88c7846b`.
  Existing source, structured pack and canonical catalog bytes are unchanged.
  The sole parent manifest content change is the new supplemental entry.

### Consolidated verification results

All 43 repository Python verification scripts and all six Node verification
scripts completed successfully during this delivery. Unchanged canonical
course checks started while the new supplement was being assembled; the
affected supplemental, catalog, translation, reader, SEO, header and
content-schema checks ran against the integrated candidate. The original
worker VM test initially hit its 20-second local timeout while other
checks ran; the unmodified test passed on retry with the exact pinned
runtime assets. No timeout or check was weakened.

| Check | Result |
| --- | --- |
| `verify_evaluation_engineering.py`, `verify_supplemental_integration.py`, `verify_catalog_courses.py`, `verify_langchain_course.py`, `verify_course_translations.py` | Pass: exact chapter-source/pack parity, 12 EVA and 28 LangChain chapters/labs, 77 EVA hashes, existing 278 structured translations. |
| `verify_evaluation_engineering_browser.py`, `verify_langchain_integration_browser.py`, `verify_langchain_mobile.py` | Pass: EVA 12/12 and LangChain 28/28 navigation at 393/1440, aliases and adjacent links; 3 EVA and 28 LangChain actual Pyodide labs, LangChain capstone. |
| EVA capstone actual Pyodide at 393px | Pass: exact native Python result with nonlocal network blocked; 60 held-out, known-bad blocked, baseline restoration. |
| `verify_eva_header.py`, `verify_header_full_bleed.py`, `verify_langchain_presentation.py` | Pass: 61 + 106 header snapshots, 84 presentation checks, all 28 LC title searches/sidebar clicks at mobile and desktop. |
| All other 30 Python `verify_*.py` scripts | Pass: original course hashes, workshops, programming, technical-depth browser checks, 65 original diagrams, reading and navigation. |
| All six Node `verify_*.cjs` scripts | Pass: real model calculations and pinned worker engines, package graphs, UTF-8 output limit, network rejection. |
| `build_langchain_course.py --check`, `build_supplemental_catalog.py --check` | Pass: LC unchanged; two supplemental entries, 40 chapters and diagrams. |
| `translation_packs.py verify`, `translation_coverage.py` | Pass: 24 verified Fine-tuning packs; canonical 13-course denominator unchanged, EVA en/hi-Latn 12/12 separately registered. |
| `build_seo_site.py`, `verify_seo_site.py`, `test_seo_slugs.py`, `verify_seo_browser.py` | Pass: 13,238 pages, 15 courses, 319 published course-language versions, sitemap and reciprocal hreflang, 12,915 canonical chapter URLs, seven slug tests, no-JS EVA/LC anchor and live reader links at 393/1440. |
| Markdown lint | All changed and eligible repository Markdown passes. Full scan found one pre-existing MD047 trailing-newline violation in the protected `content/fine-tuning.md`; baseline file reproduces it. It is intentionally not repaired because source bytes must remain unchanged. |
| Internal document links | Pass: 653 locally resolved document links before the final evidence-only report update, no missing targets. Generated index crawler verifies actual anchors. |
| External links | 16/16 EVA primary URLs HTTP 200; 34 legacy destinations returned 403, 503 or 410. Existing exceptions are preserved and explicitly reported, not counted as successful links. |

The original Fine-tuning translation source SHA-256 remains
`a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b`.
The canonical JSON/JS/Markdown source and existing translation bytes
were checked against main, with the parent manifest changing only by the
new supplemental entry. Existing LangChain source and locale digests are
unchanged.

**Delivery PR:** [#318 — Add Evaluation Engineering course](https://github.com/ReyanshDixit/Knowledge/pull/318),
branch `curriculum/step-7-evaluation-engineering`. The initial complete
candidate head `cbae37998e86c97f5547f93e88addd4cb7eaeda5` passed both
hosted checks: Knowledge SEO validation run
[52468469213](https://github.com/ReyanshDixit/Knowledge/actions/runs/52468469213)
and GitGuardian Security Checks. This final report update is documentation
only and the PR must pass the hosted checks again at its exact final head
before squash merge. The live PR is the authority for final merge state.
PR #317 supplies the already merged header implementation and screenshot
pair; no redundant second header PR was opened.

**Unverified/deferred:** physical iPhone/Android Safari and native mobile
Python app runs; independent human rubric agreement, live model judgment
and deployed production evidence; immutable Fine-tuning newline and
existing external source exceptions. No new paid API, secrets, personal
records, hosted service or real-world actions were introduced.
