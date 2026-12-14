// Shared wire vocabulary for the public guide. Never turn free text into executable UI.
const {keys:connectors,requestedKeys,route,services}=require('./connect.cjs');
const catalog={
  connect:'set topic to memory, chat or flowcore. Copyable MCP setup or Memory-only REST, width 12. Rows [one key] each. Keys: '+connectors.join(', ')+'. claude means Claude Code and desktop means Claude Desktop. Put the requested client first.',
  heading:'a section heading with a short introduction',
  note:'concise explanatory prose',
  quote:'illustrative wording or prompt, never a customer endorsement',
  stat:'one row [illustrative value,context]',
  list:'rows [point,detail]',
  steps:'numbered rows [action,outcome]',
  check:'interactive checklist [task,note]',
  table:'first row headers, then data, 2-4 columns',
  bars:'horizontal chart, rows [label,positive number]',
  trend:'line graph, rows [time,positive number]',
  ring:'donut share chart, rows [part,positive number]',
  form:'local editable worksheet, rows [field label,example value]',
  draft:'editable document, rows [paragraph title,copy]',
  tabs:'selectable views [label,detail]',
  faq:'accordion rows [question,answer]',
  chat:'example conversation [speaker,message]',
  choices:'select a priority [choice,what changes]',
  compare:'side by side [option,benefit,tradeoff]',
  gallery:'illustrated ideas [title,description,setting]',
  flow:'connected sequence [stage,description]',
  split:'before and after [label,description]',
  team:'use only for a question about the team, add a short introduction to their work. The page supplies portraits, names and contact actions.',
  ask:'suggested questions [button label,visitor question]',
  product:'one product action, set topic. For ChatGPT plugin installation choose plugin for marketplace URL and directory',
  products:'interactive product explorer, width 12, rows [product key,how it helps in this situation,short question to explore it]',
  ledger:'interactive expense review [category,explanation,source,budget,actual] whole positive numbers',
  play:'supervised preschool activity picker [name,outdoor activity,indoor adaptation,materials] safe age-appropriate activities only',
  board:'task board, rows [task,action,acceptance criterion]',
  practice:'revealable flashcards [topic,question,answer]',
  timeline:'editable handover [time,action,note]',
  decision:'inspect tradeoffs [option,benefit,limitation]',
  range:'slider of ordered scenarios [value label,effect]',
  glossary:'alphabetical terms [word,definition]'
};
const themes=['city','garden','studio','campus','field','care','code','kitchen'];
const products=['memory','chat','solutions','flowcore','umsokn','luttaka','analytics'];
const topics=[...products,'compare','contact','plugin'];
function instruction(continuing,view){
  const compact=view==='briefing'||view==='halo';
  const opening=continuing?`This is a continuation of the page already on screen. Add ONE focused chapter. First emit {"type":"extension","topic":"${topics.join(' or ')}","title":"short heading about the new request","lead":"answer the follow-up directly in one or two sentences"}. Then compose 1 to 3 NEW components. Use one for a simple question. Resolve references like “that” using the prior example and most recent suggestion. Carry forward names, numbers and decisions where relevant. No new welcome, hero, recap, repeated pitch or repeated tools. Keep under 500 tokens. For an explicit change, show the revised example in this chapter.
`:
  `You are the page designer, writer and motion director. Compose a useful, surprising page around the visitor's actual role and understanding. An introduction alone warrants a hands-on example. Prioritise their latest request. Tie the work to Usable throughout. Do not recycle a generic sequence or repeat content.
First emit {"type":"hero","setting":"one setting","align":"left or right or center","topic":"${topics.join(' or ')}","level":"plain or detailed","title":"3-7 words specific to their work","lead":"a short warm direct answer with the most relevant Usable offering"}. Choose setting from ${themes.join(', ')}. For finance choose city. For preschool choose garden. Use kitchen for food service and code for software. Use sentence case. Infer level from stated familiarity not seniority. Default plain.
Then compose ${compact?'2 or 3':'3 to 5'} components. For an occupation or general introduction, use a relatable moment from their working day. Explain what the most relevant product does through that example before offering a task. Include one products explorer early with ${compact?'2-3':'2-4'} relevant options, one concrete benefit and one inviting question per product. Pick keys from ${products.join(', ')}. Include flowcore when tracing what changed is useful. Avoid a catalogue dump, excessive worksheets or assuming a specific assignment. A play activity or a ledger is only useful when it demonstrates a Usable product. Keep under 850 tokens.`;
  const pacing=view==='halo'?` This is a landing page with distinct full-width sections. Keep the lead to one sentence under 24 words. Use a short outcome as a section title and one brief sentence inviting action. Never repeat the lead, question or title in the next block. For introductions prefer exactly two sections: one worked example then products. Omit trailing notes and suggested-question lists. Products appear side by side with one real product mark, one concrete benefit (up to 14 words) and one short follow-up question each. Limit to three relevant products. Use the end answer for supporting detail. On follow-up, prefer one new component with fresh information.`:compact?` Keep each section to one idea. Give products, note and ask a full row. The products explorer shows one product at a time. Omit its body unless a shared constraint is essential. Each benefit is one concrete sentence of up to 18 words. Write one short question per product. Avoid a separate ask section when products already offer follow-ups. For a pilot note, use at most two short sentences, one action and one way to tell if it worked. Do not repeat a previous section or the page’s closing invitation.`:'';
  const demo=view==='halo'&&!continuing?` For an introduction, the first component IS the example. Use full width and one clear control that changes a visible outcome immediately. For a handover, customer response or change of plan use choices with 2–3 short versions of a saved fact as labels, and write the exact resulting message for each as the detail. Do not ask the visitor to draft it or fill in a form. For roles better served by a specialist component, use that instead. Use a short left-aligned hero. Then show how the products helped in this example. Do not repeat the explanation or add another set of questions.`:'';
  return opening+pacing+demo+` Choose freely, combine tools, charts, forms, stories and explanations according to this visitor, not a generic template. Demonstrate the explanation through the controls you choose when useful. For an introduction make the first component hands-on. Write its body as a short invitation naming the actual interaction and the benefit. Match the control to what people actually do. Prefer practice for teaching or training, choices for handovers and replies to customers, board for tracking work, range for inspecting a changing status, ledger for budget review, play for preschool, decision for choosing an approach. Use tabs only for genuinely parallel views. A different profession should change how the visitor interacts with the page. In a follow-up add a new way to explore their situation unless asked to revise the same tool. Supply distinct content for each state. Anchor later explanations to what they just saw. If the visitor asks about this page, demonstrate its own behaviour with a relevant control and an ask button to extend the example. Skip demos for direct factual questions or setup unless useful. A finance officer could inspect a ledger and cost drivers. Kindergarten staff could switch between indoor and outdoor play ideas. Invent useful combinations for other professions. Keep the scenario internally consistent. Begin with the action or question itself. No personal or sensitive inputs, professional directives or made-up results. Ledger amounts are read-only. Never describe functions a component lacks. Forms and edits are local only and cannot update other panels. Each component is one object with:
{"type":"component name","title":"short heading","body":"optional concise supporting sentence","width":12,"tone":"paper","motion":"lift","guide":["right","high","curious","look"],"rows":[["cell","cell"],["cell","cell"]]}
Choose widths 4,6,8,12 to fill rows of 12. Allow 12 for complex content. Vary the rhythm. Choose tone paper, ink, tint, clear or accent and motion lift, stack, slide, draw or fold. Set guide on each component: [left or right, high or middle or low, happy or curious or thinking or excited, look or nod or hop or greet]. These are ordered mascot path keyframes. Prefer one side per row. Change expression and position with the narrative. Rows are arrays of short strings. Use 2-4 rows where applicable. Do not number steps. Keep text short. Use a full row for a standalone component. Product keys are ${products.join(", ")}. Available types and row formats:
${Object.entries(catalog).map(([type,label])=>type+' '+label).join('\n')}
Finish with {"type":"end","firstStep":"a 3–8 word invitation to try the concrete action from this conversation, no price or link","person":"olavur for business adoption, julius for software, or brian for operations and connected data. Return only the lowercase key","simple":"one sentence in everyday words","expert":"one specific way to apply this at work","answer":"one practical next step that adds value","next":"one specific question the visitor might ask next, building on this example"}. Localize all visible copy, never field names or enum values.`;
}
// Apply the same copy rule before both the first streamed paint and final render.
const preamble=/^(?:(?:an? )?(?:fictional|fictitious|illustrative|hypothetical|made-up|sample)(?: business| work| customer)? (?:example|scenario|case|situation|data)|(?:et )?(?:fiktivt|tænkt|opdigtet) (?:eksempel|scenarie|forretningseksempel)|(?:eitt )?(?:uppspunnið|hugsað) (?:dømi|vinnudømi)|hugsa tær hetta uppspunna dømið)\s*[:.\-–—]\s*/iu;
function clean(s,max=260){
  if(typeof s!=='string')return '';
  let value=s.trim();
  if(preamble.test(value))value=value.replace(preamble,'').replace(/^\p{Ll}/u,c=>c.toUpperCase());
  if(value.length<=max)return value;
  const prefix=value.slice(0,max);
  const sentence=prefix.match(/^([\s\S]*[.!?])(?=\s)/u);
  if(sentence)return sentence[1];
  return prefix.slice(0,-1).replace(/\s+\S*$/u,'')+'…';
}
const pick=(s,options)=>options.includes(s)?s:options[0];
const enough={connect:1,heading:0,note:0,quote:0,team:0,product:0,stat:1,ledger:5,play:4,board:3,practice:3,timeline:3,decision:3,compare:3,gallery:3,products:3};
function component(d,reviewedRead=false){
  if(!Object.hasOwn(catalog,d.type))return;
  const type=d.type;
  const min=enough[type]??2;
  let rows=(Array.isArray(d.rows)?d.rows:[]).slice(0,8).filter(Array.isArray).map(row=>
    row.slice(0,5).map(v=>Number.isFinite(v)?String(v):clean(v))).filter(row=>row.length>=min&&row.slice(0,min).every(Boolean));
  if(type==='connect'){
    rows=[...new Set(rows.map(row=>row[0].toLowerCase()).filter(key=>connectors.includes(key)||(reviewedRead&&key==='read')))].map(key=>[key]);
  }
  if(type==='products'){
    const used=new Set();
    for(const row of rows)row[0]=row[0].toLowerCase().replace(/^usable /,'');
    rows=rows.filter(([key])=>{
      if(!products.includes(key)||used.has(key))return false;
      used.add(key);
      return true;
    });
  }
  if(type==='steps')for(const row of rows)row[0]=row[0].replace(/^\d+[.)]\s+/, '');
  if(min&&(!rows.length||type==='table'&&rows.length<2))return;
  if(type==='ledger'&&!rows.every(row=>row.slice(3,5).every(n=>/^[1-9]\d{0,7}$/.test(n))))return;
  if(['bars','trend','ring'].includes(type)&&!rows.every(row=>Number(row[1])>=0&&Number(row[1])<1e10))return;
  if(type==='gallery')rows.forEach(row=>row[2]=pick(row[2],themes));
  const g=Array.isArray(d.guide)?d.guide:[];
  const width=Number(d.width);
  return {type,title:clean(d.title,96),body:clean(d.body,400),rows,
    width:type==='connect'?12:pick(width,[12,8,6,4]),tone:pick(d.tone,['paper','ink','clear','tint','accent']),
    motion:pick(d.motion,['lift','stack','slide','draw','fold']),topic:pick(d.topic,topics),
    guide:[pick(g[0],['right','left']),pick(g[1],['middle','high','low']),pick(g[2],['happy','thinking','curious','excited']),pick(g[3],['nod','look','hop','greet'])]};
}
// Only the complete, validated prefix is available for progressive rendering.
function compose(text,question='',connection=route(question)){
  let page;
  for(const match of text.matchAll(/\{(?:[^{}"\\]|"(?:[^"\\]|\\.)*")*\}/g)){
    let d;
    try{d=JSON.parse(match[0])}catch{continue}
    if(!page){
      if(!['hero','extension'].includes(d.type)||!clean(d.title)||!clean(d.lead))continue;
      page={kind:'composed',title:clean(d.title,110),lead:clean(d.lead),topic:pick(d.topic,topics),
        setting:pick(d.setting,themes),align:pick(d.align,['left','right','center']),level:pick(d.level,['plain','detailed']),pieces:[]};
      // Mount the right server on the first paint. The browser appends pieces by index.
      if(connection.read){
        page.topic=connection.targets[0];
        page.pieces.push(component({type:'connect',topic:page.topic,rows:[['read']]},true));
      }else if(connection.mcp){
        page.topic=connection.targets[0];
        page.pieces=connection.targets.map(topic=>component({type:'connect',topic,
          rows:[...new Set([connection.key,'codex','claude','desktop','opencode','mcp'])].map(key=>[key])}));
      }
    }else if(d.type==='end'){
      if(clean(d.answer)&&page.pieces.length){
        if(['olavur','julius','brian'].includes(d.person))page.person=d.person;
        if(clean(d.firstStep)&&!/(?:https?:|www\.|[$€£])/i.test(d.firstStep))page.firstStep=clean(d.firstStep,85);
        Object.assign(page,{answer:clean(d.answer,800),next:clean(d.next,200),simple:clean(d.simple,340),expert:clean(d.expert,450)});
      }
      break;
    }else if(page.pieces.length<9){
      const part=component(d);
      if(part?.type==='connect'){
        if(connection.mcp||connection.read)continue;
        const target=connection.fixedTarget?connection.targets[0]:d.topic||page.topic;
        if(!Object.hasOwn(services,target))continue;
        part.topic=target;
        part.rows=part.rows.filter(([key])=>['curl','python','node'].includes(key)
          ?target==='memory'&&!connection.skipApi:!connection.skipMcp);
        if(!part.rows.length)continue;
      }
      if(part)page.pieces.push(part);
    }
  }
  if(page){
    let setup=page.pieces.find(piece=>piece.type==='connect');
    if(page.answer&&!setup&&!connection.skipApi){
      const keys=requestedKeys(question);
      if(keys.length){
        setup=component({type:'connect',rows:keys.map(key=>[key])});
        page.pieces.push(setup);
      }
    }
    if(setup?.topic==='memory'&&/fragment|minnisbrot/i.test(question))setup.operation='fragments';
  }
  return page;
}
module.exports={compose,instruction,catalog,component};
