# Search and deployment readiness

Knowledge generates crawlable HTML from its canonical course files and validated translation manifests. Every push and pull request validates the full static build, including newly published translations. GitHub Actions does not publish or host the website.

Use a reserved example URL for a local preview:

```sh
python3 scripts/build_seo_site.py --output dist --base-url https://knowledge.example/
python3 scripts/verify_seo_site.py dist --base-url https://knowledge.example/
python3 -m http.server --directory dist 8080
```

Use a fresh output directory. Do not publish the example-domain build. Once the final custom domain and hosting provider are chosen, configure the provider to deploy only the `dist` directory on pushes to main, set `SITE_BASE` to the final canonical HTTPS URL ending with a slash, and run:

```sh
python3 scripts/build_seo_site.py --output dist --base-url "$SITE_BASE"
python3 scripts/verify_seo_site.py dist --base-url "$SITE_BASE"
```

The build emits real HTML routes for the topic catalog, all original and complete translated courses and chapters, privacy and terms pages, canonical metadata, reciprocal language alternates, breadcrumbs and an XML sitemap. Fine-tuning remains a full static guide with section anchors. The interactive reader preserves its navigation, runnable examples, progress and explicit locale links. Incomplete translations are not emitted. English technical-depth supplements remain in the interactive reader.

## Stable chapter URLs

`scripts/seo_chapter_slugs.json` pins every chapter URL segment to its current interactive anchor ID (`<course>-chapter-<zero-based part>-<zero-based section>`). The initial registry records the existing route suffixes exactly, including numbering; translated variants use the same suffix. Renaming a chapter heading without changing its anchor does not change its URL. The build rejects duplicate registry IDs, missing or unknown anchors, unsafe URL segments and duplicate chapter routes within a course. The CI regression test also compares generated chapter URLs against the complete registry across all published locales.

The reader's anchor IDs are positional, not permanent content identifiers. Inserting, deleting or reordering parts or sections can change the anchor of existing content, even if the title is unchanged. Never regenerate or silently reassign the registry from new positions. Treat a structural change as an explicit URL migration: inventory old anchors/URLs and their intended chapters, preserve existing URLs where possible, update anchor mappings and registry deliberately, and configure redirects for any retired public URLs before publishing. A heading-only edit does not require a slug migration; the usual canonical-source and translation integrity checks still apply. Fine-tuning remains a single guide using block anchors and is outside this chapter-route registry.

Before public launch, update the privacy notice with the actual hosting provider and data processing practices. Confirm that HTTPS works and only the final canonical domain serves indexable content. Serve `robots.txt` and `sitemap.xml` at the origin root. Verify the final domain in Google Search Console and submit its sitemap. Configure permanent redirects from any alternative public host URLs if applicable. No analytics or tracking is enabled.

Search visibility is not a ranking guarantee. Search engines decide indexing and ranking. Follow Google's [SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Continue improving source quality, clear headings, practical examples and internal linking. Avoid duplicate doorway pages, keyword stuffing and artificial links.
