const products=['Usable Chat','Usable Memory','Flowcore'];
const paths=[
 'M3 9h18L12 3 3 9ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 'M3 15v-3a9 9 0 0 1 18 0v3m-18 0v-2h4v6H5q-2 0-2-4Zm18 0v-2h-4v6h2q2 0 2-4Zm-2 4q0 3-7 3',
 'M4 5h6v5H4zm10 9h6v5h-6zM7 10v7h7m0-10h6m-3-3v6',
 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16'
];
const copy={
 en:{guide:'Business guide',greeting:'Your Usable AI guide',title:'Where could AI <em>help your team?</em>',sub:'Tell me about your work. I’ll show you where Usable could help in a typical day.',ask:'I work at…',examples:'Examples and preferences',topics:'Products',backToChat:'Back to chat',teams:'Explore by team',teamNames:['Finance','Customer service','Operations','IT & development'],questions:['I work in finance','I lead a customer service team','I manage operations','I work in IT and development'],prompt:'Show me how this page uses Usable Chat and how my team could build a similar guide.',memory:'Show how Usable Memory can give a team answers with sources, using this guide as an example.',flow:'Show how Flowcore could explain a change in an order, step by step.'},
 da:{guide:'Erhvervsguide',greeting:'Din AI-guide hos Usable',title:'Hvor kan AI <em>hjælpe dit team?</em>',sub:'Fortæl mig om dit arbejde. Så viser jeg dig, hvordan Usable kan hjælpe i hverdagen.',ask:'Jeg arbejder hos…',examples:'Eksempler og indstillinger',topics:'Produkter',backToChat:'Tilbage til chatten',teams:'Vælg et område',teamNames:['Økonomi','Kundeservice','Drift','IT og udvikling'],questions:['Jeg arbejder med økonomi','Jeg leder et kundeserviceteam','Jeg står for driften','Jeg arbejder med IT og udvikling'],prompt:'Vis, hvordan siden bruger Usable Chat, og hvordan vi kan bygge en lignende guide.',memory:'Brug guiden her til at vise, hvordan Usable Memory kan give os svar med kilder.',flow:'Vis trin for trin, hvordan Flowcore kan forklare en ændring i en ordre.'},
 fo:{guide:'Vinnuvegvísari',greeting:'Tín vitlíkisvegvísi hjá Usable',title:'Hvussu kann vitlíki <em>hjálpa tykkum?</em>',sub:'Sig mær frá tínum arbeiði. So vísi eg tær, hvussu Usable kann hjálpa í gerandisdegnum.',ask:'Eg arbeiði hjá…',examples:'Dømi og stillingar',topics:'Vørur',backToChat:'Aftur til kjattið',teams:'Vel arbeiðsøki',teamNames:['Fíggjarviðurskifti','Kundatænasta','Rakstur','KT og menning'],questions:['Eg arbeiði við fíggjarviðurskiftum','Eg leiði kundatænastuna','Eg havi ábyrgd av rakstrinum','Eg arbeiði við KT og menning'],prompt:'Vís mær, hvussu henda síðan brúkar Usable Chat, og hvussu vit kunnu gera ein líknandi vegvísa.',memory:'Brúka henda vegvísan til at vísa, hvussu Usable Memory kann geva okkum svar við keldum.',flow:'Vís stig fyri stig, hvussu Flowcore kann greiða frá einari broyting í einari bílegging.'}
};
function ripples(){
 return `<svg class="plates" aria-hidden="true" viewBox="0 0 600 500">
 <defs>
 <radialGradient id="pool"><stop stop-color="#2565a1" stop-opacity=".28"/><stop offset="1" stop-color="#347cbf" stop-opacity="0"/></radialGradient>
 <linearGradient id="rim" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#9cc9ef"/><stop offset="1" stop-color="#fff"/></linearGradient>
 </defs>
 <ellipse cx="300" cy="388" rx="192" ry="45" fill="url(#pool)"/>
 <g stroke="url(#rim)" stroke-width="2" fill="none">
 <ellipse cx="300" cy="388" rx="180" ry="45"/>
 <ellipse cx="300" cy="388" rx="241" ry="63" opacity=".78"/>
 <ellipse cx="300" cy="388" rx="298" ry="82" opacity=".42"/>
 </g></svg>`;
}
module.exports=({host,intro,composer,experience,answer,t,d})=>{
 const labels=products.map((name,i)=>`<button data-dismiss data-ask="${[t.prompt,t.memory,t.flow][i]}"><img src="/assets/home/media-kit/icons/${['chat','memory','flowcore'][i]}-colour.svg" alt="">${name}</button>`).join('');
 return `<main><div class="brief-start">${intro}${answer}<div class="composer">${composer}</div>
 <button class="brief-options" data-open="brief-options" aria-haspopup="dialog">${t.examples} <span aria-hidden="true">＋</span></button></div>
 <div class="model">${ripples()}${host}</div></main>
 <dialog id="brief-options" aria-labelledby="brief-options-title">
 <button class="close" data-dismiss aria-label="${d.close}">×</button>
 <h2 id="brief-options-title">${t.examples}</h2>
 <h3>${t.experienceLabel}</h3>${experience}
 <h3>${t.teams}</h3>
 <div class="starters">${t.questions.map((q,i)=>`<button data-dismiss data-ask="${q}"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg>${t.teamNames[i]}</button>`).join('')}</div>
 <h3>${t.topics}</h3><div class="starters">${labels}</div>
 <button class="back" data-dismiss>${t.backToChat}</button>
 </dialog>`;
};
module.exports.copy=copy;
