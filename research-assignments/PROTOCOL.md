# Company review protocol

As of November 22, 2026. Use the supplied frozen/reconciled S&P roster. Review public AI-oriented claims, including internal operational claims, with recent activity prioritized and relevant older concerns retained.

Do not assume every company uses no AI merely because search results are sparse. Do not infer washing from generic risk factors, an AI label, poor returns, job cuts, litigation unrelated to misleading AI claims or missing public testing alone.

For each assigned company:
1. Search for a specific AI activity/claim in company or partner technical/product material; open the source.
2. Search independently for evaluation, challenges, limitations or corrections. Open relevant results. A search with no relevant results is recorded as a search outcome, not proof of innocence.
3. Compare the exact scope of the claim with evidence. Preserve conditional/future/up-to wording and disclosed human work.
4. Assign a claim-level score only when the reviewed evidence supports a reasoned opinion under the rubric. 100 means no concern identified in the reviewed claim scope, not proof that the whole company is clean. A narrow, properly qualified and corroborated use claim can receive 100 with limited/moderate evidence confidence. Unsupported lack-of-evidence guesses must stay null.
5. Use no_relevant_claim_found only if the search and documents reviewed did not identify a relevant claim. This is an exclusion from scoring, NOT an assertion that the company does not use AI.
6. Save incremental JSON array records to the assigned output. Do not alter the website or other agents' files.

Scoring anchors: 100 no identified concern within reviewed scope; 80 bounded disclosure/provenance/availability issue; 60 unsupported material benefit or assurance with evidence of that deficiency (not just researcher lack of access); 40 substantial documented/credibly alleged claim-output mismatch; 20 fabricated validation or concealed human delivery/materially misleading investment results; 0 advertised function/trading described as absent or fictitious. Conditional allegations retain conditional labels. Scope and confidence must remain explicit. Every non-null score needs sources and reasoning.

Record schema:
{
"id":"SP...", "company":"...", "symbols":["..."], "reviewed_on":"2026-11-22",
"ai_relevance":"identified|not_found_in_scope|unclear",
"review_status":"assessed|limited|excluded",
"scope":"Specific products/activity/time period examined.",
"searches":["Exact queries performed"],
"claims":[
 {"claim":"Paraphrase, not invented quotation","source_ids":["S1"],
 "evidence":"What supports/contradicts the claim and its limitations",
 "evidence_source_ids":["S2"],"score":100,
 "types":[],"evidence_status":"Company/partner-confirmed deployment; no independent performance test",
 "conditional":false,"reasoning":"Explain score in relation to exact claim and rubric",
 "confidence":"limited|moderate|strong","limitations":"Response, narrower scope, unknowns"}],
"overall_score":100,
"overall_reasoning":"Minimum of assessed claim scores within this review scope; unknown claims not treated as clean.",
"exclusion_note":null,
"limitations":"Coverage limits; this is not an exhaustive/current audit of every product.",
"sources":[{"id":"S1","title":"...","url":"https://...","source_type":"company|partner|regulator|court|independent|reporting","published_on":null,"accessed_on":"2026-11-22"}]
}

Type keys for concerns: use, automation, performance, returns, safety, provenance, availability, disclosure, validation.
Keep prose concise and source-attributed; respect per-source copyright limits. Avoid repeated generic boilerplate in place of evidence. Prefer company-specific source pages over homepages. Do not fabricate URLs, dates, testing results or assurance. If a complete second source cannot be found, record limits instead of implying it exists.

