(function(g){
'use strict';
const E=g.ClaimEngine||require('./claim-engine.js'),classes=Object.keys(E.labels);
function metrics(ref,pred){
 const cm=classes.map(()=>classes.map(()=>0)),n=ref.length;
 if(!n||pred.length!==n)throw Error('Expected one prediction per record.');
 ref.forEach((r,i)=>{if(!classes.includes(r)||!classes.includes(pred[i]))throw Error('Unknown class.');cm[classes.indexOf(r)][classes.indexOf(pred[i])]++;});
 const div=(a,b)=>b?a/b:null;
 const perClass=classes.map((label,i)=>{
 const tp=cm[i][i],actual=cm[i].reduce((x,y)=>x+y),called=cm.reduce((s,r)=>s+r[i],0);
 return {label,actual,precision:div(tp,called),recall:div(tp,actual),f1:div(2*tp,actual+called),falsePositiveRate:div(called-tp,n-actual)};
 });
 const hits=cm.reduce((s,r,i)=>s+r[i],0),a=hits/n,z=1.96,t=1+z*z/n,m=(a+z*z/(2*n))/t,w=z*Math.sqrt(a*(1-a)/n+z*z/(4*n*n))/t;
 const answered=pred.filter(x=>x!=='insufficient').length;
 const expected=classes.reduce((s,c)=>s+ref.filter(x=>x===c).length*pred.filter(x=>x===c).length,0)/(n*n);
 return {classes,n,cm,accuracy:a,illustrativeWilson95:[Math.max(0,m-w),Math.min(1,m+w)],coverage:answered/n,abstention:1-answered/n,decisive:pred.filter(x=>['supported','contradicted'].includes(x)).length/n,macroF1:perClass.reduce((s,x)=>s+(x.f1||0),0)/classes.length,perClass,kappa:div(a-expected,1-expected)};
}
function run(data,cut=data.cutoff){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(cut)||cut>data.cutoff)throw Error('Invalid cutoff for this snapshot.');
 const rows=data.records.filter(r=>r.documentedBy<=cut);
 const seen=new Set();
 for(const r of rows){
 for(const key of [r.company.toLowerCase(),r.incident,r.claim.toLowerCase().replace(/\W/g,'')]){if(seen.has(key))throw Error('Repeated evaluation group or duplicate claim');seen.add(key);}
 if(!r.company.trim()||!r.incident||!r.original||!r.url||!r.documentedBy||!r.reason||!r.limitations||!classes.includes(r.reference)||new Set(r.evidence.map(x=>x.id)).size!==r.evidence.length)throw Error('Incomplete evaluation packet.');
 if(r.partition!=='pilot'||r.evidence.some(e=>!e.date||!e.url))throw Error('Check partition and evidence dates');
 }
 const modes=['keyword','grounded','quality'];
 return modes.map(mode=>{
 const predictions=rows.map(r=>({id:r.id,...E.one({text:r.claim},r.evidence.filter(e=>e.date<=cut),cut,mode)}));
 return {mode,version:E.version,dataset:data.version,cut,predictions,metrics:metrics(rows.map(r=>r.reference),predictions.map(r=>r.label))};
 });
}
g.Evaluation={metrics,run};
if(typeof module!=='undefined'){module.exports=g.Evaluation;if(require.main===module){require('./evaluation-data.js');console.log(JSON.stringify(run(g.EvaluationData,process.argv[2]),null,2));}}
})(globalThis);
