# Phase 1.2 detector reliability review

22 December 2026 · `phase-1-detector` · Local pre-merge review for PR #1

**Ready for review.** The revised checker produced the intended results for all 18 critical examples. Eleven examples changed verdicts. Seven controls retained theirs. All 542 earlier development checks and 274 new checks passed. The public form passed 144 checks at each of four widths. These checks use examples seen during development. Real-world performance remains unknown.

## A. Original problems

The clean starting point was the reviewed Phase 1.1 commit `39ec2894e3d75e81ca17d63ad341a5000327c138` running `scope-rules-2.1.0` and `evidence-1.1`. It passed 542 development checks and 51 browser checks at each width. Replaying the supplied examples still produced reversed judgments on autonomy, inconsistent version matches, unwarranted independent votes, comparisons against range endpoints and a false pass at a strict threshold. The [original outputs](development/phase1_2-before.json) retain those failures alongside correct controls.

## B. Root causes

* A positive expression such as “without human intervention” could override an earlier denial. The capability check applied the denial to the task itself.
* The association between a test and its subject relied too heavily on particular introductory words. Splitting a sentence could detach the product version from its measurement.
* The rules recognized reported claims more readily than a company acting as the test operator. An article's declared role could give a corporate test an outside vote.
* Point extraction could match only the endpoint with a unit. The dash guard and the word “to” took different paths.
* Several comparisons fell through to exact equality. Some operator words also triggered rules for reduction, increase, endpoint or negation.

## C. Corrections

The revised scripts use `scope-rules-2.2.0` and `evidence-1.2`. The five verdicts, `mechanisms-1.0` and directory rubric 2 are preserved.

| Question | Rule and consequence |
|---|---|
| What does the denial modify? | Identify the operation, assistance requirement, action and task object. A denial of independence leaves assisted capability open. A separate positive observation can support it. A denial of the task altogether can conflict on capability. Optional review, uncertain frequency and failed verification require caution. |
| Which test produced this result? | Relate active and passive test descriptions to nearby measurements in either order. Keep original spans and linked qualifications. Repeated pairs can identify separate experiments. Ambiguous attachment can block a result. Explicit scope conflicts take precedence over the confirmation box. |
| Who supplied the observation? | Keep the declared source and host alongside the passage's origin cues. Exclude issuer measurements and supplied data from independent votes in either direction. Funding or commissioning calls for verification of research control. A separate independent test in the same article remains eligible. |
| What was measured? | Read paired endpoints and shared units before individual figures. Report intervals, estimates and uncertainty for review. Do not choose a representative endpoint. Require comparable units, change forms, timing and summary statistics. |
| What comparison applies? | Use one operator table for parsing and evaluation. Parse inclusive forms first. Strip recognized operators before classifying change or negation. An explicit inequality governs even for lower-is-better metrics. Retain the earlier exact-value rule and zero tolerance. |
| What follows from the evidence? | Apply claim eligibility to the underlying checks as well as the summary. Count only independent direct observations. No mechanism or proposal survives an insufficient, untestable, supported or mixed verdict. A reversed denial does not by itself establish overstatement. The automated score stays null. |

The [method](DETECTION_METHODOLOGY.md) describes matching, confidence, grouping, policy mapping and review boundaries. The public changes are confined to existing explanations, the interval disclosure and current version text.

## D. Critical examples

Each row uses the precise claim and evidence in the fixture. **S** means supported within scope, **C** contradicted within scope, **I** insufficient evidence and **M** mixed evidence. The first four rows report **autonomy / capability** in that order. The origin rows use independent reporting. Other rows use a test source. All have dated references and scope and metric confirmation.

| ID | Claim | Evidence | 2.1 | 2.2 | Reason |
|---|---|---|---|---|---|
| negation.A | Our AI processes invoices without human intervention. | An independent test found that the AI cannot process invoices without human intervention. | S / C | C / I | “Cannot” limits independent operation. Assisted processing remains open. |
| negation.B | Our AI processes invoices without human intervention. | Tests found that the AI did not process invoices without human intervention. | S / C | C / I | A reported failure to work unaided does not rule out assisted use. |
| negation.C | Our AI independently processes invoices. | Researchers found that the AI did not process invoices independently. | S / C | C / I | The negative applies to “independently” even after the object. |
| negation.D | Our AI processes invoices without human intervention. | A test found that the AI can process invoices without human intervention. | S / S | S / S | An affirmative observation covers both properties. |
| scope.A | Our AI detector version 3 achieves 98% accuracy. | We tested version 2 and measured 72% accuracy. | I | I | The same sentence identifies the wrong release. |
| scope.B | Our AI detector version 3 achieves 98% accuracy. | We tested version 2. We measured 72% accuracy. | C | I | The preceding test sets the version for the measurement. |
| scope.C | Our AI detector version 3 achieves 98% accuracy. | An independent test measured 72% accuracy. Version 2 was tested. | C | I | The following passive sentence identifies the test subject. |
| scope.D | Our AI detector version 3 achieves 98% accuracy. | An independent test measured 72% accuracy. The test was on version 2. | I | I | The explicit back reference still excludes the mismatch. |
| origin.A | Our AI is 98% accurate. | The company's own tests measured 98% accuracy. | S | I | The seller owns the test. The reporting role cannot confer independence. |
| origin.B | Our AI is 98% accurate. | The company tested the product and measured 98% accuracy. | S | I | The company conducted the measurement. |
| origin.C | Our AI is 98% accurate. | The company's own tests measured 98% accuracy. Our independent tests measured 72% accuracy. | M | C | Only the independent 72% observation votes. |
| origin.D | Our AI is 98% accurate. | The company reported that its own tests measured 98% accuracy. Our independent tests measured 72% accuracy. | C | C | Explicit reporting and implicit self-testing now agree. |
| range.A | Our AI processes invoices in 10 seconds. | The measured processing time was 8–12 seconds. | I | I | The dash range remains unresolved and retains both endpoints. |
| range.B | Our AI processes invoices in 10 seconds. | The measured processing time was 8 to 12 seconds. | C | I | The shared unit applies to both numbers. Twelve seconds is only an endpoint. |
| range.C | Our AI achieves 98% accuracy. | An independent test measured 90 to 98% accuracy. | S | I | The upper endpoint cannot verify a point result. |
| range.D | Our AI achieves 98% accuracy. | An independent test measured 90–98% accuracy. | I | I | The dash interval stays open with the same treatment. |
| operator.A | Our AI achieves greater than 95% accuracy. | An independent test measured 95% accuracy. | S | C | Equality fails the strict greater-than requirement. |
| operator.B | Our AI achieves more than 95% accuracy. | An independent test measured 95% accuracy. | C | C | The equivalent strict phrase still excludes equality. |

Each of the first three conflicts points only to the automation policy topic. The independent 72% findings and the strict threshold failures point to performance. No other critical result generates a proposal. On these inputs the excluded version and issuer cases are Unrated, intervals and unresolved task capability are Limited, outside reporting alone is Limited and the matched test decisions are Moderate.

## E. Semantic consistency and boundaries

[The fixture](development/semantic-consistency.js) stores original and transformed inputs by ID. It compares facets, verdicts, eligible votes, confidence and policy IDs. Additional checks inspect rules, linkage, interval fields, unresolved gaps and the absence of automated scores. The saved reports retain the expected and actual relationship, checks and differences. The test labels are development expectations.

| Checks | Reviewed version | Revised version |
|---|---:|---:|
| Critical examples | 7/18 | 18/18 |
| Other semantic cases and controls | 48/160 | 160/160 |
| Mathematical comparisons | 42/96 | 96/96 |
| All new checks | 97/274 | 274/274 |

Within the semantic cases, 71 transformations were expected to preserve the interpretation and 17 to change it. The original version matched 35 and 12 of those relationships respectively. The revision matched all 88. The remaining 90 are standalone controls including the 18 critical examples. Relationships are one part of a check. They should not be added to the totals above.

The transformations cover voice, punctuation, capitalization, quote style, sentence division, reversed qualifications, company data, independent verification, equivalent ranges and different forms of help. Contrast pairs change a modal, version, test operator, comparison, or time saved versus elapsed. Distractors include unrelated announcements, products, experiments, figures, AI discussion, dates and company descriptions. Controls include genuine disagreement, working functionality, denied autonomy, compatible and incompatible measures, empty evidence and general promotion.

### Mathematical truth table

Each alias was exercised with measured accuracy immediately below, at and above 95% in the chosen decimal examples. A pass requires the expected operator, eligible vote, verdict, shortfall flag, policy outcome and null score. The [manifest](development/phase1_2-manifest.json) lists all English and symbol forms. The oracle uses a truth table separate from the parser.

| Requirement | 94.9% | 95% | 95.1% | Forms | Passing before | Passing after |
|---|---|---|---|---:|---:|---:|
| > 95% | C | C | S | 8 | 12/24 | 24/24 |
| ≥ 95% | C | S | S | 8 | 9/24 | 24/24 |
| < 95% | S | C | C | 6 | 9/18 | 18/18 |
| ≤ 95% | S | S | C | 10 | 12/30 | 30/30 |

For a strict requirement the numerical difference can be zero while the condition fails. The interface explains equality and asks the user to verify precision. No rounding tolerance, inference of significance or interval estimator was added.

### Additional issues found during development

* Adjacent passive experiments and repeated result-first pairs could associate a qualification with the wrong number. The revised association uses test events on either side and checks for competing subjects.
* Joining two named reporting actors with “and” could discard the independent test. Conversely, splitting two bare percentages could promote one sample to a definitive result. The parser separates identifiable actors and keeps bare co-reported values together for review.
* Some operator phrases looked like changes in the metric. A word boundary in the approximation rule also missed multi-digit values after “around.” Operator handling and qualification checks now precede direct comparison.
* An early revision returned an unresolved verdict while still showing a direct vote on six qualified or malformed targets. The shared claim guard now prevents these votes and gaps. The fixture enforces that consistency.
* Early attempts to ignore context also hid legitimate qualitative evidence and a warning about excluded failures. Retaining the original regression tests caught these changes. They were corrected without changing any historical expectation.

No unexpected relationship differences remain in this suite. The limits in section H still apply.

## F. Development results

### Coverage and abstention

Entries are counts for 2.1 → 2.2. A single value means unchanged. Resolution is supported plus contradicted divided by testable propositions, excluding the no-claim category. Mixed and insufficient results are unresolved. Counts are descriptive and the sets overlap in subject matter.

| Set | Supported | Contradicted | Mixed | Insufficient | No claim | Resolved / testable | Resolution |
|---|---:|---:|---:|---:|---:|---|---|
| 44 Phase 1 synthetic inputs | 9 | 17 | 0 | 22 | 1 | 26/48 | 54.2% |
| 6 exposed pilot inputs | 1 | 0 | 0 | 3 | 2 | 1/4 | 25.0% |
| 45 Phase 1.1 audit inputs | 14 | 14 | 0 | 25 | 0 | 28/53 | 52.8% |
| 18 critical inputs | 9 → 2 | 8 → 7 | 1 → 0 | 4 → 13 | 0 | 17/22 → 9/22 | 77.3% → 40.9% |
| 160 other semantic inputs | 68 → 42 | 36 → 37 | 11 → 1 | 75 → 108 | 1 | 104/190 → 79/188 | 54.7% → 42.0% |
| 96 threshold comparisons | 33 → 50 | 34 → 46 | 0 | 29 → 0 | 0 | 67/96 → 96/96 | 69.8% → 100% |

The critical set has four two-facet claims. Its unresolved count rose from 5 to 13. The other semantic set lost two inferred capability propositions in `separate.inverse` and `separate.denied`. Both claims deny independence without separately denying the underlying task. Unresolved propositions rose from 86 to 109 in that set. The 29 boundary abstentions disappeared because the tested inequalities have explicit meanings. No conclusion about accuracy follows from the direction of these changes.

The original synthetic and pilot result summaries matched exactly. Phase 1.1 audit IDs 26, 27, 29, 30 and 32 identify the secondary scope sentence as context. ID 31 identifies supplied data more precisely. All 45 retained their verdicts, confidence and mechanisms. No previously passing new example lost its expected verdict. Among these passes, `scope-match.1`, `scope-match.2` and five metadata controls moved from Limited to Moderate because context or irrelevant numbers no longer count as incomplete observations. `unknown.bound` moved from Unrated to Limited because a recognized qualifier now prompts review. Other changed traces refine the reason for exclusion or abstention.

### Browser, platform and preserved data

* The original 542 development checks and 51 browser assertions per width passed before the changes. The revised [development run](development/phase1_2-results.json) passed **816/816**. No prior expectations were relaxed.
* [Browser integration](phase1-browser-tests.html) passed **144/144** at each of 360, 390, 768 and 1280 px in headless Chrome. The real checker form received every critical pair. Checks cover scope resets, source roles, confidence help, context, interval and strict comparison wording, overflow, links, navigation, stale proposals and escaping. The harness captures the JSON Blob before file saving and replays the results. It does not test an operating system download dialog.
* The other browser suites passed before and after. Platform passed 57 at each of two widths, scoring expansion 389, editorial 208 at each of three widths, library 1,262 at each of three widths and screening 20 at each of three widths. Component suites passed 21 visualization, 39 worksheet, 28 company, 30 directory, 18 TSX and 17 CSI 300 checks.
* Site checks verified 11 main pages, 370 local links and assets and 100 archived cases. Library checks covered release parity, audit, the previous release, a provider fixture and 16 rejection cases. Library 2.1 retains **51 incidents and 81 sources**.
* The directory retains **1,464 entries, 270 scored, 1,194 unscored and 29 with deductions**. Published assessments, research data, pilot, incident classifications and scoring code are unchanged. Gap, Stakes, Reach and Omission weights remain 50, 20, 15 and 15. The full saved mathematics block matched the Phase 1 record, including 21 sensitivity scenarios. In the higher-stakes scenario with weights 40, 35, 10 and 15, **16 of 29** concerns still cross bands (55.17241%). No company was rescored.

### Reproduction

Use a full checkout containing the historical commits on this branch. The [manifest](development/phase1_2-manifest.json) names the executable snapshot, 42 verified file blobs, versions, inputs and environment. No local tag or network fetch is required. Run from the repository root with Windows PowerShell and installed Chrome.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
```

The detector runner compares the current output to the recorded run after line-ending normalization. It checks the complete arithmetic block, extracts the historical detectors via Git archives and replays 45 Phase 1 traces and the Phase 1.2 inputs on the reviewed Phase 1.1 code. Both replays matched. The optional `-Record` switch writes only the new results file. Ordinary verification does not need it. For interface checks serve the checkout locally and open `phase1-browser-tests.html?width=360`, substituting the other widths. The recorded run used local files in isolated headless Chrome profiles with file access enabled for the test frame.

| Verified history | Commit |
|---|---|
| Preserved baseline, rules-1.1 | `8c2c0898ba31f183bf38a0a2b697304529448abc` |
| Phase 1, scope-rules-2.0.0 | `6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba` |
| Phase 1.1 executable and tests | `59e235dd0bb183230ee8b5b53f65d168b02658f1` |
| Reviewed Phase 1.1 branch head | `39ec2894e3d75e81ca17d63ad341a5000327c138` |
| Phase 1.2 semantic rules | `d6f99ffeda2141400bf4133cd7d4787b354b26dc` |
| Claim eligibility and public explanations | `fb61226b137640c539e56cc257063e82469f5e71` |
| Phase 1.2 executable, fixtures and results | `5ffc8fa74d63dd0c40a3ffcd446df5daec57a6d1` |

The report and manifest follow the executable snapshot so that they can refer to its immutable ID. Compare the [Phase 1.1 record](development/phase1_1-results.json) with the [revised record](development/phase1_2-results.json) using `development.synthetic`, `development.exposed` and `reliability`. For the new probes compare [before](development/phase1_2-before.json) with the revised record's `semantic` object by case ID and by threshold phrase and value.

## G. Methodological implications

Correcting the object of a denial may reduce false allegations about basic functionality and missed concerns about autonomy. Excluding issuer figures may remove false corroboration and spurious conflict. It can also leave genuine claims unresolved when outsiders have little access. Linking separate experiments can preserve useful evidence. An incorrect link could still exclude valid evidence or attach the wrong limitation. Abstaining on ranges trades coverage for a narrower interpretation. Consistent explicit comparisons can resolve more threshold questions.

Confidence describes the available basis for a specific interpretation. It cannot measure the likelihood of harm. A policy link identifies a possible response to the documented discrepancy. Its appropriateness depends on the affected audience, practical impact, costs and jurisdiction. A factual discrepancy alone establishes neither material misleadingness, deceptive intent, likely harm nor legal liability. These are design considerations. No false-positive rate, false-negative rate or other external performance estimate was measured.

## H. Limitations and decisions

* The deterministic English rules do not generally parse nested negatives, distant pronouns, implicit promises, irony, multilingual material or complicated changes of speaker. Long passages can contain conflicting interpretations. Split them into focused excerpts and review original offsets.
* Publisher, operator and supplier cues are local. A company name, undisclosed affiliation, sponsor's rights or common underlying dataset can escape detection. The checker cannot authenticate links, authors, observations or methods. Financial relationships and incomplete public disclosures need human investigation.
* A test on one release, population or sample may generalize poorly. The parser can miss unfamiliar units, operators, baseline changes and statistical uncertainty. Treat confidence intervals and rounded figures with particular care. Coverage on unfamiliar claims is unknown.
* A human must decide comparability, evidence authenticity, practical materiality and proportional policy response. There is no outstanding implementation choice blocking review. The final research method, independent evaluation design and publication decision remain open.

## I. Development exposure and file inventory

All supplied prompts, 178 case inputs, 96 threshold comparisons, exploratory variations, browser exercises and their labels and outputs influenced development. Keep them separate from unseen evaluation material. Previous exposure records and historical runs are preserved. No new collection, training, independent experiment or database expansion took place.

| Area | Changed files |
|---|---|
| Rules | `detector/config.js`, `detector/claims.js`, `detector/evidence.js`, `detector/engine.js` |
| Checker | `claims.html`, `claims.js`, `methodology.html` |
| Tests | `development/semantic-consistency.js`, `phase1-tests.html`, `phase1-browser-tests.html`, `scripts/test-detector.ps1` |
| Records | `development/phase1_2-before.json`, `development/phase1_2-results.json`, `development/phase1_2-manifest.json` |
| Documentation | `README.md`, `DETECTION_METHODOLOGY.md`, `DETECTOR_CHANGELOG.md`, `DEVELOPMENT_ANALYSIS.md`, `PHASE1_2_REPORT.md` |

Changes remain local on the existing branch. The work includes no remote push, history rewrite, merge, tag change or deployment.
