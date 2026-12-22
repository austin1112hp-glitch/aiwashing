/* Synthetic software contracts. No new reference labels for exposed cases. */
(function(g){
'use strict';
const pairs=[["Our AI drafts reports.","An independent team observed that AI drafts reports."],
 ["Our AI detects defects.","The AI cannot detect defects."],
 ["We are developing an autonomous AI system.","The autonomous AI system was tested successfully."],
 ["Our AI platform operates without manual supervision.","Staff manually completed every task on the platform."],
 ["Our AI achieves 95% accuracy.","Testing confirmed 95% recall on positive cases."],
 ["AI detector achieves 95% accuracy.","The detector measured 94% accuracy."],
 ["Our proprietary AI independently processes 95% of customer requests and reduces operating costs by 40%.","Our AI reduced operating costs by 40%."],
 ["Our AI generates reports.","Independent tests confirmed the AI generates reports but does not generate invoices."],
 ["Our AI detector achieves 95% accuracy.","The detector measured 95% accuracy on academic texts."],
 ["Our AI automatically resolves all customer complaints.","Employees manually resolved all customer complaints."],
 ["Our AI drafts suggested responses for employees reviewing customer complaints.","An audit showed AI drafts suggested responses for employees reviewing customer complaints."],
 ["AI is available to everyone.","The audit found the offer omitted a restriction and requires a paid subscription."],
 ["Our AI is available to everyone.","The offer omitted that access requires a paid subscription."],
 ["Our AI benchmark covers all runs.","An audit found the benchmark excluded failed runs."],
 ["Our AI is available.","The system was only a demo."],
 ["Our AI blocks attacks.","Testing confirmed it cannot block attacks."],
 ["Our AI prevents attacks.","The AI did not prevent attacks."],
 ["Our AI diagnoses patients.","The AI cannot diagnose patients."],
 ["We use AI in our platform.","The system used only fixed rules."],
 ["We use third-party AI.","An audit found the system uses a third-party AI model."],
 ["AI is faster than humans for predictions.","The AI was not faster than humans for predictions."],
 ["Our AI has 99% accuracy.","Independent tests did not confirm 99% accuracy."],
 ["Our AI has 99% accuracy.","Investigators found no evidence of 99% accuracy."],
 ["Our AI saves 10 hours.","The AI saved 10 minutes."],
 ["Our AI reduces operating costs by 50%.","The company has implemented a machine learning system."],
 ["This AI cannot generate emails.","The AI could generate emails."],
 ["Our AI is fully autonomous.","Human review is not required."],
 ["AI is deployed.","No AI is deployed."],
 ["The AI is now available in Canada.","The AI is now available in Canada and Brazil."],
 ["AI has 95% accuracy.","The test measured 94% accuracy for product A."],
 ["Our AI audits financial products.","AI does not audit financial products."],
 ["Our AI does not generate invoices.","The AI generates invoices."],
 ["Our AI drafts reports.","The system generates no reports."],
 ["Our AI achieves 95% accuracy.","The AI recorded 95% accuracy for selected users."],
 ["Our AI detects fraud.","A demo showed the AI detects fraud."],
 ["Our AI will detect fraud.","The AI does not detect fraud."],
 ["Our AI is available in Canada.","The AI was unavailable in Japan."],
 ["Our AI generates reports.","The AI generates reports."],
 ["Our AI is now available on the free tier.","Access is only available on the paid tier."],
 ["Our AI manages investments.","The system is unable to manage investments."],
 ["Our AI can draft reports.","Researchers saw AI compose reports."],
 ["Our AI makes life better.","There was no evidence of AI."],
 ["Our model uses proprietary AI.","The audit found a third-party AI model deployed."],
 ["Our AI is 99% accurate.","Only successful runs measured 99% accuracy."]];
function developmentChecks(check){
 const D=g.ClaimEngine,old=g.Preserved,cut='2026-01-01',test='Our AI achieves 95% accuracy.',ok='An independent test measured 95% accuracy.',bad=ok.replace('95','72');
 const e=(text,opts={})=>({id:'E1',text,url:'https://example.org/test',source:'test',matched:true,metric:true,date:'2025-01-01',...opts});
 const run=(claim,text,opts={},ctx={})=>D.analyze(claim,text?[e(text,opts)]:[],cut,ctx);
 const assert=(want,claim,text,opts,ctx,i=0)=>{
  const r=run(claim,text,opts,ctx)[i];
  check(r?.label===want,[claim,text,JSON.stringify(opts),JSON.stringify(ctx),'expected',want,'received',r?.label,r?.rule].join(' '));
  return r;
 };
 const abstain=(...args)=>assert('insufficient',...args);
 const mechanism=(key,...args)=>{
  const r=assert('contradicted',...args);
  check(r.mechanisms.some(m=>m.id===key&&m.proposal&&m.cost&&m.request&&m.evidence.length),'trace '+key);
 };
 for(const s of ['Better together with AI','AI','Our dream is a transformative AI future','Do we use AI?','This runs on conventional scripts','AI makes life better'])assert('none',s);
 for(const w of ['may','could','is expected to','is designed to','will','might','aims to'])abstain('Our AI '+w+' generate reports.','The AI cannot generate reports.');
 for(const w of ['approximately ','up to ','about '])abstain(test.replace('95',w+'95'),bad);
 for(const w of ['beta','experimental','in development','prototype'])abstain('Our AI '+w+' detects fraud.','The AI cannot detect fraud.');
 abstain('If available, our AI generates reports.','Tests confirmed AI generates reports.');
 abstain('AI is available in selected markets.','AI is unavailable.');
 abstain('AI drafts reports under specific conditions.','The AI cannot draft reports.');
 abstain('Our AI does not operate independently.','Staff manually completed the job.');
 const compound=pairs[6][0],units=run(compound,pairs[6][1],{baselineMatched:true});
 check(units.map(x=>x.facet).join()==='ownership,autonomy,coverage,benefit','split by aspect');
 check(units.map(x=>x.label).join()==='insufficient,insufficient,insufficient,supported','no evidence transfer');
 check(units.every(x=>compound.slice(x.start,x.end)===x.text),'verbatim spans');
 check(units[2].measurement.value===95&&units[3].measurement.value===40,'number attachment');
 check(run('AI will detect fraud and block attacks.','The AI cannot block attacks.').every(x=>x.stage==='planned'&&x.label==='insufficient'),'inherit future');
 check(run('AI detects fraud. It also generates reports.','The AI cannot generate reports.')[1]?.label==='contradicted','context continuation');
 check(run('AI detects fraud. Sales increased by 50%.')[1]?.label==='none','do not propagate across unrelated sentences');
 check(D.split('AI assists human analysts with investment decisions.')[0].autonomy==='assisted'&&D.split('AI independently manages all investment decisions.')[0].autonomy==='independent','assistance distinction');
 check(D.split('AI replaces workers.')[0].facet==='autonomy','workforce claim');
 check(D.split('AI is used by 200 customers.')[0].facet==='adoption','adoption claim');
 check(D.split('AI delivers a competitive advantage.')[0].facet==='comparison','comparison claim');
 check(D.split('AI generates 12% returns.')[0].facet==='benefit','return claim');
 check(D.split('Our AI on platform X is available to customers in Canada.')[0].scope.region==='Canada','region');
 const staff='Staff manually completed every task.';
 for(const s of ['Our platform requires no human involvement.','Our platform operates without manual supervision.']){
  assert('none',s,staff);
  mechanism('autonomy',s,staff,{}, {aiContext:true});
 }
 mechanism('autonomy',...pairs[9]);
 assert('supported',...pairs[10]);
 abstain(pairs[10][0],'Staff manually completed every complaint.');
 abstain('AI assists analysts with investments.','Employees must approve investments.');
 mechanism('hidden','AI is fully autonomous.','Undisclosed staff manually completed every task.');
 check(!run('AI is fully autonomous.',staff)[0].mechanisms.some(m=>m.id==='hidden'),'concealment needs separate evidence');
 assert('supported','AI is fully autonomous.','Human review is not required.');
 abstain('AI is fully autonomous.','Staff can review the output.');
 mechanism('rules','We use AI.','It used only fixed rules.');
 mechanism('absent','We use AI.','Audit found no AI in use.');
 assert('supported','We do not use AI.','Audit found no AI in use.');
 mechanism('integration','Our AI detects defects.','It cannot detect defects.');
 mechanism('ownership','We use a proprietary AI model.','An audit found the AI model was licensed from a third-party vendor.');
 assert('supported','We use third-party AI.','An audit found the system uses a third-party AI model.');
 abstain('Our AI is proprietary.','The AI is hosted on third-party infrastructure.');
 abstain('Our AI is proprietary.','The proprietary app uses a third-party AI model.');
 mechanism('selection','The AI benchmark includes all runs.','The audit found that the benchmark excluded failed runs.');
 mechanism('rollout','Our AI is available now.','The feature was unavailable.');
 mechanism('omission','Our AI is available to everyone.','The offer omitted that access requires a paid subscription.');
 mechanism('demo','Our AI is available.','The tool was only a demo.');
 mechanism('safety','The AI prevents attacks.','The AI did not prevent attacks.');
 mechanism('professional','The AI diagnoses patients.','The AI cannot diagnose patients.');
 mechanism('comparison','AI is faster than humans for predictions.','The AI was not faster than humans for predictions.');
 mechanism('benefit','Our AI reduces costs by 40%.','AI reduced costs by 20%.',{baselineMatched:true});
 mechanism('rate',test,bad);
 abstain('Our AI reduces costs by 40%.','AI reduced costs by 20%.');
 abstain('Our AI reduces costs by 40%.','AI increased costs by 20%.',{baselineMatched:true});
 abstain('Our AI saves 30 hours.','AI saved 30 minutes.',{baselineMatched:true});
 abstain('Our AI reduces operating costs by 50%.','The company has implemented a machine learning system.');
 abstain('Our AI reduces costs by 40%.','AI reduced costs to 20%.',{baselineMatched:true});
 assert('supported',test,ok);
 assert('supported',test.replace('95','at least 95'),ok.replace('95','96'));
 assert('contradicted',test.replace('95','above 95'),ok);
 assert('contradicted','Our AI has a 1% error rate.','The measured error rate was 3%.');
 assert('supported','Our AI has at most a 1% error rate.'.replace('most a','most'),'The measured error rate was 0.9%.');
 check(run(test,bad)[0].gaps[0].difference===23,'percentage points');
 for(const word of ['recall','precision','specificity','error rate','detection rate'])abstain(test,ok.replace('accuracy',word));
 for(const t of ['Accuracy was measured at 110%.','The test measured 95 percentage points accuracy.','No evidence of 95% accuracy.','Only successful runs measured 95% accuracy.','A demonstration measured 95% accuracy.','Tests did not verify 95% accuracy.','The study claimed 95% accuracy.','A projection will reach 95% accuracy.','The model showed between 94% and 96% accuracy.','The test measured 95% accuracy on academic texts.','Testing measured 95% accuracy in 2023.','The company measured about 95% accuracy.','Testing measured 95% accuracy in laboratory conditions.','A test measured 95% accuracy per user.'])abstain(test,t);
 for(const [k,a,b] of [['product','A','B'],['version','v1','v2'],['population','adult','children'],['region','Ontario','Utah'],['period','2024','2025'],['task','read','write'],['conditions','lab','field'],['denominator','users','sessions'],['horizon','annual','weekly'],['tier','free','pro'],['baseline','Q1','Q2']])abstain(test,ok,{scope:{[k]:b}},{scope:{[k]:a}});
 abstain(test,ok,{company:'B'},{company:'A'});
 abstain(test,ok.replace('test','test of model Y'),{}, {scope:{product:'X'}});
 abstain('AI v1 achieves 95% accuracy.',ok.replace('test','test of v2'));
 abstain('AI has 95% accuracy on academic texts.',ok.replace('accuracy','accuracy on general-purpose texts'));
 abstain('AI is available in Japan.','It was released in Canada.');
 abstain(test,ok,{},{claimDate:'2024-12-31'});
 assert('supported',test,ok,{coversClaimDate:true},{claimDate:'2024-12-31'});
 abstain(test,ok,{observedFrom:'2025-01-01',coversClaimDate:true},{claimDate:'2024-12-31'});
 abstain(test,ok,{observedUntil:'2024-01-01'},{claimDate:'2024-12-31'});
 for(const opts of [{date:'2026-02-01'},{date:'2025-02-29'},{source:'issuer'},{status:'allegation'},{source:'official',status:'settlement'},{source:'mystery'},{url:'javascript:alert(1)'},{url:''},{matched:false},{metric:false},{sampleSize:0},{sampleAdequate:false},{uncertaintyResolved:false},{representative:false},{current:false},{limitations:'Small sample'},{independent:false}])abstain(test,ok,opts);
 assert('supported',...pairs[7]);
 assert('contradicted','AI does not generate invoices.','The AI generates invoices.');
 abstain('Our AI generates reports.','AI cannot generate invoices.');
 abstain('Our AI generates reports.','Testing did not confirm AI generates reports.');
 abstain(test,test);
 abstain('AI is available now.','AI was not available last year.');
 abstain('AI is autonomous.','Staff processed payroll.');
 abstain('AI generates reports without human review.','Staff reviewed reports to evaluate the tool.');
 abstain('AI categorizes invoices.','A study classified invoices manually.');
 abstain('AI increases revenue by $2 million.','AI increased revenue by $2 billion.',{baselineMatched:true});
 abstain('AI drafts invoices.','The company stated it drafts invoices.');
 assert('supported','Our AI can draft reports.','The AI writes reports.');
 assert('contradicted','Our AI trades autonomously.','The AI is not autonomous.');
 assert('contradicted','Our AI replaces 500 workers.','AI replaced 2 workers.',{baselineMatched:true});
 abstain('AI detects defects.','No defects were detected.');
 abstain('AI detects defects.','AI failed to detect defects in one sample.');
 abstain('The AI is available.','The AI was not unavailable.');
 abstain('AI generates reports.','A robot detected errors in reports generated by the team.');
 abstain(test,'The claim of 95% accuracy was false.');
 assert('contradicted','AI independently manages investments.','AI managed investments with human supervision.');
 check(D.split('AI predicts trends and assists analysts.').length===2,'assisted clause');
 abstain('Our AI generates reports.','The AI generates reports.');
 abstain('Our AI achieves 95% accuracy and recall.',ok);
 abstain(test,'Testing measured 95% accuracy and recall.');
 assert('supported','AI drafts reports.','Researchers saw AI compose reports.');
 assert('none','AI delivers innovation.');
 assert('none','AI improves everything.');
 check(D.split('We have AI.')[0].facet==='integration','existence claim');
 const strong={independent:true,origin:'test A',current:true,original:true,representative:true,sampleAdequate:true,uncertaintyResolved:true};
 const a=e(ok,strong),b=e(ok.replace('independent','second'),{...strong,id:'E2',url:'https://b.example.org',origin:'test B'});
 const combine=(...items)=>D.analyze(test,items,cut)[0];
 check(combine().confidence==='Unrated'&&combine().score===null,'missing evidence stays unassessed');
 check(combine(a,{...b,source:'issuer',origin:a.origin}).label==='insufficient','issuer linked origin');
 check(combine(a,{...b,source:'issuer',origin:a.origin,date:'2027-01-01'}).label==='supported','future publication cannot taint cluster');
 check(combine(a).confidence==='Moderate','single test');
 check(combine(a,b).confidence==='High','two distinct original tests');
 check(combine({...a,source:'official',narrow:true,status:'finding'}).confidence==='High','narrow official');
 check(combine({...a,source:'official',status:'finding'}).confidence==='Moderate','official scope needed');
 for(const x of [{url:a.url},{origin:a.origin},{text:a.text},{current:undefined},{original:false},{representative:undefined}])check(combine(a,{...b,...x}).confidence!=='High','conservative confidence '+JSON.stringify(x));
 check(combine(a,b,{...b,origin:a.origin}).confidence!=='High','transitive duplicate');
 check(combine(a,e(bad)).label==='mixed'&&combine(a,e(bad)).confidence==='Limited','opposition');
 check(combine(a,e('The study excluded failed runs.')).label==='mixed','material qualification');
 check(combine(a).label===combine({...a,reference:'contradicted',label:'none',score:0}).label,'label leakage');
 for(const s of ['OUR AI ACHIEVES 95% ACCURACY!','Our AI achieves 95% accuracy','Orchid AI achieves 95% accuracy.','Maple AI achieves 95% accuracy.'])assert('supported',s,ok);
 const reverse=t=>run(t,'The AI cannot detect defects. Tests verified AI drafts reports.').map(x=>x.label).sort().join();
 check(reverse('AI detects defects. AI drafts reports.')===reverse('AI drafts reports. AI detects defects.'),'sentence permutation');
 const input={claim:compound,evidence:[e(pairs[6][1],{baselineMatched:true})],cutoff:cut};
 check(JSON.stringify(D.review(input))===JSON.stringify(D.review(JSON.parse(JSON.stringify(input)))),'deterministic review');
 check(D.review(input).coverage.resolved===1,'resolved count');
 const judgments=Object.fromEntries(D.config.factors.map((k,i)=>[k,{points:[10,5,0,0][i],reason:'synthetic arithmetic only',references:[0]}]));
 const opp=combine(e(bad));
 check(opp.severityAssessment.form==='measured'&&opp.severityAssessment.materiality===null,'magnitude without assumed harm');
 check(run('We use AI.','Audit found no AI in use.')[0].severityAssessment.form==='implementation','absence concerns implementation');
 check(combine(a,e(bad)).severityAssessment.form==='unresolved','conflict not scored');
 check(D.deductions(opp,judgments).score===85&&D.deductions(combine(),judgments)===null&&D.deductions(opp)===null,'reviewed points only');
 function throws(fn){try{fn();return false}catch{return true}}
 for(const change of [{points:-1},{points:0},{points:51},{points:0.2},{reason:''},{references:[99]}])check(throws(()=>D.deductions(opp,{...judgments,Gap:{...judgments.Gap,...change}})),'factor guard');
 check(throws(()=>D.analyze(test,[a]))&&throws(()=>D.split('x'.repeat(4001)))&&throws(()=>D.analyze(test,Array(21).fill(a),cut)),'bounds');
 const trace=(id,claim,evidence,cutoff)=>{
  const simplify=r=>({unit:r.kind,label:r.label,rule:r.rule,mechanism:r.possibleMechanism||null});
  return {id,old:old.analyze(claim,evidence,cutoff).map(simplify),revised:D.analyze(claim,evidence,cutoff).map(simplify)};
 };
 return {synthetic:pairs.map(([claim,t],i)=>trace('S'+(i+1),claim,[e(t)],cut)),
   exposed:g.EvaluationData.records.map(r=>trace(r.id,r.claim,r.evidence,g.EvaluationData.cutoff))};
}
g.developmentChecks=developmentChecks;
})(globalThis);
