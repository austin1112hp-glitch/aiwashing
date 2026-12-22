// Illustrations are explanatory reconstructions. The case tab uses the cited library records.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const topic=new URLSearchParams(location.search).get('mechanism');
function select(group,callback){
 group.addEventListener('click',event=>{
  const selected=event.target.closest('button');
  if(!selected)return;
  for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===selected));
  callback(selected);
 });
}
if($('remark')){
 const notes=[$('remark').textContent,'Only routine tickets go straight through. Ask for a breakdown by request type, including escalations.','A staff member approves exceptions. Check the workflow logs for handoffs before treating a reply as fully automated.'];
 select(document.querySelector('.ad-line'),b=>{$('remark').textContent=notes[b.dataset.remark];});
}
if($('revision')){
 const revealPolicy=()=>{
  const rule=$(location.hash.slice(1));
  if(rule?.matches('details[id^="policy-"]')){rule.open=true;rule.scrollIntoView({behavior:'instant'});}
 };
 for(const proposal of document.querySelectorAll('details[id^="policy-"]')){
  const key=proposal.id.slice(7);
  const links=document.createElement('p');
  links.className='case-links';
  links.innerHTML='<a href="aiwashinginfo.html?mechanism='+key+'#behind">Illustrated example</a> · <a href="aiwashingcases.html?mechanism='+key+'#dataset-controls">Cases with this mechanism</a>';
  proposal.append(links);
 }
 addEventListener('hashchange',revealPolicy);revealPolicy();
 const b=$('revision'),panel=document.querySelector('.copy-proof'),first=panel.innerHTML;
 b.onclick=()=>{
  const show=b.getAttribute('aria-pressed')==='false';
  b.setAttribute('aria-pressed',String(show));
  b.textContent=show?'Show the original wording':'Show the proposed wording';
  panel.innerHTML=show?'<p>Our AI <ins>drafts replies to routine requests.</ins> <ins>Staff review exceptions.</ins></p><small>Proposed wording · Names the task, limits its scope and discloses who must step in. This example illustrates a proposal and has no legal force.</small>':first;
 };
}
if($('worked-confidence')){
 $('worked-confidence').innerHTML=ResearchVisuals.confidence('moderate','Apple disputed parts of an industry self-regulatory decision and agreed to follow the recommendations.');
}
const drawings={
 inbox:'<path d="M4 13h61v43H4z" fill="#fdfbf1"/><path d="M5 14l30 24 29-24M5 55l21-22m38 22L44 33"/><path d="M13 7h44M18 2h33"/>',
 print:'<path d="M4 22h61v31H4z" fill="#96cabc"/><path d="M14 22V4h41v18M15 42h39v22H15z" fill="#fffdf4"/><path d="M22 48h25m-25 7h18M10 42h49M14 32h9"/><circle cx="53" cy="32" r="3" fill="#b4482c"/>',
 person:'<path d="M5 63c2-23 13-18 21-27l1-7 17-7 1 14c11 4 16 10 18 27Z" fill="#92bfb3"/><path d="M21 12q-3 24 12 27l12-5 3-24Z" fill="#f3c19c"/><path d="M19 14c-8-8 9-16 24-10s8 28 1 29l-4-15-7-7q-4 6-14 3" fill="#15384a"/><path d="M25 19h8v6h-8zm11 0h8v6h-8zM33 21h3M14 50l3 12M50 51v12"/><path d="M23 44h39l-5 19H18z" fill="#fffdf4"/>',
 pages:'<path d="M5 9h40v53H5z" fill="#98cabc"/><path d="M16 3h34l11 12v42H16z" fill="#fffdf4"/><path d="M49 4v12h11M23 23h29M23 31h17m-17 8h29M23 47h25"/><path d="M21 31h25" stroke="#b44629" stroke-width="6" opacity=".5"/>',
 calendar:'<path d="M4 12h61v47H4z" fill="#fffdf4"/><path d="M4 12h61v12H4z" fill="#75b5ab"/><path d="M20 5v13M48 5v13M15 33h6m10 0h6m10 0h6M15 46h6m10 0h6m10 0h6"/><circle cx="34" cy="46" r="9" stroke="#b44629"/>',
 sample:'<path d="M8 4h52v57H8z" fill="#fffdf4"/><path d="M14 12h9v10h-9zm15 0h9v10h-9zm15 0h9v10h-9z" fill="#80bcac"/><path d="M14 30h9m6 0h9m6 0h9M14 42h9m6 0h9m6 0h9M14 52h9m6 0h9m6 0h9"/><ellipse cx="33" cy="17" rx="32" ry="13" stroke="#b44629"/>',
 screen:'<path d="M3 7h62v42H3z" fill="#8fbfb0"/><path d="M10 14h48v27H10zM27 49l-4 9h22l-4-9" fill="#fffdf4"/><path d="M16 21l8 6-8 6m15 0h14m-29 26h36"/>',
 seal:'<path d="M24 37l-4 25 13-9 12 9-2-24" fill="#8fbfb0"/><circle cx="34" cy="25" r="22" fill="#fffdf4"/><circle cx="34" cy="25" r="17"/><path d="M25 24l7 7 12-14" stroke="#167067" stroke-width="4"/>'
};
function ink(key){
 return '<svg viewBox="0 0 72 70" aria-hidden="true"><g stroke="#15384a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none">'+drawings[key]+'</g></svg>';
}
if($('behind')){
 const scenes=[
 ['automation','Human oversight','Our AI handles every refund automatically.','Refund request','inbox','Instant approval','seal','Staff check exceptions','person','A buyer might budget for an unattended service. Here the software prepares a recommendation and employees decide difficult cases.','Compare approval logs with the total number of completed refunds.'],
 ['use','AI or rules?','AI chooses the best price for each customer.','Customer details','pages','Model selects a price','screen','Fixed discount table','sample','The store applies a fixed loyalty discount to each tier. Describing that lookup as a personalized model changes what customers think they are buying.','Trace one transaction to the rule or model that set its price.'],
 ['availability','Rollout','Our AI assistant is available to everyone today.','Today’s release','calendar','All accounts enabled','screen','Invitation-only pilot','pages','Only a trial group can turn it on. A demonstration can leave a paying customer expecting access on day one.','Check dated release notes and try an ordinary account in the advertised region.'],
 ['validation','Selective testing','Our AI reads any invoice with near-perfect accuracy.','Invoice collection','pages','All formats tested','seal','Only typed samples','sample','The test excluded handwriting and poor scans. The headline invites readers to expect similar performance on their whole inbox.','Compare excluded documents and error rates by format against the mix customers receive.'],
 ['provenance','Ownership','We built the AI that writes your report.','Your notes','pages','An in-house model','screen','An outside supplier','print','The company designed the interface but sends requests to an outside model. That matters for data handling and accountability.','Check supplier disclosures and trace where a request is processed.'],
 ['human','Hidden work','Our AI transcribes your calls on its own.','Audio file','inbox','Software only','screen','Contractors type the text','person','People hear private calls that the customer expects only software to process.','Check access logs and contractor agreements for the recording service.'],
 ['performance','Performance','Our AI translates any document in seconds.','Scanned contract','pages','Instant translation','screen','Scans need retyping','person','A speed test used digital text. Customers who upload scans must transcribe them first.','Time the complete task across the document formats the service accepts.'],
 ['expertise','Expertise','Our AI gives every contract a lawyer’s review.','Contract','pages','Professional review','person','Template matching','screen','The tool checks for standard clauses. No lawyer reviews the document, and the service has no evidence of equivalent performance.','Ask who reviewed each output and how the tool was evaluated against qualified reviewers.'],
 ['returns','Financial benefit','Our AI cuts processing costs in half.','Monthly accounts','pages','Measured savings','seal','Forecast only','sample','The projection assumes no time spent correcting drafts and excludes licence fees.','Compare net costs over matched periods using actual invoices and staff hours.'],
 ['disclosure','Limitations','Our AI assistant works offline.','Voice request','inbox','Local response','screen','Only saved replies work','pages','The device can replay saved answers, but a new request needs a connection. A buyer might plan to use it without a signal.','Compare a saved question with a new one in airplane mode.'],
 ['safety','Safety','Our AI catches every suspicious payment.','Payment','inbox','All fraud stopped','seal','New scams missed','sample','The tool blocks known patterns but lets new ones through. A blanket assurance may encourage customers to skip other checks.','Inspect missed cases by fraud type and check how uncertain transactions are escalated.']
 ];
 const modes=$('lesson-modes'),out=$('demonstration');
 let active=scenes.find(s=>s[0]===topic)||scenes[0];
 modes.innerHTML=scenes.slice(0,5).map(s=>'<button type="button" data-scene="'+s[0]+'" aria-pressed="'+(s===active)+'">'+s[1]+'</button>').join('');
 const more=document.createElement('select');
 more.setAttribute('aria-label','More fictional scenarios');
 more.add(new Option('More examples…',''));more.options[0].disabled=true;
 for(const [key,name] of scenes.slice(5))more.add(new Option(name,key));
 modes.append(more);
 more.onchange=()=>{active=scenes.find(s=>s[0]===more.value);draw()};
 function draw(){
 for(const b of modes.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.scene===active[0]));
 more.value=scenes.indexOf(active)>=5?active[0]:'';
 const [key,,ad,start,icon,shown,iconA,actual,iconB,why,test]=active;
 out.innerHTML='<div class="story-art"><p class="field-quote">“'+ad+'”</p><div class="process"><span>'+ink(icon)+start+'</span><span class="arrow" aria-hidden="true">⟶</span><span id="end-step"></span></div><div class="switches" role="group" aria-label="Select a process"><button type="button" aria-pressed="true">As advertised</button><button type="button" aria-pressed="false">Behind the scenes</button></div></div><div class="story-note" aria-live="polite"></div>';
 function display(reveal){
 $('end-step').innerHTML=ink(reveal?iconB:iconA)+(reveal?actual:shown);
 out.querySelector('.story-note').innerHTML=(reveal?'<h3>What changes</h3><p>'+why+'</p><h3>Evidence to request</h3><p>'+test+'</p>':'<h3>What a buyer might expect</h3><p>'+shown+'. That is the impression created by this wording.</p><p>Choose “Behind the scenes” to inspect the process in this example.</p>')+'<a href="aiwashingcases.html?mechanism='+key+'#dataset-controls">Compare historical cases</a> · <a href="policy.html#policy-'+key+'">Prevention proposal</a>';
 }
 select(out.querySelector('.switches'),b=>display(b===b.parentElement.lastElementChild));display(false);
 }
 select(modes,b=>{active=scenes.find(s=>s[0]===b.dataset.scene);draw()});draw();
}
if($('case-feature')){
 const {topics,features:excerpts}=JSON.parse($('case-index').textContent),filter=$('mechanism-filter');
 const categories=ScreeningDirectory.categories;
 for(const [key,[name]] of Object.entries(categories))filter.add(new Option(name,key));
 for(const [id,keys] of Object.entries(topics)){
 const node=$(id);
 node.mechanisms=keys;
 if(keys.length){
  const related=document.createElement('p');
  related.className='case-links';
  related.innerHTML='Prevention proposals · '+keys.map(k=>'<a href="policy.html#policy-'+k+'">'+esc(categories[k][0])+'</a>').join(' · ');
  node.append(related);
 }
 }
 if(topic&&Object.hasOwn(categories,topic)){filter.value=topic;filter.dispatchEvent(new Event('change'));}
 const section=$('case-feature');
 const features=[
 ['AW004','Presto','Who entered the order?','inbox','Drive-through order','person','Staff intervention','The SEC counted orders where a person intervened. Changing the definition of intervention can change the impression of autonomy.'],
 ['AW026','Apple','The difference between a launch and a rollout','calendar','iPhone 16 launch','calendar','Oct 2024 to Mar 2025','NAD considered when buyers could actually use the promoted features. The decision came from an industry self-regulatory body.'],
 ['AW011','Workado','Which texts were tested?','seal','98% advertised','sample','74.5% mixed text','The complaint gives 74.5% overall on mixed non-academic text and 53.2% detection for its AI-written subset. The measures have different denominators.']
 ];
 section.hidden=false;
 section.innerHTML='<div class="switches" role="group" aria-label="Featured cases">'+features.map(([id,name],i)=>'<button type="button" data-case="'+id+'" aria-pressed="'+(!i)+'">'+name+'</button>').join('')+'</div><div id="case-spread" aria-live="polite"></div>';
 function spread([id,,title,key,a,keyB,b,note]){
 const c=excerpts[id];
 $('case-spread').innerHTML='<div><div class="folio">'+id+' · '+esc($(id).dataset.status)+'</div><h2>'+title+'</h2><p>'+esc(c.claim)+'</p><p>'+esc(c.outcome)+'</p><p class="qualifier">'+esc(c.limits)+'</p><a href="#'+id+'">Open full record</a> · <a href="'+esc(c.source)+'">Original source</a></div><figure class="paper"><div class="folio">Illustrated summary</div><div class="process"><span>'+ink(key)+a+'</span><span class="arrow" aria-hidden="true">⟶</span><span>'+ink(keyB)+b+'</span></div><figcaption>'+note+'</figcaption></figure>';
 }
 select(section.querySelector('.switches'),b=>spread(features.find(f=>f[0]===b.dataset.case)));spread(features[0]);
 const guide=document.createElement('details');guide.className='library-guide consolidated';guide.innerHTML='<summary>Sources, reading guide and downloads</summary>';
 document.querySelectorAll('#examples > .library-guide,#examples > .actions').forEach(n=>guide.append(n));
 $('examples-title').after(guide);
 if(location.hash==='#dataset-controls')$('dataset-controls').scrollIntoView({behavior:'instant'});
 if(/^#AW\d{3}/.test(location.hash))$(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
}
})();
