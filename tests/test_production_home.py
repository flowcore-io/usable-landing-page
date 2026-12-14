"""Release contracts for the approved three-language homepage and public payload."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import unittest
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
HOMES = {"en": "index.html", "fo": "fo/index.html", "da": "da/index.html"}
ORIGIN = "https://www.usable.dev"


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.tags, self.ids, self.headings, self.anchors, self.schema = [], [], [], [], []
        self.current, self.jsonld = None, False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag in ("h1", "h3", "a"):
            self.current = {"tag": tag, "attrs": attrs, "text": ""}
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.jsonld = True

    def handle_data(self, text):
        if self.current:
            self.current["text"] += text
        if self.jsonld:
            self.schema.append(json.loads(text))

    def handle_endtag(self, tag):
        if self.current and tag == self.current["tag"]:
            (self.anchors if tag == "a" else self.headings).append(self.current)
            self.current = None
        if tag == "script":
            self.jsonld = False


class ProductionHomepageTests(unittest.TestCase):
    def test_three_server_rendered_languages_and_metadata(self):
        for lang, filename in HOMES.items():
            with self.subTest(language=lang):
                html = (ROOT / filename).read_text()
                page = Page(html)
                route = "/" if lang == "en" else f"/{lang}/"
                self.assertIn(f'<html lang="{lang}"', html)
                self.assertEqual(sum(h["tag"] == "h1" for h in page.headings), 1)
                self.assertEqual(len(page.ids), len(set(page.ids)))
                self.assertNotIn("noindex", html)
                self.assertNotRegex(html, r"data-newsletter-form|Sniðroynd| design</title>")
                canonicals = [a["href"] for t, a in page.tags if t == "link" and a.get("rel") == "canonical"]
                self.assertEqual(canonicals, [ORIGIN + route])
                alternates = {a["hreflang"]: a["href"] for t, a in page.tags if t == "link" and a.get("rel") == "alternate"}
                self.assertEqual(alternates, {"en": ORIGIN + "/", "fo": ORIGIN + "/fo/", "da": ORIGIN + "/da/", "x-default": ORIGIN + "/"})
                self.assertTrue(page.schema)
                self.assertNotRegex(json.dumps(page.schema), r'"(?:offers|price|aggregateRating)"')

    def test_legacy_bookmarks_target_matching_sections_without_javascript(self):
        for filename in HOMES.values():
            html = (ROOT / filename).read_text()
            for section, aliases in {"solutions": ["taenastur", "loysnir", "skeid"],
                                     "team": ["um-okkum", "toymid"], "contact": ["kontakt"]}.items():
                closing = "</article>" if section == "solutions" else "</section>"
                target = html.split(f'id="{section}"', 1)[1].split(closing, 1)[0]
                for alias in aliases:
                    self.assertIn(f'id="{alias}"', target, (filename, section, alias))

    def test_one_unified_product_entry_and_supported_secondary_journeys(self):
        for lang, filename in HOMES.items():
            html = (ROOT / filename).read_text()
            page = Page(html)
            expected = {"memory": "https://usable.dev/login", "chat": "https://chat.usable.dev/api/auth/signin?callbackUrl=/chat", "analytics": "https://web-analytics.usable.dev/auth/signin"}
            for product, href in expected.items():
                actions = [a for a in page.anchors if a["attrs"].get("data-product") == product]
                self.assertEqual(len(actions), 1, (lang, product))
                self.assertEqual(actions[0]["attrs"]["href"], href)
                self.assertIn("Usable", actions[0]["text"])
            self.assertFalse(any(re.search(r"/(?:signup|register)(?:/|$)", urlsplit(a["attrs"].get("href", "")).path) for a in page.anchors))
            self.assertEqual(len([a for a in page.anchors if "navigation__account" in a["attrs"].get("class", "")]), 1)
            self.assertEqual(sum(t == "article" and a.get("class") == "portfolio__item" for t, a in page.tags), 4)
            self.assertIn("https://umsokn.com/contact", html)
            self.assertIn("https://www.luttaka.com/my", html)
            self.assertNotIn("Personal", html)
            self.assertNotIn("Start for free", html)

    def test_faroese_newsletter_uses_the_live_service_and_explicit_consent(self):
        html = (ROOT / HOMES["fo"]).read_text()
        page = Page(html)
        form, = [a for t, a in page.tags if t == "form" and a.get("id") == "newsletter-form"]
        self.assertEqual(form["action"], "https://usable.fo/api/newsletter")
        self.assertEqual(form["method"], "post")
        inputs = {a["name"]: a for t, a in page.tags if t == "input" and "name" in a}
        self.assertEqual(inputs["email"]["type"], "email")
        self.assertIn("required", inputs["email"])
        self.assertIn("required", inputs["consent"])
        self.assertNotIn("checked", inputs["consent"])
        self.assertIn("newsletter-status", page.ids)
        self.assertIn("/scripts/newsletter.js?v=", html)
        self.assertNotIn("vilt.fo", html)
        for lang in ("en", "da"):
            self.assertNotIn("newsletter.js", (ROOT / HOMES[lang]).read_text())
            self.assertNotIn("newsletter-form", (ROOT / HOMES[lang]).read_text())

    def test_local_assets_and_explicit_locale_links_work_without_javascript(self):
        for filename in HOMES.values():
            page = Page((ROOT / filename).read_text())
            for tag, attrs in page.tags:
                if "data-language-link" in attrs:
                    self.assertIn(attrs["href"], ("/", "/fo/", "/da/"))
                for key in ("src", "href"):
                    ref = attrs.get(key, "")
                    if ref.startswith(("/assets/", "/styles/", "/scripts/")):
                        url = urlsplit(ref)
                        asset = ROOT / unquote(url.path.lstrip("/"))
                        self.assertTrue(asset.is_file(), (filename, ref))
                        if "v=" in url.query:
                            self.assertEqual(url.query, "v=" + hashlib.sha256(asset.read_bytes()).hexdigest()[:12])
                if tag == "a" and attrs.get("href", "").startswith("#"):
                    self.assertIn(attrs["href"][1:], page.ids)
            self.assertIn("/subscription-terms", (ROOT / filename).read_text())
            self.assertIn("/refund-and-fulfillment", (ROOT / filename).read_text())

    def test_public_kit_contains_only_curated_files_with_exact_checksums(self):
        kit = ROOT / "assets/home/usable-media-kit-v1.1.zip"
        with zipfile.ZipFile(kit) as archive:
            self.assertIsNone(archive.testzip())
            self.assertEqual(len(archive.namelist()), 28)
            checksums = json.loads(archive.read("asset-sha256.json"))
            self.assertEqual(len(checksums), 27)
            for name, value in checksums.items():
                self.assertRegex(value, r"^[a-f0-9]{64}$")
                self.assertEqual(hashlib.sha256(archive.read(name)).hexdigest(), value)
            for name in archive.namelist():
                self.assertNotIn("pricing-direction", name)
                self.assertNotIn("VILT-MIGRATION", name)
                self.assertNotIn("verification", name)

    def test_allowlisted_deployment_payload_excludes_source_and_private_material(self):
        dist = ROOT / "dist"
        for relative in ("index.html", "fo/index.html", "da/index.html", ".well-known/microsoft-identity-association.json", "assets/home/usable-media-kit-v1.1.zip", "docs/evidence/auth-md/auth-md-guide-mobile.png"):
            self.assertTrue((dist / relative).is_file(), relative)
        for relative in (".env.local", ".git", "opendesign", "homepage", "build", "tests", "tmp", "package.json", "AGENTS.md", "scripts/dev_server.py", "scripts/validate-clearhaus-compliance.js"):
            self.assertFalse((dist / relative).exists(), relative)
        self.assertIn("COPY --from=build /site/dist /usr/share/nginx/html", (ROOT / "Dockerfile").read_text())

    def test_build_is_deterministic(self):
        def hashes():
            return {p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest() for p in [*HOMES.values(), "styles/home/home.min.css", "styles/main.min.css"]}
        before = hashes()
        result = subprocess.run(["node", "build.js"], cwd=ROOT, capture_output=True, text=True, check=True)
        self.assertIn("Homepage outputs changed: 0", result.stdout)
        self.assertNotRegex(result.stdout, r"Versioned(?: [a-z]+)* HTML files: [1-9]")
        self.assertEqual(hashes(), before)

    def test_account_campaign_query_preserves_callback_and_excludes_other_query_data(self):
        program = r"""
const fs=require('fs'),vm=require('vm');
const calls=[],events=[],ready=[];
const link={href:process.argv[2],dataset:{},addEventListener(type,callback){calls.push(callback)}};
const context={URL,URLSearchParams,window:{location:{href:'https://www.usable.dev/',search:'?utm_source=launch&utm_campaign=brand&variant=one&email=private&token=private'}},
CustomEvent:class{constructor(type,data){this.type=type;this.detail=data.detail}},
document:{querySelectorAll(){return[link]},addEventListener(type,callback){ready.push(callback)},dispatchEvent(event){events.push(event)}}};
vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'),context);
ready.forEach(callback=>callback());calls.forEach(callback=>callback());
console.log(JSON.stringify({href:link.href,listeners:calls.length,event:events[0].type,campaign:events[0].detail.campaign}));
"""
        for destination, event in (("https://chat.usable.dev/api/auth/signin?callbackUrl=/chat", "usable:account-start"), ("https://usable.dev/signup", "usable:signup-start")):
            result = subprocess.run(["node", "-e", program, str(ROOT / "scripts/campaign-attribution.js"), destination], cwd=ROOT, check=True, capture_output=True, text=True)
            data = json.loads(result.stdout)
            self.assertEqual(data["listeners"], 1)
            self.assertEqual(data["event"], event)
            self.assertEqual(data["campaign"], {"utm_source":"launch", "utm_campaign":"brand", "variant":"one"})
            self.assertNotIn("private", data["href"])
            if "callbackUrl" in destination:
                from urllib.parse import parse_qs
                self.assertEqual(parse_qs(urlsplit(data["href"]).query)["callbackUrl"], ["/chat"])

    def test_sitemap_exposes_all_canonical_homepages(self):
        tree = ET.fromstring((ROOT / "sitemap.xml").read_text())
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
        entries = {u.find("s:loc", ns).text: u for u in tree.findall("s:url", ns)}
        for route in ("/", "/fo/", "/da/"):
            url = ORIGIN + route
            self.assertIn(url, entries)
            self.assertEqual({a.attrib["hreflang"] for a in entries[url].findall("x:link", ns)}, {"en", "fo", "da", "x-default"})


if __name__ == "__main__":
    unittest.main()
