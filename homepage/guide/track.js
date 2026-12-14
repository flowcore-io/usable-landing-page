// Resolve model waypoints against actual reflowed sections, including a single column on phones.
function guideTrack(hero,sections){
  const traveller=node('div','','traveller');
  const face=mascot.querySelector('.friend').cloneNode(true);
  face.querySelector('svg')?.removeAttribute('id');
  const mood=node('span','','mood');
  traveller.append(face,mood);
  traveller.setAttribute('aria-hidden','true');
  traveller.hidden=true;
  document.body.append(traveller);
  const stops=[];
  const composer=el('#ask');
  let frame=0,previous=-1;
  function draw(){
    frame=0;
    const start=hero.getBoundingClientRect();
    const narrow=innerWidth<=780;
    const size=narrow?39:Math.min(112,innerWidth*.068);
    const top=innerHeight*.26;
    const visible=stops.length&&!still()&&start.bottom<80&&(!app.classList.contains('site')||(!narrow&&sections.getBoundingClientRect().left>size+16));
    traveller.hidden=!visible;
    const docked=visible&&narrow;
    if(docked!==composer.classList.contains('docked'))composer.classList.toggle('docked',docked);
    if(!visible){previous=-1;return}
    const left=sections.getBoundingClientRect().left;
    const rail=Math.max(6,(left-size)/2);
    const points=stops.map(({element,guide})=>{
      const rect=element.getBoundingClientRect();
      return {y:rect.top+rect.height*.25,guide};
    });
    let index=0;
    const line=innerHeight*.49;
    while(index+1<points.length && points[index+1].y<line)index++;
    const a=points[index],b=points[index+1]||a;
    const ratio=Math.max(0,Math.min(1,(line-a.y)/Math.max(b.y-a.y,1)));
    const mix=ratio*ratio*(3-2*ratio);
    const location=p=>{
      const x=p.guide[0]==='left'?rail:innerWidth-rail-size;
      const y=top+({high:0,middle:.16,low:.32}[p.guide[1]])*innerHeight;
      return [x,y];
    };
    const [x,y]=location(a),[tx,ty]=location(b);
    // Cross between rails above the reading area. Dip back down on the next beat.
    const arc=x===tx?0:Math.sin(mix*Math.PI);
    // Keep a crossing transient, even if scrolling stops midway.
    const horizontal=x===tx?x:mix<.5?x:tx;
    const posY=Math.max(7,y+(ty-y)*mix-arc*(Math.max(y,ty)+size*.4));
    traveller.style.width=size+'px';
    if(narrow){
      const rect=composer.getBoundingClientRect();
      traveller.style.transform='translate3d('+(rect.left+11)+'px,'+(rect.top+rect.height/2-size*.45)+'px,0)';
    }else traveller.style.transform='translate3d('+horizontal+'px,'+posY+'px,0) scale('+(1-arc*.32)+')';
    const activeIndex=mix>.5&&index+1<stops.length?index+1:index;
    if(previous!==activeIndex){
      const [side,,expression,action]=stops[activeIndex].guide;
      traveller.dataset.side=side;
      traveller.dataset.expression=expression;
      mood.textContent={curious:'?',thinking:'···',excited:'✦',happy:'✓'}[expression];
      reactToWork(action,face);
      if(previous<0)traveller.animate([{opacity:0},{opacity:1}],{duration:360});
      previous=activeIndex;
    }
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw)}
  const resize=new ResizeObserver(request);
  resize.observe(sections);resize.observe(composer);
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request);
  motionPreference.addEventListener('change',request);
  const watch=new MutationObserver(request);
  watch.observe(app,{attributes:true,attributeFilter:['class']});
  return {
    mark(){return stops.length},
    rollback(mark){stops.length=mark;previous=-1;request()},
    add(element,guide){stops.push({element,guide});request()},
    clear(){
      removeEventListener('scroll',request);
      removeEventListener('resize',request);
      motionPreference.removeEventListener('change',request);
      composer.classList.remove('docked');
      resize.disconnect();watch.disconnect();cancelAnimationFrame(frame);traveller.remove();
    }
  };
}
