# Exploratory development analysis

## Phase 1.2 semantic consistency

The [current report](PHASE1_2_REPORT.md) compares the same development examples on two detector versions and explains changes in coverage and abstention. The [new probes](development/semantic-consistency.js), all variants, browser examples, exploratory checks and their expected outcomes are development-exposed. See the [manifest](development/phase1_2-manifest.json) for inputs, versions and reproduction commands. None of this material is eligible for an independent evaluation.

## Phase 1.1 reliability follow-up

The [Phase 1.1 report](PHASE1_1_REPORT.md) compares 45 additional exposed probes. The new [checker tests](development/reliability.js) run alongside the original checks. The [Phase 1.1 output](development/phase1_1-results.json) and [Phase 1.1 version](development/phase1_1-manifest.json) remain separate from the historical files below. All prompts, audit examples, additional edge cases and interface exercises influenced development and are ineligible as unseen material.

## Historical Phase 1 analysis

The remainder describes the checkout at `6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba`. Run historical commands there. The current test page and runner target Phase 1.2.

**Status on 22 December 2026** • Local software QA and exposed examples. Codex developed these rules with access to prior labels, cases, documentation and expected test behavior. No independent human assessment or validation took place. No inference about real-world accuracy follows from these numbers.

## What changed on identical inputs

[The fixture file](development/checks.js) supplies 44 synthetic claim and passage pairs S1–S44 to the preserved rules-1.1 and to scope-rules-2.0.0. For these traces the same fictional independent test, example.org URL, publication date 2025-01-01, cutoff 2026-01-01 and two affirmative match declarations are supplied. No baseline confirmation, implicit AI context or other favorable override is added. Separate contract tests vary those settings. Six pre-existing pilot packets are replayed with their own evidence and cutoff, using only claim text and supplied evidence. The script ignores the existing reference fields. The legacy pilot application and its saved results are unchanged.

| Exposed input | Engine | Output points | Supported | Contradicted | Mixed | Insufficient | No testable claim | Prompts with no firm decision |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 44 synthetic | Earlier | 45 | 5 | 6 | 0 | 29 | 5 | 33 |
| 44 synthetic | Revised | 49 | 9 | 17 | 0 | 22 | 1 | 20 |
| Six pilot | Earlier | 6 | 1 | 0 | 0 | 3 | 2 | 5 |
| Six pilot | Revised | 6 | 1 | 0 | 0 | 3 | 2 | 5 |

The label sequence changed on 23 synthetic prompts, including changes in decomposition. A prompt with no firm decision has neither support nor contradiction on any point. The two synthetic unit counts differ, so comparing fractions as though both were the same classification task would be misleading. No pair in this table produced mixed evidence. Multiple-source and materially qualified support tests exercise that branch separately. All per-input sequences and mechanism names are in [the recorded JSON](development/phase1-results.json).

| Example | Earlier behavior | Revised behavior and remaining risk |
|---|---|---|
| S4, S10 and S11 | Missed a manual-supervision paraphrase or could not resolve assistance | Mandatory manual work can conflict with autonomous completion. Matched drafting with employee review supports assistance. The identity of the final decision maker still matters. |
| S5, S6 and S9 | Correctly withheld a recall comparison, flagged 95 vs 94 and accepted an academic-only result against an unbounded claim | Preserves the first two outcomes, withholds the third. A one-point difference still needs sampling and rounding review. |
| S7 | Two unresolved clauses | Four unresolved points prevent unrelated support from spreading. Adding explicit baseline confirmation in a separate contract resolves only cost reduction. |
| S8 | Attached the negation of invoice generation to reports | Supports reports after isolating the separate denial. The task-object dictionary cannot cover all nouns. |
| S12 vs S13 | Both unresolved | Direct wording about an omitted mandatory subscription triggers two linked mechanisms. Splitting the restriction into a second clause in S12 loses that link. This is an outstanding sensitivity to syntax. |
| S14 and S15 | Both unresolved | Full-run coverage versus excluded failures triggers selective testing. Demo-only access versus availability triggers rollout and demonstration tags. Neither creates two deductions. |
| S22 | Treated an unconfirmed number as supported | Withholds judgment when testing did not confirm the advertised number. Absence of confirmation cannot refute the number either. |
| S30 and S34 | Reported a conflict for a named product and accepted evidence on selected users | Abstains. This loses a potentially useful comparison when the reviewer really had matched product A but omitted its name from the claim context. More metadata can recover that case. |
| S38 and S41 | Both unresolved | A change from “our” to “the” adds no verification. A report of observing composition now matches drafting. More substantial paraphrases can still escape the repetition guard. |
| S39 | Unresolved | Still fails to turn “only available on the paid tier” into a denial of free-tier availability. The scope gate is intentionally conservative about comparisons across tiers. |
| S43 | Unresolved | Distinguishes use of AI from ownership. A vendor-supplied component can coexist with proprietary application code, so the component match must be verified. |

The new general task code can incorrectly suggest overstated integration when a test merely shows poor performance. A failed use, disabled setting, absent model and wrong task are distinct explanations. Treat the mechanism as a lead. The rules can overstate contradictions when a measured value is rounded, when historical language is implicit or when staff involvement is optional but described as a completed action. They can miss genuine discrepancies behind complex qualification, licensing arrangements or implied guarantees. A conservative scope guard trades coverage for fewer invalid comparisons. No net improvement in real-world reliability can be estimated here.

The six legacy packets retain identical classification sequences. P01 requires interpreting the breadth of a demonstration, P02 a vague comparative impression, P04 disputed crawler attribution and P05 an unavailable comparison. P03 addresses a narrow email-writing task. P06 has no specific operational promise. Neither unchanged outputs nor greater willingness to decide synthetic cases justifies a generalization claim.

## Exposure record

| Material available during development | Use and exposure |
|---|---|
| Published 2.1 library, all 51 incidents, 81 sources, plus the 100 historical scenarios | Consider all exposed through the project and regression suite. AW011 was loaded as the saved mismatched-population example. AW004 and AW026 informed interpretation of staff intervention and historical treatment. No case-specific rule branches. |
| P01–P06, pilot-1.0, with existing predictions and provisional labels | Read and replayed as development material. P01 and P02 overlap AW108 and AW109. P02 prompted a review of generic promotional verbs. No label was used as an input feature. |
| All 1,464 market entries including the 29 concern aggregates | Arithmetic, confidence and missingness audit. Apple, eBay, 3M and A. O. Smith were inspected as examples. No fitting to company scores. |
| Synthetic pairs, contract assertions, example passages and UI examples | Intentionally selected to exercise specific rules. These have been repeatedly edited and rerun. They carry no independent evidentiary weight. |

Exposure here includes availability through project artifacts, even when an individual underlying document was never opened. Do not use this log to certify that other historical materials were unseen.

## Debugging and checks

The first contract pass found a detached “if” condition, a spurious continuation unit and a tier guard suppressing an expressly documented omission. Additional probes identified false matches on academic populations, employees performing tasks, dollars in millions versus billions, one-off failures, unverified numbers, linked issuer reporting and missing baselines. Further trace review caught repeated claims with altered articles and mixed performance endpoints. New guards now have executable checks. An initial Windows replay reported different output solely because Chrome emitted CRLF. Normalizing carriage returns on both sides restored exact comparison. No result field is excluded in that comparison.

| Local check | Observed result |
|---|---|
| [Detector and math](phase1-tests.html) | 266 passed, including version checks, 21 arithmetic scenarios and 213 detector checks. Repeated the saved JSON comparison successfully. |
| [Checker interactions](phase1-browser-tests.html) | 23 at each of 320, 375 and 1260 px. Covers marks, confidence help, source removal, policy, invalidation, reset, injection escaping, labels, numerical gap and replay of exported results. |
| Platform tests | 57 at 375 and 1280 px. Includes earlier pilot export, examples, untrusted input, findings and other pages. |
| Editorial and screening browser suites | 208 and 20 respectively at each of 375, 820 and 1260 px. |
| Library UI | 1,262 at each of 320, 390, 820 and 1260 px. |
| Scoring expansion and individual unit pages | 389 combined. Also observed company 28, worksheet 39, research visuals 21, screening directory 30, CSI 300 17 and TSX 18. Suites overlap. |
| Library export and site validators | 51 incidents and 81 sources, prior snapshots, provider fixture and 16 rejection tests. 11 main pages and 370 local links or assets. |
| Visual inspection | Chrome screenshots of the expanded comparison at 375 and 1260 px. The verdict, highlighted claim, level, explanation, proposal and disclosure were legible. No formal accessibility or usability study. |

Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1` with Chrome, or supply a Chromium executable with `-Browser`. Default behavior reruns the local development page and compares its serialized result with the saved artifact. The optional `-Record` switch replaces that artifact and belongs only in deliberate version updates. The script uses an isolated browser profile and DOM dump in the temporary directory. For site checks use `scripts/test-library.ps1` and `scripts/validate-site-pages.ps1`. Serve the project locally or use a dedicated local test profile for frame access. Browser suite names end in `-tests.html`. Set `?width=375` for iframe sizing or `?mobile` for the platform suite. Read the displayed counts and failures. The preserved pilot runs separately on the validation page.

The [version manifest](development/phase1-manifest.json) pins the implementation, dictionaries, fixtures and input snapshots. These tests check software behavior. They cannot verify the truth of a pasted passage, source independence, population equivalence, reviewer agreement, harm, intent or legal liability.
