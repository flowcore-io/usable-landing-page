// Public plan cards in pricing.html and translations/fo.json on www.usable.dev.
// Keep reviewed account plans separate from project quotes and other products.
const plans=[
  {name:'Free',usd:0,credits:50,storage:1},
  {name:'Standard',usd:20,credits:250,storage:5},
  {name:'Pro',usd:100,credits:1500,storage:80}
];
const founders=[
  {id:'olavur',name:'Ólavur Ellefsen',role:'CEO'},
  {id:'julius',name:'Julius á Rógvi Biskopstø',role:'CTO'},
  {id:'brian',name:'Brian Bischoff',role:'COO'}
];
const copy={
  en:{
    planTitle:'Usable plans',month:'USD per month',credits:'credits per month',storage:'storage',
    title:'Start with one decision',details:'Compare all plans',quote:'Request a quote',
    free:'Free',signup:['Start free','Choose Standard','Choose Pro'],
    terms:['Up to five owned workspaces and five team members. Community support. No card required.','Unlimited workspaces and team members, advanced graph analysis and email support.','Unlimited workspaces and members, advanced graph analysis, agentic search with your own key and a dedicated Slack channel.'],
    overage:'Usage beyond the allowance costs $0.10 per credit. Extra storage uses 5 credits per GiB per month.',
    flowcore:'See Flowcore pricing',consultancy:'See consultancy pricing',
    project:'Discuss your project',scope:'We’ll agree on the work and give you a quote for advice, training or development.',
    separate:'Usable account plans',more:'Meet everyone',founder:'Co-founder',
    bios:['Ólavur helps teams see what changes when AI can draw on their own decisions and experience.',
      'Julius shows developers how to share project decisions with the AI tools they already use.',
      'Brian brings experience in real-time data and connected systems to the way teams work with AI.']
  },
  da:{
    planTitle:'Usable-abonnementer',month:'USD pr. måned',credits:'kreditter pr. måned',storage:'lagerplads',
    title:'Start med én beslutning',details:'Sammenlign abonnementer (engelsk)',quote:'Få et tilbud',
    free:'Gratis',signup:['Start gratis','Vælg Standard','Vælg Pro'],
    terms:['Op til fem egne arbejdsområder og fem teammedlemmer. Hjælp fra fællesskabet. Intet betalingskort kræves.','Ubegrænsede arbejdsområder og teammedlemmer, avanceret grafanalyse og support via e-mail.','Ubegrænsede arbejdsområder og teammedlemmer, avanceret grafanalyse, agentbaseret søgning med egen nøgle og en dedikeret Slack-kanal.'],
    overage:'Ekstra forbrug koster 0,10 USD pr. kredit. Ekstra lagerplads bruger 5 kreditter pr. GiB om måneden.',
    flowcore:'Se priser på Flowcore (engelsk)',consultancy:'Se priser på rådgivning (engelsk)',
    project:'Fortæl om dit projekt',scope:'Vi aftaler omfanget og giver et tilbud på rådgivning, undervisning eller udvikling.',
    separate:'Abonnementer til din Usable-konto',more:'Mød hele teamet',founder:'Medstifter',
    bios:['Ólavur viser, hvad AI kan bidrage med, når den kender jeres beslutninger og erfaringer.',
      'Julius viser udviklere, hvordan de kan dele projektbeslutninger med de AI-værktøjer, de allerede bruger.',
      'Brian trækker på sin erfaring med realtidsdata og forbundne systemer, når han arbejder med AI.']
  },
  fo:{
    planTitle:'Usable-hald',month:'USD um mánaðin',credits:'kredittir um mánaðin',storage:'goymslupláss',
    title:'Byrja við einari avgerð',details:'Samanber øll haldini',quote:'Fá eitt tilboð',
    free:'Ókeypis',signup:['Byrja ókeypis','Vel Standard','Vel Pro'],
    terms:['Upp til fimm egin arbeiðsøki og fimm toymislimir. Hjálp frá felagsskapinum. Einki gjaldskort krevst.','Óavmarkað tal av arbeiðsøkjum og toymislimum, framkomin grafgreining og hjálp við telduposti.','Óavmarkað tal av arbeiðsøkjum og toymislimum, framkomin grafgreining, agentisk leiting við egnum lykli og serstøk Slack-rás.'],
    overage:'Hvør eyka kredittur kostar 0,10 USD. Eyka goymslupláss brúkar 5 kredittir fyri hvørt GiB um mánaðin.',
    flowcore:'Sí prísir fyri Flowcore',consultancy:'Sí prísir fyri ráðgeving',
    project:'Sig frá verkætlanini',scope:'Vit avtala, hvat skal gerast, og geva eitt tilboð upp á ráðgeving, undirvísing ella menning.',
    separate:'Hald til Usable-kontuna',more:'Hitt alt toymið',founder:'Samstovnari',
    bios:['Ólavur vísir, hvussu vitlíki kann hjálpa, tá ið tað kennir avgerðir og royndir tykkara.',
      'Julius vísir mennarum, hvussu teir kunnu deila avgerðir í verkætlanini við vitlíkisamboðini, teir longu brúka.',
      'Brian brúkar sínar royndir við realtíðardátum og samanbundnum skipanum í arbeiðinum við vitlíki.']
  }
};
function guidance(lang='en'){
  const prices=plans.map(p=>(p.usd?p.name:copy[lang].free)+' $'+p.usd+' USD/month with '+p.credits+' monthly credits and '+p.storage+' GiB').join(', ');
  return `Usable public account plans: ${prices}. Use these exact local plan names everywhere including the heading, firstStep and examples. ${copy[lang].free} needs no card, up to 5 owned workspaces and 5 team members, community support. Standard and Pro include unlimited workspaces and team members and advanced graph analysis. Standard has email support. Pro adds BYOK agentic search and a dedicated Slack channel. Paid-plan overage costs $0.10 per credit beyond the allowance. Extra storage consumes 5 credits per GiB-month. Generation uses 1 credit per 100,000 effective tokens, embeddings 1 per 200,000 tokens. Taxes shown before payment. Enterprise enquiries go to the team for a custom quote. Pricing is public on www.usable.dev and can be compared without signing in. Registration is separate. Never quote these as per-seat, Flowcore, consulting, other product prices or unlimited Chat usage. Solutions projects are quoted individually. Flowcore has separate monthly plans in USD excluding sales tax: Standard $400 (100 GB, 1,000 events/s), Medium $1,000 (1 TB, 10,000 events/s), Large $2,000 (2 TB, 20,000 events/s), Cluster $2,000 on your own servers including 20 vCPUs plus $100 per additional vCPU monthly. For pricing questions answer directly from these facts, with just one brief relevant component. Limit its body to two complete sentences under 240 characters. Only discuss another service or tax when relevant. The page supplies the interactive price comparison, team and signup/contact links. Do not duplicate those panels. Usable co-founders: ${founders.map(f=>f.name+' ('+f.role+')').join(', ')}. Choose the person most relevant to this visitor. Do not invent quotes, results or personal availability.`;
}
module.exports={data:lang=>({...copy[lang],plans,founders}),guidance};
