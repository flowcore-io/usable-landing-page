"""Contact actions stay usable without an email client in every public page."""
import json
from pathlib import Path
import re
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ContactFormsTests(unittest.TestCase):
    def test_public_payload_contains_no_email_links(self):
        # A CSS selector naming the protocol does not create a contact link.
        text_types = {'.html', '.json', '.js', '.mjs', '.svg', '.txt', '.md'}
        files = [p for p in (ROOT / 'dist').rglob('*') if p.is_file() and p.suffix in text_types]
        public_paths = {p.relative_to(ROOT / 'dist').as_posix() for p in files}
        self.assertTrue({'index.html', 'fo/index.html', 'da/index.html', 'contact.html', 'components/footer.html', 'translations/fo.json'} <= public_paths)
        offenders = [p.relative_to(ROOT / 'dist').as_posix() for p in files if re.search(r'mailto\s*:', p.read_text(), re.I)]
        self.assertEqual(offenders, [])

    def test_legacy_faroese_contact_destination_is_translated(self):
        program = r"""
const fs=require('node:fs'),vm=require('node:vm');
const attributes={'href':'https://forms.usable.dev/f/6b6a4012-7a91-4219-89d7-7dbb4d896be6/usable-contact-en','data-i18n-href':'common.contact-form-url'};
const link={getAttribute(name){return attributes[name]},setAttribute(name,value){attributes[name]=value}};
const document={documentElement:{lang:'en'},querySelector(){return null},querySelectorAll(selector){return selector==='[data-i18n-href]'?[link]:[]}};
const context={document,window:{location:{pathname:'/fo/contact'}},localStorage:{getItem(){return null}}};
vm.createContext(context);
const source=fs.readFileSync(process.argv[1],'utf8').split('// --- Initialisation ---')[0];
vm.runInContext(source+';globalThis.TestI18n=I18n;',context);
const instance=new context.TestI18n();instance.translations=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));instance.apply();
process.stdout.write(JSON.stringify({href:attributes.href,lang:document.documentElement.lang}));
"""
        result = subprocess.run(['node', '-e', program, str(ROOT / 'scripts/i18n.js'), str(ROOT / 'translations/fo.json')], check=True, capture_output=True, text=True)
        self.assertEqual(json.loads(result.stdout), {'href': 'https://forms.usable.dev/f/6b6a4012-7a91-4219-89d7-7dbb4d896be6/usable-contact-fo', 'lang': 'fo'})


if __name__ == '__main__':
    unittest.main()
