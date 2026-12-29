# Evaluation Engineering header evidence

These are fresh Chromium screenshot sheets of the new course at 320, 768 and 1440 CSS pixels in dark preference, and 393 CSS pixels with a simulated 32px top safe-area inset.

- [320px](eva-header-320-dark.png)
- [393px with safe-area inset](eva-header-393-safe-area.png)
- [768px](eva-header-768-dark.png)
- [1440px](eva-header-1440-dark.png)

The shared white header was already fixed in [PR #317](https://github.com/ReyanshDixit/Knowledge/pull/317); its [before/after regression evidence](../step-7-header-before-after/README.md) remains intact. EVA is a new reader, so there is no pre-existing EVA header screenshot to compare. The new reader reuses that same header CSS.

Run `python3 scripts/verify_eva_header.py --output /tmp/knowledge-eva-header` with Chromium and Playwright installed to recreate the complete nine-sheet audit.
