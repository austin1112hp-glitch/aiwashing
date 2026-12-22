const casesForPolicy=CaseRelease.cases.filter(c=>c.collection==='current' && !['civil','commitments','pending','reversed'].includes(c.status));
for(const node of document.querySelectorAll('[data-frequency]')){
 const n=casesForPolicy.filter(c=>c.mechanism.includes(node.dataset.frequency)).length;
 node.textContent=' · '+n+' of '+casesForPolicy.length;
}
document.getElementById('policy-counts').textContent='These are proposals. Each count covers a mechanism among '+casesForPolicy.length+' contemporary incidents with court or administrative outcomes, consent orders, advertising decisions or corrections (library v'+CaseRelease.meta.version+', cutoff '+CaseRelease.meta.cutoff+'). Tags overlap. We exclude unresolved allegations, commitments without findings and private settlements. These are intervention examples, not counts of proven violations.';
function openPolicy(){
 const el=document.getElementById(location.hash.slice(1));
 if(el?.tagName==='DETAILS')el.open=true;
}
openPolicy();
window.addEventListener('hashchange',openPolicy);
