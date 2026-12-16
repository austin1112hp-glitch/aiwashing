(function(root){'use strict';
function run(D){
 const out=[],test=(name,fn)=>{try{if(!fn())throw Error('Assertion failed');out.push({name,pass:true});}catch(e){out.push({name,pass:false,error:e.message});}};
 const source={id:'S1',title:'Test evidence',url:'https://example.org/evidence'};
 const claim=(score,conditional=false)=>({claim:'A scoped AI claim',score,conditional,reasoning:'Compared claim with evidence',evidence:'Observed implementation',source_ids:['S1'],evidence_source_ids:['S1']});
 const entry=(id,eligibility,claims=[])=>({id,company:id,symbols:[id],historical_case_ids:[],eligibility,company_review:{sources:[source],claims}});
 const eligible={status:'eligible',reason:'Specific public AI claim',source_ids:['S1']};
 const na={status:'not_applicable',reason:'No meaningful claim in a documented scoped search',source_ids:['S1']};
 const rows=[entry('A',eligible,[claim(100)]),entry('B',eligible),entry('C',na),entry('D',null)];
 test('Four statuses remain distinct',()=>rows.map(D.classification).join(',')==='assessed,insufficient_evidence,not_applicable,pending_review');
 test('N/A needs cited evidence',()=>D.classification(entry('E',{status:'not_applicable',reason:'No sources'}))==='pending_review');
 test('A supported score overrides an obsolete N/A flag',()=>D.classification(entry('F',na,[claim(40)]))==='assessed');
 test('Unknown claims never become 100',()=>D.classification(entry('G',eligible,[claim(null)]))==='insufficient_evidence');
 test('Coverage uses the eligible denominator',()=>{const c=D.coverage({companies:rows,coverage:{companies:4}});return c.scored===1&&c.eligible===2&&c.eligibleCoverage===50&&c.overallCoverage===25&&c.eligibilityCoverage===75&&c.pending===1&&c.notApplicable===1;});
 test('Zero eligible denominator is not 100 percent',()=>D.coverage({companies:[rows[2]],coverage:{companies:1}}).eligibleCoverage===null);
 test('Legacy screens do not certify the new protocol',()=>D.coverage({companies:rows,coverage:{companies:4,reviewed:4}}).protocolComplete===0);
 test('Status filtering retains only requested records',()=>D.filter(rows,'not_applicable').map(c=>c.id).join() ==='C');
 test('Name sorting is deterministic',()=>D.filter(rows.slice().reverse(),'all','name').map(c=>c.id).join()==='A,B,C,D');
 test('A weaker conditional claim does not make the aggregate conditional',()=>D.filter([entry('H',eligible,[claim(80),claim(100,true)])],'conditional').length===0);
 test('Lowest conditional claim is selectable',()=>D.filter([entry('I',eligible,[claim(60,true),claim(100)])],'conditional').length===1);
 test('Blank search never creates starting suggestions',()=>D.search(rows,'').length===0);
 return out;
}
root.runEligibilityTests=run;
})(globalThis);
