(()=>{
const examples=[
 ['Lightspeed · paraphrase','The assistant lets a retailer ask about sales in everyday language.','A product reviewer describes asking which items sell best using a retailer’s own data.',0,'The review corroborates the feature. It does not measure how often answers are right. Try the same question against a report with known totals.','https://www.business.com/reviews/lightspeed-pro/','Product review'],
 ['Fictional example','Our AI processes every application without human review.','An independent audit of the advertised version finds a person must approve every application.',1,'The word “every” makes this testable. A required approval contradicts full autonomy. Ask for an intervention rate and distinguish drafting from approval.'],
 ['Workado · historical paraphrase','The AI detector achieves 98% accuracy across content.','The FTC complaint gives 74.5% overall on mixed non-academic text and 53.2% detection on its AI-written subset. The model had been trained or tuned for academic work.',1,'The broad claim includes general content. The comparison challenges that breadth. It does not tell us how the tool performs on every academic task. Check which texts were tested.','aiwashingcases.html#AW011','Case record and FTC sources'],
 ['Fictional example','Our AI cuts support costs in half.','The seller reports that a team generated twice as many draft responses. No cost figures are available.',3,'Draft volume and cost are different measures. Compare staffing, correction time and software costs over matched periods before accepting or rejecting the promise.'],
 ['Fictional example','The AI assistant works offline on this phone.','Two independent labs tested the same release on that model. One documented offline completion. The other recorded a mandatory server request.',2,'Both observations matter. Check cached downloads, setup and network logs, then repeat the same task on reset devices.']
];
const $=id=>document.getElementById(id),labels=['Supported','Contradicted','Disputed','Insufficient evidence'];let i=0;
function show(){
 const [name,claim,observation,answer,explain,url,title]=examples[i];
 $('step').textContent=(i+1)+' of '+examples.length+' · '+name;
 $('question').textContent=claim;$('observed').textContent=observation;
 $('choices').replaceChildren();$('feedback').replaceChildren();$('next').hidden=true;
 labels.forEach((label,j)=>{
 const b=document.createElement('button');b.textContent=label;
 b.setAttribute('aria-pressed','false');
 b.onclick=()=>{
 for(const choice of $('choices').children)choice.setAttribute('aria-pressed',String(choice===b));
 $('feedback').innerHTML='<h3>'+(answer===j?'Yes. ':'Review the evidence again. ')+labels[answer]+'</h3><p>'+explain+'</p>'+(url?'<p><a href="'+url+'">'+title+'</a></p>':'');
 $('next').hidden=false;$('next').textContent=i===examples.length-1?'Start again':'Next example';
 };
 $('choices').append(b);
 });
}
$('next').onclick=()=>{i=(i+1)%examples.length;show();$('question').focus();};show();
})();
