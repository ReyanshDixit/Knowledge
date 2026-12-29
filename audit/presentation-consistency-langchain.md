# LangChain presentation consistency audit

Reference: the [editorial presentation contract](../README.md#editorial-presentation)
and the Harness reader in [index.html](../index.html). Scope: the 28 LangChain
chapters, with priority on chapters 19–23. This record backfills the already
completed audit; it does not change lesson content or rerun the prior steps.

## Findings and resolution

| Axis | Baseline mismatch | Verified resolution | Evidence |
| --- | --- | --- | --- |
| Font | DM Sans shell; diagram font needed comparison | DM Sans body/headings; diagrams use Arial, like Harness | [reader](../content/courses/langchain-ecosystem/reader.html), [flow styles](../content/flow-diagrams.css) |
| Body | 16px / 26.4px | 16px / 25.6px | reader |
| Page heading | 26–37px, left | centered 28px desktop, 26px mobile | reader |
| Section heading | 23px desktop, 21px mobile | centered 20px; 18px subheading | reader |
| Navigation | 14px pill buttons | compact plain 12px/18px rows | reader |
| Theme | light | forced white, only light under dark preference | reader |
| Diagram | blue-grey palette; height cap | neutral Harness palette, readable scale, horizontal pan only inside wide figures, text alternative | [diagram files](../content/courses/langchain-ecosystem/diagrams/), reader |
| Code block | shared shell and generic quick-start | unchanged shared shell; matching pre typography | reader |

[Presentation PR #312](https://github.com/ReyanshDixit/Knowledge/pull/312)
was squash-merged at `5bc508924a29b4ed52040ec1502cf43ecc5d53c6`.
It changed only reader.html; original SVGs, chapter source and manifests were
unchanged. The diagram styling is applied to an isolated image at runtime.

The follow-up [navigation PR #313](https://github.com/ReyanshDixit/Knowledge/pull/313)
was squash-merged at `ad6b4d8dc529db6da8dac9c28d85ceb124d12764`.
It aligned mobile-only Chapters controls and desktop plain-text, scroll-following
section navigation across the main readers and LangChain. It also aligned
language coverage and added browser-local reading progress/resume for LangChain.
Neither PR modified canonical content or translation hashes.

## Recorded verification

- PR #312: `verify_docs_ui.py` at 393/768/1440px; 84 chapter/viewport checks;
  visual inspections of chapters 19–23; dark preference and reduced motion;
  no page overflow; English/Hinglish switching; 64 external links HTTP 200;
  28 offline lab outputs and capstone; schema and translation checks.
  Hosted [SEO validation](https://github.com/ReyanshDixit/Knowledge/actions/runs/52458052183)
  and GitGuardian passed.
- PR #313: `verify_chapter_navigation.py` across 14 courses and four screen
  widths (320/393/768/1440px), 28 real Pyodide mock labs in mobile-emulated
  Chromium, existing docs/reading/language checks, schema and source hashes,
  SEO build and both hosted checks.
  [SEO run](https://github.com/ReyanshDixit/Knowledge/actions/runs/52459163161).
- Physical devices and live hosted SDK exports were not verified in these
  presentation PRs. The checks establish presentation and structural parity,
  not translation semantic quality or course comprehension.

## Status

Parity fixed and merged. No outstanding Step 5 presentation PR; the missing
audit document is the only backfill. The original curriculum artifacts
[audit](gap-matrix.md), [proposal](../design/curriculum-proposal.md) and
[outline](../design/evaluation-engineering-outline.md) are already on main.
