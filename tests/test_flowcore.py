"""Public contracts for former flowcore.com visitors."""
from pathlib import Path
import hashlib
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'


class FlowcoreTests(unittest.TestCase):
    def test_entry_points(self):
        for home in ['index.html', 'fo/index.html', 'da/index.html']:
            text = (DIST / home).read_text()
            self.assertIn('href="/flowcore"', text)
            self.assertIn('href="https://flowcore.io/"', text)
            self.assertNotIn('href="https://flowcore.com', text)

    def test_product_and_policy_pages(self):
        overview = (DIST / 'flowcore.html').read_text()
        sitemap = (DIST / 'sitemap.xml').read_text()
        for route in ['flowcore', 'flowcore/terms-of-service', 'flowcore/privacy-policy', 'flowcore/fulfillment-policy']:
            page = (DIST / (route + '.html')).read_text()
            url = 'https://www.usable.dev/' + route
            self.assertIn(f'<loc>{url}</loc>', sitemap)
            self.assertIn(f'<link rel="canonical" href="{url}">', page)
            self.assertIn(f'href="/{route}"', overview)
            self.assertEqual(page.count('<h1 '), 1)
            if route != 'flowcore':
                policy = page.split('<main', 1)[1].split('</main>', 1)[0]
                self.assertIn('Usable Sp/f', policy, route)
                self.assertNotIn('Flowcore Sp/f', policy, route)
            self.assertNotIn('{{', page)
            self.assertIn('/scripts/web-analytics.js?v=', page)
            for asset, digest in re.findall(r'(?:href|src)="/([^"]+)\?v=([a-f0-9]+)"', page):
                self.assertEqual(hashlib.sha256((DIST / asset).read_bytes()).hexdigest()[:12], digest)

    def test_old_bookmarks_and_resources(self):
        html = (DIST / 'flowcore.html').read_text()
        for anchor in ['home', 'main-content', 'capabilities', 'features', 'solutions', 'use-cases',
                       'why-flowcore', 'pricing', 'getting-started', 'faq', 'contact', 'analytics-desc',
                       'ai-training-desc', 'sync-desc', 'microservices-desc']:
            self.assertEqual(html.count(f'id="{anchor}"'), 1, anchor)
        for host in ['flowcore.io', 'docs.flowcore.io', 'aws.amazon.com/marketplace',
                     'discord.gg', 'forms.usable.dev']:
            self.assertIn(f'href="https://{host}/', html)
