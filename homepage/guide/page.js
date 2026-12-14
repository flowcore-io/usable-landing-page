// Preserve the original host, composer and editor through chat turns.
const mascot=document.querySelector('.host');
const press=document.querySelector('.press');
const anchor=document.createComment('host');
mascot.before(anchor);
const specialized=['ledger','play','board','practice','timeline','decision'];
let dispose;
function closePage(){
  if(view==='briefing'&&el('.portrait .plates'))el('.model').prepend(el('.portrait .plates'));
  dispose?.();
  window.stopRoute?.();
  if(press){
    document.querySelector('main').append(press);
    press.classList.remove('piece','assemble');
  }
  anchor.after(mascot);
  if(app.classList.contains('site'))el('.offer')?.remove();
  output.replaceChildren();
  app.classList.remove('published');
  delete app.dataset.kind;
  delete app.dataset.setting;
}
function pageLayout(r){
  const type={compare:'compare',draft:'brief',people:'people',flow:'steps'}[r.kind]||'steps';
  const order=[...r.layout||[type,'story']];

  if(!r.scene)order.splice(order.indexOf('story'),1);
  return order;
}
function beginPage(question){
  const from=mascot.getBoundingClientRect();
  closePage();
  app.classList.remove('failed');
  app.classList.add('engaged','published');
  delete app.dataset.kind;
  delete app.dataset.topic;
  output.hidden=false;
  window.scrollTo({top:0,behavior:'instant'});
  const hero=node('section','','welcome');
  const copy=node('div','','pitch');
  const status=node('div',words.thinking,'phase');
  const title=node('h1');
  const lead=node('p','','intro-line');
  const quote=node('p',question,'request');
  const art=node('div','','portrait');
  const construction=node('div','','construction');
  construction.setAttribute('aria-hidden','true');
  for(const key of ['note','search','idea']){
    const part=node('div');
    part.append(symbol(key),node('i'),node('i'));
    construction.append(part);
  }
  const menu=node('div','','contents');
  const sections=node('div','','chapters');
  const replay=button('↻ '+words.replay,()=>{if(!active)replayExploration()},'rerun');
  replay.hidden=true;
  copy.append(status,quote,title,lead,menu);
  art.append(mascot);
  hero.append(copy,art);
  output.append(hero,construction,sections);
  el('#announce').textContent=words.thinking;
  const to=mascot.getBoundingClientRect();
  input.placeholder=words.more;
  if(!still())quote.classList.add('written');
  if(!still() && from.width && to.width && from.bottom>0 && from.top<innerHeight){
    mascot.animate([{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+from.width/to.width+')'},{transform:'none'}],
      {duration:850,easing:'cubic-bezier(.2,.7,.18,1)'});
  }
  let next=0;
  // Time each piece relative to the last visible one, even if network chunks coalesce.
  function build(element,step=225){
    if(still())return;
    const delay=Math.max(0,next-performance.now());
    element.style.setProperty('--wait',delay+'ms');
    element.classList.add('assemble');
    next=performance.now()+delay+step;
  }
  function unfold(section){
    next=Math.min(next,performance.now()+380);
    build(section,185);
    section.querySelectorAll('.piece').forEach(piece=>{
      if(piece.getBoundingClientRect().top > innerHeight)observer.observe(piece);
      else build(piece,155);
    });
  }
  const observer=new IntersectionObserver(events=>{
    for(const {isIntersecting,target} of events)if(isIntersecting){
      observer.unobserve(target);
      if(target.matches('.piece')){
        next=Math.min(next,performance.now()+180);
        build(target,140);
      }else unfold(target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  function reveal(section){
    if(still())return;
    if(section.getBoundingClientRect().top < innerHeight*.96)unfold(section);
    else observer.observe(section);
  }
  let track;
  const publicSite=app.classList.contains('site');
  function mount(container,parts,topic,states){
    for(let i=container.childElementCount;i<parts.length;i++){
      const part=parts[i];
      const panel=renderComponent(part,states[i]??={},topic);
      if(publicSite){
        // Keep optional material in its original turn, outside the main reading path.
        if(i>0 && (part.type==='ask'||(part.type==='note'&&container.querySelector('[data-type=products]')))){
          panel.hidden=true;
          container.append(panel);
          continue;
        }
        presentSection(panel,part,i);
      }
      container.append(panel);
      track?.add(panel,part.guide);
      reveal(panel);
    }
  }
  function finishSections(container,entry){
    explainGuide(container,entry.result);
    if(!publicSite)return;
    entry.supplement=[];
    for(const panel of container.querySelectorAll(':scope > .module[hidden]')){
      panel.hidden=false;
      entry.supplement.push(panel);
      panel.remove();
    }
    const editor=container.querySelector('.module :is(textarea,input:not([type=range]),select)');
    if(editor)editor.closest('.module').append(node('small',words.local,'edit-notice'));
  }
  let states=[];
  dispose=()=>{observer.disconnect();track?.clear()};
  function write(target,value){
    if(!value||target.textContent===value)return;
    target.textContent=value;
    build(target);
  }
  let blocks=[];
  let primary;
  function stamp(page){
    if(!page.topic||primary)return;
    primary=link(page.kind==='people'?'contact':page.topic);
    primary.classList.add('primary');
    menu.before(primary);
    build(primary,175);
  }
  function move(element,before){
    if(still()||!before.height)return;
    const dy=before.top-element.getBoundingClientRect().top;
    if(Math.abs(dy)>1)element.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],
      {duration:480,easing:'cubic-bezier(.2,.75,.2,1)'});
  }
  function update({status:phase,page}){
    if(phase && status.textContent!==words[phase]){
      status.textContent=words[phase];
      el('#announce').textContent=words[phase];
    }
    if(!page)return;
    const copyRect=copy.getBoundingClientRect(),artRect=art.getBoundingClientRect();
    if(page.chapter)construction.dataset.ready='true';
    app.dataset.topic=page.topic||'';
    app.dataset.kind=page.kind||'flow';
    write(title,page.title);
    write(lead,page.lead);
    if(page.title)quote.hidden=true;
    if(page.kind==='composed'){
      if(!track){
        if(view==='briefing'){
          art.append(el('.model .plates'));
        }else if(view==='circuit'){
          const stations=document.querySelectorAll('.station svg');
          const index=page.topic==='chat'?1:page.topic==='solutions'?2:0;
          art.prepend(stations[index].cloneNode(true));
        }else if(view==='folio'){
          const sheet=node('div','','answer-sheet');
          sheet.append(node('span',words.brief),setting(page.setting));
          art.prepend(sheet);
        }
        app.dataset.setting=page.setting;
        hero.dataset.align=page.align;
        track=guideTrack(hero,sections);
        sections.classList.add('composed');
      }
      move(art,artRect);
      if(page.pieces.length)construction.remove();
      mount(sections,page.pieces,page.topic,states);
      return;
    }
    if(specialized.includes(page.kind)){
      const scene=page.kind==='ledger'?'city':page.kind==='play'?'garden':page.setting||'studio';
      if(!art.querySelector('.setting')){
        app.dataset.setting=scene;
        art.prepend(setting(scene));
      }
      move(copy,copyRect);
      move(art,artRect);
      return;
    }
    art.querySelector('.setting')?.remove();
    delete app.dataset.setting;
    if(page.lead)stamp(page);
    if(page.labels && !blocks.length && (!page.layout || page.layout.some(k=>['steps','brief','compare'].includes(k)))){
      menu.replaceChildren();
      blocks=page.labels.map((label,i)=>{
        const mark=node('button','','pin');
        mark.disabled=true;
        mark.append(node('b','0'+(i+1)),node('span',label));
        menu.append(mark);
        build(mark,160);
        return mark;
      });
    }
    if(page.icons&&view!=='circuit'&&!art.querySelector('.token')){
      page.icons.forEach((key,i)=>{
        const token=node('div','','token');
        token.setAttribute('aria-hidden','true');
        token.append(symbol(key));
        token.style.setProperty('--n',i);
        art.append(token);
      });
    }
    move(copy,copyRect);
    move(art,artRect);
    if(page.items && !sections.children.length){
      // Keep the section under construction mounted while examples are still arriving.
      const order=pageLayout({...page,scene:true});
      if(['steps','compare','brief'].includes(order[0]) && view==='halo'){
        const section=features(page,order[0]);
        construction.remove();
        sections.append(section);
        reveal(section);
      }
    }
    if(page.examples)fillExamples(sections,page);
  }
  function complete(entry){
    const r=entry.result;
    construction.remove();
    states=entry.states??states;
    update({page:r});
    status.replaceChildren(node('span',words.tour),replay);
    replay.hidden=still();
    if(r.kind==='composed'){
      finishSections(sections,entry);
      entry.states=states;
      if(!publicSite && r.pieces.some(part=>['form','draft','ledger','board','timeline','check','play'].includes(part.type)))
        sections.after(node('small',words.local,'edit-notice'));
      if(view==='briefing'||app.classList.contains('site')){
        const tools=node('div','','brief-tools');
        const more=node('details');
        more.append(node('summary',words.closer||words.detail));
        if(r.simple&&r.expert)more.append(depthControl(entry));
        else more.className='replay-only';
        more.append(replay);
        status.remove();
        tools.append(more);
        copy.append(tools);
      }else if(r.simple&&r.expert)copy.append(depthControl(entry));
      return;
    }
    if(!r.items){
      art.querySelectorAll('.token').forEach(token=>token.remove());
      sections.replaceChildren();
      primary?.remove();
      title.remove();
      menu.replaceChildren(link('compare'));
      quote.hidden=false;
      write(lead,r.answer.slice(0,230)+(r.answer.length>230?'…':''));
      return;
    }
    if(r.simple&&r.expert)copy.insertBefore(depthControl(entry),menu);
    if(specialized.includes(r.kind)){
      const section=({ledger,play:playground,practice:practiceCards,board:taskBoard,timeline:milestones,decision:decisionReview})[r.kind](entry);
      sections.append(section);
      reveal(section);
      return;
    }
    stamp(r);
    const order=pageLayout(r);
    for(const type of order){
      if(sections.querySelector('[data-block="'+type+'"]'))continue;
      let section;
      if(type==='story')section=exampleStory(r);
      else if(type==='people')section=teamSection();
      else if(view==='folio'){
        section=node('section','','workshop');
        const notes=features(r,type);
        section.append(notes,press);
        sections.append(section);
        window.drawGuide(entry);
        press.classList.add('piece');
      }else if(view==='circuit'){
        section=node('section','','journey');
        section.append(node('h2',r.chapter||words.network));
        window.drawGuide(entry,section);
      }else section=features(r,type);
      section.dataset.block=type;
      sections.append(section);
      reveal(section);
    }
    fillExamples(sections,r);
    blocks.forEach((mark,i)=>{
      const target=sections.querySelectorAll('.feature,.stop')[i];
      if(!target)return;
      mark.disabled=false;
      mark.onclick=()=>{
        const station=target.matches('.stop');
        if(station)target.click();
        const destination=station?target.closest('.route'):target;
        destination.scrollIntoView({behavior:still()?'instant':'smooth',block:'center'});
        target.focus({preventScroll:true});
      };
    });
    sections.querySelectorAll('.sample textarea').forEach((field,i)=>{
      entry.edits??=[];
      field.value=entry.edits[i]??field.value;
      field.oninput=()=>{entry.edits[i]=field.value};
    });
  }
  // Keep one observer and mascot path for the whole exploration.
  function extend(question,parent,restoring=false,localStates=[]){
    const chapter=node('section','','continuation');
    const bar=node('div','','chapter-bar');
    const back=button('↑ '+(parent.result.title||words.back),()=>visit(parent),'origin');
    const number=node('span',String(entries.length+1).padStart(2,'0'));
    bar.append(number,back);
    const heading=node('h2');
    const intro=node('p','','intro-line');
    const phase=node('div',words.extend,'phase');
    const panels=node('div','','chapters composed');
    const outline=construction.cloneNode(true);
    if(publicSite){
      const opening=node('div','','chapter-intro');
      const label=node('div');
      label.append(bar,heading);
      opening.append(label,intro);
      if(!restoring)intro.textContent=question;
      chapter.append(opening,panels,phase,outline);
    }else chapter.append(bar,node('p',question,'question-line'),heading,intro,panels,phase,outline);
    output.append(chapter);
    const mark=track?.mark();
    if(!restoring){
      chapter.classList.add('pending');
      reveal(chapter);
      chapter.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'});
      el('#announce').textContent=words.extend;
    }
    function grow({status,page}){
      if(status){
        phase.textContent=status==='thinking'?words.extend:words[status];
        el('#announce').textContent=phase.textContent;
      }
      if(!page)return;
      write(heading,page.title);
      write(intro,page.lead||page.answer);
      if(page.pieces?.length){
        outline.remove();
        mount(panels,page.pieces,page.topic,localStates);
      }
    }
    return {target:chapter,update:grow,reveal,
      complete(entry){
        entry.states=localStates;
        grow({page:entry.result});
        phase.remove();
        outline.remove();
        chapter.classList.remove('pending');
        if(publicSite)finishSections(panels,entry);
        if(entry.result.simple&&entry.result.expert){
          if(publicSite)entry.supplement.push(depthControl(entry));
          else chapter.append(depthControl(entry));
        }
      },
      discard(){
        track?.rollback(mark);
        for(const child of chapter.querySelectorAll('.module,.piece'))observer.unobserve(child);
        observer.unobserve(chapter);
        chapter.remove();
      }
    };
  }
  return {target:hero,update,complete,reveal,extend};
}
// Give the public guide the same section hierarchy as the marketing homepage.
function presentSection(panel,part,index){
  const type=panel.dataset.type;
  const demo=['choices','form','draft','range','check','tabs'].includes(type);
  const products=type==='products';
  const full=demo||products||!index||part.width===12||['timeline','ledger','play','board','practice','decision','connect','note'].includes(type);
  if(!full)return;
  panel.classList.add('site-section');
  const heading=panel.querySelector(':scope > h2, :scope > .exercise > h2');
  if(!heading)return;
  const intro=node('div','','section-heading');
  const group=node('div');
  if(products||demo||['timeline','practice','board','decision'].includes(type)){
    if(!products||heading.textContent!==words.offerings)group.append(node('small',products?words.offerings:words.example,'section-label'));
  }
  group.append(heading);
  intro.append(group);
  const copy=panel.querySelector(':scope > .intro-copy');
  if(copy)intro.append(copy);
  panel.prepend(intro);
  if(demo)panel.classList.add('example-section');
}
function features(r,type){
  const section=node('section','','feature-set');
  section.dataset.block=type;
  const row=node('div','','feature-list');
  row.style.setProperty('--count',r.items.length);
  section.append(node('h2',r.chapter||({brief:words.draft,compare:words.compare,steps:words.how})[type]),row);
  for(const [i,s] of parts(r).entries()){
    const item=node('article','','feature piece');
    item.tabIndex=-1;
    const layers=node('div','','layers');
    layers.setAttribute('aria-hidden','true');
    const face=node('span');
    if(type==='compare'&&topics.indexOf(s.product)<3){
      const img=node('img');img.src='/assets/home/'+s.product+'-colour.svg';img.alt='';face.append(img);
    }else face.append(symbol(s.icon));
    layers.append(node('i'),node('i'),face);
    const info=node('div','','feature-copy');
    info.append(node('small','0'+(i+1)+'  /  '+s.label),node('h3',s.text),node('p','','sample'));
    const action=type==='compare'?link(s.product):suggestion(words.discuss+' ↗',stepQuery(s));
    info.append(action);
    item.append(layers,info);
    row.append(item);
  }
  if(type==='brief'&&view!=='folio'){
    const download=button(words.download+' ↓',()=>{
      const a=node('a');
      a.href=URL.createObjectURL(new Blob([[r.title,...[...row.querySelectorAll('textarea')].map(f=>f.value)].join('\n\n')],{type:'text/plain'}));
      a.download='Usable.txt';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    },'primary');
    section.append(download);
  }
  fillExamples(section,r);
  return section;
}
function fillExamples(container,r){
  container.querySelectorAll('.feature .sample').forEach((line,i)=>{
    if(line.hasChildNodes())return;
    if(line.closest('[data-block=brief]')&&view!=='folio'){
      if(!r.examples&&!r.answer)return;
      const field=node('textarea');
      field.value=r.examples?.[i]||r.items[i];
      field.setAttribute('aria-label',r.labels?.[i]||words.section+' '+(i+1));
      line.append(field);
    }else if(r.examples?.[i])line.textContent=r.examples[i];
  });
}
function exampleStory(r){
  const wrap=node('section','','story '+r.story);
  const heading=node('div','','scene');
  heading.append(node('small',words.example),node('h2',r.scene));
  const sample=node('div','','exchange');
  const labels={chat:[words.you,'Usable Chat'],record:[words.decision,words.reason],change:[words.before,words.after]};
  [r.first,r.second].forEach((text,i)=>{
    const line=node('div','','piece');
    line.append(symbol(({chat:['people','chat'],record:['note','idea'],change:['folder','check']})[r.story][i]));
    const copy=node('div');
    copy.append(node('small',labels[r.story][i]),node('p',text));
    line.append(copy);
    sample.append(line);
  });
  wrap.append(heading,sample);
  return wrap;
}
function teamSection(){
  const team=node('section','','team-panel');
  const portraits=people();
  for(const face of portraits.children)face.classList.add('piece');
  const cta=link('contact');
  cta.classList.add('primary');
  team.append(node('h2',words.meet),portraits,el('#directory details p').cloneNode(true),cta);
  return team;
}
