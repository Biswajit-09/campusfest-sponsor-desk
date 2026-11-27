const EVENT='2027-04-10', TODAY='2027-03-20', COST_CAP=150000, GOAL=1958750, STRETCH=2925500;
const rows=[
 ['Warm introductions','Riya Kapoor',40,24,16,8,125000,90,44000,25,15,11,5,600000,17000,220000,60,40,50,30,12],
 ['Creator referrals','Meera Iyer',32,16,10,5,100000,85,28000,22,11,8,3,300000,12000,90000,50,30,40,20,10],
 ['Category anchors','Kabir Shah',20,10,6,3,150000,85,28000,16,8,5,2,310000,9000,50000,50,30,40,20,8],
 ['Inbound sponsor packages','Ananya Rao',28,10,6,3,75000,85,19000,20,8,6,2,150000,7000,40000,35,20,35,20,10],
 ['Cold outbound','Arjun Verma',30,6,3,1,75000,80,6000,30,5,2,0,0,4200,0,20,10,25,15,20]
];
const seed=()=>({
 asOf:TODAY,goal:GOAL,budget:COST_CAP,scenario:'base',
 campaigns:rows.map(([name,owner,targetP,targetC,targetO,targetS,deal,collect,budget,prospects,conversations,proposals,signed,booked,spent,paid,scale,stop,closeScale,closeStop,min],i)=>({
  id:'P'+(i+1),name,owner,targetP,targetC,targetO,targetS,deal,collect,budget,prospects,conversations,proposals,signed,booked,spent,scale,stop,closeScale,closeStop,min
 })),
 receipts:rows.flatMap((r,i)=>r[15]?[{id:'R'+(i+1),campaign:'P'+(i+1),amount:r[15],date:'2027-03-'+(12+i),reference:'DEMO-'+(101+i)}]:[]),
 tasks:[
 {id:'T1',campaign:'P1',title:'Confirm deposit dates with warm leads',owner:'Riya Kapoor',due:'2027-03-22',status:'In progress'},
 {id:'T2',campaign:'P3',title:'Check category exclusivity before sending anchor decks',owner:'Kabir Shah',due:'2027-03-23',status:'Open'},
 {id:'T3',campaign:'P5',title:'Review the 30-account cold pilot',owner:'Arjun Verma',due:'2027-03-21',status:'Open'}
 ]});
const stretch=[[28,20,10,135000,95],[20,14,7,110000,90],[12,8,4,165000,90],[13,8,4,80000,90],[8,4,1,80000,85]];
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const ratio=(a,b)=>b?a/b:null;
const percent=x=>x==null?'—':(x*100).toFixed(1)+'%';
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const unique=(a,key)=>[...new Map(a.map(r=>[r[key],r])).values()];
function snapshot(date, campaign=''){
 const end=date.includes('T')?date:date+'T23:59:59';
 const eligible=(sheet,stamp)=>HISTORY[sheet].filter(r=>r[stamp]<=end);
 const filter=(list)=>list.filter(r=>!campaign||r.sponsor_campaign_id===campaign);
 const all=unique(eligible('Sponsor interactions','occurred_at'),'interaction_id');
 const interactions=filter(all);
 const opps=filter(eligible('Partner opportunities','created_at'));
 const ids=new Set(opps.map(r=>r.opportunity_id));
 const allHistory=eligible('Opportunity history','effective_at').filter(r=>ids.has(r.opportunity_id));
 const latest=(list,key)=>unique([...list].sort((a,b)=>a.effective_at.localeCompare(b.effective_at)||String(a.history_id).localeCompare(String(b.history_id))),key);
 const h=latest(allHistory,'opportunity_id');
 const q=filter(latest(eligible('Brand qualification','effective_at'),'brand_id'));
 const won=h.filter(r=>r.stage==='partner_confirmed');
 const cashIds=new Set(opps.filter(r=>r.support_type==='cash').map(r=>r.opportunity_id));
 const targets=eligible('Targets','effective_at').at(-1);
 return {prospects:campaign?unique(interactions,'brand_id').length:eligible('Brands','created_at').length,
   conversations:unique(interactions.filter(r=>r.event_type==='meeting_held'||r.outcome==='positive'),'brand_id').length,
   replies:unique(interactions.filter(r=>r.event_type==='replied'),'brand_id').length,
   meetings:interactions.filter(r=>r.event_type==='meeting_held').length,
   attempts:unique(interactions.filter(r=>r.event_type==='outreach_sent'),'attempt_id').length,
   qualified:q.filter(r=>r.qualification_status==='qualified').length,
   proposals:unique(allHistory.filter(r=>r.stage==='proposal_sent'),'opportunity_id').length,
   signed:won.length,cashDeals:won.filter(r=>cashIds.has(r.opportunity_id)).length,
   booked:sum(won.filter(r=>cashIds.has(r.opportunity_id)),r=>r.confirmed_value_inr),
   interactions:interactions.length,targets};
}
function plan(state,c,discounts={conversation:.65,prospect:.35,time:null}){
 const receipts=state.receipts.filter(r=>r.campaign===c.id&&r.date<=state.asOf&&r.date<EVENT);
 const received=sum(receipts,r=>r.amount);
 const i=Number(c.id.slice(1))-1;
 const [conv,prop,wins,deal,collect]=state.scenario==='stretch'?stretch[i]:[c.targetC,c.targetO,c.targetS,c.deal,c.collect];
 const target=wins*deal*collect/100;
 const remaining=Math.max(0,(Date.parse(EVENT)-Date.parse(state.asOf))/86400000);
 const rel=remaining<7?0:discounts.time??(remaining>=28?1:remaining>=14?.75:.4);
 const rate=collect/100;
 const r1=ratio(c.conversations,c.prospects),r2=ratio(c.proposals,c.conversations),r3=ratio(c.signed,c.proposals);
 const proposalWins=(c.proposals-c.signed)*wins/prop;
 const conversationWins=(c.conversations-c.proposals)*wins/conv*discounts.conversation;
 const prospectWins=Math.max(0,c.targetP-c.conversations)*wins/c.targetP*discounts.prospect;
 const openWins=(proposalWins+conversationWins+prospectWins)*rel;
 const futureWins=Math.max(0,Math.min(wins-c.signed,openWins));
 const existing=remaining?Math.max(0,c.booked*rate-received):0;
 const pipeline=futureWins*deal*rate;
 const decision=c.prospects<c.min?'Test': (r1<c.stop/100||c.proposals>=3&&r3<c.closeStop/100||c.spent>c.budget)?'Stop':
  (r1>=c.scale/100&&c.proposals>=3&&r3>=c.closeScale/100)?'Scale':'Change';
 return {...c,received,target,forecast:received+existing+pipeline,r1,r2,r3,decision,futureWins,existing,pipeline,days:remaining,receipts:receipts.length};
}
const metrics={
 prospects:['prospects','brands','accounts','leads'],conversations:['conversations','responses','engaged'],
 proposals:['proposals'],signed:['signed','signed deals','confirmed','confirmed deals','confirmed partnerships','deals','partnerships'],
 booked:['booked','signed value','confirmed value','contract value','committed value'],
 received:['received','cash was collected','cash collected','cash receipts','cash','paid','deposit','collections'],
 forecast:['forecast','projection','projected','expected','predict'],
 target:['target','goal'],spent:['spend','spent','cost'],budget:['budget'],
 qualified:['qualified','qualification'],attempts:['attempts','outreach'],replies:['replies','responded'],
 meetings:['meetings'],interactions:['interactions'],cashDeals:['cash deals','cash partnerships'],
 r1:['conversation rate','response rate','prospect conversion'],
 r2:['proposal rate','proposal conversion'],r3:['close rate','win rate','proposal to signed']
};
const labels={...Object.fromEntries(Object.keys(metrics).map(k=>[k,k])),booked:'signed cash value',received:'cleared pre-event cash',spent:'spend',r1:'prospect → conversation',r2:'conversation → proposal',r3:'proposal → signed',cashDeals:'cash-type confirmed opportunities'};
const cashMetrics=new Set(['booked','received','forecast','target','spent','budget']);
function value(k,v){return v==null?'Unavailable':cashMetrics.has(k)?money(v):/^r[123]$/.test(k)?percent(v):Number(v).toLocaleString('en-IN')}
const normalize=s=>s.toLowerCase().replace(/[–—]/g,'-');
function resolveHistoryBrand(q){
 return HISTORY.Brands.find(b=>new RegExp('\\b'+b.brand_id.toLowerCase()+'\\b').test(q)||q.includes(b.brand_name.toLowerCase()));
}
function brandAnswer(brand,date){
 const end=date+'T23:59:59', id=brand.brand_id;
 if(brand.created_at>end)return brand.brand_name+' was not in the workbook as of '+date+'.';
 const latest=(sheet)=>HISTORY[sheet].filter(r=>r.brand_id===id&&r.effective_at<=end).sort((a,b)=>b.effective_at.localeCompare(a.effective_at)||b.history_id.localeCompare(a.history_id));
 const opp=HISTORY['Partner opportunities'].filter(r=>r.brand_id===id&&r.created_at<=end);
 const hist=latest('Opportunity history');
 const q=latest('Brand qualification')[0];
 const acts=HISTORY['Sponsor activations'].filter(r=>r.brand_id===id&&r.linked_at<=end);
 const i=unique(HISTORY['Sponsor interactions'].filter(r=>r.brand_id===id&&r.occurred_at<=end),'interaction_id');
 return brand.brand_name+' ('+id+') through '+date+'\nQualification: '+(q?.qualification_status||'No record')+'\nLogged interactions: '+i.length+'\n'+(opp.map(o=>{const x=hist.find(h=>h.opportunity_id===o.opportunity_id);return o.opportunity_id+' · '+o.support_type+' · '+(x?.stage||'Stage unavailable')+' · '+money(x?.confirmed_value_inr||x?.proposed_value_inr||0)+' reported value';}).join('\n')||'No opportunities recorded.')+(acts.length?'\nActivation links: '+acts.map(a=>a.attendee_campaign_name).join(', ')+'. Visitor uplift is unmeasured.':'')+'\nSource: Sponsor Dataset snapshots. Receipts are unavailable.';
}
function originalAnswer(query,ctx,state,mode,date){
 const q=normalize(query);
 const referencesPrior=/^(and|what about|why|how about|compare that|which of those|how many of those|what if|create|draft|add|same|what changed)\b/.test(q)||/\b(it|that campaign|that brand|this campaign|those)\b/.test(q);
 const namedBrand=resolveHistoryBrand(q);
 const liveNamed=state.campaigns.some(c=>q.includes(c.name.toLowerCase()));
 const histMode=Boolean(namedBrand||!liveNamed&&(mode==='history'||/history|historical|2025|workbook/.test(q)||referencesPrior&&ctx.mode));
 const period=q.match(/\b20\d{2}-\d{2}-\d{2}\b/g);
 const cut=(period&&histMode?period.at(-1):referencesPrior&&ctx.mode&&ctx.date?ctx.date:mode==='history'?date:'2025-04-11');
 if(histMode&&(cut<'2025-01-15'||cut>'2025-04-20'))return {text:'The historical workbook covers 2025-01-15 through 2025-04-20. Choose a date inside that range.'};
 const historical=histMode?HISTORY['Sponsor campaigns'].map(c=>({id:c.sponsor_campaign_id,name:c.campaign_name,...snapshot(cut,c.sponsor_campaign_id)})):[];
 const live=state.campaigns.map(c=>plan(state,c));
 const list=histMode?historical:live;
 const mention=list.filter(c=>q.includes(c.name.toLowerCase())||new RegExp('\\b'+c.id.toLowerCase()+'\\b').test(q)||c.name.toLowerCase().split(' ').filter(w=>w.length>4).some(w=>new RegExp('\\b'+w+'\\b').test(q)));
 const follow=referencesPrior;
 const selection=mention.length?mention:follow&&ctx.mode===histMode?list.filter(c=>ctx.ids?.includes(c.id)):[];
 const focused=selection.length?selection:list;
 const context={mode:histMode,ids:selection.map(c=>c.id),metric:null,date:cut};
 const ret=(text,task)=>({text,task,context});
 const evidence=histMode?'Source: Sponsor Dataset · '+cut+' end of day IST.':'Source: simulated campaign data · '+state.asOf+'.';
 if(/attendee.*(uplift|increase|impact)|caus|roi for the sponsor|refund|bank balance|sponsor profit|impressions|footfall/.test(q))return ret('The available data cannot establish that. Historical activation links show which campaigns a sponsor supported. They provide no counterfactual or measured incremental attendance. '+evidence);
 if(/\b(create|draft|add|assign|make|log)\b.*\b(task|action|follow-up|follow up)\b/.test(q)){
  const chosen=selection[0];
  if(!chosen&&!histMode)return ret('Which campaign should own this task?');
  if(histMode)return ret('Tasks belong to the simulated campaign workspace. Switch to Growth Overview and name the campaign to draft a follow-up.');
  const title=query.match(/["“]([^"”]+)["”]/)?.[1]||'Review '+chosen.name+' and confirm due deposits';
  const due=new Date(Date.parse(state.asOf)+2*86400000).toISOString().slice(0,10);
  return ret('Proposed task for '+chosen.name+'\n'+title+'\nOwner: '+chosen.owner+' · Due: '+due+'\nForecast gap versus campaign target: '+money(Math.max(0,chosen.target-chosen.forecast))+'. Confirm to save it.',{campaign:chosen.id,title,owner:chosen.owner,due,status:'Open'});
 }
 const brand=histMode&&(namedBrand||follow&&ctx.brand&&HISTORY.Brands.find(b=>b.brand_id===ctx.brand));
 if(brand){
  context.brand=brand.brand_id;
  return ret(brandAnswer(brand,cut));
 }
 if(histMode&&/\b(receipt|receipts|collect|collected|paid|payment|cash received|cash is in|cash did|forecast|budget|spend)\b/.test(q))return ret('The workbook has no receipts or campaign spend ledger. Historical actual cash collected, spend and cash forecast are unavailable. Cash-type confirmed value is '+money(selection.length?sum(selection,c=>c.booked):snapshot(cut).booked)+'. '+evidence);
 const exact=Object.entries(metrics).flatMap(([key,phrases])=>phrases.map(phrase=>[key,phrase])).filter(([,phrase])=>strictMetric(q,mention,phrase)).sort((a,b)=>b[1].length-a[1].length);
 const metric=exact[0]?.[0]||(follow&&ctx.mode===histMode&&/^(and|what about|how about|compare that)\b/.test(q)&&mention.length&&strictMetric(q,mention,'')?ctx.metric:null);
 context.metric=metric;
 if(!histMode&&/\b(what if|scenario|sensitivity)\b/.test(q)){
  const pct=q.match(/(\d+(?:\.\d+)?)\s*%/);
  if(!pct||!/(collect|receipt|payment|deposit)/.test(q))return ret('For an explicit collection scenario, ask “What if collections fall to 70% for Warm introductions?”');
  const n=Number(pct[1]);
  if(n>100)return ret('Choose a collection rate between 0% and 100%.');
  const newTotal=sum(focused,c=>plan({...state,scenario:'base'},{...c,collect:n}).forecast);
  const baseline=sum(focused,c=>plan({...state,scenario:'base'},c).forecast);
  return ret('Base scenario, '+focused.map(c=>c.name).join(', ')+'\nAt '+n+'% collection, projected cash is '+money(newTotal)+' versus '+money(baseline)+' today ('+(newTotal>=baseline?'+':'−')+money(Math.abs(newTotal-baseline))+'). Cleared receipts stay fixed. '+evidence);
 }
 if(!histMode&&['tasks','overdue tasks','task deadlines','tasks due','overdue'].some(phrase=>strictMetric(q,mention,phrase))){
  const ts=state.tasks.filter(t=>(!selection.length||selection.some(c=>c.id===t.campaign))&&(!q.includes('overdue')||t.status!=='Done'&&t.due<state.asOf));
  return ret((ts.map(t=>t.title+' · '+t.owner+' · '+t.due+' · '+t.status).join('\n')||'No matching tasks.')+'\n'+evidence);
 }
 const diagnostic=['underperforming','underperform','bottleneck','bottlenecks','prioritize','prioritise','scale','stop','working','performance','campaign risks'].some(phrase=>strictMetric(q,mention,phrase));
 if(diagnostic&&!histMode){
  const ranked=selection.length?selection:[...live].sort((a,b)=>(b.target-b.forecast)-(a.target-a.forecast)).slice(0,3);
  return ret(ranked.map(c=>c.name+' · '+c.decision+'\n'+percent(c.r1)+' conversation rate ('+c.conversations+'/'+c.prospects+', scale ≥'+c.scale+'%, stop <'+c.stop+'%) and '+percent(c.r3)+' close rate ('+c.signed+'/'+c.proposals+'). '+money(c.received)+' cleared, '+money(c.forecast)+' projected vs '+money(c.target)+' plan. '+action(c)).join('\n\n')+'\n'+evidence+' Campaign differences are descriptive.');
 }
 if(!histMode&&['forecast gap','cash gap','forecast shortfall','remaining cash'].some(phrase=>strictMetric(q,mention,phrase))){
   const actual=sum(focused,c=>q.includes('forecast')?c.forecast:c.received);
   const target=selection.length?sum(focused,c=>c.target):state.goal;
   return ret(money(Math.max(0,target-actual))+' still needed. '+money(actual)+' '+(q.includes('forecast')?'forecast':'cleared')+' versus '+money(target)+' target. '+evidence);
 }
 if(!metric&&['funnel','conversion','conversion rates'].some(phrase=>strictMetric(q,mention,phrase))){
   return ret((selection.length?selection:histMode?[{name:'All historical brands',...snapshot(cut)}]:[{name:'All simulated campaigns',...Object.fromEntries(['prospects','conversations','proposals','signed','received'].map(k=>[k,sum(live,c=>c[k])]))}]).map(c=>c.name+' · '+c.prospects+' prospects → '+c.conversations+' conversations → '+c.proposals+' proposals → '+c.signed+' '+(histMode?'confirmed opportunities':'signed deals')+(histMode?'':' → '+money(c.received)+' cleared cash')+'. '+(histMode?'Historical stages mix brands and opportunities.':'Adjacent conversions: '+[ratio(c.conversations,c.prospects),ratio(c.proposals,c.conversations),ratio(c.signed,c.proposals)].map(percent).join(' / ')+'.')).join('\n')+'\n'+evidence);
 }
 if(metric&&focused.some(c=>c[metric]!=null)){
  const ranking=/\b(best|worst|highest|lowest|largest|smallest|most|least|top|rank|which|compare|versus|vs)\b/.test(q);
  if(ranking||selection.length){
   const ascending=/worst|lowest|smallest|least/.test(q);
   const order=[...focused].filter(c=>c[metric]!=null).sort((a,b)=>ascending?a[metric]-b[metric]:b[metric]-a[metric]);
   const diff=order.length===2&&/compare|versus|vs/.test(q)?'\nGap: '+value(metric,Math.abs(order[0][metric]-order[1][metric]))+(/^r/.test(metric)?' (percentage points)':''):'';
   return ret(labels[metric]+'\n'+order.map(c=>c.name+' · '+value(metric,c[metric])).join('\n')+diff+'\n'+evidence);
  }
  if(histMode&&period?.length===2){
   const a=snapshot(period[0])[metric],b=snapshot(period[1])[metric];
   return ret(labels[metric]+': '+value(metric,a)+' on '+period[0]+' vs '+value(metric,b)+' on '+period[1]+'. Source: Sponsor Dataset, end-of-day IST snapshots.');
  }
  const rec=histMode?snapshot(cut):Object.fromEntries(Object.keys(metrics).map(k=>[k,['r1','r2','r3'].includes(k)?null:sum(live,c=>c[k]||0)]));
  if(!histMode){rec.r1=ratio(rec.conversations,rec.prospects);rec.r2=ratio(rec.proposals,rec.conversations);rec.r3=ratio(rec.signed,rec.proposals);rec.target=state.goal;rec.budget=state.budget;}
  return ret(labels[metric]+': '+value(metric,rec[metric])+'. '+evidence);
 }
 return {...ret('I can query campaign funnels, conversion rates, forecasts, budgets, tasks, and historical brand or campaign snapshots. I don’t have enough data or a matching metric for that question. Try “Which campaign has the highest close rate?” or “Show Beardo as of 2025-03-10.”'),unmatched:true};
}
function action(c){
 if(c.decision==='Stop')return 'Pause extra spend and diagnose fit or proposal loss.';
 if(c.decision==='Scale')return 'Add a small batch after verifying deposits and remaining inventory.';
 if(c.decision==='Test')return 'Complete the pilot sample before committing the next tranche.';
 return 'Review the weakest stage and test one revised audience, offer or follow-up.';
}


const campaignAliases = [
  ['warm introductions', 'warm'], ['creator referrals', 'creators', 'creator'],
  ['category anchors', 'anchors', 'anchor'], ['inbound sponsor packages', 'inbound packages', 'inbound'],
  ['cold outbound', 'cold']
];
const namedCampaign = (name, state) => state.campaigns.find((campaign, index) =>
  [campaign.id.toLowerCase(), ...campaignAliases[index]].includes(normalize(name).trim()));
const within = (text, phrase) => new RegExp('\\b' + phrase + '\\b').test(text);
const flatten = text => normalize(text).replace(/[^a-z0-9%]+/g,' ').trim();

function strictMetric(question, campaignMatches, phrase) {
  let remaining = flatten(question.replace(/\b20\d{2}-\d{2}-\d{2}\b/g, ' '));
  for (const campaign of campaignMatches) {
    const names = [campaign.name.toLowerCase(), campaign.id.toLowerCase()];
    if (campaign.id.startsWith('P')) names.push(...campaignAliases[Number(campaign.id.slice(1))-1]);
    for (const name of names) remaining = remaining.replace(new RegExp('\\b'+flatten(name)+'\\b','g'),' ');
  }
  if (phrase) {
    const pattern = new RegExp('\\b'+flatten(phrase)+'\\b');
    if (!pattern.test(remaining)) return false;
    remaining = remaining.replace(pattern, ' ');
  }
  return remaining.trim().split(/\s+/).every(word => !word || /^(a|an|at|on|as|and|all|across|of|in|for|to|by|from|has|have|had|did|does|is|are|was|were|show|me|tell|how|what|about|many|much|which|why|should|we|total|current|the|campaign|campaigns|our|its|it|that|this|them|with|compare|versus|vs|highest|lowest|largest|smallest|best|worst|top|rank|count|most|least|historical|history|workbook|2025|now|today|please)$/.test(word));
}

function campaignSignal(campaign) {
  const evidence = campaign;
  const defaultSignal = (title, detail, active, task) => ({title, detail, active, task});
  switch (campaign.id) {
    case 'P1':
      return defaultSignal('Close rate below scale gate', percent(evidence.r3) + ' vs ' + campaign.closeScale + '%',
        campaign.proposals >= 3 && evidence.r1 >= campaign.scale/100 && evidence.r3 < campaign.closeScale/100,
        'Confirm the buying approver and deposit date');
    case 'P2': {
      const costPerDeal = ratio(campaign.spent, campaign.signed);
      const plannedCost = campaign.budget / campaign.targetS;
      return defaultSignal('Spend per signed deal', costPerDeal == null ? 'No signed deals yet' : money(costPerDeal) + ' vs ' + money(plannedCost) + ' budget per base deal',
        costPerDeal != null && costPerDeal > plannedCost, 'Review creator referrals and sponsor fit');
    }
    case 'P3':
      return defaultSignal('Signed value still uncleared', money(Math.max(0,campaign.booked-campaign.received)),
        campaign.booked > 0 && campaign.received / campaign.booked < .5,
        'Review outstanding signed balances with finance');
    case 'P4':
      return defaultSignal('Inbound conversation rate', percent(evidence.r1) + ' vs ' + campaign.scale + '%',
        campaign.prospects >= campaign.min && evidence.r1 < campaign.scale/100,
        'Test a price or budget field on the enquiry form');
    default:
      return defaultSignal('Cold conversation rate', percent(evidence.r1) + ' vs ' + campaign.scale + '%',
        campaign.prospects >= campaign.min && evidence.r1 < campaign.scale/100,
        'Rewrite the pitch and cap the next cold batch');
  }
}

function budgetTransfer(state, fromId, toId, amount) {
  const from = state.campaigns.find(campaign => campaign.id === fromId);
  const to = state.campaigns.find(campaign => campaign.id === toId);
  if (!from || !to || from.id === to.id || !Number.isSafeInteger(amount) || amount <= 0) {
    return {error: 'Specify a positive whole-rupee amount and two different campaigns.'};
  }
  const available = Math.max(0, from.budget - from.spent);
  if (amount > available) {
    return {error: from.name + ' has ' + money(available) + ' unspent (' + money(from.budget) + ' budget less ' + money(from.spent) + ' spent). Moving ' + money(amount) + ' would exceed it by ' + money(amount-available) + '. Pick a smaller amount or another source.'};
  }
  const transfer = {fromId, toId, amount, fromBudget:from.budget, toBudget:to.budget, fromSpent:from.spent};
  return {transfer, text:'Preview only. Move ' + money(amount) + ' from ' + from.name + ' to ' + to.name + '.\n' +
    from.name + ': ' + money(from.budget) + ' → ' + money(from.budget-amount) + '. ' +
    to.name + ': ' + money(to.budget) + ' → ' + money(to.budget+amount) + '. The total budget is unchanged. Confirm to apply.'};
}

function applyBudgetTransfer(state, preview) {
  const fresh = budgetTransfer(state, preview.fromId, preview.toId, preview.amount);
  if (fresh.error) return fresh;
  if (Object.keys(preview).some(key => preview[key] !== fresh.transfer[key])) {
    return {error:'The source or destination budget changed. Ask for a fresh preview.'};
  }
  return {campaigns:state.campaigns.map(campaign => {
    if (campaign.id === preview.fromId) return {...campaign,budget:campaign.budget-preview.amount};
    if (campaign.id === preview.toId) return {...campaign,budget:campaign.budget+preview.amount};
    return campaign;
  })};
}

function answer(query, context, state, mode, date) {
  const q = normalize(query).trim();
  const transferMatch = q.match(/^(?:please )?(?:move|transfer|reallocate|shift)\s*(?:₹|rs\.?\s*|inr\s*)?([\d,]+(?:\.\d+)?)\s*(k|lakh|lac|l)?(?:\s+rupees)?\s+from\s+(.+?)\s+to\s+(.+?)[?.!]*$/);
  if (transferMatch) {
    const [,value,unit,source,destination] = transferMatch;
    const amount = Number(value.replaceAll(',','')) * (unit === 'k' ? 1000 : unit ? 100000 : 1);
    const result = budgetTransfer(state,namedCampaign(source,state)?.id,namedCampaign(destination,state)?.id,amount);
    return result.error ? {text:result.error} : result;
  }
  const explicitHistorical = mode === 'history' || /\b(history|historical|2025|workbook)\b/.test(q);
  const live = state.campaigns.map(campaign => plan(state,campaign));
  const named = live.filter((campaign,index) => campaignAliases[index].some(alias => within(q,alias)) || within(q,campaign.id.toLowerCase()));
  const refersBack = /\b(its|that campaign|those|it)\b/.test(q) || /^(and|what about)\b/.test(q);
  const focus = named.length ? named : refersBack && context.mode === false ? live.filter(campaign => context.ids?.includes(campaign.id)) : [];
  const selected = focus.length ? focus : live;
  const answerContext = {mode:false,ids:focus.map(campaign=>campaign.id),date:state.asOf};
  const result = (text,task) => ({text:text+'\nSource: simulated campaign data · '+state.asOf+'.',context:answerContext,task});
  const received = sum(selected,campaign=>campaign.received);
  const forecast = sum(selected,campaign=>campaign.forecast);
  const spend = sum(selected,campaign=>campaign.spent);
  const wins = sum(selected,campaign=>campaign.signed);
  const booked = sum(selected,campaign=>campaign.booked);
  const target = focus.length ? sum(focus,campaign=>campaign.target) : state.goal;
  const gap = (actual,goal) => actual === goal ? 'at target' : money(Math.abs(goal-actual)) + (actual < goal ? ' below' : ' above') + ' target';
  const derive = (phrases,label,metric,format,lowWins=false) => {
    if (!phrases.some(phrase=>strictMetric(q,named,phrase))) return null;
    const rank = /\b(best|worst|top|highest|lowest|which|compare|versus)\b/.test(q);
    if (rank || focus.length > 1) {
      const low = /\b(lowest|least)\b/.test(q) || (!/\b(highest|most)\b/.test(q) && (/\bworst\b/.test(q) ? !lowWins : lowWins));
      const scored = selected.map(campaign=>[campaign.name,metric(campaign)]).filter(([,value])=>value!=null);
      scored.sort((a,b)=>low?a[1]-b[1]:b[1]-a[1]);
      return result(label+'\n'+(scored.map(([name,value])=>name+' · '+format(value)).join('\n')||'Unavailable for this set.'));
    }
    const calculated = metric({spent:spend,signed:wins,booked,forecast});
    return result(label+(focus.length?' · '+focus[0].name:'')+': '+(calculated==null?'Unavailable with a zero denominator.':format(calculated)));
  };
  if (!explicitHistorical) {
    if (/\bstretch\b/.test(q) && /\b(target|gap|goal|shortfall|forecast|hit)\b/.test(q)) {
      const stretchTarget = focus.length ? sum(focus,campaign=>plan({...state,scenario:'stretch'},campaign).target) : STRETCH;
      return result('Stretch target: '+money(stretchTarget)+'. '+money(Math.max(0,stretchTarget-received))+' more in cleared cash needed. Current '+state.scenario+' forecast '+money(forecast)+' is '+gap(forecast,stretchTarget)+'.');
    }
    if (/^(?:how many )?(?:days (?:left|remaining|to cutoff)|time left)(?: to collect)?[?.!]*$/.test(q)) {
      return result(live[0].days+' collection dates available, including the as-of date, through 9 April 2027 (D-1). The cutoff is midnight IST at the start of event day, 10 April.');
    }
    const derived = derive(['cost per signed deal','spend per signed deal','cost per signed contract'],'Spend per signed deal',campaign=>ratio(campaign.spent,campaign.signed),money,true)
      ?? derive(['roi per rupee spent','forecast cash per ₹ spent','forecast cash per rupee spent','forecast per rupee spent','forecast per rupee'],'Forecast cash per ₹1 spent (gross efficiency, not profit ROI)',campaign=>ratio(campaign.forecast,campaign.spent),amount=>moneyExact(amount))
      ?? derive(['average deal size','average signed deal size','mean deal size'],'Average signed cash deal size',campaign=>ratio(campaign.booked,campaign.signed),money);
    if (derived) return derived;
    if (/\b(?:most likely to miss|forecast (?:vs|versus|against) (?:its |their )?(?:goal|target)|miss (?:its |their )?(?:goal|target)|shortfall by campaign)\b/.test(q)) {
      const details = selected.map(campaign=>({campaign,pct:(campaign.target-campaign.forecast)/campaign.target,delta:campaign.target-campaign.forecast}));
      details.sort((a,b)=>b.pct-a.pct);
      const cashGap = [...details].filter(row=>row.delta>0).sort((a,b)=>b.delta-a.delta)[0];
      const summary = cashGap ? 'Largest rupee shortfall: '+cashGap.campaign.name+' ('+money(cashGap.delta)+').' : 'No campaign forecast is below plan.';
      return result('Ranked by percentage forecast shortfall. The model has no probability of missing.\n'+details.map(({campaign,pct})=>campaign.name+' · '+gap(campaign.forecast,campaign.target)+' ('+(100*Math.abs(pct)).toFixed(2)+'%) · forecast '+money(campaign.forecast)+' vs '+money(campaign.target)).join('\n')+'\n'+summary);
    }
    if (/^(?:what is (?:the )?|show (?:me )?(?:the )?|how is (?:the )?)?(?:overall health|campaign health|portfolio health)[?.!]*$/.test(q)) {
      const active = live.filter(campaign=>campaignSignal(campaign).active).map(campaign=>campaign.name);
      return result('The '+state.scenario+' forecast of '+money(forecast)+' is '+gap(forecast,target)+'. '+money(received)+' has cleared against '+money(booked)+' signed across '+wins+' deals. Spend is '+money(spend)+' of '+money(state.budget)+', with '+live[0].days+' collection dates available through D-1.'+(active.length?' Review '+active.join(', ')+'.':' No campaign-specific flags are active.'));
    }
    if (/\b(draft|create|add|assign)\b.*\b(task|action|follow-up|follow up)\b/.test(q) && focus.length===1) {
      const campaign=focus[0], signal=campaignSignal(campaign);
      const title=query.match(/["“]([^"”]+)["”]/)?.[1] || signal.task;
      const due=new Date(Date.parse(state.asOf)+2*86400000).toISOString().slice(0,10);
      return result('Draft for '+campaign.name+' · '+title+'. '+signal.title+': '+signal.detail+'. Confirm to save.',{campaign:campaign.id,title,owner:campaign.owner,due,status:'Open'});
    }
    if (/\b(flags?|dashboard signals?)\b/.test(q) && /\b(show|what|which|flag)\b/.test(q)) {
      return result(selected.map(campaign=>{const signal=campaignSignal(campaign);return campaign.name+' · '+signal.title+': '+signal.detail+(signal.active?' · Review':' · Monitor');}).join('\n'));
    }
  }
  if (/\b(roas|profit|margin|roi|median|average|mean|attribution|per rupee|per signed|po date|risk probability)\b/.test(q)) {
    return result('This view does not have a supported calculation for that question. Try forecast cash per ₹ spent, spend per signed deal, or forecast versus plan in Growth overview.');
  }
  return originalAnswer(query,context,state,mode,date);
}

const moneyExact = amount => '₹'+amount.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
if(typeof module!=='undefined')module.exports={seed,plan,snapshot,answer,sum,campaignSignal,applyBudgetTransfer};
