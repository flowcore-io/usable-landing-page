const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

function buildFlowcore(output) {
  const read = name => fs.readFileSync(path.join(__dirname, 'flowcore', name + '.html'), 'utf8');
  const layout = read('layout').replace(/(src|href)="\/(styles|scripts)\/([^"]+)"/g,
    (_, attr, dir, file) => {
      const hash = createHash('sha256').update(fs.readFileSync(path.join(output, dir, file))).digest('hex');
      return attr + '="/' + dir + '/' + file + '?v=' + hash.slice(0, 12) + '"';
    });
  // Policy text from flowcore-landing-page@062b19c. Display email addresses as text per site convention.
  const pages = {
    overview: 'Store events with Usable Flowcore and replay them to rebuild a report. Try a TypeScript booking example without an account and compare it with PostgreSQL.',
    'terms-of-service': 'Terms for using the Flowcore platform.',
    'privacy-policy': 'How Flowcore collects and uses personal data.',
    'fulfillment-policy': 'Delivery and access to Flowcore services.'
  };
  fs.mkdirSync(path.join(output, 'flowcore'), { recursive: true });
  for (const [name, description] of Object.entries(pages)) {
    const body = read(name);
    const title = name === 'overview' ? 'Usable Flowcore — Event storage and replay'
      : body.match(/<h1[^>]*>([^<]+)<\/h1>/)[1] + ' · Usable Flowcore';
    const route = name === 'overview' ? 'flowcore' : 'flowcore/' + name;
    const html = layout.replaceAll('{{title}}', title).replaceAll('{{description}}', description)
      .replaceAll('{{route}}', route).replace('{{body}}', () => body);
    fs.writeFileSync(path.join(output, route + '.html'), html);
  }
}

module.exports = { buildFlowcore };
