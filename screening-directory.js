(function(root){"use strict";
// Analytical crosswalk. Keep the original provider terms for audit and export.
const sectorRules=[
 ['Industrials',/toll roads|industrial equipment|electrical equipment|thermal|batteries|wind energy|bus manufacturing|shipbuilding|marine power|energy equipment|industrial manufacturing|solar|wholesale markets/i],
 ['Communication Services',/business communications|satellite communications/i],
 ['Information Technology',/video surveillance|silicon wafers|polysilicon/i],
 ['Real Estate',/property development|real estate/i],
 ['Financials',/bank|securities|insurance|financial information|financial services|investment services|SPAC/i],
 ['Health Care',/health|medical|pharma|traditional medicine|vaccines|life sciences|eye care|diagnostic|drug |biotech|hospital/i],
 ['Consumer Staples',/food|livestock|pig farming|agriculture|beverage|dairy|distilled|brewing|tobacco|feed and/i],
 ['Energy',/oil|natural gas|coal|energy services/i],
 ['Utilities',/power generation|electricity|electric power|hydropower|renewable power|nuclear power|utilities|renewable energy/i],
 ['Materials',/mining|metal|steel|chemical|lithium|cement|glass|alumin|materials|forestry|forest products|copper|paper/i],
 ['Communication Services',/communication services|telecom|media|film|gaming|advertising|internet platforms|comm\. &/i],
 ['Consumer Discretionary',/appliance|consumer products|automobile|tire manufacturing|automotive|apparel|retail|restaurant|tourism|hotel|car manufacturing|textile/i],
 ['Industrials',/industrial products|airport|aircraft|airlines|air transportation|air cargo|aerospace|aviation|logistics|equipment manufacturing|rail|construction|engineering|shipping|machinery|industrial automation|freight|ports|satellite manufacturing|hydraulic|transport|power systems|power-grid/i],
 ['Information Technology',/technology|electronic|software|comput|AI |processor|semiconductor|optic|data cent|sensor|hardware|PCBs|display|IT |memory|network|mobile device|circuit|communication equipment|server/i]
];
const synonyms={Aluminium:'Aluminum',Automotive:'Automobile Manufacturers',Automobiles:'Automobile Manufacturers','Application software':'Application Software','Life insurance':'Life & Health Insurance','Air transportation':'Airlines','Engineering and construction':'Construction and engineering','Energy and coal mining':'Coal mining','Oil and gas':'Oil & Gas','Comm. & Media':'Communications and media','Home appliances':'Appliances','Data centres':'Data centers','Securities brokerage':'Securities','Securities and investment services':'Securities','Food processing':'Food manufacturing','Oil and gas exploration':'Oil & Gas Exploration & Production','Oil and Gas':'Oil & Gas','Banking':'Banks','IT services':'IT Services','Semiconductor':'Semiconductors','Financial Services':'Financial services','Not classified':'Unclassified'};

function standardize(c){
 if(c.sourceSector!==undefined)return c;
 const industry=c.industry||c.sector||'Unclassified',label=(synonyms[industry]||industry).replace(/\s+/g,' ').trim();
 const sector=c.kind==='sp500'?c.sector:sectorRules.find(([,rx])=>rx.test(c.sector||industry))?.[0]||'Unclassified';
 return {...c,sourceSector:c.sector||'',sourceIndustry:c.industry||'',sector:sector||'Unclassified',industry:label};
}
function entries(collection,cases,sp500,csi300,tsx){return originals(collection,cases,sp500,csi300,tsx).map(standardize);}
function originals(collection,cases,sp500,csi300,tsx){
 if(collection==="all")return [...sp500.companies,...(csi300?.companies||[]),...(tsx?.companies||[])].sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="tsx")return (tsx?.companies||[]).slice().sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="csi300")return (csi300?.companies||[]).slice().sort((a,b)=>a.company.localeCompare(b.company));
 if(collection==="sp500")return sp500.companies.slice().sort((a,b)=>a.company.localeCompare(b.company));
 return [];
}
// Versioned decisions are joined to the cited records by the data builders.
const categories={
 use:["Fabricated AI capability","A named function is absent. Calling ordinary processing AI can induce payment for a capability users never receive. Trace a real input to a model decision."],
 automation:["Exaggerated autonomy","A supervised process is sold as self-running. Buyers can underestimate labor or supervision. Specify the steps that require oversight."],
 human:["Concealed human work","Staff perform tasks users attribute to a model. This can hide cost and data access. Publish intervention rates and operator roles."],
 performance:["Inflated performance","A narrow result is generalized to other tasks or users. Buyers may expect the wrong accuracy. Release representative tests and failure rates."],
 expertise:["Misrepresented AI expertise","Credentials or specialist capability are overstated. Customers may rely on unsupported advice. Verify qualifications and professional oversight."],
 availability:["Overstated availability","A prototype or phased release looks ready for everyone. Buyers can pay too early. Date feature access by device, region and tier."],
 provenance:["Misrepresented origin or novelty","The origin, prior existence or authorship of a feature or asset is misstated. Buyers can misjudge ownership and accountability. Record each component and supplier."],
 returns:["Unsupported financial or productivity benefit","Projected gains appear measured or typical. This can distort investment or staffing decisions. Show net outcomes, baselines and distributions."],
 disclosure:["Omitted limitations","A decision-relevant condition is obscured. Users may rely on an unsuitable product. Place the qualification alongside the promise."],
 safety:["Misleading safety or reliability","Assurances obscure failure modes or uneven protection. People may skip safeguards. Disclose residual risks, subgroup tests and escalation routes."],
 validation:["Misleading validation","A benchmark or edited demonstration implies an unlike product was tested. Users may expect the wrong behavior. Publish the exact build, input and test protocol."]
};
// Time refers to the cited observation, never an inference about today's version.
const actions={
 TSXRES0014:["historical","For Burger King’s Patty pilot, test whether timestamps and playback allow a manager to identify a worker. Restrict individual-level access and document which metrics can affect scheduling before promising anonymous coaching."],
 SP0000315293:["undated","Publish ADEPT-15 validation by job and protected group, with an alternative interview route and a process for challenging results."],
 SP0001751008:["undated","Separate incremental AXON conversions from attributed installs using advertiser-controlled holdouts and disclose the contested attribution rules."],
 SP0001069183:["current","Report Draft One median time through officer edits and sign-off against a matched manual baseline, broken down by department.","returns"],
 SP0000021665:["undated","Show which brushing measurements actually change a recommendation and distinguish live grades from long-term coaching."],
 SP0000064803:["undated","Date each Aetna authorization phase and separate automated approvals from recommendations and clinician decisions in investor statements."],
 SP0001065088:["historical","Keep a public listing-tool change log showing what changed from mobile drafts and where sellers must approve."],
 SP0001467858:["historical","Require Cruise incident summaries to include the full post-impact trajectory, secondary movements and an uncut regulator-accessible record."],
 SP0000046080:["historical","Require vendor component declarations before Wizards makes a human-only statement and attach corrections to the original image."],
 SP0000773840:["historical","Identify which autonomy options are enabled on delivery and which still need engineering activation or certification."],
 SP0000047217:["current","Put Companion retirement dates and IQ hardware compatibility beside the download control and archive old FAQs."],
 SP0000049071:["undated","Audit a sample of nH Predict discharge estimates against actual clinician overrides and independently reviewed coverage decisions."],
 SP0000051143:["historical","For Watson oncology recommendations, separate synthetic from patient-derived cases and disclose site-specific safety review and contraindication handling."],
 SP0000896878:["historical","Replay previously irrelevant tax answers after retrieval updates and route unresolved questions to a tax specialist."],
 SP0000200406:["historical","Report TruDi navigation errors by instrument and software revision with explicit stop conditions, separating adverse reports from proven causes."],
 SP0001108524:["historical","Publish the tested boundaries of Trusted URLs and independently repeat bypass tests on the corrected release."],
 SP0000829224:["historical","Document the inventory system withdrawal and require store-by-store count reconciliation against manual stocktakes before another rollout."],
 SP0000731766:["undated","Preserve the clinical rationale and independent appeal record for coverage decisions that diverge from or follow predicted care durations."],
 CSI000625:["historical","Distinguish UNI-K prototype parking demonstrations from customer-enabled functions in a trim-by-trim release table."],
 CSI000938:["undated","Show absolute Dice scores and reference performance beside the relative 3D U-Net figure. Label clinical accuracy separately."],
 CSI300033:["historical","Archive dated Wencai screenshots and test the visibility of generated-content labels on each answer surface against the rules then in force."],
 CSI300418:["historical","Show Tiangong’s credit estimate before parsing and provide a receipt for automatic refunds on failed slide generation."],
 CSI601211:["historical","Place the AI and investment-advice notices beside each Lingxi response in Junhong and test visibility on small screens."],
 SP0001652044:["historical","Show Gemini input frames, text prompts, edits and elapsed time alongside the launch demonstration."],
 SP0000320193:["historical","Publish a dated Siri availability matrix at checkout, distinguishing shipped functions from demonstrations and later updates."],
 SP0001326801:["historical","Identify the Arena-tuned Maverick checkpoint and report a parallel result for the downloadable weights."],
 SP0000789019:["historical","Separate perceived Copilot productivity from timed tasks and show manual handoffs between apps.","returns"],
 SP0001318605:["historical","Pair every driving-mode name with its driver-monitoring duties and retain dated copies of corrected advertising."],
 TSXTHO0001:["historical","Publish query-level citation error rates for each legal research product and require verification against the underlying opinion.","safety"]
};
const integer=n=>Number.isInteger(n)&&n>=0&&n<=100;
function calculate(parts){
 if(root.AICompanyScreening?.calculate)return root.AICompanyScreening.calculate(parts);
 if(!Array.isArray(parts)||parts.length!==4||![50,20,15,15].every((max,i)=>integer(parts[i])&&parts[i]<=max))return null;
 const total=parts.reduce((n,x)=>n+x,0);
 return total&&!parts[0]?null:100-total;
}
function aggregate(rows){
 const valid=rows.filter(x=>integer(x.score));
 const groups=new Map();
 for(const row of valid){
  if(row.score===100)continue;
  const key=String(row.incident_id||'').trim()||'unseparated';
  const prev=groups.get(key);
  if(!prev||prev.score>row.score||(row.score===prev.score&&prev.conditional&&!row.conditional))groups.set(key,{incident:key,score:row.score,conditional:!!row.conditional});
 }
 const incidents=[...groups.values()].sort((a,b)=>a.score-b.score||Number(a.conditional)-Number(b.conditional)||a.incident.localeCompare(b.incident));
 const base=incidents[0]?.score??(valid.length?100:null);
 let extra=0;
 for(const [i,g] of incidents.entries()){
  g.deduction=i?Math.min(20-extra,base-extra,Math.ceil((100-g.score)/4)):100-g.score;
  if(i)extra+=g.deduction;
 }
 return {base,extra,incidents,score:base===null?null:base-extra,conditional:incidents.some(x=>x.conditional&&x.deduction>0)};
}
const aliases={"Misleading AI-linked returns":"returns","Overstated performance":"performance","Misleading validation/benchmarks":"validation","Missing material qualifications":"disclosure","Overstated availability":"availability"};
function country(c){
 const last=c.headquarters?.split(', ').pop().replace(/\[\d+\]$/,'');
 if(['Bermuda','Canada','China','Ireland','Netherlands','Switzerland','United Kingdom','United States'].includes(last))return last;
 if(last==='USA'||(c.kind==='sp500'&&'Alabama|Arizona|Arkansas|California|Colorado|Connecticut|D.C.|Delaware|Florida|Georgia|Idaho|Illinois|Indiana|Iowa|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New York|North Carolina|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|Tennessee|Texas|Utah|Virginia|Washington|Wisconsin'.split('|').includes(last)))return 'United States';
 return 'Unknown';
}
const confidenceRank={unrated:0,limited:1,moderate:2,high:3};
function assess(entry,cases,scoring){
 entry=standardize(entry);
 const histories=(entry.historical_case_ids||[]).map(id=>cases?.companies.find(c=>c.id===id)).filter(Boolean).map(c=>scoring.assess(c)).sort((a,b)=>(a.score??101)-(b.score??101));
 const historical=histories.find(h=>integer(h.score))||null,raw=entry.company_review;
 const review=raw?{...raw,claims:(raw.claims||[]).slice()}:null;
 const assessed=(review?.claims||[]).filter(c=>validClaim(c,review));
 const candidates=[...assessed,...histories.map(h=>({score:h.score,original_score:h.original_score,conditional:h.conditionalScore,confidence:h.conditionalScore?"limited":"moderate",incident_id:h.incident_id,types:h.types.map(t=>t.id)}))];
 const calculation=aggregate(candidates),{score,conditional}=calculation;
 if(review){
  if(!Object.hasOwn(raw,"original_overall_score"))review.original_overall_score=raw.overall_score;
  review.overall_score=aggregate(assessed).score;
 }
 const action=actions[entry.id],concerns=candidates.filter(c=>integer(c.score)&&c.score<100);
 const types=[...new Set(concerns.flatMap(c=>c.types||[]).map(t=>aliases[t]||t).filter(t=>Object.hasOwn(categories,t)))];
 const scope=concerns.length?[...new Set([...assessed.filter(c=>c.score<100).map(c=>c.period||action?.[0]||'undated'),...(historical?['historical']:[])])]:[];
 const confidence=(score===null?review?.claims||[]:concerns.length?concerns:assessed).map(c=>c.confidence?.toLowerCase()||'unrated').sort((a,b)=>confidenceRank[a]-confidenceRank[b])[0]||'unrated';
 const reviewedOn=[...assessed.map(c=>c.scored_on),review?.research_protocol?.reviewed_on,review?.reviewed_on,review?.follow_up?.reviewed_on,...histories.map(h=>h.scoringReviewDate)].filter(Boolean).sort().pop()||'';
 const state=classification(entry),eligibility=entry.eligibility||review?.eligibility||null;
 const research=entry.research||null;
 const hasCollected=!!(research&&(research.annual_filing||research.filing_ai_search?.status==="collected"||research.news_status==="collected"))||(entry.primary_claims||[]).length>0||(entry.related_evidence||[]).length>0;
 return {schema:"ai-screening-directory/2",rubricVersion:2,calculation,types,scope,confidence,reviewedOn,country:country(entry),recommendation:concerns.length?action?.[1]||null:null,histories,originalScore:aggregate(candidates.map(c=>({...c,score:Object.hasOwn(c,"original_score")?c.original_score:c.score,incident_id:null}))).score,id:entry.id,company:entry.company,symbols:entry.symbols,sourceSector:entry.sourceSector,sourceIndustry:entry.sourceIndustry,sector:entry.sector,industry:entry.industry,collection:entry.kind==="sp500"?"S&P 500":entry.kind==="csi300"?"CSI 300":entry.kind==="tsx"?"TSX":"Historical cases",nameZh:entry.name_zh||null,
 score,conditional,review,assessedClaims:assessed.length,screeningStatus:state,eligibility,protocolStatus:entry.eligibility?.protocol_status||review?.research_protocol?.status||'not_started',assessment:score!==null?(conditional?'Conditional assessment of reviewed claims':'Assessment of reviewed claims'):state==='not_applicable'?'Not applicable · no meaningful AI claim found in reviewed scope':state==='insufficient_evidence'?'Insufficient evidence · identifiable AI claims':state==='pending_review'?'Pending eligibility review':'Evidence collected · not assessed',
 historical,linkedCases:histories.map(c=>({id:c.caseId,company:c.company})),research,primaryClaims:entry.primary_claims||[],relatedEvidence:entry.related_evidence||[],
 explanation:review?.claims.find(c=>c.original_score!=null)?.factor_basis|| (historical&&historical.score===calculation.base?historical.rationale:review?(review.overall_reasoning+(historical?" The aggregate also retains the linked historical concern; newer supported claims do not erase it.":"")):historical?"This score concerns a specific historical claim. New discovery results do not change it automatically.":hasCollected?"Sources and discovery leads are available, but a claim-versus-outcome assessment has not established a score.":"No sufficient source collection is available for this company yet. Missing evidence is not a clean result."),
 limits:"A filing match, company statement or news headline does not establish AI washing. Unreviewed companies have no score, never an automatic 100."};
}
function coverage(sp500){
 const c=sp500.coverage||{companies:sp500.companies.length,securities:sp500.companies.reduce((n,x)=>n+(x.symbols?.length||0),0),reviewed:sp500.companies.filter(x=>x.company_review).length};
 const states=sp500.companies.map(classification),scored=states.filter(s=>s==='assessed').length,insufficient=states.filter(s=>s==='insufficient_evidence').length,notApplicable=states.filter(s=>s==='not_applicable').length,pending=states.filter(s=>s==='pending_review').length,eligible=scored+insufficient,determined=eligible+notApplicable;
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
function filter(companies,status='all',sort='relevance',f={}){
 const cache=new Map();
 const get=c=>{if(!cache.has(c))cache.set(c,assess(c,root.AICompanyData,root.AICompanyScreening));return cache.get(c);};
 const filled=x=>x!=null&&x!=='';
 const rows=companies.filter(c=>{
  if(f.market&&f.market!==c.kind||f.country&&f.country!==country(c)||f.sector&&f.sector!==c.sector||f.industry&&f.industry!==c.industry)return false;
  if(status!=='all'&&status!=='conditional'&&classification(c)!==status)return false;
  if(status!=='conditional'&&!f.type&&!f.confidence&&!f.period&&!filled(f.min)&&!filled(f.max))return true;
  const a=get(c);
  return (status!=='conditional'||a.conditional)&&(!f.type||a.types.includes(f.type))&&(!f.period||a.scope.includes(f.period))&&(!f.confidence||f.confidence===a.confidence)&&(!filled(f.min)||a.score!==null&&a.score>=+f.min)&&(!filled(f.max)||a.score!==null&&a.score<=+f.max);
 });
 if(sort==='relevance')return rows;
 return rows.sort((a,b)=>{
  const name=a.company.localeCompare(b.company);
  if(sort==='name')return name;
  const x=get(a),y=get(b);
  if(sort==='date')return y.reviewedOn.localeCompare(x.reviewedOn)||name;
  if(sort==='confidence')return confidenceRank[y.confidence]-confidenceRank[x.confidence]||name;
  return (sort==='high'?(y.score??-1)-(x.score??-1):(x.score??101)-(y.score??101))||name;
 });
}
function validClaim(c,r){
 if(r?.review_status==='excluded')return false;
 const ids=new Set((r?.sources||[]).filter(s=>/^https?:\/\//.test(s.url)&&s.title).map(s=>s.id));
 if(c.incident_id!=null&&(typeof c.incident_id!=='string'||!c.incident_id.trim()||typeof c.independence_basis!=='string'||!c.independence_basis.trim()))return false;
 return integer(c.score)&&(c.deductions?calculate(c.deductions)===c.score&&!!c.factor_basis&&c.factor_notes?.length===4&&c.factor_notes.every(n=>typeof n==='string'&&n.trim()):c.score%20===0&&c.rubric_version!==2)&&!!c.reasoning&&!!c.evidence&&!!c.source_ids?.length&&!!c.evidence_source_ids?.length&&[...c.source_ids,...c.evidence_source_ids].every(id=>ids.has(id));
}
function search(companies,query){
 const normalize=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const q=normalize(query);if(!q)return [];
 const words=q.split(/\s+/);
 const rank=c=>c.symbols.some(s=>normalize(s)===q)||c.aliases?.some(a=>normalize(a)===q)?0:normalize(c.company)===q||normalize(c.name_zh)===q?1:normalize(c.company).startsWith(q)||normalize(c.name_zh).startsWith(q)?2:3;
 return companies.filter(c=>words.every(w=>normalize([c.company,c.name_zh,...(c.aliases||[]),...c.symbols].filter(Boolean).join(' ')).includes(w))).sort((a,b)=>rank(a)-rank(b)||a.company.localeCompare(b.company));
}
const api={standardize,aggregate,calculate,country,categories,validClaim,entries,assess,coverage,search,classification,filter};root.ScreeningDirectory=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
