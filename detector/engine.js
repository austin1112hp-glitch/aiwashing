(function(D,root){
'use strict';
const unique=a=>[...new Set(a)];
const direct=x=>x.stance==='support'||x.stance==='conflict';
function claimGate(c,cutoff){
 if(c.facet==='none')return ['none','noClaim','No specific AI promise recognized. Try the exact product wording and its context.'];
 if(c.scopeConflict)return ['insufficient','ambiguous','The supplied context disagrees with the wording. Resolve the scope first.'];
 if(c.claimDate&&(!D.dateOK(c.claimDate)||c.claimDate>cutoff))return ['insufficient','timing','The claim needs a valid date within the review period.'];
 if(c.stage!=='present')return ['insufficient','stage','A plan or experiment requires evidence of its own milestones. Delivery cannot be inferred.'];
 if(c.interval)return ['insufficient','interval','The claim describes an interval. Establish what the endpoints and statistic represent before comparing.'];
 if(c.qualifiers.length)return ['insufficient','qualified','Check the conditions attached to “'+c.qualifiers.join('”, “')+'” before comparing results.'];
 if(c.quantitative&&!c.measurement)return ['insufficient','quantity','Several figures may describe different outcomes. Compare each separately.'];
 return null;
}
function decision(checks){
 const eligible=checks.filter(x=>direct(x)&&x.independent);
 const useful=checks.find(x=>x.context?.length)||checks.find(x=>x.rule!=='context'&&x.stance!=='irrelevant')||checks[0];
 if(!eligible.length)return ['insufficient',checks.some(direct)?'issuer':'unresolved',
  checks.some(direct)?'Only interested or dependent sources address this directly. Seek outside verification.':
   !checks.length?'Wording alone cannot verify this claim.':useful.reason+' No direct independent match.'];
 const pro=eligible.some(x=>x.stance==='support'),con=eligible.some(x=>x.stance==='conflict');
 if(pro&&con)return ['mixed','divided','Direct accounts disagree. Resolve their scope and origin before relying on either.'];
 if((pro||con)&&checks.some(x=>x.independent&&x.stance==='indirect'&&['selection','restriction','oversight'].includes(x.rule)))
  return ['mixed','qualifiedEvidence','A matched account is materially qualified elsewhere. Check the narrower conditions.'];
 if(con)return ['contradicted','opposed','A matched observation conflicts with this specific promise. Check its significance before drawing a wider conclusion.'];
 return ['supported','aligned','The supplied observation supports this part of the claim under the matched conditions.'];
}
function confidence(c,label,checks,items){
 const [level,why]=grade();
 return {confidence:level,confidenceReason:c.kind+' · '+why};
 function grade(){
  const hits=checks.filter(direct);
  if(label==='none'||!checks.some(x=>!['excluded','irrelevant'].includes(x.stance)))return ['Unrated',checks[0]?.reason||'No usable evidence on this question.'];
  if(label==='mixed')return ['Limited','Accounts disagree or the result is materially qualified.'];
  if(label==='insufficient')return ['Limited','The available accounts do not resolve this question. '+(checks.find(x=>x.stance==='partial'||x.stance==='indirect')?.reason||'Check timing, qualifications and source independence.')];
  const primary=hits.filter(x=>x.independent),names=unique(primary.map(x=>x.id)).join(', ');
  const strong=primary.filter(x=>{
   const item=items[x.index];
   return x.verifiedOrigin&&item.original===true&&item.current===true&&!item.limitations&&
    !items.some(other=>other.cluster===x.cluster&&(other.source==='issuer'||other.independent===false))&&
    (!c.quantitative||(item.representative===true&&item.sampleAdequate===true&&item.uncertaintyResolved===true));
  });
  if(checks.some(x=>['partial','indirect'].includes(x.stance))||primary.some(x=>items[x.index].current===false))
    return ['Limited',names+' gives a direct comparison but currency or additional qualifications need review.'];
  if(strong.some(x=>x.source==='official'&&items[x.index].status==='finding'&&items[x.index].narrow===true))
    return ['High','A current original official finding directly resolves this narrow point ('+names+').'];
  if(unique(strong.map(x=>x.cluster)).length>=2)
    return ['High','At least two declared independent, current original records agree ('+names+').'];
  if(primary.every(x=>['customer','report'].includes(x.source)&&!items[x.index].original))
    return ['Limited',names+' supplies a relevant account with limited original documentation.'];
  return ['Moderate',names+' directly addresses this point. Independent corroboration, currency or testing detail is incomplete.'];
 }
}
// Assess the observed extent separately from real-world harm and reviewer-assigned points.
function extent(c,label,conflicts){
 const unknown={materiality:null,exposure:null,consequences:null};
 if(label!=='contradicted')return {...unknown,form:label==='supported'?'noConflict':'unresolved',
  description:label==='supported'?'No adverse finding within this comparison.':'Severity remains unassessed.'};
 const codes=unique(conflicts.flatMap(x=>x.codes));
 const observations=conflicts.filter(x=>x.comparison).map(x=>({index:x.index,...x.comparison}));
 if(observations.length&&!observations.some(o=>o.adverse)){
  const description=observations.every(o=>o.boundaryEquality)?
   'Equality is excluded by the strict bound. The difference is zero. Check precision and materiality.':
   'The wording conflicts with the measurement. No adverse performance gap is established.';
  return {...unknown,form:'measured',observations,description};
 }
 const form=observations.length?'measured':codes.includes('absent')||codes.includes('rules')?'implementation':
  codes.includes('rollout')?'access':codes.includes('autonomy')?'workflow':'specific';
 const extent={measured:'A measured difference concerns this endpoint only. Check its uncertainty and practical size.',
  implementation:'The account challenges whether AI performed the task at all. Check the full workflow.',
  access:'The conflict concerns access in the advertised setting. Check which buyers could use the feature.',
  workflow:'The conflict concerns who completed the task. Check the proportion needing help.',
  specific:'The conflict concerns the specific property tested. Confirm its importance to users.'}[form];
 const risk=c.facet==='safety'||c.facet==='expertise'?'Seek qualified review of the consequences of reliance.':
  c.facet==='benefit'?'Check actual exposure to costs or losses.':'Check the affected audience and any disclosed limits.';
 return {...unknown,form,observations,documentedOmission:codes.includes('omission')||codes.includes('hidden'),
  description:extent+' '+risk};
}
function verification(c,checks){
 const rules=checks.map(x=>x.rule);
 if(rules.some(k=>/version|linkedConflict|linkedMismatch|ambiguousContext/i.test(k)))return 'Identify the exact product and version for each result. Obtain a separate observation for the advertised release.';
 if(rules.some(k=>/population|conditions|denominator|sample|linkedLimit|restriction|definition/i.test(k)))return 'Obtain a comparable observation for the same population, denominator and conditions, including any limitations.';
 if(c.interval||checks.some(x=>x.interval))return 'Identify the endpoints, statistic, test conditions and uncertainty. Obtain a comparable point measurement or review the interval manually.';
 if(rules.includes('funding'))return 'Establish who designed the test, controlled the data and could publish the results.';
 if(rules.some(k=>/issuerTest|attribut|repeat|quotation|dependentData/i.test(k)))return 'Find an original observation independent of the seller. '+c.requiredEvidence;
 if(rules.some(k=>/baseline|change/i.test(k)))return 'Match the starting value, endpoint and time period. Distinguish savings from the amount consumed.';
 return c.requiredEvidence;
}
function assess(c,items,cutoff){
 const blocked=claimGate(c,cutoff);
 const checks=c.facet==='none'?[]:items.flatMap(x=>D.check(c,x,cutoff,blocked));
 const [label,rule,reason]=blocked||decision(checks);
 const conflicts=checks.filter(x=>x.independent&&x.stance==='conflict');
 const mechanisms=label==='contradicted'?unique(conflicts.flatMap(x=>x.codes)).map(id=>({
  ...D.policies[id],evidence:conflicts.filter(x=>x.codes.includes(id)).map(x=>({index:x.index,start:x.start,id:x.id})),
  status:'possible'
 })):[];
 const gaps=label==='contradicted'?conflicts.filter(x=>x.comparison?.adverse).map(x=>({index:x.index,...x.comparison})):[];
 const rating=confidence(c,label,checks,items);
 const mechanismEligible=mechanisms.length>0;
 const policyEligible=mechanismEligible&&mechanisms.some(m=>m.proposal);
 const literalOnly=label==='contradicted'&&c.quantitative&&!mechanismEligible;
 if(literalOnly)rating.confidenceReason+=' Confidence concerns the mathematical comparison only. Exaggeration is unestablished.';
 const prevention=policyEligible?mechanisms[0].proposal:
  literalOnly?'Confirm the intended bound and measurement precision. This discrepancy alone does not establish overstatement.':
  label==='mixed'?'Reconcile the accounts and their qualifications before assessing a discrepancy.':
  label==='insufficient'?verification(c,checks):c.requiredEvidence;
 const severityAssessment=extent(c,label,conflicts);
 return {...c,label,rule,reason:literalOnly?conflicts[0].reason:reason,checks,mechanisms,mechanismEligible,policyEligible,possibleMechanism:mechanisms.map(x=>x.title).join(' · '),
  gaps,prevention,...rating,severityAssessment,severity:severityAssessment.description,score:null,legalStatus:'Unassessed',reviewRequired:label!=='none'&&label!=='supported'};
}
function analyze(text,evidence=[],cutoff,context={}){
 const units=D.split(text,context),items=D.prepare(evidence,cutoff,context.company);
 if(items.length&&!D.dateOK(cutoff))throw RangeError('Set a valid review cutoff date.');
 return units.map(c=>assess(c,items,cutoff));
}
function review(input){
 const {claim,evidence=[],cutoff,context={}}=input;
 const results=analyze(claim,evidence,cutoff,context);
 const counts=Object.fromEntries(Object.keys(D.config.labels).map(k=>[k,results.filter(r=>r.label===k).length]));
 return {version:D.config.version,framework:D.config.framework,confidenceVersion:D.config.confidence,
  claim,context,evidence,cutoff,results,counts,coverage:{spans:unique(results.map(r=>r.group)).length,
   testable:results.length-counts.none,resolved:counts.supported+counts.contradicted}};
}
// Reviewer-only arithmetic. Do not infer stakes, exposure or omitted qualifications from language.
function deductions(result,judgments){
 if(result.label!=='contradicted'||!judgments||result.quantitative&&!result.mechanismEligible)return null;
 const details=D.config.factors.map((name,i)=>{
  const entry=judgments[name],cap=D.config.caps[i];
  if(!entry||!Number.isInteger(entry.points)||entry.points<0||entry.points>cap||(!i&&!entry.points)||
    !entry.reason?.trim()||!Array.isArray(entry.references)||!entry.references.length||
    !entry.references.every(index=>result.checks.some(x=>x.index===index&&
      (i?direct(x):x.stance==='conflict'&&x.independent&&(!result.quantitative||x.comparison?.adverse)))))throw RangeError('Review '+name+' points, rationale and evidence indices.');
  return {name,cap,points:entry.points,reason:entry.reason,references:entry.references};
 });
 return {rubric:D.config.rubric,details,score:100-details.reduce((sum,d)=>sum+d.points,0)};
}
Object.assign(D,{analyze,review,deductions,version:D.config.version,labels:D.config.labels});
root.ClaimEngine=D;
})(globalThis.DetectorRules,globalThis);
