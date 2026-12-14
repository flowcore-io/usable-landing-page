// Keep the same mascot and modal mounted from lookup to the welcome reveal.
function receptionStage(){
  const lines=words.reception;
  const stage=node('dialog','','reception '+view+'-intro');
  const scene=node('div','','arrival');
  const presenter=node('div','','presenter');
  const friend=mascot.querySelector('.friend').cloneNode(true);
  friend.querySelector('svg')?.removeAttribute('id');
  const ribbon=node('div','','ribbon');
  for(let i=0;i<36;i++){
    const spark=node('i');
    spark.style.setProperty('--i',i);
    spark.style.setProperty('--rise',Math.sin(i*.14)*-52+(i%3-1)*12+'px');
    ribbon.append(spark);
  }
  const flipper=node('div','','flipper');
  presenter.append(friend,flipper);
  const message=node('div','','arrival-line');
  message.setAttribute('role','status');
  const title=node('div','','arrival-title');
  const name=lines[4].split(' ');
  title.append(node('span',name.slice(0,-1).join(' ')),node('b',name.at(-1)));
  scene.append(ribbon,presenter,message,title);
  const controls=node('div','','curtain-controls');
  const skip=button(lines[5]+'  →',null);
  const stop=button('■  '+lines[6],null);
  controls.append(stop,skip);
  stage.append(scene,controls,el('header .main-site').cloneNode(true));
  document.body.append(stage);
  stage.classList.toggle('paused',still());
  function close(){
    if(stage.open)stage.close();
    stage.remove();
  }
  // Reposition the existing character as the question and composer enter or leave.
  let motion;
  function position(){
    const before=presenter.getBoundingClientRect();
    return ()=>{
      motion?.cancel();
      if(still()||!before.width)return;
      const after=presenter.getBoundingClientRect();
      const x=before.left-after.left+(before.width-after.width)/2;
      const y=before.top-after.top+(before.height-after.height)/2;
      if(!after.width||Math.abs(x)+Math.abs(y)<1)return;
      motion=presenter.animate([
        {transform:`translate(${x}px,${y}px) scale(${before.width/after.width})`},
        {transform:'none'}
      ],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});
    };
  }
  return {stage,scene,stop,skip,message,close,position};
}

// The welcome can be dismissed at any time. It never delays the stream.
function receiveVisitor(researching,reception){
  if(still()||entries.length){reception?.close();return}
  const lines=words.reception;
  const curtain=reception||receptionStage();
  const {stage,stop,skip,message}=curtain;
  stage.setAttribute('aria-label',words.guide);
  message.textContent=researching?words.research:lines[0];
  if(!stage.open)stage.showModal();
  stage.oncancel=close;
  skip.onclick=close;
  stop.onclick=()=>{close();active?.abort()};
  if(reception){
    stage.classList.remove('matching','finding');
    stage.scrollTop=0;
    skip.focus({preventScroll:true});
    message.animate([{opacity:0},{opacity:1}],{duration:350});
  }
  let index=0,leaving=false,timeout;
  const interval=setInterval(()=>{
    if(index===3||leaving)return;
    message.textContent=lines[++index];
    message.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:490});
  },2600);
  function close(){
    clearInterval(interval);clearTimeout(timeout);
    motionPreference.removeEventListener('change',close);
    curtain.close();
  }
  function open(){
    if(leaving||!stage.open)return;
    leaving=true;
    clearInterval(interval);
    stop.hidden=true;
    stage.classList.add('offering');
    timeout=setTimeout(close,2950);
  }
  motionPreference.addEventListener('change',close);
  return {open,close};
}
