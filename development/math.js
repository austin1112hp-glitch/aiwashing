/* Exploratory arithmetic on the frozen, already exposed directory. No site writes. */
(function(g){
'use strict';
const S=g.Sensitivity, D=g.ScreeningDirectory, caps=S.caps, labels=S.names;
const round=n=>n===null?null:Number(n.toFixed(5));
const median=a=>{const b=[...a].sort((x,y)=>x-y);return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const band=(x,d=0)=>x===100?4:[40,60,80].filter(b=>x>=b+d).length;
const distribution=(a,d)=>[0,1,2,3,4].map(b=>a.filter(x=>band(x,d)===b).length);
function compare(rows,fn,shift=0){
 const pairs=rows.map(a=>[a.score,fn(a)]).filter(p=>p[1]!==null);
 const before=pairs.map(x=>x[0]),after=pairs.map(x=>x[1]);
 const delta=pairs.map(([x,y])=>y-x),abs=delta.map(Math.abs);
 const n=pairs.length;
 if(!n)throw Error('No comparable scores');
 return {n,dropped:rows.length-n,meanAbs:round(mean(abs)),median:median(delta),medianAbs:median(abs),
   max:Math.max(...abs),rho:round(S.rho(before,after)),within5:round(100*abs.filter(x=>x<=5).length/n),
   bandChange:round(100*pairs.filter(([x,y])=>band(x)!==band(y,shift)).length/n),
   moved:delta.filter(x=>x).length,bands:distribution(after,shift)};
}
function aggregate(rows,cap=20,mode='quarter'){
 const {incidents,base}=D.aggregate(rows);
 if(base===null||!incidents.length)return base;
 const extra=incidents.slice(1).reduce((s,c)=>s+Math.ceil((100-c.score)/(mode==='sum'?1:4)),0);
 return Math.max(0,base-Math.min(cap,extra));
}
function weighted(row,w,scale=1){
 if(w.length!==4||w.some(x=>x<0||!Number.isFinite(x))||Math.abs(w.reduce((s,x)=>s+x,0)-100)>1e-9)throw Error('Invalid weights');
 const d=row.deductions;
 if(d?.length!==4||caps.some((cap,i)=>!Number.isInteger(d[i])||d[i]<0||d[i]>cap)||!d[0])return null;
 const raw=d.reduce((total,x,i)=>total+x*w[i]/caps[i],0)*scale;
 return 100-Math.round(raw+1e-10); // protect exact half points from floating representation
}
function scenario(a,o={}){
 if(a.score===null||a.score===100)return a.score;
 const data=[...(a.review?.claims||[]),...a.histories];
 const rows=[];
 for(const c of data){
  if(!Number.isInteger(c.score))continue;
  const historical=a.histories.includes(c);
  if(o.history===0&&historical)continue;
  const score=c.score===100?100:weighted(c,o.w||caps,historical?o.history??1:1);
  if(score===null)return null;
  rows.push({...c,score});
 }
 return aggregate(rows,o.cap,o.mode);
}
function study(check){
 const all=D.entries('all',AICompanyData,SP500Data,CSI300Data,TSXData).map(c=>D.assess(c,AICompanyData,AICompanyScreening));
 const scored=all.filter(a=>a.score!==null), concerns=scored.filter(a=>a.score<100),unscored=all.length-scored.length;
 check(all.length===1464&&scored.length===270&&concerns.length===29,'directory snapshot');
 check(all.every(a=>scenario(a)===a.score&&S.score(a)===a.score),'baseline replay including nulls');
 check(concerns.every(a=>S.factors(a).every(c=>weighted(c,caps)===c.score)),'all saved deductions reconstruct');
 check(weighted({deductions:[10,0,null,0]},caps)===null,'no zero fill');
 check(weighted({deductions:[10,0,0]},caps)===null,'missing factor');
 check(weighted({deductions:[1,0,0,0]},caps)===99&&weighted({deductions:caps},caps)===0,'range');
 const grid={baseline:{},equal:{w:[25,25,25,25]},gap:{w:[65,15,10,10]},harm:{w:[40,35,10,15]},omission:{w:[40,15,15,30]},
  worst:{cap:0},cap10:{cap:10},cap40:{cap:40},sum:{cap:100,mode:'sum'},halfHistory:{history:0.5},noHistory:{history:0},lower:{shift:-5},higher:{shift:5}};
 for(const i of [0,1,2,3])for(const d of [-5,5]){
  grid[labels[i]+(d>0?'+':'')+d]={w:caps.map((x,j)=>i===j?x+d:x*(100-caps[i]-d)/(100-caps[i]))};
 }
 const scenarios={};
 for(const [id,o] of Object.entries(grid)){
  const fn=a=>scenario(a,o);
  check(all.filter(a=>a.score===null).every(a=>fn(a)===null),id+' retains missing scores');
  scenarios[id]={...o,concerns:compare(concerns,fn,o.shift),scored:compare(scored,fn,o.shift)};
 }
 const input=concerns.map(a=>({id:a.id,score:a.score,historical:a.histories.length,incidents:a.calculation.incidents.length,
   rows:S.factors(a).map(r=>({d:r.deductions,incident:r.incident_id||null,history:a.histories.includes(r)})),
   changes:Object.fromEntries(Object.entries(grid).map(([id,o])=>[id,scenario(a,o)]).filter(([id,v])=>v!==a.score))}));
 const synthetic=[1,2,3,4,6].map(n=>{
  const rows=Array.from({length:n},(_,i)=>({score:i?60:50,incident_id:String(i)}));
  const baseline=aggregate(rows);
  check(baseline===D.aggregate(rows).score,'independent cap '+n);
  check(aggregate([...rows,...Array(500).fill({score:100})])===baseline,'no supported dilution '+n);
  check(aggregate(rows.map(r=>({...r,incident_id:null})))===50,'unkeyed grouping '+n);
  check(aggregate([...rows,...rows])===baseline,'no duplicate penalty '+n);
  return {n,worst:aggregate(rows,0),cap10:aggregate(rows,10),baseline,cap40:aggregate(rows,40),sum:aggregate(rows,100,'sum')};
 });
 check(aggregate([{score:2,incident_id:'a'},{score:3,incident_id:'b'}])===0,'company floor');
 check(aggregate([{score:null}])===null,'abstention');
 return {unscored,input,synthetic,scenarios};
}
g.study=study;
})(globalThis);
