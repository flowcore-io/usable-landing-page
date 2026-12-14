module.exports=({host,intro,t,d,ask,answer,starters})=>`
<main><section class="interview">
  ${host}${intro}
  ${answer}${ask}${starters}
</section>
<section class="press">
  <article id="paper">
    <div class="imprint">${t.brief} <span>№ 01</span></div>
    <h2>${d.headline}</h2>
    <svg class="print-art" aria-hidden="true" viewBox="0 0 470 222" stroke="#06182b" stroke-width="2.5" stroke-linejoin="round">
      <defs><pattern id="hatch" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M1 0V5" stroke-width="2"/></pattern></defs>
      <g fill="none" stroke="#aeadad" stroke-width="1" stroke-dasharray="4 4"><path d="M48 204L410 4M42 24L414 207M224 4V219"/></g>
      <g fill="#347cbf"><path d="M45 153L199 81L339 144L186 219Z"/><path d="M45 153L45 144L186 209L339 134V144L186 219Z" fill="url(#hatch)"/></g>
      <path fill="#fff9ee" d="M45 144L199 72L339 134L186 209Z"/>
      <path fill="#fcaf2a" d="M81 113L228 44L363 104L216 176Z"/>
      <g class="sheet"><path fill="#fdfbf2" d="M122 77L265 7L398 65L254 137Z"/>
      <path stroke-width="5" d="M166 78L219 53M181 85L245 55M199 93L245 71"/>
      <ellipse cx="300" cy="52" rx="47" ry="22" fill="#347cbf"/><path stroke="white" fill="none" stroke-width="4" d="M273 53L293 61L327 43"/></g>
      <path fill="none" stroke-width="2" stroke-dasharray="5 4" d="M122 77V153M254 137V183M398 65V142"/>
      <g fill="#fcaf2a"><path d="M336 169L437 121L450 127L450 133L349 182L328 183Z"/><path fill="#fff9ee" d="M328 183L336 169L349 176V182Z"/><path d="M349 176L450 127M419 130L432 136V142"/></g>
    </svg>
    <small>${t.example}</small>
    <ol>${t.sample.map((s,i)=>`<li><b>0${i+1}</b>${s}</li>`).join('')}</ol>
    <div class="imprint"><span>Usable</span><span>✳</span></div>
  </article>
  <div id="tools" hidden><button id="save">${t.save} ↓</button><button id="print">${t.print} ↗</button></div>
</section></main><script defer src="/concepts/folio.js"></script>`;
