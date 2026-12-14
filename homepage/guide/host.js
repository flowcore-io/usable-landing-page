// Project a tilted, rippling disk into a small transparent canvas behind the mascot.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function still(){return motionPreference.matches || document.querySelector('.guide').classList.contains('paused')}
function lightField(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const stars=Array.from({length:1550},(_,i)=>({
    angle:Math.random()*Math.PI*2, speed:.17+Math.random()*.19,
    radius:.56+Math.pow(Math.random(),2)*.4, depth:Math.random()-.5,
    size:i%51===0?1.85:Math.random()*.96+.35
  }));
  const palette=['#347cbf','#fbfaf7','#93cafb','#fcaf2a'];
  const host=canvas.parentElement;
  let frame,last=0,clock=0,energy=0,inView=true;
  function paint(now){
    frame=0;
    const idle=still();
    if(!idle && inView && !document.hidden && canvas.offsetWidth)frame=requestAnimationFrame(paint);
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    energy+=(Number(host.closest('.waiting')!==null)-energy)*dt*3;
    clock+=dt*(1+energy*1.8);
    ctx.clearRect(0,0,660,400);
    ctx.save();
    ctx.translate(330,241);
    ctx.rotate(-.12+.05*Math.sin(clock*.54));
    ctx.globalCompositeOperation='lighter';
    for(let j=0;j<4;j++){
      ctx.fillStyle=palette[j];
      for(let i=j;i<stars.length;i+=4){
        const s=stars[i],a=s.angle+clock*s.speed;
        const z=Math.sin(a),r=s.radius*279;
        const x=r*Math.cos(a),y=z*r*.28+18*Math.sin(3*a+clock+j*.26)+s.depth*(r-140)*.6;
        const size=s.size*(1.6+z*.5);
        ctx.globalAlpha=.52+.32*Math.sin(a*6+clock);
        ctx.fillRect(x,y,size,size);
        if(s.size>1.8){
          ctx.globalAlpha=.18;
          ctx.fillRect(x-size*2,y,size*5,1);
          ctx.fillRect(x,y-size*2,1,size*5);
        }
      }
    }
    ctx.restore();
  }
  function refresh(){
    cancelAnimationFrame(frame);
    paint(performance.now());
  }
  canvas.width=990;canvas.height=600;
  ctx.scale(1.5,1.5);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(host);
  document.addEventListener('visibilitychange',refresh);
  motionPreference.addEventListener('change',refresh);
  refresh();
  return refresh;
}
const skyCanvas=document.querySelector('.host canvas');
const refreshField=skyCanvas && lightField(skyCanvas);
document.querySelector('.motion').onclick=e=>{
  const pause=app.classList.toggle('paused');
  e.currentTarget.setAttribute('aria-label',pause?words.resume:words.pause);
  e.currentTarget.textContent=pause?'▶':'Ⅱ';
  refreshField?.();
  if(pause){
    el('.play[aria-pressed=true]')?.click();
    app.getAnimations({subtree:true}).forEach(a=>{
      if(Number.isFinite(a.effect.getComputedTiming().endTime))a.finish();
    });
  }
  const replay=el('.rerun');
  if(replay)replay.hidden=pause||!!active;

};
