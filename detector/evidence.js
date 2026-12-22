(function(D){
'use strict';
const dateOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const normal=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s\u2010-\u2015-]+/g,' ').trim();
const words=s=>new Set(normal(s).match(/[a-z0-9]+/g)||[]);
function reference(url) {
 const m=/^https?:\/\/([a-z0-9]+(?:[.-][a-z0-9]+)*)(?::\d{1,5})?(?:[/?#][^\s\\]*)?$/i.exec(url||'');
 return m?m[1].toLowerCase().replace(/^www\./,''):'';
}
function prepare(evidence,cutoff){
 if(!Array.isArray(evidence)||evidence.length>D.config.limits.sources)throw RangeError('Supply at most 20 evidence passages.');
 const items=evidence.map((item,i)=>{
  const text=item.text??item.excerpt??'';
  if(typeof text!=='string'||text.length>D.config.limits.characters)throw RangeError('Each source must contain at most 4,000 characters.');
  const pieces=D.segments(text);
  if(pieces.length>D.config.limits.passages)throw RangeError('Use a shorter, focused source excerpt.');
  return {...item,text,host:reference(item.url),index:i,id:item.id||'E'+(i+1),pieces:pieces.map(row=>({...row,facts:D.describe(row.text)}))};
 });
 // Conservative connected components. One host, same passage or shared origin cannot multiply votes.
 const parents=items.map(x=>x.index), owner=new Map();
 const find=i=>parents[i]===i?i:find(parents[i]);
 for(const x of items){
  if(!x.host||!x.text.trim()||!dateOK(x.date)||x.date>cutoff||!D.config.sourceTypes.includes(x.source))continue;
  const keys=[x.host&&'host:'+x.host,x.origin&&'origin:'+normal(x.origin),x.text.trim()&&'text:'+normal(x.text).replace(/[^\p{L}\p{N}]/gu,'')];
  for(const k of keys.filter(Boolean)){
   if(owner.has(k))parents[find(x.index)]=find(owner.get(k));
   else owner.set(k,x.index);
  }
 }
 const interested=new Set(items.filter(x=>x.source==='issuer'||x.independent===false).map(x=>find(x.index)));
 return items.map(x=>({...x,cluster:find(x.index)+1,dependent:interested.has(find(x.index))}));
}
const uncertain=/\b(?:uncertain|inconclusive|no (?:reliable )?evidence|no significant|not statistically|not significant|unconfirmed|not verified|not tested|not evaluated|could not (?:confirm|verify|determine)|insufficient|unclear|unknown|unverified|alleg\w*|disputed|reported by the company|(?:company|issuer|vendor|seller|manufacturer) (?:stated|said|reported|says|claims|announced|advertised)|no independent|claimed|promised|advertised|would|may|might|could be|denied|denies)\b/i;
const mismatch=/\b(?:wrong (?:product|version)|different (?:product|model|version|population|cohort|denominator|period|task|test set|benchmark|time period)|not comparable|obsolete|outdated|superseded|last year|previously|old systems?|prior versions?|earlier versions?)\b/i;
const selective=/\b(?:cherry[- ]picked|selected (?:only|the best)|best (?:run|result|of)|excluded (?:all )?(?:failures|failed|unsuccessful)|only (?:successful|winning)|omitted (?:failed|unsuccessful|losing)|hand[- ]picked|unrepresentative)\b/i;
const demo=/\b(?:demo(?:nstration)?|simulation|simulated|mock[- ]?up|staged|prerecorded|pre-recorded)\b/i;
const observed=/\b(?:test(?:s|ed|ing)?|measured|demonstrated|achieved|observed|saw|verified|confirmed|study|reported|found|recorded|audit(?:ed)?|result\w*|registered|averaged|reached|was|were|showed|delivered|detected|produced|replaced|eliminated|reduced|cut|increased|saved|accuracy of|had|is|works?|can|successfully)\b/i;
const limited=/\b(?:only (?:in|on|for|with|when|after)|limited to|requires? (?:a |an )?(?:paid|separate|additional)|subject to|except (?:for|when)|excluding|subset of|selected (?:users|customers|markets))\b/i;
const broad=/\b(?:every\w*|always|any|all|unlimited|worldwide|universally|never|entire\w*|fully|100\s*%)\b/i;
const missingAI=/\b(?:no (?:ai|machine learning|model|algorithm)(?! (?:errors?|failures?|bias|risks?|defects?|issues?|problems?))|without (?:any )?ai|(?:does|did|do|was|is|were) not (?:actually )?(?:use|using|run|deploy|involve|include|implement|have|powered by|integrate) (?:any |an )?(?:ai|machine learning|model)|never (?:used|implemented|deployed) (?:any )?ai|ai (?:was |is )?(?:not (?:used|deployed|integrated)|absent|nonexistent)|(?:ai |the )?(?:feature|system|model) (?:did |does )?not exist)\b/i;
const fixed=/\b(?:only (?:fixed |static |predefined |hard.coded )?(?:rules|scripts|templates)|(?:rules|script|template)[- ]only|(?:fixed|hard.coded|static|predefined) rules (?:alone|only)|entirely rule.based)\b/i;
const manual=/\b(?:(?:staff|humans?|employees?|agents?|workers?|contractors?|analysts?) (?:were |are )?(?:manually )?(?:must |have to |had to )?(?:approve|review|handle|perform|process|complete|enter|make|decide|resolve|intervene)\w*|(?:requires?|required|needs?|needed|involves?) (?:a |an )?(?:human|staff|manual|employee|operator)|(?:human|staff|manual|employee|operator) (?:review|approval|assistance|intervention|oversight|supervision|sign.off|input|work) (?:is |was )?(?:required|mandatory|necessary)|(?:manually (?:completed|approved|processed|reviewed|entered)|(?:processed|completed|approved|reviewed) (?:by (?:humans?|staff|employees?|contractors?)|manually)))\b/i;
const positiveAI=/\b(?:uses?|used|deploy\w*|implemented|incorporat\w*|integrat\w*|runs? on|powered by|includes?|enabled|in use)\b/i;
const absentRelease=/\b(?:unavailable|did not ship|was not released|no access|not (?:yet )?(?:available|live|in production|launched)|could not access|had not launched|not rolled out|never (?:shipped|available|released)|demo only|only a (?:demo|prototype))\b/i;
const optionalHuman=/\b(?:optional|may|can|could|sometimes|not (?:required|necessary)|never required|no human|without (?:any )?(?:human|manual)|no longer|does not require|need not|not reviewed|did not require)\b/i;
const opposite=(a,b)=>a===b?'support':'conflict';
const outcome=(stance,rule,reason,codes=[],extra={})=>({stance,rule,reason,codes,...extra});
const skip=(rule,reason)=>outcome('excluded',rule,reason);
const partial=(rule,reason)=>outcome('partial',rule,reason);
const indirect=(rule,reason)=>outcome('indirect',rule,reason);
const irrelevant=reason=>outcome('irrelevant','topic',reason);
const tasks=['report','invoice','receipt','email','contract','application','refund','complaint','request','ticket','order','transaction','account','patient','tumor','fraud','defect','image','video','audio','text','file','document','translation','portfolio','investment','decision','prediction','alert','payment','password','attack','fall','loan','resume','applicant','meeting','diagnosis','scan','delivery','recommendation'];
function objects(s){
 const set=words(s);
 return tasks.filter(w=>set.has(w)||set.has(w+'s'));
}
const overlaps=(a,b)=>a.some(k=>b.includes(k));
function compareScope(c,item,p){
 const t=p.text, f=p.facts;
 const a=objects(c.text), b=objects(t);
 if(a.length&&b.length&&!overlaps(a,b))return irrelevant('The passage concerns a different object or workflow.');
 if(/\b(?:no (?:\w+ ){0,2}(?:were |was )?(?:detected|found|observed|identified|reported)|not (?:unavailable|unable|absent|impossible)|(?:claim|promise|assertion) (?:of|that)|(?:was|is|were) (?:false|wrong|inaccurate|misleading|incorrect)|no errors? (?:at|with))\b/i.test(t))
   return partial('polarity','Distinguish a statement about a claim or a negative result from an observed capability.');
 if(mismatch.test(t))return skip('mismatch','The passage signals a scope mismatch.');
 const fields=['company','product','version','region','tier','task','population','denominator','period','conditions','comparator','horizon','baseline','unit','metric','audience'];
 const given={...item.scope};
 if(item.company)given.company=item.company;
 const target={...c.scope};
 if(c.company)target.company=c.company;
 if(c.audience)target.audience=c.audience;
 for(const k of fields){
  const expected=target[k];
  const found=given[k]??(k==='audience'?f.endUser:f.scope[k]);
  if(expected&&found&&normal(expected)!==normal(found))return skip('scope.'+k,'Different '+k+' · '+expected+' versus '+found+'.');
  if(!expected&&found&&['product','version','region','tier'].includes(k)&&!(k==='tier'&&c.facet==='availability'&&broad.test(c.text)&&limited.test(t)))return partial('scope.'+k,'The evidence specifies a '+k+' absent from the claim. Confirm this scope in the claim context.');
  if(given[k]&&f.scope[k]&&normal(given[k])!==normal(f.scope[k]))return skip('scope.internal','The passage and its stated '+k+' disagree.');
 }
 for(const k of ['population','denominator','conditions','horizon','period','baseline']){
  const found=given[k]||f.scope[k];
  if(c.quantitative&&!!target[k]!==!!found)return partial('incomplete.'+k,'Confirm the same '+k+' on both sides of this comparison.');
 }
 if(c.claimDate && item.observedFrom && item.observedFrom>c.claimDate)return skip('later','The observed capability started after the representation.');
 if(c.claimDate && item.observedUntil && item.observedUntil<c.claimDate)return skip('earlier','The evidence covers an earlier period only.');
 if(c.claimDate && item.date>c.claimDate && item.coversClaimDate!==true && !(item.observedFrom&&item.observedUntil))return skip('later','A later publication needs explicit confirmation that it covers the original claim date.');
 if(c.claimDate && c.facet==='availability' && c.stage==='present' && /\b(?:since then|subsequently|later|now available|new version)\b/i.test(t)&&!item.coversClaimDate)return skip('later','A later release cannot verify availability at the time of advertising.');
 if(!target.period&&f.scope.period&&!c.quantitative&&!item.coversClaimDate)return partial('period','A dated observation needs a matched claim period.');
 if(item.current===false)return skip('outdated','Source marked as outdated for the comparison.');
 if(item.limitations && item.limitationsResolved!==true)return partial('limitations','Review the supplied limitations before relying on this observation.');
 if(c.quantitative && (item.representative===false || item.sampleAdequate===false || item.uncertaintyResolved===false))return partial('sample','The sample, uncertainty or representativeness needs review.');
 if(selective.test(t)&&c.facet!=='testing'&&!f.negated)return indirect('selection','Selected results may hide failures. Obtain the full test series.');
 if((demo.test(t)||f.stage==='experimental')&&!demo.test(c.text)&&!absentRelease.test(t))return partial('demo','A demonstration or trial does not establish production use.');
 if(f.stage==='planned'&&!absentRelease.test(t))return partial('projection','A prediction or roadmap is not an achieved result.');
 if(uncertain.test(t)||/\b(?:did not|does not|could not|failed to) (?:test|measure|confirm|establish|verify|assess|prove|evaluate|find)\b/i.test(t)||/\b(?:not|never) (?:confirmed|measured|demonstrated|established|proven|verified|tested)\b/i.test(t))return partial('uncertain','Attribution, uncertainty or lack of testing prevents a direct comparison.');
 if(limited.test(t)&&!(c.facet==='availability'&&broad.test(c.text)&&/\b(?:omitted|failed to disclose|concealed|did not disclose)\b/i.test(t))&&!limited.test(c.text)&&!absentRelease.test(t))return indirect('restriction','The passage describes narrower conditions. Check the offer for a missing qualification.');
 return null;
}
function comparison(c,item,p){
 const f=p.facts,t=p.text, q=c.measurement, m=f.q[0];
 if(c.ambiguousMetric||f.metricNames.filter(k=>D.performance.has(k)).length>1)return partial('metrics','Isolate measurements that mention several performance metrics.');
 if(!q||!c.metric||f.q.length!==1 ||item.metric!==true)return partial('measurement','Require a single observed value and explicit confirmation of the same measure, population, denominator and conditions.');
 if(c.metric!==f.metric||q.unit!==m.unit)return skip('metric','Units or metrics differ · '+c.metric+' '+q.unit+' versus '+(f.metric||'unknown')+' '+m.unit+'.');
 if(c.facet==='comparison'&&(!f.comparison||!c.scope.comparator||!f.scope.comparator&&!item.scope?.comparator))return partial('comparator','Match the compared group and task before interpreting the difference.');
 if(!observed.test(t)||f.negated||c.negated||m.bound!=='exact'||f.qualifiers.length||/\b(?:margin|interval|estimate\w*|rounded|nearly|range|between|roughly|approximately|up to|at best|about|plus or minus)\b|±|[<>]/i.test(t+' '+c.text))
   return partial('estimate','An estimate, range, negated figure or bound needs an interval-aware review.');
 if(/\b(?:thousand|million|billion|trillion)\b|\d(?:k|m|bn|b)\b|\d\s*[–—-]\s*\d|(?:\d|\s)[±~]\s*\d|(?:\s|^)\.\d|[A-Z]{2,3}[$£€]/i.test(c.text+' '+t))
   return partial('scale','Check currency, numerical scale, range and rounding before comparing.');
 const values=[q.value,m.value];
 if(values.some(v=>!Number.isFinite(v)||v<0||v>Number.MAX_SAFE_INTEGER)||q.unit==='pp'||
   (q.unit==='%'&&values.some(v=>v>100)&&!['revenue','returns','profit','productivity'].includes(c.metric)))
   return skip('range','The unit or numerical range requires manual review.');
 if(c.facet==='benefit'){
   if(c.metric==='labour'&&(!D.describe(c.text).labour||!f.labour))return partial('staff','Match actual jobs replaced, job equivalents and staff assisted separately.');
   if(!c.scope.baseline&&!item.scope?.baseline&&item.baselineMatched!==true)return partial('baseline','Confirm a like-for-like baseline and time horizon for the reported benefit.');
   const direction=s=>/\b(?:cut|reduc|lower|sav|decreas|drop|fell|fewer|replac|eliminat)\w*/i.test(s)?'down':
     /\b(?:boost|improv|increas|rais|gain|rose|grew|faster|higher)\w*/i.test(s)?'up':'level';
   if(direction(c.text)!==direction(t)||/\bto\s*\d/i.test(c.text)!==/\bto\s*\d/i.test(t))
    return skip('change','Distinguish the level, change from baseline and direction of change.');
 }
 const lower=/^(?:false positive rate|false negative rate|error rate)$/.test(c.metric);
 const cmp=q.value-m.value;
 const delta=Number(cmp.toFixed(8));
 const value={claimed:q.value,observed:m.value,unit:q.unit,metric:c.metric,bound:q.bound,
   difference:delta,differenceUnit:q.unit==='%'?'percentage points':q.unit};
 const shortfall=lower?cmp<0:cmp>0;
 const satisfied={min:cmp<=0,max:cmp>=0,above:cmp<0,below:cmp>0,exact:cmp===0}[q.bound];
 if(satisfied===undefined||(!satisfied&&q.bound==='exact'&&!shortfall))return partial('exact','A better observation does not establish an exact advertised figure.');
 const why='Claim '+q.raw+' · observed '+m.raw+' ('+c.metric+'). '+(satisfied?'The reported result meets this comparison.':'The reported result misses the stated measure. Check rounding, uncertainty and materiality.');
 return outcome(satisfied?'support':'conflict','numeric.'+q.bound,why,[c.facet==='benefit'?'benefit':c.facet==='comparison'?'comparison':c.facet==='adoption'?'integration':'rate'],{comparison:value});
}
function qualitative(c,item,p){
 const t=p.text,f=p.facts,source=D.describe(c.text),human=manual.test(t)&&!optionalHuman.test(t)&&(!f.negated||/undisclosed|not disclosed|without disclosure/i.test(t));
 const neg=f.negated, sameTask=overlaps(c.actions,f.actions), subject=overlaps(objects(c.text),objects(t));
 const absent=missingAI.test(t)||fixed.test(t)&&!neg;
 const direct=(positive,rule,why,codes)=>outcome(opposite(!c.negated,positive),rule,why,codes);
 if(c.quantitative&&c.facet==='coverage'&&c.actions.length&&!sameTask)return partial('endpoint','The same group may be counted at different steps. Check the action being measured.');
 if(c.quantitative)return comparison(c,item,p);
 switch(c.facet){
  case 'testing':
   if(selective.test(t)&&!neg&&/\b(?:trials?|runs?|tests?|benchmark|results?)\b/i.test(t))
    return direct(false,'selection','The record documents selective exclusions from the advertised set. Verify the protocol.',['selection']);
   return partial('protocol','Compare inclusion rules and retained trials with the full protocol.');
  case 'ownership':{
   if(source.thirdParty===source.proprietary)return partial('layer','Identify which component the company says it owns.');
   if(f.proprietary&&f.thirdParty)return partial('layer','A licensed model and proprietary application can coexist.');
   const licensed=f.thirdParty&&/\b(?:model|engine|technology|api|software|ai)\b/i.test(t);
   const original=f.proprietary&&/\b(?:model|engine|technology|software|ai)\b/i.test(t);
   if(!licensed&&!original)return irrelevant('There is no evidence about who developed this component.');
   if(/\b(?:hosting|hosted|infrastructure|data provider|training data)\b/i.test(t))return partial('layer','Hosting or data supply does not establish ownership of the model.');
   if(!observed.test(t)&&!positiveAI.test(t)&&!/\b(?:built|licensed|developed|owned)\b/i.test(t))return partial('ownership','No development or licensing evidence located.');
   return direct((source.proprietary?original:licensed)!==neg,'layer','Compare ownership of the same component, separate from hosting or integration.',['ownership']);
  }
  case 'integration':
   if(absent)return direct(false,'absent','The passage explicitly reports an absent AI function or a rules-only implementation.',[fixed.test(t)?'rules':'absent']);
   if(D.ai.test(t)&&positiveAI.test(t)&&!neg)return direct(true,'deployment','The passage reports use of AI. This verifies integration only.',[]);
   return irrelevant('The passage does not establish AI deployment.');
  case 'autonomy':{
   if(source.labour&&!/\b(?:replaced|eliminated|retained|still employed|no jobs)\b/i.test(t))return partial('labour','Task automation cannot establish positions eliminated.');
   if(source.labour)return direct(!neg&&!/retained|still employed|no jobs/i.test(t),'jobs','The record concerns staffing outcomes. Verify equivalent workload.',['benefit']);
   if(c.autonomy==='qualified')return partial('negation','The statement limits autonomy. Confirm the specific manual step.');
   if(c.autonomy==='assisted'){
    if(neg||!f.actions.some(k=>c.actions.includes(k))&&c.actions.length)return partial('assistance','Verify the assisted action, not just the presence of staff.');
    if((sameTask||subject||!c.actions.length)&&((f.autonomy==='assisted'&&observed.test(t))||(human&&D.ai.test(t)&&!neg)))
     return outcome('support','assistance','The stated task includes assistance or review. Human participation is compatible with this wording.');
    return partial('assistance','Verify the assistance itself. Human oversight alone does not contradict a qualified promise.');
   }
   if(/\b(?:human|manual|staff) (?:review|approval|assistance|intervention|oversight|supervision) (?:is |was )?(?:not |never )required\b/i.test(t))return outcome('support','noStep','The record explicitly rules out a required human step.');
   if(f.autonomy==='qualified'&&c.autonomy==='independent')return outcome('conflict','qualified','The account explicitly denies independent operation.',['autonomy']);
   if(c.autonomy==='independent'&&sameTask&&/\bwith (?:human|staff|manual) (?:supervision|approval|oversight|review)\b/i.test(t)&&!neg)
    return outcome('conflict','supervision','The matched operation included supervision despite a promise of independent completion.',['autonomy']);
   if(human){
    if(/\b(?:for testing|to evaluate|for quality|audit purposes|optional|occasionally)\b/i.test(t)||
       /\b(?:humans?|staff|employees?|agents?) (?:review|check|approve)\w*/i.test(t)&&!/\b(?:must|have to|had to|required|necessary|mandatory|every|all|instead)\b/i.test(t))
     return indirect('oversight','Observing a review does not prove that it is required for delivery.');
    if(!sameTask&&!subject&&!/\b(?:required|mandatory|manual\w*|must|need\w*|requires?|every|all|by hand|instead)\b/i.test(t))return partial('task','Confirm that staff completed the promised task.');
    if(c.autonomy==='automated'&&!broad.test(c.text)&&!sameTask&&!/\b(?:manually|by hand|instead)\b/i.test(t))return indirect('oversight','A review step can coexist with partial automation. Check the promised endpoint.');
    const hidden=/\b(?:secretly|undisclosed|without disclosure|not disclosed|concealed|unreported|hidden)\b/i.test(t);
    return outcome('conflict','requiredStep','The evidence describes a required staff step. Compare who completes the advertised task.',hidden?['autonomy','hidden']:['autonomy']);
   }
   if(f.autonomy==='independent'&&(!neg||/does not require/i.test(t))&&(observed.test(t)||/\b(?:operate\w*|run\w*|without|no human|no manual)\b/i.test(t)))
    return outcome('support','autonomous','The passage explicitly describes operation without the relevant manual step.');
   return partial('unknownStep','An observed output does not identify who approved or completed it.');
  }
  case 'availability':
   if(broad.test(c.text)&&limited.test(t)&&/\b(?:omitted|failed to disclose|concealed|did not disclose)\b/i.test(t))
    return outcome('conflict','omission','The record explicitly documents a required access condition missing from the broad offer.',['rollout','omission']);
   if(absentRelease.test(t))return direct(false,'notReleased','The record says the feature was unavailable in the matched setting.',demo.test(t)?['rollout','demo']:['rollout']);
   if(f.available&&broad.test(c.text)&&!broad.test(t))return partial('breadth','A limited release cannot establish universal access.');
   if(f.available&&!neg)return direct(true,'release','Dated evidence describes availability for the compared scope.',['rollout']);
   return partial('release','A working system is not proof of a public release.');
  case 'benefit':
   if(!f.benefit||!c.metric||c.metric!==f.metric)return partial('benefit','The claimed benefit needs a matched outcome and baseline.');
   if(!/\b(?:no (?:savings|improvement|increase|reduction)|did not (?:save|increase|reduce|improve))\b/i.test(t))
    return partial('effect','Establish direction and benefit relative to an explicit baseline.');
   return direct(false,'effect','The passage directly denies the benefit.',['benefit']);
  case 'comparison':
   if(!c.scope.comparator||!f.scope.comparator&&!item.scope?.comparator)return partial('control','A named comparison group is required.');
   if(!f.comparison||!observed.test(t))return partial('control','Obtain results for both sides of the comparison.');
   if(!sameTask&&!subject&&!c.scope.task)return partial('control','Verify the same task before comparing competitors.');
   return direct(!neg,'comparison','The excerpt directly addresses the performance comparison.',['comparison']);
  case 'safety':
  case 'expertise':
   if(!sameTask&&!subject)return partial('specialist','A generic capability cannot substantiate this assurance.');
   if(c.facet==='safety'?!f.safety:!f.expertise)return partial('endpoint','The observed endpoint differs from the claimed safeguard or professional task.');
   if(broad.test(c.text)&&!neg)return partial('universal','Successful examples cannot establish an exception-free safety assurance.');
   break;
  case 'performance':
  case 'adoption':return partial('metric','Specify the result, unit and comparator.');
 }
 if(/\b(?:by hand|manually|by (?:the )?(?:team|humans?|staff|employees?|workers?)|(?:humans?|staff|employees?|workers?) (?:generate|write|draft|process|classif|detect|complete|answer)\w*)\b/i.test(t)&&!D.ai.test(t))
  return partial('actor','The passage may describe work by a person rather than the AI.');
 if(neg&&!broad.test(c.text)&&/\b(?:one (?:sample|case|test|occasion)|a single|once|sometimes|occasionally)\b/i.test(t))
   return indirect('exception','One failure is compatible with a non-universal capability.');
 if(absent&&c.facet==='capability')return direct(false,'absent','The advertised AI operation is explicitly absent.',[fixed.test(t)?'rules':'absent']);
 if(!sameTask)return irrelevant('No matching action on the claimed task.');
 if(objects(c.text).length&&!subject)return partial('object','The action is similar but its object is unconfirmed.');
 if(f.actions.length>1&&neg)return indirect('negation','Several actions share a negation. Identify its target.');
 if(broad.test(c.text)&&!broad.test(t)&&!neg)return partial('breadth','One successful observation cannot support universal coverage.');
 if(f.qualifiers.length)return partial('qualifier','The report qualifies the action. Check the limits.');
 if(!observed.test(t)&&!neg&&!/\b(?:generates|drafts|writes|composes|summarizes|detects|resolves|analyzes|classifies|diagnoses|prevents|translates|approves|predicts|processes)\b/i.test(t))return partial('observation','Task words alone do not establish an observed result.');
 const code=c.facet==='safety'?'safety':c.facet==='expertise'?'professional':'integration';
 return direct(!neg,'task','The same action is described with '+(neg?'negative':'affirmative')+' wording. Check what the verb refers to.',[code]);
}
function check(c,item,cutoff){
 const base={id:item.id,index:item.index,source:item.source,url:item.url,date:item.date,cluster:item.cluster,
   independent:!item.dependent,verifiedOrigin:!!item.origin&&item.independent===true};
 const reject=(rule,reason)=>[{...base,...skip(rule,reason)}];
 if(!item.text.trim()||!item.pieces.length)return reject('empty','Supply a focused excerpt.');
 if(!D.config.sourceTypes.includes(item.source)||!item.host||!dateOK(item.date))return reject('provenance','Provide an attributable source, a valid URL and a full publication date.');
 if(item.date>cutoff)return reject('cutoff','Publication falls after the review cutoff.');
 if(item.matched!==true)return reject('unmatched','Confirm product, version, task, period and audience before comparing.');
 if(item.status && !['observation','finding','documentation','test'].includes(item.status))return reject('status','This status alone cannot establish operation or a contradiction.');
 if(item.sampleSize!=null&&(!Number.isSafeInteger(item.sampleSize)||item.sampleSize<1))return reject('sample','Invalid sample size.');
 if([item.observedFrom,item.observedUntil].some(v=>v&&(!dateOK(v)||v>cutoff))||item.observedUntil&&item.observedFrom>item.observedUntil)return reject('period','Invalid observation period.');
 const repeated=s=>normal(s).replace(/^(?:our|this|the)\s+/,'').replace(/[.!?]+$/,'');
 if(repeated(item.text)===repeated(c.text))return reject('repeat','The claim is repeated without verification.');
 return item.pieces.map(p=>{
  const result=compareScope(c,item,p)||qualitative(c,item,p);
  if(result.stance!=='conflict')result.codes=[];
  return {...base,...result,passage:p.text,start:p.start,end:p.end};
 });
}
Object.assign(D,{dateOK,prepare,check,reference});
})(globalThis.DetectorRules);
