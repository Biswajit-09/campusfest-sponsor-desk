const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const key='campusfest-sponsor-desk-v1';
let state=seed();
try{const saved=localStorage.getItem(key);if(saved)state=JSON.parse(saved);}catch{}
let view='overview',date='2025-04-11',historyCampaign='',edit=null,ctx={},messages=[];
const sections={overview:'Growth overview',campaigns:'Campaigns & receipts',tasks:'Execution board',history:'Historical data'};
const statuses=['Open','In progress','Done'];
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
function notify(text){
 $('#notice').textContent=text;
 setTimeout(()=>{if($('#notice').textContent===text)$('#notice').textContent=''},3500);
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));notify('Changes saved.');}
 catch{notify('Browser storage is unavailable. Changes apply for this session.');}
 render();refreshChat();
}
function go(dest){
 view=dest;
 document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 render();refreshChat();
}
const pill=s=>'<span class="pill '+s.toLowerCase()+'">'+esc(s)+'</span>';
const card=(name,value,tiny)=>'<div class="card"><small>'+esc(name)+'</small><strong>'+esc(value)+'</strong><small>'+esc(tiny)+'</small></div>';
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const btn=(label,type,value='')=>'<button data-action="'+type+'" data-id="'+esc(value)+'">'+esc(label)+'</button>';
const select=(id,values,current)=>'<select id="'+id+'">'+values.map(([v,s])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>';
function render(){
 $('#title').textContent=sections[view];$('#eyebrow').textContent=view==='history'?'CAMPUSFEST 2025 · SOURCE WORKBOOK':'CAMPUSFEST 2027 · SIMULATION';
 const cs=state.campaigns.map(c=>plan(state,c));
 const total=k=>sum(cs,c=>c[k]);
 const actual=total('received');
 const shared='<div class="toolbar"><label>As of <input id="asof" type="date" min="2027-01-01" max="'+EVENT+'" value="'+esc(state.asOf)+'"></label><label>Scenario '+select('scenario',[['base','Base'],['stretch','Stretch']],state.scenario)+'</label><span class="right">'+btn('Edit targets','settings')+'</span></div>';
 if(view==='overview'){
  const stages=[['Prospects',total('prospects')],['Conversations',total('conversations')],['Proposals',total('proposals')],['Signed deals',total('signed')]];
  const step=stages.map(([label,n],i)=>'<div class="bar-row"><span>'+label+'</span><div class="bar"><b style="width:'+Math.min(100,100*n/(stages[0][1]||1))+'%"></b></div><strong>'+n+'</strong></div>'+(i?'<p class="sub">'+percent(ratio(n,stages[i-1][1]))+' from prior stage</p>':'')).join('');
  const risks=cs.map(campaign=>({campaign,signal:campaignSignal(campaign)})).sort((a,b)=>Number(b.signal.active)-Number(a.signal.active));
  $('#content').innerHTML=shared+'<div class="cards">'+card('Cleared pre-event cash',money(actual),percent(ratio(actual,state.goal))+' of '+money(state.goal))+card('Projected by deadline',money(total('forecast')),money(Math.max(0,state.goal-total('forecast')))+' forecast gap')+card('Signed cash value',money(total('booked')),total('signed')+' signed cash deals')+card('Spend to date',money(total('spent')),money(Math.max(0,state.budget-total('spent')))+' of budget left')+'</div><div class="split"><section class="panel"><div class="card-head"><h2>Working funnel</h2><small>'+cs[0].days+' collection dates through D-1</small></div>'+step+'</section><section class="panel"><div class="card-head"><h2>Where to act</h2></div><div class="rules">'+risks.map(({campaign,signal})=>'<div><strong>'+esc(campaign.name)+'</strong> '+pill(signal.active?'Review':'Monitor')+'<p class="sub">'+esc(signal.title)+': '+esc(signal.detail)+'</p>'+(signal.active?'<button class="draft" data-prompt="Draft a task for '+esc(campaign.name)+'">Draft action</button>':'')+'</div>').join('')+'</div></section></div>'+campaignTable(cs,false)+'<p class="sub">The forecast combines cleared receipts, expected remaining collections on signed value, and stage-weighted pipeline. Tracked campaign counts are cumulative to the current snapshot.</p>';
 }
 if(view==='campaigns'){
  $('#content').innerHTML=shared+campaignTable(cs,true)+'<section class="panel"><div class="card-head"><div><h2>Receipt ledger</h2><p class="sub">Only cleared receipts dated before event day and on or before the reporting date count.</p></div>'+btn('Record receipt','receipt')+'</div>'+table(['Reference','Campaign','Cleared date','Amount','Counted',''],[...state.receipts].sort((a,b)=>b.date.localeCompare(a.date)).map(r=>[esc(r.reference),esc(cname(r.campaign)),esc(r.date),money(r.amount),r.date<=state.asOf&&r.date<EVENT?'Yes':'No',btn('Edit','receipt',r.id)]))+'</section>';
 }
 if(view==='tasks'){
  $('#content').innerHTML='<section class="panel"><div class="card-head"><div><h2>Campaign tasks</h2><p class="sub">'+state.tasks.filter(t=>t.status!=='Done'&&t.due<state.asOf).length+' overdue as of '+esc(state.asOf)+'</p></div>'+btn('Add task','task')+'</div><div class="tasks">'+statuses.map(s=>'<section><h3>'+s+'</h3>'+(state.tasks.filter(t=>t.status===s).map(t=>'<article class="task"><strong>'+esc(t.title)+'</strong><div class="sub">'+esc(cname(t.campaign))+' · '+esc(t.owner)+'</div><div class="'+(s!=='Done'&&t.due<state.asOf?'danger':'sub')+'">Due '+esc(t.due)+'</div>'+btn('Edit','task',t.id)+'</article>').join('')||'<p class="empty">No tasks</p>')+'</section>').join('')+'</div></section>';
 }
 if(view==='history'){
  const h=snapshot(date,historyCampaign);
  const hc=HISTORY['Sponsor campaigns'];
  $('#content').innerHTML='<div class="toolbar"><label>Snapshot date <input id="history-date" type="date" min="2025-01-15" max="2025-04-20" value="'+esc(date)+'"></label><label>Campaign '+select('history-campaign',[['','All campaigns'],...hc.map(c=>[c.sponsor_campaign_id,c.campaign_name])],historyCampaign)+'</label><a class="right" href="Sponsor_Dataset.xlsx" download>Download source workbook</a></div><div class="cards">'+card('Qualified brands',h.qualified,historyCampaign?'Latest status attributed to filter':('Goal '+(h.targets?.qualified_brands_goal??'—')))+card('Confirmed opportunities',h.signed,historyCampaign?'Current confirmed stage':('Goal '+(h.targets?.confirmed_partnerships_goal??'—')))+card('Confirmed cash-type value',money(h.booked),h.cashDeals+' cash-type confirmations')+card('Cleared cash','Unavailable','No receipt records in workbook')+'</div><section class="panel"><div class="card-head"><h2>Historical campaign outcomes</h2></div>'+table(['Campaign','Brands','Conversations','Proposals','Confirmed','Confirmed cash-type value'],(historyCampaign?hc.filter(c=>c.sponsor_campaign_id===historyCampaign):hc).map(c=>{const r=snapshot(date,c.sponsor_campaign_id);return [esc(c.campaign_name),r.prospects,r.conversations,r.proposals,r.signed,money(r.booked)]}))+'<p class="sub hint">IST end-of-day snapshots. Activity uses interaction attribution. Opportunity counts use the originating campaign. Brands can appear across campaigns. Confirmed amounts record reported partnership values.</p></section>';
 }
}
function cname(id){return state.campaigns.find(c=>c.id===id)?.name||'Unassigned'}
function campaignTable(list,editable){
 return '<section class="panel"><div class="card-head"><div><h2>Campaign performance</h2><p class="sub">P / C / Pr / S = prospects, conversations, proposals, signed</p></div></div>'+table(['Campaign','P / C / Pr / S','Conv.','Close','Cleared cash','Forecast / plan','Spend / cap','Decision',...(editable?['']:[])],list.map(c=>[esc(c.name)+'<br><small>'+esc(c.owner)+'</small>',[c.prospects,c.conversations,c.proposals,c.signed].join(' / '),percent(c.r1),percent(c.r3),money(c.received),money(c.forecast)+' / '+money(c.target),money(c.spent)+' / '+money(c.budget),pill(c.decision),...(editable?[btn('Edit','campaign',c.id)]:[])]))+'</section>';
}
function field(name,label,type,val,options){
 const input=options?'<select name="'+name+'" required>'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===val?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>':'<input name="'+name+'" type="'+type+'" value="'+esc(val)+'" '+(type==='number'?'min="0" max="1000000000" step="1"':'')+' required maxlength="140">';
 return '<label '+(name==='title'?'class="wide"':'')+'>'+label+input+'</label>';
}
function editor(type,itemId){
 const options=state.campaigns.map(c=>[c.id,c.name]);
 let item,html;
 if(type==='campaign'){
  item=state.campaigns.find(c=>c.id===itemId);
  html=field('owner','Owner','text',item.owner)+[['prospects','Prospects'],['conversations','Conversations'],['proposals','Proposals'],['signed','Signed deals'],['booked','Signed value (INR)'],['spent','Spend to date (INR)'],['budget','Campaign budget (INR)'],['collect','Base collection rate (%)']].map(([k,l])=>field(k,l,'number',item[k])).join('');
 }else if(type==='task'){
  item=state.tasks.find(c=>c.id===itemId)||{campaign:options[0][0],title:'',owner:state.campaigns[0].owner,due:state.asOf,status:'Open'};
  html=field('title','Task','text',item.title)+field('campaign','Campaign','',item.campaign,options)+field('owner','Owner','text',item.owner)+field('due','Due date','date',item.due)+field('status','Status','',item.status,statuses.map(s=>[s,s]));
 }else if(type==='receipt'){
  item=state.receipts.find(c=>c.id===itemId)||{campaign:options[0][0],amount:'',date:state.asOf,reference:''};
  html=field('campaign','Campaign','',item.campaign,options)+field('amount','Amount (INR)','number',item.amount)+field('date','Cleared date','date',item.date)+field('reference','Unique receipt reference','text',item.reference);
 }else{
  item=state;
  html=field('goal','Cash target (INR)','number',item.goal)+field('budget','Total budget (INR)','number',item.budget);
 }
 edit={type,item};$('#edit-title').textContent=type==='campaign'?item.name:type==='settings'?'Edit targets':(item.id?'Edit ':'Add ')+type;
 $('#fields').innerHTML=html;$('#error').textContent='';$('#editor').showModal();
}
$('#edit-form').addEventListener('submit',e=>{
 e.preventDefault();
 const {type,item}=edit;
 const rec={...item,...Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,e.target.elements[k].type==='number'?Number(v):v.trim()]))};
 let error='';
 if(type==='campaign'){
  if(!rec.owner||rec.signed>rec.proposals||rec.proposals>rec.conversations||rec.conversations>rec.prospects)error='Add an owner and keep funnel counts in descending order.';
  if(rec.collect>100)error='Use a collection rate between 0% and 100%.';
  if(rec.booked<sum(state.receipts.filter(r=>r.campaign===rec.id),r=>r.amount))error='Signed value must cover recorded receipts.';
  if(!rec.signed&&rec.booked)error='Add a signed deal to record a signed value.';
  if(!error)state.campaigns=state.campaigns.map(c=>c.id===rec.id?rec:c);
 }
 if(type==='settings'&&!error){
  if(rec.goal<=0||rec.budget<=0)error='Target and budget must be positive.';
  else{state.goal=rec.goal;state.budget=rec.budget;}
 }
 if(type==='receipt'){
  const total=sum(state.receipts.filter(r=>r.campaign===rec.campaign&&r.id!==rec.id),r=>r.amount)+rec.amount;
  if(!rec.reference||rec.amount<=0||state.receipts.some(r=>r.id!==rec.id&&r.reference.toLowerCase()===rec.reference.toLowerCase()))error='Use a positive amount and a unique receipt reference.';
  else if(total>state.campaigns.find(c=>c.id===rec.campaign).booked)error='Receipt total exceeds the campaign’s signed value.';
  if(!error)state.receipts=upsert(state.receipts,rec);
 }
 if(type==='task'){
  if(!rec.title||!rec.owner)error='Enter a task title and owner.';
  else state.tasks=upsert(state.tasks,rec);
 }
 if(error){$('#error').textContent=error;return}
 $('#editor').close();save();
});
const upsert=(list,x)=>x.id?list.map(y=>y.id===x.id?x:y):[...list,{...x,id:id()}];
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.view)go(b.dataset.view);
 if(b.dataset.action)editor(b.dataset.action,b.dataset.id);
 if(b.hasAttribute('data-close'))$('#editor').close();
 if(b.id==='open-chat'){
  $('#chat').hidden=false;
  refreshChat();$('#question').focus();
 }
 if(b.id==='close-chat'){$('#chat').hidden=true;$('#open-chat').focus();}
 if(b.dataset.prompt){$('#chat').hidden=false;ask(b.dataset.prompt);}
 if(b.dataset.confirm){
  const m=messages[Number(b.dataset.confirm)];
  if(m?.task&&!m.saved){state.tasks=upsert(state.tasks,m.task);m.saved=true;save();}
  if(m?.transfer&&!m.saved&&!m.expired){
   const change=applyBudgetTransfer(state,m.transfer);
   if(change.error){m.expired=change.error;refreshChat();}
   else{state.campaigns=change.campaigns;m.saved=true;save();}
  }
 }
});
document.addEventListener('change',e=>{
 const v=e.target.value;
 if(e.target.id==='asof'&&v&&e.target.validity.valid){state.asOf=v;save();}
 if(e.target.id==='scenario'){state.scenario=v;state.goal=v==='base'?GOAL:STRETCH;save();}
 if(e.target.id==='history-date'&&v&&e.target.validity.valid){date=v;render();}
 if(e.target.id==='history-campaign'){historyCampaign=v;render();}
});
function refreshChat(){
 if($('#chat').hidden)return;
 const suggestions=view==='history'?['Show Beardo as of 2025-03-10','Which campaign had the most confirmed deals?','How much cash was collected in 2025?']:['Why is cold outbound underperforming?','Which campaign has the largest forecast?','What if collections fall to 70%?'];
 $('#prompts').innerHTML=suggestions.map(s=>'<button data-prompt="'+esc(s)+'">'+esc(s)+'</button>').join('');
 $('#thread').innerHTML=(messages.length?messages.map((m,i)=>'<div class="bubble '+(m.user?'user':'')+'">'+esc(m.text)+((m.task||m.transfer)?(m.saved?'<br><strong>'+(m.transfer?'Budget transfer saved':'Task saved to Execution board')+'</strong>':m.expired?'<br><strong>'+esc(m.expired)+'</strong>':'<button class="primary" data-confirm="'+i+'">'+(m.transfer?'Confirm budget transfer':'Confirm and create task')+'</button>'):'')+'</div>').join(''):'<div class="bubble">Ask about a campaign, compare performance, run a collection scenario, or draft a task.</div>');
 $('#thread').scrollTop=$('#thread').scrollHeight;
}
function ask(q){
 q=q.trim();if(!q)return;
 const a=answer(q,ctx,state,view,date);
 if(a.context)ctx=a.context;
 const position=messages.length+1;
 messages.push({text:q,user:true},a);
 $('#question').value='';refreshChat();
 if(a.unmatched&&view!=='history'&&/^https?:$/.test(location.protocol)){
  interpretWithModel(q,position);
 }
}
let modelUnavailable=false;
async function interpretWithModel(question,position){
 if(modelUnavailable||question.length>280||/\b(history|historical|2025|workbook)\b/i.test(question))return;
 try{
  const response=await fetch('/api/interpret',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({question}),signal:AbortSignal.timeout(8000)
  });
  if(!response.ok){modelUnavailable=[404,405,503].includes(response.status);return;}
  if(!response.headers.get('content-type')?.includes('application/json')){modelUnavailable=true;return;}
  const intent=await response.json();
  const supported={
   cleared:'cash collected',signed:'signed deals','signed value':'signed value',spend:'spent',
   budget:'budget',forecast:'forecast','cost per signed deal':'cost per signed deal',
   'forecast cash per rupee spent':'forecast cash per rupee spent','days left':'days left',
   'average deal size':'average deal size','forecast vs target':'forecast vs target',
   'overall health':'overall health','stretch target':'stretch target','close rate':'close rate'
  };
  if(!Object.hasOwn(supported,intent.metric)||!['none','highest','lowest'].includes(intent.order))return;
  const campaign=state.campaigns.find(item=>item.id===intent.campaign);
  if(intent.campaign!=='all'&&!campaign)return;
  const canonical=(intent.order==='none'?'':intent.order+' ')+supported[intent.metric]+(campaign?' for '+campaign.name:'');
  const calculated=answer(canonical,{},state,'overview',date);
  if(calculated.unmatched||calculated.task||calculated.transfer)return;
  if(position===messages.length-1&&calculated.context)ctx=calculated.context;
  messages[position]={...calculated,text:calculated.text+'\nInterpreted as: '+canonical+'.'};
  refreshChat();
 }catch{}
}
$('#ask').addEventListener('submit',e=>{e.preventDefault();ask($('#question').value)});
render();
