(()=>{
const D=ScreeningDirectory,S=Sensitivity,C=AICompanyData,$=id=>document.getElementById(id);
const all=D.entries('all',C,SP500Data,CSI300Data,TSXData).map(c=>D.assess(c,C,AICompanyScreening)),scored=all.filter(a=>a.score!==null),flag=scored.filter(a=>a.score<100),prior=flag.filter(a=>a.originalScore!==null);
const cases=C.companies.map(c=>AICompanyScreening.assess(c)),date='2026-12-20';
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
function save(filename,content,type='application/json'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const group=(rows,fn)=>[...new Set(rows.flatMap(fn))].map(name=>({name,rows:rows.filter(a=>[fn(a)].flat().includes(name)),n:rows.length})).sort((a,b)=>b.rows.length-a.rows.length);
const coverage=(rows,fn)=>group(rows,fn).map(g=>({...g,n:g.rows.length,rows:g.rows.filter(a=>a.score!==null)}));
const eligible=all.filter(a=>a.score!==null||a.screeningStatus==='insufficient_evidence');
const types=a=>a.types.map(k=>D.categories[k.id||k][0]);
const views=[
 ['Coverage by market',all,coverage(all,a=>a.collection),'Scored entries divided by all entries in each market.'],
 ['Coverage among eligible entries',eligible,coverage(eligible,a=>a.collection),'Scored entries divided by known eligible entries in each market. Eligibility is incomplete.'],
 ['Distribution of reviewed scores',scored,group(scored,a=>a.score===100?'100 · bounded support':a.score>=80?'80–99':a.score>=60?'60–79':a.score>=40?'40–59':'0–39'),'Each scored company appears once.'],
 ['Mechanisms in directory concerns',flag,group(flag,types),'Entries with a discrepancy, including conditional evidence. Categories overlap.'],
 ['Evidence status',scored,group(scored,a=>a.conditional?'Conditional concern':a.score<100?'Documented concern':'Supported in scope'),'Each scored entry appears once.'],
 ['Confidence in scored entries',scored,group(scored,a=>a.confidence),'Lowest recorded confidence among contributing concerns, or supported claims.'],
 ['Assessment coverage by sector',all,coverage(all,a=>a.sector),'Scored entries divided by entries in each analytical sector.'],
 ['Period of the concern',flag,group(flag,a=>a.scope.map(s=>({historical:'Historical',current:'Reviewed version',undated:'Continuity unknown'})[s]||s)),'A reviewed version may have since changed.'],
 ['Changes from v1 to v2',prior,group(prior,a=>a.score===a.originalScore?'Unchanged':a.score>a.originalScore?'Higher score':'Lower score'),'Previously flagged directory entries with an archived score.'],
 ['Archived library v1.0 · mechanisms',cases,group(cases,c=>c.score===null?['Unscored']:types(c)),'Original v1.0 training scenarios, including disputed accounts. Categories overlap.'],
 ['Coverage by industry',all,coverage(all,a=>a.industry),'Scored divided by total within industry. Very small samples are descriptive only.']
];
const opt=(v,t)=>new Option(t,v);
views.forEach(([title],i)=>$('view').add(opt(i,title)));
let svg,current,changes;
function plot(title,subtitle,groups){
 const h=102+groups.length*32;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 '+h+'" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect width="100%" height="100%" fill="white"/><g fill="#15364a" font-family="Arial,sans-serif"><text x="12" y="28" font-size="21" font-weight="bold">'+esc(title)+'</text><text x="12" y="54" font-size="12">'+esc(subtitle)+'</text>'+groups.map((v,i)=>{
 const y=80+i*32;
 return '<text x="12" y="'+y+'" font-size="'+(Math.min(14,590/v.name.length))+'">'+esc(v.name)+'</text><rect x="382" y="'+(y-14)+'" width="326" height="17" fill="#edf2f4"/><rect x="382" y="'+(y-14)+'" width="'+(326*v.rows.length/(v.n||1))+'" height="17" fill="#11776e"/><text x="720" y="'+y+'" font-size="15">'+v.rows.length+' / '+v.n+' · '+pct(v.rows.length,v.n)+'</text>';
 }).join('')+'</g></svg>';
}
function bars(groups,interactive=false){
 return '<ul class="study-bars">'+groups.map((v,i)=>'<li>'+(interactive?'<button type="button" data-group="'+i+'" aria-controls="links">'+esc(v.name)+'</button>':'<span>'+esc(v.name)+'</span>')+'<b>'+v.rows.length+' / '+v.n+' · '+pct(v.rows.length,v.n)+'</b><div><i style="width:'+100*v.rows.length/(v.n||1)+'%"></i></div></li>').join('')+'</ul>';
}
function links(){
 const v=current[2][+$('group').value];
 $('links').innerHTML=(current[1]===cases?'':'<div class="confidence compare-key">Evidence confidence '+ResearchVisuals.confidenceHelp()+'</div>')+(v.rows.map(a=>'<a href="'+(a.caseId?'aiwashingcases.html#'+a.caseId:'aiwashingdetector.html?company='+encodeURIComponent(a.company))+'"><span>'+esc(a.company)+' · '+(a.score??'Unscored')+'</span>'+(a.caseId?'':ResearchVisuals.confidence(a.confidence,'',true))+'</a>').join('')||'No scored records.');
}
function render(){
 current=views[+$('view').value];const [title,pop,groups,note]=current;
 const caption=date+' · '+(pop===cases?'Historical scenarios':'Directory entries')+' · n = '+pop.length+' · '+note;
 svg=plot(title,caption,groups);
 const observations=[
  scored.length+' of '+all.length+' directory entries have a score ('+pct(scored.length,all.length)+').',
  (eligible.length-scored.length)+' known eligible entries lack sufficient evidence for a score.',
  'A score of 100 describes support for the claims reviewed. Other claims may remain untested.',
  'The most frequent label among these '+flag.length+' entries is “'+groups[0].name+'”.',
  flag.filter(a=>a.conditional).length+' of the '+flag.length+' concerns depend on conditional evidence.',
  'Confidence describes the strength of the sources behind each assessment.',
  'The share of entries reviewed differs across sectors. Compare the denominators before drawing conclusions.',
  'A historical concern does not establish that the current product has the same issue.',
  'A change in rubric can move a score even when the evidence stays the same.',
  'The library contains '+cases.length+' selected examples for training. One case can illustrate several mechanisms.',
  'A single scored company can account for all the coverage in a small industry.'
 ];
 $('chart').innerHTML='<p class="reading">'+esc(observations[+$('view').value])+'</p><p class="chart-note">'+esc(caption)+'</p>'+bars(groups,true)+'<p class="caption">Select a label to inspect the records behind its count.</p>';
 $('group').replaceChildren(...groups.map((x,i)=>opt(i,x.name+' · '+x.rows.length)));links();
}
$('chart').onclick=event=>{
 const control=event.target.closest('button[data-group]');
 if(!control)return;
 $('group').value=control.dataset.group;links();
 $('group').closest('details').open=true;$('group').focus();
};
$('view').onchange=render;$('group').onchange=links;render();
$('svg').onclick=()=>save('figure.svg',svg,'image/svg+xml');
$('csv').onclick=()=>save('chart.csv','"Population","Group","Count","Denominator","Date"\r\n'+current[2].map(x=>[current[0],x.name,x.rows.length,x.n,date].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv');
$('data').onclick=()=>save('records.json',JSON.stringify({population:current[0],date,definition:current[3],records:current[1]}));
function stability(){
 const weights=$('scheme').value.split(',').map(Number),rule=$('combine').value;
 changes=flag.map(a=>{const after=S.score(a,weights,rule),main=S.factors(a).find(c=>c.score===a.calculation.base);return {company:a.company,score:a.score,after,change:after-a.score,...S.indicators(main),confidence:a.confidence};}).sort((x,y)=>Math.abs(y.change)-Math.abs(x.change));
 const n=flag.length,r=S.rho(changes.map(x=>x.score),changes.map(x=>x.after)),multiple=flag.filter(a=>a.calculation.incidents.length>1).length;
 const shifts=S.perturb(flag).sort((a,b)=>b.mean-a.mean);
 const groups=group(changes,x=>x.change===0?'Unchanged':(x.change>0?'Higher by ':'Lower by ')+(Math.abs(x.change)>5?'over 5':'1–5'));
 const caption=date+' · Directory concerns · n = '+n+' · '+weights.join(' / ')+' · '+rule;
 $('stability').innerHTML='<p><strong>Rank correlation '+(r?.toFixed(2)??'unavailable')+'</strong> · '+changes.filter(x=>Math.abs(x.change)<=5).length+' of '+n+' remain within five points. '+multiple+' entries have multiple independently coded incidents.'+(!multiple?' This sample cannot distinguish the aggregation rules.':'')+'</p><p>'+esc(caption)+'</p>'+bars(groups)+'<p>Mean absolute change after adding five weight points to one factor at a time, across '+n+' concerns</p>'+shifts.map(x=>'<div>'+x.factor+' · '+x.mean.toFixed(1)+' points <meter min="0" max="5" value="'+x.mean+'"></meter></div>').join('');
 $('changes').innerHTML='<div class="scroll" tabindex="0"><table><tr>'+['Issuer','Published','Scenario','Change','Integrity','Impact /20','Confidence'].map(x=>'<th>'+x+(x==='Confidence'?'<span class="confidence">'+ResearchVisuals.confidenceHelp()+'</span>':'')+'</th>').join('')+'</tr>'+changes.map(x=>'<tr>'+Object.entries(x).map(([key,v])=>'<td>'+(key==='confidence'?ResearchVisuals.confidence(v,'',true):esc(v))+'</td>').join('')+'</tr>').join('')+'</table></div>';
}
$('export-changes').onclick=()=>save('sensitivity.json',JSON.stringify({date,weights:$('scheme').value,aggregation:$('combine').value,changes,perturbations:S.perturb(flag)}));
$('scheme').onchange=$('combine').onchange=stability;stability();
})();
