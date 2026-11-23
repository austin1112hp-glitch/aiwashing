(function(){
"use strict";
const D=globalThis.ScreeningDirectory,S=globalThis.AICompanyScreening,C=globalThis.AICompanyData,P=globalThis.SP500Data,H=globalThis.AIReview,$=id=>document.getElementById(id),e=H.escapeHTML;
let current=null,visible=[];
function link(title,url){const safe=H.safeURL(url);return safe?'<a href="'+e(safe)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a>':e(title);}
function sources(list){return '<ul class="source-list">'+list.map(s=>'<li>'+link(s.title,s.url)+'</li>').join("")+'</ul>';}
function discovery(a){
const r=a.research,claims=a.primaryClaims,related=a.relatedEvidence;
let content="";
if(claims.length)content+='<h3>Company AI claims</h3>'+claims.map(c=>'<div class="evidence-callout"><p><strong>'+link(c.title,c.url)+'</strong></p><p>'+e(c.claim)+'</p><p class="meta">'+e(c.limits)+'</p><p class="meta">Company statement · '+e(c.published_on||"Publication date not supplied")+' · Reviewed '+e(c.reviewed_on)+'</p></div>').join("");
if(related.length)content+='<h3>Related regulatory and legal evidence</h3>'+related.map(r=>'<div class="evidence-callout"><p><strong>'+link(r.title,r.url)+'</strong> · '+e(r.date)+'</p><p>'+e(r.summary)+'</p><p class="meta">'+e(r.limits)+'</p></div>').join("");
if(r){
content+='<h3>Public filings</h3>';
if(r.annual_filing){const f=r.annual_filing;content+='<p>'+link(f.title+' · '+f.date,f.url)+'</p><p class="meta">Identified through '+link("SEC submissions metadata",f.metadata_source)+'. Full filing text was not reviewed by this collector.</p>';}
else content+='<p class="meta">No annual filing was identified in the collected submissions window.</p>';
const f=r.filing_ai_search;
if(f?.status==="collected")content+='<p>'+e(f.matched_filings??0)+' annual-filing search matches for “artificial intelligence” in the 2025–2026 search window. '+link("View source query",f.source)+'.</p><p class="meta">Matches may be risk disclosures or other references, not marketing claims. The count is not a risk score.</p>';
else content+='<p class="meta">Filing keyword search was unavailable. No inference about AI use is made.</p>';
content+='<h3>News leads · not verified findings</h3>';
if(r.news?.length)content+='<ul class="source-list">'+r.news.map(n=>'<li>'+link(n.title,n.url)+'<small>'+e(n.publisher||"Publisher not supplied")+" · "+e(n.date)+'</small></li>').join("")+'</ul><p class="meta">Discovered by a company-name query. Article content and entity matches have not been independently verified.</p>';
else content+='<p class="meta">'+(r.news_status==="collected"?"No news leads were returned by this query. This does not establish absence of AI washing.":"News collection was unavailable.")+'</p>';
if(r.errors?.length)content+='<h3>Collection limitations</h3><ul>'+r.errors.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>';
content+='<p class="meta">Collected '+e(r.collected_on)+'. No fresh web request is made when you select a company.</p>';
}
return content||'<p>No additional source collection is attached to this historical case.</p>';
}
function render(a){
const h=a.historical;
const title=h?h.evidence.label:a.assessment;
let html='<article class="result-card"><div class="result-heading"><div><h2 id="result-title" tabindex="-1">'+e(a.company)+'</h2><p class="meta">'+e(a.symbols.join(" / "))+(a.symbols.length?" · ":"")+e(a.sector||a.industry)+'</p></div><span class="status-tag">'+(h?"Historical assessment":"Research pending")+'</span></div>';
html+='<div class="assessment"><div class="score-tile"><strong>'+(h?h.score+'<small> / 100</small>':"—")+'</strong><span class="score-caption">'+(h?(h.conditionalScore?"Conditional historical score":"Historical claim score"):"Not assessed")+'</span></div><div><h3>'+e(title)+'</h3><p>'+e(h?h.rationale:a.explanation)+'</p>';
if(h)html+='<p><strong>Extent:</strong> '+e(h.extent)+'</p><div>'+h.types.map(t=>'<span class="type-chip">'+e(t.name)+'</span>').join("")+'</div><p class="meta">'+(h.conditionalScore?"The score describes the concern if the reported gap is accurate. ":"")+"It concerns this historical claim, not all current company activity.</p>";
else html+='<p class="meta">No misconduct conclusion or numerical score is assigned from a search match, company statement or headline alone.</p>';
html+='</div></div>';
if(h)html+='<details><summary>Claim, evidence and company response</summary><div><div class="compare"><div><h4>Claim</h4><p>'+e(h.claim)+'</p></div><div><h4>Documented evidence</h4><p>'+e(h.outcome)+'</p></div></div><h3>Qualifications and response</h3><p>'+e(h.limitations)+'</p><p class="meta">'+e(h.evidenceStatus)+' · Source event '+e(h.sourceDate)+'<br>'+e(h.dateBasis)+'</p>'+sources(h.sources)+'<p><a href="aiwashingcases.html#'+e(h.caseId)+'">Full historical case</a></p></div></details>';
if(a.research||a.primaryClaims.length||a.relatedEvidence.length)html+='<details><summary>Collected sources and research leads</summary><div>'+discovery(a)+'</div></details>';
if(h)html+='<details><summary>Why this score?</summary><div><p>'+e(h.calculation)+'</p><p>'+e(h.extentDefinition)+'</p><p class="meta">'+e(h.interpretation)+'</p><p><a href="aiwashinginfo.html#scores">Score guide</a> · <a href="aiwashing-company-methodology.md">Full methodology</a></p></div></details>';
return html+'</article>';
}
function clear(){current=null;$("company-result").innerHTML="";$("company-result-section").hidden=true;$("empty-state").hidden=false;}
function populate(){
visible=D.entries($("collection").value,C,P);
$("company-choice").innerHTML='<option value="">Choose a company</option>';
for(const c of visible){const o=document.createElement("option");o.value=c.id;o.textContent=c.company+(c.symbols.length?" · "+c.symbols.join(" / "):"");$("company-choice").append(o);}
$("directory-count").textContent=visible.length+($("collection").value==="sp500"?" companies · roster checked "+P.as_of:" historical company / operation records");
clear();$("company-status").textContent="";
}
function analyze(){
const entry=visible.find(x=>x.id===$("company-choice").value);if(!entry){clear();$("company-status").textContent="";return;}
current={...D.assess(entry,C,S),membershipAsOf:entry.kind==="sp500"?P.as_of:null,generatedAt:new Date().toISOString()};
$("company-result").innerHTML=render(current);$("company-result-section").hidden=false;$("empty-state").hidden=true;
$("company-status").textContent=current.company+" selected. "+(current.score===null?"Evidence assessment pending.":"Historical score "+current.score+" out of 100.");
}
$("collection").addEventListener("change",populate);
$("company-choice").addEventListener("change",analyze);
$("coverage-toggle").addEventListener("click",()=>{const open=$("coverage-panel").hidden;$("coverage-panel").hidden=!open;$("coverage-toggle").setAttribute("aria-expanded",String(open));});
const c=P.coverage;
$("coverage-content").innerHTML='<div class="coverage-grid"><div><strong>'+c.companies+'</strong>companies in the roster</div><div><strong>'+c.collected+'</strong>collection records</div><div><strong>'+c.historical_links+'</strong>linked historical assessments</div></div><p class="meta">Roster: '+e(P.as_of)+' · Holdings cross-check: '+e(P.holdings_as_of)+'</p><p>Collected '+c.sec_metadata+' SEC metadata responses, '+c.sec_search+' filing-search responses and '+c.news_feeds+' news feeds. '+c.primary_claims+' companies also have manually reviewed primary AI claims. '+c.with_errors+' company records include a collection error.</p><p>Collection coverage is not completed AI-washing assessment. Most companies remain unscored.</p>'+sources(P.roster_sources)+'<p><a href="sp500-research-methodology.md">Collection method</a> · <a href="sp500-screening-data.json" download>Download research data</a></p>';
function download(value,type,extension){const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement("a");a.href=url;a.download="ai-screening-"+current.id+"."+extension;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("company-json").addEventListener("click",()=>{if(current)download(JSON.stringify(current,null,2),"application/json","json");});
$("company-html").addEventListener("click",()=>{if(!current)return;const style='body{max-width:1000px;margin:30px auto;padding:20px;font:16px/1.6 system-ui;color:#172b3a}h2{font-size:28px}a{color:#155c8b}.score-tile strong{font-size:42px}.score-tile small{font-size:18px}.score-caption{display:block}.type-chip{display:inline-block;padding:5px 9px;background:#edf3f8;margin:5px}.meta{color:#526473;font-size:14px}.compare{display:grid;grid-template-columns:1fr 1fr;gap:20px}details{border-top:1px solid #ddd;padding:15px 0}li{margin-bottom:12px}p,li{overflow-wrap:anywhere}.source-list small{display:block}@media(max-width:650px){.compare{display:block}}';
download('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(current.company)+' · AI screening</title><style>'+style+'</style></head><body><h1>AI Claim Review</h1><p>Generated '+e(current.generatedAt)+'</p>'+render(current).replaceAll("<details>","<details open>")+'<p>Historical scores and unverified discovery leads are distinct. No live company audit was performed. Relative links require the companion project files.</p></body></html>',"text/html","html");});
$("company-print").addEventListener("click",()=>{if(!current)return;const details=[...$("company-result").querySelectorAll("details")],before=details.map(d=>d.open);details.forEach(d=>d.open=true);try{window.print();}finally{details.forEach((d,i)=>d.open=before[i]);}});
populate();
})();
