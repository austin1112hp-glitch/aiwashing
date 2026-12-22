(function(){
"use strict";
const A=globalThis.AIReview, catalog=globalThis.CaseRelease, $=id=>document.getElementById(id), e=A.escapeHTML;
let claims=[], lastReport=null;
const fields={company:"company",industry:"industry",jurisdiction:"jurisdiction",reviewer:"reviewer",claimDate:"claim-date",claimSource:"claim-source",claimText:"claim-text",impact:"impact",context:"context"};
function message(s){$("message").textContent=s;}
function stale(){if(lastReport){$("stale").hidden=false;["export-json","export-report","print-report"].forEach(id=>$(id).disabled=true);}}
function read(){const r={};Object.entries(fields).forEach(([key,id])=>r[key]=$(id).value.trim());r.claims=JSON.parse(JSON.stringify(claims));return r;}
function fill(r){Object.entries(fields).forEach(([key,id])=>$(id).value=r[key]|| (key==="impact"?"unspecified":""));claims=r.claims||[];lastReport=null;$("report-section").hidden=true;$("report").innerHTML="";$("stale").hidden=true;renderClaims();}
function options(items,current){return items.map(([v,t])=>'<option value="'+e(v)+'"'+(v===current?" selected":"")+">"+e(t)+"</option>").join("");}
function text(label,key,value,rows=3){return '<label>'+e(label)+'<textarea data-key="'+key+'" maxlength="10000" rows="'+rows+'">'+e(value)+'</textarea></label>';}
function input(label,key,value,type="text"){return '<label>'+e(label)+'<input data-key="'+key+'" type="'+type+'"'+(type==="number"?' step="any"':"")+' maxlength="2000" value="'+e(value)+'"></label>';}
function select(label,key,items,value){return '<label>'+e(label)+'<select data-key="'+key+'">'+options(items,value)+'</select></label>';}
function link(ref){const url=A.safeURL(ref);return url?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(ref)+'</a>':e(ref||"Not recorded");}
function renderClaims(){
$("claim-help").textContent=claims.length?claims.length+" claims. Confirm the wording and rule categories, then record evidence for each.":"Identify claims above, or add one manually.";
$("claim-list").innerHTML=claims.map(c=>'<article class="claim-card" data-id="'+e(c.id)+'"><div class="claim-head"><h3>'+e(c.id)+' · Claim under review</h3><button type="button" data-remove="'+e(c.id)+'">Remove</button></div>'+
text("Exact claim / research paraphrase","text",c.text)+
'<p class="muted">'+e(c.origin==="extracted"?"Extracted from supplied text; offsets "+c.start+"–"+c.end+". Editing the wording makes this a reviewer-edited claim.":c.origin==="case"?"Case-library paraphrase. Check the original source before quoting.":"Reviewer-entered or imported wording; confirm against the original source.")+'</p>'+
(c.qualifiers?'<p class="note warning">Qualification or negation detected. Preserve the full context; this may be a legitimate qualified claim.</p>':"")+
'<div class="rule-tags" role="group" aria-label="Review categories for '+e(c.id)+'">'+A.RULES.map(r=>'<label><input type="checkbox" data-rule="'+r.id+'"'+(c.rules.includes(r.id)?" checked":"")+'>'+e(r.title)+'</label>').join("")+'</div>'+
'<details open><summary>Evidence and reviewer assessment</summary><div class="evidence-form">'+
select("Evidence relationship (reviewer decision)","relation",[["unreviewed","Not reviewed"],["missing","Evidence unavailable / requested"],["supports","Supports this claim"],["contradicts","Contradicts this claim"],["mixed","Mixed or disputed evidence"],["not-applicable","Outside reviewed scope"]],c.relation)+
text("Evidence excerpt / observed output","evidence",c.evidence)+
'<div class="grid">'+input("Evidence source URL or document ID + page","source",c.source)+input("Evidence date","evidenceDate",c.evidenceDate,"date")+
select("Source type","sourceType",[["unknown","Not assessed"],["company","Company material"],["regulator","Regulator document"],["court","Court document"],["independent","Independent evaluation"],["journalism","Journalism"],["complaint","Complaint / tip"]],c.sourceType)+
select("Procedural / evidence status","status",[["unknown","Not assessed"],["allegation","Allegation"],["settlement","Settlement (no finding assumed)"],["finding","Finding in the cited record"],["test","Test / evaluation"],["response","Company response"]],c.status)+'</div>'+
'<label><input type="checkbox" data-key="matched"'+(c.matched?" checked":"")+'>I checked that this source supports my assessment of the same claim, product version, users and conditions.</label>'+
text("Scope check / why excluded, if applicable","scopeNote",c.scopeNote,2)+
'<div class="grid">'+text("Counterevidence or alternative explanation","counterevidence",c.counterevidence,2)+text("Company response, correction or limitations","response",c.response,2)+'</div>'+input("Company response source / document reference","responseSource",c.responseSource)+
'</div></details><details><summary>Optional: compare measured numbers</summary><p>Enter comparable measurements only. Do not substitute fines, funding, valuations or losses for product output. Ranges and “up to” claims may not be comparable to averages.</p><div class="grid">'+input("Claimed value","numeric.claimed",c.numeric.claimed,"number")+input("Observed value","numeric.observed",c.numeric.observed,"number")+input("Unit (use % for percentage measurements)","numeric.unit",c.numeric.unit)+select("Better performance means","numeric.direction",[["higher","Higher value"],["lower","Lower value"]],c.numeric.direction)+'</div>'+text("Metric definition, sample, conditions and comparison limits","numeric.context",c.numeric.context,2)+'<label><input type="checkbox" data-key="numeric.comparable"'+(c.numeric.comparable?" checked":"")+'>I verified the same metric, unit, denominator, product scope and relevant conditions on both sides.</label></details></article>').join("");
}
$("claim-list").addEventListener("input",ev=>{
const el=ev.target, card=el.closest("[data-id]");if(!card)return;
const c=claims.find(x=>x.id===card.dataset.id);if(!c)return;
if(el.dataset.rule){c.rules=[...card.querySelectorAll("[data-rule]:checked")].map(x=>x.dataset.rule);}
if(el.dataset.key){const k=el.dataset.key, value=el.type==="checkbox"?el.checked:el.value;
if(k.startsWith("numeric."))c.numeric[k.slice(8)]=value;else c[k]=value;
if(k==="text"){c.origin="edited";c.start=null;c.end=null;c.qualifiers=/\b(?:not|never|may|might|pilot|beta|human review|up to)\b/i.test(c.text);}}
stale();
});
$("claim-list").addEventListener("click",ev=>{const btn=ev.target.closest("[data-remove]");if(!btn)return;claims=claims.filter(c=>c.id!==btn.dataset.remove);renderClaims();stale();});
Object.values(fields).forEach(id=>$(id).addEventListener("input",stale));
$("extract").addEventListener("click",()=>{
try{const result=A.extract($("claim-text").value);claims=result.claims;renderClaims();stale();message(claims.length+" candidate claims identified. "+(result.omitted?result.omitted+" additional candidates omitted; split this document into smaller reviews.":"Confirm qualifiers and add any missed or non-English claims manually."));}catch(err){message(err.message);}
});
$("add-claim").addEventListener("click",()=>{if(claims.length>=30){message("Maximum 30 claims. Export this review and start another.");return;}const next=Math.max(0,...claims.map(c=>Number(c.id.slice(1))||0))+1;claims.push(A.blankClaim("","C"+next));renderClaims();stale();$("claim-list").lastElementChild.querySelector("textarea").focus();});
catalog.cases.filter(c=>c.collection!=="unresolved").forEach(c=>{const o=document.createElement("option");o.value=c.id;o.textContent=c.id+" · "+c.companies.join(" / ");$("case-example").append(o);});
$("load-case").addEventListener("click",()=>{
const c=catalog.cases.find(x=>x.id===$("case-example").value&&x.collection!=="unresolved");if(!c){message("Choose a case first.");return;}
const claim=A.blankClaim(c.claim);claim.rules=A.RULES.filter(r=>r.pattern&&r.pattern.test(c.claim)).map(r=>r.id);if(!claim.rules.length)claim.rules=["manual"];
const refs=c.sources.map(id=>catalog.sources.find(s=>s.id===id));
claim.origin="case";
claim.evidence=c.evidence;
claim.source=refs.map(s=>s.title+" · "+s.url).join("\n");
claim.evidenceDate=c.dates.latest.length===10?c.dates.latest:"";
claim.response=c.response+" "+c.limits;
claim.scopeNote=c.outcome+" Verify the underlying record and dates before use.";
fill({company:c.companies.join(" / "),industry:c.industry,jurisdiction:c.jurisdiction,reviewer:$("reviewer").value,claimSource:refs[0].url,claimDate:c.dates.claim?.length===10?c.dates.claim:"",claimText:c.claim,context:"Retrospective example "+c.id+" · library v"+catalog.meta.version+". Claim date "+(c.dates.claim||"unknown")+". Latest event "+c.dates.latest+". Research paraphrase.",claims:[claim]});
message("Loaded "+c.id+". Evidence remains unreviewed; dates and source status require confirmation.");
});
$("load-transparent").addEventListener("click",()=>{
const body="Our assistant uses a third-party AI model to draft replies. Human staff review every reply before it is sent. The AI may make mistakes; we do not guarantee accuracy. Automated sending is a future plan, not an available feature.";
fill({company:"Illustrative company — transparent AI use",industry:"Customer support",jurisdiction:"Cross-jurisdiction research",claimText:body,context:"Synthetic example for testing false positives. Not an allegation about a real company.",claims:A.extract(body).claims});
message("Illustrative disclosure loaded. Language matches alone must not produce a misconduct finding.");
});
$("clear-review").addEventListener("click",()=>{fill({jurisdiction:"Cross-jurisdiction research"});$("import-review").value="";message("Review cleared. Previously downloaded exports are unchanged.");});
$("import-review").addEventListener("change",async ev=>{
const f=ev.target.files[0];if(!f)return;
try{if(f.size>1500000)throw Error("Review file must be smaller than 1.5 MB.");const clean=A.importReview(JSON.parse(await f.text()));fill(clean);message("Imported review. Confirm evidence scope and numerical comparability again before building a new report.");}catch(err){message("Import failed: "+err.message);}ev.target.value="";
});
function numericPanel(m){
if(!m.available)return '<p class="muted">Numerical comparison unavailable: '+e(m.reason)+'</p>';
let s='<p><strong>Reviewer-entered comparison:</strong> '+e(m.claimed)+" "+e(m.unit)+' claimed; '+e(m.observed)+" "+e(m.unit)+' observed. '+(m.shortfall?'Shortfall: ':'No shortfall in the selected direction; signed gap: ')+e(m.gap)+" "+e(m.gapUnit)+'.</p>';
if(m.claimed>=0&&m.observed>=0){const max=m.unit==="%"?100:Math.max(m.claimed,m.observed,1);s+='<div aria-label="Comparison on a common scale"><small>Shared scale: 0 to '+e(max)+" "+e(m.unit)+'</small><span>Claimed: '+e(m.claimed)+'</span><div class="track"><div class="fill" style="width:'+Math.min(100,m.claimed/max*100)+'%"></div></div><span>Observed: '+e(m.observed)+'</span><div class="track"><div class="fill observed" style="width:'+Math.min(100,m.observed/max*100)+'%"></div></div></div>';}
return s+'<p class="muted">Comparison context: '+e(m.context)+'</p>';
}
function renderReport(report){
const r=report.review,s=report.summary;
return '<p><strong>'+e(r.company)+'</strong> · '+e(r.industry||"Industry not recorded")+'</p><p>Markets: '+e(r.jurisdiction||"Not recorded")+" · Reviewer: "+e(r.reviewer||"Not identified")+'</p><p>Generated '+e(report.generatedAt)+" · Rules "+e(report.rulesVersion)+'</p><div class="note"><strong>Review queue: '+e(s.queue)+'</strong><br>Potential impact: '+e(s.impact)+'. This is reviewer-guided triage, not a misconduct score.</div><div class="grid three"><div class="stat"><b>'+s.documentedContradictions+'</b>Documented contradictions</div><div class="stat"><b>'+s.disputed+'</b>Disputed / alleged conflicts</div><div class="stat"><b>'+s.evidenceGaps+'</b>Explicit evidence gaps</div></div><p>'+s.claims+" claims total; "+s.unreviewed+" unreviewed; "+s.supported+' with support recorded. Verification issues and scope exclusions appear below.</p><p>Claim publication date: '+e(r.claimDate||"Unknown")+'<br>Claim source: '+link(r.claimSource)+'</p><p>Context: '+e(r.context||"Not recorded")+'</p><div class="note warning">'+e(report.notice)+'</div>'+
[...report.results].sort((a,b)=>b.priority-a.priority).map(result=>{
const c=r.claims.find(x=>x.id===result.id);
return '<article class="result '+(result.priority>=4?"high":result.priority>=2?"medium":"low")+'"><h3>'+e(c.id)+" · "+e(result.state)+'</h3><p>'+e(result.reason)+'</p><div class="comparison"><div><strong>Claim / representation</strong>'+e(c.text)+'</div><div><strong>Evidence entered by reviewer</strong>'+e(c.evidence||"No evidence recorded.")+'</div></div><p><strong>Source:</strong> '+link(c.source)+'<br>Type: '+e(c.sourceType)+" · Status: "+e(c.status)+" · Date: "+e(c.evidenceDate||"Unknown")+'<br>Scope match confirmed: '+(c.matched?"Yes, by reviewer":"No")+'</p><p><strong>Scope explanation:</strong> '+e(c.scopeNote||"Not recorded")+'</p><p><strong>Counterevidence:</strong> '+e(c.counterevidence||"Not recorded")+'<br><strong>Company response / limitations:</strong> '+e(c.response||"Not recorded")+'<br>Response source: '+link(c.responseSource)+'</p>'+numericPanel(result.measurement)+
(result.notes.length?'<h4>Interpretation notes</h4><ul>'+result.notes.map(n=>"<li>"+e(n)+"</li>").join("")+"</ul>":"")+
(result.gaps.length?'<h4>Outstanding evidence checks</h4><ul>'+result.gaps.map(n=>"<li>"+e(n)+"</li>").join("")+"</ul>":"")+
'<h4>Targeted document requests</h4><ul>'+result.questions.map(q=>"<li>"+e(q)+"</li>").join("")+'</ul><p><strong>Pattern references, not proof about this company:</strong> '+[...new Set(c.rules.flatMap(id=>A.RULES.find(x=>x.id===id)?.cases||[]))].map(id=>'<a href="aiwashingcases.html#'+id+'">'+id+'</a>').join(", ")+'</p></article>';
}).join("");
}
$("analyze").addEventListener("click",()=>{
const r=read();if(!r.company){message("Enter the company or entity name.");$("company").focus();return;}
if(!claims.length||claims.some(c=>!c.text.trim())){message("Add at least one claim and fill or remove any empty claims.");return;}
lastReport=A.analyze(r);$("report").innerHTML=renderReport(lastReport);$("report-section").hidden=false;$("stale").hidden=true;["export-json","export-report","print-report"].forEach(id=>$(id).disabled=false);$("report-title").focus();$("report-section").scrollIntoView({behavior:"auto"});message("Report built. Review the evidence and outstanding questions before use.");
});
function download(content,type,ext){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ai-claim-review."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("export-json").addEventListener("click",()=>{if(lastReport&&!$("stale").hidden)return;if(lastReport)download(JSON.stringify(lastReport,null,2),"application/json","json");});
$("export-report").addEventListener("click",()=>{
if(!lastReport||!$("stale").hidden)return;
const style="body{max-width:1000px;margin:30px auto;padding:20px;font:16px/1.6 system-ui;color:#182c3a}article{border-top:2px solid #ccd7df;padding:20px 0}a{color:#145b89}p,li{overflow-wrap:anywhere}.comparison{display:grid;grid-template-columns:1fr 1fr;gap:20px}.comparison strong{display:block}.note{background:#eef4f7;padding:16px}.grid{display:flex;gap:30px}.stat b{font-size:24px;display:block}.track{height:18px;background:#e4eaf0}.fill{height:100%;background:#145b89}.observed{background:#28745d}@media(max-width:650px){.comparison{display:block}}";
download('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI claim review — '+e(lastReport.review.company)+'</title><style>'+style+'</style></head><body><h1>AI claim evidence review</h1>'+renderReport(lastReport)+'<p>Historical case links require the companion aiwashingcases.html file in the same directory. This report is editable and is not an authenticated audit log.</p></body></html>',"text/html","html");
});
$("print-report").addEventListener("click",()=>{if(lastReport&&$("stale").hidden)window.print();});
$("rules-list").innerHTML=A.RULES.filter(r=>r.id!=="manual").map(r=>'<details><summary>'+e(r.title)+'</summary><p>'+e(r.question)+'</p><p>Pattern examples: '+r.cases.map(id=>'<a href="aiwashingcases.html#'+id+'">'+id+'</a>').join(", ")+'</p></details>').join("");
renderClaims();
})();
