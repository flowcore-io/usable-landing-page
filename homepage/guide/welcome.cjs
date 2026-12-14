module.exports={
  en:{
    savePage:"Save this page",storageNote:"Keep this page on this device for seven days.",
    extend:'Building on your question…',updateSaved:'Update saved page',
    greeting:'Hi, I’m Usable’s AI guide.',
    title:"What do you do?",
    sub:"Tell me about your work and how familiar you are with AI. I’ll show you where Usable could help.",
    ask:"I work in…",
    questions:["I work in finance", "I teach preschool", "I run a small business"],
    experience:["New to AI", "I use AI", "I build with AI"],
    experienceLabel:"Experience with AI",
    plugins:"ChatGPT plugins",
    copyMarket:"Copy marketplace URL",
    copied:"Copied",
    replay:'Replay build',tour:'Your guide',download:'Download draft',related:'Where next?',pause:'Pause motion',resume:'Resume motion'
  },
  fo:{
    savePage:"Goym hesa síðuna",storageNote:"Goym síðuna á hesum tólinum í sjey dagar.",
    extend:'Byggi víðari á spurningin hjá tær…',updateSaved:'Dagfør goymdu síðuna',
    greeting:'Hey, eg eri vitlíkisvegvísi tín hjá Usable.',
    title:"Hvat arbeiðir tú við?",
    sub:"Sig mær eitt sindur um arbeiðið hjá tær, og hvussu væl tú kennir vitlíki. So vísi eg tær, hvussu Usable kann hjálpa.",
    ask:"Eg arbeiði við…",
    questions:["Eg arbeiði við fíggjarviðurskiftum", "Eg arbeiði í barnagarði", "Eg reki eina lítla fyritøku"],
    experience:["Nýggjur í vitlíki", "Eg brúki vitlíki", "Eg menni við vitlíki"],
    experienceLabel:"Royndir við vitlíki",
    plugins:"ChatGPT-ískoyti",
    copyMarket:"Avrita leinkið til marknaðarplássið",
    copied:"Avritað",
    replay:'Vís umaftur',tour:'Tín vegvísari',download:'Tak uppkastið niður',related:'Hvat nú?',pause:'Steðga rørslu',resume:'Halt fram við rørslu'
  },
  da:{
    savePage:"Gem denne side",storageNote:"Gem siden på denne enhed i syv dage.",
    extend:'Bygger videre på dit spørgsmål…',updateSaved:'Opdater gemt side',
    greeting:'Hej, jeg er din AI-guide hos Usable.',
    title:"Hvad arbejder du med?",
    sub:"Fortæl lidt om dit arbejde, og hvor godt du kender AI. Så viser jeg dig, hvor Usable kan hjælpe.",
    ask:"Jeg arbejder med…",
    questions:["Jeg arbejder med økonomi", "Jeg arbejder i en børnehave", "Jeg driver en lille virksomhed"],
    experience:["Ny med AI", "Jeg bruger AI", "Jeg bygger med AI"],
    experienceLabel:"Erfaring med AI",
    plugins:"ChatGPT-plugins",
    copyMarket:"Kopiér adressen til markedspladsen",
    copied:"Kopieret",
    replay:'Vis igen',tour:'Din guide',download:'Hent udkast',related:'Hvad nu?',pause:'Sæt bevægelse på pause',resume:'Genoptag bevægelse'
  }
};
const legends={
 en:['Before','After','Decision','Reason','You','Meet the team','Your next step','A closer look','Ask about this','See the example','What you can do'],
 da:['Før','Efter','Beslutning','Begrundelse','Dig','Mød teamet','Dit næste skridt','Et nærmere kig','Spørg om dette','Se eksemplet','Dine muligheder'],
 fo:['Áðrenn','Aftaná','Avgerð','Grundgeving','Tú','Hitt toymið','Títt næsta stig','Hygg nærri','Spyr um hetta','Sí dømið','Tínir møguleikar']
};
for(const [lang,items] of Object.entries(legends)){
 'before after decision reason you meet action closer discuss see options'.split(' ').forEach((key,i)=>module.exports[lang][key]=items[i]);
}
