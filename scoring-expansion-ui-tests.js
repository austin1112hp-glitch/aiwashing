(function(root){"use strict";
function run(env,uiSource,targets){
 const out=[];
 for(const t of targets){
  const els=new Map(),downloads=[];let blob;
  const el=id=>{if(!els.has(id))els.set(id,{id,value:"",innerHTML:"",textContent:"",hidden:false,events:{},addEventListener(n,f){this.events[n]=f;},setAttribute(){},removeAttribute(){},querySelectorAll(){return[];},contains(){return false;},append(){},focus(){},scrollIntoView(){},remove(){},click(){downloads.push({name:this.download,blob});}});return els.get(id);};
  const document={getElementById:el,addEventListener(){},createElement:()=>el("download"+downloads.length),body:{append(){}}};
  try{
   new Function("globalThis","document","window","location","URLSearchParams","URL","Blob","setTimeout",uiSource)(
    env,document,{print(){}},{search:""},class{get(){return null;}},
    {createObjectURL(v){blob=v;return"blob:test";},revokeObjectURL(){}},
    class{constructor(parts){this.content=parts.join("");}},()=>{});
   el("company-choice").value=t.symbols[0];el("company-choice").events.input();
   if(!el("company-suggestions").innerHTML.includes(env.AIReview.escapeHTML(t.company)))throw Error("Expected issuer absent from suggestions");
   el("company-choice").events.keydown({key:"Enter",preventDefault(){}});
   if(t.score!==null&&!el("company-status").textContent.includes(t.score+" out of 100"))throw Error("Displayed score mismatch");
   el("company-json").events.click();el("company-html").events.click();
   const json=JSON.parse(downloads[0].blob.content),html=downloads[1].blob.content;
   if(json.id!==t.id||json.score!==t.score||json.conditional!==t.conditional)throw Error("JSON identity/score/status mismatch");
   if(t.status&&(json.screeningStatus!==t.status||!html.includes(env.AIReview.escapeHTML(json.eligibility.reason))))throw Error("Eligibility status/reason missing from export");
   const c=t.claim?json.review.claims.find(c=>c.claim===t.claim):json.review.claims.find(c=>c.research_pass_id==="expansion-2026-12-09");
   if(!c||!html.includes(env.AIReview.escapeHTML(c.evidence))||!html.includes(env.AIReview.escapeHTML(c.limitations)))throw Error("Evidence or qualification missing");
   for(const id of [...c.source_ids,...c.evidence_source_ids]){
    const s=json.review.sources.find(s=>s.id===id);
    if(!s||!html.includes(env.AIReview.escapeHTML(s.url)))throw Error("Source missing from export");
   }
   out.push({id:t.id,pass:true,checks:["typed ticker suggestions","selection","display score","JSON export","HTML export","source retention","qualification and conditional status"]});
  }catch(e){out.push({id:t.id,pass:false,error:e.message});}
 }
 return out;
}
root.runScoringExpansionUITests=run;
})(globalThis);
