(function(root){
"use strict";
const VERSION="2.0.0";
const TYPES={
human:{name:"Concealed human work",description:"Staff supplied work represented as machine output."},
expertise:{name:"Misrepresented expertise",description:"Specialist credentials or expertise were overstated."},
use:{name:"Misrepresented AI use",description:"The marketed AI function was absent or not used as described."},
automation:{name:"Overstated automation",description:"Human work or supervision exceeded the impression conveyed."},
performance:{name:"Overstated performance",description:"Accuracy, productivity or capability claims exceeded the supporting evidence."},
returns:{name:"Misleading AI-linked returns",description:"AI was used to support unsubstantiated or misleading earnings, profit or risk promises."},
safety:{name:"Overstated safeguards",description:"Safety, reliability or fairness assurances exceeded the demonstrated protections."},
provenance:{name:"Misrepresented origin or affiliation",description:"Ownership, independence, product identity or official affiliation was misrepresented."},
availability:{name:"Overstated availability",description:"A future, limited or unfinished feature was presented too broadly as available."},
disclosure:{name:"Missing material qualifications",description:"Important conditions, dependencies or limitations were insufficiently explained."},
validation:{name:"Misleading validation or benchmarks",description:"Tests, demonstrations or benchmark presentation did not substantiate the advertised conclusion."}
};
const LEVELS=[
{name:"No identified concern",deduction:0,definition:"No AI-washing concern identified within the reviewed scope; this is not a guarantee about unreviewed activity."},
{name:"Limited",deduction:20,definition:"A bounded disclosure, availability or provenance concern; not a finding that the underlying AI is absent."},
{name:"Moderate",deduction:40,definition:"A material benefit or assurance lacks adequate support, or the evidence has significant interpretive limits."},
{name:"Substantial",deduction:60,definition:"A specific advertised capability, automation level, evaluation or delivery claim conflicts substantially with the described evidence."},
{name:"Extensive",deduction:80,definition:"The record describes fabricated validation, concealed human delivery, or materially misleading AI-linked investment results."},
{name:"Fundamental",deduction:100,definition:"The advertised AI function or trading operation is described as nonexistent, unused or wholly fictitious in the cited record."}
];
function evidenceClass(c){
if(c.screening?.extentLevel===0)return {key:"none",label:"No AI-washing concern identified in reviewed scope",conditional:false,explanation:"This assessed scope contains no identified concern; it is not assurance about other claims or current operations."};
const s=c.evidence_status||"";
if(["AW050","AW051","AW052","AW065","AW082","AW087","AW089"].includes(c.id))return {key:"conditional",label:"Conditional concern — no AI-washing finding",conditional:true,explanation:"The cited action or clarification has a narrower scope than an AI-washing finding."};
if(["AW066","AW049","AW069"].includes(c.id))return {key:"mixed",label:"Mixed evidence / procedural status",conditional:true,explanation:"Related findings or proceedings do not adjudicate every AI-specific allegation. Read the limitations."};
if(/Company clarification|Public correction|Company-acknowledged/.test(s))return {key:"correction",label:"Corrected AI claim — intent not established",conditional:false,explanation:"A correction supports a historical representation gap; it does not establish deliberate deception or a continuing problem."};
if(/Regulatory findings|Court default judgment|Criminal guilty plea|Benchmark organizer findings|Advertising ruling upheld/.test(s)||s==="Advertising self-regulation")return {key:"documented",label:"Documented claim concern in the cited record",conditional:false,explanation:"A finding, admission or advertising decision supports the concern within its stated scope. That is not a company-wide fraud verdict."};
if(/settlement/i.test(s))return {key:"settled",label:"Settled AI-washing allegations",conditional:true,explanation:"Settlement alone is not an admission or a trial finding; the score reflects the described claim gap."};
if(/allegations|warning|Police investigation|cease-and-desist/i.test(s))return {key:"alleged",label:"Alleged or suspected AI-washing pattern",conditional:true,explanation:"The cited record does not establish a final AI-specific liability finding. The extent score is conditional on the described gap being accurate."};
return {key:"contested",label:"Reported or contested AI-washing concern",conditional:true,explanation:"Reporting, methodological criticism or a complaint supports scrutiny, with the response and limitations retained."};
}
function calculate(parts){
 if(!Array.isArray(parts)||parts.length!==4||![50,20,15,15].every((max,i)=>Number.isInteger(parts[i])&&parts[i]>=0&&parts[i]<=max))return null;
 const total=parts.reduce((n,x)=>n+x,0);
 return total&&!parts[0]?null:100-total;
}
function assess(c){
if(!c||!c.screening||!Number.isInteger(c.screening.extentLevel)||!LEVELS[c.screening.extentLevel])throw Error("Company has no reviewed scoring profile. Do not assign 100 to missing evidence.");
if(!Array.isArray(c.screening.types)||(c.screening.extentLevel>0&&!c.screening.types.length)||c.screening.types.some(t=>!TYPES[t]))throw Error("Invalid reviewed type profile.");
if(!c.sources?.length||!c.chart?.documented_outcome||!c.ai_claim)throw Error("Insufficient source material for a company score.");
const legacy=LEVELS[c.screening.extentLevel], evidence=evidenceClass(c),review=c.screening.reassessment;
if(!review||review.rubric_version!==2||review.original_score!==100-legacy.deduction)throw Error("Missing or stale factor assessment.");
const score=calculate(review.deductions);
if(score!==review.score||(score===null?(!review.abstention||review.deductions!==null):(!review.factor_notes||review.factor_notes.length!==4||review.factor_notes.some(s=>!s.trim()))))throw Error("Invalid historical assessment.");
const band=score===null?null:LEVELS[5-Math.floor(score/20)];
return {...review,schema:"ai-company-assessment/2",rubricVersion:VERSION,company:c.company,caseId:c.id,score,extent:band?.name||"Unscored",legacyExtentLevel:c.screening.extentLevel,extentDefinition:score===null?review.abstention:review.factor_basis,deduction:score===null?null:100-score,
original_types:c.screening.types,types:review.types.map(id=>({id,...TYPES[id]})),rationale:review.factor_basis||review.abstention,originalRationale:c.screening.rationale,evidence,claim:c.ai_claim,outcome:c.chart.documented_outcome,limitations:c.limitations,sources:c.sources,
industry:c.industry,market:c.market_category,country:c.country||"Not assessed in this record",evidenceStatus:c.evidence_status,sourceDate:c.source_event_date,dateBasis:c.date_basis||"Date of the cited event/publication; not necessarily the conduct or claim date.",sourceReviewDate:c.reviewed_on,originalReviewDate:c.screening.reviewedOn,scoringReviewDate:review.scored_on,
interpretation:"100 means no AI-washing concern identified in the reviewed evidence, not proof of no AI washing. This is a historical claim-level screening score, not a percentage of AI washing, probability of innocence, measured accuracy or current company-wide audit.",
conditionalScore:score!==null&&evidence.conditional,calculation:score===null?review.abstention:"100 − ("+review.deductions.join(" + ")+") = "+score+"."};
}
function selectCompanies(data,market=""){
return data.companies.filter(c=>!market||c.market_category===market).slice().sort((a,b)=>a.company.localeCompare(b.company));
}
const api={VERSION,calculate,TYPES,LEVELS,assess,evidenceClass,selectCompanies};
root.AICompanyScreening=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
