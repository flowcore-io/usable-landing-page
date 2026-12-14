const labels = {
  fo: [
    'Royn vegvísan',
    'Aftur til forsíðuna',
    'Usable í verki',
    'Hvat arbeiðir',
    'tú við?',
    'Sig mær eitt sindur um títt arbeiði. So vísi eg tær, hvussu Usable kann hjálpa tær í gerandisdegnum.',
    'Eg arbeiði við…',
    'Vís mær',
    'Royn eitt dømi',
    'Eg arbeiði í kundatænastuni.',
  ],
  en: [
    'Try the guide',
    'Back to overview',
    'Usable in action',
    'What do you',
    'do for work?',
    'Tell me a little about your work. I’ll show you where Usable could help in a typical day.',
    'I work in…',
    'Show me',
    'Try an example',
    'I work in customer service.',
  ],
  da: [
    'Prøv guiden',
    'Tilbage til overblikket',
    'Usable i praksis',
    'Hvad arbejder',
    'du med?',
    'Fortæl mig lidt om dit arbejde. Så viser jeg dig, hvordan Usable kan hjælpe i hverdagen.',
    'Jeg arbejder med…',
    'Vis mig',
    'Prøv et eksempel',
    'Jeg arbejder med kundeservice.',
  ],
};
const examples = {
  fo: [
    'Kundin hevur biðið um at fáa vøruna',
    'mánadag',
    'týsdag',
    'Hey! Vit hava flutt veitingina til ',
    ' eftir tínum ynski.',
    'Aftur til vegvísan',
    'Vel ein annan dag í notuni og síggj, hvussu svarið broytist.',
  ],
  en: [
    'The customer requested delivery on',
    'Monday',
    'Tuesday',
    'Hello! As requested, we’ve moved your delivery to ',
    '.',
    'Back to the guide',
    'Change the day in the note to see the reply update.',
  ],
  da: [
    'Kunden har bedt om levering',
    'mandag',
    'tirsdag',
    'Hej! Vi har flyttet leveringen til ',
    ' som aftalt.',
    'Tilbage til guiden',
    'Skift dagen i noten, og se svaret ændre sig.',
  ],
};

const storageError = {
  fo: 'Vegvísin skal hava atgongd til goymsluna í kaganum. Loyv hesum og royn aftur.',
  da: 'Guiden kræver adgang til browserens lager. Tillad adgang, og prøv igen.',
  en: 'Allow browser storage to use the guide, then try again.',
};
const roles = {
  fo: ['Dømi', 'Fíggjarstýring', 'Barnagarður', 'Lítil fyritøka'],
  en: ['Try', 'Finance', 'Preschool', 'Small business'],
  da: ['Prøv', 'Økonomi', 'Børnehave', 'Lille virksomhed'],
};
const motion = {
  fo: ['Steðga rørslu', 'Halt fram'],
  en: ['Pause motion', 'Resume motion'],
  da: ['Sæt bevægelse på pause', 'Fortsæt bevægelse'],
};
module.exports = function carousel(lang, overview) {
  const [next, back, tag, first, last, intro, placeholder, send, sample, example] = labels[lang];
  const [source, monday, tuesday, prefix, suffix, close, instruction] = examples[lang];
  const [pause, resume] = motion[lang];
  const { privacy } = require('../homepage/guide/company-ui.cjs')(lang);
  const welcome = require('../homepage/guide/welcome.cjs')[lang];
  const { restore } = require('../homepage/guide/work.cjs')[lang];
  const { experiencePicker } = require('../homepage/guide/build.cjs');
  const [tryRole, ...occupations] = roles[lang];
  const explore = '/explore/' + (lang === 'en' ? '' : lang + '/');
  return `<div class="scene" aria-hidden="true"><canvas id="far"></canvas><canvas id="near"></canvas></div>
<div class="tools container"><button class="pause" type="button" aria-label="${pause}" data-resume="${resume}" data-pause="${pause}">Ⅱ</button><span class="indicator" aria-hidden="true"><i></i><i></i></span><button class="jump" type="button" aria-controls="slides" data-next="${next}" data-back="${back}"><span>${next}</span><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></i></button></div>
<div class="slides" id="slides">
<div class="pane original">${overview}</div>
<div class="pane guide" inert aria-labelledby="guide-question">
<div class="container hello">
<div class="guide-copy">
<div class="guide-heading"><p class="eyebrow hero__eyebrow" id="tag">${tag}</p><a class="open-saved" hidden href="${explore}#saved">${restore} ↗</a></div>
<h2 id="guide-question">${first} <span>${last}</span></h2><p class="hero__description" id="guide-intro" data-demo="${instruction}" data-text="${intro}" data-example-title="${example}">${intro}</p>
<div class="guide-start">
${experiencePicker(welcome)}
<form class="field" action="${explore}" autocomplete="off"><input required maxlength="900" placeholder="${placeholder}" aria-label="${first} ${last}" aria-describedby="guide-notice"><button class="send" aria-label="${send}"><span>${send}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button></form>
<p class="storage-error" role="alert" hidden>${storageError[lang]}</p>
<div class="role-examples"><span>${tryRole}</span>${occupations.map((role, i) => `<button type="button" data-ask="${welcome.questions[i]}">${role} <span aria-hidden="true">↗</span></button>`).join('')}</div>
<p id="guide-notice">${privacy}</p>
</div>
</div>
<div class="artist">
<div class="demo-note" id="guide-demo" hidden>
<label for="guide-day"><img src="assets/media-kit/icons/memory-colour.svg" alt="">Usable Memory</label><p><span class="source">${source}</span> <select id="guide-day" aria-label="${source}"><option>${monday}</option><option>${tuesday}</option></select></p>
<div class="replyLabel"><img src="assets/media-kit/icons/chat-colour.svg" alt="">Usable Chat</div><p class="answer" data-prefix="${prefix}" data-suffix="${suffix}" aria-live="polite"></p></div>
<svg class="pool" aria-hidden="true" viewBox="0 0 600 600">
<defs>
 <radialGradient id="light"><stop stop-color="#b1e4ff" stop-opacity=".63"/><stop offset=".3" stop-color="#57b6ff" stop-opacity=".42"/><stop offset="1" stop-color="#347cbf" stop-opacity="0"/></radialGradient>
 <linearGradient id="edge" x2="0" y2="1"><stop stop-color="#4d98d7" stop-opacity=".05"/><stop offset=".65" stop-color="#93cbff"/><stop offset="1" stop-color="#4f95dc" stop-opacity=".18"/></linearGradient>
</defs><ellipse cx="300" cy="452" rx="275" ry="73" fill="url(#light)"/>
<g fill="none" stroke="url(#edge)" stroke-width="1.5"><ellipse cx="300" cy="450" rx="190" ry="43"/><ellipse cx="300" cy="450" rx="235" ry="59" opacity=".72"/><ellipse cx="300" cy="450" rx="281" ry="74" opacity=".5"/></g>
</svg>
<div class="host"><img src="/explore/host.webp" width="801" height="725" alt="" fetchpriority="low"></div>
<button class="sample" type="button" aria-expanded="false" aria-controls="guide-demo" title="${sample}" data-open-label="${sample}" data-back-label="${close}"><span class="products"><img src="assets/media-kit/icons/memory-colour.svg" alt="">Usable Memory <b>+</b> <img src="assets/media-kit/icons/chat-colour.svg" alt=""> Usable Chat <span aria-hidden="true">↗</span></span><span hidden>← ${close}</span></button>
</div></div></div></div>`;
};
