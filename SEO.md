# Search and public hosting

The interactive reader is unchanged in the repository. The static deployment builds directly from the canonical course files and validated translation manifests, so new published languages automatically receive crawlable pages when main is deployed.

Run locally:

```sh
python3 scripts/build_seo_site.py --output dist
python3 scripts/verify_seo_site.py dist --base-url https://reyanshdixit.github.io/Knowledge/
python3 -m http.server --directory dist 8080
```

Use a fresh output directory. The build emits real HTML routes for the topic directory, each original/translated course and chapter (Fine-tuning is a full static guide with section anchors), privacy and terms pages, self-canonical metadata, reciprocal language alternates, breadcrumbs, and an XML sitemap. The interactive app remains available with original navigation, runnable examples, reading progress and an explicit locale link. No incomplete translations are emitted; original English technical-depth supplements remain in the interactive app.

The workflow publishes only generated public site assets, not the local runner, repository scripts, or private files. In Settings → Pages, select GitHub Actions. The default public project URL is the proposed GitHub Pages address above; set the repository variable KNOWLEDGE_BASE_URL to the canonical HTTPS URL ending in a slash if using a verified custom domain. Verify the live URL and sitemap before submitting them in Google Search Console. The project-path robots.txt is not the authoritative origin-level robots file, so submit the sitemap explicitly in Search Console.

The privacy notice describes the actual reader, local storage, optional runtime downloads and local code runner, and GitHub Pages hosting logs. The terms explain educational use and limitations. Have the maintainer review them for applicability before collecting personal data or adding analytics, accounts or hosted execution. These pages are not a legal compliance certification.

Search visibility is not a ranking guarantee. Search engines decide indexing and ranking. Review Google Search Central's [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Continue improving source quality and usefulness; avoid duplicate doorway pages or artificial links.
