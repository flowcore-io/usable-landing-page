const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://www.usable.dev';
const LOCALES = {
  en: { route: '/', output: 'index.html', og: 'en_GB' },
  fo: { route: '/fo/', output: 'fo/index.html', og: 'fo_FO' },
  da: { route: '/da/', output: 'da/index.html', og: 'da_DK' },
};
const LABELS = {
  en: { resources: 'Resources', docs: 'Documentation', api: 'API reference', guide: 'Connect AI tools (auth.md)', pricing: 'Pricing', contact: 'Contact', subscription: 'Subscription terms', refund: 'Refund and fulfilment' },
  fo: { resources: 'Meiri kunning', docs: 'Vegleiðingar (á enskum)', api: 'API-vegleiðing (á enskum)', guide: 'Teng vitlíkisamboð (auth.md, á enskum)', pricing: 'Prísar', contact: 'Samband', subscription: 'Haldstreytir', refund: 'Afturgjald og veiting' },
  da: { resources: 'Mere information', docs: 'Dokumentation (engelsk)', api: 'API-reference (engelsk)', guide: 'Forbind AI-værktøjer (auth.md, engelsk)', pricing: 'Priser (engelsk)', contact: 'Kontakt (engelsk)', subscription: 'Abonnementsvilkår (engelsk)', refund: 'Tilbagebetaling og levering (engelsk)' },
};
const read = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8');
const digest = content => crypto.createHash('sha256').update(content).digest('hex').slice(0, 12);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const decode = value => value.replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const cacheURL = relative => `${relative}?v=${digest(fs.readFileSync(path.join(ROOT, relative)))}`;

function writeChanged(relative, content) {
  const output = path.join(ROOT, relative);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  if (fs.existsSync(output) && fs.readFileSync(output, 'utf8') === content) return false;
  fs.writeFileSync(output, content);
  return true;
}

function metadata(language, source) {
  const locale = LOCALES[language];
  const title = decode(source.match(/<title>(.*?)<\/title>/)[1]).replace(/ · usable\.(dev|fo) design$/, '');
  const description = decode(source.match(/<meta name="description" content="([^"]*)">/)[1]);
  const canonical = ORIGIN + locale.route;
  const image = ORIGIN + '/assets/images/Brand/Usable_og_image_dark.jpg';
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': ORIGIN + '/#organisation', name: 'Usable', url: ORIGIN + '/', logo: ORIGIN + '/assets/home/media-kit/logos/usable-dark.png' },
      { '@type': 'WebSite', '@id': ORIGIN + '/#website', name: 'Usable', url: ORIGIN + '/', publisher: { '@id': ORIGIN + '/#organisation' }, inLanguage: ['en', 'fo', 'da'] },
      { '@type': 'WebPage', '@id': canonical + '#webpage', url: canonical, name: title, description, inLanguage: language, isPartOf: { '@id': ORIGIN + '/#website' } },
    ],
  };
  const alternates = Object.entries(LOCALES).map(([code, item]) => `<link rel="alternate" hreflang="${code}" href="${ORIGIN}${item.route}">`);
  return `<title>${escape(title)}</title>
  <link rel="canonical" href="${canonical}">
  ${alternates.join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${ORIGIN}/">
  <link rel="icon" type="image/svg+xml" href="/assets/images/Brand/Usable_transparent.svg">
  <link rel="apple-touch-icon" href="/assets/images/Brand/Usable_transparent.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:locale" content="${locale.og}">
  <meta property="og:site_name" content="Usable">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Usable">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${image}">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
}

function renderHomepage(language) {
  let html = read(`homepage/${language}.html`);
  html = html.replace(/\s*<meta name="robots" content="noindex, nofollow">/, '');
  const carousel = require('./carousel');
  html = html.replace(/(<section class="hero" aria-labelledby="hero-title">)([\s\S]*?)<\/section>/, (_, start, overview) =>
    start.replace('class="hero"', 'class="hero" data-slide="0"') + carousel(language, overview) + '</section>');
  const seo = metadata(language, html);
  html = html.replace(/<title>[\s\S]*?<\/title>/, seo).replace(/\n\s*<link rel="alternate" hreflang="(?:en|fo|da)" href="usable-[^"]+\.html">/g, '');
  for (const [file, route] of Object.entries({ 'usable-dev.html': '/', 'usable-fo.html': '/fo/', 'usable-da.html': '/da/' })) {
    html = html.replaceAll(`href="${file}"`, `href="${route}"`);
  }
  html = html.replace(/(href|src)="assets\//g, '$1="/assets/home/').replace(/(href|src)="fonts\//g, '$1="/assets/home/fonts/');
  html = html.replace(/\s*<link rel="stylesheet" href="(?:tokens|landing)\.css">/g, '');
  html = html.replace('<script src="landing.js" defer></script>', `<link rel="stylesheet" href="${cacheURL('/styles/home/home.min.css')}">
  <script defer src="${cacheURL('/scripts/home.js')}"></script>
  <script defer src="${cacheURL('/scripts/carousel.js')}"></script>
  <script defer src="${cacheURL('/scripts/web-analytics.js')}"></script>
  <script defer src="${cacheURL('/scripts/campaign-attribution.js')}"></script>`);
  html = html.replace(/(src|href)="(\/assets\/home\/[^"?#]+)(?:\?[^"#]*)?"/g, (_, attribute, url) => `${attribute}="${cacheURL(url)}"`);
  if (language === 'fo') {
    html = html.replace('</head>', `  <script defer src="${cacheURL('/scripts/newsletter.js')}"></script>\n</head>`);
  }
  // Fragments survive the VILT redirect but never reach the server. Keep
  // native anchors on all locales so language switches preserve bookmarks.
  const legacyAnchors = {
    solutions: ['taenastur', 'loysnir', 'skeid'],
    team: ['um-okkum'], // The source already includes #toymid.
    contact: ['kontakt'],
  };
  for (const [section, aliases] of Object.entries(legacyAnchors)) {
    const spans = aliases.map(id => `<span id="${id}" class="legacy-anchor" aria-hidden="true"></span>`).join('');
    html = html.replace(new RegExp(`<(section|article) [^>]*id="${section}"[^>]*>`), match => match + spans);
  }
  // Preserve only the existing allowlisted acquisition query keys on account entry.
  html = html.replace(/<a ([^>]*href="https:\/\/(?:usable\.dev\/login|chat\.usable\.dev\/api\/auth\/signin|web-analytics\.usable\.dev\/auth\/signin)[^>]*?)>/g, '<a $1 data-preserve-campaign="true">');
  const copy = LABELS[language];
  const legal = language === 'fo' ? '/fo' : '';
  const resourceLinks = [
    ['https://usable.dev/docs', copy.docs], ['https://usable.dev/docs/api-reference', copy.api],
    ['/blog/connect-an-ai-agent-to-usable-with-auth-md', copy.guide],
    [legal + '/pricing', copy.pricing], [legal + '/contact', copy.contact],
  ].map(([href, label]) => `<a href="${href}">${escape(label)}</a>`).join('');
  html = html.replace('<div class="footer__bottom">', `<nav class="footer__resources" aria-label="${escape(copy.resources)}">${resourceLinks}</nav>\n      <div class="footer__bottom">`);
  html = html.replace(/(<a href="https:\/\/www\.usable\.dev(?:\/fo)?\/terms">[^<]*<\/a>)/, `$1<a href="${legal}/subscription-terms">${escape(copy.subscription)}</a><a href="${legal}/refund-and-fulfillment">${escape(copy.refund)}</a>`);
  if (/sniðroynd|design preview|data-newsletter-form|preview_status/i.test(html)) throw new Error(`Prototype-only content in ${language} homepage`);
  return html;
}

function buildHomepages(minifyCSS) {
  let tokens = read('styles/home/tokens.css');
  tokens = tokens.replace('url("/assets/home/fonts/Outfit-VariableFont_wght.ttf")', `url("${cacheURL('/assets/home/fonts/Outfit-VariableFont_wght.ttf')}")`);
  const css = minifyCSS(tokens + '\n' + read('styles/home/landing.css') + '\n' + read('styles/home/carousel.css'));
  let changed = Number(writeChanged('styles/home/home.min.css', css));
  for (const [language, locale] of Object.entries(LOCALES)) changed += Number(writeChanged(locale.output, renderHomepage(language)));
  return { changed, locales: Object.keys(LOCALES) };
}

module.exports = { buildHomepages, LOCALES, LABELS };
