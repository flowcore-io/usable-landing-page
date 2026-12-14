window.drawGuide=entry=>{
  const r=entry.result, sheet=el('#paper'), tools=el('#tools');
  const heading=sheet.querySelector('h2'),list=sheet.querySelector('ol'),count=sheet.querySelector('small');
  const rows=entry.rows??=parts(r).map(s=>({...s,draft:s.example||s.text,checklist:s.text,checked:false}));
  entry.mode??=r.kind==='draft'||r.layout?.includes('brief')?'draft':'checklist';
  entry.name??=r.title;
  sheet.querySelector('.imprint span').textContent='№ '+String(entries.indexOf(entry)+1).padStart(2,'0');
  heading.textContent=entry.name;
  let editing=false;
  const edits=node('div','','edit-bar');
  const actions=node('div','','paper-tabs');
  const edit=button(words.edit,toggleEdit,'edit');
  for(const mode of ['checklist','draft']){
    const tab=button(words[mode],()=>{
      if(editing)toggleEdit();
      entry.mode=mode;
      render();
    });
    tab.dataset.mode=mode;
    actions.append(tab);
  }
  actions.append(edit);
  sheet.querySelector('.paper-tabs')?.remove();
  count.before(actions);
  const add=button('+ '+words.add,()=>{
    rows.push({label:words.section+' '+(rows.length+1),checklist:'',draft:'',checked:false,icon:'note'});
    render();
    list.querySelector('li:last-child textarea').focus();
  });
  edits.append(add);
  sheet.querySelector('.edit-bar')?.remove();
  list.after(edits);
  function toggleEdit(){
    editing=!editing;
    edit.textContent=editing?words.done:words.edit;
    if(!editing)entry.name=heading.querySelector('input').value.trim()||entry.name;
    render();
    if(editing)list.querySelector('textarea').focus();
  }
  function updateProgress(){
    const n=rows.filter(s=>s.checked).length;
    count.textContent=entry.mode==='draft'?words.wording:n+' / '+rows.length+' · '+words.done;
    count.style.setProperty('--complete',(100*n/rows.length)+'%');
    sheet.classList.toggle('complete',n===rows.length&&entry.mode==='checklist');
  }
  function render(){
    sheet.dataset.mode=entry.mode;
    sheet.classList.toggle('editing',editing);
    for(const tab of actions.querySelectorAll('[data-mode]'))tab.setAttribute('aria-pressed',String(tab.dataset.mode===entry.mode));
    if(editing){
      const title=node('input');
      title.value=entry.name;
      title.maxLength=100;
      title.setAttribute('aria-label',words.brief);
      title.oninput=()=>{entry.name=title.value.trim()||r.title};
      heading.replaceChildren(title);
    }else heading.textContent=entry.name;
    list.replaceChildren();
    edits.hidden=!editing;
    add.disabled=rows.length>=10;
    rows.forEach((s,i)=>{
      const row=node('li');
      row.style.setProperty('--i',i);
      if(editing){
        const field=node('textarea');
        field.setAttribute('aria-label',words.section+' '+(i+1));
        field.value=s[entry.mode];
        field.maxLength=400;
        field.oninput=()=>{s[entry.mode]=field.value};
        const move=button('↑',()=>{rows.splice(i,1);rows.splice(i-1,0,s);render();list.children[i-1].querySelector('textarea').focus()});
        move.disabled=i===0;
        move.setAttribute('aria-label',words.up+' '+(i+1));
        const remove=button('×',()=>{rows.splice(i,1);render();list.children[Math.min(i,rows.length-1)].querySelector('textarea').focus()});
        remove.disabled=rows.length===1;
        remove.setAttribute('aria-label',words.remove+' '+(i+1));
        row.append(field,move,remove);
      }else if(entry.mode==='checklist'){
        const label=node('label'),check=node('input');
        check.type='checkbox';
        check.checked=s.checked;
        check.onchange=()=>{s.checked=check.checked;updateProgress()};
        label.append(check,node('span',s.checklist||s.draft));
        row.append(label);
      }else{
        row.append(symbol(s.icon),node('span',s.draft||s.checklist));
      }
      list.append(row);
    });
    updateProgress();
  }
  render();
  tools.hidden=false;
  el('#print').onclick=()=>{if(editing)toggleEdit();window.print()};
  el('#save').onclick=()=>{
    const notes=rows.map(s=>entry.mode==='checklist'?(s.checked?'[x] ':'[ ] ')+(s.checklist||s.draft):s.draft||s.checklist);
    const text=[entry.name,...notes,'Usable'].join('\n\n');
    const a=node('a');
    a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    a.download='Usable-'+document.documentElement.lang+'.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
};
