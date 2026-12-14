// Draw three stations in their own local isometric coordinates.
function station(i){
 const colors=[['#ffd789','#fcaf2a','#bd7200'],['#b5dfff','#347cbf','#194874'],['#fbfaf7','#95c9f6','#347cbf']];
 const paper=['#ffffea','#d4e7de','#80a7a3'];
 const base=['#214e7b','#0a2440','#06182b'];
 const glass=['#347cbf','#1a4165','#0a2440'];
 const palette=colors[i];
 function slab(x,y,w,h,c){
   const a=w/2,b=w/4;
   return `<g transform="translate(${x} ${y})"><path fill="${c[1]}" d="M-${a} 0L0 ${b}V${b+h}L-${a} ${h}Z"/><path fill="${c[2]}" d="M${a} 0L0 ${b}V${b+h}L${a} ${h}Z"/><path fill="${c[0]}" d="M0 -${b}L${a} 0L0 ${b}L-${a} 0Z"/></g>`;
 }
 function tree(x,y,h){
   return `<g transform="translate(${x} ${y})"><ellipse cy="3" rx="9" ry="4" fill="#133c3d" stroke="none"/><path d="M0 0v-16" stroke-width="3"/><path fill="#609ed4" d="M-10 -9L0 -${h}L10 -9L0 -4Z"/><path fill="#347cbf" d="M0 -4V-${h}L10 -9Z" stroke="none"/></g>`;
 }
 let art=slab(180,203,314,25,base)+slab(180,199,314,6,palette)+slab(180,191,314,8,base);
 art+=tree(64,192,45)+tree(84,180,55)+tree(290,187,46);
 if(i===0){
  for(let j=0;j<4;j++){
    const y=186-31*j;
    art+=slab(178,y,188,8,paper)+slab(178,y-25,168,25,glass);
    for(let k=-3;k<=3;k++)art+=slab(178+k*19,y+13-Math.abs(k)*9.5,9,21,palette);
  }
  art+=slab(178,65,196,9,palette)+slab(178,57,126,9,glass)+slab(178,53,106,5,paper);
  for(let j=-2;j<=2;j++)art+=`<path d="M${145+j*8} ${64+j*4}l58 -29" stroke="#0a2440" stroke-width="2"/>`;
 }else if(i===1){
   art+=slab(177,179,189,17,paper)+slab(177,165,160,14,glass)+slab(177,160,159,5,palette);
   for(let j=0;j<7;j++)art+=slab(177,147-13*j,102,14,glass)+slab(177,147-13*j,110,5,j%2?base:palette);
   art+=slab(177,43,125,25,palette)+slab(177,36,82,6,paper);
   art+='<path d="M177 36V6" stroke="#e7fff5" stroke-width="3"/><circle cx="177" cy="7" r="6" fill="#fff"/>';
   for(const [x,y] of [[111,132],[245,117]])art+=`<g class="antenna" transform="translate(${x} ${y})"><path fill="#fff" d="M-29 -38q0 -8 9 -8h39q9 0 9 8v20q0 8-9 8H2L-9 0v-10H-20q-9 0-9 -8Z"/><path stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10" d="M-11 -28h25"/></g>`;
 }else{
   art+=slab(178,188,203,10,paper);
   for(let j=0;j<8;j++)art+=slab(132+j*14,182-j*14,80,18,j%2?palette:paper);
   art+=slab(231,67,89,110,glass)+slab(231,64,101,9,palette);
   art+='<g fill="#fff5de"><path d="M91 80L179 124V190L91 146Z"/><path d="M91 80L99 76L187 120L179 124Z"/><path fill="#fcaf2a" d="M179 124L187 120V186L179 190Z"/></g><path stroke="#d77f0b" stroke-width="6" fill="none" d="M104 138l22 -10 16 14 22 -11"/>';
   for(let j=0;j<3;j++)art+=slab(144+j*28,206+j*8,21,20,palette);
 }
 art+=tree(264,220,50)+tree(285,207,39)+tree(101,221,39);
 return `<svg viewBox="0 -8 360 328" fill="none" stroke="#06182b" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true">${art}</svg>`;
}
module.exports=({host,intro,t,d,ask,answer,starters})=>`<main>
  ${host}
  <section class="world" aria-label="${t.map}">
    <svg class="track" viewBox="0 0 1200 440" aria-hidden="true">
    <defs><path id="rail" d="M-20 158L213 274 602 80 987 274 1220 158M210 274L523 430Q600 468 677 430L987 274"/></defs>
    <g fill="none"><use href="#rail" stroke="#347cbf" stroke-width="13" opacity=".24"/><use href="#rail" stroke="#0a2440" stroke-width="9"/><use href="#rail" stroke="#fcaf2a" stroke-width="3" stroke-dasharray="5 12" class="stream"/></g></svg>
    ${d.product.map((p,i)=>`<button class="station" data-ask="${p.title}">${station(i)}<span><b>0${i+1}</b> ${p.title} ↗</span></button>`).join('')}
  </section>
  <div class="control">${intro}${answer}

  ${ask}${starters}</div>
</main><script defer src="/concepts/circuit.js"></script>`;
