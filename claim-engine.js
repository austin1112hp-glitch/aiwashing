// Rule baseline 1.1. No company lookup or label fields are used.
(function(g){
'use strict';
const labels={supported:'Supported by available evidence',contradicted:'Contradicted by available evidence',mixed:'Mixed or disputed evidence',insufficient:'Insufficient evidence',none:'No testable AI claim'};
const ai=/\b(?:ai|artificial intelligence|machine learning|deep learning|algorithmic|neural|chatbot|llm|generative|model[- ]powered|copilot|robotic)\b/i;
const rules=[
 ['Oversight',/\b(?:autonom\w*|automation|automated|self-driving|human\w*|unattended|manual\w*|without staff)\b/i,'Trace each step from input to approval. Publish human interventions per completed task.'],
 ['Financial or productivity benefit',/\b(?:saves?|faster|cuts?|reduces?|returns?|profit\w*|revenue|productivity|time savings|hours?)\b/i,'Compare matched tasks or net outcomes with a dated baseline and report the distribution.'],
 ['Safety or safeguards',/\b(?:safe\w*|protect\w*|privacy|secure\w*|bias|fairness|respects?|complies|prevent\w*|never|guarantee\w*)\b/i,'Test failures and exceptions, then state where human review is needed.'],
 ['Measured performance',/%|\b(?:accur\w*|detect\w*|reliable|precision|benchmark\w*|outperforms?)\b/i,'Publish representative tests, error rates, populations and the model version.'],
 ['Availability',/\b(?:available|shipped|launch\w*|rolled out|released?|now includes|access to)\b/i,'Show dates, regions, versions, pricing tiers and rollout restrictions.'],
 ['Origin or identity',/\b(?:proprietary|first ever|built in.house|developed|invented|original|trained on)\b/i,'Document prior versions, training inputs and external suppliers.'],
 ['Capability',/\b(?:uses?|using|deploy\w*|powered|provides?|can|offers?|includes?|creates?|writes?|generat\w*|draft\w*|classif\w*|predict\w*|analy[zs]\w*|translat\w*|summari[sz]\w*|identif\w*|recommend\w*|matches?|scans?|blocks?|process\w*|recogniz\w*|answers?|edits?|tracks?|builds?|rewrites?|describes?)\b/i,'Show the feature on a real input. State the supported tasks, versions and limitations.']
];
const words=s=>[...new Set((s.toLowerCase().match(/[a-z]{3,}/g)||[]).map(w=>w.replace(/(?:ing|ed|s)$/,'')).filter(w=>! /^(?:the|with|from|that|thi|our|for|and|are|all|can|they|may|wa|use|model|tool|artificial|intelligence|has|have|only|did|not|work|their|its|new|test|claim|about|without)$/.test(w)))];
function split(text){
 return text.trim().split(/(?:[.!?](?=\s|$)|[;\n])+/).filter(Boolean).flatMap(s=>{
 const parts=s.split(/,\s*(?:and\s+)?(?=(?:generates?|cuts?|reduces?|saves?|increases?|detects?|predicts?|writes?|summarizes?|translates?|is |can ))|\s+(?:and|but|while|also)\s+(?=(?:(?:it|our AI|the system)\s+)?(?:generates?|cuts?|reduces?|saves?|increases?|detects?|predicts?|writes?|summarizes?|translates?|is |can |provides?|requires?|processes?|achieves?|blocks?|uses?|offers?|creates?|improves?|supports?|automates?|eliminates?|has ))/i);
 return parts.map((part,i)=>({text:part.trim(),context:i&&ai.test(parts[0])?'AI context from the first clause':''}));
 }).filter(c=>c.text);
}
function classify(text,context){
 if(!(ai.test(text)||context)||/\b(?:mission|vision|dream|aspire|committed to|future of|transform the world)\b/i.test(text)&&!/\d|(?:uses?|launched|deployed|available)\b/i.test(text))return null;
 return rules.find(([,rx])=>rx.test(text))||null;
}
function compare(text,item,cutoff,quality,kind){
 const ev=item.text||'',a=words(text),b=words(ev),match=a.filter(w=>b.includes(w));
 const link=/^https?:\/\/[^/\s]+/i.test(item.url||'');
 const fail=reason=>({id:item.id,stance:'excluded',reason});
 if(!ev.trim()||!item.matched)return fail('The product, version or test population is unconfirmed.');
 if(item.date&&item.date>cutoff)return fail('Evidence postdates the cutoff.');
 if(quality&&(!link||!item.date||!['test','official','customer','report','issuer'].includes(item.source)))return fail('A dated, attributable source is required.');
 const rate=s=>[...s.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map(x=>+x[1]);
 const p=rate(text),q=rate(ev);
 if(!match.length||(!item.metric&&match.length<Math.min(2,a.length)))return fail('Too few matching terms. Supply a more specific passage.');
 if(item.source==='issuer'&&quality&&item.text.trim().toLowerCase()===text.toLowerCase())return fail('The original claim is repeated without a comparison.');
 if(/\b(?:wrong version|different (?:model|version|population|cohort)|not comparable)\b/i.test(ev))return fail('The passage signals a scope mismatch.');
 const independent=item.source!=='issuer';
 let stance='unclear',why='Shared terms alone do not establish a result.';
 if(/\b(?:may|might|aims? to|plans? to|could|expected to|projected|targets?|will|up to)\b/i.test(text))return fail('A forecast or upper bound needs its own conditions and time horizon.');
 if(/\b(?:unknown|inconclusive|not verified|insufficient|no evidence|no significant|not statistically|unclear|no independent|unverified)\b/i.test(ev))return fail('The passage reports uncertainty or missing verification.');
 if(p.length||q.length){
  const metric=t=>['accur','precision','success rate','detection rate','savings','time reduction','reduction in time'].find(k=>t.toLowerCase().includes(k));
  if(p.some(n=>n>100)||q.some(n=>n>100)||metric(text)!==metric(ev))return fail('The figures must refer to the same rate, with values between zero and 100.');
  if(p.length!==1||q.length!==1||!item.metric||!/(?:accuracy|accurate|success rate|detection rate|precision|savings|time reduction|reduction in time)/i.test(text))return fail('A single matched, higher-is-better measure is required.');
  if(/error|false positive|up to|interval|at most|margin|roughly|approximately/i.test(ev+' '+text))return fail('The direction, estimate or uncertainty needs manual review.');
  stance=q[0]===p[0]?'support':q[0]<p[0]?'conflict':'unclear';
  why='Advertised '+p[0]+'% and observed '+q[0]+'% on the indicated measure. A higher observation alone cannot confirm an exact figure.';
 }else if(/(?:no human|without (?:any )?human|fully autonom|fully automat)/i.test(text)&&/(?:required human|human (?:review|approval|intervention) (?:was |is )?required|staff (?:performed|completed)|manually completed)/i.test(ev)){
  stance='conflict';why='The passage describes a required human step.';
 }else if(/\b(?:does not|did not|failed to|cannot|could not|unavailable|not available|no such|never used|nonexistent|was false|falsely claimed|not offered|was absent|contrary to)\b/i.test(ev)&&!/\b(?:not|never|without|no)\b/i.test(text)){
  stance='conflict';why='The matched passage contains an explicit negative statement. Check what the negation modifies.';
 }else if(!/\b(?:no|deny|denies|without|never|not|may|might|could|plans?|will|would|should|disputed|alleged)\b/i.test(ev+' '+text)&&/\b(?:observed|demonstrated|confirmed|tested|verified|successfully|introduced|available|launched|released|includes?|delivered|used|generated|performed|allows?|lets|provides?|enabled|deployed|can)\b/i.test(ev)&&match.length>=Math.min(3,Math.max(2,a.length))){
  stance='support';why='The passage describes the same task in affirmative terms. Check scope and exceptions.';
 }
 if(quality&&!independent)why+=' A company statement alone cannot settle the question.';
 return {id:item.id,stance,reason:why,independent,terms:match,source:item.source};
}
function one({text,context=''},evidence=[],cutoff=new Date().toISOString().slice(0,10),mode='quality'){
 const spec=classify(text,context),base={text,context,kind:spec?.[0]||'Unspecified',prevention:spec?.[2]||'Ask for a specific AI task, audience and measurable outcome.'};
 if(!spec)return {...base,label:'none',checks:[]};
 if(mode==='keyword')return {...base,label:/\b(?:guarantee\w*|fully|always|never|best|only|perfect|autonom\w*)\b|100%/i.test(text)?'contradicted':'supported',checks:[]};
 const checks=evidence.map(x=>compare(text,x,cutoff,mode==='quality',base.kind));
 const votes=checks.filter(c=>['support','conflict'].includes(c.stance));
 const relevant=votes.filter(c=>mode!=='quality'||c.independent);
 const label=!relevant.length?'insufficient':new Set(votes.map(v=>v.stance)).size>1?'mixed':relevant[0].stance==='conflict'?'contradicted':'supported';
 return {...base,label,checks,possibleMechanism:['mixed','contradicted'].includes(label)?({'Oversight':'Exaggerated autonomy or hidden human work','Measured performance':'Inflated performance','Availability':'Overstated availability','Origin or identity':'Misrepresented provenance','Safety or safeguards':'Overstated safeguards','Financial or productivity benefit':'Unsupported benefit','Capability':'Misrepresented functionality'})[base.kind]:null};
}
const api={version:'rules-1.1',labels,split,one,analyze:(s,e,d)=>split(s).map(c=>one(c,e,d))};g.ClaimEngine=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
