function renderConnection(panel,part,state){
  const {labels,servers,guideId,instructions,rest,snippets}=words.connect;
  const service=Object.hasOwn(servers,part.topic)?part.topic:'memory';
  const {clients,name,clientId,check}=servers[service];
  const read=part.rows[0]?.[0]==='read'&&servers[service].read;
  const options=read?{read:read.label}:Object.fromEntries(Object.entries(clients).map(([key,[label]])=>[key,label]));
  if(service==='memory')Object.assign(options,rest);
  const keys=part.rows.map(row=>row[0]).filter(key=>Object.hasOwn(options,key));
  if(!keys.length)return;
  state.op??=part.operation==='fragments'?1:0;
  const tabs=node('div','','connection-tabs');
  const operations=node('div','','connection-tabs operations');
  const box=node('div','','snippet');
  const top=node('div','','snippet-head');
  const mode=node('span');
  const code=node('code');
  const pre=node('pre');
  const note=node('p','','connection-note');
  const help=node('a');
  const docs='https://usable.dev/dashboard/workspaces/b0881475-b514-405d-912e-1aa4428a5eb9/fragments/';
  const section=node('div','','connection-info');
  const copy=button(labels.copy,async()=>{
    const value=code.textContent;
    function select(){
      const range=document.createRange();
      range.selectNodeContents(code);
      const selection=getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    try{
      if(navigator.clipboard)await navigator.clipboard.writeText(value);
      else{
        select();
        if(!document.execCommand('copy'))throw Error();
        getSelection().removeAllRanges();
      }
      if(value===code.textContent)copy.textContent=words.copied+' ✓';
    }catch{select();copy.textContent=labels.manual}
  });
  copy.setAttribute('aria-live','polite');
  const heading=node('h2',read?read.title:part.title||instructions.heading+' '+name);
  panel.append(heading);
  if(part.body)panel.append(node('p',part.body,'intro-copy'));
  pre.append(code);
  top.append(mode,copy);
  box.append(top,pre);
  help.target='_blank';
  help.rel='noreferrer noopener';
  const test=node('p','','connection-test');
  section.append(note,test,help);
  panel.append(tabs,operations,box,section);
  const languages=keys.map(key=>button(options[key],()=>choose(key)));
  const actions=[labels.workspaces,labels.fragments].map((label,i)=>button(label,()=>{state.op=i;choose(state.key)}));
  operations.append(...actions);
  tabs.append(...languages);
  tabs.hidden=keys.length===1;
  function choose(key){
    state.key=key;
    const api=Object.hasOwn(rest,key);
    const op=state.op||0;
    operations.hidden=!api;
    actions.forEach((item,i)=>item.setAttribute('aria-pressed',String(op===i)));
    languages.forEach((item,i)=>item.setAttribute('aria-pressed',String(keys[i]===key)));
    if(read){
      mode.textContent=name+'  /  '+read.label;
      code.textContent=read.code;
      note.textContent=read.note+' '+labels.private;
      test.hidden=true;
      help.textContent=labels.docs+' ↗';
      help.href=docs+read.guide;
      return;
    }
    mode.textContent=api?options[key]:name+'  /  '+options[key]+'  /  '+clients[key][1];
    code.textContent=api?snippets[key][op]:clients[key][2];
    copy.textContent=labels.copy;
    note.textContent=api?[op?labels.second:labels.first,labels.private,labels[key]].filter(Boolean).join(' '):instructions[key]||labels[key];
    if(key==='desktop'||key==='mcp')note.textContent+=' OAuth client ID · '+clientId;
    test.hidden=api;
    if(!api)test.replaceChildren(node('b',instructions.check+' · '),document.createTextNode(instructions[service]+' '),node('code',check));
    help.textContent=(api?labels.docs:labels.guide)+' ↗';
    help.href=docs+(api?'051cebce-9768-47bb-8b1c-bf0eeee4cb18':guideId);
  }
  choose(keys.includes(state.key)?state.key:keys[0]);
}
