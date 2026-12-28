import argparse
import copy
from pathlib import Path
import tempfile
import unittest
from xml.etree import ElementTree as ET

from build_seo_site import (
    ROOT,
    chapter_route_paths,
    course_source,
    load_json,
    parse_js,
    read_chapter_slug_registry,
    validate_chapter_slug_registry,
)


SITE = BASE = None


class ChapterSlugTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = load_json(ROOT / "content/course-translations/manifest.json")["courses"]
        catalog = parse_js(ROOT / "content/course-catalog.js", "window.knowledgeCourseCatalog = ")
        ids = ["harness", "ai-agents"] + [entry["id"] for entry in catalog]
        cls.originals = {cid: course_source(ROOT, cid)[1] for cid in ids}
        cls.registry = read_chapter_slug_registry(ROOT / "scripts/seo_chapter_slugs.json")

    def test_registry_covers_canonical_anchors(self):
        validate_chapter_slug_registry(self.registry, self.originals)
        self.assertEqual(
            self.registry["llm-architecture-chapter-0-0"],
            "what-is-a-large-language-model-1-1",
        )

    def test_heading_changes_do_not_change_routes(self):
        for cid, original in self.originals.items():
            renamed = copy.deepcopy(original)
            for part in renamed["parts"]:
                for section in part["sections"]:
                    section["title"] = "Completely renamed heading / शीर्षक"
            locales = {original.get("language", "en"), *self.manifest[cid]["ready"]}
            for locale in locales:
                with self.subTest(course=cid, locale=locale):
                    self.assertEqual(
                        chapter_route_paths(cid, original, locale, self.registry),
                        chapter_route_paths(cid, renamed, locale, self.registry),
                    )

    def test_duplicate_json_id_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "registry.json"
            path.write_text('{"harness-chapter-0-0":"first","harness-chapter-0-0":"second"}', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Duplicate chapter slug registry ID"):
                read_chapter_slug_registry(path)
            path.write_text('[]', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "must be a JSON object"):
                read_chapter_slug_registry(path)

    def test_missing_and_unknown_anchors_are_rejected(self):
        missing = dict(self.registry)
        del missing["harness-chapter-0-0"]
        with self.assertRaisesRegex(ValueError, r"missing=\['harness-chapter-0-0'\]"):
            validate_chapter_slug_registry(missing, self.originals)
        unknown = dict(self.registry, **{"harness-chapter-999-0": "unknown"})
        with self.assertRaisesRegex(ValueError, r"unknown=\['harness-chapter-999-0'\]"):
            validate_chapter_slug_registry(unknown, self.originals)

    def test_unsafe_url_segments_are_rejected(self):
        for unsafe in ("", "../escape", "nested/path", "%2e%2e", "x?query", "x#fragment", "UPPER", "a b", "-start", "end-", "a" * 129, 123):
            with self.subTest(value=unsafe):
                invalid = dict(self.registry, **{"harness-chapter-0-0": unsafe})
                with self.assertRaisesRegex(ValueError, "Unsafe chapter URL segment"):
                    validate_chapter_slug_registry(invalid, self.originals)

    def test_duplicate_course_route_is_rejected(self):
        invalid = dict(self.registry, **{"harness-chapter-0-1": self.registry["harness-chapter-0-0"]})
        with self.assertRaisesRegex(ValueError, "Duplicate chapter URL segment in harness"):
            validate_chapter_slug_registry(invalid, self.originals)

    def test_generated_routes_match_registry_in_all_locales(self):
        if SITE is None:
            self.skipTest("Pass --site and --base-url to check the generated sitemap")
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        sitemap = [entry.text for entry in ET.parse(SITE / "sitemap.xml").findall("s:url/s:loc", ns)]
        prefix = BASE + "learn/"
        chapter_urls = [url for url in sitemap if url.startswith(prefix) and len(url[len(prefix):].strip("/").split("/")) == 3]
        expected = set()
        for cid, original in self.originals.items():
            locales = {original.get("language", "en"), *self.manifest[cid]["ready"]}
            for pi, part in enumerate(original["parts"]):
                for si, _ in enumerate(part["sections"]):
                    suffix = self.registry[f"{cid}-chapter-{pi}-{si}"]
                    for locale in locales:
                        route = f"learn/{locale}/{cid}/{suffix}/"
                        canonical = BASE + route
                        self.assertNotIn(canonical, expected)
                        expected.add(canonical)
                        self.assertTrue((SITE / route / "index.html").is_file(), route)
        self.assertEqual(len(chapter_urls), len(set(chapter_urls)))
        self.assertEqual(set(chapter_urls), expected)
        print(f"Verified {len(expected)} chapter URLs across all complete locale variants ({len(self.registry)} canonical anchors).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--site", type=Path)
    parser.add_argument("--base-url")
    args = parser.parse_args()
    if bool(args.site) != bool(args.base_url) or (args.base_url and not args.base_url.endswith("/")):
        parser.error("Provide --site and --base-url together, with a trailing slash on the base URL")
    SITE, BASE = args.site, args.base_url
    unittest.main(argv=["test_seo_slugs.py"], verbosity=2)
