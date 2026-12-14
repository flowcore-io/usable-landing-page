// Local, interactive examples. Only the conversation crosses the preview boundary.
function setting(kind){
  const img=node('img','','setting');

  img.src=kind==='garden'||kind==='city'?'/concepts/'+kind+'.svg':'/concepts/settings.svg#'+kind;
  img.alt='';
  return img;
}
function exampleDownload(title,lines){
  const a=node('a');
  a.download='Usable-'+document.documentElement.lang+'.txt';
  a.href=URL.createObjectURL(new Blob([[title,...lines].join('\n\n')],{type:'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function ledger(entry){
  const r=entry.result;
  const section=node('section','','ledger');
  const format=new Intl.NumberFormat(document.documentElement.lang);
  const amount=n=>format.format(n);
  const signed=n=>(n>0?'+':'')+amount(n);
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const budget=sum(r.planned),actual=sum(r.actual);
  const stats=node('div','','figures');
  const state=entry.review??={index:0,done:[]};
  for(const [label,value] of [[words.planned,amount(budget)],[words.actual,amount(actual)],[words.delta,signed(actual-budget)]]){
    const stat=node('div','','piece');
    stat.append(node('small',label),node('strong',value));
    stats.append(stat);
  }
  const pane=node('div','','register');
  const board=node('div','','ledger-main');
  const title=node('div','','ledger-title');
  const progress=node('span');
  title.append(node('h2',r.chapter||words.yourReview),progress);
  board.append(title,node('p',words.chooseExpense),stats);
  const inspector=node('aside','','evidence piece');
  const max=Math.max(...r.actual,...r.planned);
  const rows=r.labels.map((label,i)=>{
    const row=button('',()=>{select(i);reactToWork('look')},'account piece');
    const bars=node('span','','bars');
    for(const value of [r.planned[i],r.actual[i]]){
      const bar=node('i');
      bar.style.width=value/max*100+'%';
      bars.append(bar);
    }
    row.append(node('b',label),bars,node('span',signed(r.actual[i]-r.planned[i])),node('span','›'));
    board.append(row);
    return row;
  });
  function select(i){
    state.index=i;
    progress.textContent=state.done.filter(Boolean).length+' / '+rows.length+' '+words.reviewed.toLowerCase();
    rows.forEach((row,n)=>{
      row.setAttribute('aria-pressed',String(n===i));
      row.lastChild.textContent=state.done[n]?'✓':'›';
    });
    const detail=node('div','','account-detail');
    const heading=node('div','','ledger-title');
    heading.append(node('h3',r.labels[i]),node('b',signed(r.actual[i]-r.planned[i])));
    detail.append(heading,node('p',words.planned+' '+amount(r.planned[i])+'  ·  '+words.actual+' '+amount(r.actual[i]),'values'),
      node('small',words.explanation),node('p',r.items[i]));
    if(r.examples)detail.append(node('small',words.evidence),node('p',r.examples[i]));
    const check=button(state.done[i]?'✓ '+words.reopen:words.mark+' ✓',()=>{
      state.done[i]=!state.done[i];reactToWork('nod');
      select(i);
      inspector.querySelector('button').focus({preventScroll:true});
    },'review');
    check.setAttribute('aria-pressed',String(!!state.done[i]));
    inspector.replaceChildren(detail,check);
  }
  select(state.index);
  pane.append(board,inspector);
  const foot=node('div','','demo-foot');
  foot.append(node('small',words.local),link(r.topic));
  section.append(pane,foot);
  return section;
}
function playground(entry){
  const r=entry.result;
  const state=entry.play??={inside:false,saved:[]};
  const section=node('section','','playground');
  const bar=node('div','','weather');
  const switcher=node('div','','weather-toggle');
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label',words.setting);
  const choices=[words.outside,words.inside].map((label,i)=>{
    const b=button((i?'☂  ':'☀  ')+label,()=>{state.inside=!!i;render();reactToWork('hop')});
    switcher.append(b);
    return b;
  });
  bar.append(node('h2',r.chapter||words.ideas),switcher);
  const activities=node('div','','activities');
  const tray=node('div','','satchel');
  function render(){
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===state.inside)));
    section.classList.toggle('indoors',state.inside);
    activities.replaceChildren();
    r.labels.forEach((label,i)=>{
      const slot=2*i+Number(state.inside);
      const card=node('article','','activity piece');
      const item=node('img');
      item.src='/concepts/playthings.svg#'+['sun','flower','kite','sun'][i];
      item.alt='';
      const save=button('',()=>{
        state.saved[slot]=!state.saved[slot];reactToWork('greet');
        updateButton();
        updateTray();
      },'save-idea');
      function updateButton(){
        save.textContent=state.saved[slot]?'✓ '+words.saved:'+ '+words.keep;
        save.setAttribute('aria-pressed',String(!!state.saved[slot]));
      }
      updateButton();
      card.append(item,node('h3',label),node('p',state.inside?r.examples[i]:r.items[i]));
      if(r.materials)card.append(node('small',words.materials),node('p',r.materials[i],'supplies'));
      card.append(save);
      activities.append(card);
    });
    updateTray();
  }
  function updateTray(){
    const chosen=state.saved.flatMap((saved,slot)=>{
      if(!saved)return [];
      const i=Math.floor(slot/2);
      return [r.labels[i]+' · '+(slot%2?words.inside:words.outside)+'\n'+(slot%2?r.examples[i]:r.items[i])+'\n'+(r.materials?.[i]||'')];
    });
    tray.replaceChildren(node('b',words.selected+' · '+chosen.length));
    const download=button(words.exportNotes+' ↓',()=>exampleDownload(r.title,[words.staffExample,...chosen,words.supervise]));
    download.disabled=!chosen.length;
    tray.append(download);
  }
  render();
  section.append(bar,activities,tray);
  if(r.memory){
    const note=node('div','','staff-note piece');
    note.append(symbol('idea'),node('b',words.staff),node('p',r.memory));
    section.append(note);
  }
  const foot=node('div','','demo-foot');
  foot.append(node('small',words.supervise),link(r.topic));
  section.append(foot);
  return section;
}

function reactToWork(action,face){
  if(still())return;
  const target=face||el('.traveller:not([hidden]) .friend')||mascot.querySelector('.friend');
  const poses={
    nod:['none','translateY(5%) rotate(4deg)','none'],
    hop:['none','translateY(-12%) rotate(-6deg)','translateY(1%)','none'],
    look:['none','translateX(-8%) rotate(-6deg)','translateX(3%) rotate(3deg)','none'],
    greet:['none','rotate(7deg)','rotate(-5deg)','none']
  };
  target.animate(poses[action].map(transform=>({transform})),{duration:820,easing:'ease-in-out',composite:'add'});
}
function depthControl(entry){
  const panel=node('div','','depth');
  const description=node('p');
  const group=node('div');
  const keys=['plain','detailed'];
  const buttons=keys.map(key=>button(words[key],()=>{select(key);reactToWork('nod')}));
  function select(key){
    entry.level=key;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(keys[i]===key)));
    description.textContent=key==='plain'?entry.result.simple:entry.result.expert;
  }
  group.append(...buttons);
  description.setAttribute('aria-live','polite');
  panel.append(group,description);
  select(entry.level||entry.result.level||'plain');
  return panel;
}
function workshopFrame(r,cls){
  const section=node('section','','exercise '+cls);
  const body=node('div','','exercise-body');
  const foot=node('div','','demo-foot');
  foot.append(node('small',words.local),link(r.topic));
  section.append(node('h2',r.chapter||words.tryIt),body,foot);
  return {section,body};
}
function taskBoard(entry){
  const r=entry.result;
  const {section,body}=workshopFrame(r,'task-board');
  const names=[words.todo,words.working,words.done];
  const positions=entry.positions??=r.items.map(()=>0);
  function draw(){
    const columns=names.map((name,n)=>{
      const col=node('div','','lane');
      col.append(node('h3',name+' · '+positions.filter(v=>v===n).length));
      return col;
    });
    r.labels.forEach((label,i)=>{
      const card=node('article','','ticket piece');
      const select=node('select');
      select.setAttribute('aria-label',words.move+' · '+label);
      names.forEach((name,j)=>select.append(new Option(name,j)));
      select.value=positions[i];
      select.onchange=()=>{
        positions[i]=Number(select.value);
        draw();
        body.querySelector('[data-ticket="'+i+'"]').focus({preventScroll:true});
        reactToWork(positions[i]===2?'hop':'look');
      };
      select.dataset.ticket=i;
      const criteria=node('details');
      criteria.append(node('summary',words.detail+' +'),node('p',r.examples[i]));
      card.append(node('b',label),node('p',r.items[i]),criteria,select);
      columns[positions[i]].append(card);
    });
    body.replaceChildren(...columns);
  }
  draw();
  return section;
}
function practiceCards(entry){
  const r=entry.result;
  const {section,body}=workshopFrame(r,'practice');
  const track=node('div','','lesson-track');
  const card=node('div','','prompt-card piece');
  const steps=r.labels.map((label,i)=>button('0'+(i+1)+'   '+label,()=>choose(i),'piece'));
  track.append(...steps);
  body.append(track,card);
  function choose(i){
    entry.stage=i;
    steps.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
    const flip=button(words.reveal,()=>{
      answer.hidden=!answer.hidden;
      flip.textContent=answer.hidden?words.reveal:words.hide;
      flip.setAttribute('aria-expanded',String(!answer.hidden));
      reactToWork('hop');
    },'primary');
    flip.setAttribute('aria-expanded','false');
    const answer=node('p',r.examples[i],'sample-answer');
    answer.hidden=true;
    const next=button(words.anotherQuestion+' →',()=>{choose((i+1)%steps.length);card.querySelector('button').focus()});
    card.replaceChildren(node('small',String(i+1)+' / '+steps.length),node('h3',r.items[i]),answer,flip,next);
  }
  choose(entry.stage||0);
  return section;
}
function milestones(entry){
  const r=entry.result;
  const {section,body}=workshopFrame(r,'timeline');
  const notes=entry.notes??=[...r.examples];
  r.labels.forEach((label,i)=>{
    const item=node('div','','milestone piece');
    const task=node('label');
    const field=node('textarea');
    field.value=notes[i];
    field.maxLength=600;
    field.oninput=()=>{notes[i]=field.value};
    task.append(node('small',words.handover),field);
    item.append(node('strong',label),node('h3',r.items[i]),task);
    body.append(item);
  });
  body.append(button(words.exportNotes+' ↓',()=>exampleDownload(r.title,r.labels.map((label,i)=>[label,r.items[i],notes[i]].join('\n'))),'primary'));
  return section;
}
function decisionReview(entry){
  const r=entry.result;
  const {section,body}=workshopFrame(r,'choices');
  const tabs=node('div','','options');
  const comparison=node('div','','tradeoffs');
  const buttons=r.labels.map((label,i)=>button(label,()=>{choose(i);reactToWork('look')},'piece'));
  tabs.append(...buttons);
  body.append(tabs,comparison);
  function choose(i){
    entry.stage=i;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
    const positive=node('article','','piece'),negative=node('article','','piece');
    positive.append(symbol('check'),node('small',words.upside),node('h3',r.items[i]));
    negative.append(symbol('search'),node('small',words.downside),node('h3',r.examples[i]));
    comparison.replaceChildren(positive,negative);
  }
  choose(entry.stage||0);
  return section;
}
