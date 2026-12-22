// Synthetic development fixtures for both the production engine and the public form.
(function(g){
'use strict';
const version='Our AI detector version 3 achieves 98% accuracy.';
const throughput='Our AI handles at least 100 invoices per hour.';
const accuracy='Our AI detector achieves 98% accuracy.';
const setup=v=>'We tested whether version '+v+' could identify fraud on 100 invoices.';
const measured=n=>' We measured '+n+'% accuracy.';
const explicit=' Version 3 achieved 98% accuracy.';
const asked=n=>'The researchers asked whether the AI processes '+n+' invoices per hour.';
const direct=n=>'The AI processes '+n+' invoices per hour.';
const own=n=>'Acme achieved '+n+'% accuracy in its own tests.';
const lab=n=>'The independent laboratory found that Acme achieved '+n+'% accuracy when the lab ran its own tests.';
const outside='Independent researchers measured 72% accuracy.';
const cases=[
 ['scope.plain',version,'We tested whether version 2 could process invoices.'+measured(72),'i'],
 ['scope.lower',version,setup(2)+measured(72),'i'],
 ['scope.equal',version,setup(2)+measured(98),'i'],
 ['scope.worse',version,setup(3)+measured(72),'c'],
 ['scope.match',version,setup(3)+measured(98),'s'],
 ['scope.separate',version,setup(2)+measured(72)+explicit,'s'],
 ['scope.explicit',version,setup(2)+explicit,'s'],
 ['scope.alone',version,setup(3),'i'],
 ['scope.backward',version,'We measured 98% accuracy. '+setup(2)+measured(72),'s'],
 ['scope.unrelated',version,setup(2)+' In a separate experiment, we measured 98% accuracy.','s'],
 ['scope.multiple',version,'We evaluated whether versions 2 and 3 could identify fraud.'+measured(72),'i'],
 ['scope.competing',version,setup(2)+' '+setup(3)+measured(98),'i'],
 ['scope.other','Our AI version 5 achieves 91% precision.','The team assessed whether version 4 could detect defects. We measured 80% precision.','i'],
 ['report.asked-low',throughput,asked(70),'i'],
 ['report.asked-equal',throughput,asked(100),'i'],
 ['report.page',throughput,'The product page says the AI processes 70 invoices per hour.','i'],
 ['report.ad',throughput,'The advertisement states the AI processes 100 invoices per hour.','i'],
 ['report.low',throughput,direct(70),'c'],
 ['report.equal',throughput,direct(100),'s'],
 ['report.answer',throughput,asked(100)+' '+direct(70),'c'],
 ['report.finding',throughput,asked(70)+' We measured 100 invoices per hour.','s'],
 ['report.embedded',throughput,'The brochure suggests the AI processes 70 invoices per hour.','i'],
 ['report.indirect',throughput,'A customer wonders whether the AI processes 70 invoices per hour.','i'],
 ['report.adoption','Our AI has 100 customers.','The system served 100 customers.','s'],
 ['report.customers','Our AI has 100 customers.','The reviewers asked whether the system served 100 customers.','i'],
 ['report.completed','Our AI processes 100 invoices.','The system successfully processed 100 invoices.','s'],
 ['report.fraction','Our AI achieves 90% accuracy.','The AI correctly identified 90 out of 100 cases.','i'],
 ['operator.front-low',accuracy,'In its own tests, Acme achieved 72% accuracy.','i'],
 ['operator.front-equal',accuracy,'In its own tests, Acme achieved 98% accuracy.','i'],
 ['operator.last-low',accuracy,own(72),'i'],
 ['operator.last-equal',accuracy,own(98),'i'],
 ['operator.lab-low',accuracy,lab(72),'c'],
 ['operator.lab-equal',accuracy,lab(98),'s'],
 ['operator.lab-front',accuracy,'In its own tests, the independent laboratory found that Acme achieved 72% accuracy.','c'],
 ['operator.issuer-lab',accuracy,"The report found that Acme achieved 72% accuracy when Acme's lab ran its own tests.",'i'],
 ['operator.unclear',accuracy,'The laboratory found that Acme achieved 72% accuracy in its own tests.','i'],
 ['operator.unknown',accuracy,'In its own tests, the detector achieved 72% accuracy.','i'],
 ['operator.product',accuracy,"Independent researchers conducted their own tests of Acme's AI and measured 98% accuracy.",'s'],
 ['operator.mixed',accuracy,own(98)+' '+outside,'c'],
 ['operator.reverse',accuracy,outside+' '+own(98),'c'],
 ['operator.other','Our AI achieves 91% precision.','During its own evaluation, North Ridge reached 89% precision.','i','North Ridge Inc.']
];
function inputFor([id,claim,text,,company=id.startsWith('operator.')?'Acme':'']){
 return {claim,context:{company},cutoff:'2026-01-31',evidence:[{
  id:'E1',date:'2026-01-01',url:'https://example.org/test',matched:true,metric:true,
  source:id.startsWith('scope.')?'test':'report',text
 }]};
}
const labels={i:'insufficient',s:'supported',c:'contradicted'};
const fixtures=cases.map(row=>({id:row[0],input:inputFor(row),want:row[3]}));
function premergeChecks(check=()=>{}){
 const cases=fixtures.map(({id,input,want})=>{
  const {results}=g.ClaimEngine.review(input),r=results[0],trace=r.checks;
  const source=input.evidence[0],failures=[],expected=labels[want],proposal=want==='c';
  const votes=trace.filter(x=>x.independent&&['support','conflict'].includes(x.stance));
  if(results.length!==1||r.label!==expected||r.score!==null)failures.push('verdict');
  if(votes.map(x=>x.stance).join()!==({s:'support',c:'conflict',i:''})[want])failures.push('votes');
  if(r.mechanisms.map(m=>m.id).join()!==(proposal?'rate':'')||r.policyEligible!==proposal||
     r.mechanismEligible!==proposal||trace.some(x=>x.codes.length&&!votes.includes(x)))failures.push('proposal');
  if(!trace.length||trace.some(x=>!x.reason||x.id!==source.id||x.source!==source.source||
     source.text.slice(x.start,x.end)!==x.passage||x.context.some(l=>source.text.slice(l.start,l.end)!==l.text)))failures.push('trace');
  if(id.startsWith('scope.')){
   const linked=trace.filter(x=>x.context.length);
   const detached=['scope.explicit','scope.alone','scope.unrelated'].includes(id);
   if(linked.length!==(detached?0:1)||linked.some(x=>x.context.some(l=>l.end>x.start||
     l.text.includes('100 invoices')&&l.samples[0]?.count!==100)))failures.push('forward scope');
   if(!trace.some(x=>x.rule==='context'&&x.operation.question&&x.stance==='excluded'))failures.push('setup');
   if(['scope.multiple','scope.competing'].includes(id)){
    if(linked[0]?.rule!=='ambiguousContext')failures.push('ambiguity');
   }else if(!detached&&(source.text.includes('version 2')||id==='scope.other')){
    if(linked[0]?.rule!=='scope.version'||linked[0]?.stance!=='excluded')failures.push('version');
   }
   if(source.text.includes(explicit)&&(votes[0]?.passage!==explicit.slice(1,-1)||votes[0].context.length))failures.push('explicit vote');
  }
  if(id.startsWith('report.')){
   if(trace.some(x=>x.samples.length))failures.push('sample');
   if(source.text.includes('asked whether')&&trace[0].rule!=='inquiry')failures.push('question');
   if(['report.page','report.ad','report.embedded'].includes(id)&&
      (trace[0].independent||trace[0].rule!=='attributed'))failures.push('marketing');
   if(id==='report.fraction'&&trace[0].rule!=='fraction')failures.push('denominator');
  }
  if(id.startsWith('operator.')){
   const excluded=trace.filter(x=>!x.independent);
   const unclear=['operator.unclear','operator.unknown'].includes(id);
   const issuer=want==='i'||['operator.mixed','operator.reverse'].includes(id);
   if(excluded.length!==Number(issuer)||excluded.some(x=>x.stance!=='excluded'||
      x.rule!==(unclear?'unclearOperator':'issuerTest')))failures.push('operator');
  }
  const actual={label:r.label,policy:r.policyEligible,mechanisms:r.mechanisms.map(m=>m.id),
   evidence:trace.map(({start,end,rule,stance,independent,reason,context})=>({start,end,rule,stance,independent,reason,context}))};
  check(!failures.length,id+' '+failures.join(', ')+' '+r.label+' '+trace.map(x=>x.rule));
  return {id,input,expected,actual,passed:!failures.length};
 });
 return {version:g.ClaimEngine.version,cases};
}
premergeChecks.browser=fixtures;
g.premergeChecks=premergeChecks;
})(globalThis);
