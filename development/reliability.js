/* Exposed engineering fixtures only. The matching declarations deliberately exercise scope guards. */
(function(g){
'use strict';
const probes=[["Our AI processes invoices without human intervention.","An independent test found that the AI processed invoices."],
 ["Our AI processes invoices without human intervention.","An independent test found that the AI processed invoices with human intervention."],
 ["Our AI is fully autonomous.","An independent test measured 72% accuracy."],
 ["Our AI processes invoices without human intervention.","An independent test found that the AI processed invoices without human intervention."],
 ["Our AI processes invoices without human intervention.","An independent test found that the AI processed invoices with optional review."],
 ["Our AI is fully autonomous.","An independent researcher evaluated the system."],
 ["Our AI is 98% accurate.","Our AI is 98% accurate."],
 ["Our AI is 98% accurate.","“ Our AI is 98% accurate. ”"],
 ["Our AI is 98% accurate.","\"Our AI is 98% accurate.\""],
 ["Our AI is 98% accurate.","The company stated the following. “Our AI is 98% accurate.”"],
 ["Our AI is 98% accurate.","According to the company, its AI is 98% accurate."],
 ["Our AI is 98% accurate.","Researchers independently evaluated the system on a matched dataset and measured 98% accuracy."],
 ["Our AI is 98% accurate.","The company claims its AI is 98% accurate. Independent researchers measured an accuracy of 72%."],
 ["Our AI is 98% accurate.","A reporter quoted the manufacturer. Its AI is 98% accurate."],
 ["Our AI is 98% accurate.","The CEO announced its AI is 98% accurate."],
 ["Our AI processes invoices in 10 seconds.","The measured processing time was 8 seconds."],
 ["Our AI processes invoices in 10 seconds.","The measured processing time was 12 seconds."],
 ["Our AI has at most a 1% error rate.","The measured error rate was 0.9%."],
 ["AI saves 10 seconds per invoice.","A test found AI saved 8 seconds per invoice."],
 ["Our AI reduces processing time to 10 seconds.","The measured processing time was 8 seconds."],
 ["Our AI costs $10 per invoice.","Operating costs were $12 per invoice."],
 ["Our AI cuts costs by 10%.","Measured costs fell by 8%."],
 ["AI has 100 users.","The study counted 90 users."],
 ["Our AI has at least 100 users.","The study counted 90 users."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy on version 2."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy. The test was on version 2."],
 ["Our AI detector version 3 achieves 98% accuracy.","The test was conducted on an earlier version. An independent test measured 72% accuracy."],
 ["Our AI detector version 3 achieves 98% accuracy.","Version 2 achieved 72% accuracy. Version 3 achieved 98% accuracy."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy. The study involved academic documents exclusively."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy. These findings were not statistically significant."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy. The figures were supplied by the manufacturer."],
 ["Our AI detector version 3 achieves 98% accuracy.","An independent test measured 72% accuracy. However, the experiment was performed under laboratory conditions."],
 ["Our AI does not use a third-party model.","An independent review confirmed the AI uses an in-house model."],
 ["We do not use AI.","An audit confirmed we use AI."],
 ["Our AI is not fully autonomous.","The AI independently completed every task."],
 ["Our AI assists employees but does not replace them.","Auditors verified AI assists employees. Employees were retained."],
 ["Our AI detects fraud but does not independently block transactions.","Testing confirmed AI detects fraud. The AI blocked transactions independently."],
 ["Our product uses AI but was not developed entirely in-house.","An audit confirmed the product uses AI. It was developed by an external vendor."],
 ["Our AI does not require human approval.","An audit found that human approval was required."],
 ["Our AI is 98% accurate.","The company advertised 98% accuracy, but an independent test measured 72% accuracy."],
 ["Our AI is 98% accurate.","The audit failed to verify that the AI was 98% accurate."],
 ["Our AI is 98% accurate.","An independent test measured 98% accuracy. The study excluded unsuccessful attempts."],
 ["Our AI processes invoices without human intervention.","The system processed invoices autonomously. However, the system required manual approval."],
 ["Our AI is available.","An independent test showed that AI is available. This was a demonstration only."],
 ["AI has a 5% failure rate.","Testing measured a 6% failure rate."]];
const source={id:'source',date:'2026-01-01',matched:true,metric:true,baselineMatched:true,source:'test',url:'https://example.org/study'};
function reliability(check){
 const D=g.ClaimEngine;
 const run=(claim,text,opts={},context={})=>D.analyze(claim,[{...source,text,...opts}],'2026-01-31',context);
 const expect=(label,...args)=>{
  const results=run(...args),r=results[0];
  check(r?.label===label&&r.score===null&&(label==='contradicted'||!r.mechanisms.length),
    args[0]+' / '+args[1]+' expected '+label+' got '+r?.label+' '+r?.checks.map(x=>x.rule));
  return r;
 };
 const yes=(...args)=>expect('supported',...args);
 const open=(...args)=>expect('insufficient',...args);
 const no=(...args)=>expect('contradicted',...args);
 const [a]=probes[0],[b]=probes[6],[c]=probes[15],[v]=probes[24];
 const ok='Independent researchers measured 98% accuracy.',bad='Independent researchers measured 72% accuracy.';
 const expected=['i','c','i','s','i','i','i','i','i','i','i','s','c','i','i','i','c','s','c','i','c','c','i','c','i','i','i','s','i','i','i','i','s','c','c','s','s','s','c','c','i','i','c','i','c'];
 const traces=probes.map(([claim,text],i)=>{
  const rows=run(claim,text);
  check(rows[0].label[0]===expected[i]&&rows.every(r=>r.score===null&&(r.label==='contradicted'||!r.mechanisms.length)),
   'Probe '+(i+1)+' '+claim+' got '+rows.map(r=>r.label));
  return {id:i+1,claim,text,after:rows.map(r=>({facet:r.facet,label:r.label,confidence:r.confidence,rule:r.rule,
   checks:r.checks.map(x=>x.rule),mechanisms:r.mechanisms.map(x=>x.id)}))};
 });
 for(const i of [0,1,3])check(traces[i].after[1]?.label==='supported','separate task support '+i);
 check(traces[32].after.length===1&&traces[32].after[0].facet==='ownership','no inferred integration denial');
 check(traces[35].after[1]?.label==='supported'&&traces[36].after[1]?.label==='contradicted','local predicate negation');
 for(const who of ['independent researcher','independent study','independent auditor','independent investigation','independent organization','independent verification','independent report'])open(a,'An '+who+' confirmed that AI processed invoices.');
 for(const t of ['Researchers independently verified that AI processed invoices.','A study measured 98% accuracy.','The AI processed invoices.','Staff could review invoices.','The AI processed invoices with optional oversight.','The AI processed invoices with human review for quality assurance.','The AI processed invoices. Employees reviewed them after completion.','The AI independently processes loans.','A human conducted an independent review of the AI.'])open(a,t);
 for(const step of ['human assistance','human approval','human supervision','manual verification','human intervention','required staff involvement','a human-in-the-loop workflow'])
  no(a,'The audit found the AI processed invoices with '+step+'.');
 for(const t of ['Invoices were processed by employees.','The system required manual approval.','Staff must review every invoice.','The AI processed invoices with mandatory human review.'])no(a,t);
 for(const t of ['Testing found the AI processed invoices independently.','Invoices were processed independently by the AI.','The AI operated autonomously when it processed invoices.','Auditors confirmed the AI processed invoices without staff assistance.'])yes(a,t);
 open('AI partially automates invoice processing.','Employees must approve invoices.');
 open('AI assists accountants.','Accountants reviewed invoices.');
 const jobs=['AI assists accountants.','AI replaces accountants.','AI may replace accountants.','AI does not replace accountants.'].map(x=>D.split(x)[0]);
 check(jobs[0].autonomy==='assisted'&&jobs[1].facet==='autonomy'&&!jobs[1].negated&&jobs[2].qualifiers.includes('may')&&jobs[3].negated,'labour contrasts');
 no('AI replaces accountants.','An audit found the accountants were retained.');
 yes('AI does not replace accountants.','An audit found the accountants were retained.');
 open('AI may replace accountants.','An audit found the accountants were retained.');
 for(const t of ['(OUR AI IS 98% ACCURATE!)','  “Our AI is 98 percent accurate.”','Its AI has 98% accuracy.','A publication ran the story. “Our AI is 98% accurate.”','The company said this. Its tool was 98% accurate.','Its AI is 98% accurate, according to the company.','The report relied entirely on company-provided data. '+ok,ok+' The report relied entirely on company-provided data.'])open(b,t);
 for(const who of ['According to a press release,','The company claims','The company says','The manufacturer reported','The CEO stated','The CEO explained','The firm’s website states','The company advertises','The product website states','The company announced','The product is marketed as','The company reports'])open(b,who+' its AI was 98% accurate.',{source:'report'});
 for(const t of [bad+' The company said its AI was 98% accurate.','The company said “98% accurate.” '+bad,'The CEO advertised 98% accuracy, whereas independent tests measured 72% accuracy.'])no(b,t,{source:'report'});
 yes(b,'The manufacturer reported 98% accuracy. '+ok,{source:'report'});
 yes(b,'An audit independently confirmed that the AI was 98% accurate.',{source:'official',status:'finding'});
 for(const x of ['at most','at most a','no more than','a maximum of','under','less than','within'])yes('Our AI has '+x+' 1% error rate.','The measured error rate was 0.9%.');
 for(const x of ['at least','no less than','a minimum of','more than','over'])no('Our AI has '+x+' 1% error rate.','The measured error rate was 0.9%.');
 for(const x of ['approximately','up to','as much as'])open('AI achieves '+x+' 95% accuracy.',bad);
 yes('AI processes invoices within 10 seconds.','The measured processing time was 10 seconds.');
 no('AI processes invoices in under 10 seconds.','The measured processing time was 10 seconds.');
 open('AI processes invoices in exactly 10 seconds.','The measured processing time was 8 seconds.');
 open(c,'The measured time saved was 10 seconds.');
 open('AI saves 10 seconds per invoice.','Processing took 10 seconds per invoice.');
 no('AI reduces processing time by 10 seconds.','Testing measured a reduction of 8 seconds.',{baselineMatched:true});
 no('AI reduces processing time to 10 seconds.','Processing took 12 seconds.');
 open('AI reduces processing time by 10%.','The test measured 10% faster processing.');
 no('AI processes invoices 10% faster.','Testing found that AI processed invoices 8% faster.');
 open('AI saves 10 seconds.','Tests measured 8 seconds saved.',{baselineMatched:false});
 open('AI costs $10 per task.','The system saved $10 per task.');
 no('AI saves $10 per task.','It saved $8 per task.');
 yes('AI costs at most $10 per task.','The measured cost was $8 per task.',{baselineMatched:false});
 no('AI reduces its error rate by 10%.','Testing measured an error rate reduction of 8%.');
 open('AI reduces error rate by 10%.','Tests measured an error rate reduction of 10 percentage points.');
 open('AI has a 10% error rate.','The test measured a 10% reduction in error rate.');
 no('AI uses 10 kWh per task.','Measured consumption was 12 kWh per task.');
 no('AI reduces energy consumption by 10%.','Testing found energy savings of 8%.');
 open('AI has a mean response time of 10 seconds.','The maximum response time was 12 seconds.');
 no('AI has a mean response time of 10 seconds.','The average latency was 12 seconds.');
 open('AI has 10 seconds latency.','The measured completion time was 12 seconds.');
 for(const metric of ['recall','precision','specificity','success rate','accuracy','productivity','throughput','processing capacity','revenue growth'])no('AI achieves 90% '+metric+'.','Tests measured 80% '+metric+'.');
 for(const metric of ['failure rate','error rate','false positive rate','false negative rate'])no('AI has a 1% '+metric+'.','Tests measured a 2% '+metric+'.');
 for(const unit of ['transactions','installations','employees','users']){
  open('AI has 100 '+unit+'.','An audit counted 80 '+unit+'.');
  yes('AI has 100 '+unit+'.','An audit counted 100 '+unit+'.');
  no('AI has at least 100 '+unit+'.','An audit counted 80 '+unit+'.');
 }
 const gap=no(c,'Processing time was 12 seconds.').checks[0].comparison;
 check(gap?.direction==='lower'&&gap.difference===-2&&gap.absoluteDifference===2&&gap.operator==='='&&gap.shortfall&&gap.limitations,'numerical trace');
 for(const restriction of ['The study tested version 2.','The test was on version 2.','These results apply only to enterprise customers.','The test was conducted on an earlier version.','The study involved academic documents exclusively.','The experiment was performed under laboratory conditions.','The experiment involved only a selected group of users.','The results were obtained before the feature was released.','The study excluded unsuccessful attempts.','The figures were supplied by the manufacturer.','The measurements used a different baseline.','This result was not statistically significant.','The measurement was recall.','The study measured performance per session.','These results were from 2023.']){
  open(v,bad+' '+restriction);
  open(v,restriction+' '+bad);
 }
 yes(v,'Version 3 achieved 98% accuracy. Version 2 achieved 72% accuracy.');
 no(v,'Version 2 achieved 98% accuracy. Version 3 achieved 72% accuracy.');
 open(v,'Version 2 achieved 72% accuracy. It measured 98% accuracy in a second run.');
 open(v,'A study on version 3 measured 72% accuracy. The test was on version 2.');
 yes(v,'Version 3 achieved 98% accuracy. A separate test was on version 2.');
 yes(v,'A test measured 98% accuracy. The test was on version 3.');
 open('AI on product Alpha has 98% accuracy.',bad+' The study tested product Beta.');
 open('AI has 98% accuracy in Canada.',bad+' The experiment was conducted in Japan.');
 open('Our AI is 98% accurate.','Independent tests measured 72% accuracy. The test concerned company Beta.',{},{company:'Alpha'});
 open('Our AI is 98% accurate.','The tests measured 72% accuracy. The test used benchmark B.',{},{scope:{benchmark:'A'}});
 open('Our AI is 98% accurate.','The tests measured 72% accuracy. The study evaluated generation 2.',{},{scope:{generation:'3'}});
 open('AI is 98% accurate for students.',bad+' The study was for doctors.');
 open('Our AI is available.','The AI was available. This was a prototype.');
 open('Our AI is available.','The AI was available. These results apply only to premium subscribers.');
 open('The AI is available.','The AI will be available.');
 yes('Our AI is available.','An audit confirmed the AI is available.');
 open('Our AI is available.','Researchers failed to verify that the AI is available.');
 open('Our AI is available.','Testing could not confirm that the feature was unavailable.');
 open(b,'Verification was inconclusive. '+bad);
 yes('Our AI is not available in Canada.','An audit confirmed that the AI was unavailable in Canada.');
 no('Our AI is not available in Canada.','An audit confirmed that the AI was available in Canada.');
 open('Our AI does not guarantee perfect accuracy.',ok);
 open('Our AI is not available in every country.','The AI was available in Canada.');
 open('Our AI is not yet available.','AI was released.');
 yes('Our AI does not use a third-party model.','The audit found that the system uses a proprietary model.');
 no('Our AI does not use a third-party model.','The auditors confirmed the AI uses an external model.');
 yes('Our AI uses a third-party model.','Testing confirmed that the AI used an external model.');
 open('Our AI uses a proprietary model.','The study found hosting by a third party.');
 open('Our AI uses a proprietary model.','An audit found the AI used external training data.');
 open('Our AI uses a proprietary application.','The system used a third-party AI model.');
 open('Our AI uses a proprietary model.','The company has a proprietary application running a licensed third-party model.');
 no('Our AI does not require human approval.','The test found human approval was mandatory.');
 yes('Our AI does not require human approval.','The test confirmed human approval was not required.');
 open('Our AI does not necessarily operate independently.','The AI was autonomous.');
 open('AI does not operate autonomously.','A test verified processing invoices.');
 check(D.split('AI not only detects fraud but also predicts risk.').every(r=>!r.negated),'not only is additive');
 const strong={independent:true,original:true,current:true,representative:true,sampleAdequate:true,uncertaintyResolved:true};
 const combine=(...lines)=>D.analyze(b,lines.map((t,i)=>({...source,...strong,url:'https://e'+i+'.example',origin:'paper '+i,id:String(i),...(typeof t==='string'?{text:t}:t)})),'2026-01-31')[0];
 const mixed=combine(ok+' '+bad);
 check(mixed.label==='mixed'&&mixed.confidence==='Limited'&&!mixed.mechanisms.length&&mixed.prevention.indexOf('Reconcile')===0,'one source disagrees');
 check(combine(ok,bad).label==='mixed','independent disagreement');
 check(combine(ok,'In a separate experiment, a team measured 98% accuracy.').confidence==='High','distinct declared originals');
 for(const other of ['“Our AI is 98% accurate.”','The company claims 98% accuracy.','An independent study measured 98% recall.',ok+' The study involved academic texts.',{text:ok,source:'issuer'}])
   check(combine(ok,other).confidence!=='High','no inflation '+JSON.stringify(other));
 check(combine('Citing Study Z1, a team measured 98% accuracy.','Study authors measured 98% accuracy using Study Z1.').confidence!=='High','shared citation');
 for(const change of [{source:'issuer'},{date:''},{matched:false},{metric:false},{url:'https://bad.example:99999/'},{status:'allegation'},{status:'settlement'}])open(b,bad,change);
 open('AI handles 100 requests per minute.','Testing measured 80 requests per hour.');
 open('AI is autonomous.','An independent test measured 95% accuracy without human labeling.');
 open('AI is autonomous.','An independent test checked autonomous vehicles.');
 open(a,'The AI files invoices without human help.');
 yes(a,'The AI processed invoices without requiring any human intervention.');
 yes('Our AI handles claims independently.','An independent audit confirmed AI handled claims independently.');
 no('AI is autonomous.','An audit found humans were required to approve all decisions.');
 open('AI is available.','Testing finished without stating whether AI is available.');
 open('AI is available.','It was not unavailable.');
 no('AI was developed in-house.','An audit confirmed it was licensed from a third party.');
 open(b,'Two trials were run. The first measured 72% accuracy. The second measured 98% accuracy. These results apply only to premium subscribers.');
 open('AI is available.','The tool is available if a subscription is purchased.');
 open(b,'The company stated that our AI is 98% accurate. It achieved 98% accuracy.');
 open(b,bad+' The report does not disclose the test population.');
 no('AI automatically approves loan applications.','An independent review found that loans are approved only by staff.');
 for(const [statement,record] of [['AI is not autonomous.','Tests found the system is fully autonomous.'],['AI is not available.','An audit confirmed AI was released.']])
  check(no(statement,record).mechanisms.length===0,'opposite direction does not imply overstatement');
 return traces;
}
g.reliability=reliability;
})(globalThis);
