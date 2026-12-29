# LangChain Ecosystem integration

## Fresh main scan

Scanned `ad6b4d8dc529db6da8dac9c28d85ceb124d12764` before edits.
No open PR was found. Each prerequisite was delivered through a PR; history was
not rewritten. Steps 1–2 were merged using merge commits before the later
squash policy. Steps 3–5 and the follow-up were squash-merged.

| Artifact | Verified state before integration | PR |
| --- | --- | --- |
| [Gap matrix](../audit/gap-matrix.md) | present, merged | [#308](https://github.com/ReyanshDixit/Knowledge/pull/308) |
| [Curriculum proposal](../design/curriculum-proposal.md) | present, merged | [#309](https://github.com/ReyanshDixit/Knowledge/pull/309) |
| [Evaluation outline](../design/evaluation-engineering-outline.md) | present, merged | [#310](https://github.com/ReyanshDixit/Knowledge/pull/310) |
| [LangChain course](../content/courses/langchain-ecosystem/README.md) | 28 chapters, merged | [#311](https://github.com/ReyanshDixit/Knowledge/pull/311) |
| Presentation changes | merged; audit file missing | [#312](https://github.com/ReyanshDixit/Knowledge/pull/312), [#313](https://github.com/ReyanshDixit/Knowledge/pull/313) |
| [Presentation audit](../audit/presentation-consistency-langchain.md) | backfilled before integration | [#314](https://github.com/ReyanshDixit/Knowledge/pull/314) |

Backfill main: `e763593d1ddb50e4abd559ee76dfe70d00fb242a`. Backfill CI 2/2
passed and branch deleted. No presentation work is deferred.

## Integration decisions

Keep the existing 13-course canonical catalog, language coverage and source
hashes intact. Register the supplemental course in a generated parallel catalog
rather than sending its different schema through the canonical reader. Both
catalogs are consumed by the Knowledge sidebar/search. This avoids invalidating
existing locale coverage, chapter IDs and SEO routes. There is no existing
reciprocal chapter-link metadata pattern, so contextual prerequisite/related links
are added from LangChain only, not injected into canonical lesson prose.

| Surface | Result |
| --- | --- |
| Course index | Published entry, description, two locale packs, 5 parts, 28 chapters, diagrams and labs |
| Mobile/desktop navigation | Five ordered part headings and 28 chapters; previous/next boundaries unchanged |
| Search | All requested aliases link to the relevant chapter using a stable chapter ID and reader query |
| Static course index | Five-part TOC anchors `#langchain-01`–`#langchain-28`; links open exact interactive chapter |
| Prerequisites | Harness request flow, AI Agents agent loop, RAG, Fine-tuning prompt engineering, MLOps release gates |
| Related reading | Per-chapter links to existing canonical heading anchors; no reciprocal pattern invented |
| Translations | English and Roman Hinglish 28/28; no English-only lesson chapters; code/diagram text stays English |
| Diagram index | 28 SVG/Mermaid/ASCII entries exposed via `knowledgeFlowDiagrams.staticEntries()`; 65 interactive canonical diagrams unchanged |
| Accessibility | Existing static SVG role, alt text, ASCII alternative and reduced-motion styling retained |
| Progress | Prior browser-local per-course progress and explicit deep-link behavior retained |

## File-level changes

- [Supplemental catalog](../content/supplemental-course-catalog.js): generated
  chapter routes, aliases, parts, prerequisite/related anchors and assets.
- [Catalog builder](../scripts/build_supplemental_catalog.py),
  [course builder](../scripts/build_langchain_course.py),
  [canonical catalog builder](../scripts/build_course_catalog.py): deterministic
  registry generation; canonical catalog output remains identical.
- [Parent translation manifest](../content/course-translations/manifest.json)
  and [coverage report](../scripts/translation_coverage.py): additive supplemental
  pack paths and chapter coverage, kept separate from the canonical denominator.
- [Main reader](../index.html), [LangChain reader HTML](../content/courses/langchain-ecosystem/reader.html)
  and [reader logic](../content/courses/langchain-ecosystem/reader.js):
  registry-driven sidebar/search, grouped chapters, related reading.
- [Diagram registry](../content/flow-diagrams.js): static entries alongside,
  not mixed into, the existing dynamic diagram renderer.
- [SEO builder](../scripts/build_seo_site.py): catalog-driven table of contents,
  interactive chapter links and prerequisite links; no existing URL changes.
- [Catalog verification](../scripts/verify_catalog_courses.py),
  [translation verification](../scripts/verify_course_translations.py),
  [LangChain verification](../scripts/verify_langchain_course.py),
  [registry verification](../scripts/verify_supplemental_integration.py),
  [integration browser checks](../scripts/verify_langchain_integration_browser.py)
  and [mobile checks](../scripts/verify_langchain_mobile.py), [SEO browser checks](../scripts/verify_seo_browser.py): additive validation;
  old Langfuse search expectation now asserts the exact relevant chapter (21).
- [Contributor README](../README.md) and [course README](../content/courses/langchain-ecosystem/README.md):
  index, direct chapter links, generation and verification workflows.

## Verification

- Fresh source hashes, canonical entries, original manifests, chapter JSON,
  translated body, diagrams and labs are identical to the post-backfill baseline.
- Registry generation and schema validation pass (5 parts, 28 exact chapter
  links, diagram/source/lab hashes, 28/28 bilingual chapters, all prerequisite
  and related anchors).
- Integration Chromium at 393 and 1440px: 10 alias searches, ordered 5 parts,
  28 diagrams, 27 next and 27 previous transitions per viewport, bilingual
  navigation, all five prerequisite links and no horizontal page overflow.
- Browser mobile-emulated Chromium with the pinned Pyodide worker: 28/28
  exact mock outputs; 320/1440px deep links and bilingual reader also passed.
  Capstone with locally verified pinned Pyodide assets and all nonlocal
  network blocked: baseline 12/12, deliberately unsupported answer 11/12
  and regression gate blocked. Native SDK exports were not exercised.
- Canonical course translation verifier: 278 packs; Fine-tuning: 24 packs,
  unchanged canonical coverage denominator (13) and original source hashes.
- SEO: 13,236 pages, sitemap/canonical/hreflang and crawlable links verified;
  seven slug tests; no-JS LangChain index anchors and exact interactive
  chapter 21 at 393/1440px verified.
- Markdown lint and changed local documentation links passed; 71 external
  links returned HTTP 200. Worker VM test passed exact pinned JS/TS/SQL/Python
  runtime outputs and package hashes.
- The [integration PR verification](https://github.com/ReyanshDixit/Knowledge/pull/315)
  records the complete existing verification suite and exact-head hosted gates.
  Physical-device tests and live provider exports are not claimed.

## PR record

Parity backfill: [#314](https://github.com/ReyanshDixit/Knowledge/pull/314), merged.

Integration PR: [#315](https://github.com/ReyanshDixit/Knowledge/pull/315). The PR records its exact check and merge status. One narrowly coupled PR keeps
the generated registry, consumer wiring, manifest and validation atomic.
No canonical translation or hash invariant is overridden. Revert the integration
PR to remove the metadata/navigation additions; the original LangChain course
and parity backfill remain available.
