(function(root){
 'use strict';
 const mapping={SP0000320193:{file:'apple.svg',name:'Apple'},SP0000789019:{file:'microsoft.svg',name:'Microsoft'},CSI000333:{file:'midea.svg',name:'Midea'},AW026:{file:'apple.svg',name:'Apple'},AW088:{file:'microsoft.svg',name:'Microsoft'}};
 const alternate={"TSXTHO0001":"TRI","TSXOPE0001":"OTEX","TSXCAN0192":"GOOS","TSXBAL0003":"BLDP","TSXWAS0004":"WCN","TSXCAN0041":"CTC-A.TO"};
 const aliases={AW043:'SP0001318605',AW046:'TSXTHO0001',AW053:'SP0001652044',AW054:'SP0000051143',AW091:'SP0001326801',AW098:'CSI002230'};
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function initials(name){return String(name||'?').split(/\s+/).filter(Boolean).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();}
 function html(id,name){
  const asset=mapping[id],ticker=alternate[id]||root.CompanyMarks?.[aliases[id]||id]||'';
  const url=asset?'assets/logos/'+asset.file:/^!?[a-z0-9.-]+$/i.test(ticker)?'https://images.financialmodelingprep.com/symbol/'+ticker.replace(/^!/,'')+'.png':'';
  return '<span class="company-logo" aria-hidden="true"><span>'+esc(initials(name))+'</span>'+(url?'<img src="'+esc(url)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="46" height="46"'+(ticker.startsWith('!')?' class="light-mark"':'')+'>':'')+'</span>';
 }
 function mount(scope){(scope||document).querySelectorAll('.company-logo img').forEach(img=>{const fallback=()=>img.remove();img.addEventListener('error',fallback,{once:true});if(img.complete&&img.naturalWidth===0)fallback();});}
 root.CompanyLogos={mapping,alternate,initials,html,mount};
})(globalThis);
