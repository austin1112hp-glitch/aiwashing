(function(root){
 'use strict';
 const mapping={SP0000320193:{file:'apple.svg',name:'Apple'},SP0000789019:{file:'microsoft.svg',name:'Microsoft'},CSI000333:{file:'midea.svg',name:'Midea'},AW026:{file:'apple.svg',name:'Apple'},AW088:{file:'microsoft.svg',name:'Microsoft'}};
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function initials(name){return String(name||'?').split(/\s+/).filter(Boolean).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();}
 function html(id,name){const asset=mapping[id];return '<span class="company-logo" aria-hidden="true"><span>'+esc(initials(name))+'</span>'+(asset?'<img src="assets/logos/'+asset.file+'" alt="" loading="lazy" width="46" height="46">':'')+'</span>';}
 function mount(scope){(scope||document).querySelectorAll('.company-logo img').forEach(img=>{const fallback=()=>img.remove();img.addEventListener('error',fallback,{once:true});if(img.complete&&img.naturalWidth===0)fallback();});}
 root.CompanyLogos={mapping,initials,html,mount};
})(globalThis);
