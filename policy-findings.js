const casesForPolicy=AICompanyData.companies;
const frequencies=[...document.querySelectorAll('[data-frequency]')].map(node=>{
 const n=casesForPolicy.filter(c=>c.screening.reassessment.types.includes(node.dataset.frequency)).length;
 const label=node.parentElement.textContent.trim();
 node.textContent=' · '+n+' of '+casesForPolicy.length;
 return {label,n};
}).sort((a,b)=>b.n-a.n);
document.getElementById('policy-counts').textContent='In the 100 selected historical scenarios reviewed December 20, 2026, the most common labels were '+frequencies.slice(0,3).map(x=>x.label.toLowerCase()+' ('+x.n+')').join(', ')+'. Categories overlap and include conditional accounts. Seven unscored cases contribute no label. These counts describe the library only.';
function openPolicy(){
 const el=document.getElementById(location.hash.slice(1));
 if(el?.tagName==='DETAILS')el.open=true;
}
openPolicy();
window.addEventListener('hashchange',openPolicy);
