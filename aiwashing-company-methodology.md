# Automatic company screening

**Company review update (December 20, 2026):** Company screening is at `aiwashingdetector.html`; `index.html` is the research homepage. Search covers dated S&P 500, CSI 300 and TSX rosters. Historical examples are training material in `aiwashingcases.html`, not selectable screening targets. Relevant historical evidence remains linked to matched companies where applicable. The rubric applies to supported reviewed claims; discovery leads and insufficient evidence remain unscored.

Directory rubric v2. Historical library v1.0.0 scoring profiles reviewed October 31, 2026. Underlying library snapshot October 24, 2026.

## Use

Open `aiwashingdetector.html`. Type a company name or ticker and select a suggestion; the assessment appears automatically. Use arrow keys and Enter or select with a pointer. No evidence entry is required. Download the assessment as JSON or standalone HTML, or print it.

The selector includes 1,464 directory entries: 500 S&P companies, 300 CSI constituents and 664 TSX issuers. Counts describe roster entries, not completed investigations or necessarily unique corporate groups across exchanges. Names, tickers and Chinese stock codes are searchable; a blank query does not show starting suggestions. TSX investment-product exclusions and grouped share classes are recorded in its roster. The separate case library preserves all 100 historical company, grouped-operation and enforcement examples, with expanded case analysis, suggested investigative records, review exercises and discussion guides. Historical summaries, dates, statuses and responses are preserved.

Consult `company-review-progress.json`, `csi300-review-progress.json` and `tsx-review-progress.json` for current coverage. A saved initial screen is distinct from a follow-up pass, and a follow-up marked addressed can still require external evidence. Directory inclusion does not establish an AI-washing finding, and a company without sufficient evidence receives no score.

The earlier manual workflow remains at `aiwashingreview.html` for optional investigation of new material.

## What is automatic, and what is reviewed

The application automatically selects the relevant stored evidence, evaluates its reviewed extent profile against the versioned rubric, distinguishes procedural status, and builds a sourced report. It does not independently inspect systems or retrieve new web evidence when a company is selected.

Each record's `screening` object contains an editorial extent level, one or more pattern types, the source-based inclusion rationale and the scoring review date. These annotations were assigned from the existing claim, outcome and limitations. The source evidence has not been newly re-verified merely because the scoring annotation has a later date.

This makes the process reproducible and inspectable, but not an independently validated detector. It is incorrect to describe the score as an empirical estimate of misconduct.

## Score direction and calculation

**Claim score = 100 − gap (0–50) − stakes (0–20) − reach (0–15) − separate omission (0–15).**

See the [version 2 point rules and worked comparisons](methodology.html#rubric). The [reassessment ledger](concern-reassessments.json) contains a v2 decision for every historical scenario and each previously identified company concern. The [coverage pass](coverage-2026-12-20.json) records additional comparisons. Legacy scores of 100 with no identified discrepancy are unchanged. Original and revised scores are available in the company JSON report.

| Level | Extent | Deduction | Score |
| --- | --- | --- | --- |
| 0 | No concern identified within an assessed scope | 0 | 100 |
| 1 | Limited disclosure, availability or provenance concern | 20 | 80 |
| 2 | Unsupported material benefit or assurance; significant interpretive limits | 40 | 60 |
| 3 | Substantial conflict in capability, evaluation, automation or delivery | 60 | 40 |
| 4 | Fabricated validation, concealed human delivery or materially misleading AI-linked investment results | 80 | 20 |
| 5 | Advertised AI function/trading operation described as absent, unused or wholly fictitious | 100 | 0 |

These are reference anchors for the integer scale. These broad editorial anchors are designed to avoid false numerical precision. They are not calibrated to measured losses, fraud prevalence or probability. Overlapping type labels are not summed. Company size, penalties, valuation and number of news articles do not affect the score.

100 means no identified concern in the reviewed scope, not proof that a company never engages in AI washing. A company with missing or unreviewed evidence gets no score, rather than a default 100. The current selected concern library has no level-0 records. That is selection bias, not an industry-wide result.

## Aggregating company reviews

Each company review identifies the exact claims examined, evidence, source references, reasoning and limits. Only claims with a permitted score, reasoning, evidence and valid source references enter the aggregate. The [v2 scoring method](methodology.html#rubric) accepts integer scores from 0 through 100. It retains historical evidence and the largest deduction plus a capped contribution from additional independent incidents. Within each incident use the lowest supported score. Deduct the ceiling of one quarter of each additional incident’s penalty, capped at 20 extra points overall and floored at zero. Unseparated incidents count once. Unknown claims do not become 100 and cannot cancel a concern. An aggregate of 100 only describes the reviewed scope, even when other claims remain unresolved.

The score is a transparent editorial screening judgment, not a validated statistical model. A sparse review or missing public benchmark does not itself establish washing. A no-claim exclusion requires an explicit scope disclaimer and remains unscored. The displayed date is the review date, not a guarantee that all sources describe current behavior.

## Evidence status is separate from extent

Alleged, contested, settled-without-findings and narrowly conditional records receive conditional scores. Their number describes the concern **if the reported gap is accurate**. Uncertainty is not converted into a higher score or a probability of innocence.

Findings and corrections remain bounded by the specific historical record. The application uses explicit exceptions where a broader outcome does not resolve the AI-specific claim:

- Joonko and Circle Society: mixed technical allegations and related guilty pleas.
- BG Wealth Sharing: emergency findings with procedural qualifications.
- AI Quest: securities violations do not establish false AI capability.
- DeepSeek, Mistral and NOVA: commitments without an infringement finding.
- Naver: program-specific sovereignty eligibility.
- Samsung: voluntary wording changes were not adjudicated.
- Klarna: disclosure review did not establish fabricated metrics.

Corrections and subsequent improvements are preserved in the report. The number assesses the original claim gap, not whether today's product is deceptive. No current company-wide conclusion should be inferred from one historical case.

## Pattern types

The [eleven mechanisms](methodology.html) cover fabricated AI use, overstated autonomy, concealed human work, inflated performance, misrepresented expertise, overstated availability, false provenance, unsupported returns or productivity, omissions, safety and misleading validation. Historical profiles keep their original category codes.

A type label describes the suspected or documented mechanism. It inherits the same evidence qualifications as the overall assessment.

## Files and maintenance

- `aiwashing-company-core.js`: fixed rubric, source-status interpretation and assessment calculation.
- `aiwashing-company-data.js`: full case snapshot plus reviewed scoring annotations.
- `aiwashing-company.js`: search suggestions, automatic rendering and exports.
- `screening-directory.js`: combined roster selection and assessment handling.
- `sp500-screening-data.js`, `csi300-screening-data.js`, `tsx-screening-data.js`: generated market datasets; update their source review records and run the corresponding build scripts.
- `screening-ui.css` and `research-design.css`: company selection and report styles.
- `aiwashing-company-tests.html`: browser-runnable scoring checks.

When updating evidence, review the underlying case, qualifications and scoring annotation together. Update snapshot and review dates accurately. Do not change a profile based on a company name or raw keyword counts.

## Verification and operational limits

Automated checks cover all 100 profiles, score bounds and direction, evidence-status exceptions, deterministic calculations, missing-evidence rejection, unique identifiers, market filtering and source retention. Simulated UI checks cover selection, changing companies, filters and exports. These are software checks; browser rendering and real-world detection accuracy require separate validation.

Release checks passed: 26 company-scoring checks, all 39 existing evidence-rule checks, and simulated rendering for all 100 company assessments. Selection, empty selection, filter clearing, JSON/HTML exports, printing and local links were checked. No rendered-browser visual audit was available in this workspace.

Before using scores for enforcement prioritization, independently annotate a representative sample with legitimate AI uses and unresolved cases, evaluate reviewer agreement and errors by industry/language, assess impact and applicable jurisdiction, and provide a process for corrections and company responses. The selected 100-case library cannot establish accuracy or prevalence.

### Classification and platform release

[Version 2.1](mechanism-audit.json) changes mechanism attribution only. It preserves historical labels and dates alongside revised decisions. The directory normalizes industry names and broad sectors when read. The separate [automated checker](DETECTION_METHODOLOGY.md) produces provisional comparisons for user-supplied claims and never writes to the reviewed company dataset. The [original pilot](platform-report.md) continues to use [rules-1.1](claim-engine.js).
