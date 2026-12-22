// Development pairs shared with the public-form checks. Test each operator at both rates.
(function(g){
'use strict';
const variants=[
 ['researchers','its researchers ran their own tests','issuerTest'],
 ['lab','its lab conducted its own tests','issuerTest'],
 ['internal','its internal team carried out its own evaluation','issuerTest'],
 ['own','its own lab ran its own tests','issuerTest'],
 ['external','the independent laboratory conducted its own tests','originalWording'],
 ['plural','their in-house auditors performed their own assessment','issuerTest','North Ridge'],
 ['ambiguous','its researchers ran their own tests','unclearOperator','Acme','The laboratory found that ']
];
const fixtures=variants.flatMap(([name,operator,role,company='Acme',prefix=''])=>[72,98].map(rate=>{
 const text=prefix+company+' achieved '+rate+'% accuracy when '+operator+'.';
 const input={claim:'Our AI detector achieves 98% accuracy.',context:{company},cutoff:'2026-01-31',
  evidence:[{id:'E1',date:'2026-01-01',url:'https://example.org/test',matched:true,metric:true,source:'report',text}]};
 return {id:'ownership.'+name+'.'+rate,input,role,want:role==='originalWording'?(rate===72?'c':'s'):'i'};
}));
function ownershipChecks(check=()=>{}){
 const cases=fixtures.map(({id,input,role,want})=>{
  const {results}=g.ClaimEngine.review(input),r=results[0],x=r.checks[0];
  const expected={i:'insufficient',c:'contradicted',s:'supported'}[want],proposal=want==='c';
  const stance={i:'excluded',c:'conflict',s:'support'}[want];
  const passed=results.length===1&&r.label===expected&&r.score===null&&r.checks.length===1&&
   x.originRole===role&&x.independent===(want!=='i')&&x.stance===stance&&
   x.rule===(want==='i'?role:'numeric.exact')&&!!x.reason&&
   input.evidence[0].text.slice(x.start,x.end)===x.passage&&
   r.policyEligible===proposal&&r.mechanismEligible===proposal&&
   r.mechanisms.map(m=>m.id).join()===(proposal?'rate':'')&&x.codes.join()===(proposal?'rate':'');
  check(passed,id+' '+r.label+' '+x.rule+' '+x.originRole);
  const actual={label:r.label,policy:r.policyEligible,origin:x.originRole,independent:x.independent,
   rule:x.rule,stance:x.stance,reason:x.reason,codes:x.codes};
  return {id,input,expected,role,actual,passed};
 });
 return {version:g.ClaimEngine.version,cases};
}
ownershipChecks.browser=fixtures;
g.ownershipChecks=ownershipChecks;
})(globalThis);
