(function(){
'use strict';
const L=globalThis.CompanyLogos;
document.querySelectorAll('[data-company-logo]').forEach(el=>{el.innerHTML=L.html(el.dataset.companyLogo,el.dataset.companyName);});
document.querySelectorAll('.case-record').forEach(record=>{const summary=record.querySelector('summary');const title=summary.firstChild.textContent.trim();summary.insertAdjacentHTML('afterbegin',L.html(record.id,title.replace(/^AW\d+\s*[·-]\s*/,'')));const badge=document.createElement('span');badge.className='case-status-badge';badge.textContent=record.dataset.status;summary.append(badge);});
L.mount(document);
// Put the library's long reading instructions behind named disclosures.
const guides=['Using the training library','Evidence status and case selection','Reading claim-versus-outcome charts'];
document.querySelectorAll('.library-body #examples > .note').forEach((note,i)=>{const detail=document.createElement('details'),summary=document.createElement('summary');detail.className='library-guide';summary.textContent=guides[i]||'Research guidance';note.replaceWith(detail);detail.append(summary,note);});
// Navigation to a claim chart expands the evidence it refers to.
document.addEventListener('click',event=>{const a=event.target.closest('a[href^="#review-claim-"]');if(a){const detail=document.getElementById(a.getAttribute('href').slice(1));if(detail)detail.open=true;}});
// Reveal the linked explanation on both direct loads and in-page navigation.
function revealTopic(){
 const id=location.hash.slice(1);
 if(id!=='checker-confidence'&&!id.startsWith('policy-'))return;
 const target=document.getElementById(id);
 if(!target?.matches('details'))return;
 for(let el=target;el;el=el.parentElement?.closest('details'))el.open=true;
 target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',revealTopic);
revealTopic();
// One help panel at a time. Keep it inside the active dialog's focus boundary.
let owner,tip;
function dismiss(restore=false){
 if(!owner)return;
 const last=owner;
 owner.setAttribute('aria-expanded','false');
 owner.removeAttribute('aria-controls');
 owner=null;tip.remove();tip=null;
 if(restore)last.focus({preventScroll:true});
}
function position(){
 if(!tip)return;
 const r=owner.getBoundingClientRect(),pair=owner.closest('.evidence-pair')?.getBoundingClientRect();
 const pad=14,w=tip.offsetWidth,h=tip.offsetHeight,bounds=pair||r;
 const right=pair&&pair.right+w+2*pad<=innerWidth,left=pair&&pair.left>w+2*pad;
 const x=right?pair.right+pad:left?pair.left-w-pad:r.left-w/2;
 const y=right||left?r.top-12:bounds.bottom+h+22<=innerHeight?bounds.bottom+8:
   bounds.top-h-22>=0?bounds.top-h-8:bounds.bottom<innerHeight/2?innerHeight-h-pad:pad;
 tip.style.left=Math.max(pad,Math.min(innerWidth-w-pad,x))+'px';
 tip.style.top=Math.max(pad,Math.min(innerHeight-h-pad,y))+'px';
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('.confidence-help');
 if(!b){if(tip&&(!tip.contains(ev.target)||ev.target.closest('a')))dismiss();return;}
 if(owner===b){dismiss(true);return;}
 dismiss();owner=b;
 tip=document.createElement('section');
 tip.className='confidence-panel';tip.id='confidence-panel';
 tip.setAttribute('role','dialog');tip.setAttribute('aria-labelledby','confidence-title');
 tip.innerHTML='<button type="button" aria-label="Close confidence explanation">×</button><h3 id="confidence-title">Evidence confidence</h3>'+
 '<p>The score measures the gap between a claim and the evidence. Confidence tells you how firmly the sources support that judgment, given their reliability, relevance, scope and corroboration.</p>'+
 '<dl><dt>High</dt><dd>Strong, corroborated evidence directly addresses the claim.</dd><dt>Moderate</dt><dd>Relevant evidence has meaningful limits.</dd><dt>Limited</dt><dd>Evidence is narrow, indirect or contested.</dd><dt>Unrated</dt><dd>No confidence level has been assigned.</dd></dl>'+
 '<p>A narrow claim can score 100 with limited confidence when the evidence covers just one test.</p><p class="rating-context"></p><a href="methodology.html#confidence">How confidence is assigned</a>';
 if(b.closest('#answer')){
  tip.querySelector('a').href='methodology.html#checker-confidence';
  tip.querySelector('p').textContent='Confidence describes how well the supplied accounts resolve this point. It is separate from a company score.';
  tip.querySelector('dd').textContent='Current, direct originals from separate sources agree, or an official finding resolves this narrow point.';
  tip.querySelector('dl + p').textContent='Source details depend on your verification. Multiple reports can repeat one account.';
 }
 const context=tip.querySelector('.rating-context');
 const note=b.dataset.note;
 if(!note)context.remove();
 else if(note.length<=230)context.textContent=note;
 else{
  const more=document.createElement('details');
  more.innerHTML='<summary>Scope of this review</summary>';
  context.replaceWith(more);context.textContent=note;more.append(context);
  more.ontoggle=position;
 }
 b.setAttribute('aria-controls',tip.id);b.setAttribute('aria-expanded','true');
 (b.closest('.evidence-pair')||b).after(tip);
 const close=tip.querySelector('button');
 close.onclick=()=>dismiss(true);
 position();close.focus({preventScroll:true});
});
document.addEventListener('keydown',ev=>{
 if(owner&&ev.key==='Tab'&&ev.shiftKey&&ev.target===tip.querySelector('button')){ev.preventDefault();dismiss(true);return;}
 if(owner&&ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();dismiss(true);}
},true);
document.addEventListener('focusin',ev=>{if(tip&&ev.target!==owner&&!tip.contains(ev.target))dismiss();});
document.addEventListener('close',()=>dismiss(),true);
window.addEventListener('resize',position);
document.addEventListener('scroll',position,true);
})();
