(function(){
"use strict";
const D=globalThis.ScreeningDirectory,S=globalThis.AICompanyScreening,C=globalThis.AICompanyData,P=globalThis.SP500Data,Q=globalThis.CSI300Data,T=globalThis.TSXData,H=globalThis.AIReview,$=id=>document.getElementById(id),e=H.escapeHTML;
let current=null,visible=[];
const V=globalThis.ResearchVisuals,L=globalThis.CompanyLogos;
function link(title,url){const safe=H.safeURL(url);return safe?'<a href="'+e(safe)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a>':e(title);}
function sources(list){return '<ul class="source-list">'+list.map(s=>'<li>'+link(s.title,s.url)+(s.source_type||s.accessed_on?'<small>'+e(s.source_type||'Source')+(s.published_on?' · Published '+e(s.published_on):'')+(s.accessed_on?' · Accessed '+e(s.accessed_on):'')+'</small>':'')+(s.review_basis?'<small>'+e(s.review_basis)+'</small>':'')+'</li>').join("")+'</ul>';}
function discovery(a){
const r=a.research,claims=a.primaryClaims,related=a.relatedEvidence;
let content="";
if(claims.length)content+='<h3>Company AI claims</h3>'+claims.map(c=>'<div class="evidence-callout"><p><strong>'+link(c.title,c.url)+'</strong></p><p>'+e(c.claim)+'</p><p class="meta">'+e(c.limits)+'</p><p class="meta">Company statement · '+e(c.published_on||"Publication date not supplied")+' · Reviewed '+e(c.reviewed_on)+'</p></div>').join("");
if(related.length)content+='<h3>Related regulatory and legal evidence</h3>'+related.map(r=>'<div class="evidence-callout"><p><strong>'+link(r.title,r.url)+'</strong> · '+e(r.date)+'</p><p>'+e(r.summary)+'</p><p class="meta">'+e(r.limits)+'</p></div>').join("");
if(r){
if(r.web_discovery){const w=r.web_discovery;content+='<h3>Web search candidates · not verified</h3><p class="meta">Searched '+e(w.searched_on||'Date not recorded')+'. These links have not been reviewed or matched to the issuer. They do not affect the score.</p>';if(w.leads?.length)content+=sources(w.leads);else content+='<p>No usable candidates were saved. This is not a finding of no AI activity.</p>';if(w.error)content+='<p class="meta">Search limitation: '+e(w.error)+'</p>';if(w.query)content+='<p class="meta">Query: '+e(w.query)+'</p>';}
content+='<h3>Public filings</h3>';
if(r.annual_filing){const f=r.annual_filing;content+='<p>'+link(f.title+' · '+f.date,f.url)+'</p><p class="meta">Identified through '+link(f.provider||"SEC submissions metadata",f.metadata_source)+'. Full filing text was not reviewed by this collector.</p>';}
else content+='<p class="meta">No annual filing has been collected for this record.</p>';
const f=r.filing_ai_search;
if(f?.status==="collected")content+='<p>'+e(f.matched_filings??0)+' annual-filing search matches for “artificial intelligence” in the 2025–2026 search window. '+link("View source query",f.source)+'.</p><p class="meta">Matches may be risk disclosures or other references, not marketing claims. The count is not a risk score.</p>';
else content+='<p class="meta">'+(r.filing_ai_search?.interpretation?e(r.filing_ai_search.interpretation):'Filing keyword search was unavailable. No inference about AI use is made.')+'</p>';
content+='<h3>News leads · not verified findings</h3>';
if(r.news?.length)content+='<ul class="source-list">'+r.news.map(n=>'<li>'+link(n.title,n.url)+'<small>'+e(n.publisher||"Publisher not supplied")+" · "+e(n.date)+'</small></li>').join("")+'</ul><p class="meta">Discovered by a company-name query. Article content and entity matches have not been independently verified.</p>';
else content+='<p class="meta">'+(r.news_status==="collected"?"No news leads were returned by this query. This does not establish absence of AI washing.":"News collection was unavailable.")+'</p>';
if(r.errors?.length)content+='<h3>Collection limitations</h3><ul>'+r.errors.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>';
content+='<p class="meta">Collected '+e(r.collected_on)+'. No fresh web request is made when you select a company.</p>';
}
return content||'<p>No additional source collection is attached to this record.</p>';
}
function eligibilityNote(a){const x=a.eligibility;if(!x)return '';return '<p><strong>Eligibility:</strong> '+e(a.screeningStatus.replace(/_/g,' '))+'. '+e(x.reason)+'</p><p class="meta">Research protocol: '+e(a.protocolStatus.replace(/_/g,' '))+'. '+e(x.review_basis||'')+'</p>'+sources(x.source_refs||[]);}
function coverageMetrics(data,label){const x=D.coverage(data),pct=n=>n===null?'Not established':n.toFixed(1)+'%';return '<section><h3>'+e(label)+' eligibility and assessment coverage</h3><p><strong>'+pct(x.overallCoverage)+'</strong> overall scored ('+x.scored+'/'+x.companies+'); <strong>'+pct(x.eligibleCoverage)+'</strong> of identified eligible companies scored ('+x.scored+'/'+x.eligible+').</p><p>Eligibility determined: '+x.eligibilityDetermined+'/'+x.companies+' ('+pct(x.eligibilityCoverage)+'). Defined research protocol completed: '+x.protocolComplete+'/'+x.companies+' ('+pct(x.researchCompletionCoverage)+').</p><p>'+x.insufficient+' eligible but insufficient evidence; '+x.notApplicable+' not applicable within reviewed scope; '+x.pending+' pending eligibility review.</p></section>';}
function render(a){
if(a.review)return renderReview(a);
const h=a.historical;
const title=h?h.evidence.label:a.assessment;
let html='<article class="result-card"><div class="result-heading"><div class="company-identity">'+L.html(a.id,a.company)+'<div><h2 id="result-title" tabindex="-1">'+e(a.company)+(a.nameZh?' · '+e(a.nameZh):'')+'</h2><p class="meta">'+e(a.collection)+" · "+e(a.symbols.join(" / "))+(a.symbols.length?" · ":"")+e(a.sector||a.industry)+'</p></div></div><span class="status-tag">'+(h?"Historical assessment":"Research pending")+'</span></div>';
html+=V.dashboard(a)+eligibilityNote(a);
if(h)html+='<details><summary>Claim, evidence and company response</summary><div><div class="compare"><div><h4>Claim</h4><p>'+e(h.claim)+'</p></div><div><h4>Documented evidence</h4><p>'+e(h.outcome)+'</p></div></div><h3>Qualifications and response</h3><p>'+e(h.limitations)+'</p><p class="meta">'+e(h.evidenceStatus)+' · Source event '+e(h.sourceDate)+'<br>'+e(h.dateBasis)+'</p>'+sources(h.sources)+'<p><a href="aiwashingcases.html#'+e(h.caseId)+'">Full historical case</a></p></div></details>';
if(a.research||a.primaryClaims.length||a.relatedEvidence.length)html+='<details><summary>Collected sources and research leads</summary><div>'+discovery(a)+'</div></details>';
if(h)html+='<details><summary>Why this score?</summary><div><p>'+e(h.calculation)+'</p><p>'+e(h.extentDefinition)+'</p><p class="meta">'+e(h.interpretation)+'</p><p><a href="aiwashinginfo.html#scores">Score guide</a> · <a href="aiwashing-company-methodology.md">Full methodology</a></p></div></details>';
return html+'</article>';
}
function renderReview(a){
const r=a.review,h=a.historical;
const cited=ids=>sources((r.sources||[]).filter(s=>(ids||[]).includes(s.id)));
let html='<article class="result-card"><div class="result-heading"><div class="company-identity">'+L.html(a.id,a.company)+'<div><h2 id="result-title" tabindex="-1">'+e(a.company)+(a.nameZh?' · '+e(a.nameZh):'')+'</h2><p class="meta">'+e(a.collection)+" · "+e(a.symbols.join(" / "))+' · '+e(a.sector)+'</p></div></div><span class="status-tag">Reviewed '+e(r.reviewed_on)+'</span></div>';
html+=V.dashboard(a)+eligibilityNote(a);
if(r.business_summary)html+='<p><strong>What the company does:</strong> '+e(r.business_summary)+'</p>';
html+='<p><strong>Review scope:</strong> '+e(r.scope)+'</p>';
if(r.exclusion_note)html+='<p class="evidence-callout">'+e(r.exclusion_note)+' This does not establish that the company never uses AI.</p>';
if(r.follow_up){
const f=r.follow_up,labels={external_evidence_needed:'Additional evidence needed',monitoring_contested_record:'Contested evidence under monitoring',resolved_in_scope:'Question resolved within review scope'};
html+='<details><summary>Follow-up review · '+e(f.reviewed_on)+'</summary><div><p><strong>'+e(labels[f.disposition]||f.disposition)+'</strong></p><p class="meta">An additional research pass is complete. This does not mean all evidence gaps are resolved.</p><h4>Checks completed</h4><ul>'+f.checks.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>';
if(f.remaining_questions?.length)html+='<h4>Evidence still needed</h4><ul>'+f.remaining_questions.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>';
html+=cited(f.source_ids)+'</div></details>';
}
for(const [i,c] of (r.claims||[]).entries()){
html+='<details id="review-claim-'+i+'"'+(i===0?' open':'')+'><summary>Claim '+(i+1)+' · '+(c.score===null?'Unscored':e(c.score)+'/100')+' · '+e(c.confidence)+' confidence</summary><div><div class="compare"><div><h4>Public claim</h4><p>'+e(c.claim)+'</p>'+cited(c.source_ids)+'</div><div><h4>Evidence and outcome</h4><p>'+e(c.evidence)+'</p>'+cited(c.evidence_source_ids)+'</div></div><h4>Score reasoning</h4><p>'+e(c.reasoning)+'</p><p><strong>Concern types:</strong> '+e(c.types?.length?c.types.join(', '):'None established in this claim review')+'</p><p class="meta">'+e(c.evidence_status)+(c.conditional?' · Conditional allegation':'')+'</p><p class="meta">'+e(c.limitations)+'</p></div></details>';
}
if(h)html+='<details><summary>Retained historical concern · '+h.score+'/100</summary><div><p>'+e(h.claim)+'</p><p>'+e(h.outcome)+'</p><p>'+e(h.rationale)+'</p><p class="meta">'+e(h.evidenceStatus)+' · '+e(h.sourceDate)+'</p><p>'+e(h.limitations)+'</p>'+sources(h.sources)+'</div></details>';
html+='<details><summary>Coverage, limitations and search record</summary><div><p>'+e(r.limitations)+'</p><p>'+a.assessedClaims+' of '+r.claims.length+' reviewed claims have scores. Unreviewed products and internal systems remain outside this assessment.</p><ul>'+r.searches.map(q=>'<li>'+e(q)+'</li>').join('')+'</ul>'+sources(r.sources)+'<p><a href="'+(a.collection==='CSI 300'?'csi300-research-methodology.md':a.collection==='TSX'?'tsx-research-methodology.md':'sp500-research-methodology.md')+'">Research and scoring method</a></p></div></details>';
html+='<details><summary>Additional discovery leads · not scored</summary><div>'+discovery(a)+'</div></details></article>';
return html;
}
function clear(){current=null;$("company-result").innerHTML="";$("company-result-section").hidden=true;$("empty-state").hidden=false;}
function populate(){
visible=D.entries("all",C,P,Q,T);
$("directory-count").textContent=visible.length+" companies · S&P 500: "+P.as_of+" · CSI 300: "+(Q?.as_of||"unavailable")+(T?" · TSX: "+T.as_of:"");
clear();$("company-status").textContent="";
}
function analyze(entry){
if(!entry){clear();$("company-status").textContent="";return;}
current={...D.assess(entry,C,S),membershipAsOf:entry.kind==="sp500"?P.as_of:entry.kind==="tsx"?T?.as_of:Q?.as_of,generatedAt:new Date().toISOString()};
$("company-result").innerHTML=render(current);L.mount($("company-result"));$("company-result-section").hidden=false;$("empty-state").hidden=true;
$("company-status").textContent=current.company+" selected. "+(current.score===null?current.assessment:"Reviewed evidence score "+current.score+" out of 100.");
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
function showSuggestions(){
const query=normalize(search.value);
if(!query){matches=[];suggestions.innerHTML='';closeSuggestions();$("company-search-status").textContent='';return;}
const found=D.filter(D.search(visible,query),$("company-status-filter")?.value||"all",$("company-sort")?.value||"relevance");
matches=found.slice(0,10);active=-1;
suggestions.innerHTML=matches.length?matches.map((c,i)=>'<li id="company-option-'+i+'" role="option" aria-selected="false" data-index="'+i+'"><span class="suggestion-identity">'+L.html(c.id,c.company)+'<span>'+e(c.company)+(c.name_zh?' · '+e(c.name_zh):'')+'</span></span><small>'+e(c.symbols.join(' / '))+' · '+(c.kind==='csi300'?'CSI 300':c.kind==='tsx'?'TSX':'S&P 500')+'</small></li>').join(''):'<li class="no-company-match">No matching companies. Try another name or ticker.</li>';
L.mount(suggestions);
suggestions.hidden=false;search.setAttribute('aria-expanded','true');search.removeAttribute('aria-activedescendant');
$("company-search-status").textContent=found.length?(found.length+' matching companies. Showing '+matches.length+'.'):'No matching companies.';
}
function choose(index){
const entry=matches[index];if(!entry)return;
search.value=entry.company;closeSuggestions();$("company-search-status").textContent='';analyze(entry);
}
search.addEventListener('input',()=>{clear();$("company-status").textContent='';showSuggestions();});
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
$("coverage-content").innerHTML='<h3>S&amp;P 500 · United States</h3><div class="coverage-grid"><div><strong>'+c.companies+'</strong>companies in the roster</div><div><strong>'+c.collected+'</strong>collection records</div><div><strong>'+reviewedCoverage.reviewed+'</strong>scoped company screens saved</div></div><p class="meta">Roster: '+e(P.as_of)+' · Holdings cross-check: '+e(P.holdings_as_of)+'</p><p>Collected '+c.sec_metadata+' SEC metadata responses, '+c.sec_search+' filing-search responses and '+c.news_feeds+' news feeds. '+c.primary_claims+' companies also have manually reviewed primary AI claims. '+c.with_errors+' company records include a collection error.</p><p>'+reviewedCoverage.reviewed+' scoped company screens saved; '+reviewedCoverage.scored+' have a scored claim or historical assessment; '+reviewedCoverage.unscored+' remain unscored. '+reviewedCoverage.excluded+' have no relevant claim found within their reviewed scope. These are bounded public-source screens, not exhaustive audits. '+(c.follow_up||0)+' records require follow-up for limited, unresolved or conditional evidence.</p>'+sources(P.roster_sources)+'<p><a href="sp500-research-methodology.md">Collection method</a> · <a href="sp500-screening-data.json" download>Download research data</a> · <a href="company-review-progress.json" download>Coverage and follow-up queue</a></p>';
$("coverage-content").innerHTML+='<p><strong>Follow-up progress:</strong> '+(c.follow_up_addressed||0)+' additional research passes saved; '+(c.follow_up_pending??c.follow_up??0)+' still pending. Completed passes may retain questions that require company records, independent testing or later developments.</p>';
if(Q){
const q=Q.coverage,qc=D.coverage(Q);
$("coverage-content").innerHTML+='<h3>CSI 300 · China</h3><div class="coverage-grid"><div><strong>'+q.companies+'</strong>official constituents</div><div><strong>'+q.collected+'</strong>collection records</div><div><strong>'+q.reviewed+'</strong>scoped company screens saved</div></div><p class="meta">Official membership date: '+e(Q.as_of)+'</p><p>'+q.filing_metadata+' CNINFO metadata responses; '+q.annual_filings+' annual reports identified; '+q.news_feeds+' Chinese-language news feeds. '+q.with_errors+' records include collection errors. Metadata and headlines are discovery leads, not validated findings.</p><p>'+qc.scored+' scored; '+qc.unscored+' unscored; '+q.review_pending+' await an initial review. '+q.follow_up+' reviewed records retain evidence gaps or conditional concerns. No score is assigned merely because a company mentions AI or supplies AI infrastructure.</p>'+sources(Q.roster_sources)+'<p><a href="csi300-research-methodology.md">CSI research method</a> · <a href="csi300-screening-data.json" download>Download CSI research</a> · <a href="csi300-review-progress.json" download>CSI review queue</a></p>';
}
if(T){const t=T.coverage,tc=D.coverage(T);$("coverage-content").innerHTML+='<h3>TSX · Canada</h3><div class="coverage-grid"><div><strong>'+t.companies+'</strong>issuer entries in scope</div><div><strong>'+t.reviewed+'</strong>scoped evidence reviews</div><div><strong>'+t.review_pending+'</strong>await an evidence review</div></div><p class="meta">Official directory snapshot: '+e(T.as_of)+'. TSX is an exchange universe, not the S&amp;P/TSX Composite index.</p><p>'+e(T.scope)+'</p><p>'+t.collected+' complete discovery passes; '+(t.collection_attempted||0)+' issuers with a provider request; '+(t.collection_blocked||0)+' blocked before a request. '+tc.scored+' have a supported claim or retained historical score. '+tc.unscored+' are unscored. Missing evidence does not establish absence of AI use or wrongdoing.</p><p>Source collection was rate-limited. Pending records are not completed reviews. '+t.follow_up+' saved reviews retain evidence gaps.</p>'+sources(T.roster_sources)+'<p><a href="tsx-research-methodology.md">TSX method and limitations</a> · <a href="tsx-screening-data.json" download>Download TSX data</a> · <a href="tsx-review-progress.json" download>TSX review queue</a> · <a href="tsx-roster.json" download>Roster and product exclusions</a></p>';}
function download(value,type,extension){const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement("a");a.href=url;a.download="ai-screening-"+current.id+"."+extension;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
if(T?.coverage.web_search_attempted){const t=T.coverage;$("coverage-content").innerHTML+='<p><strong>Additional TSX web discovery:</strong> '+e(t.web_search_attempted)+' issuer queries attempted; '+e(t.web_search_with_leads)+' returned unverified candidates; '+e(t.web_search_errors)+' failed. These searches do not complete company reviews or change scores. <a href="tsx-web-discovery.json" download>Download search checkpoint</a>.</p>';}
$("company-json").addEventListener("click",()=>{if(current)download(JSON.stringify(current,null,2),"application/json","json");});
$("company-html").addEventListener("click",()=>{if(!current)return;const style='body{max-width:1000px;margin:30px auto;padding:20px;font:16px/1.6 system-ui;color:#172b3a}h2{font-size:28px}a{color:#155c8b}.score-tile strong{font-size:42px}.score-tile small{font-size:18px}.score-caption{display:block}.type-chip{display:inline-block;padding:5px 9px;background:#edf3f8;margin:5px}.meta{color:#526473;font-size:14px}.compare{display:grid;grid-template-columns:1fr 1fr;gap:20px}details{border-top:1px solid #ddd;padding:15px 0}li{margin-bottom:12px}p,li{overflow-wrap:anywhere}.source-list small{display:block}@media(max-width:650px){.compare{display:block}}';
download('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(current.company)+' · AI screening</title><style>'+style+V.reportStyle+'</style></head><body><h1>AI Claim Review</h1><p>Generated '+e(current.generatedAt)+'</p>'+render(current).replace(/<details(?![^>]*\bopen\b)([^>]*)>/g,"<details$1 open>").replace(/<img\b[^>]*>/g,"")+'<p>Historical scores and unverified discovery leads are distinct. No live company audit was performed. Relative links require the companion project files.</p></body></html>',"text/html","html");});
$("company-print").addEventListener("click",()=>{if(!current)return;const details=[...$("company-result").querySelectorAll("details")],before=details.map(d=>d.open);details.forEach(d=>d.open=true);try{window.print();}finally{details.forEach((d,i)=>d.open=before[i]);}});
$("coverage-content").innerHTML+='<p><a href="scoring-expansion-report.html">December scoring expansion report</a> · <a href="deep-review-progress.json" download>Current research queue</a></p>';
$("coverage-content").innerHTML+=coverageMetrics(P,'S&P 500')+(Q?coverageMetrics(Q,'CSI 300')+coverageMetrics({companies:[...P.companies,...Q.companies]},'Combined indices'):'')+'<p class="meta"><a href="deep-review-report.html">Extended research report and queue</a>. Eligibility records an attributable AI claim, not proof it is true. N/A is scoped to the sources searched. Research completion counts the documented December protocol, not every older saved screen. Unknown or missing evidence never becomes 100.</p>';
for(const id of ['company-status-filter','company-sort'])$(id)?.addEventListener('change',()=>{clear();$("company-status").textContent='';showSuggestions();});
populate();
const initialQuery=new URLSearchParams(location.search).get('company');
if(initialQuery){const found=D.search(visible,initialQuery);if(found.length===1){search.value=found[0].company;analyze(found[0]);}else{search.value=initialQuery;showSuggestions();}}
})();
