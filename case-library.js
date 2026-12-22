/* One published release. Never read staging data or depend on fetch/file permissions. */
(() => {
'use strict';
const {cases, sources, counts, meta, audit} = globalThis.CaseRelease;
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date = s => !s ? 'Unknown' : s.length===4 ? s :
  new Date(s + (s.length===7?'-01':'') + 'T00:00:00Z').toLocaleDateString('en-GB',
    {month:s.length===7?'long':'short',year:'numeric',day:s.length===7?undefined:'numeric',timeZone:'UTC'});
const years = meta.periodStart.slice(0,4)+'–'+meta.cutoff.slice(0,4);
const collections = {current:years, historical:'Historical archive', unresolved:'Unresolved'};
const outcomes = {court:'Criminal judgment · individual',finding:'Administrative finding',consent:'Settlement or consent order',
  self:'Advertising self-regulation',correction:'Company correction',civil:'Private settlement',commitments:'Commitments without finding',
  pending:'Unresolved allegation',documented:'Documented discrepancy',reversed:'Dismissed or reversed'};
const labels = {human:'Human intervention',automation:'Autonomy',performance:'Performance',validation:'Testing and comparison',
  use:'Claimed AI use',provenance:'Origin or affiliation',returns:'Projected benefits',safety:'Safety',expertise:'Professional expertise',
  disclosure:'Conditions of use',availability:'Availability'};
const fields = {claim:'Claim observed',available:'Product available',documented:'First documentation located',investigation:'Investigation opened',
  action:'Authority action',resolution:'Resolution',latest:'Latest material event',review:'Evidence reviewed',human:'Human verification',added:'Added to this edition'};
const formal = c => ['court','finding'].includes(c.status);
const name = c => c.companies.join(' / ');
const grouping = (key,c) => {
  if (key==='mechanism') return c.mechanism;
  if (key==='status') return [outcomes[c.status]];
  if (key==='year') return [c.dates.latest.slice(0,4)];
  if (key==='jurisdiction') return [c.jurisdiction.split(' · ')[0]];
  return [c[key]];
};
const path = 'releases/'+meta.version+'/';
const downloads = ['cases.json','cases.csv','sources.csv','audit.json'].map(file=>'<a download href="'+path+file+'">'+file+'</a>').join(' &nbsp; ');
if ($('incident-bars')) {
  const view = $('incident-axis'), scope = $('incident-scope');
  scope.innerHTML = Object.entries(collections).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
  function plot() {
    const rows = cases.filter(c=>c.collection===scope.value), tally = new Map();
    rows.forEach(c=>grouping(view.value,c).forEach(k=>tally.set(k,(tally.get(k)||0)+1)));
    const companies = new Set(rows.flatMap(c=>c.entities.filter(e=>e.kind==='business').map(e=>e.label)));
    $('incident-caption').textContent = 'Case library v'+meta.version+' · '+date(meta.cutoff)+' · '+rows.length+' incidents · '+companies.size+' named businesses. '+
      (scope.value==='unresolved'?'Allegations only. ':'Mixed dispositions. ')+
      (view.value==='mechanism'?'One incident can have several tags. ':view.value==='year'?'Grouped by latest event, including remedies for earlier conduct. ':'')+
      'Each bar uses all '+rows.length+' incidents in this collection.';
    $('incident-bars').innerHTML = [...tally].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([k,n])=>
      '<div><span>'+esc(view.value==='mechanism'?labels[k]:k)+'</span><i aria-hidden="true"><b style="width:'+n*100/rows.length+'%"></b></i><strong>'+n+' / '+rows.length+'</strong></div>').join('');
  }
  view.onchange=scope.onchange=plot;
  $('incident-files').innerHTML=downloads;
  plot();
  return;
}
$('edition').textContent='Research edition '+meta.version+' · '+years;
$('period').textContent=date(meta.periodStart)+' – '+date(meta.cutoff)+'. A fixed collection of public records, reviewed with AI assistance. Later developments may be missing.';
$('release-links').innerHTML='Version '+meta.version+' · Released '+date(meta.release)+' · '+counts.incidents+' incidents across three collections<br>'+downloads;
const ref = new Map(sources.map(s=>[s.id,s]));
const features = cases.filter(c=>c.story).sort((a,b)=>['AW011','AW068','AW026','AW004','AW062','AW043','AW104','AW109','AW078'].indexOf(a.id)-['AW011','AW068','AW026','AW004','AW062','AW043','AW104','AW109','AW078'].indexOf(b.id));
let index=0;
// Schematic drawings encode the steps discussed in the adjacent text, never quantities.
function drawing(id) {
 const paper='<path d="M-32 -24H32V26H-32Z" fill="#fcfbf6"/><path d="M-22 -12H19 M-22 -3H6 M-22 6H20 M-22 15H11"/>';
 const wave='<path d="M-42 0h10l4 -9 6 18 6 -29 7 45 8 -52 6 42 6 -24 6 20 6 -16 6 5h13"/>';
 const model='<rect x="-24" y="-21" width="48" height="42" rx="3" fill="#fcfbf6"/><path d="M-14 -11H14V11H-14Z M-13 -28v7 M0 -28v7 M13 -28v7 M-13 21v7 M0 21v7 M13 21v7 M-31 -11h7 M-31 0h7 M-31 11h7 M24 -11h7 M24 0h7 M24 11h7"/>';
 const human='<circle cx="0" cy="-10" r="13"/><path d="M-25 26v-6Q0 -7 25 20v6 M-21 -8a21 21 0 0 1 42 0v8h-5 M-21 -9v10h5 M22 0q-1 8 -17 8"/>';
 const site='<path d="M-37 -21H37V22H-37Z M-37 -11H37 M-30 -16h2m4 0h2m4 0h2"/>';
 const question='<circle r="24" stroke-dasharray="4 4"/><path d="M-8 -6a8 8 0 1 1 12 5q-4 2 -4 7m0 6v1" stroke-width="3"/>';
 const mix='<g transform="translate(-21 0) scale(.72)">'+human+'</g><g transform="translate(24 0) scale(.72)">'+model+'</g>';
 const ticket='<path d="M-21 -26H21V27l-7 -5 -7 5 -7 -5 -7 5 -7 -5 -7 5Z M-14 -16h26 M-14 -7h16 M-14 2h26 M-14 12h7m10 0h10"/>';
 const card='<path d="M-37 -21h74v42h-74Z M-37 -8h74 M-25 9h16 M0 9h12"/>';
 const sketches={
  AW011:[paper+'<path stroke="#b2512f" stroke-width="5" opacity=".6" d="M-21 6h40"/>',mix,model],
  AW004:[wave,human,ticket],
  AW068:[wave,paper+'<path stroke-width="4" d="M-17 -22h30"/>',site+'<path d="M-22 12l14 -9 13 5 17 -11"/>'],
  AW026:['<path d="M-14 -27h28v54h-28Z M-6 21H6"/>','<path d="M-38 22h24V7H9V-8h25V-24" stroke-width="4"/>',wave+'<path d="M-45 -26H45V26H-45Z" stroke-dasharray="4 6"/>'],
  AW043:['<path d="M-38 -20H38V9H-38Z M0 9V27 M-26 -6H26"/>','<path d="M-38 25l26 -50 M38 25L12 -25 M0 25V-25" stroke-dasharray="8 5"/>',human],
  AW078:[model,site+'<path d="M-25 0H18 M-25 11H2"/>',card],
  AW104:[wave,question,'<path d="M-9 -26H9V-9H26V9H9V26H-9V9H-26V-9H-9Z"/>'],
  AW109:[wave,paper,human],
  AW062:['<circle r="25"/><path d="M0 -12l12 9 -5 14h-14l-5 -14Z M0 -12V-25 M12 -3l12 -3 M7 11l9 9 M-7 11l-9 9 M-12 -3l-12 -3"/>',Array.from({length:6},(_,i)=>'<path d="M'+(-36+i%3*28)+' '+(-11+22*Math.floor(i/3))+'l6 6 11 -13"/>').join(''),question]
 };
 if(!sketches[id])return '';
 return '<svg class="evidence-sketch" aria-hidden="true" viewBox="0 0 480 72" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M116 36H182M286 36H355" stroke-dasharray="3 6" opacity=".65"/>'+sketches[id].map((art,i)=>'<g transform="translate('+(70+i*165)+' 36)" color="'+(i===1?'#964127':'#00685d')+'">'+art+'</g>').join('')+'</svg>';
}
function figure(c) {
  return '<figure class="trace">'+drawing(c.id)+'<ol>'+c.story.slice(0,3).map((v,i)=>'<li><span>0'+(i+1)+'</span><strong>'+esc(v)+'</strong></li>').join('')+
    '</ol><figcaption><b>Illustrated reconstruction</b> &nbsp; '+esc(c.story[3])+'</figcaption></figure>';
}
function showFeature(n) {
  index=(n+features.length)%features.length;
  const c=features[index];
  $('position').textContent=(index+1)+' / '+features.length;
  $('study').innerHTML='<div><span class="byline">'+esc(c.companies[0])+' · '+esc(c.authority)+'</span><h2>'+esc(c.headline)+'</h2>'+
    '<a href="#'+c.id+'">Read the investigation →</a></div>'+figure(c);
  [...$('study-list').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
}
$('study-list').innerHTML=features.map(c=>'<button type="button">'+esc(c.companies[0].split(' (')[0])+'</button>').join('');
[...$('study-list').children].forEach((el,i)=>el.onclick=()=>showFeature(i));
$('prev-study').onclick=()=>showFeature(index-1);
$('next-study').onclick=()=>showFeature(index+1);
showFeature(0);

const inside = s => !!s && s>=meta.periodStart.slice(0,s.length) && s<=meta.cutoff;
function periods(c) {
  const d=c.dates, keys=[];
  if(inside(d.claim))keys.push('Claim in period');
  if(inside(d.documented))keys.push('First documented in period');
  if(d.claim && !inside(d.claim) && inside(d.resolution))keys.push('Earlier claim resolved in period');
  if(d.claim && !inside(d.claim) && inside(d.action))keys.push('Earlier claim with action in period');
  if(!d.claim)keys.push('Claim date unknown');
  return keys;
}
function cite(id) {
  const s=ref.get(id);
  return '<li><a href="'+esc(s.url)+'" lang="'+esc(s.lang)+'">'+esc(s.title)+'</a><br>'+
    esc([s.publisher,s.author,date(s.publication),'tier '+s.tier,s.lang,'accessed '+date(s.accessed)].filter(Boolean).join(' · '))+
    '<p><b>'+esc(s.section)+'</b> — '+esc(s.support)+'. '+esc(s.limit)+'</p></li>';
}
function eventHistory(c) {
  const items=Object.keys(fields).map(k=>[k,c.dates[k]]);
  const dated=items.slice(0,7).filter(p=>p[1]).sort((a,b)=>a[1].localeCompare(b[1]));
  return '<h3>What happened when</h3><ol class="event-line">'+dated.map(([k,v])=>'<li><strong>'+date(v)+'</strong> '+fields[k]+'</li>').join('')+'</ol>'+
    (dated.length===7?'':'<p class="unknown">Dates unknown · '+items.slice(0,7).filter(p=>!p[1]).map(p=>fields[p[0]].toLowerCase()).join(', ')+'</p>');
}
function profile(c) {
  const para=(title,key)=>'<h3>'+title+'</h3><p>'+esc(c[key])+'</p>';
  return '<div class="dossier"><p class="byline">'+esc(c.product)+' · '+esc(c.industry)+' · '+esc(c.authority)+' · '+esc(outcomes[c.status])+'</p>'+
    (c.status==='pending'?'<p class="alert">Unresolved at review. Read the account below as allegations. No score follows from this entry.</p>':'')+
    '<div class="opposite"><div>'+para('The representation','claim')+'</div><div>'+para('How it worked','operation')+'</div></div>'+
    (c.story?figure(c):'')+'<div class="long-read"><div>'+para('Where the impression changes','discrepancy')+para('What the evidence establishes','evidence')+
    para('Response','response')+para('Outcome and scope','outcome')+para('What is at stake','impact')+
    '<div class="remedy">'+para('A proposed safeguard','proposal')+'<a href="policy.html#policy-'+c.mechanism[0]+'">Compare related proposals →</a></div>'+
    para('A question to take away','lesson')+para('What remains uncertain','limits')+'</div>'+
    '<aside>'+eventHistory(c)+'<h3>Research record</h3><dl>'+[['Mechanisms',c.mechanism.map(k=>labels[k]).join(' · ')],['Evidence',c.strength],['Confidence',c.confidence],['Stakes',c.severity],
    ['Evidence reviewed',date(c.dates.review)+' · AI-assisted'],['Human verification',c.dates.human?date(c.dates.human):'Outstanding'],['Added to v'+meta.version,date(c.dates.added)]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+
    '</dl><a href="aiwashingcases.html#'+c.id+'">Permalink · '+c.id+'</a>'+(c.legacy?' <br><a href="library-v1.html#'+c.id+'">Earlier v1 record</a>':'')+'</aside></div>'+
    '<h3>Sources and limits of use</h3><ol class="case-refs">'+c.sources.map(cite).join('')+'</ol><a href="#dataset-controls">Back to filters ↑</a></div>';
}
const records=cases.map(c=>{
  const el=document.createElement('details');
  el.id=c.id;
  el.className='case-entry';
  el.innerHTML='<summary><span class="case-stamp">'+c.id+' · '+date(c.dates.latest)+' <br>'+esc(c.jurisdiction)+' · '+labels[c.mechanism[0]]+'</span>'+
    '<span><b>'+esc(name(c))+'</b><span class="headline">'+esc(c.headline)+'</span></span>'+
    '<span class="disposition">'+esc(outcomes[c.status])+' <br>Claim · '+date(c.dates.claim)+'</span></summary>';
  el.addEventListener('toggle',()=>{if(el.open && el.childElementCount===1)el.insertAdjacentHTML('beforeend',profile(c))});
  return {c,el,text:[name(c),c.product,c.id,c.jurisdiction,c.authority,c.industry,c.headline,c.claim,c.operation,c.discrepancy,c.evidence,c.outcome,c.response,c.lesson,c.proposal,c.impact,c.limits,...c.mechanism.map(k=>labels[k])].join(' ').toLowerCase()};
});
const filters=[];
function filter(key,label,values,options={}) {
  let select=$(key+'-filter');
  if(!select){
    const node=document.createElement('label');
    node.textContent=label;
    select=document.createElement('select');
    select.id=key+'-filter';
    node.append(select);
    document.querySelector('.filter-grid').append(node);
  }
  select.add(new Option('All '+label.toLowerCase(),''));
  [...new Set(cases.flatMap(values))].sort((a,b)=>(options[a]||a).localeCompare(options[b]||b)).forEach(v=>select.add(new Option(options[v]||v,v)));
  filters.push({select,values});
}
filter('mechanism','Mechanisms',c=>c.mechanism,labels);
filter('period','Event types',periods);
filter('claim','Claim years',c=>[c.dates.claim?.slice(0,4)||'Unknown']);
filter('action','Action years',c=>[c.dates.action?.slice(0,4)||'Unknown']);
filter('jurisdiction','Jurisdictions',c=>[c.jurisdiction]);
filter('industry','Industries',c=>[c.industry]);
filter('company','Companies',c=>c.companies);
filter('authority','Authorities',c=>[c.authority]);
filter('status','Outcomes',c=>[c.status],outcomes);
filter('strength','Evidence levels',c=>[c.strength]);
filter('confidence','Confidence levels',c=>[c.confidence]);
let collection='current';
const params=new URLSearchParams(location.search);
if(Object.hasOwn(collections,params.get('collection')))collection=params.get('collection');
if(Object.hasOwn(labels,params.get('mechanism')))$('mechanism-filter').value=params.get('mechanism');
const form=$('archive-filters');
$('collections').innerHTML=Object.entries(collections).map(([key,title])=>'<button type="button" value="'+key+'">'+title+' <span>'+counts[key]+'</span></button>').join('');
function render() {
  const words=$('case-search').value.trim().toLowerCase().split(/\s+/), sort=$('case-sort').value;
  const only=$('formal').checked;
  for(const b of $('collections').children)b.setAttribute('aria-pressed',b.value===collection);
  $('caution').textContent=({current:'One record per incident. A settlement or advertising decision has a different scope from a court judgment.',
    historical:'Earlier incidents re-examined for this edition. The original teaching archive remains available below.',
    unresolved:'These allegations remain unresolved in the reviewed evidence. They are excluded from findings about established conduct and do not determine scores.'})[collection];
  const active=filters.filter(f=>f.select.value);
  const n=active.filter(f=>f.select.id!=='mechanism-filter').length+Number(only);
  $('active-filters').textContent=n?' · '+n+' applied':'';
  const visible=records.filter(({c,text})=>c.collection===collection && (!only||formal(c)) && words.every(w=>text.includes(w)) &&
    active.every(f=>f.values(c).includes(f.select.value)));
  function rank(c) {
    if(sort==='company')return name(c);
    if(sort==='strength')return c.strength;
    if(sort==='documented')return c.dates.documented||'9999';
    return c.dates[sort];
  }
  visible.sort(({c:a},{c:b})=>rank(a).localeCompare(rank(b))*(sort==='latest'||sort==='review'?-1:1)||a.id.localeCompare(b.id));
  $('matches').textContent=visible.length+' of '+counts[collection]+' records · v'+meta.version;
  $('case-list').replaceChildren(...visible.map(row=>row.el));
  if(!visible.length)$('case-list').innerHTML='<p>No matching records in this collection. Try a different collection or clear the filters.</p>';
}
function clearHash(){
  if(location.hash||location.search)window.history.replaceState(null,'',location.href.split(/[?#]/)[0]);
  $('retired').hidden=true;
}
for(const b of $('collections').children)b.onclick=()=>{clearHash();collection=b.value;render()};
form.oninput=()=>{clearHash();render()};
form.onchange=form.oninput;
form.onsubmit=e=>e.preventDefault();
form.onreset=()=>{clearHash();setTimeout(render,0)};
function visit(){
  const id=location.hash.match(/^#(AW\d+)(?:-|$)/i)?.[1].toUpperCase();
  if(!id)return;
  const record=records.find(r=>r.c.id===id);
  const prior=audit.find(a=>a.id===id);
  if(!record&&!prior)return;
  $('retired').hidden=true;
  if(record && location.hash==='#'+id){
    if(!record.el.isConnected){
      for(const {select} of filters)select.value='';
      $('formal').checked=false;
      $('case-search').value='';
      collection=record.c.collection;
      render();
    }
    record.el.open=true;
    record.el.querySelector('summary').focus({preventScroll:true});
    record.el.scrollIntoView();
  }else if(prior){
    const node=$('retired');
    node.innerHTML='<h2>'+esc(prior.name)+' · '+id+'</h2><p>Original record '+prior.decision+' in v'+meta.version+'. '+esc(prior.reason)+'</p>'+
      (record?'<a href="#'+id+'">Current assessment</a> · ':'')+'<a href="library-v1.html'+esc(location.hash)+'">View the superseded material</a>';
    node.hidden=false;node.focus();node.scrollIntoView();
  }
}
window.addEventListener('hashchange',visit);
document.addEventListener('click',e=>{if(e.target.closest('a')?.getAttribute('href')===location.hash)visit()});
render();visit();
})();
