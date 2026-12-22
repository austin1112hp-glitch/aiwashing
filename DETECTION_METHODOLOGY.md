# How the checker evaluates a claim

Phase 1.2.2 • scope-rules-2.2.2 • mechanisms-1.0 • evidence-1.2 • directory rubric 2

## What counts as AI washing

For this project, an AI-washing concern is an evidence-supported, material difference between the impression an identifiable AI representation would reasonably give its intended audience and what the corresponding product, operation or outcome could substantiate in that setting and period. The difference can involve the capability itself, how widely it works, who performs or owns it, or an omitted condition that would matter to the audience. Proof of intent is unnecessary for this research classification. The classification establishes neither dishonesty nor liability.

Include a representation when a reviewer can identify the speaker or product, original words or demonstration, affected audience, timing, observable proposition, comparable evidence and a reason the difference could change a decision. A company can use genuine AI and still exaggerate its role. A capability that never existed and an overstated rate on a real capability require different evidence.

| Situation | Treatment |
|---|---|
| A matched observation supports the promised task | Report support within the observed scope. Other promises remain open. |
| A matched observation conflicts | Report the narrow conflict. Inspect the complete message, exceptions, consequences and company response before calling it materially misleading. |
| A claim lacks substantiation | Ask for substantiation. Silence or inaccessible internals cannot establish a discrepancy. |
| Technical performance falls short in one setting | Check the advertised setting and normal error allowance. A fallible feature can perform as described. |
| A seller clearly limits a projection, trial, third-party integration or assisted workflow | Assess the qualified statement on its own terms. Evidence of staff or a vendor alone is compatible. |
| The wording is subjective, aspirational or unrelated to AI | No specific proposition or an unresolved interpretation. Never infer a result from reputation. |

The earlier [audit](DETECTOR_TECHNICAL_AUDIT.md) explains why a textual conflict, the reviewed directory and a selected incident are different units. The directory retains evidence, reviewer basis and dated history. The case library preserves allegations, corrections and unresolved interpretations with their original statuses. The advanced worksheet records reviewer-entered relationships. This method governs the public automated checker. It leaves earlier classifications intact. Reviewers should apply the same scope and materiality questions before moving any observation between these contexts.

## From text to a decision

1. **Identify and split.** [claims.js in the detector](detector/claims.js) scans English expressions for AI, models, machine learning and related terms. It separates sentence boundaries and likely coordinated predicates, preserves the original UTF-16 offsets and links some continuations. A reviewer can explicitly confirm AI context for wording such as “operates without manual supervision.” Ordinary automation alone does not establish an AI representation. Names and existing labels are never looked up.
2. **Describe each point.** A single span can produce ownership, automation, processing coverage, adoption, benefit, performance, availability, comparison, safeguards, expertise, testing, integration or task units. Each has a group, action list, original words, qualifiers, autonomy, stage, likely impression and evidence request. The impression is a structured interpretation of wording, not a measured audience response. Named entity recognition is limited. Supply the company, audience and product when needed. Product codes, selected regions, versions, tiers, time expressions, populations and conditions have finite patterns.
3. **Keep qualifications.** Questions and general promotion may yield no testable claim. A plan, trial, hedge, ambiguous quantity, conflicting scope or invalid claim date blocks a firm outcome. Coordinated clauses can inherit a future state or condition. A review of “up to” requires the distribution of achievable results. One example below the maximum cannot refute it. Wording highlights such as “fully” and “proprietary” never act as evidence.
4. **Check sources.** [evidence.js](detector/evidence.js) requires an excerpt, recognized source role, HTTP(S) reference, valid calendar date by the cutoff and explicit scope match. It excludes unverified statuses, allegations and settlements alone. A repeated claim alone is excluded. Dates of observation and publication differ. A later publication needs explicit retrospective coverage or a supplied interval spanning the claim. Without a claim date there is no automatic proof of contemporaneity. Verify dates and any older versions manually.
5. **Match the question before measuring.** A different recognized workflow object, explicit mismatch, outdated record or inconsistent metadata blocks ordinary matching. Compare the scope fields listed below. Extra product, version, region or tier information calls for clarification, subject to a narrow restriction exception for a broad offer. Quantitative comparisons also check for one-sided population, denominator, conditions, horizon, period or baseline detail. Unrecognized wording can evade these checks. The user’s confirmation supplies missing context and cannot override a detected mismatch.
6. **Compare each source passage.** The six stances are support, conflict, partial, indirect, irrelevant and excluded. Partial includes an ambiguous statement, projection, unresolved limitation, absent benchmark or incomplete measure. Indirect includes a possible restriction, a selective series or a review step that might coexist with automation. Irrelevant concerns the wrong task. Excluded fails a prerequisite. The last four stances cannot alone decide a contradiction. Rules also distinguish an available demonstration from shipment, human assistance from necessary approval and component ownership from hosting.
7. **Decide and explain.** [engine.js](detector/engine.js) returns a label, rule, explanation, checks with source index and passage, possible mechanisms, evidence requests, confidence and prevention options. The checker counts testable points and resolved points separately. Only supported and contradicted points count as resolved. It never averages units into a verdict about a company.

### How the checker interprets context

**Operation.** The checker looks for independence attached to execution, a system state or completion without a person. Independent verification describes the observer. For a named action with an explicit autonomy promise the checker can show two points on the same text, one for autonomy and another for functionality. Observing invoice processing resolves only the latter unless the record explains the workflow. Mandatory approvals and work performed by staff can conflict with an unassisted promise. Optional quality checks, later auditing and ordinary maintenance leave necessity open. AI assistance and job replacement have separate predicates.

**Scope of a denial.** The operation record pairs recognized actor wording, degree of automation and evidence of necessity with the action and task object. “Cannot process invoices without human intervention” denies independence and leaves assisted processing open. A separate observation of assisted processing can support functionality. “Cannot process invoices at all” directly addresses capability. A denial that help is required can support autonomy, while uncertain frequency or unsuccessful attempts to verify the claim require review. These rules operate within a clause. Read the original text when more than one actor or negative is present.

**Investigations and findings.** The checker evaluates missing investigation wording before removing expressions such as “independently tested” from the description of the task. Asking whether the AI processed invoices leaves both capability and autonomy unresolved. A separate explicit finding can answer either question. An unresolved inquiry has no direct vote. Check the complete excerpt when a conclusion is implied or several studies share a sentence.

**What the zero describes.** “No documents were processed independently” can contradict autonomy while leaving assisted work unresolved. “Processed with zero manual intervention” can support both properties. If investigators did not examine the question, neither property receives a direct vote. Check which action and object the count refers to.

**Negation.** Each facet uses a local polarity rule. A denial of third-party model use suppresses an inference that all AI use was denied. A negative statement about a guarantee cannot be compared as a numerical target. A proprietary interface can coexist with a licensed model. Hosting or training data alone cannot establish ownership. The checker defers when layers or negatives overlap ambiguously. A conflict with a denial of autonomy or availability does not by itself generate an overstatement proposal.

**Attribution.** The source’s role is a declaration. Each passage is checked again for normalized repetition, seller attribution, quotations and dependence on seller-supplied data. An attribution can carry into an adjacent restatement. An identifiable independent test can still count in the same article, including when its measured number matches the advertisement. A quote, a claim about testing and a failed attempt to verify a claim are inadequate by themselves. These text cues do not prove that a speaker actually performed a test.

**Origin of a measurement.** The export retains the declared source, the host in `publisher`, recognized local cues in `originRole`, and linked context. A company's own test, internal figures or supplied data cannot vote through a news or official source. A funding or commissioning cue prompts verification of research control, data access and publication rights. It establishes neither bias nor independence. A separate independent observation can still count. The role describes a wording cue. Authorship, control, interpretation of the data and commercial interests still require human review. A direct stance and eligibility for an independent vote are separate fields.

**Context.** Within one supplied excerpt, nearby statements about versions, samples, measurements, settings, dates or limitations can be attached to an observation. Explicit back references usually attach to the preceding observation. Plural qualifications can apply to multiple results. Separately reported measurements retain their own scopes. The checker can carry identity into a short pronominal continuation. Ambiguous attachment or mismatched metadata can prevent a direct result. The trace includes linked text and original offsets. This is a local heuristic. Distant references, unknown names, shifts in speaker or more complex sequences can still be attached incorrectly. The match declaration cannot override a detected mismatch.

When supplied, the company name is matched as literal text with common capitalization, apostrophe and legal suffix variants. Role rules apply to this match. Independent testing **of** a company's product can count. Testing **by** the company cannot supply an outside vote. Ownership can follow the result, as in “the vendor achieved 92% recall in its own trials.” A laboratory doing its own tests of the vendor's product can still supply an independent observation. No corporate identity or affiliation is authenticated. Changing the company clears the affected source declarations.

Recognized experimental counts stay with the test conditions and can carry a version across a sentence boundary. Wording such as “tested against 100 invoices” and “evaluated across 100 transactions” can describe an input sample. An explicit mismatch in the associated product, version or recognized task object excludes that result. For example, testing on 100 invoices gives a sample size. Processing 100 invoices per minute reports capacity. A count such as 90 of 100 needs a separate check of the numerator and denominator. Sample size alone establishes neither adequacy nor representativeness.

Testing verbs in active and passive voice can connect an observation to a version or sample in an adjacent sentence, in either order. Repeated test and result pairs can identify separate experiments. A qualifier between two plausible targets can leave both open. Publication metadata and clearly separate subjects are screened before attaching context. An excluded scope sentence can explain a measurement without becoming a second measurement.

Changing the claim or its context clears comparison confirmations across sources. Editing an individual source clears its own matching and positive verification declarations. A known dependent source remains marked dependent. An export captures the actual declarations used.

### Decisions in precedence order

| Condition | Result |
|---|---|
| No specific AI proposition recognized | No testable AI claim |
| A qualification, stage, context, date or quantity guard applies | Insufficient evidence |
| Neither direct stance from an eligible outside source | Insufficient evidence |
| Eligible outside support and outside conflict coexist, even across passages in a single account | Mixed evidence |
| An eligible direct stance plus a separate outside warning about selective testing, a restriction or oversight | Mixed evidence |
| Only direct conflict remains | Contradicted within scope |
| Only direct support remains | Supported within scope |

A claim blocked for timing, scope, uncertain wording or quantity cannot produce a direct vote or a numerical shortfall in the evidence detail. Only eligible outside observations can settle the question or create a direct disagreement. Dependent accounts remain visible in the trace. There is no majority vote. A linked material restriction can disqualify the associated result before this decision. Mixed and unresolved results offer verification advice. Only supported discrepancy mechanisms on a contradiction generate intervention proposals. Both direct stances are provisional textual matches. Warnings do not override the qualification guards. The checker does not authenticate a citation, resolve sarcasm, read a link, infer corporate intent, determine causation or adjudicate disputes.

### Quantities

Require one recognized number on each side, the same named metric and unit, and explicit confirmation of like conditions. The user must also verify population and denominator even when both passages omit them. For changes and baseline-dependent outcomes require matching definitions and a verified baseline. Absolute elapsed time and cost levels do not generally require a change baseline. Adequacy, representativeness and uncertainty can be marked unresolved. Bounds on the observation, ambiguous numerical scale, unsupported intervals, percentage-point inputs, negative amounts and many implausible values go to review. The implementation performs no exchange-rate or time-unit conversion.

Let a be the advertised value and b the observation. The signed difference is a − b. For percentages express the difference in percentage points. Test “at least” with b ≥ a, “above” with b > a, “at most” with b ≤ a and “below” with b < a. For an exact value equality supports. A worse value conflicts. A better value alone cannot establish an exact number. Explicit bounds govern even when a different direction usually indicates better performance. “Within” and “at most a” are inclusive upper bounds. “Under” is strict. “Up to”, “approximately” and “as much as” require further interpretation.

The operator table in [claims.js](detector/claims.js) matches inclusive phrases first, then strict comparisons. For example, “greater than” and “more than” both exclude equality. It recognizes `>`, `<`, `≥`, `≤`, `>=` and `<=`. Operator words are removed from the text used to determine change form and negation. An observation at a strict threshold fails the condition despite a zero numerical difference. Flagged ambiguous comparisons and approximations stay open. Unfamiliar idioms can still escape recognition.

An interval such as “8 to 12 seconds” keeps its endpoints, unit and wording in the trace. The parser looks for shared units, repeated units, dashes and paired “between … and …” wording before extracting individual values. It never substitutes a midpoint or chooses the favorable endpoint. Estimated ranges, uncertainty, confidence intervals and incompatible summary statistics require human interpretation. Metrics with multiple observations may need separate evidence excerpts.

**Literal contradictions and possible overstatement.** The export records `satisfied` for the literal comparison, the metric's preferred `direction`, and `performance` relative to the advertised value. Performance may be better, worse, equivalent or indeterminate. A failed inequality still contradicts the wording even if the observation is better. For example, 95.1% accuracy exceeds an advertised ceiling of 95%. A 1% error rate falls below an advertised minimum of 2%. Both observations indicate better performance.

Only an unmet requirement with **worse** performance sets the numerical `adverse` flag. Strict equality sets `boundaryEquality` when equality is excluded. Its difference is zero. Neither this case nor a count with no preferred direction justifies an adverse proposal. A better observation against an exact claim still leaves that exact claim unresolved. Check rounding and practical significance separately.

The result exposes `mechanismEligible` and `policyEligible` after applying the independent evidence and verdict rules. Only adverse comparisons under a contradicted verdict enter `gaps`. The full comparisons remain in the evidence trace. Confidence in a literal contradiction alone cannot establish exaggeration, materiality, intent or honesty.

The metric registry in [detector/claims.js](detector/claims.js) assigns directions to levels. Accuracy, precision, recall, specificity, success, throughput and productivity generally favor larger values. Error, failure, duration, latency, absolute cost and energy use favor smaller values. A reduction in a lower-is-better measure reverses its direction. A reduction **to** a value describes the resulting level. A reduction **by** a quantity describes the change. Relative speed and time reduction are separate forms. Average, median and maximum can differ. An unequal unbounded user, installation, workforce or transaction count triggers review. Equality or a stated bound can still be tested.

Ten seconds promised versus eight seconds elapsed is a better observation and leaves the exact figure open. Twelve seconds misses that target. Saving eight seconds against ten seconds of promised savings falls short. The trace records the advertised and observed quantities, unit, operator, form, statistic, direction, signed and absolute differences, shortfall (null when direction is unresolved) and limitations. Classification uses the original values before display rounding. A matched 98% versus 72% accuracy produces a 26-point descriptive gap. A 72% recall result cannot decide accuracy. Exact matching has no invented tolerance. Even a one-point shortfall calls for checking rounding, sample design, uncertainty and significance before a deduction. Statistical inference is outside this implementation.

### Worked decomposition

“Our proprietary AI independently processes 95% of customer requests and reduces operating costs by 40%.” The first span generates three distinct units and the second a fourth. Matched outside evidence reporting a 40% reduction with a verified baseline supports only the benefit. It leaves component provenance, staff involvement and processing coverage unresolved. Without the baseline all four remain open. A study of requests routed instead of requests completed requires separate task review. The three unresolved points receive neither a numerical penalty nor a clean score.

## Mechanisms and prevention

The 15 codes refine 11 existing [policy topics](policy.html). The table gives the observation needed to consider each code and a legitimate alternative that can create a false positive. Each check still requires matched scope. A coded conflict is a candidate for review. [The policy table in code](detector/config.js) provides the actor, evidence request, verification method and implementation trade-off for every code. These are original proposals. The separate policy page retains its jurisdiction-specific research.

| Code and family | Include when the evidence shows | Exclude or investigate first | Possible response and trade-off |
|---|---|---|---|
| absent / use | A claimed AI function did not exist or run on the task | No published architecture, or a system temporarily offline | Compare model calls and completed jobs. Logs may expose users. |
| rules / use | A process sold as AI used fixed rules alone | A genuine model with a rules-based filter | Replay steps and name the rules-only parts. Protect trade secrets. |
| integration / use | A promised task or deployment scale conflicts with operational records | A licensed model used in only the advertised workflow | Sample actual calls by feature and tier. Versions change frequently. |
| autonomy / automation | Staff must complete or supervise a promised independent endpoint | Optional review or an explicitly assisted decision | Disclose required approvals and sample sign-offs. Verification can add delays. |
| hidden / human | Evidence explicitly documents undisclosed manual completion | Human review was disclosed, or disclosure is unknown | Reconcile intervention shares with redacted staffing records. Avoid worker surveillance. |
| rate / performance | A like-for-like reported rate misses the stated target | Different populations or recall offered as accuracy | Publish conditions and repeat a representative test. Sampling has a cost. |
| selection / validation | A claim to cover the full test set conflicts with documented exclusions | Declared exclusions or a selected demo identified as such | Reconcile runs with inclusion rules. Test items may leak. |
| ownership / provenance | Evidence shows a different origin for the very component claimed | A proprietary application wraps a licensed model, or uses rented hosting | Review component licences confidentially. Contracts may restrict disclosure. |
| rollout / availability | The offered feature was unavailable at the advertised time and scope | Dated plans, limited release or later shipment | Check dated accounts on the sold tier. Release matrices require upkeep. |
| benefit / returns | Comparable outcomes undercut a promised benefit or directly deny the effect | A projection, gross versus net returns, or a different baseline | Reconcile invoices, hours or transactions. Protect commercial data. |
| professional / expertise | The actual professional task conflicts with the claimed capability | A drafting aid openly defers final decisions to an expert | Review credentials and decisions with a specialist. Expertise is scarce. |
| omission / disclosure | A matched record identifies a required condition omitted from a broad offer | The excerpt alone omits a qualification visible at purchase | Archive and check the full purchase flow. Long notices can obscure essentials. |
| demo / validation | A release promise conflicts with evidence of demo-only operation | Explicit prototype or staged teaching example | Label simulations and repeat on the shipping build. Recording may expose data. |
| comparison / validation | A comparable task and identified comparator contradict the claimed advantage | A different test, comparator or version | Repeat paired trials and disclose settings. Maintaining baselines costs time. |
| safety / safety | A matched protective action failed or was explicitly unavailable | One successful example offered as universal assurance, or a disclosed residual risk | Qualified review of failures in controlled conditions requires safeguards. |

One fact can justify both rollout and demo, or automation and hidden. Each tag retains source indices and span offsets. Count the underlying incident once. No mechanism multiplier exists. Generic task conflicts receive a broad integration tag and require confirmation of the cause. Text rules cannot establish every example in the table, especially undisclosed limitations, legal qualifications, benchmark design or implicit comparisons.

## Evidence confidence

Interpret the four levels as support for this interpretation. Keep confidence separate from the magnitude of the discrepancy and the scope of review.

* **Unrated** applies when no claim or usable passage remains. **Limited** applies to unresolved or mixed accounts with relevant material, partial or indirect warnings alongside a direct result, and reporting or customer accounts alone without original documentation.
* **Moderate** is the ordinary direct outside comparison when no lower guard applies. Source roles and the user’s declarations are assumptions. The checker does not verify independence. One strongly documented test generally stays here.
* **High** needs at least two distinct agreeing eligible origin clusters, or one current original official finding explicitly confirmed to resolve a narrow question. Eligible records require a named origin, declared independence, original access, relevance to the period and no declared limitations. Measured results also need adequate representative samples and resolved uncertainty. A settlement or accusation by itself cannot take the official route. High confidence on a specific finding cannot generalize to the enterprise.

Sources sharing a normalized excerpt, host, declared origin or certain explicit study citations are connected transitively. A publication date or URL cannot establish independent authorship. The links prevent multiple votes for the same study. A cluster tied to an issuer or known dependent account is treated as dependent. Invalid and post-cutoff references cannot join other clusters. Common hosts can group genuinely separate work. Rewritten syndicated coverage on distinct hosts can evade grouping. Source dates, cutoff and a current-for-period declaration replace an arbitrary age threshold. Older publications can still describe earlier claims accurately.

The common interpretation across company, library and findings pages is strength of evidence for a scoped conclusion. Their provenance differs. Company aggregation takes the weakest saved confidence among concerns, otherwise among scored claims, with defaults on historical rows. Library ratings concern an incident’s interpretation. Findings inherit those data. There is no new crosswalk that would falsely equate retrospective ratings with this checker’s stricter origin metadata. Keep original confidence and version visible and review before pooling ratings.

## Severity and published scores

Severity assessment describes a measured difference, an implementation issue, an access problem, a workflow difference or another specific conflict. The trace stores the observation and documents whether an omission was explicitly flagged. Materiality, exposure and realized consequences remain unknown. A safety or professional issue calls for qualified review. There is no numerical severity estimate from wording. The score and legal status fields stay null and unassessed respectively in automatic results.

Rubric 2 uses q = 100 − Gap − Stakes − Reach − Omission with integer caps 50, 20, 15, 15. Gap records the discrepancy. Stakes captures decision consequences. Reach captures breadth of the affected function. Omission needs a separate missing qualification. Any deduction needs a positive gap. A 100 describes assessed support in scope. No evidence leaves null. For incident minima q₁ ≤ … ≤ qₖ the company value is max(0, q₁ − min(20, Σᵢ₌₂…ₖ ceil((100 − qᵢ)/4))). Unkeyed concerns share one group. Current and historical rows compete without a time discount. The [sensitivity analysis](SCORING_SENSITIVITY_ANALYSIS.md) shows why this is a value judgment.

The optional function `ClaimEngine.deductions(result, judgments)` checks a reviewer’s arithmetic for one contradicted point. Each capitalized factor requires integer points, a written reason even for zero and a list of zero-based evidence indices. Gap requires a direct outside conflict. For a quantitative finding it also requires an adverse comparison. A purely literal numerical contradiction cannot yield a deduction. Other factors require direct passages. For example, [10,5,0,0] yields 85 only after the reviewer supplies all four bases. The function checks reference structure but cannot judge whether the text warrants those points. Its output cannot publish or alter a company record. The unchanged directory still uses its full editorial validation, incident keys and separate publication process.

## Interface and reproducibility

Load the four classic scripts in [manifest](development/phase1_2_2-manifest.json) order. In the checker console a reviewer can replay a saved JSON object with `ClaimEngine.review(packet)`. Use the same claim, context, passages and cutoff. Export includes raw inputs, derived results and a compatibility list of claim records. Only share excerpts suitable for the intended recipient.

```js
ClaimEngine.review({
  claim: "Our AI detector achieves 98% accuracy.",
  cutoff: "2026-01-01",
  context: { claimDate: "2025-03-02", company: "Example" },
  evidence: [{
    text: "A test measured 72% accuracy for the detector.",
    source: "test", url: "https://example.org/test", date: "2025-03-01",
    matched: true, metric: true
  }]
})
```

* Context can supply company, claimDate, audience, aiContext and scope. Evidence accepts text or excerpt, URL, publication date, role, optional company, ID and scope, matched, metric, baselineMatched, observation dates observedFrom and observedUntil, and coversClaimDate. Scope keys include product, version, region, tier, task, population, denominator, period, conditions, comparator, horizon, baseline, unit, metric and audience.
* The five source roles are test, official, customer, report and issuer. Optional evidence statuses accepted for comparison are observation, test, documentation and finding. Additional fields include origin, independent, original, current, narrow, limitations, limitationsResolved, sampleSize, representative, sampleAdequate and uncertaintyResolved. An explicit false for adequacy, representativeness or resolved uncertainty blocks measured comparisons. A positive sample size alone proves nothing.
* Limits are 4,000 characters per text, 20 sources, 60 passages per source and 40 units. A dated cutoff is mandatory with evidence. The page defaults to the local day and exports that choice. Logic is deterministic for fixed inputs. No storage, provider credentials or automatic publication are required. Future discovery services can provide these packets after verification. Classification, reviewed scoring and approval remain separate steps.

The [Phase 1.2.2 report](PHASE1_2_2_REPORT.md) records the current checks, comparisons and replay instructions. The [previous patch report](FINAL_PATCH_REPORT.md) documents the numerical policy expectations. See the [Phase 1.2 report](PHASE1_2_REPORT.md) for the semantic checks, coverage changes and replay commands. See the [Phase 1.1 audit and report](PHASE1_1_REPORT.md) for adverse examples, coverage and remaining uncertainties. The [earlier development analysis](DEVELOPMENT_ANALYSIS.md) describes the Phase 1 release.
