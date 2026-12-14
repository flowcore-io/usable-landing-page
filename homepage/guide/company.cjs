// Match an employer through public directories. Read public homepage metadata only after confirmation.
const https=require('node:https');
const dns=require('node:dns').promises;
const {BlockList,isIPv4,isIP}=require('node:net');
const blocked=new BlockList();
for(const [network,bits] of [
  ['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],
  ['172.16.0.0',12],['192.0.0.0',24],['192.0.2.0',24],['192.88.99.0',24],
  ['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],['203.0.113.0',24],
  ['224.0.0.0',3]
])blocked.addSubnet(network,bits);

function homepage(value){
  if(typeof value!=='string'||value.length>300||!/^(?:https:\/\/)?[\p{L}\p{N}.-]+\/?$/iu.test(value.trim()))throw Error('domain');
  const url=new URL(value.trim().replace(/^(?!https:\/\/)/i,'https://'));
  const host=url.hostname;
  if(isIP(host)||host.length>253||!host.includes('.')||host.split('.').some(label=>!(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))||
     /\.(localhost|internal|test|invalid|example|local|home|lan|arpa|onion|ts\.net)$/i.test(host))throw Error('domain');
  return url;
}
function publicIP(address){return isIPv4(address)&&!blocked.check(address)}
function clean(value,max){
  const entities={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',ndash:'–',mdash:'—',rsquo:'’'};
  return value.replace(/<[^>]*>/g,' ').replace(/&(amp|quot|apos|lt|gt|nbsp|ndash|mdash|rsquo|#x[\da-f]+|#\d+);/gi,(_,name)=>{
    if(name[0]!=='#')return entities[name.toLowerCase()];
    const n=Number(name.slice(1).replace(/^x/i,'0x'));
    return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';
  }).replace(/[\s\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g,' ').trim().slice(0,max);
}
function extract(html){
  const head=html.split(/<\/head\s*>|<body\b/i,1)[0].replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'');
  const values=new Map();
  for(const [tag] of head.matchAll(/<meta\b[^>]{1,4096}>/gi)){
    const attrs={};
    for(const [,key,a,b,c] of tag.matchAll(/\s(name|property|content)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)){
      attrs[key.toLowerCase()]=a??b??c;
    }
    if(attrs.content)values.set((attrs.property||attrs.name||'').toLowerCase(),attrs.content);
  }
  const title=clean(values.get('og:site_name')||values.get('og:title')||head.match(/<title\b[^>]*>([^<]*)/i)?.[1]||'',130);
  let description=clean(values.get('description')||values.get('og:description')||'',450);
  if(!description){
    // Use a few public topic headings on sites with no description. Exclude
    // navigation, sign-in forms, scripts and incomplete document fragments.
    const body=html.replace(/<!--[\s\S]*?(?:-->|$)|<(script|style|nav|form|footer|template|noscript|svg)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,' ');
    const headings=new Set();
    for(const match of body.matchAll(/<h([123])\b[^>]*>([\s\S]{1,900}?)<\/h\1\s*>/gi)){
      const text=clean(match[2],121);
      if(text.length<6||text.length>120||/@|https?:|\d{5}|cookie|sign in|log in|rita inn|samleikan|login|snarvegir|quick links|genveje/i.test(text))continue;
      headings.add(text);
      if(headings.size===4)break;
    }
    description=[...headings].join(' · ').slice(0,450);
  }
  if(!title&&!description)throw Error('no summary');
  return {title,description};
}
function request(url,ip,signal){
  return new Promise((resolve,reject)=>{
    const req=https.get(url,{agent:false,family:4,signal,autoSelectFamily:false,
      lookup:(_host,_options,done)=>done(null,ip,4),
      headers:{Accept:'text/html','Accept-Encoding':'identity','User-Agent':'UsableGuide/1.0 (company homepage preview)'}
    },res=>{
      const finish=value=>{res.destroy();resolve(value)};
      if([301,302,303,307,308].includes(res.statusCode))return finish({location:res.headers.location});
      if(res.statusCode!==200||!/^text\/html\b/i.test(res.headers['content-type']||''))return finish({});
      let html='';
      res.setEncoding('utf8');
      res.on('error',reject);
      res.on('data',chunk=>{
        html+=chunk;
        if(html.length>=131072)finish({html:html.slice(0,131072)});
      });
      res.on('end',()=>resolve({html}));
    });
    req.on('error',reject);
  });
}
async function lookup(value,signal,resolve=dns.resolve4.bind(dns),get=request){
  let url=homepage(value);
  const domain=url.hostname.replace(/^www\./,'');
  for(let hop=0;hop<=2;hop++){
    signal.throwIfAborted();
    const addresses=await resolve(url.hostname+'.');
    if(!addresses.length||!addresses.every(publicIP))throw Error('address');
    const {html,location}=await get(url,addresses[0],signal);
    if(html)return {...extract(html),site:url.origin};
    if(!location)break;
    const target=new URL(location,url);
    if(target.protocol!=='https:'||target.port||target.username||target.password||
       ![domain,'www.'+domain].includes(target.hostname)||target.search||!/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/?)?$/i.test(target.pathname))break;
    url=target;
  }
  throw Error('homepage unavailable');
}
module.exports={homepage,lookup,publicIP,extract};

// Match only the organisation the visitor identifies as their employer.
const {employer,employerName}=require('./company.js');
async function wikidata(params,signal){
  const url=new URL('https://www.wikidata.org/w/api.php');
  url.search=new URLSearchParams({format:'json',...params});
  const r=await fetch(url,{headers:{'User-Agent':'UsableGuide/1.0 (https://www.usable.dev/)'},signal,redirect:'error'});
  if(!r.ok)throw Error('directory');
  return r.json();
}
const known={
  usable:{title:'Usable',site:'https://www.usable.dev',description:'Organisational memory, AI chat and consultancy'},
  flowcore:{title:'Flowcore',site:'https://flowcore.io',description:'Event sourcing and data infrastructure'},
};
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ø/g,'o').replace(/\b(inc|corp|corporation|plc|ltd|llc|group|ag|gmbh|aps|holdings|a\/s|p\/f|s\/pf)\b/gu,'').replace(/[^\p{L}\d]/gu,'');
// A language is a search preference, never proof of someone's location.
function workplaceCountry(lang){
  return lang==='fo'?'FO':lang==='da'?'DK':undefined;
}
function preferCountry(matches,country){
  if(!country)return matches;
  return matches.sort((a,b)=>Number(b.country===country)-Number(a.country===country));
}
function wikiCountry(item,description){
  const ids=item?.claims?.P17?.filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak?.datavalue?.value?.id)||[];
  if(ids.includes('Q4628'))return 'FO';
  if(ids.includes('Q35'))return 'DK';
  if(!ids.length){
    if(/\b(?:Faroese|Faroe Islands)\b/i.test(description))return 'FO';
    if(/\b(?:Danish|Denmark)\b/i.test(description))return 'DK';
  }
}
async function findCompanies(name,signal,search=wikidata,lang='en'){
  const key=name.toLowerCase();
  if(Object.hasOwn(known,key)){
    const local={
      da:{usable:'Fælles viden, AI-chat og rådgivning',flowcore:'Dataplatform til registrering og behandling af hændelser'},
      fo:{usable:'Felags vitan, vitlíkiskjatt og ráðgeving',flowcore:'Dátupallur til at skráseta og viðgera hendingar'}
    };
    return [{...known[key],description:local[lang]?.[key]||known[key].description}];
  }
  const country=workplaceCountry(lang);
  const found=[];
  const limit=country?10:3;
  async function searchNames(language){
    const result=await search({action:'wbsearchentities',type:'item',language,uselang:'en',search:name,limit:'10'},signal);
    for(const item of result.search||[]){
      if(!/^Q\d+$/.test(item.id)||!item.label||!item.description)continue;
      if(![item.label,item.match?.text].some(label=>label&&normal(label)===normal(name)))continue;
      if(!/company|corporation|business|firm|industry|organisation|organization|association|enterprise|manufacturer|agency|operator|provider|body|retailer|group|bank|airline|university|school|authorit(y|ies)|hospital|airport|municipality|government|nonprofit|charity|institution|foundation|chain|studio|publisher|employer|cooperative|service|startup|brand|laboratory|conglomerate|network|department of .*government/i.test(item.description))continue;
      if(/article|publication|family name|disambiguation|video game|film directed|fictional|surname/i.test(item.description))continue;
      found.push({title:clean(item.label,100),description:clean(item.description,240),qid:item.id,site:'https://www.wikidata.org/wiki/'+item.id});
      if(found.length===limit)break;
    }
  }
  await searchNames(country?lang:'en');
  if(country&&!found.length)await searchNames('en');
  if(found.length&&country){
    for(const candidate of found)candidate.country=wikiCountry(null,candidate.description);
    try{
      const {entities}=await search({action:'wbgetentities',ids:found.map(c=>c.qid).join('|'),props:'descriptions|labels|claims',languages:lang},signal);
      for(const candidate of found){
        const item=entities[candidate.qid];
        candidate.country=wikiCountry(item,candidate.description);
        if(item?.descriptions?.[lang]?.value)candidate.description=clean(item.descriptions[lang].value,240);
        if(item?.labels?.[lang]?.value)candidate.title=clean(item.labels[lang].value,100);
      }
    }catch{ /* The original directory listing is still useful for identification. */ }
  }
  return preferCountry(found,country).slice(0,3);
}
// Only now, after confirmation, request the linked official homepage.
async function research(candidate,signal,search=wikidata,read=lookup){
  const {title,description,site,qid}=candidate;
  const listing={title,description,site,...(candidate.directory?{directory:candidate.directory}:{})};
  if(candidate.registry)return listing;
  let origin=site;
  try{
    if(qid){
      const {claims}=await search({action:'wbgetclaims',entity:qid,property:'P856'},signal);
      const official=claims.P856?.find(c=>c.rank!=='deprecated'&&c.mainsnak?.datavalue?.value)?.mainsnak.datavalue.value;
      if(!official)return listing;
      const url=new URL(official);
      if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port)return listing;
      origin=homepage(url.hostname).origin;
    }
    const page=await read(origin,signal);
    if(!page.description)return listing;
    return {title,description:[description,page.description].filter(Boolean).join('. '),site:page.site,directory:qid?site:candidate.directory,excerpt:page.description};
  }catch{return listing}
}
Object.assign(module.exports,{employer,employerName,findCompanies,research});

// Common local names and grammatical forms from the organisations' own sites.
// A Faroese match in the local index needs no third-party name query.
const localSites=[
  ['Atlantic Airways','atlantic.fo','Føroyar',['AtlanticAirways']],
  ['Tórshavnar kommuna','torshavn.fo','Tórshavn',['Tórshavnar kommunu','Torshavn Municipality','Tórshavn Municipality']],
  ['Klaksvíkar kommuna','klaksvik.fo','Klaksvík',['Klaksvíkar kommunu','Klaksvík Municipality']],
  ['TAKS','taks.fo','Føroyar',[]],
  ['Hagstova Føroya','hagstova.fo','Føroyar',['Hagstovu Føroya','Hagstovuni','Statistics Faroe Islands']],
  ['Sjúkrahúsverkið','sjukrahus.fo','Føroyar',['Sjúkrahúsverkinum','Sjúkrahúsverkið í Føroyum']],
  ['Landssjúkrahúsið','sjukrahus.fo','Tórshavn',['Landssjúkrahúsinum']],
  ['Fróðskaparsetur Føroya','setur.fo','Tórshavn',['Fróðskaparsetri Føroya','Fróðskaparsetrinum','Setrinum']],
];
const siteIndex=new Map(localSites.flatMap(([title,host,place,aliases])=>
  [title,...aliases].map(name=>[normal(name),{title,site:'https://www.'+host,description:place,country:'FO'}])));
async function directory(url,signal){
  const response=await fetch(url,{signal,redirect:'error',headers:{Accept:'application/json','User-Agent':'UsableGuide/1.0 (https://www.usable.dev/)'}});
  if(!response.ok)throw Error('directory');
  return response.json();
}
async function institutions(name,signal,lang,get=directory,country=workplaceCountry(lang)){
  const url=new URL('https://api.ror.org/v2/organizations');
  url.searchParams.set('query',name);
  if(country)url.searchParams.set('filter','country.country_code:'+country);
  const {items}=await get(url,signal);
  const matches=[];
  for(const org of items||[]){
    if(org.status!=='active'||!/^https:\/\/ror\.org\/0[a-z0-9]{8}$/.test(org.id))continue;
    const names=org.names?.filter(n=>typeof n.value==='string')||[];
    const hit=names.find(n=>normal(n.value)===normal(name));
    if(!hit)continue;
    const label=names.find(n=>n.lang===lang&&n.types?.includes('label'))||names.find(n=>n.types?.includes('ror_display'))||hit;
    const places=org.locations?.map(l=>l.geonames_details)||[];
    const place=(country&&places.find(p=>p?.country_code===country))||places[0];
    const description=[place?.name,place?.country_name].filter(Boolean).join(', ');
    const record={title:clean(label.value,100),description:clean(description,160),country:place?.country_code};
    const link=org.links?.find(l=>l.type==='website')?.value;
    try{
      const site=homepage(link?.replace(/^http:/i,'https:')).origin;
      matches.push({...record,site,directory:org.id});
    }catch{matches.push({...record,site:org.id,registry:'ROR'})}
  }
  return matches;
}
async function businesses(name,signal,lang,get=directory,country=workplaceCountry(lang)){
  const url=new URL('https://api.gleif.org/api/v1/lei-records');
  url.searchParams.set('filter[entity.legalName]',name);
  url.searchParams.set('page[size]','10');
  if(country)url.searchParams.set('filter[entity.legalAddress.country]',country);
  const {data}=await get(url,signal);
  const matches=[];
  for(const item of data||[]){
    const entity=item.attributes?.entity;
    const title=entity?.legalName?.name;
    if(entity?.status!=='ACTIVE'||typeof title!=='string'||!(/^[A-Z0-9]{20}$/.test(item.id))||normal(title)!==normal(name))continue;
    const address=entity.legalAddress;
    const location=[address?.city,address?.country].filter(Boolean).join(', ');
    matches.push({title:clean(title,100),description:clean(location,140),country:address?.country,registry:'GLEIF',site:'https://search.gleif.org/#/record/'+item.id});
  }
  return matches;
}
// Budget each search stage within the endpoint's five-second deadline.
async function discover(name,signal,lang='en',providers={institutions,businesses,findCompanies}){
  name=employerName(name);
  if(!name||!normal(name))return [];
  if(Object.hasOwn(known,name.toLowerCase()))return findCompanies(name,signal,undefined,lang);
  const local=siteIndex.get(normal(name));
  const country=workplaceCountry(lang);
  if(local&&country===local.country)return [local];
  const academic=/universit|college|hospital|sjúkrahús|sygehus|akademi|skole|skúli|institut|research|setur|centre|center|school|museum|foundation|laborator|academy|højskole|clinic/i.test(name);
  const registry=academic?providers.institutions:providers.businesses;
  async function query(fn,ms){
    signal.throwIfAborted();
    try{return await fn(AbortSignal.any([signal,AbortSignal.timeout(ms)]))}catch{return []}
  }
  const secondary=academic?providers.businesses:providers.institutions;
  const register=(fn,filter)=>query(s=>fn(name,s,lang,undefined,filter),1350);
  const wiki=()=>query(s=>providers.findCompanies(name,s,undefined,lang),1850);
  const matches=local?[local]:[];
  if(country){
    // Filter at the register before its result limit. An overseas namesake
    // from one provider must not prevent a local hit from another.
    const [primary,broader]=await Promise.all([register(registry,country),wiki()]);
    matches.push(...(academic?[...primary,...broader]:[...broader,...primary]));
    const hasLocal=()=>matches.some(c=>c.country===country);
    if(!hasLocal())matches.push(...await register(secondary,country));
    if(!hasLocal()){
      const [worldwide,other]=await Promise.all([register(registry,null),matches.length?[]:register(secondary,null)]);
      matches.push(...worldwide,...other);
    }
  }else{
    const primary=await register(registry,null);
    if(academic&&primary.length)matches.push(...primary);
    else matches.push(...await wiki(),...primary);
    if(!matches.length)matches.push(...await register(secondary,null));
  }
  // Keep distinct records for ambiguous names, even with identical titles.
  const unique=new Map();
  for(const match of preferCountry(matches,country)){
    const id=match.directory||match.site||match;
    if(!unique.has(id))unique.set(id,match);
  }
  return [...unique.values()].slice(0,5);
}
Object.assign(module.exports,{discover,institutions,businesses,workplaceCountry});
