(function(root){"use strict";
function entries(collection,cases,sp500,csi300,tsx){
 if(collection==="all")return [...sp500.companies,...(csi300?.companies||[]),...(tsx?.companies||[])].sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="tsx")return (tsx?.companies||[]).slice().sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="csi300")return (csi300?.companies||[]).slice().sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="sp500")return sp500.companies.slice().sort((a,b)=>a.company.localeCompare(b.company));
 return [];
}
function assess(entry,cases,scoring){
 const known=(entry.historical_case_ids||[]).map(id=>cases.companies.find(c=>c.id===id)).filter(Boolean).sort((a,b)=>b.screening.extentLevel-a.screening.extentLevel);
 const historical=known.length?scoring.assess(known[0]):null;
 const review=entry.company_review||null;
 const assessed=(review?.claims||[]).filter(c=>validClaim(c,review));
 const candidates=assessed.map(c=>({score:c.score,conditional:!!c.conditional}));
 if(historical)candidates.push({score:historical.score,conditional:historical.conditionalScore});
 const score=candidates.length?Math.min(...candidates.map(c=>c.score)):null;
 const conditional=score!==null&&candidates.some(c=>c.score===score&&c.conditional);
 const state=classification(entry),eligibility=entry.eligibility||review?.eligibility||null;
 const research=entry.research||null;
 const hasCollected=!!(research&&(research.annual_filing||research.filing_ai_search?.status==="collected"||research.news_status==="collected"))||(entry.primary_claims||[]).length>0||(entry.related_evidence||[]).length>0;
 return {schema:"ai-screening-directory/1",id:entry.id,company:entry.company,symbols:entry.symbols,sector:entry.sector,industry:entry.industry,collection:entry.kind==="sp500"?"S&P 500":entry.kind==="csi300"?"CSI 300":entry.kind==="tsx"?"TSX":"Historical cases",nameZh:entry.name_zh||null,
 score,conditional,review,assessedClaims:assessed.length,screeningStatus:state,eligibility,protocolStatus:entry.eligibility?.protocol_status||review?.research_protocol?.status||'not_started',assessment:score!==null?(conditional?'Conditional assessment of reviewed claims':'Assessment of reviewed claims'):state==='not_applicable'?'Not applicable · no meaningful AI claim found in reviewed scope':state==='insufficient_evidence'?'Insufficient evidence · identifiable AI claims':state==='pending_review'?'Pending eligibility review':'Evidence collected · not assessed',
 historical,linkedCases:known.map(c=>({id:c.id,company:c.company})),research,primaryClaims:entry.primary_claims||[],relatedEvidence:entry.related_evidence||[],
 explanation:review?(review.overall_reasoning+(historical?" The aggregate also retains the linked historical concern; newer supported claims do not erase it.":"")):historical?"This score concerns a specific historical claim. New discovery results do not change it automatically.":hasCollected?"Sources and discovery leads are available, but a claim-versus-outcome assessment has not established a score.":"No sufficient source collection is available for this company yet. Missing evidence is not a clean result.",
 limits:"A filing match, company statement or news headline does not establish AI washing. Unreviewed companies have no score, never an automatic 100."};
}
function coverage(sp500){
 const c=sp500.coverage||{companies:sp500.companies.length,securities:sp500.companies.reduce((n,x)=>n+(x.symbols?.length||0),0),reviewed:sp500.companies.filter(x=>x.company_review).length};
 const scored=sp500.companies.filter(x=>x.historical_case_ids?.length||(x.company_review?.claims||[]).some(c=>validClaim(c,x.company_review))).length;
 const states=sp500.companies.map(classification),insufficient=states.filter(s=>s==='insufficient_evidence').length,notApplicable=states.filter(s=>s==='not_applicable').length,pending=states.filter(s=>s==='pending_review').length,eligible=scored+insufficient,determined=eligible+notApplicable;
 const complete=sp500.companies.filter(x=>x.eligibility?.protocol_status==='complete').length,pct=(n,d)=>d?100*n/d:null;
 return {companies:c.companies,securities:c.securities,collected:c.collected,scored,unscored:c.companies-scored,reviewed:c.reviewed||0,excluded:c.excluded||0,errors:c.with_errors,eligible,insufficient,notApplicable,pending,eligibilityDetermined:determined,protocolComplete:complete,overallCoverage:pct(scored,c.companies),eligibleCoverage:pct(scored,eligible),eligibilityCoverage:pct(determined,c.companies),researchCompletionCoverage:pct(complete,c.companies)};
}
function classification(entry){
 const r=entry.company_review,e=entry.eligibility||r?.eligibility;
 if(entry.historical_case_ids?.length||(r?.claims||[]).some(c=>validClaim(c,r)))return 'assessed';
 const sourceIds=new Set((r?.sources||[]).filter(s=>/^https?:\/\//.test(s.url)&&s.title).map(s=>s.id));
 const cited=e?.source_refs?.some(s=>/^https?:\/\//.test(s.url)&&s.title)||e?.source_ids?.some(id=>sourceIds.has(id));
 if(e?.status==='not_applicable'&&e.reason&&cited)return 'not_applicable';
 if(e?.status==='eligible'&&e.reason&&cited)return 'insufficient_evidence';
 if(!e&&r?.ai_relevance==='identified'&&r?.claims?.length)return 'insufficient_evidence';
 return 'pending_review';
}
function filter(companies,status='all',sort='relevance'){
 const conditional=c=>{if(root.AICompanyData&&root.AICompanyScreening)return assess(c,root.AICompanyData,root.AICompanyScreening).conditional;const a=(c.company_review?.claims||[]).filter(x=>validClaim(x,c.company_review)),min=a.length?Math.min(...a.map(x=>x.score)):null;return a.some(x=>x.score===min&&x.conditional);};
 const rows=companies.filter(c=>status==='all'||(status==='conditional'?conditional(c):classification(c)===status));
 return sort==='name'?rows.slice().sort((a,b)=>a.company.localeCompare(b.company)):rows;
}
function validClaim(c,r){
 const ids=new Set((r?.sources||[]).filter(s=>/^https?:\/\//.test(s.url)&&s.title).map(s=>s.id));
 return [0,20,40,60,80,100].includes(c.score)&&!!c.reasoning&&!!c.evidence&&!!c.source_ids?.length&&!!c.evidence_source_ids?.length&&[...c.source_ids,...c.evidence_source_ids].every(id=>ids.has(id));
}
function search(companies,query){
 const normalize=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const q=normalize(query);if(!q)return [];
 const words=q.split(/\s+/);
 const rank=c=>c.symbols.some(s=>normalize(s)===q)||c.aliases?.some(a=>normalize(a)===q)?0:normalize(c.company)===q||normalize(c.name_zh)===q?1:normalize(c.company).startsWith(q)||normalize(c.name_zh).startsWith(q)?2:3;
 return companies.filter(c=>words.every(w=>normalize([c.company,c.name_zh,...(c.aliases||[]),...c.symbols].filter(Boolean).join(' ')).includes(w))).sort((a,b)=>rank(a)-rank(b)||a.company.localeCompare(b.company));
}
const api={entries,assess,coverage,search,classification,filter};root.ScreeningDirectory=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
