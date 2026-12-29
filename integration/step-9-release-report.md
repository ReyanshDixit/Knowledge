# Release gate and convergence report

## Decision: NO SHIP

Baseline: 4d0eb398807a9650fe4ce2d6e33359913889737d. Previous reports are historical evidence, not substitutes for fresh verification. Promotion requires independent verifier and critic sign-off. The subagent tool is unavailable; neither sign-off can honestly be emitted. No production deployment, tag or merge is authorized by this incomplete gate. The first version marker is 0.1.0-rc.1 (no prior tag).

## Fresh rescan

[Verbatim command transcript](step-9-repository-scan.txt) preserves all seven requested commands and outputs. Checkout and fast-forward-only pull returned clean, up-to-date main. EVA returned EXISTS. GitHub API verified each PR #308–320 was merged and zero open PRs before edits.

| Item | Expected | Observed | Status |
| --- | --- | --- | --- |
| Step 1 | Tracked on main and merged PR | [audit/gap-matrix.md](../audit/gap-matrix.md), #308 | Pass |
| Step 2 | Tracked on main and merged PR | [design/curriculum-proposal.md](../design/curriculum-proposal.md), #309 | Pass |
| Step 3 | Tracked on main and merged PR | [design/evaluation-engineering-outline.md](../design/evaluation-engineering-outline.md), #310 | Pass |
| Step 4 | Tracked on main and merged PR | [content/courses/langchain-ecosystem/manifest.json](../content/courses/langchain-ecosystem/manifest.json), #311 | Pass |
| Step 5 | Tracked on main and merged PR | [audit/presentation-consistency-langchain.md](../audit/presentation-consistency-langchain.md), #312–314 | Pass |
| Step 6 | Tracked on main and merged PR | [integration/langchain-ecosystem-integration-report.md](../integration/langchain-ecosystem-integration-report.md), #315 | Pass |
| Step 7 | Tracked on main and merged PR | [integration/step-7-final-verification.md](../integration/step-7-final-verification.md), #316–318 | Pass |
| Step 8 | Tracked on main and merged PR | [integration/step-8-final-verification.md](../integration/step-8-final-verification.md), #319–320 | Pass |
| Main | Clean, current | 4d0eb398807a9650fe4ce2d6e33359913889737d | Pass |
| EVA | 12 chapters | EXISTS; 12 chapter JSON files | Pass |
| LangChain | 28 chapters | 28 chapter JSON files | Pass |
| Header | Shared CSS | [knowledge-header.css](../content/knowledge-header.css) | Pass |
| Open PRs | No failing PR | Zero | Pass |
| Script inventory | All verification scripts identified | Transcript and checks below | Pass |

## Step coverage

| Step | Deliverable | On main | PR number | Status |
| --- | --- | --- | --- | --- |
| 1 | [audit/gap-matrix.md](../audit/gap-matrix.md) | Yes | #308 | Pass (artifact and merge) |
| 2 | [design/curriculum-proposal.md](../design/curriculum-proposal.md) | Yes | #309 | Pass (artifact and merge) |
| 3 | [design/evaluation-engineering-outline.md](../design/evaluation-engineering-outline.md) | Yes | #310 | Pass (artifact and merge) |
| 4 | [content/courses/langchain-ecosystem/manifest.json](../content/courses/langchain-ecosystem/manifest.json) | Yes | #311 | Pass (artifact and merge) |
| 5 | [audit/presentation-consistency-langchain.md](../audit/presentation-consistency-langchain.md) | Yes | #312–314 | Pass (artifact and merge) |
| 6 | [integration/langchain-ecosystem-integration-report.md](../integration/langchain-ecosystem-integration-report.md) | Yes | #315 | Pass (artifact and merge) |
| 7 | [integration/step-7-final-verification.md](../integration/step-7-final-verification.md) | Yes | #316–318 | Pass (artifact and merge) |
| 8 | [integration/step-8-final-verification.md](../integration/step-8-final-verification.md) | Yes | #319–320 | Pass (artifact and merge) |
| 9 | Release report, version candidate, runbook and screenshots | No; candidate only | Pending review | Unverified promotion |

## Baseline comparison

Fresh baseline at 4d0eb39: all 57 executable scripts passed. Candidate checks were rerun for the presentation changes; baseline-only results are explicitly labeled. Generated builders executed in a disposable checkout. See [command evidence](step-9-verification-results.json).

| Check | Baseline result | Current result | Delta | Status |
| --- | --- | --- | --- | --- |
| verify_additional_language_examples | Pass | Pass | 0 | Pass |
| verify_agents_harness_workshops | Pass | Pass | 0 | Pass |
| verify_catalog_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_catalog_courses | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_chapter_navigation | Pass | Pass | 0 | Pass |
| verify_cloud_production_workshops | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_course_translations | Pass | Pass | 0 | Pass |
| verify_courses | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_docs_ui | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_english_course_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_eva_header | Pass | Pass | 0 | Pass |
| verify_evaluation_engineering | Pass | Pass | 0 | Pass |
| verify_evaluation_engineering_browser | Pass | Pass | 0 | Pass |
| verify_fine_tuning_workshop_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_flow_routing | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_foundation_llm_lab_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_header_full_bleed | Pass | Pass | 0 | Pass |
| verify_home_navigation | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_integrated_flowcharts | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_langchain_course | Pass | Pass | 0 | Pass |
| verify_langchain_integration_browser | Pass | Pass | 0 | Pass |
| verify_langchain_mobile | Pass | Pass | 0 | Pass |
| verify_langchain_presentation | Pass | Pass | 0 | Pass |
| verify_language_coverage | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_learning_presentation | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_libraries_programming_workshops | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_ml_dl_lab_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_programming_course | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_programming_course_browser | Pass | Pass | 0 | Pass |
| verify_programming_runner | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_programming_shell | Pass | Pass | 0 | Pass |
| verify_programming_shell_ui | Pass | Pass | 0 | Pass |
| verify_programming_walkthroughs | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_programming_workshop_templates | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_rag_data_workshops | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_reading_ui | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_seo_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_seo_site | Pass | Pass | 0 | Pass |
| verify_supplemental_integration | Pass | Pass | 0 | Pass |
| verify_technical_depth | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_technical_depth_browser | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_worked_examples | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_workshop_links | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_browser_worker_engines | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_fine_tuning_lab_model | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_foundation_llm_lab_model | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_libraries_programming_workshops | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_ml_dl_lab_model | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| verify_rag_data_workshops | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| build_course_catalog | Pass | Pass | 0 | Pass |
| build_langchain_course | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| build_seo_site | Pass | Pass | 0 | Pass |
| build_supplemental_catalog | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| build_visuals | Pass | Pass | 0 | Pass |
| test_seo_slugs | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| translation_coverage | Pass | Baseline only; candidate unverified | Not established | Baseline only; candidate unverified |
| translation_packs | Pass | Pass | 0 | Pass |
| markdown | Pass except immutable newline | Pass | See evidence | Pass |
| links | 516/551 HTTP 200; 35 exceptions | Unverified (not completed) | See evidence | Unverified (not completed) |
| security | Hosted secret scan passed, full dependency audit not established | Pass | See evidence | Pass |
| a11y | Fail: 6 axe rule/view-width findings | Pass | See evidence | Pass |

## Header matrix

Fresh actual candidate screenshots; strict tests assert white top pixels, flush geometry, no overflow, no border/radius, control contrast, sticky position. Baseline light and dark checked separately; candidate axe run checks geometry in all 12 cells.

| View | Width | Status | Screenshot path |
| --- | --- | --- | --- |
| Browse | 320 | Pass | [Sheet](step-9-header-matrix/candidate-320.png) |
| Search | 320 | Pass | [Sheet](step-9-header-matrix/candidate-320.png) |
| Chapter reader | 320 | Pass | [Sheet](step-9-header-matrix/candidate-320.png) |
| Browse | 393 | Pass | [Sheet](step-9-header-matrix/candidate-393.png) |
| Search | 393 | Pass | [Sheet](step-9-header-matrix/candidate-393.png) |
| Chapter reader | 393 | Pass | [Sheet](step-9-header-matrix/candidate-393.png) |
| Browse | 768 | Pass | [Sheet](step-9-header-matrix/candidate-768.png) |
| Search | 768 | Pass | [Sheet](step-9-header-matrix/candidate-768.png) |
| Chapter reader | 768 | Pass | [Sheet](step-9-header-matrix/candidate-768.png) |
| Browse | 1440 | Pass | [Sheet](step-9-header-matrix/candidate-1440.png) |
| Search | 1440 | Pass | [Sheet](step-9-header-matrix/candidate-1440.png) |
| Chapter reader | 1440 | Pass | [Sheet](step-9-header-matrix/candidate-1440.png) |

[Simulated 32px inset at 393px](step-9-header-matrix/candidate-safe-area-393.png). Shared header candidate run: Pass; EVA candidate header run: Pass. Native physical mobile is unverified.

## Security and privacy

The reader stores locale/progress in browser localStorage. The shell uses pinned runtime bytes with SHA-256 verification, opaque sandbox and restrictive CSP. KnowledgeRunner uses loopback, origin/host checks, bounded concurrency, non-root network-disabled disposable containers, no host mounts and fails closed. Threats include edited code, compromised dependencies, origin bypass, denial-of-service, local device sharing, and untrusted external content. No production deployment or complete runtime isolation certification is claimed.

[Runtime inventory](step-9-runtime-inventory.json) and [dependency results](step-9-dependency-audit.json). Container transitive inspection unverified: Docker absent.
- Tracked UTF-8 files scanned 731 credential-pattern matches [] lab email matches []
- Runtime inventory 18 components; includes browser assets and image digests; not a transitively scanned Docker SBOM
- typescript 5.8.3: No OSV advisory match
- sql.js 1.13.0: No OSV advisory match
- numpy 2.0.2: No OSV advisory match
- pandas 2.2.3: No OSV advisory match
- python-dateutil 2.9.0.post0: No OSV advisory match
- six 1.16.0: No OSV advisory match
- pytz 2024.1: No OSV advisory match
- pyodide 0.27.7: No OSV advisory match

## Local render measurements

[40 measured navigations](step-9-performance.json), 10 cold and 10 warm per viewport. p95 nearest-rank with n=10 is the maximum observed, not a stable production SLI. Cache proxy is same-origin Resource Timing transferSize=0 with positive decoded bytes.
- 393-cold: median 173.5 ms; p95 470.21 ms; cache proxy 7.7%.
- 393-warm: median 158.6 ms; p95 477.19 ms; cache proxy 76.9%.
- 1440-cold: median 263.2 ms; p95 666.96 ms; cache proxy 7.7%.
- 1440-warm: median 203.0 ms; p95 525.3 ms; cache proxy 76.9%.

## Performance and accessibility

[Axe and keyboard measurements](step-9-a11y-header.json); minimum measured contrast 15.91:1; [timings](step-9-timings.json) are individual local navigation samples, not production p95/cache hit rate.

## Concrete hardening fixes

- Shell line-number gutter: contrast failure at all four reader widths, fixed by changing #858e99 to #aab2bc on #26282c in content/programming-shell.css (line 9).
- Both supplemental readers: expected-output scroll region lacked keyboard access at 320/393px. Add tabindex=0, region role, and aria-labelledby=expectedTitle in reader.html (line 97); shared reader.css supplies focus-visible outline. No prose or JSON changed.
- [Before axe findings](step-9-a11y-before.json) and [after axe findings](step-9-a11y-header.json): six findings to zero across twelve view-width cells. No reduction in checking scope.

## Protected artifacts

[SHA-256 inventory](step-9-protected-sha256.txt) covers 572 tracked non-presentation course, translation and catalog files. SHA-256 check passes all 572. Three supplemental presentation-shell files were deliberately omitted from this immutable-content inventory and changed; no chapter, locale, canonical source hash or catalog changed.

## Cycle record and convergence

| Workstream | Input and success criterion | Result |
| --- | --- | --- |
| W1 security/privacy | Runtime, runner and examples | Pass |
| W2 content | Schema and parity | Pass / Pass |
| W3 links/navigation | Anchors and links | Pass / Unverified (not completed) |
| W4 UI | 12 cells, safe area and overflow | Pass |
| W5 performance/a11y | Axe, keyboard and timings | Pass |
| W6 artifacts | Candidate version, notes and runbook | Prepared, not promoted |

Cycle 1: complete baseline executable test run, header and accessibility audit. Six axe findings across two concrete defects; other baseline executable tests 57/57. Cycle 2: fix four presentation files, re-run accessibility (zero findings), run targeted regression checks and local performance sampling. Separate subagents unavailable; zero agents spawned. A four-worker test pool was used; disposable builder preparation briefly overlapped the pool before cancellation, so global semaphore compliance is not fully verified. Independent verifier: unverified. Independent critic: unverified. No verified worker merge, no full convergence proof. Promotion remains closed.

## Remaining risks and release artifacts

- [Changelog](../CHANGELOG.md), [candidate release notes](release-notes.md), [incident and rollback runbook](release-runbook.md).
- CI builds without deploying; no production or canary target exists.
- Native mobile, complete container dependency audit, independent review, production p95/cache hit rates remain unverified.
- Stop before promotion. Preserve candidate for independent review. Do not merge or tag.

Budget: 90 minute wall time, three cycles, six agents, four parallel workers, three attempts. Two local test cycles (baseline and targeted fix verification); zero independent agents. Exact token/cost telemetry not exposed; no unlimited work or unverified sign-off claimed.
