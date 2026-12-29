# Header before/after evidence

Captured from the same Chromium test at CSS viewport widths 393, 768 and
1440 pixels. Each sheet contains unretouched top-of-viewport crops from the
actual browser screenshots: browse courses, search, Harness reading at
top/scroll, search while scrolled, chapter drawer, LangChain reader at
top/scroll, mobile LangChain chapter search, generated course index and
generated chapter index at top/scroll. Labels identify the screenshots;
no page pixels were recolored. The 393px full search screenshots show the
complete modal and surrounding header.

| Viewport | Before | After |
| --- | --- | --- |
| 393px | [Before](before-393.png) | [After](after-393.png) |
| 768px | [Before](before-768.png) | [After](after-768.png) |
| 1440px | [Before](before-1440.png) | [After](after-1440.png) |
| 393px, 32px inset | [Before](before-safe-area-393.png) | [After](after-safe-area-393.png) |
| 393px full search | [Before](before-search-full-393.png) | [After](after-search-full-393.png) |

The baseline main search top edge was RGB(170, 170, 170); the corrected
header is RGB(255, 255, 255) at all sampled top-edge pixels.
The main and LangChain reader headers measure 56px on mobile and 64px on
desktop. The CDP safe-area override adds 32px (88px total on the simulated
393px viewport), with controls below the inset and the white band extending
to y=0. Generated index pages share the same header styling and remain
sticky on scroll.

[Browser verifier](../../scripts/verify_header_full_bleed.py) separately checks
both light and dark preferences at 320/393/768/1440px, header bounds, sampled
paint, control contrast, no dialog overlap, sticky height and scroll offsets.
The safe-area test uses Chromium's actual environment-variable override;
it is not a physical iPhone Safari test.
