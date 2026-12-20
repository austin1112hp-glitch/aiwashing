function runDirectoryV2Tests(D,C,P,Q,T,S){
 const out=[],test=(name,run)=>{try{if(!run())throw Error('Assertion failed');out.push({name,pass:true});}catch(err){out.push({name,pass:false,error:err.message});}};
 const companies=D.entries('all',C,P,Q,T),get=c=>D.assess(c,C,S),rows=companies.map(get),find=id=>rows.find(a=>a.id===id);
 const one={score:72,incident_id:'x'},two={score:97,incident_id:'y',conditional:true};
 test('Integer points include every intermediate score',()=>Array.from({length:101},(_,n)=>n).every(n=>D.calculate([Math.min(50,n),Math.min(20,Math.max(0,n-50)),Math.min(15,Math.max(0,n-70)),Math.max(0,n-85)])===100-n));
 test('No gap, invalid bounds and fractional points rejected',()=>[[0,1,0,0],[51,0,0,0],[2,0,16,0],[1.2,0,0,0],[1,-1,1,0],[4,0,0]].every(x=>D.calculate(x)===null));
 test('Duplicate reports and overlapping categories collapse',()=>D.aggregate([one,{...one,score:82,types:['returns','performance']},one]).score===72);
 test('Missing identity defaults to one group',()=>D.aggregate([{score:93},{score:86}]).score===86);
 test('Independent incident rounds up and preserves conditional status',()=>{const x=D.aggregate([two,one,{score:100}]);return x.conditional&&x.score===71&&x.extra===1;});
 test('Order independent and tied unconditional record wins',()=>{const x=[one,{...one,conditional:true},{...two,conditional:false}];return !D.aggregate(x).conditional&&JSON.stringify(D.aggregate(x))===JSON.stringify(D.aggregate(x.reverse()));});
 test('Cumulative deduction limited to 20',()=>D.aggregate(Array.from({length:25},(_,id)=>({score:72,incident_id:String(id)}))).score===52);
 test('Cumulative deduction never passes zero',()=>D.aggregate([{score:1,incident_id:'a'},{score:10,incident_id:'b'}]).score===0);
 test('Invalid or unknown scores cannot become numerical',()=>D.aggregate([{score:null},{score:101},{score:-1},{score:0.1}]).score===null);
 test('V2 source IDs, justification, factor arithmetic and independence required',()=>{const r=find('SP0001065088').review,c=r.claims.find(c=>c.original_score);return D.validClaim(c,r)&&!D.validClaim({...c,score:98},r)&&!D.validClaim({...c,factor_basis:''},r)&&!D.validClaim({...c,source_ids:['missing']},r)&&!D.validClaim({...c,incident_id:'test'},r);});
 test('Three reassessments retain original scores',()=>[['SP0001065088',97,80],['SP0000046080',84,80],['SP0001069183',50,40]].every(([id,n,old])=>find(id).score===n&&find(id).originalScore===old&&companies.find(c=>c.id===id).company_review.overall_score===old));
 test('All supported concerns have a mechanism, time and specific control',()=>{const concerns=rows.filter(a=>a.score!==null&&a.score<100);return concerns.length>0&&concerns.every(a=>a.types.length&&a.scope.length&&a.recommendation)&&new Set(concerns.map(a=>a.recommendation)).size===concerns.length;});
 test('Unscored and clean records have no concern categories',()=>rows.every(a=>a.score!==100&&a.score!==null||!a.types.length&&!a.recommendation));
 test('No change to linked historical claims or separate Watson charge',()=>find('SP0000051143').calculation.incidents.length===1&&rows.filter(a=>a.historical).every(a=>a.score<=a.historical.score));
 test('Every company calculation reconciles',()=>rows.every(a=>a.score===null||100-a.calculation.incidents.reduce((n,i)=>n+i.deduction,0)===a.score));
 test('Multi-filter match and independent category membership',()=>{const a=find('SP0000046080'),f={market:'sp500',country:a.country,sector:a.sector,industry:a.industry,period:'historical',confidence:'moderate',min:'84',max:'84'};return ['disclosure','provenance'].every(type=>D.filter(companies,'assessed','name',{...f,type}).filter(c=>c.id===a.id).length===1);});
 test('Score sort keeps unscored at end in both directions',()=>['low','high'].every(sort=>{const result=D.filter(companies,'all',sort).map(get);return result.at(-1).score===null&&result[0].score!==null&&result.every((x,i)=>!i||x.score===null||result[i-1].score!==null&&(sort==='high'?x.score<=result[i-1].score:x.score>=result[i-1].score));}));
 test('Confidence and date sort respect metadata',()=>{const recent=D.filter(companies,'all','date').map(get),conf=D.filter(companies,'all','confidence').map(get);return recent.every((x,i)=>!i||x.reviewedOn<=recent[i-1].reviewedOn)&&conf.at(-1).confidence==='unrated';});
 test('Blank query and region-only headquarters do not infer matches',()=>!D.search(companies,'').length&&D.country({company:'Canada',headquarters:'Asia'})==='Unknown');
 test('CSI issuer remains searchable using Chinese and six digits',()=>D.search(companies,'平安银行')[0]?.id==='CSI000001'&&D.search(companies,'000001')[0]?.id==='CSI000001');
 return out;
}
