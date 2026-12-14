// Model-selected components render as HTML, with a separate state object per component.
function illustration(name){
  return setting(name);
}
function renderComponent(part,state,topic){
  const {type,rows,title,body}=part;
  const panel=node('section','','module');
  panel.dataset.type=type;
  panel.dataset.tone=part.tone;
  panel.dataset.motion=part.motion;
  panel.style.setProperty('--span',part.width);
  // Upgrade previously saved Claude client selection panels as well.
  if(type==='tabs'&&rows.some(([label])=>/^Claude Code$/i.test(label))&&rows.some(([label])=>/^Claude Desktop$/i.test(label))&&rows.length===2&&/MCP/i.test(rows.flat().join(' '))){
    panel.dataset.type='connect';
    renderConnection(panel,{title,body,topic,rows:[['claude'],['desktop']]},state);
    return panel;
  }
  if(type==='connect'){
    renderConnection(panel,part,state);
    return panel;
  }
  const tools={ledger,play:playground,board:taskBoard,decision:decisionReview,practice:practiceCards,timeline:milestones};
  if(Object.hasOwn(tools,type)){
    const col=n=>rows.map(row=>row[n]);
    state.result={topic,kind:type,chapter:title,labels:col(0),items:col(1),examples:col(2),materials:col(3),
      planned:col(3).map(Number),actual:col(4).map(Number)};
    const area=tools[type](state);
    if(body)panel.append(node('p',body,'intro-copy'));
    area.querySelector('.demo-foot')?.remove();
    panel.append(area);
    return panel;
  }
  if(view==='briefing'&&type==='products'){
    briefProducts(panel,part,state);
    return panel;
  }
  if((view==='briefing'||app.classList.contains('site'))&&type==='ask'){
    const more=node('details','','brief-questions');
    more.append(node('summary',title||words.related));
    if(body)more.append(node('p',body,'intro-copy'));
    for(const [label,question] of rows)more.append(suggestion(label+' ↗',question));
    panel.append(more);
    return panel;
  }
  if(title||type==='products')panel.append(node('h2',title||words.offerings));
  if((view==='briefing'||app.classList.contains('site'))&&type==='note'&&body?.length>180&&!rows.length&&Intl.Segmenter){
    // Preserve the full note and never cut a sentence to fit the layout.
    const sentences=new Intl.Segmenter(document.documentElement.lang,{granularity:'sentence'});
    const [lead,...rest]=sentences.segment(body);
    panel.append(node('p',lead.segment,'intro-copy'));
    if(rest.length){
      const more=node('details','','brief-note');
      more.append(node('summary',words.detail),node('p',rest.map(item=>item.segment).join(''),'intro-copy'));
      panel.append(more);
    }
    return panel;
  }
  if(body)panel.append(node('p',body,'intro-copy'));
  const content=node('div','','module-content');
  panel.append(content);
  function lines(parent=content){
    for(const row of rows){
      const entry=node('div','','piece');
      row.forEach((cell,i)=>entry.append(node(i?'p':'b',cell)));
      parent.append(entry);
    }
  }
  switch(type){
    case 'heading': case 'note': lines();break;
    case 'quote':
      for(const row of rows){
        if(row.length>1)content.append(node('b',row[0]));
        content.append(node('blockquote',row.slice(row.length>1?1:0).join(' ')));
      }
      break;
    case 'list':case 'steps':case 'split':case 'compare':case 'flow':case 'chat':lines();break;
    case 'glossary':{
      const list=node('dl');
      for(const [term,description] of [...rows].sort((a,b)=>a[0].localeCompare(b[0],document.documentElement.lang))){
        list.append(node('dt',term),node('dd',description));
      }
      content.append(list);break;
    }
    case 'stat':content.append(node('strong',rows[0][0]),node('p',rows[0][1]));break;
    case 'team':content.append(people(),link('contact'));break;
    case 'product':
      if(part.topic==='plugin')content.append(marketplace());
      content.append(link(part.topic));
      break;
    case 'products':{
      for(const [key,benefit,question] of rows){
        if(!Object.hasOwn(productNames,key))continue;
        const item=node('article','','piece');
        const name=node('h3');
        productLabel(name,key);
        if(app.classList.contains('site')){
          const mark=node('div','','offering-mark');
          const icon=name.querySelector('img');
          if(icon)mark.append(icon);
          mark.append(node('small',String(content.childElementCount+1).padStart(2,'0')));
          item.append(mark);
        }
        item.append(name,node('p',benefit),productQuestion(key,question));
        content.append(item);
      }
      break;
    }
    case 'gallery':
      for(const [name,summary,image] of rows){
        const figure=node('figure','','piece');
        figure.append(illustration(image),node('b',name),node('figcaption',summary));
        content.append(figure);
      }
      break;
    case 'faq':
      for(const [q,a] of rows){
        const item=node('details');
        item.append(node('summary',q+'  +'),node('p',a));
        content.append(item);
      }
      break;
    case 'ask':
      for(const [label,question] of rows)content.append(suggestion(label+' ↗',question));
      break;
    case 'form':case 'draft':{
      const values=state.values??=rows.map(row=>row[1]);
      const form=node('form');
      rows.forEach(([name],i)=>{
        const field=node(type==='draft'?'textarea':'input');
        field.autocomplete='off';
        field.maxLength=700;
        field.value=values[i];
        field.oninput=()=>{values[i]=field.value};
        const label=node('label',name);
        label.append(field);
        form.append(label);
      });
      form.onsubmit=e=>e.preventDefault();
      form.append(button(words.exportNotes+' ↓',()=>exampleDownload(title,rows.map(([name],i)=>name+'\n'+values[i])),'module-action'));
      content.append(form);
      break;
    }
    case 'check':{
      const checks=state.checks??=[];
      const progress=node('progress');
      progress.max=rows.length;
      const update=()=>{progress.value=checks.filter(Boolean).length};
      update();
      content.append(progress);
      rows.forEach(([task,note],i)=>{
        const line=node('label','','piece'),box=node('input'),copy=node('span');
        box.type='checkbox';
        box.checked=!!checks[i];
        box.onchange=()=>{checks[i]=box.checked;update();if(progress.value===rows.length)reactToWork('hop')};
        copy.append(node('b',task),node('p',note));
        line.append(box,copy);content.append(line);
      });
      break;
    }
    case 'table':{
      const table=node('table');
      rows.forEach((row,i)=>{
        const tr=table.insertRow();
        for(const cell of row)tr.append(node(i?'td':'th',cell));
      });
      content.append(table);
      break;
    }
    case 'bars':case 'trend':case 'ring':drawData(type,rows,content);break;
    case 'range':case 'tabs':case 'choices':{
      const group=node('div','','switches'),out=node('div','','chosen');
      const linked=type==='choices'&&app.classList.contains('site');
      const slider=node('input');
      const options=rows.map(([name],i)=>button(name,()=>select(i)));
      function select(i){
        state.index=i;
        options.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
        if(linked){
          const label=node('b');
          productLabel(label,'chat');
          out.replaceChildren(label,node('p',rows[i][1]));
        }else out.replaceChildren(node('b',rows[i][0]),node('p',rows[i][1]));
      }
      out.setAttribute('aria-live','polite');
      if(type==='range'){
        slider.type='range';slider.min=0;slider.max=rows.length-1;slider.value=state.index||0;
        slider.setAttribute('aria-label',title||words.options);
        slider.oninput=()=>select(+slider.value);
        group.append(slider);
      }else group.append(...options);
      select(state.index||0);
      if(linked){
        const label=node('b');
        productLabel(label,'memory');
        group.prepend(label);
        content.classList.add('linked-example');
      }
      content.append(group,out);
      break;
    }
  }
  return panel;
}
const productNames={memory:'Memory',chat:'Chat',solutions:'Solutions',flowcore:'Flowcore',umsokn:'Umsókn',luttaka:'Luttaka',analytics:'Web Analytics'};
function productLabel(target,key){
  if(['memory','chat','solutions','flowcore'].includes(key)){
    const icon=node('img');
    icon.src='/assets/home/media-kit/icons/'+key+'-colour.svg';
    icon.alt='';
    target.append(icon);
  }
  const label=node('span');
  label.append(node('span','Usable ','brand-prefix'),productNames[key]);
  target.append(label);
}
function productQuestion(key,question){
  const follow=suggestion(question+(app.classList.contains('site')?' ↗':' ↓'),question);
  follow.dataset.productKey=key;
  return follow;
}

// Keep every product question attached to its original chapter, even after replay.
function briefProducts(panel,part,state){
  const rows=part.rows.filter(([key])=>Object.hasOwn(productNames,key));
  if(!rows.length)return;
  const heading=node('div','','brief-heading');
  heading.append(node('h2',part.title||words.topics));
  if(part.body){
    const overview=node('details');
    overview.append(node('summary',words.how),node('p',part.body,'intro-copy'));
    heading.append(overview);
  }
  const explorer=node('div','','brief-products');
  const choices=node('div','','product-choices');
  choices.setAttribute('role','group');
  choices.setAttribute('aria-label',part.title||words.topics);
  const answer=node('div','','product-answer');
  answer.setAttribute('aria-live','polite');
  answer.setAttribute('aria-atomic','true');
  const buttons=rows.map(([key],i)=>{
    const control=button('',()=>select(i),'product-choice');
    control.setAttribute('aria-label','Usable '+productNames[key]);
    productLabel(control,key);
    choices.append(control);
    return control;
  });
  function select(i){
    if(state.index===i&&answer.childElementCount)return;
    state.index=i;
    buttons.forEach((control,n)=>control.setAttribute('aria-pressed',String(n===i)));
    const [key,benefit,question]=rows[i];
    const detail=node('div');
    detail.append(node('p',benefit),productQuestion(key,question));
    answer.replaceChildren(detail);
  }
  select(rows[state.index]?state.index:0);
  if(rows.length===1){
    const label=node('h3');
    productLabel(label,rows[0][0]);
    choices.replaceChildren(label);
  }
  explorer.append(choices,answer);
  panel.append(heading,explorer);
}

function drawData(type,rows,content){
  const values=rows.map(row=>Number(row[1]));
  const sum=values.reduce((a,b)=>a+b,0)||1;
  const max=Math.max(1,...values);
  if(type==='trend'){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 420 152');
    svg.setAttribute('aria-hidden','true');
    const line=document.createElementNS(svg.namespaceURI,'polyline');
    line.setAttribute('points',values.map((v,i)=>[6+i*408/Math.max(1,values.length-1),142-130*v/max].join(',')).join(' '));
    line.setAttribute('pathLength','1');
    svg.append(line);content.append(svg);
  }
  let angle=0;
  const stops=[];
  rows.forEach(([label,value],i)=>{
    const line=node('div','','data-row piece');
    const bar=node('span');
    const color=['#6db3f3','#fcaf2a','#347cbf','#e3c7a4','#93b8d6','#df8622','#5691c5','#b6dafa'][i%8];
    bar.style.background=color;
    if(type==='bars')bar.style.width=values[i]/max*100+'%';
    const next=angle+values[i]/sum*360;
    stops.push(color+' '+angle+'deg '+next+'deg');
    angle=next;
    const track=node('div');
    track.append(bar);
    line.append(node('b',label),track,node('strong',value));
    content.append(line);
  });
  if(type==='ring'){
    const ring=node('div','','ring');
    ring.style.background='conic-gradient('+stops.join(',')+')';
    content.prepend(ring);
  }
}

function marketplace(){
  const group=node('div','','marketplace');
  const url=node('input');
  url.readOnly=true;
  url.value='https://github.com/flowcore-io/usable-agent-plugin';
  url.setAttribute('aria-label',words.copyMarket);
  url.onfocus=()=>url.select();
  const copy=button(words.copyMarket,async()=>{
    // The private HTTP preview may only support manual selection.
    url.select();
    try{
      if(navigator.clipboard)await navigator.clipboard.writeText(url.value);
      else if(!document.execCommand('copy'))return;
      copy.textContent=words.copied+' ✓';
    }catch{url.focus()}
  });
  group.append(url,copy);
  return group;
}

// Attach once to a real control, after the stream has reported its sources.
function explainGuide(sections,result){
  const panel=[...sections.children].find(item=>/^(ledger|play|tabs|range|choices|check|draft|form|board|timeline|decision|practice|faq)$/.test(item.dataset.type));
  if(!panel)return;
  const [label,description,memory,cta,prompt]=words.demo;
  const details=node('details','','demo-explainer');
  details.append(node('summary',label),node('p',description));
  if(result.sources?.length){
    details.append(node('b',memory));
    for(const source of result.sources){
      const a=node('a',source.title+' ↗');
      a.href='https://usable.dev/dashboard/workspaces/b0881475-b514-405d-912e-1aa4428a5eb9/fragments/'+source.id;
      a.rel='noopener noreferrer';
      a.target='_blank';
      details.append(a);
    }
  }
  details.append(suggestion(cta+' →',prompt));
  panel.append(details);
}
