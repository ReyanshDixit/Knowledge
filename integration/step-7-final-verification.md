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
| 7 | In this report | Pass: root README index | Pending until gates pass | Header PR separately verifies full-bleed white paint, sticky geometry and safe-area inset. |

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
| [verify_additional_language_examples.py](../scripts/verify_additional_language_examples.py) | PASS | Pending header candidate |
| [verify_agents_harness_workshops.py](../scripts/verify_agents_harness_workshops.py) | PASS | Pending header candidate |
| [verify_catalog_browser.py](../scripts/verify_catalog_browser.py) | PASS | Pending header candidate |
| [verify_catalog_courses.py](../scripts/verify_catalog_courses.py) | PASS | Pending header candidate |
| [verify_chapter_navigation.py](../scripts/verify_chapter_navigation.py) | PASS | Pending header candidate |
| [verify_cloud_production_workshops.py](../scripts/verify_cloud_production_workshops.py) | PASS | Pending header candidate |
| [verify_course_translations.py](../scripts/verify_course_translations.py) | PASS | Pending header candidate |
| [verify_courses.py](../scripts/verify_courses.py) | PASS | Pending header candidate |
| [verify_docs_ui.py](../scripts/verify_docs_ui.py) | PASS | Pending header candidate |
| [verify_english_course_browser.py](../scripts/verify_english_course_browser.py) | PASS | Pending header candidate |
| [verify_fine_tuning_lab_model.cjs](../scripts/verify_fine_tuning_lab_model.cjs) | PASS | Pending header candidate |
| [verify_fine_tuning_workshop_browser.py](../scripts/verify_fine_tuning_workshop_browser.py) | PASS | Pending header candidate |
| [verify_flow_routing.py](../scripts/verify_flow_routing.py) | PASS | Pending header candidate |
| [verify_foundation_llm_lab_browser.py](../scripts/verify_foundation_llm_lab_browser.py) | PASS | Pending header candidate |
| [verify_foundation_llm_lab_model.cjs](../scripts/verify_foundation_llm_lab_model.cjs) | PASS | Pending header candidate |
| [verify_home_navigation.py](../scripts/verify_home_navigation.py) | PASS | Pending header candidate |
| [verify_integrated_flowcharts.py](../scripts/verify_integrated_flowcharts.py) | PASS | Pending header candidate |
| [verify_langchain_course.py](../scripts/verify_langchain_course.py) | PASS | Pending header candidate |
| [verify_langchain_integration_browser.py](../scripts/verify_langchain_integration_browser.py) | PASS | Pending header candidate |
| [verify_language_coverage.py](../scripts/verify_language_coverage.py) | PASS | Pending header candidate |
| [verify_learning_presentation.py](../scripts/verify_learning_presentation.py) | PASS | Pending header candidate |
| [verify_libraries_programming_workshops.cjs](../scripts/verify_libraries_programming_workshops.cjs) | PASS | Pending header candidate |
| [verify_libraries_programming_workshops.py](../scripts/verify_libraries_programming_workshops.py) | PASS | Pending header candidate |
| [verify_ml_dl_lab_browser.py](../scripts/verify_ml_dl_lab_browser.py) | PASS | Pending header candidate |
| [verify_ml_dl_lab_model.cjs](../scripts/verify_ml_dl_lab_model.cjs) | PASS | Pending header candidate |
| [verify_programming_course.py](../scripts/verify_programming_course.py) | PASS | Pending header candidate |
| [verify_programming_course_browser.py](../scripts/verify_programming_course_browser.py) | PASS | Pending header candidate |
| [verify_programming_runner.py](../scripts/verify_programming_runner.py) | PASS | Pending header candidate |
| [verify_programming_shell.py](../scripts/verify_programming_shell.py) | PASS | Pending header candidate |
| [verify_programming_shell_ui.py](../scripts/verify_programming_shell_ui.py) | PASS | Pending header candidate |
| [verify_programming_walkthroughs.py](../scripts/verify_programming_walkthroughs.py) | PASS | Pending header candidate |
| [verify_programming_workshop_templates.py](../scripts/verify_programming_workshop_templates.py) | PASS | Pending header candidate |
| [verify_rag_data_workshops.cjs](../scripts/verify_rag_data_workshops.cjs) | PASS | Pending header candidate |
| [verify_rag_data_workshops.py](../scripts/verify_rag_data_workshops.py) | PASS | Pending header candidate |
| [verify_reading_ui.py](../scripts/verify_reading_ui.py) | PASS | Pending header candidate |
| [verify_supplemental_integration.py](../scripts/verify_supplemental_integration.py) | PASS | Pending header candidate |
| [verify_technical_depth.py](../scripts/verify_technical_depth.py) | PASS | Pending header candidate |
| [verify_technical_depth_browser.py](../scripts/verify_technical_depth_browser.py) | PASS | Pending header candidate |
| [verify_worked_examples.py](../scripts/verify_worked_examples.py) | PASS | Pending header candidate |
| [verify_workshop_links.py](../scripts/verify_workshop_links.py) | PASS | Pending header candidate |
| SEO static build and sitemap/links | PASS (13,236 pages) | Pending |
| SEO browser and slug tests | PASS (2 viewports; 7 tests) | Pending |
| Mobile-emulated actual runtime | PASS (3 labs) | Pending |
| Pinned worker VM and capstone | Prior Step 6 PASS; unchanged engine | Pending |
| Header geometry, pixel and notch test | Baseline defect confirmed | Pending |
| Markdown/source link checks | PASS under conventions; 46 external exceptions | Pending |

## Header defect and change boundary

The baseline main header used translucent white and backdrop blur. The
full-screen native dialog backdrop painted its top grey in search; the drawer
occupied the header band. The standalone LangChain shell had a different
header and no safe-area top padding. Generated index pages had a transparent,
bordered, non-sticky header. These are UI issues, not curriculum defects.

Header changes are confined to a shared CSS file, both interactive header
shells, their safe-area-aware navigation offsets, the generated index/article
template and a browser verifier. Before/after screenshot evidence is captured
from Chromium; the safe-area test uses the actual CSS env value through a CDP
32px inset override, not a physical iPhone.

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

The consolidation PR adds this report, the external link evidence and the contributor index. The second
PR addresses only the header and evidence. Reverting the header PR restores
the original reader chrome; reverting the consolidation PR removes only the
new links/report. No canonical content or locale identity is changed.
