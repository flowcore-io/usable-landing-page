// Recognise explicit employment statements locally. Never use the full message
// as a directory query. Skip ambiguous roles, personal details and questions.
function employerName(value){
  const name=typeof value==='string'?value.trim():'';
  if(name.length<2||name.length>76||name.split(/\s+/).length>7)return '';
  const plain=name.replace(/(?:^|\s)(?:p\/f|a\/s|s\/pf)(?=\s|$)/giu,' Ltd');
  if(!/^[\p{L}][\p{L}\p{M}\d .&'’()-]*$/u.test(plain.trim())||/\d{5}|(?:\d[ -]?){6}/.test(name))return '';
  if(/\b(?:my|our|you|we|me|phone|email|contact|called|please|can|would|want|wanting|need|using|jeg|min|mit|eg|mín|address|password|token|secret|dob|live|feel|call|mail|salary|confidential|private|personal|hours|years|today|yesterday|currently|remotely|someone|number|name|boss|manager|telefon|adresse|privat|teldupost|bústaður)\b/iu.test(name))return '';
  if(/^(?:a|an|the|en|et|ein|eitt|eini|einum|home|work|me|myself|us|you|some|small|large|private|local|someone|another)(?:\s|$)/iu.test(name))return '';
  if(/^(?:tórshavn|klaksvík|danmark|københavn|denmark|føroyum|the faroe islands|finance|education|healthcare|public sector|government|customer service|operations|research|administration|undervisning|børnehave|børnehaven|skolen|sygehus|hospitalet|kommunen|kommununi|sjúkrahúsi|skúla|skúlanum|barnagarðinum|fíggjardeildini|skole|økonomi|school|preschool|kindergarten|hospital|retail|barnagarði|kontor|bank|software|marketing|sales|it|support|night|times|first|least|last|present|all)$/iu.test(name))return '';
  return name;
}
// Short introductions often omit the verb. Require a plausible occupational
// phrase so questions about a company or someone else's job stay in chat.
const shortIntro=/^([\p{L}\p{M}&-]+(?:\s+[\p{L}\p{M}&-]+){0,5})\s+(hjá|hos|at)\s+/iu;
function plausibleRole(role){
  if(/(?:^|\s)(?:eg|hann|hon|tey|vit|mín|mínir|hjá|við|um|er|eru|hvat|hvør|hvar|nær|hvussu|kanst|sig|veit|arbeiðir|han|hun|de|vi|min|hos|hvad|hvordan|hvem|kan|fortæl|arbejder|my|our|she|he|they|works|who|where|what|when|how|why|is|are|tell|look|looking|good|bad|great|meet|meeting|visit|kunde|kundi|former|previous|fyrrverandi|tidligere|previously|not|ikki|ikke|søki|søger|seeking|find|hiring)(?:\s|$)/iu.test(role))return;
  const last=role.split(/\s+/).at(-1);
  return /(?:stjóri|ari|ráðgevi|fulltrúi|fólk|maður|kvinna|frøðingur|smiður|tænasta|søla|marknaðarføring|bókhald|fíggjarstýring)$/iu.test(last)
    || /(?:mekaniker|direktør|ingeniør|medarbejder|leder|lærer|forsker|rådgiver|udvikler|sygeplejerske|bogholder|økonomi|tekniker)$/iu.test(last)
    || /^(?:pilot|mechanic|engineer|technician|officer|manager|director|developer|teacher|educator|accountant|analyst|assistant|administrator|designer|specialist|advisor|consultant|nurse|doctor|researcher|coordinator|supervisor|planner|sales|finance|support|operations|marketing|hr|it|kt|ceo|cfo|cto|coo)$/iu.test(last);
}
const employmentPatterns=[
  /(?:^|[\s,])i(?:’m|'m| am) (?:with|employed by|on staff at)\s+/iu,
  /(?:^|[\s,])i (?:teach|lecture|do research|practise|practice|volunteer) at\s+/iu,
  /(?:^|[\s,])(?:my (?:organisation|organization|institution|workplace|university|school) is|our (?:company|organisation|organization) is called)\s+/iu,
  /(?:^|[\s,])(?:jeg|og) (?:er ansat|arbejder|underviser|forsker)(?: som [^,.?!\n]{1,40}?)? (?:på|ved|i|hos|for)\s+/iu,
  /(?:^|[\s,])(?:eg|og) (?:eri í starvi|eri settur|eri sett|starvist|arbeiði|undirvísi|granski)(?: sum [^,.?!\n]{1,40}?)? (?:á|í|hjá|fyri|við)\s+/iu,
  /(?:^|[\s,])(?:i(?:’m|'m| am)?|and)\s+(?:work(?:ing)?|employed)\s+(?:at|for)\s+/iu,
  /(?:^|[\s,])(?:i(?:’m|'m| am)? |and )?work(?:ing)? (?:in|as) [^,.?!\n]{1,44}? (?:at|for)\s+/iu,
  /(?:^|[\s,])i(?:'m|’m| am) (?!looking|interested|curious|good|bad|not|trying|learning|thinking|great|terrible)[^,.?!\n]{1,40}? at\s+/iu,
  /(?:^|[\s,])i (?:run|manage|lead|head|handle|oversee) [^,.?!\n]{1,35}? at\s+/iu,
  /(?:^|[\s,])my (?:employer|company) is\s+/iu,
  /(?:^|[\s,])jeg (?:er|arbejder) [^,.?!\n]{1,44}? hos\s+/iu,
  /(?:^|[\s,])eg (?:eri|arbeiði) [^,.?!\n]{1,44}? hjá\s+/iu,
  shortIntro
];
function employer(question){
  if(/(?:do not|don't|don’t|never|skip|without|undlad|ikke|ikki|uttan) .{0,30}(?:look|search|research|check|find|use|slå|søg|leita|kanna|brúka)|(?:slå|søg|leita|kanna) (?:ikke|ikki)|(?:if|suppose|imagine|what if|hvis|um) (?:i|jeg|eg) /iu.test(question))return '';
  for(const pattern of employmentPatterns){
    const match=question.match(pattern);
    if(!match||pattern===shortIntro&&!plausibleRole(match[1]))continue;
    const tail=question.slice(match.index+match[0].length);
    const name=tail.split(/[,;!?\n]|\.(?:\s|$)|\s+(?:and|but|as|in|from|where|with|based|doing|since|on|for|here|how|who|so|what|that|to|now|trying|looking|og|í|við|á|sum|som|i|med|hvor|men|til|siden|hvussu|hvordan|–|—|-)\s+/iu)[0].replace(/^the (?=(?:university|college|school|bank|city|municipality|ministry|department|institute|hospital|national|royal)\b)/i,'');
    // The more general location prepositions also introduce ordinary job descriptions.
    if(/ (?:á|í|i|ved|på|við|with)\s+$/iu.test(match[0])&&!/^\p{Lu}/u.test(name)&&!/(?:universitet|kommuna|skúla|skole|hospital|ministeri|setur|sjúkrahús)/iu.test(name))continue;
    const valid=employerName(name);
    if(valid)return valid;
  }
  return '';
}
function correctedEmployer(reply){
  const stated=employer(reply);
  if(stated)return stated;
  const short=reply.replace(/^(?:no|nej|nei)[, ]+/iu,'').replace(/[.!]$/,'');
  if(!short.split(' ').every(word=>/^(?:[\p{Lu}\d][\p{L}\p{M}\d’'&-]*|&|of|the|and|kommuna|kommunu|kommune|P\/F|A\/S|S\/pf)$/u.test(word)))return '';
  if(/\b(?:yes|ja|já|no|nej|nei|thanks|actually|instead|just|please|continue|skip|use|focus|rather|tell|that|only|not|don’t|don't|tak|takk|brug|brúka|det|hetta|tað|i)\b/iu.test(short))return '';
  return employerName(short);
}

if(typeof module!=='undefined')module.exports={employer,employerName,correctedEmployer};

function companySource(site){
  return typeof site==='string'&&/^https:\/\/(?:[a-z0-9.-]+|www\.wikidata\.org\/wiki\/Q\d+|ror\.org\/0[a-z0-9]{8}|search\.gleif\.org\/#\/record\/[a-z0-9]{20})$/i.test(site);
}

// Keep the original introduction and its chapter while the visitor answers.
// Directory results never enter the chat until a visitor chooses one.
function companyPicker(){
  const t=words.company;
  let selection,pending;
  function clear(){
    selection=undefined;
    const tag=el('.company-current');
    if(tag)tag.replaceWith(...tag.querySelectorAll('.company-info'));
  }
  function choose(candidate,name){
    clear();
    if(!candidate)return;
    selection={...candidate,name};
  }
  function marker(container){
    if(!selection)return;
    const previous=el('.company-current');
    if(previous)previous.replaceWith(...previous.querySelectorAll('.company-info'));
    const tag=node('div','','company-current');
    const remove=button('×',clear);
    remove.title=t.remove;
    remove.setAttribute('aria-label',t.remove);
    const source=container.querySelector('.company-info');
    if(source)tag.append(source);else tag.textContent=selection.title;
    tag.append(remove);
    container.append(tag);
  }
  function respond(reply){
    if(!pending)return false;
    if(/^(yes|yeah|yep|correct|right|yes please|yes,? that[’']?s (us|right)|ja|ja,? det er os|já|ja,? tað eru vit)[. !]*$/iu.test(reply))pending.accept();
    else if(/^(no|nope|no thanks|skip|nej|nei)[. !]*$/iu.test(reply))pending.skip();
    else if(reply){
      const corrected=correctedEmployer(reply);
      if(corrected)pending.correct(corrected);
      else pending.skip(reply);
    }
    return true;
  }
  async function match(name,question,parent){
    const controller=active=new AbortController();
    const box=node('section','','match-choice');
    box.setAttribute('aria-live','polite');
    const form=el('#ask');
    const home=document.createComment('composer');
    form.before(home);
    const formButton=form.querySelector('button[type=submit]');
    const original=input.placeholder;
    input.value='';
    input.blur();
    resize();
    el('.retry-chapter')?.remove();
    const reception=receptionStage();
    const {stage,scene}=reception;
    stage.classList.add('matching');
    stage.setAttribute('aria-label',t.question);
    scene.append(box,form);
    const cancel=()=>controller.abort();
    reception.stop.onclick=cancel;
    stage.oncancel=e=>{e.preventDefault();cancel()};
    stage.showModal();
    let decision,move;
    try{
      while(true){
        formButton.setAttribute('aria-label',words.stop);
        const searching=box.childElementCount?reception.position():null;
        stage.classList.add('finding');
        input.readOnly=true;
        box.replaceChildren(node('p',t.searching+' '+name+'…','match-label'));
        stage.scrollTop=0;
        searching?.();
        const response=await fetch('/guide/company',{method:'POST',signal:controller.signal,
          headers:{'Content-Type':'application/json'},body:JSON.stringify({name,channel,lang:document.documentElement.lang})});
        if(!response.ok)break;
        const {choices}=await response.json();
        controller.signal.throwIfAborted();
        if(!choices?.length)break;
        formButton.setAttribute('aria-label',words.send);
        input.readOnly=false;
        input.placeholder=t.reply;
        input.setAttribute('aria-label',t.reply);
        decision=await new Promise(resolve=>{
          controller.signal.onabort=()=>resolve({});
          function present(index){
            const settle=reception.position();
            stage.classList.remove('finding');
            const candidate=choices[index];
            const details=node('p',candidate.description,'match-description');
            if(companySource(candidate.site)){
              const source=node('a',(candidate.qid?'Wikidata':candidate.registry||new URL(candidate.site).hostname)+' ↗');
              source.href=candidate.site;source.rel='noopener noreferrer';source.target='_blank';
              details.append(source);
              if(companySource(candidate.directory)){
                const record=node('a','ROR ↗');
                record.href=candidate.directory;record.rel='noopener noreferrer';record.target='_blank';
                details.append(record);
              }
            }
            pending={accept:()=>resolve({candidate}),skip:extra=>resolve({extra}),correct:name=>resolve({name})};
            const actions=node('div','','match-actions');
            actions.append(button(t.yes,pending.accept),button(t.no,()=>pending.skip()));
            if(choices.length>1)actions.append(button(t.next+' →',()=>present((index+1)%choices.length)));
            const title=node('h2',candidate.title,'match-name');
            box.replaceChildren(node('span',t.question,'match-label'),title,details,node('p',t.reason,'match-reason'),actions);
            if(!still())title.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380});
            stage.scrollTop=0;
            settle();
            actions.firstChild.focus({preventScroll:true});
          }
          present(0);
        });
        pending=null;
        if(!decision.name)break;
        const updated=question.replaceAll(name,()=>decision.name);
        if(updated.length>900){decision=null;break}
        question=updated;
        name=decision.name;
        decision=null;
        input.value='';
        resize();
      }
    }catch{
      // Unavailable directory. Continue using only what the visitor does.
    }finally{
      pending=null;
      active=null;
      controller.signal.onabort=null;
      move=reception.position();
      home.replaceWith(form);
      box.remove();
      formButton.setAttribute('aria-label',words.send);
      input.readOnly=false;
      input.placeholder=original;
      input.setAttribute('aria-label',original);
    }
    if(controller.signal.aborted){
      reception.close();
      if(!entries.length&&guideHome)return location.replace(guideHome);
      input.value=question;resize();input.focus();return;
    }
    choose(decision?.candidate,name);
    if(!decision?.candidate)question=[question.replaceAll(name,t.omit),decision?.extra].filter(Boolean).join(' ').slice(0,900);
    const answer=ask(question,undefined,parent,reception);
    if(stage.open)move();
    return answer;
  }
  function submit(){
    const question=input.value.trim();
    if(!question||respond(question)||active)return;
    const parent=visibleChapter();
    const name=employer(question);
    if(name&&name.toLowerCase()!==selection?.name.toLowerCase())return match(name,question,parent);
    return ask(question,undefined,parent);
  }
  return {submit,clear,marker,selected:()=>selection?.id,answering:()=>!!pending};
}
