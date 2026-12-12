const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'dist');
const DIRECTORIES = ['assets', 'scripts', 'styles', 'components', 'translations', 'blog', 'news', 'fo', 'da', '.well-known'];
const FILES = ['robots.txt', 'sitemap.xml', 'site.webmanifest', 'llms.txt'];

function copyTree(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    // Do not publish symlinks, hidden files or tooling dropped into runtime trees.
    if (entry.isSymbolicLink() || entry.name.startsWith('.') || ['node_modules', '__pycache__'].includes(entry.name)) continue;
    if (source === path.join(ROOT, 'scripts') && (!/\.(js|mjs)$/.test(entry.name) || entry.name.startsWith('validate-'))) continue;
    const from = path.join(source, entry.name), to = path.join(destination, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}

function buildPublicOutput() {
  fs.rmSync(OUTPUT, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT, { recursive: true });
  for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.html')) fs.copyFileSync(path.join(ROOT, entry.name), path.join(OUTPUT, entry.name));
  }
  for (const directory of DIRECTORIES) {
    const source = path.join(ROOT, directory);
    if (fs.existsSync(source)) copyTree(source, path.join(OUTPUT, directory));
  }
  for (const file of FILES) if (fs.existsSync(path.join(ROOT, file))) fs.copyFileSync(path.join(ROOT, file), path.join(OUTPUT, file));
  const evidence = path.join(ROOT, 'docs/evidence/auth-md');
  if (fs.existsSync(evidence)) {
    const target = path.join(OUTPUT, 'docs/evidence/auth-md');fs.mkdirSync(target, { recursive: true });
    for (const name of fs.readdirSync(evidence)) if (/\.(png|webp|jpg)$/i.test(name)) fs.copyFileSync(path.join(evidence, name), path.join(target, name));
  }
  return OUTPUT;
}
module.exports = { buildPublicOutput };
