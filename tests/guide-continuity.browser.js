// Evaluate on a fresh guide preview in an isolated browser profile.
// Uses fixture responses only. Run again on a fresh page for each language/view.
(async()=>{
  const assert=(ok,label)=>{if(!ok)throw Error(label)};
  assert(!active&&!entries.length&&!localStorage.getItem(savedKey),'Use a clean preview');
  const originalFetch=window.fetch,requests=[];
  const part={type:'form',title:'Invoice',rows:[['Reason','March']],guide:['left','middle','curious','look'],width:12,tone:'paper',motion:'lift'};
  const root={kind:'composed',title:'Closing',lead:'March example',topic:'memory',setting:'city',align:'left',pieces:[part,{...part,type:'products',rows:[['flowcore','Events','Show events']]}],answer:'Review',next:'Next example?'};
  const extension={...root,title:'Events',pieces:[{...part,type:'tabs',rows:[['One','First'],['Two','Second']]}]};
  try{
    el('.motion').click();
    if(view==='briefing'){
      const dialog=el('#brief-options');
      assert(!dialog.open&&!el('main [data-ask]')&&input.getBoundingClientRect().width,'Cluttered initial prompt');
      el('.brief-options').click();
      assert(dialog.open&&dialog.querySelectorAll('[data-ask]').length===7,'Missing team or product shortcuts');
      el('[data-experience=new]').click();
      el('#brief-options .back').click();
      assert(!dialog.open,'Preferences did not close');
      window.fetch=async()=>new Response('{"error":true}\n');
      el('.brief-options').click();
      const shortcut=dialog.querySelector('[data-ask]');
      shortcut.click();
      while(active)await new Promise(resolve=>setTimeout(resolve,10));
      assert(!dialog.open&&input.value===shortcut.dataset.ask&&el('.retry-chapter')&&el('.model').offsetWidth,'First failure lost introduction');
      input.value='';
      input.dispatchEvent(new Event('input'));
      assert(!el('.retry-chapter'),'Stale retry after edit');
      root.pieces[1].rows.unshift(['memory','Decisions','Find a decision'],['chat','Draft','Write a reply']);
      root.pieces[1].body='Product overview';
      root.pieces.push({...part,type:'note',body:'Start with one decision. '+'Keep the date and the reason. '.repeat(6),rows:[],width:8},
        {...part,type:'ask',title:'More questions',rows:[['Find','Find the invoice']],width:4});
      root.simple='Summary';
      root.expert='Full explanation';
    }else el('[data-experience=new]').click();
    const site=app.classList.contains('site');
    if(site){
      root.pieces[1].rows.unshift(['memory','Keep the decision','Find a decision'],['chat','Draft a reply','Write a reply']);
      root.pieces.push({...part,type:'note',title:'Pilot',body:'One decision.',rows:[]},
        {...part,type:'ask',title:'More questions',rows:[['Find','Find the invoice']]});
      extension.sources=[{title:'Product guide',id:'2af869e0-1066-4551-b890-645aca76c617'}];
    }
    window.fetch=async(url,{body})=>{
      const request=JSON.parse(body);
      requests.push(request);
      const result=request.context?extension:root;
      const chunks=[{status:'building',page:result},request.question==='fail'?{error:true}:{result}];
      return new Response(chunks.map(x=>JSON.stringify(x)+'\n').join(''));
    };
    await ask('Occupation');
    if(view==='briefing'){
      const product=el('.brief-products');
      const buttons=product.querySelectorAll('.product-choice');
      assert(buttons.length===3&&buttons[0].getAttribute('aria-pressed')==='true','Missing product choices');
      assert(product.querySelectorAll('[data-ask]').length===1&&product.querySelector('[data-product-key=memory]'),'Too many simultaneous prompts');
      assert(!el('.brief-heading details').open&&!el('.brief-questions').open,'Secondary actions visible');
      el('.brief-heading summary').click();
      assert(el('.brief-heading p').innerText===root.pieces[1].body,'Lost product overview');
      el('.brief-questions summary').click();
      assert(el('.brief-questions [data-ask]').dataset.ask==='Find the invoice','Lost additional question');
      const note=el('[data-type=note]');
      assert(!el('.brief-note').open&&note.querySelector('p').innerText==='Start with one decision.','Long note should open with one sentence');
      el('.brief-note summary').click();
      assert([...note.querySelectorAll('p')].map(p=>p.textContent).join('')===root.pieces[2].body,'Note text lost');
      buttons[2].click();
      assert(buttons[2].getAttribute('aria-pressed')==='true'&&el('.product-answer p').innerText==='Events','Product selection failed');
      assert(el('.product-answer [data-ask]').dataset.ask==='Show events'&&requests.length===1,'Selection should update the prompt locally');
      const details=el('.brief-tools details');
      assert(!details.open&&el('.offer-jumps').offsetWidth&&el('.directory svg').getBoundingClientRect().width,'Missing navigation');
      details.querySelector('summary').click();
      details.querySelector('.depth button:last-child').click();
      assert(details.querySelector('.depth p').innerText===root.expert,'Explanation unavailable');
      details.querySelector('summary').click();
    }
    if(site){
      const chapters=el('.chapters');
      assert(chapters.children.length===2&&chapters.querySelector('.example-section .section-heading h2'),'Missing page sections');
      const products=el('.chapters [data-type=products]');
      assert(products.querySelectorAll('article').length===3&&products.querySelectorAll('.offering-mark img').length===3,'Missing product columns');
      assert(el('.example-section .edit-notice')&&!el('.chapters [data-type=ask]'),'Secondary copy interrupts the guide');
      const more=el('.next-question .deep');
      assert(!more.open&&!more.querySelector('.verified a')&&more.querySelector('[data-type=note]')&&more.querySelector('.brief-questions [data-ask]'),'Lost detail or source');
    }
    const background=getComputedStyle(app).backgroundImage;
    const colours=[getComputedStyle(app).color,getComputedStyle(app).backgroundColor,background];
    assert(view==='briefing'?!!el('.portrait .plates'):view==='folio'?!!el('.answer-sheet'):view==='circuit'?!!el('.portrait>svg'):(background+getComputedStyle(app,'::before').backgroundImage).includes('light.webp'),'Missing concept identity');
    for(const setting of ['garden','city','care','kitchen','code','studio','field','campus']){
      app.dataset.setting=setting;
      const css=getComputedStyle(app);
      assert([css.color,css.backgroundColor,css.backgroundImage].every((v,i)=>v===colours[i]),'Occupation changed page palette');
    }
    app.dataset.setting='city';
    const lang=document.documentElement.lang;
    const pricing='https://www.usable.dev/'+(lang==='fo'?'fo/':'')+'pricing#usable';
    const tabs=document.querySelectorAll('.offer-switch button');
    assert(tabs.length===3,'Plan list differs from the public site');
    for(const tab of tabs){
      tab.click();
      assert(el('.offer-plans .offer-primary').href==='https://usable.dev/signup','Missing signup');
      const link=el('.offer-plans .offer-link');
      assert(link.href===pricing&&!/login|rita inn|sign.in/i.test(link.textContent),'Pricing should be public');
      if(lang==='da')assert(link.textContent.includes('engelsk'),'Missing English destination notice');
    }
    assert(el('.offer-team a').href.startsWith('https://forms.usable.dev/'),'Missing local contact link');
    el('.offer-switch button:nth-child(3)').click();
    assert(el('.offer-amount strong').textContent==='$100','Pro price');
    el('.offer-switch button:nth-child(2)').click();
    el('.offer-people button:nth-child(2)').click();
    el('.offer-roster summary').click();
    assert(el('.offer-plans .offer-link').href===pricing,'Missing pricing link');
    assert(document.querySelectorAll('.offer-roster figcaption').length===9,'Incomplete roster');
    assert(el('.module .demo-explainer [data-ask]')&&!el('.demo-explainer a'),'Missing live explanation or invented source');
    const field=el('.module input');
    field.value='local-only';
    field.dispatchEvent(new Event('input'));
    await ask('Next example?');
    assert(document.querySelectorAll('.offer').length===1&&el('.offer-amount strong').textContent==='$20','Lost plan on follow-up');
    assert(el('.offer-profile h3').textContent.includes('Julius')&&el('.offer-roster').open,'Lost team selection');
    assert(requests[0].experience==='new'&&requests[1].context.includes('March example'),'Missing context');
    assert(!requests[1].context.includes(field.value),'Sent local edits');
    assert(field.isConnected&&field.value==='local-only'&&entries.length===2,'Replaced first chapter');
    assert(document.querySelectorAll('.welcome').length===1&&document.querySelectorAll('.traveller').length===1,'Duplicate hero or mascot');
    if(site)assert(el('.chapter-intro h2').textContent===extension.title&&!el('.continuation .question-line')&&el('.past .deep [data-type=note]'),'Follow-up hierarchy or references lost');
    if(site){
      const source=el('.next-question:not(.past) .deep .verified');
      assert(source.querySelector('a').href.endsWith(extension.sources[0].id)&&!source.querySelector('summary').textContent.endsWith('+'),'Invalid source or duplicate disclosure marker');
    }
    el('.continuation .switches button:last-child').click();
    el('[data-product-key=flowcore]').click();
    while(active)await new Promise(resolve=>setTimeout(resolve,10));
    assert(requests[2].product==='flowcore'&&current.parent===0,'Incorrect product origin');
    await ask('fail');
    assert(entries.length===3&&field.isConnected&&!!el('.retry-chapter')&&!el('.pending'),'Failed rollback');
    window.fetch=(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(options.signal.reason)));
    const operation=ask('stop');
    el('#ask button[type=submit]').click();
    await operation;
    assert(input.value==='stop'&&entries.length===3&&field.isConnected&&!el('.pending'),'Cancelled rollback');
    replayExploration();
    if(view==='briefing')assert(el('.product-answer [data-product-key=flowcore]'),'Replay lost selected product');
    assert(el('.module input').value==='local-only'&&el('.switches [aria-pressed=true]').textContent==='Two','Replay lost controls');
    assert(document.querySelectorAll('.traveller').length===1&&log.childElementCount===3,'Replay duplicated controls');
    const save=()=>el('.next-question:not(.past) .save-page').click();
    save();
    const snapshot=localStorage.getItem(savedKey);
    assert(JSON.parse(snapshot).results.length===3&&!snapshot.includes('local-only')&&!snapshot.includes('Occupation'),'Snapshot scope');
    if(site)el('.next-question:not(.past) .forget-page').click();else save();
    assert(localStorage.getItem(savedKey)===null,'Forget failed');
    assert(document.documentElement.scrollWidth<=innerWidth,'Horizontal overflow');
    return {view,lang:document.documentElement.lang,chapters:entries.length,passed:true};
  }finally{window.fetch=originalFetch}
})()
