// The books and the interactive desk have their own documents and navigation.
// Pull shared product copy, destinations and legal links from the published locales.
const fs = require('node:fs');
const path = require('node:path');
const titles = ['Usable Memory', 'Usable Chat', 'Usable Solutions'];
const langs = { en: 'English', fo: 'Føroyskt', da: 'Dansk' };
const labels = {
  en: ['Open Usable', 'About Usable', 'Close', 'Language', 'Talk to the team', 'Meet the team', 'More from Usable', 'Media kit', 'Resources'],
  fo: ['Opna Usable', 'Um Usable', 'Lat aftur', 'Mál', 'Tosa við toymið', 'Hitt toymið', 'Meira frá Usable', 'Miðlapakki', 'Tilfar'],
  da: ['Åbn Usable', 'Om Usable', 'Luk', 'Sprog', 'Tal med teamet', 'Mød teamet', 'Mere fra Usable', 'Mediepakke', 'Ressourcer']
};
function shared(html, lang, name, base) {
  const get = re => html.match(re)[1];
  const [open, about, close, language, contact, team, more, kit, resources] = labels[lang];
  const route = l => base + (l === 'en' ? '' : l+'/');
  const form = get(/href="(https:\/\/forms\.usable\.dev[^"]+)"/);
  const product = [...html.matchAll(/<article class="offering"[^]*?<\/article>/g)].map(([item],i) => ({
    title: titles[i],
    description: item.match(/class="offering__description">([^<]+)/)[1],
    action: item.match(/<a [^]*?<\/a>/)[0].replace('href="#contact"', 'href="'+form+'"')
  }));
  const headline = get(/id="hero-title">(.+?)<\/h1>/).replace(/<\/?span[^>]*>/g,'');
  const description = get(/class="hero__description">(.+?)<\/p>/);
  const category = get(/class="eyebrow hero__eyebrow">(.+?)<\/p>/);
  const links = Object.keys(langs).map(l => `<a href="${route(l)}" hreflang="${l}" lang="${l}" ${l===lang?'aria-current="page"':''}>${langs[l]}</a>`).join('');
  const logo = `<a href="${route(lang)}"><img class="logo" src="/assets/home/media-kit/logos/usable-${name==='desk'?'light':'dark'}.svg" alt="Usable"></a>`;
  const locales = `<details class="locales"><summary aria-label="${language}">${lang==='fo'?'FØ':lang.toUpperCase()}⌄</summary><div>${links}</div></details>`;
  const directory = `<dialog id="directory" aria-label="${about}">
    <button class="close" aria-label="${close}" data-dismiss>×</button>
    <h2>${about}</h2><p>${description}</p>
    ${product.map(p=>`<section><h3>${p.title}</h3><p>${p.description}</p>${p.action}</section>`).join('')}
    <details><summary>${team}</summary><p>${get(/class="team__description">([^<]+)/)}</p><ul>${get(/class="team__grid">(.*?)<\/ul>/)}</ul><a href="${form}">${contact} ↗</a></details>
    <details><summary>${more}</summary>${[...html.matchAll(/<article class="portfolio__item"[^]*?<\/article>/g)].map(m=>m[0]).join('')}</details>
    <details><summary>${resources}</summary>${get(/(<nav class="footer__resources"[^]*?<\/nav>)/)}
      <a href="/assets/home/usable-media-kit-v1.1.zip" download>${kit} ↓</a>
      ${lang==='fo'?'<a href="/fo/#tidindabraev">Tíðindabræv ↗</a>':''}
      ${get(/(<div class="footer__legal">.*?<\/div>)/).replace(/<a href="#[^<]*<\/a>/g,'')}
      ${get(/(<div class="footer__offices">[^]*?<\/div>)/)}
    </details>
  </dialog>`;
  return {lang,logo,open,about,close,locales,product,category,contact,form,headline,description,directory};
}

function edition(out, read, name, render, live=false) {
  const base = live ? '/explore/' : '/concepts/'+name+'/';
  for(const lang of Object.keys(langs)) {
    const locale = lang==='en'?'':lang+'/';
    const html = read(locale+'index.html');
    const data = shared(html, lang, name, base);
    const target = path.join(out,live?"":name,locale);
    const result = render(data);
    const pages = typeof result === 'string' ? {'': result} : result;
    for(const [slug,body] of Object.entries(pages)) {
      const title = body.match(/<h1>([^<]+)<\/h1>/)?.[1] || data.headline;
      fs.mkdirSync(path.join(target,slug),{recursive:true});
      const document=`<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Usable — ${title}</title>
  <link rel="icon" href="/assets/home/media-kit/logos/usable-symbol.svg">
  <link rel="stylesheet" href="/concepts/editions.css">
  <link rel="stylesheet" href="/concepts/${name}.css">
  ${["halo","folio","circuit","briefing"].includes(name)?'<link rel="stylesheet" href="/concepts/page.css"><link rel="stylesheet" href="/concepts/work.css"><link rel="stylesheet" href="/concepts/compose.css"><link rel="stylesheet" href="/concepts/reception.css"><link rel="stylesheet" href="/concepts/brand.css">':""}
  ${live?'<link rel="stylesheet" href="/explore/site.css">':''}
  <script defer src="/concepts/editions.js"></script>
  <script defer src="/scripts/campaign-attribution.js"></script>
</head>
<body>
  ${body}
  ${data.directory}
</body>
</html>`;
      fs.writeFileSync(path.join(target,slug,'index.html'),live ? document.replaceAll('/concepts/', base) : document);
    }
  }
}
module.exports = edition;
