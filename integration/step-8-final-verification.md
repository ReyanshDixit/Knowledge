# Evaluation Engineering and header final verification

## Scope and result of the fresh scan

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
