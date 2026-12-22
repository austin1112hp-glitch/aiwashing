(function (D) {
'use strict';
const ai = /\b(?:ai|artificial intelligence|machine[- ]learning|deep learning|neural networks?|large language models?|llms?|generative models?|chatbots?|foundation models?)\b/i;
const future = /\b(?:will|forthcoming|soon|next (?:year|quarter|month)|plans? to|projected|expected to|expects? to|intends? to|roadmap|aims? to|anticipates?|scheduled to|not yet released)\b/i;
const stage = /\b(?:developing|research(?:ing)?|in development|under development|experimental|experimenting|prototype|proof of concept|pilot(?:ing)?|trial phase|testing phase|beta|demonstration only)\b/i;
const hedges = /\b(?:may(?!\s+\d)|might|could(?! not)|would|potentially|potential to|designed to|aimed at|should|if|unless|provided that|only when|subject to|nearly|typically|estimated|no worse than|approximately|about\s+\d+|roughly|around\s+\d+|up to|as much as|not necessarily|under (?:certain|specific) conditions|in selected markets|when available|where available|depending on)\b/gi;
const supply = /\b(?:third[- ]party|externally (?:built|developed|provided)|licensed from|external (?:provider|model|vendor|infrastructure|training data)|supplier.s model)\b/i;
const own = /\b(?:proprietary|develop\w* (?:\w+ ){0,4}internally|in[- ]house|internally (?:built|developed)|developed internally|built (?:entirely )?by us|our own (?:ai|model)|own[s]? the model|trained from scratch)\b/i;
// An adverb must modify operation or task completion, never verification or a reporter.
const operational=/\b(?:operat\w*|run[s]?|ran|function\w*|work\w*|act\w*|decid\w*|perform\w*|execut\w*|finish\w*)\b/i;
const autonomous=/\b(?:unattended|end.to.end automation|fully automat\w*|completely automat\w*|self[- ]driving|autonom(?:ous(?:ly)?|y)|independent (?:operation|execution|completion|decisions?))\b/i;
const noStaff=/\b(?:without (?:requiring )?(?:any |a )?(?:supervision|assistance|intervention|human|manual|staff|operator|employee|people)|(?:no|zero) (?:human|manual|staff|operator|employee)|(?:does not|doesn't|did not|never) (?:need|require)s? (?:a |any )?(?:human|manual|staff)|(?:human|manual|staff) (?:review|intervention|supervision|approval|assistance|input) (?:is |was )?(?:not |never )required)\b/i;
const assisted=/\b(?:assist(?:s|ed|ing)?|aids?|supports? (?:human|analysts?|doctors?|staff|employees?)|helps?|suggested|human[- ](?:assisted|supervised)|subject to (?:human|staff)|with (?:human|manual|staff) (?:intervention|assistance|oversight|review|approval|supervision)|requires? (?:human|manual)|reviewed by (?:humans?|staff)|(?:employees|staff|analysts|humans?) (?:must )?review\w*)\b/i;
const labor=/\b(?:(?:replac\w*|eliminat\w*) (?:the need for |all |our |[\d,]+ )?(?:staff|workers?|jobs?|human\w*|agents?|employees?|accountants?|analysts?|doctors?|lawyers?|them)|work of \d+)\b/i;
// Resolve what is negated before assigning an autonomy or capability stance.
const requirement=/\b(?:(?:not|never|no longer|doesn't|didn't) (?:need|require)(?:s|d|ed)? (?:an? |any )?(?:human|manual|staff|operator)|(?:human|manual|staff) (?:review|intervention|supervision|approval|assistance|input|oversight) (?:is |was )?(?:not |never |no longer )(?:required|needed|necessary))\b/i;
const refusal=/\b(?:not(?! only)|never|cannot|no longer|can't|couldn't|doesn't|didn't|isn't|wasn't|failed to|unable to|incapable of)\b/i;
const taskObjects=['report','invoice','receipt','email','contract','application','refund','complaint','request','ticket','order','transaction','account','patient','tumor','fraud','defect','image','video','audio','text','file','document','translation','portfolio','investment','decision','prediction','alert','payment','password','attack','fall','loan','resume','applicant','meeting','diagnosis','scan','delivery','recommendation'];
const zeroTasks=new RegExp("\\b(?:no|none of (?:the|these|our|those|its)|not (?:a single|one)|zero|0) "+
 "(?:(?:relevant|eligible|assigned|submitted|tested|completed|processed|customer|individual|incoming|sampled|requested|independently|successfully) ){0,3}"+
 "(?:"+taskObjects.join('|')+"|task|case|record|item|job|message|claim|output)s?\\b",'i');
const zeroStaff=/\b(?:no|zero|0) (?:human|manual|staff|operator|employee) (?:intervention|review|assistance|approval|involvement|input|supervision|verification|oversight|help|work)\b/i;
// Absence of verification is about the investigator, not the AI's behavior.
const inquiry=String.raw`(?:investigat|examin|test|evaluat|assess|check|establish|determin|address|consider|measur|verif|confirm|substantiate|replicat|validat|reproduc|resolv|prov|explor)\w*`;
const unexamined=new RegExp("\\b(?:(?:not|never|cannot|can't|couldn't|didn't|wasn't|unable to|failed to) (?:independently |actually |directly )?"+inquiry+
 "|(?:remains?|is|was) (?:unknown|unclear|unresolved|outside (?:the )?scope)|no (?:test|study|investigation|evaluation) (?:of|examined|assessed|addressed|determined|established))\\b",'i');
const inquiryQuestion=new RegExp('\\b(?:'+inquiry+'|ask(?:ed|s|ing)?) (?:independently |actually |directly )?whether\\b','i');
function workflow(text,actions){
 // Resolve the investigation before removing investigator adverbs from task wording.
 const untested=unexamined.test(text),question=inquiryQuestion.test(text);
 const unresolved=untested||question;
 const speech=text.replace(/\bwithout (?:human|manual) (?:label\w*|training|data collection|testing|maintenance|evaluation)\b/ig,'').replace(/\bindependently (?:test|verif|evaluat|assess|confirm|audit|measur|report|investigat|review|publish|develop)\w*/gi,'');
 const noRequirement=requirement.test(speech);
 const noStep=zeroStaff.test(speech),noTasks=zeroTasks.test(speech);
 const independent=autonomous.test(speech)||noStaff.test(speech)||noStep||noRequirement||Array.from(speech.matchAll(/\bindependently\b/gi)).some(m=>{
  const left=speech.slice(0,m.index).split(/[,:;]/).pop().trim().split(/\s+/).slice(-5).join(' ');
  const right=speech.slice(m.index+m[0].length).trim().split(/\s+/)[0];
  const task=w=>operational.test(w)||Object.entries(tasks).some(([k,rx])=>k!=='audit'&&rx.test(w));
  return task(right)||task(left)&&!/\b(?:tests?|researchers?|auditors?|analysts?|investigators?)\b/i.test(left);
 });
 const denied=noTasks||refusal.test(speech.replace(requirement,''));
 const automated=/\bautomat\w*\b/i.test(speech);
 const required=/\b(?:needs?|requires?|needed|required) (?:a |an |any )?(?:human|staff|manual|operator)\b/i.test(speech);
 const uncertain=unresolved||noRequirement&&denied||/\b(?:(?:not|can't|doesn't|didn't|cannot) (?:always|consistently|reliably|necessarily)|not clear|unclear whether|not necessarily|not every|not consistently|not reliably|not in all|sometimes|not without difficulty)\b/i.test(speech);
 const limited=!unresolved&&denied&&(independent||automated);
 const autonomy=unresolved?'unspecified':limited?'qualified':independent?'independent':assisted.test(speech)||required?'assisted':automated?'automated':'unspecified';
 const actor=/\b(?:ai|model|system|tool|robot|software|platform)\b/i.exec(speech)?.[0]||null;
 const necessity=uncertain?'uncertain':limited?'independenceDenied':noRequirement||noStep?'notRequired':required?'required':
   /\boptional(?:ly)?\b/i.test(speech)?'optional':independent?'independent':assisted.test(speech)?'assisted':'unspecified';
 // A requirement for doing X is not an observation that the system did X.
 const taskUnresolved=limited||required&&/\bto \w+/i.test(speech)||noRequirement&&actions.length>0;
 return {actor,autonomy,necessity,taskUnresolved,uncertain,noTasks,untested,question};
}
function component(text){
 if(/\b(?:third.party|external|licensed|proprietary|in.house) (?:cloud |training )?(?:data|infrastructure|hosting)\b/i.test(text))return 'infrastructure';
 if(/\b(?:third.party|proprietary|in.house|licensed) (?:ai )?(?:app|application|interface|front.end)\b/i.test(text))return 'application';
 if(/\b(?:model|engine|llm|api)\b/i.test(text))return 'model';
 if(/\b(?:app|application|interface|front.end)\b/i.test(text))return 'application';
 return 'unspecified';
}
const denial=/\b(?:not|never|cannot|no longer|can't|doesn't|didn't|isn't|hasn't|without|no)\b/i;
function localNegation(text,facet,d){
 const s=text.toLowerCase().replace(/[’]/g,"'").replace(/\b(?:not only|no more than|no less than)\b/g,'');
 if(facet==='autonomy'&&!d.labour)return d.autonomy==='qualified'||d.autonomy==='assisted'&&denial.test(s);
 if(facet==='ownership')return denial.test(s.split(/\b(?:third.party|proprietary|in.house|external|licensed)\b/)[0]);
 if(facet==='integration')return /\b(?:no (?:ai|machine learning)|without (?:any )?ai|ai (?:was |is )?(?:not|never|no longer) (?:used|integrated|deployed|available)|(?:not|never|cannot|no longer|doesn't|didn't|isn't) (?:actually )?(?:use|deploy|integrate|have|include|involve|run|exist|powered by)\w* (?:any |an )?(?:ai|machine learning))\b/.test(s);
 if(facet==='availability')return /\b(?:unavailable|not (?:yet )?(?:available|launched|released|shipped|in production)|no longer|never (?:available|launched|released)|isn't available)\b/.test(s);
 if(d.autonomy==='independent'&&noStaff.test(s))return denial.test(s.replace(noStaff,''));
 return d.negated;
}
const availability = /\b(?:available|unavailable|launched?|released?|shipped?|roll(?:ed|ing)? out|live (?:in|on|for)|on the market|access(?:ible)? (?:to|in|now)|customers can now|now includes|on sale|in production)\b/i;
const comparison = /\b(?:outperform\w*|beats?|better than|superior to|more accurate than|faster than|than (?:humans?|experts?|doctors?|people)|human[- ]level|competitive (?:advantage|edge)|best.performing|exceeds? human)\b/i;
const negation = /\b(?:no longer|never|cannot|can.t|doesn.t|didn.t|isn.t|aren.t|hasn.t|not(?! only)|no (?:ai|model|automation|such)|failed to|unable to|incapable of|couldn.t|wasn.t|unavailable|nonexistent|absent)\b/i;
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
// Direction applies to levels. A reduction, endpoint or relative gain has its own semantics.
const metrics = [
 ['false positive rate',/\bfalse[- ]positive (?:rate|ratio)/i,'lower'],
 ['false negative rate',/\bfalse[- ]negative (?:rate|ratio)/i,'lower'],
 ['error rate',/\berrors?(?: rate| frequency| reduction)?\b/i,'lower'],
 ['failure rate',/\bfailures?(?: rate| frequency| reduction)?\b/i,'lower'],
 ['recall',/\b(?:recall|sensitivity|true[- ]positive rate)\b/i,'higher'],
 ['precision',/\b(?:precision|positive predictive value)\b/i,'higher'],
 ['specificity',/\bspecificity\b/i,'higher'],
 ['accuracy',/\b(?:accuracy|accurate|correctly classified)\b/i,'higher'],
 ['detection rate',/\bdetection rate\b/i,'higher'],
 ['success rate',/\bsuccess rate\b/i,'higher'],
 ['energy',/\b(?:energy|electricity|kwh|wh|kilowatt[- ]hours?|watt[- ]hours?|joules?)\b/i,'lower'],
 ['cost',/\b(?:costs?|expenses?|spending|cheaper|price|fees?)\b|[$£€]|\bdollars?\b/i,'lower'],
 ['throughput',/\b(?:throughput|processing capacity|(?:transactions?|invoices?|tasks?|requests?) per (?:second|minute|hour|day))\b/i,'higher'],
 ['time',/\b(?:time|duration|latency|hours?|minutes?|milliseconds?|seconds?|faster|ms)\b/i,'lower'],
 ['productivity',/\bproductivity\b/i,'higher'],
 ['returns',/\b(?:returns?|yield|roi)\b/i,'higher'],
 ['revenue',/\b(?:revenue|sales)\b/i,'higher'],
 ['profit',/\bprofits?\b/i,'higher'],
 ['labour',/\b(?:headcount|employees?|workers?|jobs?|workforce)\b/i,'neutral'],
 ['adoption',/\b(?:adoption|adopted|deployed across|used by|users?|customers?|locations?|branches?|installations?|deployments?)\b/i,'neutral'],
 ['coverage',/\b(?:requests?|orders?|tasks?|claims?|cases?|transactions?|complaints?|tickets?|invoices?|calls?)\b/i,'neutral']
];
const directions=Object.fromEntries(metrics.map(([name,,direction])=>[name,direction]));
const performance=new Set(['false positive rate','false negative rate','error rate','failure rate','recall','precision','specificity','accuracy','detection rate','success rate']);
const money=new Set(['cost','time','energy','throughput','productivity','returns','profit','revenue','labour']);
// Compare observed values to the claimed threshold. Match inclusive phrases first.
// Metric preference is separate from the truth of an explicit inequality.
const operators=Object.freeze({
 min:{symbol:'>=',matches:/(?:\b(?:at least|no less than|minimum of|greater than or equal to|equal to or greater than|lower bound of)|≥|>=)$/i,test:(v,n)=>v>=n},
 max:{symbol:'<=',matches:/(?:\b(?:at most|no more than|no greater than|maximum of|less than or equal to|equal to or less than|upper bound of|within)|≤|<=)$/i,test:(v,n)=>v<=n},
 above:{symbol:'>',matches:/(?:\b(?:over|above|more than|greater than|higher than|in excess of|exceeds?)|>)$/i,test:(v,n)=>v>n},
 below:{symbol:'<',matches:/(?:\b(?:under|below|less than|fewer than|lower than)|<)$/i,test:(v,n)=>v<n},
 potential:{matches:/\b(?:up to|as much as)$/i},
 exact:{symbol:'=',test:(v,n)=>v===n}
});
const amount=String.raw`(?:[$£€]\s*)?[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`;
const units=String.raw`(?:percentage points?\b|percent(?:age)?\b|%|kilowatt[- ]hours?\b|watt[- ]hours?\b|kwh\b|wh\b|joules?\b|hours?\b|minutes?\b|milliseconds?\b|ms\b|seconds?\b|x\b|times\b|dollars?\b|employees?\b|workers?\b|users?\b|jobs?\b|customers?\b|locations?\b|branches?\b|installations?\b|deployments?\b|transactions?\b|invoices?\b|requests?\b|tasks?\b)`;
const measurement=new RegExp(amount+'\\s*'+units+'|(?=[$£€])'+amount,'gi');
const endpoint='('+amount+'(?:\\s*'+units+')?)';
const intervalPattern=new RegExp('(?:\\b(between)\\s+)?'+endpoint+'\\s*(to\\b|and\\b|[-–—])\\s*'+endpoint,'gi');
function quantity(raw){
 const num=raw.match(/[+-]?\d[\d,]*(?:\.\d+)?/)[0];
 const unit=/percentage point/i.test(raw)?'pp':/%|percent/i.test(raw)?'%':
    raw.match(/[$£€]/)?.[0]||raw.split(num).at(-1).trim().toLowerCase().replace(/(?<!m)s$/,'').replace(/^ms$/,'millisecond');
 return {raw,unit,value:Number(num.replace(/,/g,''))};
}
// Counts describe experimental inputs only when their local syntax marks
// sampling or participation. A throughput, outcome or adoption count is a result.
function sampleCounts(text){
 const samples=[];
 const count=/\b(\d[\d,]*)\s+(?:(?:academic|adult|pediatric|mixed|general-purpose|eligible|test|sampled|randomly selected)\s+)?(invoices?|documents?|requests?|transactions?|tasks?|customers?|users?|participants?|patients?|people|images?|records?|samples?|cases?|texts?|orders?|examples?|employees?|workers?)\b/gi;
 for(const m of text.matchAll(count)){
  const before=text.slice(0,m.index).trimEnd(),after=text.slice(m.index+m[0].length).trimStart();
  if(/^(?:per\b|\/)/i.test(after)||/\b\d+\s+(?:out )?of$/i.test(before))continue;
  const study=/\b(?:test\w*|evaluat\w*|stud\w*|trial|experiment|assess\w*|examined|benchmark\w*|measured|dataset|sample)\b/i.test(text);
  const across=study&&/\b(?:against|across)$/i.test(before)&&
   /\b(?:tested|testing|evaluated|evaluating|assessed|examined|benchmarked|conducted|performed)\b/i.test(before);
  const setup=study&&/\b(?:on|with|using|included|involved|used|tested|evaluated|assessed|examined|sample of|dataset of|sample size (?:of|was))$/i.test(before);
  const participant=/^(?:(?:were|are) (?:tested|examined|evaluated|sampled|selected|enrolled)|participated|took part|enrolled)\b/i.test(after);
  if(setup||across||participant)samples.push({count:Number(m[1].replace(/,/g,'')),unit:m[2].toLowerCase(),start:m.index,end:m.index+m[0].length});
 }
 return samples;
}
function quantities(text) {
 const samples=sampleCounts(text);
 const intervals=[];
 // Look for two related endpoints before matching individual points. Require a
 // measured unit on at least one end. Keep bare dates and identifiers separate.
 for(const m of text.matchAll(intervalPattern)){
  const [,between,left,join,right]=m;
  if(/^and$/i.test(join)&&!between)continue;
  const a=quantity(left),b=quantity(right);
  if(!a.unit&&!b.unit)continue;
  const prefix=text.slice(0,m.index);
  if(/(?:\b(?:v(?:ersions?)?|references?|plans?|sample size|dated)\s*|\d[-.])$/i.test(prefix))continue;
  const unit=a.unit&&b.unit&&a.unit!==b.unit?'incompatible':a.unit||b.unit;
  const kind=/confidence interval/i.test(text)?'confidence':/\b(?:approximat\w*|estimat\w*|around|about|roughly)\b/i.test(text)?'estimated':'range';
  intervals.push({raw:m[0],lower:a.value,upper:b.value,unit,kind,start:m.index,end:m.index+m[0].length});
 }
 const q=[];
 let wording='',last=0;
 for(const m of text.matchAll(measurement)){
  if(intervals.some(r=>m.index>=r.start&&m.index<r.end)||samples.some(r=>r.start===m.index))continue;
  const prefix=text.slice(0,m.index).trimEnd().replace(/\s+(?:a|an|the)$/i,'');
  const bound=Object.keys(operators).find(key=>operators[key].matches?.test(prefix))||'exact';
  const match=operators[bound].matches?.exec(prefix);
  if(match&&bound!=='potential'){
   // Remove just the operator, so "higher than" cannot become a relative gain
   // and "no greater than" cannot negate the proposition.
   wording+=text.slice(last,match.index)+' ';
   last=match.index+match[0].length;
  }
  q.push({...quantity(m[0]),bound});
 }
 return {q,intervals,samples,wording:wording+text.slice(last)};
}
function semantics(text,metric,q){
 const lower=/\b(?:cut|reduc|lowered|sav|decreas|drop|fell|fewer|cheaper)\w*/i.test(text);
 const higher=/\b(?:boost|increas|rais|gain|rose|grew|growth|higher)\w*/i.test(text);
 const endpoint=/\bto\s*[$£€]?\s*\d/i.test(text)&&!/\bup to\b/i.test(text);
 const improvement=/\bimprov\w*\b/i.test(text);
 const replaced=metric==='labour'&&labor.test(text);
 const form=endpoint?'level':replaced?'replacement':/\bfaster\b/i.test(text)?'speed':
   lower&&higher?'unclear':lower?'reduction':higher?'increase':improvement?'improvement':'level';
 let direction=directions[metric]||'unknown';
 if(form==='reduction'||form==='increase'){
  if(direction==='neutral')direction='unknown';
  else if(form==='reduction')direction=direction==='lower'?'higher':'lower';
 }else if(['speed','improvement','replacement'].includes(form))direction='higher';
 if(metric==='coverage'&&q?.unit==='%')direction='higher';
 const statistic=/\b(?:average|averaged|mean)\b/i.test(text)?'mean':
  /\bmedian\b/i.test(text)?'median':/\b(?:maximum(?! of)|peak|worst[- ]case)\b/i.test(text)?'maximum':
  /\bminimum(?! of)\b/i.test(text)?'minimum':'unspecified';
 const timing=metric==='time'?(/\b(?:response|latency|respond\w*)\b/i.test(text)?'response':
  /\b(?:process\w*|complet\w*)\b/i.test(text)?'processing':''):'';
 return {direction,form,statistic,timing,requiresBaseline:form!=='level'||endpoint&&lower||['returns','revenue','profit','productivity'].includes(metric)};
}
const terms = (s,re) => [...new Set(Array.from(s.matchAll(re),m=>m[0].toLowerCase()))];
function describe(text) {
 text=text.replace(/[’]/g,"'");
 const {q,intervals,samples,wording}=quantities(text), metricNames=metrics.filter(([,rx])=>rx.test(text)).map(([k])=>k);
 const actions=Object.keys(tasks).filter(k=>tasks[k].test(text)&&!(k==='audit'&&/\b(?:an |the |independent )audit\b/i.test(text)));
 let metric=metricNames[0]||'';
 if(metric==='adoption' && actions.length && metricNames.includes('coverage') && !/adopt|users|deployed across/i.test(text)) metric='coverage';
 if(metric==='labour' && !q.length && !labor.test(text) && !/headcount|jobs|employee[s]? replaced/i.test(text)) metric=metricNames.find(k=>k==='coverage'||k==='adoption')||metric;
 const operation=workflow(text,actions),autonomy=operation.autonomy;
 const qualifiers=terms(text,hedges);
 if(operation.uncertain)qualifiers.push(operation.untested?'question not investigated or resolved':operation.question?'research question without a finding':'uncertain frequency or scope');
 if(q.length&&/(?:[<>≥≤]|\b(?:no (?:higher|lower|better|fewer|smaller|larger|worse) than|at (?:or|around)|beyond|exceeding|upwards of|in the region of|close to|approach\w*|underneath|approximately|roughly|almost|circa|in the vicinity of|not exceeding|at a minimum|at a maximum|or (?:higher|lower|less|more|better|greater|above|below))\b)/i.test(wording))qualifiers.push('unclear bound');
 if(/\b(?:not|never|cannot|can't|without) (?:not|never|unable|impossible|unavailable|without|fail to)\b/i.test(text))qualifiers.push('ambiguous negation');
 if(/\b(?:not (?:yet |necessarily )?(?:guarantee|in every|available in every)|no guarantee|not yet|previously|formerly|used to|in the past)\b/i.test(text)||/\bno longer\b/i.test(text)&&!['independenceDenied','notRequired'].includes(operation.necessity))qualifiers.push('timing or limited assurance');
 const scope={
  generation:text.match(/\b(?:generation|gen)\s*([0-9]+)\b/i)?.[1],
  company:text.match(/\b(?:[Cc]ompany|[Ff]irm|[Vv]endor)\s+([A-Z][\w-]*)\b/)?.[1],
  benchmark:text.match(/\b[Bb]enchmark\s+([A-Z][\w-]*)\b/)?.[1],
  version:text.match(/\b(?:v(?:ersion)?\s*)\d+(?:\.\d+){0,3}\b/i)?.[0].replace(/^version\s*/i,'v').toLowerCase(),
  product:text.match(/\b(?:[Pp]roduct|[Pp]latform|[Aa]pp|[Mm]odel)\s+([A-Z][\w-]*)\b/)?.[1],
  region:text.match(/\b(?:Canada|China|Japan|India|France|Germany|Brazil|Australia|United Kingdom|United States|Europe|California|Ontario|EU|USA|UK)\b/i)?.[0],
  period:text.match(/\b(?:(?:Q[1-4]|H[12])\s+)?20(?:1|2|3)\d\b/i)?.[0],
  tier:text.match(/\b(?:free|paid|premium|enterprise|basic|pro)\s+(?:tier|plan|subscription|subscribers?|customers?|users?)\b/i)?.[0].split(' ')[0],
  population:text.match(/\b(?:non[- ]academic|academic|general[- ]purpose|positive[- ]only|positive (?:samples|cases|examples)|negative (?:samples|cases|examples)|adult|pediatric|paediatric|children|students|professionals|beginners|mixed (?:texts?|samples?|cases?))\b/i)?.[0],
  denominator:text.match(/\b(?:per|out of|among|of (?:all|the))\s+(?:\d+\s+)?(?:users?|patients?|accounts?|orders?|customers?|sessions?|claims?|requests?|transactions?|invoices?|documents?|positive cases?|tasks?|cases?)\b/i)?.[0].split(' ').at(-1),
  conditions:text.match(/\b(?:laboratory|lab|real[- ]world|field|production|controlled)\s+(?:test\w*|setting\w*|conditions?|environment|use|data)\b/i)?.[0].split(' ')[0],
  comparator:text.match(/\b(?:versus|vs\.?|compared (?:to|with)|than|outperform\w*|beats?)\s+(?:a |the )?(humans?|experts?|doctors?|novices?|previous version|baseline|manual workflow|other models?)\b/i)?.[1],
  horizon:text.match(/\b(?:per (?:second|minute|hour)|daily|weekly|monthly|quarterly|annually|annual|yearly|per (?:day|week|month|year))\b/i)?.[0]
 };
 if(/^(?:was|were|is|are|has|had|uses?|will|does|in|for|on|that|and|the|accuracy|achieves?|achieved|version|report\w*|measured|results?|test\w*|found|model|system|to|can|not|claims?|said)$/i.test(scope.product))delete scope.product;
 for(const k of Object.keys(scope))if(!scope[k])delete scope[k];
 return {q,intervals,samples,metric,metricNames,measure:semantics(wording,metric,q[0]),actions,scope,operation,autonomy,qualifiers,
   stage:future.test(text)?'planned':stage.test(text)?'experimental':'present',
   negated:operation.noTasks||negation.test(wording.replace(requirement,'').replace(/\b(?:no more than|no less than|not only|does not require (?:a )?human)\b/ig,'')),
   component:component(text),thirdParty:supply.test(text),proprietary:own.test(text),
   available:availability.test(text),comparison:comparison.test(text),safety:safety.test(text),
   expertise:expertise.test(text),benefit:benefit.test(text),labour:labor.test(text),
   endUser:text.match(/\b(?:for|to|by)\s+(?:all |our )?(customers?|consumers?|patients?|schools?|developers?|analysts?|investors?|businesses?|doctors?|students?|employees?)\b/i)?.[1]||null};
}
// Preserve exact spans. Never copy a number from another clause.
const boundary=/(?:[.!?](?=\s|$)|[;\n])+|(?:(?:,\s*|\s+)(?:and|but|while|also|yet|however)\b\s+|,\s+)(?=(?:(?:it|our ai|the (?:system|model|product)|we|can|now|also|independently|automatically|fully|only|does not|did not|do not|never|cannot|not|is|was|were|has not|will)\s+)*(?:[a-z-]*ai\b|develop|licens|host|train|built|deploy|integrat|generat|cut|reduc|sav|increas|detect|predict|writ|compos|draft|summari|translat|provid|requir|process|achiev|block|use|offer|creat|improv|support|assist|recommend|approv|manag|automate|automat|eliminat|has\b|is\b|are\b|deliver|claim|reach|handl|resolv|identif|diagnos|track|monitor|operat|outperform|earn|perform|work|did\b|does\b|can\b|could\b|fail|replac|lower|boost|classif|never\b|no\b|\d+\s*%))/gi;
function segments(input,evidence=false) {
 const rows=[];let start=0,separator='';
 function take(end){
  const part=input.slice(start,end),text=part.trim();
  if(!text)return;
  const at=start+part.indexOf(text);
  rows.push({text,start:at,end:at+text.length,separator});
 }
 for(const m of input.matchAll(boundary)){
  const lead=input.slice(start,m.index).trim();
  if(m[0]==='.'&&/\b(?:inc|corp|ltd)$/i.test(lead)&&/^\s+[a-z]/.test(input.slice(m.index+1)))continue;
  // A bare second number shares the reporting verb. Keep multiple observations
  // together until the excerpt identifies their samples or separate subjects.
  if(evidence&&!/[.!?;\n]/.test(m[0])&&/^\d+(?:\.\d+)?\s*%/.test(input.slice(m.index+m[0].length))&&/\d\s*%/.test(lead))continue;
  if(/\band\b/i.test(m[0])&&/\bbetween\s+[$£€]?[+-]?[\d.,]+\s*(?:%|[\w -]+)?$/i.test(lead))continue;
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
 const numeric=d.q.length||d.intervals.length;
 if(!related || /\?$/.test(text) || /\b(?:vision|mission|dream|aspire|future of|impact of ai|revolutionary|transformative)\b/i.test(text)&&!d.actions.length&&!numeric&&!d.available&&!d.proprietary)return ['none'];
 const kinds=[];
 if(/\b(?:benchmark|test results?|study|evaluation)\b/i.test(text)&&/\b(?:all|every|complete|representative|unselected)\b/i.test(text))kinds.push('testing');
 if(d.proprietary||d.thirdParty)kinds.push('ownership');
 if(d.autonomy!=='unspecified'||d.labour&&!numeric)kinds.push('autonomy');
 if(numeric && d.metric==='coverage')kinds.push('coverage');
 if(d.metric==='adoption'&&numeric)kinds.push('adoption');
 if(!d.comparison&&(d.benefit&&!performance.has(d.metric)&&(d.metric||numeric||/\b(?:sav(?:e[sd]?|ings)|cheaper|faster|efficien\w*)\b/i.test(text))||numeric&&money.has(d.metric)))kinds.push('benefit');
 if(!d.comparison&&performance.has(d.metric)||numeric&&!d.metric)kinds.push('performance');
 if(d.available)kinds.push('availability');
 if(d.comparison)kinds.push('comparison');
 if(d.safety)kinds.push('safety');
 if(d.expertise)kinds.push('expertise');
 if(!((d.proprietary||d.thirdParty)&&d.negated)&&/\b(?:uses?|deploys?|integrat\w*|powered by|runs? on|embedded|implemented|incorporat\w*)\b/i.test(text)&&ai.test(text))kinds.push('integration');
 if(d.actions.length&&!(d.actions.every(k=>k==='approve')&&/\bapproval\b/i.test(text))&&d.autonomy==='independent'&&!d.labour&&!numeric&&!d.safety&&!d.expertise&&!d.available&&!d.benefit)kinds.push('capability');
 if(d.actions.length&&kinds.includes('integration')&&!kinds.includes('autonomy')&&!numeric&&!d.safety&&!d.expertise)kinds.push('capability');
 if(!kinds.length && (d.actions.length || capability.test(text) || /\b(?:exists?|does not exist)\b/i.test(text)))kinds.push(d.actions.length?'capability':'integration');
 return kinds.length?[...new Set(kinds)]:['none'];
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
  if(inherited)facts.scope={...previous.subject,...facts.scope};
  const group='span-'+part.start;
  for(const facet of aspects){
    const negated=localNegation(text,facet,facts);
    const measurable=['performance','benefit','coverage','adoption','comparison'].includes(facet);
    const warning=terms(text,/\b(?:all|guarantee\w*|always|never|every|fully|independently|proprietary|only|without (?:any )?(?:human|manual)(?: supervision| intervention)?|no human involvement|outperform\w*|best|unlimited)\b|\d+(?:\.\d+)?\s*%/gi);
    const scope={...facts.scope,...context.scope};
    const requiredEvidence=D.policies[required[facet]]?.request||'Specify what the AI does, for whom and under what conditions.';
    result.push({id:'C'+(result.length+1),group,text,start:part.start,end:part.end,facet,kind:titles[facet],
      context:inherited?'AI context inherited from a related clause':context.aiContext===true?'AI context confirmed by reviewer':'',
      company:context.company||null,product:scope.product||null,audience:context.audience||facts.endUser,claimDate:context.claimDate||null,
      scope,scopeConflict:Object.keys(facts.scope).some(k=>context.scope?.[k]&&String(context.scope[k]).toLowerCase()!==facts.scope[k].toLowerCase()),stage:facts.stage,autonomy:facts.autonomy,qualifiers:facts.qualifiers,component:facts.component,negated,actions:facts.actions,
      operation:facts.operation,interval:measurable?facts.intervals[0]||null:null,
      quantitative:measurable&&(facts.q.length>0||facts.intervals.length>0),measurement:measurable&&!facts.intervals.length&&facts.q.length===1?facts.q[0]:null,
      metric:measurable?facts.metric:null,measure:measurable?facts.measure:null,ambiguousMetric:measurable&&facts.metricNames.filter(k=>performance.has(k)).length>1,wording:warning,requiredEvidence,
      impression:facet==='none'?'No bounded proposition isolated':(facts.stage==='present'?'Current':facts.stage==='planned'?'Planned':'Experimental')+' · '+titles[facet].toLowerCase()+
        (facet==='autonomy'?' ('+facts.autonomy+')':'')+(negated?' · negative wording':'')+(facts.qualifiers.length?' · qualified':'')});
  }
  previous={related,subject:Object.fromEntries(Object.entries(facts.scope).filter(([k])=>['product','version','region','period','tier'].includes(k))),stage:facts.stage,qualifiers:facts.qualifiers};
 }
 if(result.length>D.config.limits.units)throw RangeError('Too many distinct claims. Submit a shorter passage.');
 return result;
}
Object.assign(D,{taskObjects,operators,localNegation,noStaff,directions:Object.freeze(directions),describe,segments,split,ai,performance,negation});
})(globalThis.DetectorRules);
