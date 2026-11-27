const metrics = ['none','cleared','signed','signed value','spend','budget','forecast','cost per signed deal','forecast cash per rupee spent','days left','average deal size','forecast vs target','overall health','stretch target','close rate'];
const campaigns = ['all','P1','P2','P3','P4','P5'];
const orders = ['none','highest','lowest'];

export default {
  async fetch(request) {
    if (request.method !== 'POST') return new Response(null,{status:405});
    if (!process.env.OPENAI_API_KEY) return new Response(null,{status:503});
    if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null,{status:403});
    const body = await request.text();
    if (body.length > 2048) return new Response(null,{status:413});
    let input;
    try { input = JSON.parse(body); } catch { return new Response(null,{status:400}); }
    if (typeof input.question !== 'string' || !input.question.trim() || input.question.length > 280) return new Response(null,{status:400});

    try {
      const response = await fetch('https://api.openai.com/v1/responses',{
        method:'POST',
        headers:{'content-type':'application/json',authorization:'Bearer '+process.env.OPENAI_API_KEY},
        signal:AbortSignal.timeout(6500),
        body:JSON.stringify({
          model:process.env.OPENAI_MODEL || 'gpt-4.1-mini',
          store:false,
          max_output_tokens:100,
          instructions:'Map a question to a single supported metric. Return none if ambiguous, historical, requiring missing fields, asking to change data, or the exact metric is absent. Never silently substitute profit ROI, causal effects, real payment dates or probability with another metric. Campaigns: P1 warm introductions, P2 creator referrals, P3 category anchors, P4 inbound, P5 cold outbound. all for portfolio or ranking. Output contains no calculated values.',
          input:input.question,
          text:{format:{type:'json_schema',name:'sponsor_metric',strict:true,schema:{type:'object',additionalProperties:false,required:['metric','campaign','order'],properties:{metric:{type:'string',enum:metrics},campaign:{type:'string',enum:campaigns},order:{type:'string',enum:orders}}}}}
        })
      });
      if (!response.ok) return new Response(null,{status:502});
      const data = await response.json();
      const output = data.output?.flatMap(item=>item.content||[]).find(item=>item.type==='output_text');
      const intent = JSON.parse(output?.text||'null');
      if (!intent || !metrics.includes(intent.metric) || !campaigns.includes(intent.campaign) || !orders.includes(intent.order)) {
        return new Response(null,{status:422});
      }
      return Response.json(intent,{headers:{'Cache-Control':'no-store'}});
    } catch { return new Response(null,{status:502}); }
  }
};
