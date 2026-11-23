(function(root){"use strict";
function run(D,C,P,S){
const out=[],test=(name,f)=>{try{f();out.push({name,pass:true});}catch(err){out.push({name,pass:false,error:err.message});}},ok=(v)=>{if(!v)throw Error("Assertion failed");},find=s=>P.companies.find(c=>c.symbols.includes(s));
test("500 distinct S&P companies",()=>ok(P.companies.length===500&&new Set(P.companies.map(c=>c.id)).size===500));
test("503 share listings consolidated",()=>ok(P.companies.reduce((n,c)=>n+c.symbols.length,0)===503));
test("Alphabet share classes share one record",()=>ok(find("GOOG").id===find("GOOGL").id));
test("Current additions included and removals excluded",()=>ok(find("OKTA")&&find("TWLO")&&!find("KVUE")&&!find("WBD")));
test("Historical case collection still has 100 records",()=>ok(D.entries("cases",C,P).length===100));
test("S&P selector has 500 entries",()=>ok(D.entries("sp500",C,P).length===500));
test("Six historical links produce scores, not 500 fabricated scores",()=>ok(P.companies.filter(c=>D.assess(c,C,S).score!==null).length===6));
test("Unreviewed NVIDIA claim has no score",()=>ok(D.assess(find("NVDA"),C,S).score===null));
test("Source existence never defaults to 100",()=>ok(P.companies.filter(c=>!c.historical_case_ids.length).every(c=>D.assess(c,C,S).score===null)));
test("Apple's historical score is preserved",()=>ok(D.assess(find("AAPL"),C,S).score===S.assess(C.companies.find(c=>c.id==="AW026")).score));
test("New leads cannot change a historical score",()=>{const c=JSON.parse(JSON.stringify(find("AAPL")));const before=D.assess(c,C,S).score;c.research.news=[{title:"AI fraud guaranteed artificial intelligence"}];ok(D.assess(c,C,S).score===before);});
test("Related subsidiary evidence does not create a GM score",()=>ok(find("GM").related_evidence.length>0&&D.assess(find("GM"),C,S).score===null));
test("Eight companies have primary claim reviews",()=>ok(P.companies.filter(c=>c.primary_claims.length).length===8));
test("Primary claims retain limitations and unset scores",()=>ok(P.companies.flatMap(c=>c.primary_claims).every(c=>c.limits&&c.score===null)));
test("No collection record lost",()=>ok(P.companies.every(c=>c.research)));
test("Failures stay explicit",()=>ok(P.companies.filter(c=>c.research.errors.length).length===P.coverage.with_errors));
test("No source collection gives incomplete, not clean",()=>{const c={id:"test",kind:"sp500",company:"Unreviewed",symbols:[],historical_case_ids:[],primary_claims:[],related_evidence:[],research:null};const a=D.assess(c,C,S);ok(a.score===null&&a.assessment.includes("incomplete"));});
test("Filtering leaves source ordering unchanged",()=>{const before=P.companies.map(c=>c.id).join(",");D.entries("sp500",C,P);ok(before===P.companies.map(c=>c.id).join(","));});
test("Coverage distinguishes collected from scored",()=>{const c=D.coverage(P);ok(c.collected===500&&c.scored===6&&c.unscored===494);});
return out;
}
root.runDirectoryTests=run;if(typeof module!=="undefined"&&module.exports)module.exports=run;
})(typeof globalThis!=="undefined"?globalThis:this);
