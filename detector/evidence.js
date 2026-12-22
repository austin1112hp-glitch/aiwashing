(function(D){
'use strict';
const dateOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const normal=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s\u2010-\u2015-]+/g,' ').trim();
const words=s=>new Set(normal(s).match(/[a-z0-9]+/g)||[]);
function reference(url) {
 const m=/^https?:\/\/([a-z0-9]+(?:[.-][a-z0-9]+)*)(?::\d{1,5})?(?:[/?#][^\s\\]*)?$/i.exec(url||'');
 if(!m)return '';
 const port=String(url).match(/^https?:\/\/[^/?:#]+:(\d+)/i)?.[1];
 if(port&&Number(port)>65535||m[1].length>253||m[1].split('.').some(label=>label.length>63))return '';
 return m[1].toLowerCase().replace(/^www\./,'');
}
// Keep the original character ranges even when a quote is followed by a new observation.
function clauses(text,issuer){
 const breaks=/[.!?]["”’»)]{1,3}(?=\s|$)|(?:,\s*|\s+)(?:and|but|whereas|while|yet|however)\s+(?=(?:an? |the )?(?:independent (?:test|lab|research|team|auditor|study|investigat)|researchers?|investigators?|auditors?|tests?|study|company|vendor|manufacturer|we |our (?:independent )?test|version |product ))|[,:]\s+(?=(?:according to|(?:the )?(?:company|manufacturer|ceo) (?:said|says|stated)))/gi;
 // Keep distinct reporting actors separate in either order.
 let delimiters=issuer?new RegExp(breaks.source+'|(?:,\\s*|\\s+)(?:and|but|whereas|while|yet|however)\\s+(?=(?:the )?'+issuer.source+')','giu'):breaks;
 // Preserve an explicit result following a question in the same sentence.
 if(/\bwhether\b/i.test(text))delimiters=new RegExp(delimiters.source+'|(?:,?\\s+)(?:and|but)\\s+(?=(?:then )?(?:found|confirmed|established|determined|verified|showed) that\\b)','giu');
 let at=0;
 const rows=[];
 function add(stop){
  for(const p of D.segments(text.slice(at,stop),true)){
   if(!/[\p{L}\p{N}]/u.test(p.text))continue;
   rows.push({...p,start:p.start+at,end:p.end+at,facts:D.describe(p.text),links:[]});
  }
 }
 for(const m of text.matchAll(delimiters)){add(m.index+(/^[.!?]/.test(m[0])?m[0].length:0));at=m.index+m[0].length}
 add(text.length);
 return rows;
}
const attributed=/\b(?:according to (?:an? |the |its )?(?:company|firm|vendor|manufacturer|supplier|seller|press release|announcement|promotional material|product (?:website|page)|brochure|ceo)|(?:company|firm|manufacturer|vendor|spokesperson|founder|ceo|seller|supplier|press release|announcement|website|product page|brochure|advertisement|marketing materials?|promotional material)(?:['’]s (?:website|statement|release|advertising))? (?:has |had )?(?:says?|said|claims?|states?|stated|announc\w*|reports?|reported|advertis\w*|promis\w*|explains?|explained|touts?|insists?|declares?|wrote|boasts?|asserts?|suggests?|describes?)|marketed as|advertised as|press release|company[- ](?:reported|provided|supplied)|provided by the company|quot(?:ed|ing) (?:the )?(?:company|manufacturer|ceo)|self[- ]reported)\b/i;
const supplied=/\b(?:(?:figures?|data|results?|numbers?|measurements?|findings?|statistics?|estimates?).{0,55}(?:from|provided by|supplied by|based on|came from) (?:the )?(?:manufacturer|company|firm|vendor|seller)|(?:reli\w*|based|depend\w*) (?:entirely |solely |only )?on (?:the )?(?:issuer|company|manufacturer|vendor)|(?:company|manufacturer|vendor)[- ](?:provided|supplied|reported) (?:figures|data|results)|(?:company|manufacturer|vendor) (?:provided|supplied) (?:these |the )?(?:figures|data|results))\b/i;
const finding=/\b(?:measur(?:ed|ements?)|observed|test(?:s|ed|ing)?|audit(?:ed|ors?)?|study|researchers?|verif(?:ied|ication)|confirmed|evaluated|experiment|found|recorded|reviewers?|investigators?|investigation|inspection|demonstrated|regulator|decision|documented|reproduced|we (?:saw|ran|checked)|logs?|records?|field trial|benchmark)\b/i;
const ownObservation=/\b(?:independent(?:ly)?|our (?:own )?(?:test|study|audit|measurements?)|we (?:observed|tested|measured)|researchers? (?:measured|observed)|auditors? (?:found|verified))\b/i;
const restriction=/\b(?:(?:did not|does not|failed to) (?:state|describe|disclose|identify|report|specify) (?:the |its )?(?:test |evaluation )?(?:population|sample|denominator|baseline|metric|conditions|limitations)|(?:population|denominator|baseline|sample|test conditions) (?:is|was|were) (?:not (?:reported|disclosed|provided|specified)|unknown)|without (?:stating|confirming|saying) whether|exclusively|only (?:a |the )?selected|non[- ]representative|small sample|sample (?:was|of)(?! \d)|involved only|limited sample|no control group|before (?:the )?(?:feature|release|launch)|prior to (?:release|launch)|not (?:representative|generalizable|comparable|statistically significant)|could (?:also )?be (?:explained|due)|attributable to|different baseline|alternative explanation|failed to (?:replicate|substantiate)|the baseline (?:was|differed)|margin of error|confidence interval|not independently verified)\b/i;
const qualifierLead=/^(?:(?:and|but|however|also)[,\s]+)?(?:the|that|these|those|this|its|all|both|our|an?|it|they|only|in|under|on|for)\b/i;
const otherSubject=/\b(?:another|separate|different|unrelated|second|other) (?:experiment|test|team|study|research|trial|finding|system|product|analysis|observation|report)\b/i;
const connects=/\b(?:result\w*|samples?|stud(?:y|ies)|test(?:s|ing)?|finding\w*|figures?|data|trial|report|experiment\w*|participants?|population|measurement\w*|statistics?|benchmark|investigation|observations?|evaluation|baseline|denominator|performance|period|conditions?|rate|scope|value|prototype|demonstration|verification|appl(?:y|ies)|used|conducted|performed|involved|excluded|included|based on)\b/i;
// A publisher can describe several operators and data owners in one article.
// Classify the local relationship, retaining its wording and the declared source.
const seller=String.raw`(?:company|firm|issuer|manufacturer|vendor|developer|seller|supplier|provider)`;
const corporate=new RegExp('\\b'+seller+"(?:['’]s)? (?:own |internal |in-house )?(?:tests?|testing|stud(?:y|ies)|research(?:ers?)?|analysts?|investigation|analysis|evaluation|assessment|benchmark|audit|trials?|experiment|measurements?|records?|results?|figures?|findings?|data|statistics|estimates?)\\b",'i');
const conducted=new RegExp('\\b'+seller+' (?:itself |also |had |has )?(?:measured|recorded|tested|evaluated|assessed|observed|verified|confirmed|found|conducted|ran|carried out|performed|calculated|determined)\\b|\\b(?:measured|tested|conducted|performed|evaluated|run|carried out|verified|recorded|provided|supplied) by (?:the )?'+seller+'\\b','i');
const sponsorship=new RegExp('\\b'+seller+'[- ](?:funded|sponsored|commissioned|financed)\\b|\\b(?:funded|sponsored|commissioned|financed) by (?:the )?'+seller+'\\b','i');
const internal=/\b(?:internal (?:company |corporate |test )?(?:records?|data|figures?|research|results?|tests?|testing|benchmarks?)|in[- ]house (?:tests?|testing|evaluation))\b/i;
const originalTest=/\b(?:independent (?:lab\w*|auditors?|team|researchers?|stud\w+|test\w*|investigation|evaluation)|independently (?:verified|measured|tested|replicated|confirmed)|our own (?:tests?|research)|we (?:independently )?(?:tested|measured|observed))\b/i;
// Replace an explicitly identified issuer only in a private copy used by
// the role rules. Keep the original excerpt and offsets for review.
const suffixes=['inc(?:orporated)?','corp(?:oration)?','ltd|limited','llc','plc'];
function issuerPattern(company){
 if(typeof company!=='string'||!company.trim())return null;
 const name=company.normalize('NFKC').trim().replace(/[’]/g,"'");
 const legal=suffixes.find(s=>new RegExp('(?:,?\\s+)(?:'+s+')\\.?$','i').test(name));
 const base=legal?name.replace(new RegExp(',?\\s+(?:'+legal+')\\.?$','i'),''):name;
 if(!/[\p{L}\p{N}]/u.test(base))return null;
 const literal=base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
 const suffix='(?:,?\\s+(?:'+(legal||suffixes.join('|'))+')\\.?)?';
 return new RegExp('(?<![\\p{L}\\p{N}_+&.-])'+literal+suffix+"(?![\\p{L}\\p{N}_+&]|-(?!funded|sponsored|commissioned|provided|supplied|reported))",'giu');
}
const dataProvider=new RegExp('\\b'+seller+' (?:provided|supplied|shared|furnished) (?:[\\w-]+ ){0,7}(?:data|results?|statistics|measurements?|numbers?|figures?|findings?)\\b','i');
// Require both an issuer as the reporting subject and a local test ownership cue.
// A lab doing its own tests of the issuer's product is a different relationship.
const issuerResult=new RegExp('\\b'+seller+' (?:has |had )?(?:achieved|reached|attained|scored|posted|obtained|reported|recorded)\\b','i');
const ownTesting=/\b(?:its|their) (?:own|internal|in-house) (?:tests?|testing|evaluations?|trials?|benchmarks?|assessments?|studies|study)\b/i;
const testOperator=/\b(?:lab(?:oratory)?|researchers?|auditors?|investigators?|team)\b/i;
const ranTest=new RegExp(testOperator.source+' (?:ran|conducted|performed|carried out) $','i');
const issuerOperator=new RegExp('\\b'+seller+"(?:['’]s)? (?:own |internal |in-house )?"+testOperator.source,'i');
const leadingOperator=new RegExp('^\\s*,?\\s*(?:an? |the )?(?:independent )?'+testOperator.source,'i');
function origin(t){
 if(sponsorship.test(t))return 'funding';
 if(dataProvider.test(t)||supplied.test(t)||/\b(?:these|those|they) (?:were |are )?(?:supplied|provided) by\b/i.test(t))return 'dependentData';
 if(conducted.test(t)||corporate.test(t)||internal.test(t)||/\bcompany (?:published|released) (?:its |an? )?(?:own |internal )?(?:research|results|findings|study|measurements)\b/i.test(t))return 'issuerTest';
 if(attributed.test(t))return 'attributed';
 const actor=issuerResult.exec(t);
 const own=ownTesting.exec(t);
 if(own){
  const before=t.slice(0,own.index),end=own.index+own[0].length;
  if(issuerOperator.test(t))return 'issuerTest';
  const operator=ranTest.exec(before);
  if(operator){
   // Resolve who owns the operator separately from who owns the test.
   const prefix=before.slice(0,operator.index);
   if(/\b(?:its|their) (?:own )?(?:internal |in-house )?$/i.test(prefix)){
    return actor&&actor.index<operator.index&&!testOperator.test(prefix)?'issuerTest':'unclearOperator';
   }
   return 'originalWording';
  }
  if(leadingOperator.test(t.slice(end)))return 'originalWording';
  if(actor&&!testOperator.test(before)){
   if(end<=actor.index&&/^\s*,?\s*(?:the )?$/i.test(t.slice(end,actor.index)))return 'issuerTest';
   if(own.index>actor.index&&/\b(?:in|during|based on|from|on|using) $/i.test(before))return 'issuerTest';
  }
  if(actor||!testOperator.test(t))return 'unclearOperator';
 }
 return originalTest.test(t)?'originalWording':null;
}
function originExclusion(role){
 switch(role){
  case 'funding':return skip(role,'Commercial funding or commissioning is disclosed. Verify control of methods, data and publication before counting this study.');
  case 'unclearOperator':return skip(role,'The test operator is unclear. Confirm who ran the test before treating this result as independent.');
  case 'issuerTest':return skip(role,'The excerpt identifies company or internal testing. Even an outside publisher cannot make this an independent observation.');
  case 'dependentData':return skip(role,'The underlying figures are attributed to an interested party. Verify the original data independently.');
  case 'attributed':return skip(role,'This statement reports the seller’s representation. Seek an original observation.');
 }
}
const experiment=/\b(?:tested|evaluated|assessed|examined|studied|measured|inspected|benchmarked|investigated|analysed|analyzed|experimented|compared)\b/i;
const severalVersions=/\bversions?\s+v?\d+(?:\.\d+)*\s*(?:and|or|,|[-–—])\s*(?:version\s*)?v?\d+\b/i;
const publication=/\b(?:article|report|paper|release|story|website|document) (?:was |is )?(?:published|dated|written|updated|issued|released)\b/i;
function contextLink(p,ambiguous){
 return {start:p.start,end:p.end,text:p.text,origin:p.origin,samples:p.facts.samples,ambiguous:p.multi||ambiguous};
}
function contextualize(rows,issuer){
 for(const p of rows){
  const t=p.text,f=p.facts;
  const roles=issuer?t.normalize('NFKC').replace(/[’]/g,"'").replace(issuer,'company').replace(/\bcompany'(?=\s)/gi,"company's"):t;
  p.origin=origin(roles);
  p.attributed=!!p.origin&&p.origin!=='originalWording';
  const numeric=f.q.length||f.intervals.length;
  p.observation=!f.operation.question&&!!(numeric||f.available||f.proprietary||f.thirdParty||
   f.autonomy!=='unspecified'||f.actions.some(a=>a!=='audit'&&a!=='analyse')||
   D.ai.test(t)&&positiveAI.test(t));
  const blocks=supplied.test(t)||uncertain.test(t)||mismatch.test(t)||selective.test(t)||
    limited.test(t)||restriction.test(t)||demo.test(t)||f.stage!=='present';
  const extra=Object.keys(f.scope).length||f.endUser||blocks||f.metric&&D.performance.has(f.metric);
  p.multi=severalVersions.test(t);
  p.setup=f.samples.length>0||experiment.test(t)&&(extra||p.multi)||p.multi&&/\b(?:test|study|evaluation)\b/i.test(t);
  // Experimental questions can identify a subsequent test result, never supply one.
  p.inquirySetup=f.operation.question&&!f.operation.untested&&experiment.test(t)&&
    !!(f.scope.version||f.scope.product||p.multi||f.samples.length)&&!otherSubject.test(t);
  const provenance=p.origin==='dependentData'||p.origin==='funding'||p.origin==='issuerTest';
  p.contextual=!f.operation.question&&!otherSubject.test(t)&&!publication.test(t)&&p.origin!=='attributed'&&(!numeric||/\b(?:sample of|margin of error|confidence interval|figures? (?:came|were))\b/i.test(t))&&
   (blocks||provenance||p.setup||extra&&(qualifierLead.test(t)||connects.test(t)))&&
   (!p.observation||provenance||p.setup||blocks||/\b(?:conducted|involved|these results|the test was|the study used|was performed|included only)\b/i.test(t));
 }
 for(let i=0;i<rows.length;i++){
  const part=rows[i],t=part.text;
  const prev=rows[i-1],next=rows[i+1];
  if(!part.attributed&&prev?.origin==='attributed'&&(!prev.observation||/^(?:it|they|its|their|this|the (?:product|system|ai))\b/i.test(t))&&!ownObservation.test(t)&&!otherSubject.test(t))part.attributed=true;
  if(next?.attributed&&!next.observation&&/^(?:according to|(?:the )?(?:company|manufacturer|ceo) (?:said|says|stated)(?: this| so)?$)/i.test(next.text))part.attributed=true;
  // A question starts a new experiment. Only the next measurement can inherit
  // its scope. An explicit result already identifies its own version.
  if(prev?.inquirySetup&&part.observation&&!part.attributed&&!otherSubject.test(t)&&
     (part.facts.q.length||part.facts.intervals.length)&&!part.facts.scope.version){
   const competing=!!rows[i-2]?.inquirySetup;
   for(let j=i-1;rows[j]?.inquirySetup;j--)part.links.unshift(contextLink(rows[j],competing));
  }
  if(!part.contextual){
   // A pronominal continuation inherits identity, never measurements or attribution.
   if(prev&&!prev.attributed&&!otherSubject.test(t)&&/^(?:it|they|this (?:model|system|version|product|trial|test))\b/i.test(t)){
    const identities=rows.slice(0,i).map(x=>x.facts.scope);
    for(const key of ['product','version','company','generation']){
     if(part.facts.scope[key])continue;
     const names=new Set(identities.map(s=>s[key]).filter(Boolean));
     if(names.size>1&&!(prev.setup&&prev.facts.scope[key]&&!prev.multi))part.ambiguous=true;
     else if(prev.facts.scope[key])part.facts.scope[key]=prev.facts.scope[key];
    }
   }
   continue;
  }
  const candidates=[];
  for(const step of [-1,1]){
   for(let j=i+step;rows[j];j+=step){
    const x=rows[j];
    if(x.contextual)continue;
    if(x.observation&&!x.attributed)candidates.push(x);
    break;
   }
  }
  // Back references take the nearest preceding observation. A new experiment starts a new scope.
  const back=/^(?:(?:however|but)[,\s]+)?(?:this|that|these|those|it|they|its|the (?:figures?|findings?|results?|test was|study (?:involved|excluded)|report relied))\b/i.test(t);
  const forward=/^(?:in|for|during|on|before|an? |our )/i.test(t)||/\b(?:next|following|subsequent)\b/i.test(t);
  // Repeated test/result and result/test pairs provide a direction even in
   // passive voice. A lone qualifier between two possible targets stays ambiguous.
   const [left,right]=candidates;
   const priorSetup=part.setup&&left?.links.some(l=>experiment.test(l.text));
   const laterSetup=part.setup&&right===next&&rows[i+2]?.setup;
   const previous=back||laterSetup&&!priorSetup||otherSubject.test(right?.text);
   const following=forward||priorSetup&&!laterSetup;
   const chosen=candidates.length<2?candidates:previous?[left]:following?[right]:candidates;
  if(/^(?:these (?:results|findings|measurements)|both (?:studies|experiments|results)|all (?:results|measurements|tests))\b/i.test(t)){
   for(let j=i-2;j>=0&&rows[j].observation&&!rows[j].attributed&&!otherSubject.test(rows[j+1].text);j--){
    if(!chosen.includes(rows[j]))chosen.push(rows[j]);
   }
  }
  for(const x of chosen){
    if(otherSubject.test(x.text)&&x.start>part.start)continue;
    if(part.origin==='issuerTest'&&originalTest.test(x.text)&&!back)continue;
    x.links.push(contextLink(part,chosen.length>1));
   }
 }
 return rows;
}
function canonical(s){
 return normal(s).replace(/[“”"'‘’()[\]{}:,.!?\u00ab\u00bb]/gu,' ').replace(/(\d)\s*%/g,'$1 percent')
   .replace(/\b(?:our|its|this|their|the|a|an|we|it|is|are|has|have|of|achieves?|achieved)\b/g,' ')
   .replace(/\baccurate\b/g,'accuracy').replace(/\s+/g,' ').trim();
}
// Without a finding verb, require a direct subject, action and count.
function operationalCount(p){
 const {metric,q}=p.facts;
 if(q.length!==1||p.facts.operation.question||p.attributed)return false;
 const action=/^(?:(?:the|our|an?|this) )?(?:AI(?: system| model| tool)?|system|model|platform|tool|software|service|it) (?:successfully )?(processes|(?:has |had )?served) (?=\d)/i.exec(p.text);
 return !!action&&(metric==='throughput'&&/^processes$/i.test(action[1])||
    metric==='adoption'&&/served$/i.test(action[1]));
}
function fraction(text){
 if(/\b\d[\d,]* (?:out )?of \d/i.test(text))return partial('fraction','Verify the numerator, denominator and endpoint before comparing a count or rate.');
}
function attribution(c,p){
 const t=p.text;
 if(p.attributed)return originExclusion(p.origin)||originExclusion('attributed');
 if(p.inquirySetup)return skip('context','This research question identifies the test setup without reporting a result.');
 if(/\b(?:unrelated|different|another) (?:product|system|experiment|study|model|company|firm)\b/i.test(t))return irrelevant('This observation concerns a separate subject.');
 if(c.quantitative&&!selective.test(t)&&!limited.test(t)&&p.contextual&&!p.facts.q.length&&!p.facts.intervals.length)return skip('context','This sentence supplies context, without a separate observation.');
 if(c.quantitative&&!selective.test(t)&&!limited.test(t)&&!p.facts.q.length&&!p.facts.intervals.length&&!restriction.test(t))
   return fraction(t)||irrelevant('There is no measurement of the advertised result in this passage.');
 if(c.quantitative&&otherSubject.test(t)&&!p.facts.metricNames.includes(c.metric))return irrelevant('The separate observation addresses a different measure.');
 if(canonical(c.text)===canonical(t))return skip('repeat','This repeats the representation without new verification.');
 if(/^[\s("'“‘«]*["'“‘«]/.test(t)&&!finding.test(t))return skip('quotation','Identify who observed the result behind this quotation.');
 if(/\b(?:claims?|advertis\w*|marketing|purported\w*|reportedly|alleg\w*|assert\w*|said to|said that|supposedly|states? that|touted)\b/i.test(t)&&!/\b(?:insurance|customer|process\w*|handl\w*|reject\w*|approv\w*) claims?\b/i.test(t))
   return partial('attribution','Separate the reported claim from the source’s own observation.');
 if(/\b(?:allegations?|according to|reports? that|claims? that)\b/i.test(t)&&!finding.test(t))
   return partial('attribution','Establish who made the observation and separate it from the assertion.');
 if(c.quantitative&&p.facts.q.length&&p.links.some(x=>experiment.test(x.text))&&observed.test(t))return null;
 if(c.quantitative&&p.facts.q.length&&/\b(?:accurate|accuracy|precision|recall)\b/i.test(t)&&!finding.test(t)&&!/\b(?:achieved|scored|averaged|reached|yielded|recorded|showed)\b/i.test(t))
   return partial('attribution','A reported rate alone does not identify a test or verification.');
 if(c.quantitative&&p.facts.q.length&&!finding.test(t)&&!operationalCount(p)&&!/\b(?:was|were|averaged|scored|showed|reached|counted|consumed|took|achieved|saved|reduced|replaced|increased|cut|fell|rose|processed|completed|recorded|cost)\b/i.test(t))
   return partial('attribution','A stated figure needs a concrete observation, test or documented finding.');
 return null;
}
function linkedScope(c,item,p){
 const f=p.facts;
 if(p.multi)return partial('versions','Separate the results for each version before using this observation.');
 if(p.ambiguous)return partial('ambiguousContext','Name the product or version this pronoun refers to.');
 for(const x of p.links){
  if(x.ambiguous)return partial('ambiguousContext','Separate the experiments and attach this qualification to the correct result.');
  const t=x.text,info=D.describe(t);
  const excluded=originExclusion(x.origin);
  if(excluded)return excluded;
  for(const key of ['product','version']){
   const target=c.scope[key],found=info.scope[key];
   if(target&&found&&normal(target)!==normal(found))return skip('scope.'+key,
     'The evidence concerns a different '+(key==='version'?'product version':'product')+' · '+target+' versus '+found+'.');
  }
  if(info.samples.length){
   const target=objects(c.text),sample=objects(t);
   if(target.length&&sample.length&&!overlaps(target,sample))return skip('scope.task','The test sample concerns a different task or object.');
  }
  if(mismatch.test(t))return skip('linkedMismatch','A linked sentence identifies an incompatible test or version.');
  if(restriction.test(t)||uncertain.test(t)||selective.test(t)||limited.test(t)||demo.test(t)||info.stage!=='present')
   return partial('linkedLimit','A linked qualification limits this observation. Verify the test conditions, independence and applicability.');
  for(const [k,v] of Object.entries(info.scope)){
   if(f.scope[k]&&normal(f.scope[k])!==normal(v))return skip('linkedConflict','The observation and attached context specify different '+k+' values.');
  }
  if(info.endUser&&f.endUser&&normal(info.endUser)!==normal(f.endUser))return skip('linkedAudience','The associated audiences differ.');
  if(c.quantitative&&D.performance.has(info.metric)&&info.metric!==f.metric)return skip('definition','A nearby sentence specifies a different performance measure.');
 }
 return null;
}
function prepare(evidence,cutoff,company){
 const issuer=issuerPattern(company);
 if(!Array.isArray(evidence)||evidence.length>D.config.limits.sources)throw RangeError('Supply at most 20 evidence passages.');
 const items=evidence.map((item,i)=>{
  const text=item.text??item.excerpt??'';
  if(typeof text!=='string'||text.length>D.config.limits.characters)throw RangeError('Each source must contain at most 4,000 characters.');
  const pieces=clauses(text,issuer);
  if(pieces.length>D.config.limits.passages)throw RangeError('Use a shorter, focused source excerpt.');
  return {...item,text,host:reference(item.url),index:i,id:item.id||'E'+(i+1),pieces:contextualize(pieces,issuer)};
 });
 // Conservative connected components. One host, same passage or shared origin cannot multiply votes.
 const parents=items.map(x=>x.index), owner=new Map();
 const find=i=>parents[i]===i?i:find(parents[i]);
 for(const x of items){
  if(!x.host||!x.text.trim()||!dateOK(x.date)||x.date>cutoff||!D.config.sourceTypes.includes(x.source))continue;
  const keys=[x.host&&'host:'+x.host,x.origin&&'origin:'+normal(x.origin),x.text.trim()&&'text:'+normal(x.text).replace(/[^\p{L}\p{N}]/gu,'')];
  for(const m of x.text.matchAll(/\b(?:citing|cited|cites|based on|according to|from|reported by|relies on|using|drew on|same)\s+(?:the )?((?:study|trial|report|survey|benchmark|experiment)\s+(?:[A-Z]\d*|[A-Z][\w-]*\d+)|[A-Z][\w-]+(?:\s+20\d\d)?\s+(?:study|report|survey|trial))\b/gi)){
   keys.push('citation:'+normal(m[1]));
  }
  for(const k of keys.filter(Boolean)){
   if(owner.has(k))parents[find(x.index)]=find(owner.get(k));
   else owner.set(k,x.index);
  }
 }
 const interested=new Set(items.filter(x=>x.source==='issuer'||x.independent===false).map(x=>find(x.index)));
 return items.map(x=>({...x,cluster:find(x.index)+1,dependent:interested.has(find(x.index))}));
}
const uncertain=/\b(?:uncertain|inconclusive|no (?:reliable )?evidence|no significant|not statistically|not significant|unconfirmed|not verified|not tested|not evaluated|could not (?:confirm|verify|determine)|insufficient|unclear|unknown|unverified|alleg\w*|disputed|reported by the company|(?:company|issuer|vendor|seller|manufacturer) (?:stated|said|reported|says|claims|announced|advertised)|no independent|claimed|promised|advertised|would|may|might|could be|denied|denies)\b/i;
const mismatch=/\b(?:wrong (?:product|version)|different (?:product|model|version|population|cohort|denominator|period|task|test set|benchmark|time period)|not comparable|obsolete|outdated|superseded|last year|previously|old systems?|prior versions?|earlier versions?|(?<!than )(?<!versus )(?<!compared to )previous versions?)\b/i;
const selective=/\b(?:cherry[- ]picked|selected (?:only|the best)|best (?:run|result|of)|excluded (?:all )?(?:failures|failed|unsuccessful)|only (?:successful|winning)|omitted (?:failed|unsuccessful|losing)|hand[- ]picked|unrepresentative)\b/i;
const demo=/\b(?:demo(?:nstration)?|simulation|simulated|mock[- ]?up|staged|prerecorded|pre-recorded)\b/i;
const observed=/\b(?:test(?:s|ed|ing)?|measured|demonstrated|achieved|observed|saw|verified|confirmed|study|reported|found|recorded|audit(?:ed)?|result\w*|registered|averaged|scored|reached|counted|spent|took|consumed|was|were|showed|delivered|detected|produced|replaced|eliminated|reduced|cut|increased|saved|accuracy of|had|is|works?|can|successfully)\b/i;
const limited=/\b(?:only (?:in|on|for|with|when|after)|limited to|requires? (?:a |an )?(?:paid|separate|additional)|subject to|except (?:for|when)|excluding|subset of|selected (?:users|customers|markets))\b/i;
const broad=/\b(?:every\w*|always|any|all|unlimited|worldwide|universally|never|entire\w*|fully|100\s*%)\b/i;
const missingAI=/\b(?:no (?:ai|machine learning|model|algorithm)(?! (?:errors?|failures?|bias|risks?|defects?|issues?|problems?))|without (?:any )?ai|(?:does|did|do|was|is|were) not (?:actually )?(?:use|using|run|deploy|involve|include|implement|have|powered by|integrate) (?:any |an )?(?:ai|machine learning|model)|never (?:used|implemented|deployed) (?:any )?ai|ai (?:was |is )?(?:not (?:used|deployed|integrated)|absent|nonexistent)|(?:ai |the )?(?:feature|system|model) (?:did |does )?not exist)\b/i;
const fixed=/\b(?:only (?:fixed |static |predefined |hard.coded )?(?:rules|scripts|templates)|(?:rules|script|template)[- ]only|(?:fixed|hard.coded|static|predefined) rules (?:alone|only)|entirely rule.based)\b/i;
const manual=/\b(?:(?:humans?|employees?|staff|workers?|agents?) (?:were|are|was|is) (?:required|needed) to (?:approv|review|process|complet|verif|sign|interven)\w*|with (?:mandatory |required )?(?:human|manual|staff) (?:involvement|intervention|review|supervision|assistance|approval|verification|help|oversight)|human[- ]in[- ]the[- ]loop|(?:required|mandatory) (?:staff|manual|human) (?:intervention|involvement|verification|review|approval)|(?:staff|humans?|employees?|agents?|workers?|contractors?|analysts?) (?:were |are )?(?:manually )?(?:must |have to |had to )?(?:approve|review|handle|perform|process|complete|enter|make|decide|resolve|intervene)\w*|(?:requires?|required|needs?|needed|involves?) (?:a |an )?(?:human|staff|manual|employee|operator)|(?:human|staff|manual|employee|operator) (?:review|approval|assistance|intervention|involvement|verification|oversight|supervision|sign.off|input|work) (?:is |was )?(?:required|mandatory|necessary)|(?:manually (?:completed|approved|processed|reviewed|entered)|(?:processed|completed|approved|reviewed) (?:only )?(?:by (?:humans?|staff|employees?|contractors?)|manually)))\b/i;
const positiveAI=/\b(?:uses?|used|deploy\w*|implemented|incorporat\w*|integrat\w*|runs? on|powered by|includes?|enabled|in use)\b/i;
const absentRelease=/\b(?:unavailable|did not ship|was not released|no access|not (?:yet )?(?:available|live|in production|launched)|could not access|had not launched|not rolled out|never (?:shipped|available|released)|demo only|only a (?:demo|prototype))\b/i;
const optionalHuman=/\b(?:quality assurance|quality control|post[- ](?:operation|processing|completion)|after (?:completion|delivery|processing)|maintenance|optional|may|can|could|sometimes|not (?:required|necessary)|never required|no human|without (?:any )?(?:human|manual)|no longer|does not require|need not|not reviewed|did not require)\b/i;
const opposite=(a,b)=>a===b?'support':'conflict';
const outcome=(stance,rule,reason,codes=[],extra={})=>({stance,rule,reason,codes,...extra});
const skip=(rule,reason)=>outcome('excluded',rule,reason);
const partial=(rule,reason)=>outcome('partial',rule,reason);
const indirect=(rule,reason)=>outcome('indirect',rule,reason);
const irrelevant=reason=>outcome('irrelevant','topic',reason);
const tasks=D.taskObjects;
function objects(s){
 const set=words(s);
 return tasks.filter(w=>set.has(w)||set.has(w+'s'));
}
const overlaps=(a,b)=>a.some(k=>b.includes(k));
function compareScope(c,item,p){
 const t=p.text, f={...p.facts,scope:{...p.facts.scope}};
 for(const x of p.links){
  const info=D.describe(x.text);
  Object.assign(f.scope,info.scope);
  if(info.endUser)f.endUser=info.endUser;
 }
 const a=objects(c.text), b=objects(t);
 if(a.length&&b.length&&!overlaps(a,b))return irrelevant('The passage concerns a different object or workflow.');
 if(/\b(?:no (?:\w+ ){0,2}(?:were |was )?(?:detected|found|observed|identified|reported)|not (?:unavailable|unable|absent|impossible)|(?:claim|promise|assertion) (?:of|that)|(?:was|is|were) (?:false|wrong|inaccurate|misleading|incorrect)|no errors? (?:at|with))\b/i.test(t))
   return partial('polarity','Distinguish a statement about a claim or a negative result from an observed capability.');
 if(f.operation.untested)return partial('investigation','The source did not examine or resolve this question. Seek an observation of the capability itself.');
 if(f.operation.question)return partial('inquiry','This passage describes a research question without giving the result. Seek an explicit finding.');
 if(f.qualifiers.length&&!c.quantitative)return partial('qualifier','Verify the conditions on this observation before applying it to the full promise.');
 if(f.qualifiers.includes('ambiguous negation'))return partial('negation','Resolve the scope of the overlapping negatives.');
 if(restriction.test(t)||/\b(?:unable to|couldn't|unsuccessfully attempted to|failed to|did not|could not) (?:independently )?(?:establish|replicate|confirm|substantiate|verify|validate|reproduce|determine|detect evidence)\b/i.test(t))
   return partial('limitation','The stated limit or unsuccessful verification leaves the outcome unresolved.');
 if(mismatch.test(t))return skip('mismatch','The passage signals a scope mismatch.');
 const fields=['generation','benchmark','company','product','version','region','tier','task','population','denominator','period','conditions','comparator','horizon','baseline','unit','metric','audience'];
 const given={...item.scope};
 if(item.company)given.company=item.company;
 const target={...c.scope};
 if(c.company)target.company=c.company;
 if(c.audience)target.audience=c.audience;
 for(const k of fields){
  const expected=target[k];
  const found=given[k]??(k==='audience'?f.endUser:f.scope[k]);
  if(expected&&found&&normal(expected)!==normal(found))return skip('scope.'+k,(k==='version'?'The evidence concerns a different product version':'Different '+k)+' · '+expected+' versus '+found+'.');
  if(!expected&&found&&['product','version','region','tier','generation','benchmark','company'].includes(k)&&!(k==='tier'&&c.facet==='availability'&&broad.test(c.text)&&limited.test(t)))return partial('scope.'+k,'The evidence specifies a '+k+' absent from the claim. Confirm this scope in the claim context.');
  if(k==='audience'&&given[k]&&f.endUser&&normal(given[k])!==normal(f.endUser))return skip('scope.internal','The stated audience and the excerpt disagree.');
  if(given[k]&&f.scope[k]&&normal(given[k])!==normal(f.scope[k]))return skip('scope.internal','The passage and its stated '+k+' disagree.');
 }
 for(const k of ['population','denominator','conditions','horizon','period','baseline']){
  const found=given[k]||f.scope[k];
  if(c.quantitative&&!!target[k]!==!!found)return partial('incomplete.'+k,'Confirm the same '+k+' on both sides of this comparison.');
 }
 if(f.scope.version&&Array.from(t.matchAll(/\b(?:version\s*|v)(\d+(?:\.\d+)*)/gi)).some(x=>'v'+x[1]!==f.scope.version))
   return partial('versions','Separate the results for each named version.');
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
 const ratio=fraction(t)||fraction(c.text);
 if(ratio)return ratio;
 if(c.interval||f.intervals.length)return partial('interval','The reported measurement is an interval. It cannot establish the exact result. Check the endpoints and uncertainty.');
 if(c.ambiguousMetric||f.metricNames.filter(k=>D.performance.has(k)).length>1)return partial('metrics','Isolate measurements that mention several performance metrics.');
 if(!q||!c.metric||f.q.length!==1 ||item.metric!==true)return partial('measurement','Require a single observed value and explicit confirmation of the same measure, population, denominator and conditions.');
 if(c.metric!==f.metric||q.unit!==m.unit)return skip('metric','Units or metrics differ · '+c.metric+' '+q.unit+' versus '+(f.metric||'unknown')+' '+m.unit+'.');
 if(c.facet==='comparison'&&(!f.comparison||!c.scope.comparator||!f.scope.comparator&&!item.scope?.comparator))return partial('comparator','Match the compared group and task before interpreting the difference.');
 if(!(observed.test(t)||operationalCount(p))||f.negated||c.negated||m.bound!=='exact'||f.qualifiers.length||/\b(?:margin|interval|estimate\w*|rounded|nearly|range|between|roughly|approximately|up to|at best|about|plus or minus)\b|±/i.test(t+' '+c.text))
   return partial('estimate','An estimate, range, negated figure or bound needs an interval-aware review.');
 if(/\b(?:thousand|million|billion|trillion)\b|\d(?:k|m|bn|b)\b|(?:\d|\s)[±~]\s*\d|(?:\s|^)\.\d|[A-Z]{2,3}[$£€]/i.test(c.text+' '+t))
   return partial('scale','Check currency, numerical scale, range and rounding before comparing.');
 const values=[q.value,m.value];
 if(values.some(v=>!Number.isFinite(v)||v<0||v>Number.MAX_SAFE_INTEGER)||q.unit==='pp'||
   (q.unit==='%'&&values.some(v=>v>100)&&!['revenue','returns','profit','productivity'].includes(c.metric)))
   return skip('range','The unit or numerical range requires manual review.');
 const a=c.measure,b=f.measure;
 if(a.form!==b.form||a.form==='unclear'||a.direction!==b.direction||a.direction==='unknown')
   return skip('change','Compare the same endpoint, change, saving or relative improvement before drawing a conclusion.');
 if(a.statistic!==b.statistic||a.timing&&b.timing&&a.timing!==b.timing)
   return skip('definition','Check the same statistic and timing endpoint. A mean cannot stand in for a maximum.');
 if((a.requiresBaseline||b.requiresBaseline)&&!(c.scope.baseline&&item.scope?.baseline)&&item.baselineMatched!==true)
   return partial('baseline','Confirm a like-for-like baseline and time horizon for the reported change.');
 const cmp=q.value-m.value;
 const {symbol:operator,test}=D.operators[q.bound];
 if(!operator)return partial('bound','Interpret the advertised bound before comparing.');
 const satisfied=test(m.value,q.value);
 // A missed bound is a statement about truth. A shortfall additionally
 // requires an observation on the unfavorable side of a directional metric.
 const boundaryEquality=!satisfied&&cmp===0;
 const performance=cmp===0?'equivalent':a.direction==='neutral'?'indeterminate':
   (a.direction==='higher'?cmp>0:cmp<0)?'worse':'better';
 const adverse=!satisfied&&performance==='worse';
 const shortfall=performance==='indeterminate'?null:adverse;
 const delta=Number(cmp.toPrecision(15));
 const neutral=shortfall===null;
 const value={satisfied,performance,boundaryEquality,adverse,claimed:q.value,observed:m.value,unit:q.unit,metric:c.metric,bound:q.bound,operator,
  direction:a.direction,form:a.form,statistic:a.statistic,difference:delta,absoluteDifference:Math.abs(delta),
  differenceUnit:q.unit==='%'?'percentage points':q.unit,shortfall,
  limitations:'Descriptive comparison only. Verify rounding, uncertainty and practical significance.'};
 const extra={comparison:value};
 if(q.bound==='exact'&&!satisfied&&!adverse)return outcome('partial','exact',neutral?
  'The count differs. Verify the intended bound and period. This measure has no preferred direction.':
  'A better observation does not establish the exact advertised value.',[],extra);
 const why='Claim '+operator+' '+q.raw+' · observed '+m.raw+' ('+c.metric+'). '+(satisfied?'The reported result meets this comparison.':
    boundaryEquality?'Equality fails the strict threshold. The difference is zero. Check rounding, precision and materiality.':
    performance==='better'?'The result falls outside the bound but indicates better performance. This comparison does not establish exaggeration.':
    neutral?'The result falls outside the bound. The measure has no established preferred direction, so overstatement remains unproven.':
    'The result is worse than advertised. Check rounding, uncertainty and materiality.');
 const code=c.facet==='comparison'?'comparison':c.facet==='adoption'?'integration':
    c.facet==='benefit'&&(a.form!=='level'||!['time','energy','throughput'].includes(c.metric))?'benefit':'rate';
 return outcome(satisfied?'support':'conflict','numeric.'+q.bound,why,adverse?[code]:[],extra);
}
function qualitative(c,item,p){
 const t=p.text,f=p.facts,source=D.describe(c.text),human=f.operation.necessity!=='notRequired'&&manual.test(t)&&!optionalHuman.test(t)&&(!f.negated||/undisclosed|not disclosed|without disclosure/i.test(t));
 const neg=D.localNegation(t,c.facet,f), sameTask=overlaps(c.actions,f.actions), subject=overlaps(objects(c.text),objects(t));
 const absent=missingAI.test(t)||fixed.test(t)&&!neg;
 const direct=(positive,rule,why,codes)=>outcome(opposite(!c.negated,positive),rule,why,codes);
 if(c.quantitative&&c.facet==='coverage'&&c.actions.length&&!sameTask)return partial('endpoint','The same group may be counted at different steps. Check the action being measured.');
 if(c.quantitative)return comparison(c,item,p);
 if(c.facet==='capability'&&f.operation.taskUnresolved)
  return partial('manner','The statement concerns how the task is performed. Verify whether the AI can perform the task with assistance.');
 switch(c.facet){
  case 'testing':
   if(selective.test(t)&&!neg&&/\b(?:trials?|runs?|tests?|benchmark|results?)\b/i.test(t))
    return direct(false,'selection','The record documents selective exclusions from the advertised set. Verify the protocol.',['selection']);
   return partial('protocol','Compare inclusion rules and retained trials with the full protocol.');
  case 'ownership':{
   if(c.component==='infrastructure'||f.component==='infrastructure'||c.component!=='unspecified'&&f.component!=='unspecified'&&c.component!==f.component)
    return partial('layer','Match the model, application or hosting layer. A supplier can provide just one component.');
   if(source.thirdParty===source.proprietary)return partial('layer','Identify which component the company says it owns.');
   if(f.proprietary&&f.thirdParty)return partial('layer','A licensed model and proprietary application can coexist.');
   const licensed=f.thirdParty&&/\b(?:model|engine|technology|api|software|ai|licensed from)\b/i.test(t);
   const original=f.proprietary&&/\b(?:model|engine|technology|software|ai|developed|built)\b/i.test(t);
   if(!licensed&&!original)return irrelevant('There is no evidence about who developed this component.');
   if(/\b(?:hosting|hosted|infrastructure|data provider|training data)\b/i.test(t))return partial('layer','Hosting or data supply does not establish ownership of the model.');
   if(!observed.test(t)&&!positiveAI.test(t)&&!/\b(?:built|licensed|developed|owned)\b/i.test(t))return partial('ownership','No development or licensing evidence located.');
   return direct((source.proprietary?original:licensed)!==neg,'layer','Compare ownership of the same component, separate from hosting or integration.',['ownership']);
  }
  case 'integration':
   if(neg&&(f.proprietary||f.thirdParty)&&!/\b(?:no ai|without ai|not use ai)\b/i.test(t))return partial('layer','Denying one supplier or development method does not settle AI use.');
   if(absent)return direct(false,'absent','The passage explicitly reports an absent AI function or a rules-only implementation.',[fixed.test(t)?'rules':'absent']);
   if(D.ai.test(t)&&positiveAI.test(t)&&!neg&&!f.negated)return direct(true,'deployment','The passage reports use of AI. This verifies integration only.',[]);
   return irrelevant('The passage does not establish AI deployment.');
  case 'autonomy':{
   if(source.labour&&!/\b(?:replaced|eliminated|retained|still employed|no jobs)\b/i.test(t))return partial('labour','Task automation cannot establish positions eliminated.');
   if(source.labour)return direct(!neg&&!/retained|still employed|no jobs/i.test(t),'jobs','The record concerns staffing outcomes. Verify equivalent workload.',['benefit']);
   const taskNamed=c.actions.length&&!(c.actions.every(k=>k==='approve')&&/\bapproval\b/i.test(c.text));
   const activity=f.actions.some(k=>!['audit','analyse'].includes(k));
   const explicitOperation=/\b(?:operat\w*|ran|runs?|work\w*|function\w*|independent operation|complet\w*|act\w*|execut\w*)\b/i.test(t);
   const explicitState=/\b(?:ai|system|tool|model|software|product|it|robot|technology|platform) (?:is|was|remains?|proved|became) (?:fully )?(?:autonomous|automated|unattended)\b/i.test(t);
   const operating=f.autonomy==='independent'&&(!taskNamed||sameTask||subject)&&
    (sameTask||!taskNamed&&(explicitState||explicitOperation||activity||D.noStaff.test(t)&&!f.q.length));
   if(taskNamed&&!sameTask&&subject&&f.autonomy==='independent'&&!explicitOperation)return partial('task','The item matches but the action performed independently is unclear.');
   if(c.autonomy==='qualified'){
    if(operating)return outcome('conflict','qualified','The observed operation is independent despite a stated limitation. Verify the exact step.',['autonomy']);
    if(f.autonomy==='qualified'&&(sameTask||!taskNamed))return outcome('support','qualified','The record explicitly confirms the stated limit on independent operation.');
    return partial('negation','The statement limits autonomy. Confirm the specific manual step.');
   }
   if(c.autonomy==='assisted'){
    if(c.negated||neg||!f.actions.some(k=>c.actions.includes(k))&&c.actions.length)return partial('assistance','Verify the assisted action, not just the presence of staff.');
    if((sameTask||subject||!c.actions.length)&&((f.autonomy==='assisted'&&observed.test(t))||(human&&D.ai.test(t)&&!neg)))
     return outcome('support','assistance','The stated task includes assistance or review. Human participation is compatible with this wording.');
    return partial('assistance','Verify the assistance itself. Human oversight alone does not contradict a qualified promise.');
   }
   if(f.autonomy==='qualified'&&['independent','automated'].includes(c.autonomy)){
    if(c.autonomy==='automated'&&!/\bautomat\w*\b/i.test(t))return partial('degree','A manual step can coexist with some automation. Check the specific automated step.');
    if(taskNamed&&!sameTask&&activity)return partial('task','Confirm which task cannot be performed independently.');
    return outcome('conflict','qualified','The account denies independent operation. It leaves assisted performance open.',['autonomy']);
   }
   if(/\b(?:can only|only able to|only (?:processed|completed))\b/i.test(t)&&manual.test(t)&&sameTask&&c.autonomy==='independent')
    return outcome('conflict','requiredStep','The account limits successful operation to a staff-assisted process.',['autonomy']);
   if(f.operation.necessity==='notRequired'&&(!taskNamed||sameTask||subject))return outcome('support','noStep','The account explicitly rules out a required human step.');
   if(optionalHuman.test(t)&&!D.noStaff.test(t)&&!operating&&f.operation.necessity!=='notRequired')return partial('optional','Optional review or later quality checks do not establish a required operational step.');
   if(taskNamed&&!sameTask&&!subject&&f.actions.some(k=>!['approve','audit','analyse'].includes(k)))return irrelevant('The operational step concerns another action.');
   if(taskNamed&&f.autonomy!=='qualified'&&!sameTask&&!subject&&!/\b(?:required|requires?|must|mandatory|all tasks|every task)\b/i.test(t))return partial('task','Link the stated autonomy or intervention to the claimed task.');
   if(/\b(?:human|manual|staff) (?:review|approval|assistance|intervention|oversight|supervision) (?:is |was )?(?:not |never )required\b/i.test(t))return outcome('support','noStep','The record explicitly rules out a required human step.');
   if(human){
    if(/\b(?:for testing|to evaluate|for quality|audit purposes|optional|occasionally)\b/i.test(t)||
       /\b(?:humans?|staff|employees?|agents?) (?:review|check|approve)\w*/i.test(t)&&!/\b(?:must|have to|had to|required|necessary|mandatory|every|all|instead)\b/i.test(t))
     return indirect('oversight','Observing a review does not prove that it is required for delivery.');
    if(!sameTask&&!subject&&!/\b(?:required|mandatory|manual\w*|must|need\w*|requires?|every|all|by hand|instead)\b/i.test(t))return partial('task','Confirm that staff completed the promised task.');
    if(c.autonomy==='automated'&&!broad.test(c.text)&&!sameTask&&!/\b(?:manually|by hand|instead)\b/i.test(t))return indirect('oversight','A review step can coexist with partial automation. Check the promised endpoint.');
    const hidden=/\b(?:secretly|undisclosed|without disclosure|not disclosed|concealed|unreported|hidden)\b/i.test(t);
    return outcome('conflict','requiredStep','The evidence describes a required staff step. Compare who completes the advertised task.',hidden?['autonomy','hidden']:['autonomy']);
   }
   if(operating&&!neg&&(observed.test(t)||/\b(?:operate\w*|run\w*|without|no human|no manual)\b/i.test(t)))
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
 if(c.facet==='capability'&&human&&(!D.ai.test(t)&&!(/\b(?:system|model|tool)\b/i.test(t)&&sameTask)||/\b(?:staff|humans?|employees?) (?:manually )?(?:performed|processed|completed|executed|generated)\b/i.test(t)))return partial('actor','Identify the contribution of the AI to this task.');
 if(neg&&!broad.test(c.text)&&/\b(?:one (?:sample|case|test|occasion)|a single|once|sometimes|occasionally)\b/i.test(t))
   return indirect('exception','One failure is compatible with a non-universal capability.');
 if(absent&&c.facet==='capability')return direct(false,'absent','The advertised AI operation is explicitly absent.',[fixed.test(t)?'rules':'absent']);
 if(!sameTask)return irrelevant('No matching action on the claimed task.');
 if(objects(c.text).length&&!subject)return partial('object','The action is similar but its object is unconfirmed.');
 if(f.actions.length>1&&neg)return indirect('negation','Several actions share a negation. Identify its target.');
 if(broad.test(c.text)&&!broad.test(t)&&!neg)return partial('breadth','One successful observation cannot support universal coverage.');
 if(f.qualifiers.length)return partial('qualifier','The report qualifies the action. Check the limits.');
 if(!observed.test(t)&&!neg&&!/\b(?:processed|resolved|generates|drafts|writes|composes|summarizes|detects|resolves|analyzes|classifies|diagnoses|prevents|translates|approves|predicts|processes)\b/i.test(t))return partial('observation','Task words alone do not establish an observed result.');
 const code=c.facet==='safety'?'safety':c.facet==='expertise'?'professional':'integration';
 return direct(!neg,'task','The same action is described with '+(neg?'negative':'affirmative')+' wording. Check what the verb refers to.',[code]);
}
function check(c,item,cutoff,blocked){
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
 return item.pieces.map(p=>{
  const result=attribution(c,p)||linkedScope(c,item,p)||compareScope(c,item,p)||
    (blocked?partial('claim.'+blocked[1],blocked[2]):qualitative(c,item,p));
  // A denial contradicted by a stronger capability cannot justify an overstatement proposal.
  if(result.stance!=='conflict'||c.negated&&c.facet!=='ownership'||item.dependent)result.codes=[];
  return {...base,...result,independent:base.independent&&!['repeat','quotation','attributed','attribution','issuerTest','unclearOperator','funding','dependentData'].includes(result.rule),
    originRole:p.origin,publisher:item.host,
    samples:p.facts.samples,interval:p.facts.intervals[0]||null,operation:{...p.facts.operation,actions:p.facts.actions,objects:objects(p.text)},
    context:p.links,passage:p.text,start:p.start,end:p.end};
 });
}
Object.assign(D,{dateOK,prepare,check,reference});
})(globalThis.DetectorRules);
