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
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;observer.unobserve(entry.target);const end=Number(entry.target.dataset.count),start=performance.now();function tick(now){const t=Math.min((now-start)/800,1);entry.target.textContent=Math.round(end*(1-Math.pow(1-t,3))).toLocaleString();if(t<1)requestAnimationFrame(tick);}requestAnimationFrame(tick);}),{threshold:.5});document.querySelectorAll('[data-count]').forEach(el=>observer.observe(el));}
})();
