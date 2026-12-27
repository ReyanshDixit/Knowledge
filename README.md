# Knowledge

A responsive learning reader with a minimal topic dock, Google Sans Flex typography, and the original Fine-tuning lesson. The canonical lesson remains in `content/fine-tuning.md`; the browser view preserves its Markdown structure and code examples.

## Live preview

Run the included dependency-free Python launcher:

```bash
python3 KnowledgeLive.py
```

Open `http://127.0.0.1:8080/`. The launcher downloads source snapshots of main and checks for updates every 10 seconds. Keep the IDE active when using its in-app browser on iPhone; iOS may suspend background apps.

The original lesson also works without the launcher by opening `index.html` in a browser.

## Translation

The globe opens a searchable catalog of 194 [Google Cloud NMT language codes](https://docs.cloud.google.com/translate/docs/languages), plus the original Hinglish lesson. Translation of the entire lesson requires the updated Python launcher and an authorized Google Cloud Translation API key. No key is committed or exposed to the browser. Set `GOOGLE_TRANSLATE_API_KEY` in the local environment, or set `ASK_FOR_TRANSLATION_KEY = True` in the launcher and enter the key privately at its prompt.

Selecting a target language submits only the public lesson to the configured Google Cloud Translation Basic provider in bounded HTML batches; code blocks are preserved. The app retains the original if any batch fails. Successful results are cached by source checksum and language; the default per-run character cap is 450,000. Provider billing can still apply, including usage elsewhere in the same project. Review [Google Cloud pricing](https://cloud.google.com/products/translate/pricing) before enabling it. Machine translations of mixed Roman Hindi and English require quality review.

## Verification

The iPhone 16-sized viewport and desktop layout were checked with Chromium. Translation flow was tested with a mocked provider: all 1,307 source blocks, 194 language IDs, bounded requests, cache reuse, missing-key handling, original restoration, French fixture, and Arabic right-to-left presentation. A real Cloud Translation request has not been performed because no authorized key was configured.

This is an independent project, not affiliated with Apple.
