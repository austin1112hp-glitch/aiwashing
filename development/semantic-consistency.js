/* Development-exposed pairs. Run unchanged against the archived and current engines. */
(function(g){
'use strict';
const invoice='Our AI processes invoices without human intervention.', version='Our AI detector version 3 achieves 98% accuracy.',rate='Our AI is 98% accurate.',duration='Our AI processes invoices in 10 seconds.',score='Our AI achieves 98% accuracy.';
const outside='Our independent tests measured 72% accuracy.';
const critical=[
 ['negation.A',invoice,'An independent test found that the AI cannot process invoices without human intervention.','ci'],
 ['negation.B',invoice,'Tests found that the AI did not process invoices without human intervention.','ci'],
 ['negation.C','Our AI independently processes invoices.','Researchers found that the AI did not process invoices independently.','ci'],
 ['negation.D',invoice,'A test found that the AI can process invoices without human intervention.','ss'],
 ...['We tested version 2 and measured 72% accuracy.','We tested version 2. We measured 72% accuracy.','An independent test measured 72% accuracy. Version 2 was tested.','An independent test measured 72% accuracy. The test was on version 2.'].map((t,i)=>['scope.'+'ABCD'[i],version,t,'i']),
 ...["The company's own tests measured 98% accuracy.","The company tested the product and measured 98% accuracy.","The company's own tests measured 98% accuracy. "+outside,"The company reported that its own tests measured 98% accuracy. "+outside].map((t,i)=>['origin.'+'ABCD'[i],rate,t,i<2?'i':'c','report']),
 ['range.A',duration,'The measured processing time was 8–12 seconds.','i'],
 ['range.B',duration,'The measured processing time was 8 to 12 seconds.','i'],
 ['range.C',score,'An independent test measured 90 to 98% accuracy.','i'],
 ['range.D',score,'An independent test measured 90–98% accuracy.','i'],
 ...['greater than','more than'].map((term,i)=>['operator.'+'AB'[i],'Our AI achieves '+term+' 95% accuracy.','An independent test measured 95% accuracy.','c'])
];
const observed=n=>'An independent test measured '+n+'% accuracy.';
const labels={i:'insufficient',c:'contradicted',s:'supported',m:'mixed',n:'none'};
const bounds=[
 ['>', ['greater than','more than','above','over','exceeds','in excess of','higher than','>'],'ccs'],
 ['>=',['at least','no less than','a minimum of','greater than or equal to','equal to or greater than','a lower bound of','≥','>='],'css'],
 ['<',['less than','fewer than','below','under','lower than','<'],'scc'],
 ['<=',['at most','no more than','a maximum of','less than or equal to','equal to or less than','no greater than','an upper bound of','within','≤','<='],'ssc']
];
function run(check=()=>{}){
 const D=g.ClaimEngine;
 const defaults={source:'test',url:'https://example.org/test',date:'2026-01-01',matched:true,metric:true,baselineMatched:true};
 const cutoff='2026-01-31',cases=[],boundaries=[],references=new Map();
 function probe(id,claim,text,want,source='test',options={}){
  const {reference,relation='control',group='semantic',detail}=options;
  const evidence=(Array.isArray(text)?text:[text]).map((s,i)=>({...defaults,id:'E'+i,source,...(typeof s==='string'?{text:s}:s)}));
  const rows=D.analyze(claim,evidence,cutoff);
  const outcome=rows.map(r=>({facet:r.facet,label:r.label,confidence:r.confidence,
   votes:r.checks.filter(x=>x.independent&&['support','conflict'].includes(x.stance)).map(x=>x.stance),
   trace:r.checks.map(x=>[x.rule,x.stance,x.independent]),policy:r.mechanisms.map(m=>m.id)}));
  const key=JSON.stringify(outcome.map(o=>[o.facet,o.label,o.votes,o.confidence,o.policy]));
  const actual=reference?key===references.get(reference)?'same':'changed':'control';
  references.set(id,key);
  const expected=[...want].map(k=>labels[k]);
  const reasons=[];
  if(outcome.map(x=>x.label).join()!==expected.join())reasons.push('verdict sequence');
  if(actual!==relation)reasons.push('relationship');
  if(rows.some(r=>r.score!==null||r.label!=='contradicted'&&r.mechanisms.length||
     ['insufficient','none','mixed'].includes(r.label)&&r.confidence==='High'))reasons.push('policy or confidence');
  if(rows.some((r,i)=>r.label==='insufficient'&&(outcome[i].votes.length||r.gaps.length)))
    reasons.push('unresolved vote or gap');
  if(detail&&!detail(rows))reasons.push('evidence trace');
  if(group==='critical'&&id.startsWith('negation.')&&want==='ci'&&
     (!outcome[0].policy.includes('autonomy')||outcome[1]?.votes.length))reasons.push('scope of denial');
  if(group==='critical'&&(id.startsWith('range.')||id.startsWith('scope.')||id.startsWith('origin.'))&&
     (want==='i'?outcome[0].votes.length:outcome[0].votes.join()!=='conflict'))reasons.push('vote eligibility');
  check(!reasons.length,id+' '+reasons.join(', ')+' / '+outcome.map(x=>x.label+' '+x.trace.map(y=>y[0])).join(' | '));
  cases.push({id,group,claim,text,source,reference,relation,actual,expected,outcome,reasons});
 }
 for(const [id,c,t,w,s] of critical)probe(id,c,t,w,s,{group:'critical'});
 function variants(ref,group,claim,lines,want,relation='same',source='test',detail){
  lines.forEach((t,i)=>probe(group+'.'+(i+1),claim,t,want,source,{reference:ref,relation,detail}));
 }
 const denied=verb=>'The investigators found the AI '+verb+' process invoices without human intervention.';
 variants('negation.A','negative-modal',invoice,["can't",'can not','could not','does not','is unable to','failed to','can’t'].map(denied),'ci');
 variants('negation.A','negative-manner',invoice,[
  'Tests found the AI is incapable of processing invoices without staff involvement.',
  'Invoices could not be processed without human approval by the AI.',
  'Testing showed AI did not process invoices autonomously.',
  'The AI did not independently process invoices.',
  'The AI cannot process invoices without manual supervision.',
  'The AI no longer processes invoices independently.',
  'Researchers found that the AI did not process invoices automatically.'
 ],'ci');
 variants('negation.A','can-versus-cannot',invoice,['The AI can process invoices independently.','Testing showed that invoices were processed without human intervention by AI.'],'ss','changed');
 variants('negation.D','requirements',invoice,['The system requires human assistance to process invoices.','The AI cannot process invoices without staff involvement.'],'ci','changed');
 variants('negation.D','ambiguous',invoice,['The AI does not always process invoices independently.','It was not clear whether AI processed invoices without manual assistance.','Tests could not confirm the AI processed invoices without intervention.'],'ii','changed');
 probe('separate.assisted',invoice,'AI cannot process invoices independently. Tests found that AI processed invoices with human assistance.','cs');
 probe('separate.absent',invoice,'Tests confirmed that the AI cannot process invoices at all.','ic');
 probe('separate.inverse','AI cannot process invoices independently.','Tests showed the AI processed invoices independently.','c');
 probe('separate.denied','AI cannot process invoices independently.','The system was unable to process invoices independently.','s');
 probe('separate.no-longer','Our AI is fully autonomous.','Tests found the system no longer requires human intervention.','s');
 probe('separate.no-longer-operates','Our AI is fully autonomous.','The AI no longer operates independently.','c');
 probe('separate.optional','Our AI is fully autonomous.','Staff can optionally check outputs after delivery.','i');
 probe('separate.global','Our AI is fully autonomous.','Tests confirmed it was not entirely automated.','c');
 probe('separate.supervision','AI classifies images autonomously.','Researchers found that the model cannot classify images without human supervision.','ci');
 probe('separate.resolve','AI resolves tickets independently.','The system resolved tickets with human assistance.','cs');
 const v2=[
  'Version 2 was tested. Accuracy was measured at 72%.',
  'Version 2 was evaluated. Accuracy reached 72%.',
  'Accuracy reached 72%. Version 2 was evaluated.',
  'The researchers evaluated the previous version. Their results showed 72% accuracy.',
  'The researchers measured 72% accuracy. They evaluated the previous version.',
  'WE TESTED VERSION 2; WE MEASURED 72% ACCURACY.',
  'Researchers assessed v2. They recorded 72% accuracy.',
  'The test measured version 2. It showed 72% accuracy.'
 ];
 variants('scope.A','scope-equivalent',version,v2,'i','same','test',rs=>!rs[0].checks.some(x=>x.stance==='conflict'));
 variants('scope.A','scope-match',version,['We tested version 3. We measured 72% accuracy.','Accuracy reached 72%. Version 3 was evaluated.','Researchers measured 72% accuracy on version 2. A separate study measured 96% accuracy on version 3.'],'c','changed');
 probe('scope.two',version,'Version 2 achieved 72% accuracy. Version 3 achieved 98% accuracy.','s');
 variants('scope.two','scope-preserve',version,['Version 3 achieved 98% accuracy. Version 2 achieved 72% accuracy.','We tested version 2. We measured 72% accuracy. We tested version 3. We measured 98% accuracy.'],'s');
 probe('scope.ambiguous',version,'We tested versions 2 and 3. We measured 72% accuracy.','i');
 probe('scope.product','AI on product Alpha achieves 98% accuracy.','We evaluated product Beta. We measured 72% accuracy.','i');
 probe('scope.population',score,'Researchers evaluated academic documents. They measured 72% accuracy.','i');
 probe('scope.period',score,'The trial was run in 2024. Accuracy was 72%.','i');
 probe('scope.baseline','AI reduces cost by 40%.','Testing showed a 20% cost reduction. The team used a different baseline.','i');
 const origins=["The manufacturer’s internal testing","The company's own research","The company’s internal benchmark","The developer's evaluation","The company's researchers","Internal company figures"];
 variants('origin.A','issuer',rate,[...origins.map(t=>t+' showed 98% accuracy.'),'The vendor measured 98% accuracy.','The company conducted a study. Researchers measured 98% accuracy.','The company measured 98% accuracy.','Tests conducted by the manufacturer measured 98% accuracy.','Measurements showed 98% accuracy. These were supplied by the company.',"The firm's own tests measured 72% accuracy.",'According to internal records, tests measured 98% accuracy.','Company researchers measured 98% accuracy.'],'i','same','report',
  rs=>!rs[0].checks.some(x=>x.independent&&['support','conflict'].includes(x.stance)));
 variants('origin.C','origin-isolation',rate,[
  outside+" The company's own tests measured 98% accuracy.",
  "The manufacturer measured 98% accuracy, but independent researchers measured 72% accuracy.",
  "The vendor tested the model. Its study measured 98% accuracy. Independent researchers measured 72% accuracy."
 ],'c','same','report');
 variants('origin.A','independent',rate,['Independent researchers measured 98% accuracy.','Our testing independently confirmed 98% accuracy.',"The company's tests measured 72% accuracy. Our independent tests measured 98% accuracy."],'s','changed','report');
 for(const [i,t] of ['A company-funded study found 98% accuracy.','The vendor commissioned a study. The study measured 98% accuracy.','A company-sponsored evaluation showed 98% accuracy.','A test commissioned by the seller measured 98% accuracy.'].entries())
  probe('funding.'+i,rate,t,'i','report',{detail:r=>r[0].checks.some(x=>x.rule==='funding'&&!x.independent)});
 probe('origin.mixed',rate,'Independent researchers measured 98% accuracy. A separate lab measured 72% accuracy.','m','report');
 probe('origin.real',rate,observed(98),'s');
 const strong={original:true,independent:true,current:true,sampleAdequate:true,representative:true,uncertaintyResolved:true,source:'report'};
 probe('origin.no-corroboration',rate,[{...strong,text:observed(98),origin:'independent'}, {...strong,url:'https://second.example.org',origin:'third-party',text:"The developer's tests measured 98% accuracy."}],'s','report',{detail:r=>r[0].confidence==='Moderate'&&r[0].checks.filter(x=>x.independent).length===1});
 const interval=rows=>rows[0].checks.some(x=>x.interval&&!x.comparison);
 variants('range.A','duration-range',duration,['8-12 seconds','8 seconds to 12 seconds','between 8 and 12 seconds','from 8 to 12 seconds','8—12 seconds','8.5 to 12.5 seconds'].map(x=>'Measured processing time was '+x+'.'),'i','same','test',interval);
 variants('range.D','percent-range',score,['90% to 98%','between 90% and 98%','approximately 90–98%','90 percent to 98 percent','90 - 98%'].map(x=>'Testing measured '+x+' accuracy.'),'i','same','test',interval);
 probe('currency.range','Our AI costs $10.','Measured cost was $10 to $20.','i','test',{detail:interval});
 probe('hours.range','Our AI saves 10 hours.','Measured savings were 10 to 20 hours.','i','test',{detail:interval});
 probe('pp.range','Our AI reduces the error rate by 10%.','The measured reduction was 5 to 10 percentage points.','i','test',{detail:interval});
 probe('claim.range','Our AI achieves 90 to 98% accuracy.',observed(98),'i','test',{detail:r=>r[0].interval&&!r[0].measurement});
 probe('confidence.interval',rate,'Testing measured 98% accuracy with a 95% confidence interval of 90 to 99%.','i');
 probe('uncertainty',rate,'Testing measured 98% accuracy ± 1%.','i');
 probe('summary.maximum',rate,'The maximum accuracy was 98%.','i');
 probe('summary.mean','Our AI achieves 98% accuracy on average.','Mean accuracy measured 98%.','s');
 probe('timing.contrast','Our AI saves 10 seconds.','The AI took 10 seconds.','i');
 probe('timing.absolute','Our AI takes 10 seconds.','The measured duration was 10 seconds.','s');
 probe('direction.reverse','Our AI has at least a 2% error rate.','The measured error rate was 1%.','c');
 for(const word of ['up to','approximately','around','as much as','nearly','potentially','estimated','typically','no worse than'])
  probe('unresolved.'+word,'Our AI achieves '+word+' 98% accuracy.',observed(98),'i');
 variants('origin.real','irrelevant',rate,[
  'The company announced a new office. '+observed(98),
  observed(98)+' A separate experiment measured 16% recall.',
  observed(98)+' An unrelated product had a 30% error rate.',
  'The article was published in 2025. '+observed(98),
  observed(98)+' The company was founded in 1992.',
  'AI is changing the industry. '+observed(98),
  'The firm builds databases. '+observed(98),
  '“Our AI is 98% accurate.” '+observed(98),
  '"Our AI is 98% accurate." '+observed(98)
 ],'s');
 for(const context of ['Reference 4-6','Plan 8-12','Sample size 800','Report dated 2025-01-04','Reference 12 to 18','Versions 2–3']){
  probe('metadata.'+context,rate,context+'. '+observed(98),'s','test',{detail:r=>!r[0].checks.some(x=>x.interval)});
 }
 probe('control.task','AI drafts letters.','An audit verified that AI drafts letters.','s');
 probe('control.unrelated','Our AI handles refunds.','Independent tests show AI generates reports.','i');
 probe('control.empty',rate,[],'i');
 probe('control.none','AI for a better world.',[],'n');
 // Additional probes from reviewing repeated experiments and conjunctions.
 variants('scope.two','repeated',version,[
  'Version 2 was tested. It scored 72% accuracy. Version 3 was tested. It scored 98% accuracy.',
  'We measured 72% accuracy. We tested version 2. We measured 98% accuracy. We tested version 3.',
  'The test measured 72% accuracy. We tested version 2. A separate test measured 98% accuracy on version 3.'
 ],'s');
 probe('scope.two-targets',version,'The first test measured 72% accuracy. Version 2 was evaluated. The second result was measured at 98% accuracy.','i');
 probe('scope.metadata-conflict',version,[{text:'Version 2 was evaluated. The test measured 72% accuracy.',scope:{version:'v3'}}],'i');
 probe('scope.relevant',version,'The test measured version 3. It showed 72% accuracy.','c','test',{reference:'scope-equivalent.8',relation:'changed'});
 variants('origin.C','origin-joined',rate,[
  'The company measured 98% accuracy and an independent laboratory measured 72% accuracy.',
  'The manufacturer evaluated the product. Our independent test measured 72% accuracy.',
  'The company sponsored a study that measured 98% accuracy. Independent researchers measured 72% accuracy.'
 ],'c','same','report');
 variants('origin.A','supplied',rate,[
  'Researchers measured 98% accuracy. The vendor provided the data.',
  'The study measured 98% accuracy. The company conducted the test.',
  'The company provided the data. Researchers measured 98% accuracy.',
  'The study measured 98% accuracy using the manufacturer’s data.'
 ],'i','same','report');
 probe('origin.override',rate,[{...strong,text:'The developer measured 98% accuracy.',source:'official',status:'finding',narrow:true,origin:'public'}],'i','official');
 probe('origin.reproduction',rate,"The vendor reported 98% accuracy. An independent lab reproduced the result and measured 98% accuracy.",'s','report');
 probe('negation.only',invoice,'The AI can only process invoices with human assistance.','cs');
 probe('negation.frequency',invoice,'The AI cannot always process invoices independently.','ii');
 probe('negation.required',invoice,'It does not require human approval to process invoices.','si');
 probe('negation.verify',invoice,'The team was unable to verify whether the AI processed invoices independently.','ii');
 probe('negation.exhaustive','Our AI is fully autonomous.','The AI cannot operate without human intervention.','c');
 probe('negation.reverse','Our AI is fully autonomous.','The AI can operate without human intervention.','s','test',{reference:'negation.exhaustive',relation:'changed'});
 probe('negation.automatic','Our AI automatically processes invoices.','The system did not process invoices automatically.','c');
 probe('change.saving','Our AI saves 10 seconds.','The measured duration was 10 seconds.','i','test',{reference:'timing.absolute',relation:'changed'});
 probe('change.inclusive','Our AI achieves at least 95% accuracy.',observed(95),'s','test',{reference:'operator.A',relation:'changed'});
 probe('change.unit','Our AI achieves 95% accuracy.','The test measured 95% recall.','i');
 probe('change.observed-bound',score,'The test measured above 98% accuracy.','i');
 probe('unknown.qualifier','AI achieves close to 98% accuracy.',observed(98),'i');
 probe('unknown.bound','AI achieves 98% accuracy or higher.',observed(98),'i');
 probe('unknown.sign','AI achieves >> 98% accuracy.',observed(98),'i');
 probe('range.unit',duration,'Processing time ranged from 8.2 to 11.7 seconds.','i','test',{detail:r=>{
  const x=r[0].checks[0];
  return x.interval?.unit==='second'&&x.interval.lower===8.2&&x.interval.upper===11.7&&!x.comparison;
 }});
 probe('range.confidence',score,'Testing measured 98% accuracy with a 95% confidence interval of 90–99%.','i','test',{detail:r=>r[0].checks[0].interval?.kind==='confidence'});
 probe('statistic.minimum','Our AI takes a maximum of 10 seconds.','The minimum time measured was 10 seconds.','i');
 probe('two.values',rate,'Testing measured 93% accuracy on one sample and 98% accuracy on another.','i');
 // Expected truth tables are independent of the implementation's operator parser.
 for(const [operator,phrases,pattern] of bounds){
  for(const phrase of phrases){
   const claim='Our AI achieves '+phrase+' 95% accuracy.';
   const points=[94.9,95,95.1].map((n,i)=>{
    const r=D.analyze(claim,[{...defaults,text:observed(n)}],cutoff)[0],x=r.checks[0];
    // The literal truth table above is unchanged. These expectations use the
    // independent fact that this suite measures accuracy, where higher is better.
    const satisfied=pattern[i]==='s',performance=['worse','equivalent','better'][i];
    const adverse=!satisfied&&i===0,boundaryEquality=!satisfied&&i===1;
    const m=x.comparison;
    const passes=r.label===labels[pattern[i]]&&m?.operator===operator&&m.satisfied===satisfied&&
      m.performance===performance&&m.direction==='higher'&&m.boundaryEquality===boundaryEquality&&
      m.adverse===adverse&&m.shortfall===adverse&&(!boundaryEquality||m.difference===0&&m.absoluteDifference===0)&&
      x.independent&&r.score===null&&r.mechanismEligible===adverse&&r.policyEligible===adverse&&
      (adverse?r.mechanisms.length===1&&r.mechanisms[0].id==='rate'&&r.prevention===r.mechanisms[0].proposal:
       !r.mechanisms.length&&!x.codes.length&&r.prevention!==D.policies.rate.proposal);
    check(passes,'boundary '+phrase+' '+n+' '+r.label+' '+x.rule+' '+x.comparison?.operator);
    return {n,label:r.label,operator:m?.operator,satisfied:m?.satisfied,performance:m?.performance,boundaryEquality:m?.boundaryEquality,
     adverse:m?.adverse,mechanism:r.mechanisms[0]?.id||null,policyEligible:r.policyEligible,eligible:x.independent&&['support','conflict'].includes(x.stance),confidence:r.confidence,proposal:!!r.mechanisms.length,rule:x.rule,passes};
   });
   boundaries.push({operator,phrase,claim,expected:[...pattern].map(x=>labels[x]),points});
  }
 }
 return {version:D.version,defaults,cutoff,cases,boundaryTemplate:observed('{n}'),boundaries};
}
run.critical=critical;
g.semanticChecks=run;
})(globalThis);
