# AI Claim Review: research prototype

Built October 31, 2026. Rules version 1.0.0. Open `aiwashingreview.html` for this optional manual evidence workflow. The default `aiwashingdetector.html` now provides company selection and automatic scoring; see `aiwashing-company-methodology.md`. No installation, account, API key or server is required.

## What it does

The program applies a reverse-engineering approach: start with a documented claim–evidence mismatch, identify the underlying representation, and convert it into a reusable evidence question. The existing 100-case library informs seven categories: AI use, automation, performance, investment returns, safety, provenance and availability. Each rule includes illustrative case IDs.

This is an English-language, deterministic extraction and reviewer-guided assessment program. It is not a trained classifier. The company name and membership of the case library never enter the assessment logic.

1. Record the entity, jurisdiction, claim date, source, audience and version.
2. Paste a document excerpt. Language rules identify candidate sentences; add missed claims manually. Split sentences containing independent promises.
3. Review each claim against an evidence excerpt and source. Record procedural status, scope, company response and counterevidence.
4. Generate a report with claim-level status, reasons, outstanding checks and targeted document requests.
5. Export JSON to resume later or HTML to share; print is also available.

Historical examples load as unreviewed research paraphrases. Their source-event date is not automatically used as the marketing date. All original limitations remain visible. Imported reviews have evidence-match and numerical-comparability confirmations reset; previous conclusions are not trusted.

## Explicit assessment rules

| Inputs | Output |
| --- | --- |
| Language match only | Unreviewed |
| Reviewer cannot obtain substantiation | Evidence gap |
| Support/conflict selected without excerpt, source and scope confirmation | Evidence needs verification |
| Matching evidence marked as support | Support recorded |
| Matching conflicting regulator/court finding or independent test | Documented contradiction |
| Conflict from an allegation, settlement, company statement or reporting | Alleged / unverified contradiction |
| Mixed evidence, counterevidence or inconsistent numerical direction | Contested / expert review |
| Reviewer excludes the claim | Outside reviewed scope, with reason requested |

These are workflow labels, not legal determinations or confidence probabilities. The reviewer supplies the relationship and source classifications. A finding is only as reliable as the record entered; the application does not authenticate sources or inspect a deployed system. A settlement is not automatically a finding. An independently tested shortfall does not itself prove unlawful marketing or intent.

Queue order uses the most unresolved evidence status, rather than averaging away contradictions with supported claims. Potential impact is recorded separately. No demographic or company-size risk multiplier is used.

Source date, product version and matching conditions matter. Evidence gathered after a claim does not establish what substantiation existed at publication. A percentage is compared only after the reviewer confirms equivalent metrics and conditions; a missing value remains missing. Percentage differences use percentage points. Lower-is-better metrics reverse the shortfall direction. Signed or unusual measures are shown as text where a positive bar scale would mislead.

## Technical structure

- `aiwashing-detector-core.js`: reusable extraction, decision rules, numeric checks, import validation and escaping. Exposes `AIReview` in the browser and CommonJS exports where Node is available.
- `aiwashing-detector.js`: forms, state, examples, report rendering, import and exports.
- `aiwashing-detector-cases.js`: offline snapshot generated from the October 24, 2026 case JSON; refresh it when updating the main dataset.
- `aiwashing-detector-tests.js` and `aiwashing-detector-tests.html`: deterministic engineering checks, runnable locally in a browser.
- `aiwashingreview.html` and `aiwashing-detector.css`: the manual evidence-review interface.

No external scripts, analytics, model calls, scraping or automatic website monitoring are used. Source links are opened only when a user follows them. Source identifiers may be URLs or document/page references. Only conservative HTTP(S) references become clickable; text is escaped before HTML rendering.

Work stays in memory until exported. Closing or refreshing loses unsaved changes. Editing after report generation marks the report stale and disables its exports. Exports include reviewer inputs, rule version and timestamp but are editable, not digitally signed or tamper-proof. Downloaded HTML case links need the companion library in the same folder. Text limits: 50,000 characters per source excerpt, 30 claims per review, 1.5 MB per imported JSON file.

## Cross-jurisdiction policy lens

These primary materials inform the research questions. They have different scopes and legal force. Confirm applicable law, actor, audience, territorial connection, dates, evidentiary standards and regulator powers with qualified reviewers before any enforcement action.

- [US FTC substantiation policy](https://www.ftc.gov/legal-library/browse/ftc-policy-statement-regarding-advertising-substantiation): evidence supporting objective claims before dissemination.
- [SEC FY2027 examination priorities](https://www.sec.gov/files/2027-exam-priorities.pdf), printed page 12; published October 23, 2026: representations compared with actual operations and controls. Staff priorities, not a new rule.
- [Competition Bureau Canada: performance claims](https://competition-bureau.canada.ca/en/deceptive-marketing-practices/types-deceptive-marketing-practices/performance-claims-not-based-adequate-and-proper-test): adequate and proper testing supporting the general impression.
- [EU Unfair Commercial Practices Directive](https://eur-lex.europa.eu/eli/dir/2005/29/2026-09-27/eng), Articles 6, 7 and 12: misleading presentations, omissions and evidence within its consumer-market scope; national implementation remains relevant.
- [NIST AI RMF Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/): evaluation methods, limitations, independence and deployment relevance. Voluntary technical guidance.

These references do not supply coverage of every country's law. The reusable questions can support cross-border research without imposing one jurisdiction's legal test everywhere.

## Validation and limits

The rule checks cover missing evidence, allegations versus findings, settlements, transparent third-party use, negation, future features, offsets, limits, comparison direction, counterevidence, imported confirmations, markup escaping and unsafe links. They are software checks, not evidence of detection accuracy.

Release verification: all 39 core checks passed in a JavaScript runtime. Simulated DOM checks passed for extraction, evidence entry, the 45-percentage-point example, report creation, JSON/HTML exports, stale-report blocking, import, clearing, printing and loading the 100 examples. Local asset links were checked. No rendered-browser or accessibility audit was available in this workspace; layout, browser download behavior and keyboard/screen-reader use still need browser verification.

The existing 100 cases are selected examples, with varied procedural statuses and no representative control group. Do not label all 100 as proven violations or report training/test accuracy on this same collection.

Before operational use:

1. Assemble a separate, representative sample of marketing and investor disclosures, including legitimate AI uses, disclosed human assistance, failed products without misleading claims, corrections and cases in multiple languages.
2. Have at least two independent domain/legal reviewers annotate exact representations, evidence relationships and procedural status. Resolve disagreements; retain uncertain labels.
3. Split evaluation data by company and time to prevent related statements leaking between development and testing.
4. Measure extraction precision/recall and evidence-assessment agreement separately. Report false-positive rates by market, language, industry and claim type. No target performance is asserted by this prototype.
5. Review false negatives, vague claims, nested qualifications, document tables and implication-based advertising. English patterns are especially limited outside English.
6. Pilot with human review only. Record evidence preservation, provenance, company response, review decisions and corrections. Establish access controls and retention if moving from local research to a shared system.

This release performs no live data acquisition, forensic source authentication, legal applicability determination, confidential system inspection or automated enforcement.
