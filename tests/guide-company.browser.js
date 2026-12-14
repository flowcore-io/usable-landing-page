// Evaluate on a clean preview. No network requests beyond the initial page.
(async()=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  assert(!active&&!entries.length,'Use a clean tab');
  const original=window.fetch, requests=[];
  const lang=document.documentElement.lang;
  const route='https://www.usable.dev/'+(lang==='en'?'':lang+'/');
  assert(app.classList.contains('site') ? el('header .main-site').origin===location.origin : el('header .main-site').href===route,'Wrong site');
  assert(el('header .main-site').getBoundingClientRect().right<=innerWidth,'Link off screen');
  el('.motion').click();
  const send=text=>{input.value=text;el('#ask').requestSubmit()};
  const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
  async function ready(test){
    for(let i=0;i<100;i++){if(test())return;await tick()}
    throw Error('Turn did not settle');
  }
  const intro={en:'I work at Example as a pilot',da:'Jeg arbejder hos Example som pilot',fo:'Eg arbeiði hjá Example sum pilot'};
  try{
    window.fetch=async(url,{body})=>{
      const request=JSON.parse(body);
      requests.push(request);
      if(url==='/guide/company'){
        assert(Object.keys(request).sort().join()==='channel,lang,name','Extra visitor data sent to directory');
        return Response.json({choices:request.name==='Missing'?[]:[{id:'choice',title:request.name,site:'https://example.org',description:'Airline'}]});
      }
      const result={kind:'composed',title:'Pilot',lead:'Example',topic:'memory',setting:'city',align:'left',pieces:[{type:'note',title:'Work',rows:[],guide:['left','middle','curious','look'],width:12,tone:'paper',motion:'lift'}],answer:'Test',next:'More?'};
      if(request.companyId)Object.assign(result,{companyName:'Company',companySite:'https://www.wikidata.org/wiki/Q2'});
      return new Response(JSON.stringify({result})+'\n');
    };
    requests.length=0;
    send(intro[lang]);
    await ready(company.answering);
    assert(requests.length===1&&requests[0].name==='Example'&&!company.selected()&&!entries.length,'Used company before confirmation');
    assert(document.documentElement.scrollWidth<=innerWidth,'Match overflow');
    send('No, I work at Company');
    await ready(()=>company.answering()&&el('.match-name').textContent==='Company');
    assert(requests.length===2,'Correction generated a page');
    send({fo:'Ja',da:'Ja',en:'Yes'}[lang]);
    await ready(()=>!active);
    assert(requests[2].companyId==='choice'&&requests[2].question===intro[lang].replace('Example','Company'),'Lost original role');
    assert(!el('dialog.matching')&&app.contains(input),'Composer not restored');
    assert(entries.length===1&&el('.company-source').href.endsWith('/wiki/Q2'),'Missing source');
    send('What else?');
    await ready(()=>!active);
    assert(requests.at(-1).companyId==='choice'&&entries.length===2,'Lost follow-up');
    el('.company-current button').click();
    assert(!company.selected()&&el('.company-source'),'Clear selection');
    send(intro[lang]);
    await ready(company.answering);
    el('.match-actions button:nth-child(2)').click();
    await ready(()=>!active);
    assert(!requests.at(-1).companyId&&!requests.at(-1).question.includes('Example')&&requests.at(-1).question.includes('pilot'),'Rejection');
    send('I work at Missing as a pilot');
    await ready(()=>!active);
    assert(!requests.at(-1).companyId&&!requests.at(-1).question.includes('Missing')&&entries.length===4,'No match');
    const before=requests.length;
    const short={fo:'flog mekanikari hjá Atlantic Airways',da:'flymekaniker hos Atlantic Airways',en:'aircraft mechanic at Atlantic Airways'};
    send(short[lang]);
    await ready(company.answering);
    const modal=el('dialog.matching[open]');
    assert(modal?.querySelector('.presenter')&&modal.contains(input)&&!output.querySelector('.match-choice'),'Confirmation must appear on the mascot screen');
    assert(modal.querySelector('.match-name').textContent==='Atlantic Airways'&&requests.length===before+1,'Short introduction not matched');
    assert(modal.querySelector('.match-actions').getBoundingClientRect().bottom<=innerHeight,'Decision outside viewport');
    modal.querySelector('.curtain-controls button').click();
    await ready(()=>!active);
    assert(!modal.isConnected&&app.contains(input)&&input.value===short[lang]&&requests.length===before+1,'Stop should restore the introduction without a chat request');
    assert(document.documentElement.scrollWidth<=innerWidth,'Page overflow');
    return {view,lang,passed:true};
  }finally{window.fetch=original}
})()
