# Detector audit before Phase 1

The recoverable baseline is commit 8c2c0898ba31f183bf38a0a2b697304529448abc, tree 6f3aa189684c8538fea855006244eb98ae5e6845. To examine it in a separate directory use `git worktree add --detach ../ai-claim-baseline 8c2c0898ba31f183bf38a0a2b697304529448abc`. All baseline files including browser dependencies, data, archived editions and results live in that tree. This account describes that revision. The separate [revised method](DETECTION_METHODOLOGY.md) describes the current implementation. The [Phase 1.1 audit](PHASE1_1_REPORT.md) identifies failures in the intervening scope-rules-2.0.0 release at 6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba. The historical tags are local conveniences. Reproduction uses full commit IDs.

## What a visitor was actually running

| Path | Human or editorial input | Computed operation | Boundary |
|---|---|---|---|
| Check a claim | Statement, excerpt, URL, source type, date, cutoff and two match boxes | claim-engine.js rules-1.1 splits clauses, tests patterns and combines stances | Can process unfamiliar English. Cannot read URLs, verify an issuer or audit a model. No numerical company score. |
| Advanced review | A reviewer chooses relation, source status, scope, counterevidence and optional measurements | aiwashing-detector-core.js 1.0.0 highlights phrases, derives review states, a signed gap and priorities | A guided record of human judgments, including the chosen evidence relationship. No free-text entailment. |
| Companies | Saved claims, source relationships, exclusions, factor deductions, conditional flags and labels | aiwashing-company-core.js 2.0.0 and screening-directory.js validate, aggregate and display rubric 2 | A search automatically retrieves and calculates a curated assessment. A fresh investigation is not performed. |
| Library, practice, policy and findings | Editorial incident profiles, original historical assessments and linked evidence | Select, group, explain and chart the saved records | Decisions concern different parties, products and periods. A policy link or mechanism tag is not a finding. |

The homepage and original checker correctly say the comparison uses supplied material. The term automatic in older directory documentation means lookup and arithmetic. The original method's broad confidence language can mislead readers into thinking the checker independently rated source quality. It did not produce a confidence field. Source labels are supplied by the user. Screening an unfamiliar company by name is impossible without adding a reviewed record. Data collection in the market scripts and scripts/import-evidence.ps1 is upstream. Its review queue is not authenticated evidence.

## Rules-1.1 under inspection

~~~text
split at sentence endings, then at selected connectors before listed verbs
inherit AI context only from the first clause of the same sentence
choose the first matching group in rule order, otherwise return none
for each supplied excerpt
    require caller match and, in quality mode, date, URL prefix and known type
    reject dates after cutoff, obvious uncertainty, forecasts and scope warnings
    require shared stemmed words, normally two, sometimes just one
    try percent comparison, then human step, negative phrase, affirmative terms
keep support and conflict votes
if no vote from a source other than issuer, return insufficient
if all votes including issuer votes differ, return mixed
otherwise return the direction of the first qualifying independent vote
~~~

The seven rule groups are oversight, financial or productivity benefit, safety, measured performance, availability, origin and capability. Stopword removal and suffix stripping approximate overlap. The metric box reduces the lexical gate even in nonnumeric cases. Two strings that mention the same task can describe unrelated versions. Thresholds and group order are hand-set. A valid-looking URL and an issuer/nonissuer switch are weak proxies for verification. No date parser checks calendar validity. The code has no independence graph, duplicate handling, claim date alignment, sentence-local negation binding, sample adequacy check, or credible interval interpretation.

For a recognized higher-is-better rate, the old rule requires one percentage on each side and a checked metric box. It returns support for equal numbers, conflict for a lower observation and unclear for a higher one. It cannot distinguish lower bounds from exact values or handle error-rate ceilings. It does reject some mismatched metrics. It cannot infer the denominator from terminology alone. A shared word and a negative phrase elsewhere can be enough to flip a decision. This favors short English propositions and makes multi-feature, comparative, qualified and translated copy especially fragile. A proposed concern is the first rule's generic label. Its advice is fixed by that rule.

The detector has no named-company verdict table. However, proper names can count as overlapping words. Brand-like terms can act as AI cues. The **historical** scoring code expressly maps some AW IDs to conditional or mixed status, uses stored extent and type fields, and links manual rule examples to old IDs. Directory actions and recommendations include issuer IDs. Those lookups belong in retrospective presentation only. The saved pilot has reference labels. evaluate.js passes claim text and evidence into the old engine independently of those labels, but some passages summarize outcomes. This is a leakage risk for prospective interpretation.

## Execution traces

These synthetic checks used a test source with a valid HTTPS reference dated 2025-03-01, both boxes selected and cutoff 2026-12-21. The old quality path was executed directly.

| Input and supplied observation | Old path and result |
|---|---|
| Our AI drafts reports. An independent team observed that AI drafts reports. | Capability, matching task terms plus observed, one nonissuer support, **supported**. |
| Our AI detects defects. The AI cannot detect defects. | Measured performance fires on detects, cannot gives a conflict, **contradicted**. It is a task absence claim even though the label implies performance. |
| We are developing an autonomous AI system. The autonomous AI system was tested successfully. | Oversight, insufficient affirmed overlap, **insufficient**. The stage was not represented separately. |
| Our AI platform operates without manual supervision. Staff manually completed every task on the platform. | Oversight, the narrow no-human pattern misses the paraphrase and the evidence is unclear, **insufficient**. |
| AI detector achieves 95% accuracy. The detector measured 94% accuracy. | Matching measure plus asserted scope, 94 < 95 gives **contradicted**. Neither significance nor the implied tolerance was assessed. A 95% recall observation instead is excluded. |
| Our AI generates reports. Independent tests confirmed the AI generates reports but does not generate invoices. | The global negative phrase overrides the report observation, **contradicted**. The denial concerns invoices. |
| Proprietary AI independently processes 95% of requests and reduces operating costs by 40%. | Only two units, performance and benefit. Ownership and the extent of human participation were not individually assessed. The original percent allowlist cannot evaluate a general operating-cost comparison. |

The advanced worksheet separately requires an excerpt, source and matched flag for a chosen relation. A reviewer-selected contradiction from a regulator, court or independent finding/test gives priority 4. Mixed evidence or counterevidence normally produces priority 3. A missing date yields a reminder even when the conclusion is decisive. A reviewer-confirmed 95 versus 94 on a higher-is-better percentage gives 95 − 94 = 1 percentage point. The lower-is-better direction reverses the sign. No unit, context or comparability means no gap. A numerical disagreement can override the state while retaining an earlier reason or priority. A worksheet label and an automated stance therefore answer different questions.

## Directory mathematics

For rubric 2 the stored integer deductions are gap G ∈ [0,50], stakes S ∈ [0,20], reach R ∈ [0,15] and omission O ∈ [0,15]. Claim score q = 100 − G − S − R − O. A nonzero total requires G > 0. A missing row is not a zero deduction. Rules validate sums, source IDs, reasons and note presence, but do not prove that the chosen points follow from the source. Legacy non-v2 records can pass a 20-point check. scripts/score-rules.ps1 validates factor bounds and basis, while the browser also checks the four notes and references for current claims. A version boundary must be kept between an assessed 100 and missing evidence.

Collapse scores below 100 to their minimum within each incident ID, grouping missing IDs together. Sort incident minima ascending as q₁,…,qₖ. For k > 0 the score is max(0, q₁ − min(20, Σ from i=2 to k of ceil((100−qᵢ)/4))). With no concern, return 100 only if there is a valid scored observation, otherwise null. Conditional status follows incidents actually contributing a deduction. Current and linked historical observations compete without recency decay. Archived records can still influence the frozen directory. The findings distribution uses 0–39, 40–59, 60–79, 80–99 and 100. The old historical extent function separately subdivides the bottom band at 20.

* Apple’s historical AW026 inputs [10,15,5,0] yield 70. The later unscored claim does not replace it. eBay [2,0,1,0] gives 97. These are examples of stored judgments, not predictions from names.
* Two reports on the same 50-point concern and an independent 97 give 50 − ceil(3/4) = 49. Repeating supported claims cannot dilute it. Treating a shared event as separate can increase the penalty. Missing incident keys can instead hide distinct concerns.
* A. O. Smith has a recorded AI tools and workflow representation, no scored comparison and no historical score. The uncorroborated benefit leaves the aggregate **null**. At 3M an unassessed benefit coexists with a 100 for a narrower deployment. Company coverage alone conceals partial assessment.

Confidence uses the lowest saved level among concern rows, or the scored rows when no concern exists. With no score a submitted confidence may still describe a claim. Historical conditional records are assigned Limited, other scored histories Moderate. This differs from the incident library's confidence in the narrow interpretation and from a date or allegation flag in the worksheet. It counts no independent sources. Geography, issuer disclosure volume, public enforcement selection, omitted qualifications and reporter discretion can change coverage and factor selection. Reach measures functional scope, not number of consumers. Counts of mentions and firm size are not justified deductions.

## Reproduction boundary

The actual files contain 1,464 directory entries and 270 with a score across 500/300/664 entries respectively. Library 2.1 contains 51 distinct incidents. Pilot-1.0 has six packets. The previously stored pilot runs each matched three of six supplied labels. Grounded and quality returned the same labels including three abstentions. P01 and P02 overlap AW108 and AW109. All of this is development-exposed. No inference about accuracy on new companies follows. The new code must not tune against reference labels, replace pilot predictions, or silently recompute historical scores.
