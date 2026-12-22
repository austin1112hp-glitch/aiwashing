(()=>{
'use strict';
const $=id=>document.getElementById(id), E=ClaimEngine,form=$('checker'),today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const esc=x=>String(x||'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
let next=0,record;
function invalidate(){$('answer').replaceChildren();record=null;}
function source(x={}){
 const box=document.createElement('fieldset');
 box.innerHTML='<legend>Source '+(++next)+'</legend><label>Evidence passage<textarea rows="3" maxlength="4000" name="passage"></textarea></label><div class="fields"><label>Source URL<input type="url" name="url" placeholder="https://"></label><label>Publication date<input type="date" name="date" max="'+today+'"></label><label>Who provided it?<select name="source"><option value="">Unknown</option><option value="test">Independent test or study</option><option value="official">Official finding or decision</option><option value="customer">Customer implementation</option><option value="report">Independent reporting</option><option value="issuer">Company or commercial partner</option></select></label></div><label><input type="checkbox" name="matched"> Same product, version, task and population</label><label><input type="checkbox" name="metric"> Same metric, units and test conditions</label><button type="button">Remove source</button>';
 for(const [k,v] of Object.entries(x)){const f=box.elements.namedItem(k);if(f.type==='checkbox')f.checked=v;else f.value=v;}
 box.querySelector('button').onclick=()=>{box.remove();invalidate();$('another').focus();};
 $('sources').append(box);return box;
}
function reset(){next=0;$('cut').max=$('cut').value=today;$('sources').replaceChildren();$('origin').replaceChildren();$('original').value='';invalidate();}
form.onreset=()=>setTimeout(()=>{reset();source()},0);form.oninput=invalidate;
$('another').onclick=()=>source().querySelector('textarea').focus();
$('example').onclick=()=>{reset();$('claim').value='Our AI detector achieves 98% accuracy.';$('origin').textContent='Fictional demonstration. The URL is illustrative.';source({passage:'An independent test measured 72% accuracy for this detector.',date:'2025-03-01',source:'test',url:'https://example.org/demo',matched:true,metric:true});};
$('saved').onclick=()=>{reset();const c=AICompanyData.companies.find(x=>x.id==='AW011');$('claim').value='Workado AI detector — '+c.ai_claim;$('origin').innerHTML='<a href="aiwashingcases.html#AW011">Workado · complaint and order</a>. The test population differs. Leave the match boxes unchecked.';source({passage:'FTC complaint, paragraph 14. Accuracy on mixed non-academic content was at best 74.5%. Detection within AI-written non-academic text was 53.2%.',url:'https://www.ftc.gov/system/files/ftc_gov/pdf/ContentatScaleAI-Complaint.pdf',date:'2025-08-28',source:'official'});};
form.onsubmit=ev=>{
 ev.preventDefault();
 const evidence=[...form.querySelectorAll('fieldset')].map(box=>{const get=k=>box.elements.namedItem(k);return {id:box.querySelector('legend').textContent,text:get('passage').value,source:get('source').value,url:get('url').value,date:get('date').value,matched:get('matched').checked,metric:get('metric').checked};}).filter(x=>x.text.trim());
 const text=$('claim').value.trim();if(!text){$('claim').focus();return;}const cutoff=$('cut').value,results=E.analyze(text,evidence,cutoff);
 record={version:E.version,claimURL:$('original').value,cutoff,records:results.map((r,i)=>({id:'input-'+(i+1),claim:r.text,context:r.context,evidence})),results};
 $('answer').innerHTML='<h2>Automated comparison</h2><p>Check each interpretation against the original. A conflict calls for review and does not establish misconduct.</p>'+results.map(r=>'<article><span class="verdict">'+esc(E.labels[r.label])+'</span><h3>'+esc(r.text)+'</h3><p>'+esc(r.context?r.context+' · ':'')+esc(r.kind)+'</p>'+(r.possibleMechanism?'<p><strong>Possible concern</strong> · '+esc(r.possibleMechanism)+'</p>':'')+(r.checks.length?r.checks.map(x=>'<p><strong>'+esc(x.id)+' · '+esc(x.stance)+'</strong> '+esc(x.reason)+'</p>').join(''):'<p>'+(!r.checks.length&&r.label==='none'?'No specific AI task was recognized.':'No comparable evidence supplied.')+'</p>')+'<p><strong>What to ask for</strong> '+esc(r.prevention)+'</p></article>').join('')+'<button id="download">Download analysis and model inputs</button>';
 $('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));a.download='claim-check.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);};
 $('answer').focus();
};
reset();source();
})();
