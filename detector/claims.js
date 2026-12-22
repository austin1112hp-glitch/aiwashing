(function (D) {
'use strict';
const ai = /\b(?:ai|artificial intelligence|machine[- ]learning|deep learning|neural networks?|large language models?|llms?|generative models?|chatbots?|foundation models?)\b/i;
const future = /\b(?:will|forthcoming|soon|next (?:year|quarter|month)|plans? to|projected|expected to|expects? to|intends? to|roadmap|aims? to|anticipates?|scheduled to|not yet released)\b/i;
const stage = /\b(?:developing|research(?:ing)?|in development|under development|experimental|experimenting|prototype|proof of concept|pilot(?:ing)?|trial phase|testing phase|beta|demonstration only)\b/i;
const hedges = /\b(?:may(?!\s+\d)|might|could|would|potentially|potential to|designed to|aimed at|should|if|unless|provided that|only when|subject to|approximately|about\s+\d|roughly|around\s+\d|up to|under (?:certain|specific) conditions|in selected markets|when available|where available|depending on)\b/gi;
const supply = /\b(?:third[- ]party|externally (?:built|developed|provided)|licensed from|external (?:provider|model|vendor)|supplier.s model)\b/i;
const own = /\b(?:proprietary|in[- ]house|internally (?:built|developed)|developed internally|built (?:entirely )?by us|our own (?:ai|model)|own[s]? the model|trained from scratch)\b/i;
const autonomous = /\b(?:independent(?:ly)?|without (?:any )?(?:human|manual|staff|operator|employee)|no (?:human|manual|staff|operator|employee)|zero (?:staff|human|manual)|unattended|end.to.end automation|fully automat\w*|completely automat\w*|self[- ]driving|autonom\w*|does not (?:need|require) (?:any )?(?:human|manual)|never requires? (?:a )?human)\b/i;
const assisted = /\b(?:assist(?:s|ed|ing)?|aids?|supports? (?:human|analysts?|doctors?|staff|employees?)|helps?|suggested|human[- ](?:assisted|supervised)|subject to (?:human|staff)|with (?:human|manual|staff) (?:oversight|review|approval|supervision)|requires? (?:human|manual)|reviewed by (?:humans?|staff)|(?:employees|staff|analysts|humans?) (?:must )?review\w*)\b/i;
const labor = /\b(?:replac\w* (?:all |our |[\d,]+ )?(?:staff|workers?|jobs?|human\w*|agents?|employees?)|eliminat\w* (?:the need for |all |[\d,]+ )?(?:staff|workers?|jobs?|human\w*)|work of \d+)\b/i;
const availability = /\b(?:available|unavailable|launched?|released?|shipped?|roll(?:ed|ing)? out|live (?:in|on|for)|on the market|access(?:ible)? (?:to|in|now)|customers can now|now includes|on sale|in production)\b/i;
const comparison = /\b(?:outperform\w*|beats?|better than|superior to|more accurate than|faster than|than (?:humans?|experts?|doctors?|people)|human[- ]level|competitive (?:advantage|edge)|best.performing|exceeds? human)\b/i;
const negation = /\b(?:never|cannot|can.t|doesn.t|didn.t|isn.t|aren.t|hasn.t|not(?! only)|no (?:ai|model|automation|such)|failed to|unable to|unavailable|nonexistent|absent)\b/i;
const capability = /\b(?:uses?|used|integrat\w+|employ\w*|includes?|features?|deployed|incorporat\w+|runs? on|powered by|ai[- ]powered|built with|implemented|(?:have|has|built|created|provides?|adds?|offers?|delivers?) (?:an? |our )?(?:generative )?(?:ai|artificial intelligence|machine learning))\b/i;
const safety = /\b(?:saf(?:e|ety|eguar)\w*|protect\w*|no errors|error[- ]free|blocks? (?:attacks?|threats?)|privacy|secure\w*|bias[- ]free|unbiased|fairness|prevents?|prevention|never (?:fails?|misses?|leaks?|shares?)|respects? .{0,30}exclusions|eliminates? risk|guaranteed safe)\b/i;
const expertise = /\b(?:diagnos\w*|medical advice|prescri\w+|legal advice|lawyer|attorney|doctor|clinical (?:advice|decision)|certified expert|professional advice)\b/i;
const benefit = /\b(?:sav(?:e[sd]?|ings)|cheaper|faster|cut[s]?|reduce[sd]?|lower[s]?|increas\w*|boost\w*|improv\w*|doubl\w*|productivity|revenue|profits?|returns?|earn\w*|efficien\w*|speed up)\b/i;
const tasks = {
  draft:/\b(?:draft|compos|writ|rewrit)\w*\b/i, generate:/\b(?:generat(?:e|ing)|creat(?:e|ing)|produc(?:e|ing)|build)\w*\b/i,
  resolve:/\b(?:resolv|settle|close)\w*\b/i, process:/\b(?:process|handl|complet)\w*\b/i,
  detect:/\b(?:detect(?!or)|identif|recogniz|recognis|finds?|spot|flag|scan)\w*\b/i,
  predict:/\b(?:predict|forecast)\w*\b/i, classify:/\b(?:classif|sort|categoriz)\w*\b/i,
  summarize:/\b(?:summari[sz]|condens)\w*\b/i, translate:/\btranslat\w*\b/i,
  manage:/\b(?:manag|execut|trad(?:e|ing))\w*\b/i, approve:/\b(?:approv|decid|decisions?)\w*\b/i,
  recommend:/\b(?:recommend|suggest|propos)\w*\b/i, analyse:/\b(?:analy[sz]|evaluat)\w*\b/i,
  answer:/\b(?:answer|respond|repl(?:y|ies))\w*\b/i, block:/\b(?:block|prevent|stop)\w*\b/i,
  audit:/\baudit(?:s|ed|ing)?\b/i, diagnose:/\bdiagnos\w*\b/i, track:/\b(?:track|monitor)\w*\b/i
};
const metrics = [
 ['false positive rate',/false[- ]positive (?:rate|ratio)/i],['false negative rate',/false[- ]negative (?:rate|ratio)/i],
 ['error rate',/\berror (?:rate|frequency)\b/i],['recall',/\b(?:recall|sensitivity|true[- ]positive rate)\b/i],
 ['precision',/\b(?:precision|positive predictive value)\b/i],['specificity',/\bspecificity\b/i],
 ['accuracy',/\b(?:accuracy|accurate|correctly classified)\b/i],['detection rate',/\bdetection rate\b/i],
 ['success rate',/\bsuccess rate\b/i],['cost',/\b(?:costs?|expenses?|spending|cheaper)\b/i],
 ['time',/\b(?:time|hours?|minutes?|seconds?|faster)\b/i],['productivity',/\b(?:productivity|throughput)\b/i],
 ['returns',/\b(?:returns?|yield|roi)\b/i],['revenue',/\b(?:revenue|sales)\b/i],['profit',/\bprofits?\b/i],
 ['labour',/\b(?:headcount|employees?|workers?|jobs?)\b/i],['adoption',/\b(?:adoption|adopted|deployed across|used by|users?|customers?|locations?|branches)\b/i],
 ['coverage',/\b(?:requests?|orders?|tasks?|claims?|cases?|transactions?|complaints?|tickets?|invoices?|calls?)\b/i]
];
const performance=new Set(metrics.slice(0,8).map(m=>m[0]));
const money=new Set(['cost','time','productivity','returns','profit','revenue','labour']);
const measurement = /(?:[$£€]\s*)?[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\s*(?:percentage points?|percent(?:age)?\b|%|hours?\b|minutes?\b|seconds?\b|x\b|times\b|dollars?\b|employees?\b|workers?\b|users?\b|jobs?\b|customers?\b|locations?\b|branches?\b)|[$£€]\s*\d+(?:,\d{3})*(?:\.\d+)?/gi;
function quantities(text) {
 return Array.from(text.matchAll(measurement),m=>{
  const raw=m[0], num=raw.match(/[+-]?\d[\d,]*(?:\.\d+)?/)[0];
  const unit=/percentage point/i.test(raw)?'pp':/%|percent/i.test(raw)?'%':
    raw.match(/[$£€]/)?.[0]||raw.split(num).at(-1).trim().toLowerCase().replace(/s$/,'');
  const prefix=text.slice(Math.max(0,m.index-28),m.index);
  const bound=/\b(?:up to|as much as)\s*$/i.test(prefix)?'potential':
    /\b(?:at least|no less than|minimum of)\s*$/i.test(prefix)?'min':
    /\b(?:at most|no more than|maximum of)\s*$/i.test(prefix)?'max':
    /\b(?:over|above|more than|exceeds?)\s*$/i.test(prefix)?'above':
    /\b(?:under|below|less than|fewer than)\s*$/i.test(prefix)?'below':'exact';
  return {raw,unit,value:Number(num.replace(/,/g,'')),bound};
 });
}
const terms = (s,re) => [...new Set(Array.from(s.matchAll(re),m=>m[0].toLowerCase()))];
function describe(text) {
 const q=quantities(text), metricNames=metrics.filter(([,rx])=>rx.test(text)).map(([k])=>k);
 const actions=Object.keys(tasks).filter(k=>tasks[k].test(text)&&!(k==='audit'&&/\b(?:an |the |independent )audit\b/i.test(text)));
 let metric=metricNames[0]||'';
 if(metric==='adoption' && actions.length && metricNames.includes('coverage') && !/adopt|users|deployed across/i.test(text)) metric='coverage';
 if(metric==='labour' && !labor.test(text) && !/headcount|jobs|employee[s]? replaced/i.test(text)) metric=metricNames.find(k=>k==='coverage'||k==='adoption')||metric;
 const isAssisted=assisted.test(text), isAuto=autonomous.test(text);
 const autonomy=/\b(?:not (?:fully )?autonom\w*|not (?:fully )?automated|does not (?:operate|act) independently)\b/i.test(text)?'qualified':
   isAuto?'independent':isAssisted?'assisted':/\b(?:automat\w*|automates?)\b/i.test(text)?'automated':'unspecified';
 const qualifiers=terms(text,hedges);
 const scope={
  version:text.match(/\b(?:v(?:ersion)?\s*)\d+(?:\.\d+){0,3}\b/i)?.[0].replace(/^version\s*/i,'v').toLowerCase(),
  product:text.match(/\b(?:[Pp]roduct|[Pp]latform|[Aa]pp|[Mm]odel)\s+([A-Z][\w-]*\d[\w.-]*|[A-Z])\b/)?.[1],
  region:text.match(/\b(?:Canada|China|Japan|India|France|Germany|Brazil|Australia|United Kingdom|United States|Europe|California|Ontario|EU|USA|UK)\b/i)?.[0],
  period:text.match(/\b(?:(?:Q[1-4]|H[12])\s+)?20(?:1|2|3)\d\b/i)?.[0],
  tier:text.match(/\b(?:free|paid|premium|enterprise|basic|pro)\s+(?:tier|plan|subscription)\b/i)?.[0].split(' ')[0],
  population:text.match(/\b(?:non[- ]academic|academic|general[- ]purpose|positive[- ]only|positive (?:samples|cases|examples)|negative (?:samples|cases|examples)|adult|pediatric|paediatric|children|students|professionals|beginners|mixed (?:texts?|samples?|cases?))\b/i)?.[0],
  denominator:text.match(/\b(?:per|out of|among|of (?:all|the))\s+(?:\d+\s+)?(?:users?|patients?|accounts?|orders?|customers?|sessions?|claims?|requests?|transactions?|documents?|positive cases?|tasks?|cases?)\b/i)?.[0].split(' ').at(-1),
  conditions:text.match(/\b(?:laboratory|lab|real[- ]world|field|production|controlled)\s+(?:test\w*|setting\w*|conditions?|environment|use|data)\b/i)?.[0].split(' ')[0],
  comparator:text.match(/\b(?:versus|vs\.?|compared (?:to|with)|than|outperform\w*|beats?)\s+(?:a |the )?(humans?|experts?|doctors?|novices?|previous version|baseline|manual workflow|other models?)\b/i)?.[1],
  horizon:text.match(/\b(?:daily|weekly|monthly|quarterly|annually|annual|yearly|per (?:day|week|month|year))\b/i)?.[0]
 };
 for(const k of Object.keys(scope))if(!scope[k])delete scope[k];
 return {q,metric,metricNames,actions,scope,autonomy,qualifiers,
   stage:future.test(text)?'planned':stage.test(text)?'experimental':'present',
   negated:negation.test(text.replace(/\b(?:no more than|no less than|not only|does not require (?:a )?human)\b/ig,'')),
   thirdParty:supply.test(text),proprietary:own.test(text),
   available:availability.test(text),comparison:comparison.test(text),safety:safety.test(text),
   expertise:expertise.test(text),benefit:benefit.test(text),labour:labor.test(text),
   endUser:text.match(/\b(?:for|to|by)\s+(?:all |our )?(customers?|consumers?|patients?|schools?|developers?|analysts?|investors?|businesses?|doctors?|students?|employees?)\b/i)?.[1]||null};
}
// Preserve exact spans. Never copy a number from another clause.
const boundary=/(?:[.!?](?=\s|$)|[;\n])+|(?:(?:,\s*|\s+)(?:and|but|while|also|yet|however)\b\s+|,\s+)(?=(?:(?:it|our ai|the (?:system|model|product)|we|can|now|also|independently|automatically|fully|only|does not|did not|never|cannot|not|is|will)\s+)*(?:[a-z-]*ai\b|generat|cut|reduc|sav|increas|detect|predict|writ|compos|draft|summari|translat|provid|requir|process|achiev|block|use|offer|creat|improv|support|assist|recommend|approv|manag|automate|automat|eliminat|has\b|is\b|are\b|deliver|claim|reach|handl|resolv|identif|diagnos|track|monitor|operat|outperform|earn|perform|work|did\b|does\b|can\b|could\b|fail|replac|lower|boost|classif|never\b|no\b|\d+\s*%))/gi;
function segments(input) {
 const rows=[];let start=0,separator='';
 function take(end){
  const part=input.slice(start,end),text=part.trim();
  if(!text)return;
  const at=start+part.indexOf(text);
  rows.push({text,start:at,end:at+text.length,separator});
 }
 for(const m of input.matchAll(boundary)){
  const lead=input.slice(start,m.index).trim();
  if(!/[.!?;\n]/.test(m[0])&&(/^(?:it|we|our ai|the (?:model|platform|system|tool))$/i.test(lead)||
    m[0].includes(',')&&/^(?:if|unless|when|where|under|subject to|provided)\b/i.test(lead)))continue;
  take(m.index);start=m.index+m[0].length;separator=m[0];
 }
 take(input.length);
 return rows;
}
const titles={testing:'Test coverage',ownership:'Technology ownership',integration:'AI integration',autonomy:'Degree of automation',
 coverage:'Processing coverage',benefit:'Financial or productivity benefit',performance:'Measured performance',
 availability:'Availability',comparison:'Comparative performance',safety:'Safety or safeguards',expertise:'Professional expertise',
 adoption:'Scale of adoption',capability:'Specific AI capability',none:'No specific AI representation'};
function facets(text,d,related) {
 if(!related || /\?$/.test(text) || /\b(?:vision|mission|dream|aspire|future of|impact of ai|revolutionary|transformative)\b/i.test(text)&&!d.actions.length&&!d.q.length&&!d.available&&!d.proprietary)return ['none'];
 const kinds=[];
 if(/\b(?:benchmark|test results?|study|evaluation)\b/i.test(text)&&/\b(?:all|every|complete|representative|unselected)\b/i.test(text))kinds.push('testing');
 if(d.proprietary||d.thirdParty)kinds.push('ownership');
 if(d.autonomy!=='unspecified'||d.labour&&!d.q.length)kinds.push('autonomy');
 if(d.q.length && d.metric==='coverage')kinds.push('coverage');
 if(d.metric==='adoption'&&d.q.length)kinds.push('adoption');
 if(!d.comparison&&(d.benefit&&!performance.has(d.metric)&&(d.metric||d.q.length||/\b(?:sav(?:e[sd]?|ings)|cheaper|faster|efficien\w*)\b/i.test(text))||d.q.length&&money.has(d.metric)))kinds.push('benefit');
 if(!d.comparison&&performance.has(d.metric)||d.q.length&&!d.metric)kinds.push('performance');
 if(d.available)kinds.push('availability');
 if(d.comparison)kinds.push('comparison');
 if(d.safety)kinds.push('safety');
 if(d.expertise)kinds.push('expertise');
 if(/\b(?:uses?|deploys?|integrat\w*|powered by|runs? on|embedded|implemented|incorporat\w*)\b/i.test(text)&&ai.test(text))kinds.push('integration');
 if(d.actions.length&&kinds.includes('integration')&&!kinds.includes('autonomy')&&!d.q.length&&!d.safety&&!d.expertise)kinds.push('capability');
 if(!kinds.length && (d.actions.length || capability.test(text) || /\b(?:exists?|does not exist)\b/i.test(text)))kinds.push(d.actions.length?'capability':'integration');
 return kinds.length?kinds:['none'];
}
const required={testing:'selection',ownership:'ownership',integration:'integration',autonomy:'autonomy',coverage:'rate',benefit:'benefit',performance:'rate',availability:'rollout',comparison:'comparison',safety:'safety',expertise:'professional',adoption:'integration',capability:'absent'};
function split(input,context={}) {
 if(typeof input!=='string'||input.length>D.config.limits.characters)throw RangeError('Use a passage of up to 4,000 characters.');
 let previous=null;
 const result=[];
 for(const part of segments(input)){
  const {text,separator}=part, facts=describe(text);
  const direct=ai.test(text);
  const joined=!!previous&&(!/[.!?;\n]/.test(separator)||/^(?:it|this (?:system|product)|the (?:model|platform|system|tool))\b/i.test(text));
  const inherited=joined&&previous.related&&!direct;
  const related=direct||inherited||context.aiContext===true;
  if(inherited&& !/[.!?;\n]/.test(separator) && !/\b(?:currently|already|today|now|in production)\b/i.test(text)){
    if(previous.stage!=='present')facts.stage=previous.stage;
    if(!facts.qualifiers.length)facts.qualifiers=previous.qualifiers.filter(q=>!['up to','about','approximately'].includes(q));
  }
  const question=input[part.end]==='?';
  const aspects=facets(text,facts,related&&!question);
  const group='span-'+part.start;
  for(const facet of aspects){
    const measurable=['performance','benefit','coverage','adoption','comparison'].includes(facet);
    const warning=terms(text,/\b(?:all|guarantee\w*|always|never|every|fully|independently|proprietary|only|without (?:any )?(?:human|manual)(?: supervision| intervention)?|no human involvement|outperform\w*|best|unlimited)\b|\d+(?:\.\d+)?\s*%/gi);
    const scope={...facts.scope,...context.scope};
    const requiredEvidence=D.policies[required[facet]]?.request||'Specify what the AI does, for whom and under what conditions.';
    result.push({id:'C'+(result.length+1),group,text,start:part.start,end:part.end,facet,kind:titles[facet],
      context:inherited?'AI context inherited from a related clause':context.aiContext===true?'AI context confirmed by reviewer':'',
      company:context.company||null,product:scope.product||null,audience:context.audience||facts.endUser,claimDate:context.claimDate||null,
      scope,scopeConflict:Object.keys(facts.scope).some(k=>context.scope?.[k]&&String(context.scope[k]).toLowerCase()!==facts.scope[k].toLowerCase()),stage:facts.stage,autonomy:facts.autonomy,qualifiers:facts.qualifiers,negated:facts.negated,actions:facts.actions,
      quantitative:measurable&&facts.q.length>0,measurement:measurable&&facts.q.length===1?facts.q[0]:null,
      metric:measurable?facts.metric:null,ambiguousMetric:measurable&&facts.metricNames.filter(k=>performance.has(k)).length>1,wording:warning,requiredEvidence,
      impression:facet==='none'?'No bounded proposition isolated':(facts.stage==='present'?'Current':facts.stage==='planned'?'Planned':'Experimental')+' · '+titles[facet].toLowerCase()+
        (facet==='autonomy'?' ('+facts.autonomy+')':'')+(facts.negated?' · negative wording':'')+(facts.qualifiers.length?' · qualified':'')});
  }
  previous={related,stage:facts.stage,qualifiers:facts.qualifiers};
 }
 if(result.length>D.config.limits.units)throw RangeError('Too many distinct claims. Submit a shorter passage.');
 return result;
}
Object.assign(D,{describe,segments,split,ai,performance,negation});
})(globalThis.DetectorRules);
