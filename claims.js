(()=>{
'use strict';
const $=id=>document.getElementById(id), E=ClaimEngine,form=$('checker'),today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const esc=x=>String(x||'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
let next=0,record;
function invalidate(){$('answer').replaceChildren();record=null;}
// Each declaration belongs to a particular pairing of claim and evidence.
const confirmed=new WeakMap();
function pairing(box){
 return JSON.stringify([...form.elements].filter(el=>el.matches('textarea,select,input')&&
   (!el.closest('fieldset')||el.closest('fieldset')===box)&&(!el.name||el.type!=='checkbox'))
   .map(el=>el.type==='checkbox'?el.checked:el.value));
}
function reconsider(box,sourceEdit){
 const fields=['matched','metric','baselineMatched','coversClaimDate','narrow','sample','current'];
 if(sourceEdit)fields.push('independent','original');
 let changed=false;
 for(const name of fields){
  const field=box.elements.namedItem(name);
  if(field.checked){field.checked=false;changed=true;}
 }
 if(changed)$('recheck').textContent='Details changed. Confirm the affected sources again before comparing.';
 confirmed.set(box,pairing(box));
}
function edited(event){
 invalidate();
 const field=event.target,box=field.closest('fieldset');
 if(box&&field.type==='checkbox'){
  if(field.checked&&['independent','dependent'].includes(field.name))
    box.elements.namedItem(field.name==='independent'?'dependent':'independent').checked=false;
  return;
 }
 for(const row of box?[box]:form.querySelectorAll('fieldset')){
  if(confirmed.get(row)!==pairing(row))reconsider(row,!!box||field.id==='company');
 }
}
function source(x={}){
 const box=document.createElement('fieldset');
 box.innerHTML='<legend>Source '+(++next)+'</legend>'+`
 <label>Evidence passage<textarea rows="3" maxlength="4000" name="passage"></textarea></label>
 <div class="fields">
 <label>Source URL<input type="url" name="url" maxlength="2048" placeholder="https://"></label>
 <label>Publication date<input type="date" name="date" max="${today}"></label>
 <label>Who provided it?<select name="source"><option value="">Unknown</option><option value="test">Independent test or study</option><option value="official">Official record</option><option value="customer">Customer implementation</option><option value="report">Independent reporting</option><option value="issuer">Company or commercial partner</option></select></label>
 </div>
 <label><input type="checkbox" name="matched"> Same company, product, version, period, task and audience</label>
 <label><input type="checkbox" name="metric"> Same metric, units, population, denominator and test conditions</label>
 <label><input type="checkbox" name="baselineMatched"> Benefits use the same baseline and time horizon</label>
 <details><summary>Source reliability and limitations</summary>
 <p>Use the same origin for articles relying on one study. Leave boxes blank where the source is unclear.</p>
 <div class="fields"><label>Original study or record<input name="origin" maxlength="200"></label>
 <label>Evidence status<select name="status"><option value="observation">Account of an observation</option><option value="finding">Official finding</option><option value="allegation">Allegation only</option><option value="settlement">Settlement only</option><option value="unverified">Unverified</option></select></label></div>
 <label>Unresolved limitations<input name="limitations" maxlength="400"></label>
 <label><input type="checkbox" name="coversClaimDate"> A later report covers the claim date</label>
 <label><input type="checkbox" name="independent"> I verified that the original source is independent</label>
 <label><input type="checkbox" name="original"> I checked the primary document</label>
 <label><input type="checkbox" name="current"> It is current for the period reviewed</label>
 <label><input type="checkbox" name="narrow"> An official finding directly resolves this specific question</label>
 <label><input type="checkbox" name="sample"> The sample is adequate and representative, and the difference was checked for uncertainty</label>
 <label><input type="checkbox" name="dependent"> This account relies on an interested party</label>
 </details>
 <button type="button">Remove source</button>`;
 for(const [k,v] of Object.entries(x)){const f=box.elements.namedItem(k);if(f.type==='checkbox')f.checked=v;else f.value=v;}
 box.querySelector('button').onclick=()=>{box.remove();invalidate();$('another').focus();};
 $('sources').append(box);confirmed.set(box,pairing(box));invalidate();return box;
}
function reset(){next=0;$('recheck').textContent='';for(const id of ['claimed-on','company','product','audience'])$(id).value='';$('ai-context').checked=false;$('claimed-on').max=today;$('cut').max=$('cut').value=today;$('sources').replaceChildren();$('origin').replaceChildren();$('original').value='';invalidate();}
form.onreset=()=>setTimeout(()=>{reset();source()},0);form.oninput=edited;form.onchange=edited;
$('another').onclick=()=>{if($('sources').childElementCount<E.config.limits.sources)source().querySelector('textarea').focus();else $('answer').textContent='You can compare up to 20 sources.';};
$('example').onclick=()=>{reset();$('claim').value='Our AI detector achieves 98% accuracy.';$('origin').textContent='Fictional demonstration. The URL is illustrative.';source({passage:'An independent test measured 72% accuracy for this detector.',date:'2025-03-01',source:'test',url:'https://example.org/demo',matched:true,metric:true});};
$('saved').onclick=()=>{reset();const c=AICompanyData.companies.find(x=>x.id==='AW011');$('claim').value='Workado AI detector — '+c.ai_claim;$('origin').innerHTML='<a href="aiwashingcases.html#AW011">Workado · complaint and order</a>. The test population differs. Leave the match boxes unchecked.';source({passage:'FTC complaint, paragraph 14. Accuracy on mixed non-academic content was at best 74.5%. Detection within AI-written non-academic text was 53.2%.',url:'https://www.ftc.gov/system/files/ftc_gov/pdf/ContentatScaleAI-Complaint.pdf',date:'2025-08-28',source:'official',status:'allegation'});};

function collect(box){
 if(confirmed.get(box)!==pairing(box))reconsider(box,true);
 const read=k=>box.elements.namedItem(k).value.trim(),tick=k=>box.elements.namedItem(k).checked;
 const v={id:box.querySelector('legend').textContent,text:read('passage'),url:read('url'),source:read('source'),date:read('date'),
  status:read('status'),matched:tick('matched'),metric:tick('metric'),baselineMatched:tick('baselineMatched'),
  limitations:read('limitations'),origin:read('origin'),coversClaimDate:tick('coversClaimDate'),original:tick('original'),narrow:tick('narrow')};
 if(tick('current'))v.current=true;
 if(tick('independent'))v.independent=true;
 if(tick('dependent'))v.independent=false;
 if(tick('sample'))v.sampleAdequate=v.representative=v.uncertaintyResolved=true;
 return v;
}
function highlight(r){
 let html='',i=0;
 for(const word of r.wording){
  const pos=r.text.toLowerCase().indexOf(word,i);
  if(pos<0)continue;
  html+=esc(r.text.slice(i,pos))+'<mark>'+esc(r.text.slice(pos,pos+word.length))+'</mark>';i=pos+word.length;
 }
 return html+esc(r.text.slice(i));
}
function passage(x){
 const source=esc(x.id)+' · '+esc(x.date||'Date missing');
 const link=E.reference(x.url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">'+source+'</a>':source;
 const stance={support:'Supports',conflict:'Conflicts',partial:'Incomplete',indirect:'Needs review',excluded:'Excluded',irrelevant:'Outside scope'}[x.stance];
 const metric=x.comparison,diff=metric?.difference;
 return '<div class="passage"><p><strong>'+stance+'</strong> · '+link+' · '+esc(x.source||'unknown source')+'</p>'+
  (x.passage?'<p>“'+esc(x.passage)+'”</p>':'')+'<p>'+esc(x.reason)+'</p>'+
  (x.context||[]).map(c=>'<p><strong>Related context</strong> · “'+esc(c.text)+'”</p>').join('')+
  (x.samples||[]).map(sample=>'<p>Test sample · '+esc(String(sample.count))+' '+esc(sample.unit)+'</p>').join('')+
  (x.interval?'<p>Reported interval · '+esc(x.interval.raw)+'</p>':'')+
  (metric?'<p>Literal comparison · '+(metric.satisfied?'met':'unmet')+' · Performance relative to the stated value · '+esc(metric.performance)+'</p>'+
   '<p>Claim minus observation · '+esc(String(diff))+' '+esc(metric.differenceUnit)+'</p>'+
   '<p>Observed '+esc(String(metric.observed))+' · target '+esc(metric.operator)+' '+esc(String(metric.claimed))+' · '+esc(metric.metric)+' ('+esc(metric.unit)+') · '+
   esc(({higher:'higher is better',lower:'lower is better',neutral:'no preferred direction'})[metric.direction])+'</p>':'')+
  '<small>Rule · '+esc(x.rule)+(x.independent?'':' · No independent verification here')+'</small></div>';
}
function article(r){
 const conflict=r.label==='contradicted',m=r.mechanisms;
 const lead=m.length?'<p><strong>'+(conflict?'Possible concern':'Unresolved concern')+'</strong> · '+esc(r.possibleMechanism)+'</p>':'';
 const summary=r.checks.find(x=>x.independent&&x.comparison?.adverse)||r.checks.find(x=>x.independent&&x.comparison&&['support','conflict'].includes(x.stance));
 const note=summary&&['supported','contradicted'].includes(r.label)?summary.reason:r.reason;
 const policy=r.policyEligible?m.map((x,i)=>'<p><strong>'+esc(x.title)+'</strong> · '+esc([...new Set(x.evidence.map(y=>y.id))].join(', '))+'</p><p>'+esc(x.request)+' '+(i?esc(x.proposal)+' ':'')+esc(x.cost)+' <a href="policy.html#policy-'+x.family+'">Explore this proposal →</a></p>').join(''):'';
 const scope=[r.company,r.audience,...Object.values(r.scope),r.claimDate].filter(Boolean).map(esc).join(' · ');
 return '<article><div class="evidence-pair"><div><strong class="verdict">'+esc(E.labels[r.label])+'</strong><h3>'+esc(r.kind)+'</h3></div>'+
  ResearchVisuals.confidence(r.confidence,r.confidenceReason)+'</div><blockquote>'+highlight(r)+'</blockquote>'+
  '<p>'+esc(note)+'</p>'+lead+'<p><strong>'+(conflict&&m.length?'Prevention proposal':'What to verify')+'</strong> · '+esc(r.prevention)+'</p>'+
  '<details><summary>Evidence and reasoning</summary><p>'+esc(r.impression)+(scope?' · '+scope:'')+'</p>'+
  (r.context?'<p>'+esc(r.context)+'</p>':'')+'<p>'+esc(r.confidenceReason)+'</p>'+
  (r.checks.length?r.checks.map(passage).join(''):'<p>No evidence compared.</p>')+
  '<p>'+esc(r.severity)+' Decision rule · '+esc(r.rule)+'</p>'+policy+'</details></article>';
}
form.onsubmit=ev=>{
 ev.preventDefault();invalidate();$('recheck').textContent='';
 const evidence=[...form.querySelectorAll('fieldset')].map(collect).filter(x=>x.text);
 const claim=$('claim').value;if(!claim.trim()){$('claim').focus();return;}
 const context={claimDate:$('claimed-on').value,company:$('company').value.trim(),audience:$('audience').value.trim(),aiContext:$('ai-context').checked};
 if($('product').value.trim())context.scope={product:$('product').value.trim()};
 try{record=E.review({claim,context,evidence,cutoff:$('cut').value});}
 catch(e){$('answer').textContent=e.message;$('answer').focus();return;}
 const {results,coverage}=record;
 if(!results.length){$('answer').textContent='Enter the original wording, including the AI task.';$('answer').focus();return;}
 record.claimURL=$('original').value;
 record.records=results.map(r=>({id:r.id,claim:r.text,context:r.context,facet:r.facet,evidence}));
 $('answer').innerHTML='<h2>Automated comparison</h2>'+
 (results.length>1?'<p>'+coverage.resolved+' of '+coverage.testable+' testable points resolved. Each point is considered separately.</p>':'')+
 '<p>Highlights mark wording to check. A conflict alone cannot establish misconduct. Policy ideas are proposals.</p>'+
 results.map(article).join('')+'<button id="download">Download analysis and inputs</button>';
 $('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));a.download='claim-check.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);};
 $('answer').focus();
};
reset();source();
})();
