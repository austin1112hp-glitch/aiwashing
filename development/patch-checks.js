// Development-exposed Phase 1.2.1 regression inputs, reused by the browser test.
(function(g){
'use strict';
const invoice='Our AI processes invoices without human intervention.';
const rate='Our AI is 98% accurate.',version='Our AI detector version 3 achieves 98% accuracy.';
const accuracy=n=>'An independent test measured '+n+'% accuracy.';
const principal=[
 ['math.A','Our AI achieves at most 95% accuracy.',accuracy(95.1),'c','', 'better'],
 ['math.B','Our AI has at least a 2% error rate.','The measured error rate was 1%.','c','', 'better'],
 ['math.C','Our AI achieves at least 95% accuracy.',accuracy(94.9),'c','rate','worse'],
 ['math.D','Our AI has an error rate of at most 2%.','An independent test measured an error rate of 4%.','c','rate','worse'],
 ['math.E','Our AI achieves greater than 95% accuracy.',accuracy(95),'c','','equivalent'],
 ...[
  ['Invoices were processed independently by the AI.','ss'],
  ['No invoices were processed independently by the AI.','ci'],
  ['The test found that none of the invoices were processed independently by the AI.','ci'],
  ['No invoices were processed without human intervention.','ci'],
  ['The AI processed invoices with no human intervention required.','ss'],
  ['The AI processed invoices with no manual intervention required.','ss'],
  ['The AI processed invoices with zero human intervention required.','ss'],
  ['The study did not examine whether the AI processed invoices without human intervention.','ii'],
  ['The study did not test whether the AI processed invoices without human intervention.','ii']
 ].map(([t,w],i)=>['negation.'+'ABCDEFGHI'[i],invoice,t,w,w==='ci'?'autonomy':'']),
 ...[
  ["The company's own tests measured 98% accuracy.",'i'],
  ["Acme's own tests measured 98% accuracy.",'i'],
  ["Acme's own tests measured 72% accuracy.",'i'],
  ["Acme's own tests measured 98% accuracy. Our independent tests measured 72% accuracy.",'c'],
  ['Acme tested its AI and measured 98% accuracy.','i'],
  ["Independent researchers tested Acme's AI and measured 98% accuracy.",'s']
 ].map(([t,w],i)=>['company.'+'ABCDEF'[i],rate,t,w,w==='c'?'rate':'',null,'Acme']),
 ...[
  ['We tested version 2 on invoices. We measured 72% accuracy.','i'],
  ['We tested version 2 on 100 invoices. We measured 72% accuracy.','i'],
  ['We tested version 2 on invoices. We measured 72% accuracy. Version 3 achieved 98% accuracy.','s'],
  ['We tested version 2 on 100 invoices. We measured 72% accuracy. Version 3 achieved 98% accuracy.','s'],
  ['We tested version 3 on 100 invoices. We measured 72% accuracy.','c']
 ].map(([t,w],i)=>['sample.'+'ABCDE'[i],version,t,w,w==='c'?'rate':''])
];
const checks=[
 // Explicit bounds, exact claims, levels versus changes, and neutral counts.
 ['elapsed','AI takes at least 10 seconds.','Tests measured a duration of 8 seconds.','c','','better'],
 ['savings','AI saves at least 10 seconds.','The test measured savings of 9 seconds.','c','benefit','worse'],
 ['cost','AI costs at least $10.','The measured cost was $8.','c','','better'],
 ['cost-cut','AI reduces costs by at least 20%.','Measured cost reduction was 18%.','c','benefit','worse'],
 ['error-cut','AI reduces its error rate by at most 10%.','Testing measured an error rate reduction of 12%.','c','','better'],
 ['energy','AI consumes at most 10 kWh of energy.','The test measured energy consumption of 11 kWh.','c','rate','worse'],
 ['energy-savings','AI saves at most 10 kWh of energy.','The test measured energy savings of 12 kWh.','c','','better'],
 ['precision','AI achieves less than 93% precision.','An audit measured 93% precision.','c','','equivalent'],
 ['recall','AI achieves above 93% recall.','An audit measured 92% recall.','c','rate','worse'],
 ['exact-better',rate,accuracy(99),'i','','better'],
 ['exact-worse',rate,accuracy(97),'c','rate','worse'],
 ['neutral','AI has at least 100 users.','An audit counted 80 users.','c','','indeterminate'],
 ['neutral-exact','AI has 100 users.','An audit counted 80 users.','i','','indeterminate'],
 // A zero count can refer to tasks or to the people assisting with them.
 ['documents','AI processes documents independently.','Not a single document was processed independently by AI.','ci','autonomy'],
 ['transactions','AI approves transactions independently.','No transactions were approved independently by the system.','ci','autonomy'],
 ['requests','AI resolves requests independently.','None of the requests were resolved independently by AI.','ci','autonomy'],
 ['zero-completions','AI completes tasks independently.','The test recorded zero completed tasks without human intervention.','ci','autonomy'],
 ['combined',invoice,'No invoices were processed independently. The AI processed invoices with staff assistance.','cs','autonomy'],
 ['failed-task',invoice,'The researchers found the AI could not process invoices at all.','ic','integration'],
 ['approval','AI is fully autonomous.','The system required human approval.','c','autonomy'],
 ...['The system did not require human approval.','No human approval was required.','The system required no human approval.',
  'No manual review was necessary.','The system completed the task with zero operator involvement.'].map((t,i)=>['no-step.'+i,'AI is fully autonomous.',t,'s']),
 ['optional','AI is fully autonomous.','Human review was optional after delivery.','i'],
 ['confirmed','AI is fully autonomous.','The researchers examined the AI and found that it does not operate independently.','c','autonomy'],
 ['unresolved','AI is fully autonomous.','It remains unknown whether the AI operates independently.','i'],
 ['untested','AI drafts reports.','The audit did not consider whether AI drafts reports.','i'],
 ['unexamined','AI detects fraud.','The team could not verify whether the AI detects fraud.','i'],
 ['outside','AI detects fraud.','Whether AI detects fraud was outside the scope of the study.','i'],
 ['passive','AI detects fraud.','Whether AI detects fraud was never investigated.','i'],
 ['measure',rate,'The study did not determine whether AI achieved 98% accuracy.','i'],
 // No external identity lookup. Only an explicit issuer and local role cues.
 ['possessive',rate,'ACME Corporation’s researchers measured 98% accuracy.','i','',null,'Acme','issuerTest'],
 ['suffix',rate,'Acme Technologies, Inc. measured 98% accuracy.','i','',null,'Acme Technologies','issuerTest'],
 ['suffix-omitted',rate,"ACME Technologies' own tests measured 72% accuracy.",'i','',null,'Acme Technologies Inc.','issuerTest'],
 ['special',rate,"A+B (Labs) [US]'s tests measured 98% accuracy.",'i','',null,'A+B (Labs) [US]','issuerTest'],
 ['provided',rate,'Acme supplied the researchers with its own performance results. They measured 98% accuracy.','i','',null,'Acme','dependentData'],
 ['statistics',rate,'The results measured 72% accuracy. Acme provided the statistics.','i','',null,'Acme','dependentData'],
 ['reports',rate,'Acme reported 98% accuracy. Researchers independently measured 72% accuracy.','c','rate','worse','Acme','attributed'],
 ['order',rate,"Independent researchers measured 72% accuracy, but Acme's own tests measured 98% accuracy.",'c','rate','worse','Acme','issuerTest'],
 ['commissioned',rate,'Acme commissioned an external evaluation. The study measured 98% accuracy.','i','',null,'Acme','funding'],
 ['funded',rate,'An Acme-funded study measured 72% accuracy.','i','',null,'Acme','funding'],
 ['subject',rate,"An independent laboratory evaluated Acme’s product and measured 98% accuracy.",'s','','equivalent','Acme'],
 ['other-name',rate,'SuperAcme investigators independently measured 98% accuracy.','s','','equivalent','Acme'],
 ['different-entity',rate,'Acme Analytics measured 72% accuracy.','c','rate','worse','Acme'],
 ['no-context',rate,"Independent researchers tested Acme's AI and measured 98% accuracy.",'s','','equivalent'],
 // Counts in the design, the output, or the denominator are different.
 ['after',version,'We measured 72% accuracy. The test evaluated version 2 using 500 documents.','i','',null,null,'scope.version'],
 ['joint',version,'We tested version 3 on 10,000 invoices and measured 72% accuracy.','c','rate','worse'],
 ['participants',version,'We evaluated version 2 with 25 participants. The trial measured 72% accuracy.','i','',null,null,'scope.version'],
 ['population',version,'Testing involved 100 academic documents on version 3. We measured 72% accuracy.','i','',null,null,'incomplete.population'],
 ['repeated',version,'We tested version 2 with 10 users. We measured 72% accuracy. We tested version 3 with 20 users. We measured 98% accuracy.','s','','equivalent'],
 ['ambiguous',version,'We evaluated versions 2 and 3 on 100 transactions. We measured 72% accuracy.','i'],
 ['throughput','AI processes 100 invoices per minute.','The system successfully processed 100 invoices per minute.','s','','equivalent'],
 ['fraction','AI processes 100 invoices.','The system correctly processed 90 of 100 invoices.','i','',null,null,'fraction'],
 ['adoption','AI has 100 customers.','The audit found that the company has 100 customers.','s','','equivalent'],
 ['time-period',version,'We tested version 3 on 40 requests in 2024. The test measured 72% accuracy.','i','',null,null,'incomplete.period'],
 ['condition',version,'We tested version 3 on 20 transactions under laboratory conditions. We measured 72% accuracy.','i','',null,null,'incomplete.conditions'],
 ['product','AI on product Alpha achieves 98% accuracy.','We tested product Beta on 100 invoices. We measured 72% accuracy.','i','',null,null,'scope.product']
];

const options={url:'https://example.org/test',date:'2026-01-01',metric:true,matched:true,baselineMatched:true};
function patchChecks(check=()=>{}){
 const D=g.ClaimEngine;
 return [...principal,...checks].map(([id,claim,text,expected,code='',performance,company,rule])=>{
  const source=company?'report':'test',input={claim,context:{company},cutoff:'2026-01-31',evidence:[{...options,source,text}]};
  const rows=D.review(input).results;
  const labels=rows.map(r=>r.label[0]).join(),codes=rows.flatMap(r=>r.mechanisms.map(m=>m.id));
  const trace=rows.flatMap(r=>r.checks),metric=trace.find(x=>x.comparison)?.comparison;
  const problems=[];
  if(labels!==[...expected].join())problems.push('verdict');
  if(codes.join()!==code||rows.some(r=>r.score!==null||r.severityAssessment.materiality!==null||
    r.policyEligible!==!!r.mechanisms.length||r.mechanismEligible!==!!r.mechanisms.length||
    r.policyEligible&&r.prevention!==r.mechanisms[0].proposal))problems.push('intervention');
  if(performance&&(metric?.performance!==performance||metric?.adverse!==(performance==='worse')||!!rows[0].gaps.length!==(performance==='worse')))problems.push('direction');
  if(rule&&!trace.some(x=>x.rule===rule))problems.push('trace');
  if(expected.includes('i')&&rows.some(r=>r.label==='insufficient'&&r.checks.some(x=>x.independent&&['support','conflict'].includes(x.stance))))problems.push('vote');
  if(company&&trace.some(x=>['issuerTest','funding','dependentData','attributed'].includes(x.rule)&&x.independent))problems.push('origin');
  if(id.startsWith('math.')&&!code&&(!rows[0].confidenceReason.includes('mathematical')||D.deductions(rows[0],{})!==null))problems.push('unwarranted deduction');
  if(['sample.B','sample.D','sample.E'].includes(id)&&!trace.some(x=>x.context?.some(c=>c.samples?.[0]?.count===100)))problems.push('sample link');
  if(id==='sample.E'&&rows[0].confidence==='High')problems.push('sample adequacy');
  const outcome=rows.map(r=>({label:r.label,confidence:r.confidence,mechanisms:r.mechanisms.map(m=>m.id),
   policy:r.policyEligible,checks:r.checks.map(x=>[x.rule,x.stance,x.independent])}));
  check(!problems.length,id+' '+problems.join(', ')+' '+JSON.stringify(outcome));
  return {id,outcome,performance:metric?.performance};
 });
}
patchChecks.principal=principal;
g.patchChecks=patchChecks;
})(globalThis);
