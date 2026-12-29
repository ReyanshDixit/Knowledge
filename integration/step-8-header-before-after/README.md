# Full-bleed header comparison

Fresh Chromium 158 screenshots of the historical pre-repair main
[`406f66b`](https://github.com/ReyanshDixit/Knowledge/commit/406f66b068cba657c009b8eb1e00e83b7139263f)
and the current verified main
[`2bcf420`](https://github.com/ReyanshDixit/Knowledge/commit/2bcf42090c86900c9c9674fc341da1798deac15a).
The header was previously corrected in [PR #317](https://github.com/ReyanshDixit/Knowledge/pull/317).
These are replayed historical comparisons, not two new UI implementations.
EVA did not exist before the repair, so its after-only top and scrolled
captures are shown alongside Harness and LangChain.

Each sheet contains labeled, unretouched top-of-viewport crops of real
852px-high screenshots: browse, search, Harness top/scroll, search while
scrolled, LangChain top/scroll, and (after only) EVA top/scroll. Dark
preference was selected to verify that the light theme remains white.

| Width | Before repair | After repair |
| --- | --- | --- |
| 320px | [Before](before-320.png) | [After](after-320.png) |
| 393px | [Before](before-393.png) | [After](after-393.png) |
| 768px | [Before](before-768.png) | [After](after-768.png) |
| 1440px | [Before](before-1440.png) | [After](after-1440.png) |
| 393px with 32px simulated top inset | [Before](before-safe-area-393.png) | [After](after-safe-area-393.png) |

Measured search top pixels were RGB(170,170,170) before, RGB(255,255,255)
after. Normal browse and reader top edges were already white in the
sample, but the old header was translucent. All 45 after captures pass
the repository's geometry, sampled-pixel, overlay bounds, contrast and
overflow assertions; minimum computed text/control contrast is 15.91:1.
The 32px inset increases the mobile header from 56px to 88px.
See [raw measurements](measurements.json), the
[shared verifier](../../scripts/verify_header_full_bleed.py), and the
[final report](../step-8-final-verification.md). Physical safe-area
behavior on iOS Safari remains unverified.
