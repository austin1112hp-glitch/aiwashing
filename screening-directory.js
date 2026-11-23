(function(root){"use strict";
function entries(collection,cases,sp500){
 if(collection==="sp500")return sp500.companies.slice().sort((a,b)=>a.company.localeCompare(b.company));
 return cases.companies.map(c=>({id:c.id,kind:"case",company:c.company,industry:c.industry,sector:c.market_category,symbols:[],historical_case_ids:[c.id],research:null,primary_claims:[],related_evidence:[]})).sort((a,b)=>a.company.localeCompare(b.company));
}
function assess(entry,cases,scoring){
 const known=(entry.historical_case_ids||[]).map(id=>cases.companies.find(c=>c.id===id)).filter(Boolean).sort((a,b)=>b.screening.extentLevel-a.screening.extentLevel);
 const historical=known.length?scoring.assess(known[0]):null;
 const research=entry.research||null;
 const hasCollected=!!(research&&(research.annual_filing||research.filing_ai_search?.status==="collected"||research.news_status==="collected"))||(entry.primary_claims||[]).length>0||(entry.related_evidence||[]).length>0;
 return {schema:"ai-screening-directory/1",id:entry.id,company:entry.company,symbols:entry.symbols,sector:entry.sector,industry:entry.industry,collection:entry.kind==="sp500"?"S&P 500":"Historical cases",
 score:historical?historical.score:null,assessment:historical?historical.evidence.label:hasCollected?"Evidence collected · not assessed":"Collection incomplete · not assessed",
 historical,linkedCases:known.map(c=>({id:c.id,company:c.company})),research,primaryClaims:entry.primary_claims||[],relatedEvidence:entry.related_evidence||[],
 explanation:historical?"This score concerns a specific historical claim. New discovery results do not change it automatically.":hasCollected?"Sources and discovery leads are available, but a claim-versus-outcome assessment has not established a score.":"No sufficient source collection is available for this company yet. Missing evidence is not a clean result.",
 limits:"A filing match, company statement or news headline does not establish AI washing. Unreviewed companies have no score, never an automatic 100."};
}
function coverage(sp500){
 const c=sp500.coverage;
 return {companies:c.companies,securities:c.securities,collected:c.collected,scored:c.historical_links,unscored:c.companies-c.historical_links,errors:c.with_errors};
}
const api={entries,assess,coverage};root.ScreeningDirectory=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
