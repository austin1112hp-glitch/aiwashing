/* AI Claim Review — transparent, browser-local screening rules. No model or network calls. */
(function (root) {
  "use strict";
  const VERSION = "1.0.0";
  const RULES = [
    {id:"use", title:"Actual AI use", pattern:/\b(?:AI[- ]powered|uses? AI|using AI|artificial intelligence|machine learning|neural network|AI algorithms?)\b/i, question:"Which deployed component performs this function? Request architecture, inference logs, vendor contracts and a reproducible demonstration.", cases:["AW001","AW008","AW090"]},
    {id:"automation", title:"Automation and human work", pattern:/\b(?:fully automat\w*|autonomous|without human|no human|end.to.end|automates?|automat(?:ed|ion)|replaces? .*?(?:staff|workers|agents))\b/i, question:"Map each workflow step and measure human intervention, including outsourced work and exceptions. Compare the same task and product version.", cases:["AW004","AW008","AW080","AW096"]},
    {id:"performance", title:"Performance and productivity", pattern:/\b(?:accurac\w*|accurate|precision|faster|productiv\w*|outperform\w*|superior|speedup|saves? .*?(?:time|cost)|benchmark|state.of.the.art|smartest)\b|\d+(?:\.\d+)?\s*%/i, question:"Request the test protocol, denominator, baseline, sample, uncertainty and independent replication. Does the test match advertised users and conditions?", cases:["AW011","AW088","AW092","AW100"]},
    {id:"returns", title:"Investment and earnings promises", pattern:/\b(?:returns?|profits?|earnings|passive income|risk.free|no risk|low risk|guaranteed|stock.?pick\w*|trading gains)\b/i, question:"Separate live trading from simulations and deposit-funded payouts. Request audited results net of fees, drawdowns, custody records and the actual AI trading role.", cases:["AW006","AW070","AW072","AW081"]},
    {id:"safety", title:"Safety, reliability and fairness", pattern:/\b(?:safe|safety|protect\w*|reliable|reliability|bias.free|unbiased|fairness|hallucination|error.free|never fails|detects? all|prevents? all)\b/i, question:"Identify the exact safeguard, failure modes, affected population and deployment evidence. A safety aspiration or one successful test cannot establish a universal guarantee.", cases:["AW012","AW013","AW067","AW093"]},
    {id:"provenance", title:"Ownership, origin and affiliation", pattern:/\b(?:proprietary|own (?:AI|model|technology)|developed (?:entirely )?in.house|sovereign|official|affiliat\w*|independently developed|built from scratch)\b/i, question:"Check model licenses, supplier attribution, ownership and authorized affiliations. Genuine third-party AI is legitimate when represented accurately.", cases:["AW075","AW077","AW078","AW082"]},
    {id:"availability", title:"Availability and scope", pattern:/\b(?:available now|today|already|launch|coming soon|plan to|will (?:use|offer|launch)|pilot|beta|roadmap)\b/i, question:"Compare dated marketing with release notes and access conditions. Distinguish deployed features, limited pilots and clearly disclosed future plans.", cases:["AW026","AW094"]},
    {id:"manual", title:"Reviewer-defined claim", pattern:null, question:"State the exact testable representation, its audience, the evidence needed to evaluate it and a plausible alternative explanation.", cases:[]}
  ];
  const AI = /\b(?:AI|artificial intelligence|machine learning|LLM|neural|ChatGPT|Copilot|chatbot|generative)\b/i;
  const QUALIFIER = /\b(?:not|never|no guarantee|may|might|plan|planned|pilot|beta|human review|human.assisted|third.party|experimental|up to|approximately)\b/i;
  const RELATIONS = ["unreviewed","missing","supports","contradicts","mixed","not-applicable"];
  const TYPES = ["unknown","company","regulator","court","independent","journalism","complaint"];
  const STATUSES = ["unknown","allegation","settlement","finding","test","response"];
  const str = (v, n=10000) => typeof v === "string" ? v.slice(0,n) : "";
  const rule = id => RULES.find(r=>r.id===id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function safeURL(value) {
    // Conservative clickable references: HTTP(S), ordinary hostnames, no credentials or control characters.
    return typeof value === "string" && /^https?:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::[0-9]{1,5})?(?:[/?#][^\s\\]*)?$/i.test(value) && !/[\u0000-\u001f\u007f]/.test(value) ? value : "";
  }
  function blankClaim(text="", id="C1") {
    return {id,text,rules:["manual"],qualifiers:false,origin:"manual",start:null,end:null,scopeNote:"",
      relation:"unreviewed",evidence:"",source:"",sourceType:"unknown",status:"unknown",
      evidenceDate:"",matched:false,counterevidence:"",response:"",responseSource:"",
      numeric:{claimed:"",observed:"",unit:"",direction:"higher",comparable:false,context:""}};
  }
  function extract(text) {
    if(typeof text!=="string" || text.length>50000) throw Error("Paste at most 50,000 characters.");
    const pieces=text.match(/[^\n]+/g)||[];
    let offset=0, previousAI=false; const claims=[];
    for(const line of pieces) {
      const lineAt=text.indexOf(line,offset); offset=lineAt+line.length;
      const sentences=line.split(/(?<=[.!?])\s+(?=[A-Z])/u); let local=0;
      for(const segment of sentences) {
        const at=line.indexOf(segment,local); local=at+segment.length;
        const trimmed=segment.trim(); if(!trimmed) continue;
        const direct=AI.test(trimmed);
        const contextual=previousAI && /^(?:it|our (?:system|tool|model|platform)|the (?:system|tool|model|platform))\b/i.test(trimmed);
        previousAI=direct;
        if(!direct&&!contextual) continue;
        const matched=RULES.filter(r=>r.pattern&&r.pattern.test(trimmed)).map(r=>r.id);
        const c=blankClaim(trimmed,"C"+(claims.length+1));
        c.rules=matched.length?matched:["manual"]; c.qualifiers=QUALIFIER.test(trimmed);
        c.origin="extracted"; c.start=lineAt+at+segment.indexOf(trimmed); c.end=c.start+trimmed.length;
        claims.push(c);
      }
    }
    return {claims:claims.slice(0,30),omitted:Math.max(0,claims.length-30)};
  }
  function numericGap(n) {
    if(!n || !n.comparable) return {available:false,reason:"No reviewer-confirmed comparable measurements."};
    if(!str(n.unit).trim() || !str(n.context).trim()) return {available:false,reason:"Supply the unit and matching test context."};
    const parse=v=>typeof v==="number"?v:(typeof v==="string"&&v.trim()!==""?Number(v):NaN);
    const a=parse(n.claimed), b=parse(n.observed);
    if(!Number.isFinite(a)||!Number.isFinite(b)) return {available:false,reason:"Both measurements must be finite numbers; unknown is not zero."};
    if(n.unit==="%" && (a<0||a>100||b<0||b>100)) return {available:false,reason:"Percentage measurements must lie between 0 and 100."};
    if(!["higher","lower"].includes(n.direction)) return {available:false,reason:"Choose whether higher or lower means better."};
    const gap=Number(((n.direction==="lower"?b-a:a-b)).toFixed(8));
    return {available:true,claimed:a,observed:b,unit:n.unit,gap,gapUnit:n.unit==="%"?"percentage points":n.unit,shortfall:gap>0,context:n.context};
  }
  function evaluateClaim(c, claimDate="") {
    const selected=(c.rules||[]).map(rule).filter(Boolean);
    const questions=[...new Set((selected.length?selected:[rule("manual")]).map(r=>r.question))];
    const notes=[], gaps=[];
    const evidencePresent=!!str(c.evidence).trim();
    const identified=!!str(c.source).trim();
    const complete=evidencePresent&&identified&&c.matched===true;
    const authoritative=["regulator","court","independent"].includes(c.sourceType) && ["finding","test"].includes(c.status);
    let state="Unreviewed", priority=1, reason="A language match is a review prompt, not evidence of deception.";
    if(c.relation==="not-applicable") {state="Outside reviewed scope";priority=0;reason="The reviewer excluded this representation; the reason remains in the record.";if(!str(c.scopeNote).trim())gaps.push("Record why this claim is outside scope.");}
    else if(c.relation==="missing") {state="Evidence gap";reason="Substantiation is unavailable to this reviewer. That does not establish the claim is false.";}
    else if(["supports","contradicts","mixed"].includes(c.relation)) {
      if(!complete) {state="Evidence needs verification";priority=2;reason="An assessment was selected without an excerpt, source reference and confirmed scope match.";}
      else if(c.relation==="mixed"||str(c.counterevidence).trim()) {state="Contested / expert review";priority=3;reason="Material conflicting evidence needs reconciliation before a firm conclusion.";}
      else if(c.relation==="supports") {state="Support recorded";priority=0;reason="The reviewer records support for this claim's scope. This is not independent certification by the tool.";}
      else if(authoritative) {state="Documented contradiction";priority=4;reason="The reviewer links a matching finding or independent test to a conflicting representation. Legal liability remains a separate determination.";}
      else {state="Alleged / unverified contradiction";priority=3;reason="A conflict is reported, but the source or procedural status does not establish a finding or independent test.";}
    }
    if(c.relation!=="not-applicable"){
      if(!evidencePresent)gaps.push("Obtain the evidence excerpt or test result.");
      if(!identified)gaps.push("Record the source URL or document identifier and page.");
      if(!c.matched)gaps.push("Check that evidence covers the same claim, product version, users and conditions.");
      if(!c.evidenceDate)gaps.push("Record the evidence date.");
      if(c.sourceType==="unknown")gaps.push("Identify the source type.");
      if(c.status==="unknown")gaps.push("Identify whether this is an allegation, finding, settlement, test or response.");
    }
    if(c.qualifiers)notes.push("Qualification or negation detected. Read the full context before treating this as an absolute promise.");
    if(claimDate&&c.evidenceDate&&c.evidenceDate>claimDate)notes.push("Evidence postdates the claim. It does not by itself establish what substantiation existed at publication.");
    if(!str(c.response).trim())notes.push("Company response not recorded. Request it and preserve any correction or explanation.");
    const measurement=numericGap(c.numeric);
    if(measurement.available && !complete)notes.push("The numerical comparison is reviewer-entered and not yet linked to verified matching evidence.");
    if(measurement.available&&((measurement.shortfall&&c.relation==="supports")||(!measurement.shortfall&&c.relation==="contradicts"))) {
      notes.push("The numerical direction and selected evidence relationship differ; reconcile their scopes.");
      if(c.relation!=="not-applicable"){state="Contested / expert review";priority=Math.max(priority,3);}
    }
    return {id:c.id,state,priority,reason,questions,gaps,notes,measurement};
  }
  function analyze(review, now=new Date().toISOString()) {
    const results=review.claims.map(c=>evaluateClaim(c,review.claimDate));
    const count=state=>results.filter(r=>r.state===state).length;
    const max=Math.max(0,...results.map(r=>r.priority));
    const queue=max>=4?"Prioritize evidence review":max>=3?"Resolve disputed evidence":max>=2?"Verify source and scope":max>=1?"Collect and review evidence":"No unresolved flags in reviewed scope";
    return {schema:"ai-claim-review/1",rulesVersion:VERSION,generatedAt:now,review,
      summary:{claims:results.length,documentedContradictions:count("Documented contradiction"),disputed:count("Contested / expert review")+count("Alleged / unverified contradiction"),evidenceGaps:count("Evidence gap"),unreviewed:count("Unreviewed"),supported:count("Support recorded"),queue,impact:review.impact||"unspecified"},
      results,notice:"Research screening, not a finding of AI washing or a probability of misconduct. Language rules are English-only and unvalidated on a representative sample. Human input controls evidence assessments; sources are not fetched or authenticated."};
  }
  function importReview(raw) {
    if(!raw||raw.schema!=="ai-claim-review/1"||!raw.review||!Array.isArray(raw.review.claims)||raw.review.claims.length>30)throw Error("Use an AI Claim Review JSON export with at most 30 claims.");
    const input=raw.review, clean={};
    ["company","industry","jurisdiction","reviewer","claimDate","claimSource","claimText","impact","context"].forEach(k=>clean[k]=str(input[k],k==="claimText"?50000:10000));
    clean.claims=input.claims.map((x,i)=>{
      if(!x||typeof x!=="object")throw Error("Invalid claim record.");
      const c=blankClaim(str(x.text),"C"+(i+1));
      ["scopeNote","evidence","source","evidenceDate","counterevidence","response","responseSource"].forEach(k=>c[k]=str(x[k]));
      c.rules=Array.isArray(x.rules)?[...new Set(x.rules.filter(id=>!!rule(id)))]:["manual"];if(!c.rules.length)c.rules=["manual"];
      c.relation=RELATIONS.includes(x.relation)?x.relation:"unreviewed";
      c.sourceType=TYPES.includes(x.sourceType)?x.sourceType:"unknown";c.status=STATUSES.includes(x.status)?x.status:"unknown";
      // Imported reviewer confirmations must be rechecked; never trust an imported conclusion.
      c.matched=false;c.qualifiers=QUALIFIER.test(c.text);c.origin="imported";
      const n=x.numeric||{};["claimed","observed","unit","context"].forEach(k=>c.numeric[k]=str(typeof n[k]==="number"?String(n[k]):n[k]));
      c.numeric.direction=n.direction==="lower"?"lower":"higher";c.numeric.comparable=false;
      return c;
    });
    return clean;
  }
  const api={VERSION,RULES,RELATIONS,TYPES,STATUSES,extract,blankClaim,numericGap,evaluateClaim,analyze,importReview,escapeHTML:esc,safeURL};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  root.AIReview=api;
})(typeof globalThis!=="undefined"?globalThis:this);
