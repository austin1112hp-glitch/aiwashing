(()=>{
const $=id=>document.getElementById(id),data=EvaluationData,rows=data.records,E=Evaluation;
const pct=x=>x==null?'—':(100*x).toFixed(1)+'%',labels=Object.keys(ClaimEngine.labels);
let result;
function table(headers,rows){return '<div class="scroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function report(results){
 return table(['Method','n','Accuracy','Illustrative 95% interval','Macro-F1','Coverage','Abstention','Decisive'],results.map(({mode,metrics:m})=>[mode,m.n,pct(m.accuracy),m.illustrativeWilson95.map(pct).join(' – '),pct(m.macroF1),pct(m.coverage),pct(m.abstention),pct(m.decisive)]))+results.map(({mode,metrics:m})=>'<details><summary>'+mode+' · class measures and confusion matrix</summary>'+table(['Reference','n','Precision','Recall','F1','False-positive rate'],m.perClass.map(c=>[c.label,c.actual,...[c.precision,c.recall,c.f1,c.falsePositiveRate].map(pct)]))+'<p>Rows are references. Columns are predictions.</p>'+table(['Reference',...labels],m.cm.map((r,i)=>[labels[i],...r]))+'</details>').join('');
}
function refresh(){if(!$('cut').checkValidity())return;result=E.run(data,$('cut').value);$('metrics').innerHTML=report(result);}
function save(x,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
$('cut').onchange=refresh;refresh();
$('export').onclick=()=>save(result,'pilot-results');
$('blind').onclick=()=>save({version:data.version,labels,records:rows.map(({reference,mechanism,reason,limitations,...r})=>({...r,label:'',reason:'',limitations:'',mechanism:''}))},'blind');
$('records').innerHTML=rows.map(r=>'<article><h3>'+r.company+' · '+r.reference+'</h3><a href="'+r.url+'">'+r.documentedBy+' · '+r.original+'</a><p>'+r.reason+' '+r.limitations+'</p>'+r.evidence.map(x=>'<p><a href="'+x.url+'">'+x.date+'</a> '+x.text+'</p>').join('')+'</article>').join('');
const parse=async id=>JSON.parse((await $(id).files[0].text()).replace(/^\uFEFF/,''));
function aligned(file,records,subset=rows){
 if(file.version!==data.version||records.length!==subset.length)throw Error();
 return subset.map(r=>{const hit=records.filter(x=>x.id===r.id);if(hit.length!==1||!labels.includes(hit[0].label))throw Error();return hit[0].label;});
}
$('agree').onclick=async()=>{try{const a=await parse('a'),b=await parse('b'),m=E.metrics(aligned(a,a.records),aligned(b,b.records));$('agreement').textContent='Observed agreement '+pct(m.accuracy)+' · κ '+(m.kappa?.toFixed(2)??'undefined');}catch{$('agreement').textContent='Provide two complete matching packets with valid labels.';}};
$('local').onchange=async()=>{try{const f=await parse('local'),subset=rows.filter(r=>r.documentedBy<=f.cutoff);$('models').innerHTML=report(['text','grounded','quality'].map(mode=>({mode,metrics:E.metrics(subset.map(r=>r.reference),aligned(f,f.runs.filter(x=>x.arm===mode),subset))})));}catch{$('models').textContent='A complete pilot model run is required.';}};
})();
