const fs=require('node:fs');
const path=require('node:path');
const edition=require('../concepts/editions.cjs');
const words={
 en:{
  offerings:'Products',references:'Details and sources',
  send:'Send question',start:'New chat',history:'History',empty:'Your questions will appear here.',guide:'AI guide',print:'Print brief',map:'Explore the map',brief:'Your working brief',example:'Example',network:'Your route',open:'Explore Usable',thinking:'Thinking about your question…',search:'Finding a relevant example…',reading:'Checking what fits your work…',error:'I couldn’t finish that answer. Please try again.',retry:'Retry',source:'Consulted Usable Public',disclaim:'AI can make mistakes. Keep private details out of chat.',explore:'Show me',next:'Ask next',compare:'Compare products',contact:'Talk to the team',save:'Download brief',question:'Your question',again:'Ask about this',go:'Follow the route',stop:'Stop',sample:['A decision','Its source','The next project'],section:'Step'
 },
 da:{
  offerings:'Produkter',references:'Detaljer og kilder',
  send:'Send spørgsmål',start:'Ny chat',history:'Historik',empty:'Her kan du se dine spørgsmål.',guide:'AI-guide',print:'Udskriv plan',map:'Udforsk kortet',brief:'Din arbejdsplan',example:'Eksempel',network:'Din rute',open:'Udforsk Usable',thinking:'Jeg tænker over dit spørgsmål…',search:'Finder et relevant eksempel…',reading:'Ser på, hvad der passer til dit arbejde…',error:'Jeg kunne ikke færdiggøre svaret. Prøv igen.',retry:'Prøv igen',source:'Slog op i Usable Public',disclaim:'AI kan tage fejl. Del ikke private oplysninger.',explore:'Vis mig',next:'Spørg videre',compare:'Sammenlign produkter',contact:'Tal med teamet',save:'Download plan',question:'Dit spørgsmål',again:'Spørg om dette',go:'Følg ruten',stop:'Stop',sample:['En beslutning','Dens kilde','Næste projekt'],section:'Trin'
 },
 fo:{
  offerings:'Tænastur',references:'Meira og keldur',
  send:'Send spurning',start:'Nýtt kjatt',history:'Søga',empty:'Her sært tú spurningarnar, tú hevur sett.',guide:'Vitlíkisvegvísi',print:'Prenta ætlan',map:'Kanna kortið',brief:'Tín arbeiðsætlan',example:'Dømi',network:'Tín leið',open:'Kanna Usable',thinking:'Eg hugsi um spurningin…',search:'Leiti eftir einum hóskandi dømi…',reading:'Kanni, hvat hóskar til títt arbeiði…',error:'Eg fekk ikki svarað. Royn aftur.',retry:'Royn aftur',source:'Leitað í Usable Public',disclaim:'Vitlíki kann taka feil. Deil ikki privatar upplýsingar.',explore:'Vís mær',next:'Spyr víðari',compare:'Samanber tænastur',contact:'Tosa við toymið',save:'Tak ætlanina niður',question:'Tín spurningur',again:'Spyr um hetta',go:'Fylg leiðini',stop:'Steðga',sample:['Ein avgerð','Keldan','Næsta verkætlan'],section:'Stig'
 }
};
function experiencePicker(t){
 return `<div class="experience" role="group" aria-label="${t.experienceLabel}">${t.experience.map((level,i)=>`<button type="button" aria-pressed="false" data-experience="${['new','regular','builder'][i]}">${level}</button>`).join('')}</div>`;
}
function render(view, d, live=false) {
 const t={offer:require('./offer.cjs').data(d.lang),company:require('./company-ui.cjs')(d.lang),connect:require('./connect.cjs').data(d.lang),...words[d.lang],...require('./welcome.cjs')[d.lang],...require('./work.cjs')[d.lang],...require('./interaction.cjs')(d.lang)};
 if(live)t.remember=t.savePage;
 if(view==='briefing')Object.assign(t,require('./briefing.cjs').copy[d.lang]);
 const logo=['folio','briefing'].includes(view)?d.logo:d.logo.replace('usable-dark','usable-light');
 const mark=fs.readFileSync(path.join(__dirname,'../../assets/home/media-kit/logos/usable-symbol.svg'),'utf8')
   .replace(/(<ellipse.*?\/>){4}/,'<g class="eyes">$&</g>');
 const host=`<div class="host" aria-hidden="true">${view==='halo'?'<canvas></canvas>':''}<div class="friend">${view==='folio'?mark:'<img fetchpriority="high" src="/concepts/host.webp" width="801" height="725" alt="">'}</div></div>`;
 const intro=`<div class="intro"><span class="hello">${t.greeting}</span><h1>${t.title}</h1><p>${t.sub}</p></div>`;
 const website=`<a class="main-site" href="${live?'':'https://www.usable.dev'}/${d.lang==='en'?'':d.lang+'/'}" referrerpolicy="no-referrer">${t.company.site} <span aria-hidden="true">↗</span></a>`;
 const header=`<header>${logo}${view==='briefing'?website:'<span class="identity">/ &nbsp; '+t.guide+'</span>'}<nav><button type="button" class="motion" aria-label="${t.pause}">Ⅱ</button><button id="reset" aria-label="${t.start}" hidden>↺ <span>${t.start}</span></button><button data-open="history" hidden>${t.history}</button>${d.locales}<button aria-label="${t.open}" class="directory" data-open="directory">${view==='briefing'?'<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>':t.open+' <b>＋</b>'}</button></nav>${view==='briefing'?'':website}</header>`;
 const experience=experiencePicker(t);
 t.research=t.company.research;
 const composer=`<form id="ask"><textarea rows="1" maxlength="900" placeholder="${t.ask}" aria-label="${t.ask}" required></textarea><button type="submit" aria-label="${t.send}">${view==='briefing'?'<span>'+t.explore+'</span>':''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button></form><small class="lookup-note">${t.company.privacy}</small>`;
 const ask=experience+composer;
 const starters=`<div class="starters">${t.questions.map((q,i)=>`<button data-ask="${q}">${q}</button>`).join('')}</div>`;
 const answer=`<section id="dialogue" hidden></section><div id="announce" role="status"></div>`;
 const footer=`<footer><span>${d.headline}</span><small>${t.disclaim}</small><a href="${d.form}">${t.contact} ↗</a></footer>`;
 const shared=`<dialog id="history" aria-label="${t.history}"><button class="close" data-dismiss aria-label="${d.close}">×</button><h2>${t.history}</h2><div></div></dialog>
 <template id="links">${d.product.map(p=>p.action).join('')}<button data-open="directory">${t.compare} ↗</button><a href="${d.form}">${t.contact} ↗</a></template>
 <script type="application/json" id="language">${JSON.stringify(t)}</script><script src="/concepts/scenes.js" defer></script><script src="/concepts/host.js" defer></script><script src="/concepts/work.js" defer></script><script src="/concepts/connect.js" defer></script><script src="/concepts/compose.js" defer></script><script src="/concepts/track.js" defer></script><script src="/concepts/reception.js" defer></script><script src="/concepts/page.js" defer></script><script src="/concepts/company.js" defer></script><script src="/concepts/offer.js" defer></script><script src="/concepts/guide.js" defer></script>`;
 const parts={host,intro,header,ask,composer,experience,starters,answer,footer,shared,t,d};
 const main=view==='halo'?`<main>
  ${host}${intro}${answer}
  <div class="composer">${ask}${starters}</div>
 </main>`:require('./'+view+'.cjs')(parts);
 return `<div class="guide ${view}${live?' site':''}" data-view="${view}">${header}${main}${footer}${shared}</div>`;
}
module.exports=(out,read)=>{
 for(const f of fs.readdirSync(__dirname))if(/\.(css|js|svg|webp)$/.test(f))fs.copyFileSync(path.join(__dirname,f),path.join(out,f));
 for(const view of ['halo','folio','circuit','briefing'])edition(out,read,view,d=>render(view,d));
};

module.exports.experiencePicker=experiencePicker;

// Only the selected guide and public browser assets ship with the homepage.
module.exports.publish=(root,read)=>{
 const out=path.join(root,'explore');
 fs.mkdirSync(out,{recursive:true});
 const files=[
  'halo.css','guide.css','host.css','page.css','work.css','compose.css','reception.css','brand.css',
  'host.webp','blink.webp','light.webp','site.css','playthings.svg','settings.svg','garden.svg','city.svg',
  'scenes.js','host.js','work.js','connect.js','compose.js','track.js','reception.js','page.js','company.js','offer.js','guide.js'
 ];
 for(const file of files){
   const src=path.join(__dirname,file),dest=path.join(out,file);
   if(file==='work.js')fs.writeFileSync(dest,fs.readFileSync(src,'utf8').replaceAll('/concepts/','/explore/'));
   else fs.copyFileSync(src,dest);
 }
 for(const file of ['editions.css','editions.js'])fs.copyFileSync(path.join(__dirname,'../concepts',file),path.join(out,file));
 edition(out,read,'halo',d=>render('halo',d,true),true);
};
