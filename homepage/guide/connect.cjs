// Reviewed examples only. The model selects a service and a client, never a command.
const guideId='658d9fd0-2e7d-4b75-a987-88a9f50e6406';
const services={
  memory:{name:'Usable Memory',id:'usable',url:'https://usable.dev/api/mcp',clientId:'mcp_oauth_client',check:'list-workspaces'},
  chat:{name:'Usable Chat',id:'usable-chat',url:'https://chat.usable.dev/api/mcp',clientId:'mcp_oauth_client',check:'list_experts'},
  flowcore:{name:'Flowcore',id:'flowcore',url:'https://flowcore.io/api/mcp',clientId:'flowcore-mcp',check:'list_tenants'}
};
function clientExamples({id,url,clientId}){
  return {
    claude:['Claude Code','Shell',`claude mcp add --scope user --transport http --client-id ${clientId} ${id} ${url}`],
    desktop:['Claude Desktop','MCP URL',url],
    codex:['Codex CLI','Shell',`codex mcp add ${id} --url ${url} --oauth-client-id ${clientId}\ncodex mcp login ${id}`],
    opencode:['OpenCode','JSON',JSON.stringify({mcp:{[id]:{type:'remote',url,oauth:{clientId},enabled:true}}},null,2)],
    mcp:['MCP','URL',url]
  };
}
const clients=clientExamples(services.memory);
const instructions={
  en:{
    heading:'Connect',claude:'Run in your terminal. Open /mcp in Claude Code, select the server and choose Authenticate. This adds it across projects.',
    desktop:'Open Settings → Connectors → Add custom connector. Paste the URL and sign in.',
    check:'Try a read-only check',memory:'List my workspaces.',chat:'List my experts in Usable Chat.',flowcore:'List the Flowcore tenants I can access.'
  },
  da:{
    heading:'Forbind til',claude:'Kør kommandoen i terminalen. Åbn /mcp i Claude Code, vælg serveren og derefter Authenticate. Det gælder alle projekter.',
    desktop:'Åbn Settings → Connectors → Add custom connector. Indsæt adressen og log ind.',
    check:'Prøv en forespørgsel uden at ændre noget',memory:'Vis mine arbejdsområder.',chat:'Vis mine eksperter i Usable Chat.',flowcore:'Vis de organisationer, jeg har adgang til i Flowcore.'
  },
  fo:{
    heading:'Bind saman við',claude:'Koyr boðið í terminalinum. Lat /mcp upp í Claude Code, vel ambætaran og síðani Authenticate. Hetta er galdandi fyri allar verkætlanir.',
    desktop:'Far til Settings → Connectors → Add custom connector. Set leinkið inn og rita inn.',
    check:'Royn ein spurning uttan at broyta nakað',memory:'Vís mær míni arbeiðsøki.',chat:'Vís mær mínar serfrøðingar í Usable Chat.',flowcore:'Vís mær, hvørjum felagsskapum eg havi atgongd til í Flowcore.'
  }
};
// Safe first reads from the product guides. These use different credentials.
const reads={
  chat:{
    guide:'bbd46b0b-b644-4168-8d32-2c1166d448fd',
    title:{en:'List Chat models',da:'Vis Chat-modeller',fo:'Vís modellini í Chat'},
    label:'cURL',
    code:[': "${USABLE_CHAT_ACCESS_TOKEN:?Set USABLE_CHAT_ACCESS_TOKEN}"',
      'curl --fail --silent --show-error https://chat.usable.dev/api/v1/models '+String.fromCharCode(92),
      '  -H "Authorization: Bearer $USABLE_CHAT_ACCESS_TOKEN"'].join('\n'),
    note:{en:'Use the OAuth access token for your Chat application. Embed keys and Memory tokens do not work here.',
      da:'Brug OAuth-adgangstokenet til din Chat-app. Embed-nøgler og tokens til Memory virker ikke her.',
      fo:'Brúka OAuth-atgongdarmerkið til títt Chat-forrit. Lyklar til innbygt kjatt og atgongdarmerki til Memory virka ikki her.'}
  },
  flowcore:{
    guide:'2d7bb22d-c01a-4e1f-80e4-0562e1284c61',
    title:{en:'Read a Flowcore time bucket',da:'Læs et tidsinterval i Flowcore',fo:'Les eitt tíðarskeið í Flowcore'},
    label:'Node.js · @flowcore/sdk',
    code:`import { FlowcoreClient, TimeBucketListCommand } from "@flowcore/sdk"

const { FLOWCORE_API_KEY: apiKey, FLOWCORE_TENANT: tenant,
  FLOWCORE_EVENT_TYPE_ID: eventTypeId } = process.env
if (!apiKey || !tenant || !eventTypeId) throw Error("Missing Flowcore settings")

const client = new FlowcoreClient({ apiKey })
try {
  const { timeBuckets } = await client.execute(new TimeBucketListCommand({
    tenant, eventTypeId, order: "desc", pageSize: 1
  }))
  console.log(timeBuckets)
} finally {
  client.close()
}`,
    note:{en:'Run npm install @flowcore/sdk. Set the reader key, tenant name and full event type ID on the server. Save as read.mjs and run node read.mjs.',
      da:'Kør npm install @flowcore/sdk. Angiv læsenøglen, tenant-navnet og hændelsestypens fulde ID på serveren. Gem som read.mjs og kør node read.mjs.',
      fo:'Koyr npm install @flowcore/sdk. Áset lesilykilin, navnið á felagsskapinum og fult eyðmerki á hendingarslagnum á ambætaranum. Goym sum read.mjs og koyr node read.mjs.'}
  }
};
const api={
  workspaces:['GET','https://usable.dev/api/workspaces'],
  fragments:['POST','https://usable.dev/api/fragments/list']
};
function example(language,operation){
  const [method,url]=api[operation];
  const list=operation==='fragments';
  if(language==='curl'){
    const lines=[': "${USABLE_TOKEN:?Set USABLE_TOKEN}"'];
    if(list)lines.push(': "${WORKSPACE_ID:?Set WORKSPACE_ID}"');
    const flags=['curl --fail --silent --show-error "'+url+'"','-H "Authorization: Bearer $USABLE_TOKEN"'];
    if(list)flags.push('-H "Content-Type: application/json"',`--data '{"workspaceId":"'\"$WORKSPACE_ID\"'","limit":5}'`);
    return [...lines,flags.join(' '+String.fromCharCode(92)+'\n  ')].join('\n');
  }
  if(language==='node'){
    return [
      'const { USABLE_TOKEN'+(list?', WORKSPACE_ID':'')+' } = process.env;',
      'if (!USABLE_TOKEN'+(list?' || !WORKSPACE_ID':'')+') throw Error("Missing configuration");',
      'const response = await fetch("'+url+'", {',
      ...(list?['  method: "POST",','  body: JSON.stringify({ workspaceId: WORKSPACE_ID, limit: 5 }),']:[]),
      '  headers: {',
      ...(list?['    "Content-Type": "application/json",']:[]),
      '    Authorization: "Bearer " + USABLE_TOKEN','  }','});',
      'if (!response.ok) throw Error("HTTP " + response.status);',
      'console.log(await response.json());'
    ].join('\n');
  }
  return [
    'import json, os, urllib.request','',
    'req = urllib.request.Request(','    "'+url+'",',
    ...(list?['    data=json.dumps({','        "workspaceId": os.environ["WORKSPACE_ID"],','        "limit": 5','    }).encode(),']:[]),
    '    headers={',
    ...(list?['        "Content-Type": "application/json",']:[]),
    '        "Authorization": "Bearer " + os.environ["USABLE_TOKEN"]','    },',
    '    method="'+method+'"',')','with urllib.request.urlopen(req, timeout=15) as response:',
    '    print(json.load(response))'
  ].join('\n');
}
const copy={
  en:['Connect to Usable','Copy','Select the text to copy it','Run in your terminal. In Claude Code, open /mcp, select Usable and choose Authenticate. This adds Usable for your user account across projects.','In Settings → Connectors → Add custom connector, paste this URL and sign in.','Run in your terminal and finish signing in through your browser.','Merge this entry into your existing OpenCode configuration, then sign in.','Add this server URL to your client’s HTTP connectors and sign in with OAuth.','List workspaces','Read five fragments','Set USABLE_TOKEN in your local environment to a personal access token with workspace.read.','Set USABLE_TOKEN locally with fragments.read and WORKSPACE_ID to the full ID of a Usable Cloud workspace you can access.','Keep tokens out of chat and browser code.','Save as example.mjs and run with Node.js 22 or newer.','Run with Python 3.','Connection guide','API reference'],
  da:['Forbind til Usable','Kopiér','Markér teksten for at kopiere den','Kør kommandoen i terminalen. Åbn /mcp i Claude Code, vælg Usable og derefter Authenticate. Forbindelsen gælder din bruger på tværs af projekter.','Gå til Settings → Connectors → Add custom connector, indsæt adressen og log ind.','Kør i terminalen og log ind i browseren.','Flet dette ind i din nuværende OpenCode-konfiguration og log ind.','Tilføj serveradressen i din klients HTTP-forbindelser og log ind med OAuth.','Vis arbejdsområder','Læs fem fragmenter','Sæt USABLE_TOKEN lokalt til et personligt adgangstoken med workspace.read.','Sæt USABLE_TOKEN lokalt med fragments.read og WORKSPACE_ID til det fulde id på et Usable Cloud-arbejdsområde, du har adgang til.','Del aldrig tokens i chat eller browserkode.','Gem som example.mjs og kør med Node.js 22 eller nyere.','Kør med Python 3.','Vejledning','API-reference'],
  fo:['Bind saman við Usable','Avrita','Merk tekstin fyri at avrita hann','Koyr boðið í terminalinum. Lat /mcp upp í Claude Code, vel Usable og síðani Authenticate. Sambandið er galdandi fyri tín brúkara í øllum verkætlanum.','Far til Settings → Connectors → Add custom connector, set leinkið inn og rita inn.','Koyr í terminalinum og rita inn í kaganum.','Legg hetta afturat verandi uppsetingini í OpenCode og rita inn.','Legg hesa tænastuadressuna afturat HTTP-sambondunum í tínum forriti og rita inn við OAuth.','Vís arbeiðsøki','Les fimm brot','Set USABLE_TOKEN lokalt til eitt persónligt atgongdarmerki við workspace.read.','Set USABLE_TOKEN lokalt við fragments.read og WORKSPACE_ID til fult eyðmerki á einum arbeiðsøki í Usable Cloud, sum tú hevur atgongd til.','Deil ongantíð atgongdarmerki í kjatti ella kotu í kaganum.','Goym sum example.mjs og koyr við Node.js 22 ella nýggjari.','Koyr við Python 3.','Vegleiðing','API-tilvísing']
};
const rest={curl:'cURL',node:'Node.js',python:'Python'};
function data(lang){
  const keys='heading copy manual claude desktop codex opencode mcp workspaces fragments first second private node python guide docs'.split(' ');
  const labels=Object.fromEntries(keys.map((k,i)=>[k,copy[lang][i]]));
  const snippets=Object.fromEntries(Object.keys(rest).map(key=>[key,Object.keys(api).map(op=>example(key,op))]));
  const servers=Object.fromEntries(Object.entries(services).map(([key,service])=>{
    const read=reads[key];
    return [key,{...service,clients:clientExamples(service),read:read&&{...read,title:read.title[lang],note:read.note[lang]}}];
  }));
  return {labels,servers,guideId,instructions:instructions[lang],rest,snippets};
}

function namedServices(question){
  return [...new Set([...question.toLowerCase().matchAll(/\b(memory|chat|flowcore)\b/g)].map(match=>match[1]))];
}
const setup=/\b(connect\w*|setup|install\w*|configur\w*|command\w*|script\w*|snippet\w*|set up|forbind\w*|tilslut\w*|kommando\w*|knyt\w*|bind\w*|teng\w*|seta? upp|uppseting|samband|kota|kopl\w*)/i;
const apiRequest=/\b(api|rest|curl|sdk|webhook|embed)\b/i;
function requestedKeys(question){
  if(!setup.test(question))return [];
  if(/\b(api|rest|curl)\b/i.test(question)&&!/\b(flowcore|chat|chatgpt|graphql|luttaka|umsókn|analytics)\b/i.test(question)){
    const first=/\bpython\b/i.test(question)?'python':/\b(node|javascript|js)\b/i.test(question)?'node':'curl';
    return [first,...Object.keys(rest).filter(key=>key!==first)];
  }
  return [];
}

// Carry a client only across setup questions or short, contextual product switches.
// Use the selected chapter, including a restored one, rather than the newest reply.
function route(question,previous,product){
  const named=namedServices(question);
  const service=typeof previous?.service==='string'&&Object.hasOwn(services,previous.service)?previous.service:undefined;
  const prior=service&&typeof previous.client==='string'&&Object.hasOwn(clients,previous.client)?previous.client:undefined;
  const selected=typeof product==='string'&&Object.hasOwn(services,product)?product:undefined;
  const targets=named.length?named:[selected||service||'memory'];
  const unrelated=/\b(chatgpt|luttaka|umsókn|umsokn|analytics|solutions|graphql|gateways?)\b/i.test(question)||
    (!named.length&&['umsokn','luttaka','analytics','solutions'].includes(product||previous?.service));
  const protocol=/\bmcp\b/i.test(question);
  const insideChat=named.includes('chat')&&/(?:^|\s)(?:in|inside|to|til|i|í|við|med) (?:usable[ -])?chat\b/i.test(question)&&
    !/\b(?:codex|claude|opencode)\b/i.test(question)&&(/\b(external|remote|servers?|tools?)\b/i.test(question)||named.length>1);
  const skipMcp=unrelated||insideChat||(apiRequest.test(question)&&!protocol);
  const client=/\bcodex\b/i.test(question)?'codex':/\bopencode\b/i.test(question)?'opencode':
    /\bclaude\b/i.test(question)?(/\bdesktop\b/i.test(question)?'desktop':'claude'):undefined;
  const shortSwitch=question.length<100&&!question.toLowerCase().replace(
    /\b(?:ok(?:ay)?|og|men|and|but|so|hvad med|hvussu við|hvat við|what about|how about|also|for|til|with|við|med|usable|chat|memory|flowcore|codex|claude|desktop|opencode|mcp)(?!\p{L})|[\s,?!.]/gu,'');
  const explicit=setup.test(question);
  const switchService=shortSwitch&&named.length>0;
  const switchClient=shortSwitch&&!!client;
  const asksForMcp=protocol&&(client||named.length||prior||explicit);
  const wantsSetup=explicit&&(client||prior);
  const mcp=!skipMcp&&Boolean(asksForMcp||wantsSetup||switchService&&(prior||client)||switchClient&&prior);
  const key=client||prior||'mcp';
  const otherInterface=unrelated||insideChat||/\b(embed|webhook|a2a|tracker|tracking)\b/i.test(question);
  const skipApi=otherInterface||targets.some(t=>t!=='memory');
  const followApi=switchService&&service&&typeof previous.client==='string'&&(previous.client==='read'||Object.hasOwn(rest,previous.client));
  const read=!mcp&&!otherInterface&&targets.length===1&&Object.hasOwn(reads,targets[0])&&
    (followApi||/\b(api|rest|sdk|curl)\b/i.test(question));
  return {targets,key,mcp,read,insideChat,skipApi,skipMcp,fixedTarget:!!(named.length||selected||service)};
}
function guidance(connection){
  const {targets,key,mcp}=connection;
  const details=connection.read?'The page supplies a read-only example ('+reads[targets[0]].title.en+'). Read fragment '+reads[targets[0]].guide+' and explain the requested operation directly. No additional connect panel.':
    connection.insideChat?'The visitor wants Chat as the MCP client. Follow e9799010-289d-49bb-93b8-7f712a338a8a. No external coding client setup.':'';
  const specific=mcp?`The visitor wants ${targets.map(id=>services[id].name).join(' and ')} via ${clients[key][0]}. Keep this client from the selected chapter unless the visitor changes it. Lead with how to connect and what they can do. The page automatically shows the matching setup commands, OAuth details and first read. Use the requested service as the chapter topic. Do not repeat the setup or show a generic timeline. Add a useful, specific example of what to ask next.`:'';
  return `For any MCP or coding client setup, read the three-server guide ${guideId}. Each MCP server is separate. Usable Memory searches team knowledge, Usable Chat manages experts and embed configurations, Flowcore can list tenants, data cores and read permitted events. Connecting an external client to Chat is different from adding tools inside Chat or embedding Chat on a site. Keep existing connections when adding another. ${specific} ${details}
Choose a guide based on the interface requested. Flowcore MCP b100fda9-f45c-4f2a-a0b5-71441702ce3b, Flowcore API, CLI or SDK ${reads.flowcore.guide}, Chat MCP a515e8ba-1faa-4072-9454-b33a67877539, Chat model API ${reads.chat.guide}, Chat CLI 9401a7b3-3528-44b2-9663-f24a59aec33e, A2A ced1d8bf-7c84-4e51-8eb8-7a754411720a, headless embed c9a068ba-c879-456f-a303-e1f9efdde9af, personal gateways 4e47a99c-c1aa-443c-acc9-1e630b144898. For Web Analytics MCP use only the supervised setup in 6c5a1f59-cccc-4087-9a67-b60d0d02e884. For other features use the product index.
If setup is not supplied automatically, for an MCP setup emit a connect component with topic memory, chat or flowcore and one client key per row, e.g. {"type":"connect","topic":"flowcore","rows":[["codex"]]}. Use claude for Claude Code, desktop for Claude Desktop, opencode for OpenCode and mcp for the URL. Only for Usable Memory REST use rows [["curl"],["node"],["python"]] with the requested language first. Those examples list workspaces and read five fragments. For other APIs use the relevant product guide and describe the supported interface. Never supply commands or code yourself. The browser provides reviewed snippets. For the ChatGPT desktop plugin and Memory clients see 7c99bcde-cee4-46de-a6e1-935355ef61bb. Memory REST examples are in 051cebce-9768-47bb-8b1c-bf0eeee4cb18.`;
}
module.exports={data,example,keys:[...Object.keys(clients),...Object.keys(rest)],services,requestedKeys,route,guidance};
