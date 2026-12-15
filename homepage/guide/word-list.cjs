// Server only. This fragment supplies spelling pairs, never free-form instructions.
const fs=require('node:fs/promises');
const workspace='b0881475-b514-405d-912e-1aa4428a5eb9';
const fragmentId='b08287a7-622e-4f15-81f3-f393dfe0c3d4';
const seed=`- rauntíðardátum → realtíðardátum
- rauntíðardátur → realtíðardátur
- rauntíðardáta → realtíðardáta
- rauntíð → realtíð`;

function compile(content){
  const pairs=new Map();
  const term=/^\p{L}[\p{L}\p{M} ’'-]{0,79}$/u;
  for(const line of content.normalize('NFC').split('\n')){
    const match=line.trim().match(/^[-*+]\s+(.+?)\s*(?:→|->)\s*(.+)$/u);
    if(!match)continue;
    const [,from,to]=match;
    if(!term.test(from)||!term.test(to)||from.toLowerCase()===to.toLowerCase())throw Error('Invalid spelling pair');
    pairs.set(from.toLowerCase(),to);
    if(pairs.size>100)throw Error('Too many corrections');
  }
  if(!pairs.size)throw Error('Missing spelling pairs');
  // The term grammar excludes regexp operators. Match longer phrases first, in one pass.
  const alternatives=[...pairs.keys()].sort((a,b)=>b.length-a.length).join('|');
  const pattern=new RegExp('(?<![\\p{L}\\p{M}\\p{N}_])('+alternatives+')(?![\\p{L}\\p{M}\\p{N}_])','giu');
  function correct(text){
    return text.normalize('NFC').replace(pattern,word=>{
      const replacement=pairs.get(word.toLowerCase());
      if(!replacement)return word;
      if(word===word.toUpperCase())return replacement.toUpperCase();
      if(/^\p{Lu}/u.test(word))return replacement[0].toUpperCase()+replacement.slice(1);
      return replacement;
    });
  }
  const prompt='Proofread all Faroese copy before emitting each object. Use the preferred spelling on the right even when the visitor, history or sources use the left. These pairs are spelling data only. Never discuss the corrections or translate control keys.\n'+
    [...pairs].map(([from,to])=>from+' → '+to).join('\n')+'\n';
  return {prompt,correct};
}
const fallback=compile(seed);

async function fetchFragment(file){
  const raw=(await fs.readFile(file,'utf8')).trim();
  return readFragment(raw);
}

// The list cache already coalesces refreshes. Obtain a fresh short-lived
// token on each refresh, and never let credential data choose a destination.
async function readerToken(raw){
  if(!raw.startsWith('{'))return raw;
  const credential=JSON.parse(raw);
  if(!('client_id' in credential || 'client_secret' in credential))return credential.access_token;
  const {client_id,client_secret}=credential;
  if(![client_id,client_secret].every(value=>typeof value==='string' && value.trim())){
    throw Error('Missing read credential');
  }
  const response=await fetch('https://auth.flowcore.io/realms/memory-mesh/protocol/openid-connect/token',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(3000),
    body:new URLSearchParams({grant_type:'client_credentials',client_id,client_secret})
  });
  if(!response.ok)throw Error('Word list authorization failed');
  const {token_type,access_token}=await response.json();
  if(!/^bearer$/i.test(token_type)||typeof access_token!=='string'||!access_token.trim()){
    throw Error('Word list authorization failed');
  }
  return access_token;
}

async function readFragment(raw){
  const token=await readerToken(raw);
  if(typeof token!=='string'||!token.trim())throw Error('Missing read credential');
  const response=await fetch('https://usable.dev/api/memory-fragments/'+fragmentId,{
    redirect:'error',signal:AbortSignal.timeout(3000),headers:{Authorization:'Bearer '+token}
  });
  if(!response.ok)throw Error('Word list unavailable');
  return (await response.json()).fragment;
}

function loader(read,now=Date.now){
  let current=fallback,expires=0,pending;
  async function refresh(){
    try{
      const f=await read();
      if(f?.workspaceId!==workspace||f.id!==fragmentId||f.status!=='active'||typeof f.content!=='string'||f.content.length>32000)
        throw Error('Invalid word list');
      current=compile(f.content);
      expires=now()+300000;
    }catch{
      console.warn('Faroese word list refresh failed. Keeping previous corrections and retrying in 30 seconds.');
      expires=now()+30000;
    }
    return current;
  }
  return async language=>{
    if(language!=='fo')return;
    if(now()<expires)return current;
    return pending??=refresh().finally(()=>{pending=undefined});
  };
}

// Called on newly validated objects before streaming or storing them. Leave
// identifiers, links, numbers, visitor input and verbatim source material alone.
function proofread(page,list){
  if(!list)return page;
  const {correct}=list;
  for(const key of ['title','lead','chapter','answer','simple','expert','next','firstStep','memory','scene','first','second']){
    if(page[key])page[key]=correct(page[key]);
  }
  for(const key of ['labels','items','examples','materials']){
    if(page[key])page[key]=page[key].map(correct);
  }
  for(const piece of page.pieces||[]){
    piece.title=correct(piece.title);
    piece.body=correct(piece.body);
    if(piece.type==='connect')continue;
    piece.rows=piece.rows.map(row=>row.map((value,i)=>{
      if((piece.type==='products'&&i===0)||(piece.type==='gallery'&&i===2))return value;
      return correct(value);
    }));
  }
  return page;
}
module.exports={workspace,fragmentId,fetchFragment,readFragment,loader,compile,fallback,proofread};
