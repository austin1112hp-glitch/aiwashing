(function(g){
'use strict';
const caps=[50,20,15,15],names=['Gap','Stakes','Reach','Omission'];
function factors(a){
 return [...(a.review?.claims||[]),...a.histories].filter(c=>Number.isInteger(c.score)&&c.score<100&&c.deductions);
}
function indicators(c){
 if(!c?.deductions||c.score===100)return null;
 const [gap,stakes,reach,omitted]=c.deductions;
 return {integrity:100-Math.round(100*(gap+reach+omitted)/80),impact:stakes};
}
function score(a,w=caps,rule='baseline'){
 if(a.score===null||a.score===100)return a.score;
 if(w.length!==4||w.some(x=>!Number.isFinite(x)||x<0)||w.reduce((a,b)=>a+b)!==100)throw Error('Weights must total 100.');
 const rows=factors(a).map(c=>({...c,score:100-Math.round(c.deductions.reduce((s,x,i)=>s+x*w[i]/caps[i],0))}));
 if(!rows.length)throw Error('Missing factors '+a.id);
 const x=g.ScreeningDirectory.aggregate(rows);
 if(rule==='worst')return x.base;
 if(rule==='sum')return Math.max(0,100-x.incidents.reduce((s,i)=>s+100-i.score,0));
 return x.score;
}
function ranks(a){return a.map(x=>1+a.filter(y=>y>x).length+(a.filter(y=>y===x).length-1)/2);}
function rho(a,b){
 const x=ranks(a),y=ranks(b),m=(x.length+1)/2;
 const cov=(u,v)=>u.reduce((s,k,i)=>s+(k-m)*(v[i]-m),0);
 const d=Math.sqrt(cov(x,x)*cov(y,y));return d?cov(x,y)/d:null;
}
function perturb(rows){
 return caps.map((n,i)=>{
 const w=caps.map((v,j)=>i===j?n+5:Math.round(v*(95-n)/(100-n)));
 w[i===0?1:0]+=100-w.reduce((a,b)=>a+b);
 const changes=rows.map(a=>Math.abs(score(a,w)-a.score));
 return {factor:names[i],w,mean:changes.length?changes.reduce((a,b)=>a+b)/rows.length:0};
 });
}
g.Sensitivity={caps,names,score,rho,perturb,indicators,factors};
})(globalThis);
