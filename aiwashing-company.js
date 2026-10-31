(function(){
"use strict";
const S=globalThis.AICompanyScreening,D=globalThis.AICompanyData,H=globalThis.AIReview,$=id=>document.getElementById(id),e=H.escapeHTML;
let current=null;
function sourceLink(s){const url=H.safeURL(s.url);return url?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(s.title)+'</a>':e(s.title);}
function render(a){
return '<div class="panel"><h3>'+e(a.company)+'</h3><p class="assessment-meta">'+e(a.industry)+" · "+e(a.market)+" · "+e(a.country)+'</p><div class="score-layout"><div class="score-box"><strong>Overall screening score</strong><div class="score-number">'+a.score+'<small> / 100</small></div><span class="badge">'+(a.conditionalScore?"Conditional score":"Historical claim score")+'</span><p>Higher = fewer concerns in the reviewed claim.</p><div class="score-track" role="meter" aria-label="Historical claim screening score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+a.score+'" aria-valuetext="'+a.score+' out of 100; '+e(a.extent)+' concern; '+(a.conditionalScore?"conditional on the described gap":"historical record")+'"><div class="score-fill" style="width:'+a.score+'%"></div></div><div class="score-axis"><span>0 · Fundamental gap</span><span>100 · No concerns</span></div></div><div><h3>Does the record indicate AI washing?</h3><p><strong>'+e(a.evidence.label)+'</strong></p><p>'+e(a.evidence.explanation)+'</p><h3>To what extent?</h3><p><strong>'+e(a.extent)+'</strong> — '+e(a.extentDefinition)+'</p>'+(a.conditionalScore?'<p class="note warning">The score describes the concern if the reported gap is accurate. It is not a finding that this company committed AI washing.</p>':'')+'</div></div></div>'+
'<div class="panel"><h3>What type?</h3><div class="type-list">'+a.types.map(t=>'<span>'+e(t.name)+'</span>').join("")+'</div><ul>'+a.types.map(t=>'<li><strong>'+e(t.name)+':</strong> '+e(t.description)+'</li>').join("")+'</ul><p class="score-rationale">'+e(a.rationale)+'</p></div>'+
'<div class="panel"><h3>Claim versus documented evidence</h3><div class="comparison"><div><strong>Claim</strong>'+e(a.claim)+'</div><div><strong>What the cited record says</strong>'+e(a.outcome)+'</div></div><h3>Company response, corrections and limits</h3><p>'+e(a.limitations)+'</p><p><strong>Evidence status:</strong> '+e(a.evidenceStatus)+'</p><p class="assessment-meta">Source event: '+e(a.sourceDate)+' · '+e(a.dateBasis)+'<br>Underlying record reviewed: '+e(a.sourceReviewDate)+' · Scoring profile reviewed: '+e(a.scoringReviewDate)+'</p></div>'+
'<div class="panel"><h3>Why this score?</h3><p class="mono">'+e(a.calculation)+'</p><p>The '+e(a.extent.toLowerCase())+' extent category is an editorial mapping of this claim–evidence gap to the published rubric. It is not a measured percentage of misconduct.</p><p>'+e(a.interpretation)+'</p><h3>Sources</h3><ul class="source-list">'+a.sources.map(s=>'<li>'+sourceLink(s)+'</li>').join("")+'</ul><p><a href="aiwashingcases.html#'+e(a.caseId)+'">Read the full case record '+e(a.caseId)+'</a> · <a href="aiwashing-company-methodology.md">Scoring methodology</a></p></div>';
}
function clear(){current=null;$("company-result").innerHTML="";$("company-result-section").hidden=true;}
function populate(){
const list=S.selectCompanies(D,$("company-market").value);
$("company-choice").innerHTML='<option value="">Select a company</option>';
for(const c of list){const o=document.createElement("option");o.value=c.id;o.textContent=c.company+" ("+c.id+")";$("company-choice").append(o);}
$("company-count").textContent=list.length+" of "+D.companies.length+" companies and operations available.";
clear();$("company-status").textContent="Choose a company to analyse its saved evidence.";
}
function analyze(focus=false){
const c=D.companies.find(x=>x.id===$("company-choice").value);
if(!c){clear();$("company-status").textContent="Select a company first.";return;}
try{current={...S.assess(c),evidenceSnapshot:D.evidenceSnapshot,generatedAt:new Date().toISOString()};
$("company-result").innerHTML=render(current);$("company-result-section").hidden=false;
$("company-status").textContent=c.company+": "+current.score+"/100; "+current.extent.toLowerCase()+" extent. "+(current.conditionalScore?"Conditional score; evidence remains disputed or unresolved.":"Historical claim assessment.");
if(focus){$("company-result-title").focus();$("company-result-section").scrollIntoView({behavior:"auto"});}
}catch(err){clear();$("company-status").textContent="No score available: "+err.message;}
}
$("company-market").addEventListener("change",populate);
$("company-choice").addEventListener("change",()=>analyze(false));
$("company-analyze").addEventListener("click",()=>analyze(true));
function download(text,type,ext){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");a.href=url;a.download="ai-company-assessment-"+current.caseId+"."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("company-json").addEventListener("click",()=>{if(current)download(JSON.stringify(current,null,2),"application/json","json");});
$("company-html").addEventListener("click",()=>{if(!current)return;const css="body{max-width:1050px;margin:auto;padding:28px;font:16px/1.6 system-ui;color:#182c3a}.panel{border:1px solid #ccd7df;padding:22px;margin:18px 0}.score-number{font-size:64px;font-weight:bold}.score-number small{font-size:20px}.badge{background:#fff0d7;padding:6px}.comparison{display:grid;grid-template-columns:1fr 1fr;gap:20px}.comparison strong{display:block}.score-track{background:#dce7ed;height:16px}.score-fill{height:100%;background:#145b89}.score-axis{display:flex;justify-content:space-between}.type-list span{display:inline-block;padding:6px;background:#e7eff5;margin:4px}p,li{overflow-wrap:anywhere}@media(max-width:650px){.comparison{display:block}}";
download('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(current.company)+' — AI claim screening</title><style>'+css+'</style></head><body><h1>Company AI-washing screening</h1><p>Generated '+e(current.generatedAt)+" · Evidence snapshot "+e(current.evidenceSnapshot)+" · Rubric "+e(current.rubricVersion)+'</p>'+render(current)+'<p>Saved evidence assessment; no live company scan. Companion case and methodology links need the project files in the same folder.</p></body></html>',"text/html","html");});
$("company-print").addEventListener("click",()=>{if(current)window.print();});
$("company-rubric").innerHTML=S.LEVELS.map(l=>'<tr><th scope="row">'+(100-l.deduction)+'</th><td>'+e(l.name)+'</td><td>'+e(l.definition)+'</td></tr>').join("");
populate();
})();
