(function(root){'use strict';
function run(D,C,P,Q,S){
 const results=[],test=(name,f)=>{try{f();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});}},ok=v=>{if(!v)throw Error('Assertion failed');};
 const all=D.entries('all',C,P,Q),csi=D.entries('csi300',C,P,Q);
 test('Combined search contains 800 distinct companies',()=>ok(all.length===800&&new Set(all.map(c=>c.id)).size===800));
 test('CSI roster has 300 distinct six-digit exchange-qualified codes',()=>ok(csi.length===300&&new Set(csi.map(c=>c.symbols[0])).size===300&&csi.every(c=>/^\d{6}\.(SS|SZ)$/.test(c.symbols[0]))));
 test('Blank query has no starting suggestions',()=>ok(D.search(all,'').length===0&&D.search(all,'   ').length===0));
 test('Chinese name matches the right issuer',()=>ok(D.search(all,'平安银行')[0].id==='CSI000001'));
 test('Leading-zero code matches the right issuer',()=>ok(D.search(all,'000001')[0].id==='CSI000001'));
 test('Exchange-qualified code matches the right issuer',()=>ok(D.search(all,'000001.sz')[0].id==='CSI000001'));
 test('English name finds ZTE',()=>ok(D.search(all,'ZTE')[0].id==='CSI000063'));
 test('Chinese names with official spacing have compact aliases',()=>ok(D.search(all,'五粮液')[0].id==='CSI000858'));
 test('Shanghai SH notation resolves to the same issuer',()=>{const c=csi.find(c=>c.symbols[0].endsWith('.SS'));ok(D.search(all,c.symbols[0].replace('.SS','.SH'))[0].id===c.id);});
 test('Existing US ticker remains searchable',()=>ok(D.search(all,'AAPL')[0].symbols.includes('AAPL')));
 test('Historical cases remain excluded from search',()=>ok(D.entries('cases',C,P,Q).length===0&&!all.some(c=>/^AW/.test(c.id))));
 test('Search does not mutate the combined roster',()=>{const ids=all.map(c=>c.id).join();D.search(all,'bank');ok(ids===all.map(c=>c.id).join());});
 test('Every CSI assessment retains the CSI index label and Chinese name',()=>csi.forEach(c=>{const a=D.assess(c,C,S);ok(a.collection==='CSI 300'&&a.nameZh===c.name_zh);}));
 test('Unknown CSI evidence never receives an automatic clean score',()=>csi.forEach(c=>{if(!c.company_review||c.company_review.overall_score===null)ok(D.assess(c,C,S).score===null);}));
 test('CSI coverage agrees with actual saved reviews',()=>ok(csi.filter(c=>c.company_review).length===Q.coverage.reviewed&&Q.coverage.reviewed+Q.coverage.review_pending===300));
 test('Research is matched by company ID',()=>csi.forEach(c=>{if(c.research)ok(c.id===c.research.id);if(c.company_review)ok(c.id===c.company_review.id);}));
 test('Chinese names survive JSON export',()=>csi.forEach(c=>ok(JSON.parse(JSON.stringify(D.assess(c,C,S))).nameZh===c.name_zh)));
 return results;
}
root.runCSI300Tests=run;
})(globalThis);
