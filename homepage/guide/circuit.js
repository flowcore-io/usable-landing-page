// Each stop belongs to the product the guide picked for that action.
// A visit changes the illustration, signpost, example and product destination together.
const buildings=[...document.querySelectorAll('.station')].map(b=>b.querySelector('svg'));
let playback;
window.stopRoute=()=>{clearTimeout(playback);playback=null};
window.drawGuide=(entry,mount)=>{
  window.stopRoute();
  const r=entry.result, steps=parts(r);
  const route=node('section','','route');
  const stops=node('div','','stops');
  stops.style.setProperty('--count',steps.length);
  const progress=node('div','','progress');
  const stage=node('div','','stage');
  const transport=node('div','','transport');
  const distance=node('span','','distance');
  const go=button('▶ '+words.go,()=>playback?pause():play(),'play');
  const back=button('←',()=>visit((entry.stage+steps.length-1)%steps.length));
  const next=button('→',()=>visit((entry.stage+1)%steps.length));
  back.setAttribute('aria-label',words.back);
  next.setAttribute('aria-label',words.forward);
  transport.append(go,back,distance,next);
  route.replaceChildren(stops,progress,stage,transport);
  mount.append(route);
  const signs=steps.map((s,i)=>{
    const stop=button('',()=>visit(i),'stop piece');
    const index=Math.min(topics.indexOf(s.product),2);
    stop.style.setProperty('--n',i);
    stop.dataset.product=index;
    const station=buildings[index].cloneNode(true);
    [...station.children].forEach((layer,n)=>layer.style.setProperty('--layer',n/station.childElementCount));
    const marker=node('span','','marker');
    marker.append(symbol(s.icon));
    const name=node('span','','sign');
    name.append(node('b','0'+(i+1)),node('span',s.label));
    stop.append(marker,station,name);
    stops.append(stop);
    return stop;
  });
  function pause(){
    window.stopRoute();
    go.textContent='▶ '+words.go;
    go.setAttribute('aria-pressed','false');
    route.classList.remove('playing');
  }
  function play(){
    pause();
    go.textContent='Ⅱ '+words.stop;
    go.setAttribute('aria-pressed','true');
    route.classList.add('playing');
    if(entry.stage===steps.length-1)visit(0,true);
    const tick=()=>{
      if(entry.stage===steps.length-1||!route.isConnected){pause();return}
      visit(entry.stage+1,true);
      playback=setTimeout(tick,4800);
    };
    playback=setTimeout(tick,4800);
  }
  function visit(i,automatic=false){
    if(!automatic)pause();
    entry.stage=i;
    const s=steps[i];
    signs.forEach((stop,n)=>stop.setAttribute('aria-pressed',String(i===n)));
    stops.style.setProperty('--offset',((i+.5)/steps.length*100)+'%');
    progress.style.setProperty('--distance',((i+1)/steps.length*100)+'%');
    distance.textContent='0'+(i+1)+' / 0'+steps.length;
    const copy=node('div','','step-content');
    copy.append(node('h3',s.text));
    if(s.example)copy.append(node('p',s.example));
    const actions=node('div','','destinations');
    actions.append(suggestion(words.again+' ↗',stepQuery(s)),link(r.kind==='people'?'contact':s.product));
    stage.replaceChildren(copy,actions);
  }
  visit(entry.stage||0);
};
