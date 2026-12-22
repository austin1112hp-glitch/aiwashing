(function(){
"use strict";
const D=globalThis.ScreeningDirectory,S=globalThis.AICompanyScreening,C=globalThis.AICompanyData,P=globalThis.SP500Data,Q=globalThis.CSI300Data,T=globalThis.TSXData,H=globalThis.AIReview,$=id=>document.getElementById(id),e=H.escapeHTML;
let current=null,visible=[];
const V=globalThis.ResearchVisuals,L=globalThis.CompanyLogos;
const original=v=>/[\u3400-\u9fff]/.test(v)?'<details class="original-source"><summary>Original source text</summary><p lang="zh">'+e(v)+'</p></details>':e(v);
function link(title,url){if(/[\u3400-\u9fff]/.test(title))return link('Source in Chinese · '+String(url).split('/')[2],url)+original(title);const safe=H.safeURL(url);return safe?'<a href="'+e(safe)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a>':e(title);}
function sources(list){return '<ul class="source-list">'+list.map(s=>'<li>'+link(s.title,s.url)+(s.source_type||s.accessed_on?'<small>'+e(s.source_type||'Source')+(s.published_on?' · Published '+e(s.published_on):'')+(s.accessed_on?' · Accessed '+e(s.accessed_on):'')+'</small>':'')+(s.review_basis?'<small>'+e(s.review_basis)+'</small>':'')+'</li>').join("")+'</ul>';}
function discovery(a){
const r=a.research,claims=a.primaryClaims,related=a.relatedEvidence;
let content="";
if(claims.length)content+='<h3>Company AI claims</h3>'+claims.map(c=>'<div class="evidence-callout"><p><strong>'+link(c.title,c.url)+'</strong></p><p>'+e(c.claim)+'</p><p class="meta">'+e(c.limits)+'</p><p class="meta">Company statement · '+e(c.published_on||"Publication date not supplied")+' · Reviewed '+e(c.reviewed_on)+'</p></div>').join("");
if(related.length)content+='<h3>Related regulatory and legal evidence</h3>'+related.map(r=>'<div class="evidence-callout"><p><strong>'+link(r.title,r.url)+'</strong> · '+e(r.date)+'</p><p>'+e(r.summary)+'</p><p class="meta">'+e(r.limits)+'</p></div>').join("");
if(r){
if(r.web_discovery){const w=r.web_discovery;content+='<h3>Web search candidates · not verified</h3><p class="meta">Searched '+e(w.searched_on||'Date not recorded')+'. These links have not been reviewed or matched to the issuer. They do not affect the score.</p>';if(w.leads?.length)content+=sources(w.leads);else content+='<p>No usable candidates were saved. This is not a finding of no AI activity.</p>';if(w.error)content+='<p class="meta">Search limitation: '+e(w.error)+'</p>';if(w.query)content+='<p class="meta">Query: '+original(w.query)+'</p>';}
content+='<h3>Public filings</h3>';
if(r.annual_filing){const f=r.annual_filing;content+='<p>'+link(f.title+' · '+f.date,f.url)+'</p><p class="meta">Identified through '+link(f.provider||"SEC submissions metadata",f.metadata_source)+'. Full filing text was not reviewed by this collector.</p>';}
else content+='<p class="meta">No annual filing has been collected for this record.</p>';
const f=r.filing_ai_search;
if(f?.status==="collected")content+='<p>'+e(f.matched_filings??0)+' annual-filing search matches for “artificial intelligence” in the 2025–2026 search window. '+link("View source query",f.source)+'.</p><p class="meta">Matches may be risk disclosures or other references, not marketing claims. The count is not a risk score.</p>';
else content+='<p class="meta">'+(r.filing_ai_search?.interpretation?e(r.filing_ai_search.interpretation):'Filing keyword search was unavailable. No inference about AI use is made.')+'</p>';
content+='<h3>News leads · not verified findings</h3>';
if(r.news?.length)content+='<ul class="source-list">'+r.news.map(n=>'<li>'+link(n.title,n.url)+'<small>'+original(n.publisher||"Publisher not supplied")+" · "+e(n.date)+'</small></li>').join("")+'</ul><p class="meta">Discovered by a company-name query. Article content and entity matches have not been independently verified.</p>';
else content+='<p class="meta">'+(r.news_status==="collected"?"No news leads were returned by this query. This does not establish absence of AI washing.":"News collection was unavailable.")+'</p>';
if(r.errors?.length)content+='<h3>Collection limitations</h3><ul>'+r.errors.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>';
content+='<p class="meta">Collected '+e(r.collected_on)+'. Research is saved locally. Company images may load from a third party.</p>';
}
return content||'<p>No additional source collection is attached to this record.</p>';
}
function eligibilityNote(a){const x=a.eligibility;if(!x)return '';return '<p><strong>Eligibility:</strong> '+e(a.screeningStatus.replace(/_/g,' '))+'. '+e(x.reason)+'</p><p class="meta">Research protocol: '+e(a.protocolStatus.replace(/_/g,' '))+'. '+e(x.review_basis||'')+'</p>'+sources(x.source_refs||[]);}
function coverageMetrics(data,label){const x=D.coverage(data),pct=n=>n===null?'Not established':n.toFixed(1)+'%';return '<section><h3>'+e(label)+' eligibility and assessment coverage</h3><p><strong>'+pct(x.overallCoverage)+'</strong> overall scored ('+x.scored+'/'+x.companies+'); <strong>'+pct(x.eligibleCoverage)+'</strong> of identified eligible companies scored ('+x.scored+'/'+x.eligible+').</p><p>Eligibility determined: '+x.eligibilityDetermined+'/'+x.companies+' ('+pct(x.eligibilityCoverage)+'). Defined research protocol completed: '+x.protocolComplete+'/'+x.companies+' ('+pct(x.researchCompletionCoverage)+').</p><p>'+x.insufficient+' eligible but insufficient evidence; '+x.notApplicable+' not applicable within reviewed scope; '+x.pending+' pending eligibility review.</p></section>';}
function categoryLabels(a){
 if(a.score===null)return '<p>No conclusion established</p>';
 if(a.score===100)return '<p>No identified concern in reviewed scope</p>';
 return '<div class="mechanisms">'+a.types.map(k=>'<details><summary>'+e(D.categories[k][0])+'</summary><p>'+e(D.categories[k][1])+'</p><a href="aiwashinginfo.html?mechanism='+e(k)+'#behind">Illustrated guide</a> · <a href="aiwashingcases.html?mechanism='+e(k)+'#dataset-controls">Related cases</a></details>').join('')+'</div>';
}
function math(c){
 if(c.score===null)return 'No numerical deduction established.';
 const identity=c.incident_id?'Incident '+e(c.incident_id)+' · '+e(c.independence_basis)+'<br>':'';
 return identity+(c.deductions?'100 − ('+c.deductions.join(' + ')+') = '+c.score+' · Gap, stakes, reach and omission. '+(c.factor_notes?c.factor_notes.map((reason,i)=>'<br><strong>'+['Gap','Stakes','Reach','Omission'][i]+' ('+c.deductions[i]+')</strong> · '+e(reason)).join(''):e(c.factor_basis))+(c.original_score!=null?' Original v1 score '+c.original_score+'. Reassessed '+e(c.scored_on)+'.':''):
 '100 − '+(100-c.score)+' = '+c.score+' · Original assessment.');
}
function calculation(a){
 const x=a.calculation;
 return '<section class="info-card"><h3>Company calculation · v2</h3>'+categoryLabels(a)+(a.score===null?'<p>No supported score in scope.</p>':
 '<p><strong>100 − '+(100-x.base)+' − '+x.extra+' = '+a.score+'</strong> (largest deduction and additional independent incidents). '+(a.originalScore===null?'Previously unscored.':'Prior score '+a.originalScore+'.')+'</p>'+
 x.incidents.map(i=>'<p>'+e(i.incident==='unseparated'?'One group without independent incident coding':i.incident)+' · '+i.deduction+' points'+(i.conditional?' · Conditional':'')+'</p>').join(''))+
 (a.recommendation?'<p><strong>Prevention proposal</strong> · '+e(a.recommendation)+'</p>':'')+'<a href="methodology.html#rubric">Scoring rules and examples</a></section>';
}
function measure(a){
 const history=a.histories.find(h=>h.score===a.calculation.base&&(h.conditionalScore?'limited':'moderate')===a.confidence);
 const claim=a.review?.claims.find(c=>c.score===a.calculation.base&&c.confidence?.toLowerCase()===a.confidence);
 let reason='';
 if(a.score!==null){
  if(history?.caseId==='AW026')reason='Apple’s rating rests on an industry self-regulatory decision by NAD. Apple disputed some findings and agreed to follow the recommendations.';
  else if(history)reason=(history.conditionalScore?'This historical concern is conditional. ':'This rating comes from a documented historical record. ')+(history.limitations||'');
  else if(claim?.limitations)reason='Scope of this review · '+claim.limitations;
 }
 return '<div class="evidence-pair"><div><span class="measure-label">Reviewed evidence score</span><strong class="score-number">'+(a.score===null?'<span>Unscored</span>':a.score+'<small> / 100</small>')+'</strong></div>'+V.confidence(a.confidence,reason)+'</div>';
}
function headlineMath(a){
 if(a.score===null)return '';
 const c=[...(a.review?.claims||[]),...a.histories].find(x=>x.score===a.calculation.base);
 const labels=['Claim discrepancy','Decision significance','Affected functions','Separate omission'];
 return '<section class="factor-sheet"><h3>Starting score · 100</h3>'+
 (c?.deductions?c.deductions.map((n,i)=>'<div><b>'+labels[i]+'</b><strong>'+(n?'−'+n:'0')+'</strong><span>'+e(c.factor_notes[i])+'</span></div>').join(''):'<p>No discrepancy identified within the checked scope. No points deducted.</p>')+
 (a.calculation.extra?'<p>Additional independent incidents · −'+a.calculation.extra+'</p>':'')+
 '<h3>Final score · '+a.score+'/100'+(a.conditional?' · Conditional':'')+'</h3></section>';
}
function report(a){
 const older=a.histories.slice(1).map(h=>'<details><summary>Additional historical concern · '+e(h.caseId)+'</summary><p>'+e(h.claim)+'</p><p>'+e(h.outcome)+'</p><p>'+math(h)+'</p><p>'+e(h.evidenceStatus)+' · '+e(h.sourceDate)+'</p><p>'+e(h.limitations)+'</p>'+sources(h.sources)+'</details>').join('');
 return fullReport(a).replace('</article>',older+'</article>');
}
function caseRevision(item){
 const decision=globalThis.CaseRelease?.audit.find(entry=>entry.id===item.caseId)?.decision;
 const label=decision==='rewritten'?'Revised case':decision==='archived'?'Archived for further review':decision==='excluded'?'Excluded from current library':'Review case status';
 return '<a href="aiwashingcases.html#'+e(item.caseId)+'">'+e(item.caseId)+' · '+label+'</a>';
}
function render(a){
 const h=a.historical,r=a.review,claims=r?.claims||[];
 const claim=claims.find(c=>c.score===a.calculation.base&&a.score!==null)||claims.find(c=>c.research_pass_id==="coverage-2026-12-20"||c.research_pass_id==="platform-2.1")||claims[0];
 const history=h&&h.score===a.calculation.base;
 const refs=history?h.sources:claim?[...new Set([claim.source_ids?.[0],claim.evidence_source_ids?.[0],...(claim.evidence_source_ids||[])])].map(id=>r.sources.find(s=>s.id===id)).filter(Boolean):a.eligibility?.source_refs||r?.sources||[];
 const short=value=>{const s=String(value||'');return e(s.length>360?s.slice(0,358).replace(/\s+\S*$/,'')+'…':s);};
 const evidence=history?h.outcome:claim?.evidence||a.eligibility?.reason||a.explanation;
 const note=history?h.limitations:claim?.limitations||r?.limitations||a.limits;
 const partial=a.score!==null&&claims.some(c=>c.score===null);
 const status=a.score===null?a.assessment:history?h.evidence.label:claim?.evidence_status||a.assessment;
 const period=a.scope.map(p=>({current:'Reviewed version',historical:'Historical concern',undated:'Continuity unknown'})[p]).join(' · ');
 return '<article class="result-card"><div class="company-identity">'+L.html(a.id,a.company)+'<div><h2 id="result-title" tabindex="-1">'+e(a.company)+'</h2><p class="meta">'+e([a.symbols.join(' / '),a.collection,a.country,a.industry,a.reviewedOn?'Reviewed '+a.reviewedOn:''].filter(Boolean).join(' · '))+'</p></div></div>'+
 '<div class="quick-review"><div>'+measure(a)+categoryLabels(a)+'<button type="button" id="why-open" class="action" aria-haspopup="dialog">'+(a.score===null?'Review evidence':'Why this score?')+'</button></div>'+
 '<div><span class="verdict '+(a.conditional?'uncertain':'')+'">'+e(a.conditional?'Conditional · disputed or alleged':a.score===100?'Supported only in the checked scope':a.score===null?'Unscored':'Documented discrepancy')+'</span><br><strong>'+e([period,status].filter(Boolean).join(' · '))+'</strong>'+
 (a.conditional?'<p class="warning">Conditional on the reported discrepancy. The evidence may be contested.</p>':'')+
 (partial?'<p class="meta"><strong>Partial assessment</strong> · Other claims remain unscored. This number applies only to the supported comparison.</p>':'')+
 '<p class="profile-claim"><strong>'+(a.score===null?'Review scope':'The claim')+'</strong>'+short(history?h.claim:claim?.claim||r?.scope)+'</p><p><strong>Evidence</strong> · '+short(evidence)+'</p>'+
 (a.score!==null&&a.score<100?'<p><strong>Why points were deducted</strong> '+short((history?h:claim)?.factor_notes?.[0])+'</p>':'')+
 (note?'<details class="scope-note"><summary>Scope and limitations</summary><p>'+e(note)+'</p></details>':'')+
 '<div class="principal">'+refs.slice(0,3).map((s,i)=>link('Source '+(i+1)+' · '+(H.safeURL(s.url)?s.url.split('/')[2].replace(/^www\./,''):'Reference'),s.url)).join(' &nbsp; ')+'</div></div></div>'+
 (h?'<p class="meta">This assessment retains the evidence and scoring of the earlier review. The case library was revised separately. '+a.histories.map(caseRevision).join(' · ')+'</p>':'')+
 (a.recommendation?'<p class="evidence-callout"><a href="policy.html#policy-'+e(a.types[0])+'">Prevention proposal</a> · '+e(a.recommendation)+'</p>':'')+'</article>';
}
function openReport(){
 if(!current)return;
 $('report-body').innerHTML=report(current);
 L.mount($('report-body'));
 $('why').showModal();
 $('why').scrollTop=0;
}
$('close-why').addEventListener('click',()=>$('why').close());
$('why').addEventListener('close',()=>{$('report-body').innerHTML='';$('why-open')?.focus();});
function reportHead(a,status){
 return '<article class="result-card"><div class="report-lead"><div><h2 id="report-title">'+e(a.company)+'</h2><p class="meta">'+e([a.collection,a.symbols.join(' / '),a.sector||a.industry,status].filter(Boolean).join(' · '))+'</p></div>'+measure(a)+'</div>'+headlineMath(a);
}
function fullReport(a){
if(a.review)return renderReview(a);
const h=a.historical;
let html=reportHead(a,h?'Historical assessment':'Research pending');
html+=V.dashboard(a,{showGauge:false})+calculation(a)+eligibilityNote(a);
if(h)html+='<details><summary>Claim, evidence and company response</summary><div><div class="compare"><div><h4>Claim</h4><p>'+e(h.claim)+'</p></div><div><h4>Documented evidence</h4><p>'+e(h.outcome)+'</p></div></div><h3>Qualifications and response</h3><p>'+e(h.limitations)+'</p><p class="meta">'+e(h.evidenceStatus)+' · Source event '+e(h.sourceDate)+'<br>'+e(h.dateBasis)+'</p>'+sources(h.sources)+'<p><a href="library-v1.html#'+e(h.caseId)+'">Original historical assessment</a></p></div></details>';
if(a.research||a.primaryClaims.length||a.relatedEvidence.length)html+='<details><summary>Collected sources and research leads</summary><div>'+discovery(a)+'</div></details>';
if(h)html+='<details><summary>Why this score?</summary><div><p>'+e(h.calculation)+'</p><p>'+e(h.extentDefinition)+'</p><p class="meta">'+e(h.interpretation)+'</p><p><a href="aiwashinginfo.html#scores">Score guide</a> · <a href="aiwashing-company-methodology.md">Full methodology</a></p></div></details>';
return html+'</article>';
}
function renderReview(a){
const r=a.review,h=a.historical;
const cited=ids=>sources((r.sources||[]).filter(s=>(ids||[]).includes(s.id)));
let html=reportHead(a,'Company review '+r.reviewed_on);
html+=V.dashboard(a,{showGauge:false})+calculation(a)+eligibilityNote(a);
if(r.business_summary)html+='<p><strong>What the company does:</strong> '+e(r.business_summary)+'</p>';
html+='<p><strong>Review scope:</strong> '+e(r.scope)+'</p>';
if(r.exclusion_note)html+='<p class="evidence-callout">'+e(r.exclusion_note)+' This does not establish that the company never uses AI.</p>';
if(r.follow_up){
const f=r.follow_up,labels={external_evidence_needed:'Additional evidence needed',monitoring_contested_record:'Contested evidence under monitoring',resolved_in_scope:'Question resolved within review scope'};
html+='<details><summary>Follow-up review · '+e(f.reviewed_on)+'</summary><div><p><strong>'+e(labels[f.disposition]||f.disposition)+'</strong></p><p class="meta">An additional research pass is complete. This does not mean all evidence gaps are resolved.</p><h4>Checks completed</h4><ul>'+f.checks.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>';
if(f.remaining_questions?.length)html+='<h4>Evidence still needed</h4><ul>'+f.remaining_questions.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>';
html+=cited(f.source_ids)+'</div></details>';
}
const selectedClaim=r.claims.findIndex(x=>a.score===null?!!x.research_pass_id:x.score!==null&&x.score===a.calculation.base);
const openClaim=selectedClaim>=0?selectedClaim:r.claims.length-1;
for(const [i,c] of (r.claims||[]).entries()){
html+='<details id="review-claim-'+i+'"'+(i===openClaim?' open':'')+'><summary>Claim '+(i+1)+' · '+(c.score===null?'Unscored':e(c.score)+'/100')+' · '+V.confidence(c.confidence,'',true)+'</summary><div><div class="compare"><div><h4>Public claim</h4><p>'+e(c.claim)+'</p>'+cited(c.source_ids)+'</div><div><h4>Evidence and outcome</h4><p>'+e(c.evidence)+'</p>'+cited(c.evidence_source_ids)+'</div></div><h4>Score reasoning</h4><p>'+math(c)+'</p><p>'+e(c.original_reasoning?'Original rationale · '+c.original_reasoning:c.factor_notes?.length?'':c.reasoning)+'</p><p><strong>Company response or qualification</strong> · '+e(c.company_response||'No separate response recorded. See the comparison and limitations.')+'</p><p><strong>Concern types:</strong> '+e(c.score===100?'No identified concern in reviewed scope':c.score===null?'No conclusion established':c.types?.length?c.types.map(k=>D.categories[k]?.[0]||k).join(', '):'No labels recorded')+'</p><p class="meta">'+e(c.evidence_status)+(c.conditional?' · Conditional allegation':'')+'</p><p class="meta">'+e(c.limitations)+'</p></div></details>';
}
if(h)html+='<details><summary>Retained historical concern · '+h.score+'/100</summary><div><p>'+e(h.claim)+'</p><p>'+e(h.outcome)+'</p><p>'+math(h)+'</p><p class="meta">'+e(h.evidenceStatus)+' · '+e(h.sourceDate)+'</p><p>'+e(h.limitations)+'</p>'+sources(h.sources)+'</div></details>';
html+='<details><summary>Coverage, limitations and search record</summary><div><p>'+e(r.limitations)+'</p><p><strong>Original review rationale</strong> · '+e(r.original_overall_reasoning||r.overall_reasoning)+'</p><p>'+a.assessedClaims+' of '+r.claims.length+' reviewed claims have scores. Unreviewed products and internal systems remain outside this assessment.</p><ul>'+r.searches.map(q=>'<li>'+original(q)+'</li>').join('')+'</ul>'+sources(r.sources)+'<p><a href="'+(a.collection==='CSI 300'?'csi300-research-methodology.md':a.collection==='TSX'?'tsx-research-methodology.md':'sp500-research-methodology.md')+'">Research and scoring method</a></p></div></details>';
html+='<details><summary>Additional discovery leads · not scored</summary><div>'+discovery(a)+'</div></details></article>';
return html;
}
function clear(){$('company-status').textContent='';current=null;$("company-result").innerHTML="";$("company-result-section").hidden=true;$("empty-state").hidden=false;}
function populate(){
visible=D.entries("all",C,P,Q,T);
$("directory-count").textContent=visible.length+" directory entries · S&P 500: "+P.as_of+" · CSI 300: "+(Q?.as_of||"unavailable")+(T?" · TSX: "+T.as_of:"");
clear();$("company-status").textContent="";
}
function analyze(entry){
if(!entry){clear();$("company-status").textContent="";return;}
$("filter-panel").open=false;
current={...D.assess(entry,C,S),membershipAsOf:entry.kind==="sp500"?P.as_of:entry.kind==="tsx"?T?.as_of:Q?.as_of,generatedAt:new Date().toISOString()};
$("company-result").innerHTML=render(current);L.mount($("company-result"));$("why-open").addEventListener("click",openReport);$("company-result-section").hidden=false;$("empty-state").hidden=true;
$("company-status").textContent=current.company+" selected. "+(current.score===null?current.assessment:"Reviewed evidence score "+current.score+" out of 100.")+" Evidence confidence "+current.confidence+".";
$("result-title").focus({preventScroll:true});
$("company-result-section").scrollIntoView({block:"start",behavior:"instant"});
}

const search=$("company-choice"),suggestions=$("company-suggestions");
let matches=[],active=-1;
const normalize=value=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function closeSuggestions(){
suggestions.hidden=true;search.setAttribute('aria-expanded','false');search.removeAttribute('aria-activedescendant');active=-1;
}
function highlight(index){
active=index;
for(const [i,option] of [...suggestions.querySelectorAll('[role="option"]')].entries())option.setAttribute('aria-selected',String(i===active));
if(active>=0){search.setAttribute('aria-activedescendant','company-option-'+active);$("company-option-"+active)?.scrollIntoView({block:'nearest'});}
else search.removeAttribute('aria-activedescendant');
}
const keys=['market','country','sector','industry','type','confidence','period','min','max'];
let page=0;
function initializeFilters(){
 const options=(id,items)=>{$(id).innerHTML+=items.map(([key,text])=>'<option value="'+e(key)+'">'+e(text)+'</option>').join('');};
 for(const k of ['country','sector','industry']){
  const vals=visible.map(c=>k==='country'?D.country(c):c[k]).filter(Boolean);
  options(k,[...new Set(vals)].sort().map(x=>[x,x]));
 }
 options('type',Object.entries(D.categories).map(([id,v])=>[id,v[0]]));
 options('confidence',['high','moderate','limited','unrated'].map(x=>[x,x]));
 options('period',[['current','Current at review'],['historical','Historical'],['undated','Continuity unknown']]);
 for(const id of [...keys,'company-status-filter','company-sort'])$(id).addEventListener(id==='min'||id==='max'?'input':'change',()=>{clear();closeSuggestions();page=0;results();});
 $('browse-help').innerHTML='Evidence confidence '+V.confidenceHelp();
 $('browse').addEventListener('click',()=>{$('browse-list').hidden=!$('browse-list').hidden;page=0;results();});
 $('reset-filters').addEventListener('click',()=>{
  for(const k of keys)$(k).value='';
  $('company-status-filter').value='all';$('company-sort').value='relevance';search.value='';
  clear();closeSuggestions();$('browse-list').hidden=true;results();search.focus();
 });
 $('browse-list').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.step){page+=Number(b.dataset.step);results();$('browse-list').querySelector('button[data-company]')?.focus();return;}
  const c=visible.find(c=>c.id===b.dataset.company);
  if(c){search.value=c.company;$('browse-list').hidden=true;results();analyze(c);}
 });
 results();
}
function results(){
 const f=Object.fromEntries(keys.map(k=>[k,$(k).value]));
 const query=normalize(search.value);
 const invalid=['min','max'].some(k=>$(k).validity?.valid===false)||(f.min&&f.max&&+f.min>+f.max);
 const found=invalid?[]:D.filter(query?D.search(visible,query):visible,$('company-status-filter').value||'all',$('company-sort').value||'relevance',f);
 $('match-count').textContent=invalid?'Use whole numbers from 0 to 100, minimum first.':found.length+(found.length===1?' matching entry':' matching entries');
 const list=$('browse-list');
 $('browse').textContent=list.hidden?'Browse matches':'Hide matches';
 $('browse-help').hidden=list.hidden;
 if(!list.hidden){
  list.innerHTML=found.slice(page*12,page*12+12).map(c=>{
   const a=D.assess(c,C,S);
   return '<button type="button" data-company="'+e(c.id)+'">'+L.html(c.id,c.company)+'<span>'+e(c.company)+'<small>'+e(c.symbols.join(' / '))+' · '+e(a.collection)+'</small></span><strong>'+e(a.score===null?'Unscored':a.score+'/100'+(a.conditional?' · conditional':''))+'</strong>'+V.confidence(a.confidence,'',true)+'</button>';
  }).join('')+(page?'<button type="button" data-step="-1">Previous</button>':'')+((page+1)*12<found.length?'<button type="button" data-step="1">Next</button>':'');
  L.mount(list);
 }
 return found;
}
function showSuggestions(){
const found=results();
const query=normalize(search.value);
if(!query){matches=[];suggestions.innerHTML='';closeSuggestions();$("company-search-status").textContent='';return;}
matches=found.slice(0,10);active=-1;
suggestions.innerHTML=matches.length?matches.map((c,i)=>'<li id="company-option-'+i+'" role="option" aria-selected="false" data-index="'+i+'"><span class="suggestion-identity">'+L.html(c.id,c.company)+'<span>'+e(c.company)+'</span></span><small>'+e(c.symbols.join(' / '))+' · '+(c.kind==='csi300'?'CSI 300':c.kind==='tsx'?'TSX':'S&P 500')+'</small></li>').join(''):'<li class="no-company-match">No matching companies. Try another name or ticker.</li>';
L.mount(suggestions);
suggestions.hidden=false;search.setAttribute('aria-expanded','true');search.removeAttribute('aria-activedescendant');
$("company-search-status").textContent=found.length?(found.length+' matching companies. Showing '+matches.length+'.'):'No matching companies.';
}
function choose(index){
const entry=matches[index];if(!entry)return;
search.value=entry.company;$('browse-list').hidden=true;results();closeSuggestions();$("company-search-status").textContent='';analyze(entry);
}
search.addEventListener('input',()=>{page=0;clear();$("company-status").textContent='';showSuggestions();});
search.addEventListener('focus',showSuggestions);
search.addEventListener('blur',closeSuggestions);
search.addEventListener('keydown',event=>{
if(event.isComposing)return;
if(event.key==='ArrowDown'||event.key==='ArrowUp'){
event.preventDefault();if(suggestions.hidden)showSuggestions();if(!matches.length)return;
highlight(event.key==='ArrowDown'?(active+1)%matches.length:(active<=0?matches.length-1:active-1));
}else if(event.key==='Enter'&&!suggestions.hidden){event.preventDefault();choose(active<0?0:active);}
else if(event.key==='Escape'){event.preventDefault();closeSuggestions();}
});
suggestions.addEventListener('mousedown',event=>event.preventDefault());
suggestions.addEventListener('click',event=>{const option=event.target.closest('[data-index]');if(option&&suggestions.contains(option))choose(Number(option.dataset.index));});
$("coverage-toggle").addEventListener("click",()=>{const open=$("coverage-panel").hidden;$("coverage-panel").hidden=!open;$("coverage-toggle").setAttribute("aria-expanded",String(open));});
const c=P.coverage;
const reviewedCoverage=D.coverage(P);
$("coverage-content").innerHTML='<h3>S&amp;P 500 · United States</h3><div class="coverage-grid"><div><strong>'+c.companies+'</strong>companies in the roster</div><div><strong>'+c.collected+'</strong>collection records</div><div><strong>'+reviewedCoverage.reviewed+'</strong>scoped company screens saved</div></div><p class="meta">Roster: '+e(P.as_of)+' · Holdings cross-check: '+e(P.holdings_as_of)+'</p><p>Collected '+c.sec_metadata+' SEC metadata responses, '+c.sec_search+' filing-search responses and '+c.news_feeds+' news feeds. '+c.primary_claims+' companies also have manually reviewed primary AI claims. '+c.with_errors+' company records include a collection error.</p><p>'+reviewedCoverage.reviewed+' scoped company screens saved; '+reviewedCoverage.scored+' have a scored claim or historical assessment; '+reviewedCoverage.unscored+' remain unscored. '+reviewedCoverage.excluded+' have no relevant claim found within their reviewed scope. These are bounded public-source screens, not exhaustive audits. '+(c.follow_up||0)+' records were flagged for a follow-up pass.</p>'+sources(P.roster_sources)+'<p><a href="sp500-research-methodology.md">Collection method</a> · <a href="sp500-screening-data.json" download>Download source snapshot</a> · <a href="company-review-progress.json" download>Coverage and follow-up queue</a></p>';
$("coverage-content").innerHTML+='<p><strong>Follow-up progress:</strong> '+(c.follow_up_addressed||0)+' additional research passes saved; '+(c.follow_up_pending??c.follow_up??0)+' still pending. Completed passes may retain questions that require company records, independent testing or later developments.</p>';
if(Q){
const q=Q.coverage,qc=D.coverage(Q);
$("coverage-content").innerHTML+='<h3>CSI 300 · China</h3><div class="coverage-grid"><div><strong>'+q.companies+'</strong>official constituents</div><div><strong>'+q.collected+'</strong>collection records</div><div><strong>'+q.reviewed+'</strong>scoped company screens saved</div></div><p class="meta">Official membership date: '+e(Q.as_of)+'</p><p>'+q.filing_metadata+' CNINFO metadata responses; '+q.annual_filings+' annual reports identified; '+q.news_feeds+' Chinese-language news feeds. '+q.with_errors+' records include collection errors. Metadata and headlines are discovery leads, not validated findings.</p><p>'+qc.scored+' scored; '+qc.unscored+' unscored; '+q.review_pending+' await an initial review. '+q.follow_up+' reviewed records retain evidence gaps or conditional concerns. No score is assigned merely because a company mentions AI or supplies AI infrastructure.</p>'+sources(Q.roster_sources)+'<p><a href="csi300-research-methodology.md">CSI research method</a> · <a href="csi300-screening-data.json" download>Download CSI source snapshot</a> · <a href="csi300-review-progress.json" download>CSI review queue</a></p>';
}
if(T){const t=T.coverage,tc=D.coverage(T);$("coverage-content").innerHTML+='<h3>TSX · Canada</h3><div class="coverage-grid"><div><strong>'+t.companies+'</strong>issuer entries in scope</div><div><strong>'+t.reviewed+'</strong>scoped evidence reviews</div><div><strong>'+t.review_pending+'</strong>await an evidence review</div></div><p class="meta">Official directory snapshot: '+e(T.as_of)+'. TSX is an exchange universe, not the S&amp;P/TSX Composite index.</p><p>'+e(T.scope)+'</p><p>'+t.collected+' complete discovery passes; '+(t.collection_attempted||0)+' issuers with a provider request; '+(t.collection_blocked||0)+' blocked before a request. '+tc.scored+' have a supported claim or retained historical score. '+tc.unscored+' are unscored. Missing evidence does not establish absence of AI use or wrongdoing.</p><p>Source collection was rate-limited. Pending records are not completed reviews. '+t.follow_up+' saved reviews retain evidence gaps.</p>'+sources(T.roster_sources)+'<p><a href="tsx-research-methodology.md">TSX method and limitations</a> · <a href="tsx-screening-data.json" download>Download TSX source snapshot</a> · <a href="tsx-review-progress.json" download>TSX review queue</a> · <a href="tsx-roster.json" download>Roster and product exclusions</a></p>';}
function download(value,type,extension){const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement("a");a.href=url;a.download="ai-screening-"+current.id+"."+extension;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
if(T?.coverage.web_search_attempted){const t=T.coverage;$("coverage-content").innerHTML+='<p><strong>Additional TSX web discovery:</strong> '+e(t.web_search_attempted)+' issuer queries attempted; '+e(t.web_search_with_leads)+' returned unverified candidates; '+e(t.web_search_errors)+' failed. These searches do not complete company reviews or change scores. <a href="tsx-web-discovery.json" download>Download search checkpoint</a>.</p>';}
$("company-json").addEventListener("click",()=>{if(current)download(JSON.stringify(current,null,2),"application/json","json");});
$("company-html").addEventListener("click",()=>{if(!current)return;const style='body{max-width:1000px;margin:30px auto;padding:20px;font:16px/1.6 system-ui;color:#172b3a}h2{font-size:28px}a{color:#155c8b}.score-tile strong{font-size:42px}.score-tile small{font-size:18px}.score-caption{display:block}.type-chip{display:inline-block;padding:5px 9px;background:#edf3f8;margin:5px}.meta{color:#526473;font-size:14px}.compare{display:grid;grid-template-columns:1fr 1fr;gap:20px}details{border-top:1px solid #ddd;padding:15px 0}li{margin-bottom:12px}p,li{overflow-wrap:anywhere}.source-list small{display:block}@media(max-width:650px){.compare{display:block}}';
download('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(current.company)+' · AI screening</title><style>'+style+V.reportStyle+'.evidence-pair{display:flex;gap:2em;flex-wrap:wrap}.score-dashboard.text-only{display:block}.factor-sheet strong{margin:0 1em}.inline-rating span{display:inline;margin-right:.3em}.rating-name,.measure-label,.rating-value,.score-number{display:block}.rating-value,.score-number{font-weight:bold;font-size:1.4em}</style></head><body><h1>AI Claim Review</h1><p>Generated '+e(current.generatedAt)+'</p>'+report(current).replace(/<button type="button" class="confidence-help"[^>]*>.*?<\/button>/g,'').replace(/<details(?![^>]*(?:\bopen\b|original-source))([^>]*)>/g,"<details$1 open>").replace(/<img\b[^>]*>/g,"")+'<p>Historical scores and unverified discovery leads are distinct. No live company audit was performed. Relative links require the companion project files.</p></body></html>',"text/html","html");});
$("company-print").addEventListener("click",()=>{if(!current)return;const node=$("company-result"),previous=[...node.childNodes];node.innerHTML=report(current);node.querySelectorAll('details').forEach(d=>d.open=true);try{window.print();}finally{node.replaceChildren(...previous);}});
$("coverage-content").innerHTML+='<p><a href="scoring-expansion-report.html">December scoring expansion report</a> · <a href="deep-review-progress.json" download>Current research queue</a></p>';
$("coverage-content").innerHTML+=coverageMetrics(P,'S&P 500')+(T?coverageMetrics(T,'TSX'):'')+(Q?coverageMetrics(Q,'CSI 300')+coverageMetrics({companies:[...P.companies,...Q.companies]},'Combined indices'):'')+'<p class="meta"><a href="deep-review-report.html">Extended research report and queue</a>. Eligibility records an attributable AI claim, not proof it is true. N/A is scoped to the sources searched. Research completion counts the documented December protocol, not every older saved screen. Unknown or missing evidence never becomes 100. Market reviews preserve prior scores alongside reassessments. The selected company’s JSON and HTML reports include the version 2 calculation.</p>';
populate();initializeFilters();
const initialQuery=new URLSearchParams(location.search).get('company');
if(initialQuery){const found=D.search(visible,initialQuery);const exact=found.filter(c=>[c.company,...c.symbols,...(c.aliases||[])].some(n=>String(n).toLowerCase()===initialQuery.toLowerCase()));
 const selected=exact.length===1?exact[0]:found.length===1?found[0]:null;
 if(selected){search.value=selected.company;analyze(selected);}else{search.value=initialQuery;showSuggestions();}results();}
})();
