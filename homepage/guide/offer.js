// One closing section for the whole exploration. All numbers, people and
// destinations come from the reviewed catalogue and the localised site.
function showOffer(entry,page){
  const t=words.offer;
  const r=entry.result;
  // Follow the localised homepage, including its English pricing link for Danish.
  const pricing=el('#directory .footer__resources a[href$="/pricing"]');
  function compare(section,label){
    const a=node('a',label+' ↗','offer-link');
    a.href=pricing.href;
    a.hash=section;
    return a;
  }
  const separate=['solutions','flowcore','umsokn','luttaka','analytics','contact'].includes(r.topic);
  const previous=el('.offer');
  const state=previous?.choices||{};
  if(previous)state.roster=previous.querySelector('.offer-roster').open;
  previous?.remove();
  const area=node('section','','offer');
  area.choices=state;
  const plans=node('section','','offer-plans piece');
  const team=node('section','','offer-team piece');
  const actions=node('div','','offer-actions');
  function action(dest,label,primary=false){
    const a=link(dest);
    if(label)a.replaceChildren(document.createTextNode(label),node('span','↗'));
    a.className=primary?'offer-primary':'offer-link';
    return a;
  }
  function options(parent,labels,selected,render){
    const buttons=labels.map((label,i)=>button(label,()=>select(i,true)));
    function select(i,user){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      render(i,user);
    }
    parent.append(...buttons);
    select(selected,false);
  }
  const intro=node('h2',r.firstStep||t.title);
  const switcher=node('div','','offer-switch');
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label',t.planTitle);
  const panel=node('div','','offer-price');
  panel.setAttribute('aria-live','polite');
  const planBox=separate?node('details'):node('div');
  if(separate){
    plans.append(node('small','Usable '+({solutions:'Solutions',flowcore:'Flowcore',umsokn:'Umsókn',luttaka:'Luttaka',analytics:'Web Analytics',contact:'Solutions'})[r.topic]),intro);
    if(['solutions','contact'].includes(r.topic))plans.append(node('p',t.scope));
    else if(r.topic!=='luttaka')plans.append(action(r.topic));
    if(r.topic==='flowcore')plans.append(compare('flowcore',t.flowcore));
    if(['solutions','contact'].includes(r.topic))plans.append(compare('consultancy',t.consultancy));
    plans.append(action('contact',t.quote,true));
    planBox.append(node('summary',t.separate));
  }else plans.append(node('small',t.planTitle),intro);
  planBox.append(switcher,panel,actions);
  plans.append(planBox);
  const named=t.plans.findIndex(p=>new RegExp('\\b'+p.name+'\\b','i').test(entry.question));
  const localFree=entry.question?.toLowerCase().includes(t.free.toLowerCase());
  const selected=named>=0?named:localFree?0:state.plan??0;
  options(switcher,t.plans.map((p,i)=>i?p.name:t.free),selected,i=>{
    state.plan=i;
    const p=t.plans[i];
    const amount=node('div','','offer-amount');
    amount.append(node('strong','$'+p.usd),node('span',t.month));
    panel.replaceChildren(amount);
    panel.append(node('b',p.credits.toLocaleString(document.documentElement.lang)+' '+t.credits+'  ·  '+p.storage+' GiB '+t.storage));
    panel.append(node('p',t.terms[i]));
    if(p.usd)panel.append(node('p',t.overage));
    const signup=node('a',t.signup[i]+' ↗','offer-primary');
    signup.href='https://usable.dev/signup';
    const start=!p.usd&&r.topic==='chat'?action('chat',null,true):signup;
    actions.replaceChildren(start,compare('usable',t.details));
  });
  const profile=node('div','','offer-profile');
  profile.setAttribute('aria-live','polite');
  const pick=node('div','','offer-people');
  const faces=[...document.querySelectorAll('#directory .team__person figure')];
  const person=t.founders.findIndex(f=>f.id===r.person);
  const focus=person>=0?person:r.setting==='code'?1:r.topic==='flowcore'?2:0;
  team.append(node('small',words.meet),pick,profile);
  options(pick,t.founders.map(f=>f.name.split(' ')[0]),state.person??focus,(i,user)=>{
    if(user)state.person=i;
    const f=t.founders[i];
    const portrait=faces.find(x=>x.querySelector('img').src.includes('team-'+f.id+'-'))?.querySelector('img').cloneNode();
    if(portrait)portrait.alt='';
    const copy=node('div');
    copy.append(node('h3',f.name),node('small',f.role+' · '+t.founder),node('p',t.bios[i]));
    profile.replaceChildren(...(portrait?[portrait,copy]:[copy]));
    if(user&&!still())profile.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:290});
  });
  const roster=node('details','','offer-roster');
  roster.open=!!state.roster;
  const grid=node('div');
  for(const face of faces)grid.append(face.cloneNode(true));
  roster.append(node('summary',t.more),grid);
  const contact=node('div','','offer-actions');
  contact.append(action('contact',separate?t.project:words.contact,true),roster);
  team.append(contact);
  area.append(plans,team);
  // Keep the composer in normal flow between the exploration and sales links.
  if(app.classList.contains('site'))el('.composer').after(area);
  else output.append(area);
  page.reveal(area);
  const pitch=el('.pitch');
  if(!pitch.querySelector('.offer-jumps')){
    const jumps=node('div','','offer-jumps');
    for(const [label,selector] of [[t.planTitle,'.offer-plans'],[words.meet,'.offer-team']]){
      jumps.append(button(label+' ↓',()=>{
        const destination=el(selector);
        if(selector==='.offer-plans'&&destination.querySelector('details'))destination.querySelector('details').open=true;
        destination.tabIndex=-1;
        destination.focus({preventScroll:true});
        destination.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'});
      }));
    }
    (pitch.querySelector('.brief-tools')||pitch).append(jumps);
  }
}
