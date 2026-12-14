const symbols={
  note:'M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
  chat:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4v-4H2V6a2 2 0 0 1 2-2 M7 9h10 M7 13h6',
  people:'M10 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M1 20v-2a6 5 0 0 1 12 0v2 M15 14a6 5 0 0 1 8 5v1',
  link:'M10 14l4-4 M7 11l-2 2a4 4 0 1 0 6 6l3-3a4 4 0 0 0 0-6 M17 13l2-2a4 4 0 1 0-6-6l-3 3a4 4 0 0 0 0 6',
  check:'M21 12a9 9 0 1 1-9-9 M7 11l5 5 10-12',
  calendar:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h1 M13 14h2 M8 17h1',
  shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6z M8 12l3 3 5-6',
  idea:'M9 18h6 M10 21h4 M9 15C9 13 5 12 5 8a7 6 0 0 1 14 0c0 4-4 5-4 7Z',
  folder:'M2 5h8l2 3h10v12H2z M2 11h20'
};
function symbol(key) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('glyph');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',symbols[key]||symbols.note);
  svg.append(path);
  return svg;
}
function button(label,fn,cls){
  const b=node('button',label,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
function parts(r) {
  return r.items.map((text,i)=>({
    text, icon:r.icons?.[i]||['note','search','check','people'][i],
    label:r.labels?.[i]||words.section+' '+(i+1),
    example:r.examples?.[i],
    product:r.products?.[i]||(r.topic==='compare'?topics[i%3]:r.topic)
  }));
}
function stepQuery(step){
  return words.exploreStep+' — '+step.label+' · '+step.text;
}
function people(){
  const faces=node('div','','faces');
  for (const photo of document.querySelectorAll('#directory .team__portrait')){
    const face=photo.cloneNode(true);
    face.alt=photo.nextElementSibling?.textContent||'';
    faces.append(face);
  }
  return faces;
}
