// Development-exposed inputs. Both the CLI and the browser use the production checker.
(function(g){
'use strict';
const invoice='Our AI processes invoices without human intervention.';
const rate='Our AI detector achieves 98% accuracy.',version='Our AI detector version 3 achieves 98% accuracy.';
const task='the AI processed invoices without human intervention.';
const question='The study tested whether '+task;
const negative='No invoices were processed without human intervention.';
const own='Acme achieved 98% accuracy in its own tests.',outside='Independent researchers measured 72% accuracy.';
const mismatch='We tested version 2 against 100 invoices. We measured 72% accuracy.';
const principal=[
 ['inquiry.A',invoice,'The study did not test whether '+task,'ii'],
 ['inquiry.B',invoice,'The study did not independently test whether '+task,'ii'],
 ['inquiry.C',invoice,question,'ii'],
 ['origin.A',rate,"Acme's own tests showed 98% accuracy.",'i','','Acme'],
 ['origin.B',rate,own,'i','','Acme'],
 ['origin.C',rate,'Acme achieved 72% accuracy in its own tests.','i','','Acme'],
 ['mixed.A',rate,own+' '+outside,'c','rate','Acme'],
 ['mixed.B',rate,outside+' '+own,'c','rate','Acme'],
 ['scope.A',version,'We tested version 2 against invoices. We measured 72% accuracy.','i'],
 ['scope.B',version,mismatch,'i'],
 ['scope.C',version,mismatch+' Version 3 achieved 98% accuracy.','s']
];
const controls=[
 // Investigation verbs describe what was asked. Only a stated result votes.
 ['inquiry.evaluate',invoice,'The study did not independently evaluate whether '+task,'ii'],
 ['inquiry.assess',invoice,'The study did not independently assess whether '+task,'ii'],
 ['inquiry.investigate',invoice,'The researchers investigated whether the AI processed invoices independently.','ii'],
 ['inquiry.unclear',invoice,'It remains unclear whether the AI processed invoices independently.','ii'],
 ['finding.yes',invoice,'The study found that '+task,'ss'],
 ['finding.after',invoice,question+' It found that '+task,'ss'],
 ['finding.no',invoice,negative,'ci','autonomy'],
 ['finding.after-no',invoice,question+' '+negative,'ci','autonomy'],
 ['finding.joined','The AI detects fraud.','Researchers examined whether the AI detects fraud and found that the AI detected fraud.','s'],
 ['inquiry.direct','AI processes documents independently.','The reviewers did not directly verify whether the model processed documents independently.','ii'],
 ['inquiry.actual','AI detects fraud.','The study did not actually determine whether the AI detects fraud.','i'],
 ['inquiry.verified','AI processes documents independently.','Investigators verified whether the AI processed documents independently.','ii'],
 ['inquiry.number',rate,'The laboratory assessed whether the AI achieved 98% accuracy.','i'],
 ['finding.confirmed','AI processes documents independently.','The audit independently confirmed that AI processed documents independently.','ss'],
 ['finding.established','AI detects fraud.','Investigators established that the AI did not detect fraud.','c','integration'],
 // Keep the operator of the test distinct from the subject and publisher.
 ['origin.internal',rate,'Acme recorded 98% accuracy during internal testing.','i','','Acme'],
 ['origin.evaluation',rate,'Acme reported 98% accuracy based on its own evaluation.','i','','Acme'],
 ['origin.benchmark',rate,'Acme achieved 98% accuracy in its internal benchmarks.','i','','Acme'],
 ['origin.conducted',rate,'According to tests conducted by Acme, the system achieved 98% accuracy.','i','','Acme'],
 ['independent.test',rate,"Independent researchers tested Acme's AI and measured 98% accuracy.",'s','','Acme'],
 ['independent.lab',rate,"An independent laboratory evaluated Acme's detector and measured 72% accuracy.",'c','rate','Acme'],
 ['independent.own',rate,"Independent researchers conducted their own tests of Acme's system and measured 98% accuracy.",'s','','Acme'],
 ['origin.other','Our AI achieves 91% precision.','North Ridge reached 89% precision during its own evaluation.','i','','North Ridge Inc.'],
 ['origin.generic','Our AI achieves 92% recall.','The vendor achieved 92% recall in its own trials.','i'],
 ['independent.other','Our AI achieves 91% precision.',"A laboratory measured 91% precision in its own tests of North Ridge’s AI.",'s','','North Ridge'],
 ['mixed.reverse',rate,"Acme achieved 72% accuracy in its own tests. A separate lab measured 98% accuracy.",'s','','Acme'],
 ['scope.on',version,'We tested version 2 on 100 invoices. We measured 72% accuracy.','i'],
 ['scope.using',version,'We evaluated version 2 using 100 invoices. We measured 72% accuracy.','i'],
 ['scope.across',version,'We tested version 2 across 100 invoices. We measured 72% accuracy.','i'],
 ['scope.with',version,'We tested version 2 with 40 transactions. We measured 88% accuracy.','i'],
 ['scope.sample',version,'We evaluated version 2 on a sample of 200 requests. We measured 81% accuracy.','i'],
 ['scope.dataset',version,'We tested version 2 using a dataset of 275 documents. We measured 81% accuracy.','i'],
 ['scope.worse',version,'We tested version 3 against 100 invoices. We measured 72% accuracy.','c','rate'],
 ['scope.match',version,'We tested version 3 against 100 invoices. We measured 98% accuracy.','s'],
 ['scope.reverse',version,'We tested version 2 against 100 invoices. We measured 98% accuracy. Version 3 achieved 72% accuracy.','c','rate'],
 ['scope.product','AI on product Atlas achieves 93% accuracy.','Researchers evaluated product River across 450 requests. They measured 89% accuracy.','i'],
 ['scope.unclear',version,'We evaluated versions 2 and 3 against 120 transactions. We measured 72% accuracy.','i'],
 ['scope.alone',version,'We tested version 3 against 100 invoices.','i'],
 ['scope.matched-other','AI version 4 achieves 85% recall.','We measured 85% recall. Version 4 was tested across 75 requests.','s'],
 ['scope.object','Our AI detector achieves 98% accuracy on invoices.','The team tested the model against 42 documents. They measured 72% accuracy.','i'],
 ['outcome.throughput','Our AI handles at least 100 invoices per hour.','The AI processes 100 invoices per hour.','s'],
 ['outcome.completed','Our AI processes 100 invoices.','The system successfully processed 100 invoices.','s'],
 ['outcome.adoption','Our AI has 100 customers.','The system served 100 customers.','s'],
 ['outcome.fraction','Our AI achieves 90% accuracy.','The AI correctly identified 90 out of 100 cases.','i'],
 ['outcome.capacity','AI processes 80 requests per hour.','Tests measured 80 requests per hour processed by AI.','s']
];
const labels={i:'insufficient',s:'supported',c:'contradicted'};
const source={id:'E1',date:'2026-01-01',url:'https://example.org/test',matched:true,metric:true};
const cutoff='2026-01-31';
function correctiveChecks(check=()=>{}){
 const cases=[...principal,...controls].map(([id,claim,text,want,code='',company])=>{
  const input={claim,context:company?{company}:{},cutoff,evidence:[{...source,source:company?'report':'test',text}]};
  const results=g.ClaimEngine.review(input).results;
  const expected=[...want].map(k=>labels[k]),failures=[];
  const actual=results.map(r=>({
   facet:r.facet,label:r.label,confidence:r.confidence,mechanisms:r.mechanisms.map(m=>m.id),policy:r.policyEligible,
   evidence:r.checks.map(x=>({id:x.id,start:x.start,end:x.end,rule:x.rule,stance:x.stance,independent:x.independent,
    eligible:x.independent&&['support','conflict'].includes(x.stance)}))
  }));
  if(actual.map(x=>x.label).join()!==expected.join())failures.push('verdict');
  if(actual.flatMap(x=>x.mechanisms).join()!==code||actual.some(x=>x.policy!==!!x.mechanisms.length))failures.push('proposal');
  if(results.some(r=>r.score!==null||r.confidence==='High'||r.checks.some(x=>x.id!==source.id||text.slice(x.start,x.end)!==x.passage)))failures.push('trace');
  for(const [i,row] of actual.entries()){
   const votes=row.evidence.filter(x=>x.eligible).map(x=>x.stance);
   const expectedVote={supported:'support',contradicted:'conflict',insufficient:''}[expected[i]];
   if(votes.join()!==expectedVote)failures.push('votes');
  }
  if(id.startsWith('origin.')&&actual[0].evidence.some(x=>x.independent))failures.push('issuer');
  if(id.startsWith('mixed.')&&actual[0].evidence.filter(x=>!x.independent).length!==1)failures.push('mixed origin');
  if(id.startsWith('scope.')&&id!=='scope.A'){
   const trace=results[0].checks;
   if(!trace.some(x=>x.samples?.length))failures.push('sample');
   if(id!=='scope.alone'&&!trace.some(x=>x.context.some(c=>c.samples?.length)))failures.push('link');
   if(/version 2\b/i.test(text)&&!trace.some(x=>x.rule==='scope.version'&&x.stance==='excluded'))failures.push('version');
  }
  if(id.startsWith('outcome.')&&(results[0].checks.some(x=>x.samples?.length)||
     id==='outcome.fraction'&&results[0].checks[0].rule!=='fraction'))failures.push('outcome');
  check(!failures.length,id+' '+failures.join(', ')+' '+actual.map(x=>x.label+' '+x.evidence.map(y=>y.rule)).join(' / '));
  return {id,input,expected,expectedMechanism:code||null,actual,passed:!failures.length};
 });
 return {version:g.ClaimEngine.version,cases};
}
correctiveChecks.browser=principal.concat(controls.filter(([id])=>
 ['finding.after','finding.after-no','independent.lab','scope.match','scope.worse','scope.reverse'].includes(id)));
g.correctiveChecks=correctiveChecks;
})(globalThis);
