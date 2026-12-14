'use strict';
const el=selector=>document.querySelector(selector);
const app=el('.guide'),view=app.dataset.view;
const guideHome=app.classList.contains('site') ? el('header .main-site').href+'#guide' : null;
const words=JSON.parse(el('#language').textContent);
const input=el('#ask textarea'),output=el('#dialogue'),log=el('#history div');
const topics=['memory','chat','solutions','compare','contact'];
const entries=[];
// A reload starts a new conversation, even with another tab on the same concept.
const channel=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
let active, current, exploration, reading;
const company=companyPicker();
function node(tag,text,cls) {
  const item=document.createElement(tag);
  if(text)item.textContent=text;
  if(cls)item.className=cls;
  return item;
}
function suggestion(label,query){
  const b=node('button',label,'follow');
  b.dataset.ask=query;
  return b;
}
function link(topic){
  if(['flowcore','umsokn','luttaka','analytics'].includes(topic)){
    const action=el('#directory #'+topic+' [data-product-action="'+(topic==='flowcore'?'secondary':'start')+'"]');
    return action.cloneNode(true);
  }
  if(topic==='plugin'){
    const directory=node('a',words.plugins+' ↗');
    directory.href='https://chatgpt.com/plugins';
    return directory;
  }
  return el('#links').content.children[topics.indexOf(topic)].cloneNode(true);
}
function visit(entry){
  reading=entry;
  entry.target.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'});
  entry.target.focus({preventScroll:true});
}
function show(entry,page){
  const site=app.classList.contains('site')&&entry.result.kind==='composed';
  page.complete(entry);
  if(!entries.length)exploration=page;
  entry.target=page.target;
  entry.target.tabIndex=-1;
  if(current){
    const jump=button((site?words.forward:entry.result.title||words.forward)+' ↓',()=>visit(entry),'chapter-jump');
    current.end.append(jump);
  }
  reading=current=entry;
  rememberTurn(entry);
  const r=entry.result;
  app.classList.remove('waiting','failed');
  input.placeholder=words.more;
  input.setAttribute('aria-label',words.more);
  const details=node('details','','deep');
  details.append(node('summary',site&&(r.sources?.length||r.lookedUp||r.companySite)?words.references:words.detail));
  if(entry.question&&(site||entries.length===1))details.append(node('p',entry.question,'visitor'));
  details.append(node('p',r.answer,'answer'));
  const extras=node('div','','extras');
  extras.append(details);
  const references=site?details:extras;
  if(entry.supplement)details.append(...entry.supplement);
  if(r.sources?.length){
    const sources=node('details','','verified');
    sources.append(node('summary','✓ '+words.source+' ('+r.sources.length+')'+(site?'':' +')));
    for(const source of r.sources){
      const a=node('a',source.title+' ↗');
      a.href='https://usable.dev/dashboard/workspaces/b0881475-b514-405d-912e-1aa4428a5eb9/fragments/'+source.id;
      a.rel='noopener noreferrer';
      a.target='_blank';
      sources.append(a);
    }
    references.append(sources);
  }else if(r.lookedUp)references.append(node('small','✓ '+words.source,'verified'));
  if(companySource(r.companySite)){
    const info=node('details','','company-info');
    info.append(node('summary',words.company.source+' · '+(r.companyName||r.companySite.slice(8))));
    if(Number.isFinite(r.companyCheckedAt)){
      const date=new Date(r.companyCheckedAt).toLocaleString(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short'});
      info.append(node('small',(r.homepageRead?words.company.excerpt:words.company.checked)+' · '+date));
    }
    if(r.companySummary)info.append(node('p',r.companySummary));
    for(const site of [r.companyDirectory,r.companySite].filter(companySource)){
      const a=node('a',site.slice(8)+' ↗','company-source');
      a.href=site;a.rel='noopener noreferrer';a.target='_blank';
      info.append(a);
    }
    references.append(info);
  }
  if(r.kind==='composed')showOffer(entry,page);
  const end=node('section','','next-question');
  if(r.next)end.append(node('small',words.related),suggestion(r.next+' ↗',r.next));
  company.marker(extras);
  end.append(extras);
  entry.end=end;
  output.append(end);
  refreshButtons();
  page.reveal(end);
  el('#reset').hidden=false;
  el('[data-open=history]').hidden=false;
  el('#announce').textContent=r.title||r.answer;
}
function replayExploration(turns=entries.slice()){
  entries.length=0;
  log.replaceChildren();
  reading=current=null;
  for(const entry of turns){
    const parent=entries[entry.parent]||current;
    current?.end.classList.add('past');
    const page=parent?exploration.extend(entry.question,parent,true,entry.states):beginPage(entry.question);
    show(entry,page);
  }
}
// Context survives an expired session or a restored page. Only summarise generated material.
function selectedConnection(parent){
  const i=parent?.result.pieces?.findIndex(piece=>piece.type==='connect');
  if(i===undefined||i<0)return parent?{service:parent.result.topic}:undefined;
  const part=parent.result.pieces[i];
  return {service:part.topic,client:parent.states?.[i]?.key||part.rows[0][0]};
}
function explorationContext(parent){
  if(!entries.length)return;
  const first=entries[0].result,last=parent.result;
  const outline=entries.slice(-5).map(({result})=>result.title).join(' → ');
  const examples=(last.pieces||[]).map(part=>[part.title,...part.rows.flat()].join(' · ')).join(' / ');
  return [first.title,first.lead,outline,'Selected chapter: '+last.title,last.lead,last.next,examples].filter(Boolean).join('\n').slice(0,2200);
}
// Pick the chapter in view for typed questions. Explicit suggestions use their own origin.
function visibleChapter(){
  const line=innerHeight*.42;
  return entries.findLast(entry=>entry.target.getBoundingClientRect().top<=line)||reading;
}
function resize(){
  input.style.height='auto';
  input.style.height=Math.min(input.scrollHeight,140)+'px';
}
async function ask(question,product,parent=reading,reception){
  if(active||!question.trim())return;
  active=new AbortController();
  input.value='';
  if(matchMedia('(pointer:coarse)').matches)input.blur();
  resize();
  output.querySelector('.retry-chapter')?.remove();
  current?.end.classList.add('past');
  const page=current?exploration.extend(question,parent):beginPage(question);
  const greeting=receiveVisitor(!!company.selected(),reception);
  app.classList.add('waiting');
  el('[data-open=history]').disabled=true;
  el('#ask button[type=submit]').setAttribute('aria-label',words.stop);
  try{
    const response=await fetch('/guide/ask',{method:'POST',signal:active.signal,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({question,view,channel,companyId:company.selected(),lang:document.documentElement.lang,fresh:!entries.length||!!current?.restored,
        context:explorationContext(parent),connection:selectedConnection(parent),product,experience:selectedExperience()})});
    if(response.status===410){
      company.clear();
      throw Error('company-expired');
    }
    if(!response.ok)throw Error();
    const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer='',result;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      const lines=(buffer+value).split('\n');
      buffer=lines.pop();
      for(const line of lines){
        const data=JSON.parse(line);
        if(data.status)page.update(data);
        if(data.page?.title)greeting?.open();
        if(data.result)result=data.result;
      }
    }
    if(!result)throw Error();
    const entry={question,result,parent:entries.indexOf(parent)};
    show(entry,page);
    greeting?.open();
  }catch(error){
    greeting?.close();
    if(page.discard){
      page.discard();
      current.end.classList.remove('past');
    }else closePage();
    if(active.signal.aborted){
      el('#announce').textContent='';
      if(!current&&guideHome)return location.replace(guideHome);
      if(!current){output.hidden=true;app.classList.remove('engaged');input.placeholder=words.ask;el('#announce').textContent=''}
      input.value=question;
      resize();
    }else{
      if(!current){
        app.classList.add('failed');
        if(view==='briefing'){
          app.classList.remove('engaged');
          input.placeholder=words.ask;
          input.value=question;
          resize();
        }
      }
      const message=error.message==='company-expired'?words.company.expired:words.error;
      el('#announce').textContent=message;
      const retry=node('div','','retry-chapter');
      retry.append(node('p',message),button(words.retry+' ↻',()=>ask(question,product,parent),'follow'));
      output.append(retry);
      retry.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'});
      el('#reset').hidden=!current&&view==='briefing';
    }
  }finally{
    active=null;
    if(el('.rerun')&&current)el('.rerun').hidden=still();
    el('[data-open=history]').disabled=false;
    app.classList.remove('waiting');
    el('#ask button[type=submit]').setAttribute('aria-label',words.send);
  }
}
function selectedExperience(){
  return el('[data-experience][aria-pressed=true]')?.dataset.experience;
}
function setExperience(level){
  for(const item of document.querySelectorAll('[data-experience]')){
    item.setAttribute('aria-pressed',String(item.dataset.experience===level));
  }
}
for(const option of document.querySelectorAll('[data-experience]')){
  option.onclick=()=>setExperience(option.dataset.experience===selectedExperience()?undefined:option.dataset.experience);
}
input.addEventListener('input',()=>{
  resize();
  if(view==='briefing'&&app.classList.contains('failed')){
    output.replaceChildren();
    output.hidden=true;
    app.classList.remove('failed');
  }
});
el('#ask').onsubmit=e=>{e.preventDefault();company.submit()};
el('#ask button[type=submit]').onclick=e=>{if(active&&!company.answering()){e.preventDefault();active.abort()}};
input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();company.submit()}
};
app.addEventListener('click',e=>{
  const askButton=e.target.closest('[data-ask]');
  if(!askButton)return;
  const section=askButton.closest('.continuation,.next-question');
  const parent=section?entries.find(entry=>entry.target===section||entry.end===section):entries[0];
  ask(askButton.dataset.ask,askButton.dataset.productKey,parent||current);
});
el('#reset').onclick=()=>guideHome?location.replace(guideHome):location.assign(location.pathname);
for(const a of document.querySelectorAll('#directory a[href^="/"]')){
  if(!a.pathname.startsWith('/assets/'))a.href='https://www.usable.dev'+a.pathname+a.search+a.hash;
}

// Save only the public page snapshot on an explicit click. Exclude the prompt,
// visitor proof, conversation and local worksheet edits. A reload never sends a turn.
const savedKey='usable-page-v1-'+view+'-'+document.documentElement.lang;
function rememberTurn(entry){
  entries.push(entry);
  const choice=node('button',entry.question||entry.result.title);
  choice.onclick=()=>{el('#history').close();visit(entry)};
  log.prepend(choice);
}
function forgetPage(){
  localStorage.removeItem(savedKey);
  savedEntry=null;
  restoreBar?.remove();
  if(guideHome)window.history.replaceState(null,'',location.pathname);
}
function refreshButtons(){
  const extras=current?.end.querySelector('.extras');
  if(!extras)return;
  const tools=guideHome?el('.pitch .brief-tools'):null;
  tools?.querySelector('.save-page')?.remove();
  extras.querySelector('.forget-page')?.remove();
  extras.querySelector('.save-page')?.remove();
  if(!entries.every(turn=>turn.result.kind==='composed'))return;
  if(tools)tools.prepend(rememberButton(current));
  extras.append(rememberButton(current));
  if(savedEntry&&(guideHome||savedEntry!==current))extras.append(button(words.forget,()=>{
    try{forgetPage();refreshButtons()}catch{el('#announce').textContent=words.unavailable}
  },'forget-page'));
}
function savePage(entry){
  const results=entries.map(turn=>turn.result);
  localStorage.setItem(savedKey,JSON.stringify({results,parents:entries.map(turn=>turn.parent),experience:selectedExperience(),until:Date.now()+7*86400000}));
  savedEntry=entry;
  if(guideHome){
    window.history.replaceState(null,'','#saved');
    el('#announce').textContent=words.stored;
  }
}
function rememberButton(entry){
  const save=button('',()=>{
    try{
      if(entry===savedEntry)forgetPage();
      else savePage(entry);
      refreshButtons();
    }catch{save.textContent=words.unavailable}
  },'save-page');
  save.textContent=entry===savedEntry?'✓ '+(guideHome?words.stored:words.forget):savedEntry?words.updateSaved:words.remember;
  if(guideHome){
    save.disabled=entry===savedEntry;
    save.title=words.storageNote;
  }
  save.setAttribute('aria-pressed',String(entry===savedEntry));
  return save;
}
let savedEntry,restoreBar,restoreSaved;
try {
  const stored=JSON.parse(localStorage.getItem(savedKey));
  const results=stored?.results??[stored?.result];
  if(stored?.until>Date.now()&&Array.isArray(results)&&results.length&&results.every(r=>r?.kind==='composed'&&Array.isArray(r.pieces))){
    const saved=results.map((result,i)=>({result,parent:stored.parents?.[i],question:'',restored:true}));
    savedEntry=saved.at(-1);

    restoreSaved=()=>{
      try{
        setExperience(stored.experience);
        replayExploration(saved);
      }catch{
        try{localStorage.removeItem(savedKey)}catch{}
        location.replace(guideHome||location.pathname);
      }
    };
    if(!guideHome){
      restoreBar=node('div','','restore-bar');
      restoreBar.append(button(words.restore+' ↗',restoreSaved),rememberButton(savedEntry));
      el('.intro').append(restoreBar);
    }
  }else if(stored)localStorage.removeItem(savedKey);
}catch{ /* Private browsing can disable local storage. */ }

// A direct link can reopen an explicit save or consume a fresh homepage handoff.
// Nothing else should mount a second welcome screen or send a question.
function startGuide(){
  if(location.hash==='#saved'&&restoreSaved)return restoreSaved();
  if(/^#[a-f0-9]{32}$/.test(location.hash)){
    const token=location.hash.slice(1);
    window.history.replaceState(null,'',location.pathname);
    let intro;
    try{
      intro=JSON.parse(sessionStorage.getItem('usable-intro'));
      if(intro?.token===token)sessionStorage.removeItem('usable-intro');
    }catch{ /* Return to the website when the handoff is unavailable. */ }
    if(intro?.token===token&&intro.until>Date.now()&&intro.lang===document.documentElement.lang&&
       typeof intro.text==='string'&&intro.text.trim()&&intro.text.length<=900){
      if(intro.paused&&!still())el('.motion').click();
      setExperience(intro.experience);
      input.value=intro.text;
      el('#ask').requestSubmit();
      return;
    }
  }
  location.replace(guideHome);
}
if(guideHome){
  el('header .logo').closest('a').href=guideHome;
  for(const link of app.querySelectorAll('.locales a')){
    const locale=link.lang==='en'?'':link.lang+'/';
    const root=document.documentElement.lang==='en'?'.':'..';
    link.href=new URL(root+'/'+locale+'#guide',guideHome);
  }
  startGuide();
}
