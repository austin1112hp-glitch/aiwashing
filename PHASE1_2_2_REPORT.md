# Phase 1.2.2 corrective patch

22 December 2026 · `phase-1-detector` · `scope-rules-2.2.1` → **`scope-rules-2.2.2`**

## A. Executive summary

All three issues reproduced on the clean reviewed commit `038ed9d766f8c5101970c5de8eacfb09a70812f3`. The checker now distinguishes an inquiry from its outcome, recognizes issuer-owned testing described after a figure and keeps experimental counts with the applicable version. The prior 900 checks retained their expected results. All new and previously used examples are development-exposed and ineligible as unseen validation material.

## B. Before and after

The table covers the principal examples and additional supplied variations that changed verdicts. The input claims are shared within groups.

* **Inquiry and finding** use “Our AI processes invoices without human intervention.” Results show autonomy / processing capability.
* **Origin and mixed** use “Our AI detector achieves 98% accuracy.” The declared company is Acme and the publisher role is independent reporting.
* **Scope** uses “Our AI detector version 3 achieves 98% accuracy.”

The other groups use an independent test. Each source has an ID, URL, publication date of 1 January 2026, cutoff of 31 January 2026 and affirmative scope and metric confirmations. S means supported, C contradicted, I insufficient and M mixed. The proposal column shows the mechanism eligible before and after. A dash indicates no proposal. The rate mechanism concerns measured performance.

| ID | Original evidence | 2.2.1 | 2.2.2 | Expected | Proposal before → after | Check |
|---|---|---|---|---|---|---|
| inquiry.A | The study did not test whether the AI processed invoices without human intervention. | I / I | I / I | I / I | — → — | Pass |
| inquiry.B | The study did not independently test whether the AI processed invoices without human intervention. | C / I | I / I | I / I | autonomy → — | Pass |
| inquiry.C | The study tested whether the AI processed invoices without human intervention. | S / S | I / I | I / I | — → — | Pass |
| origin.A | Acme's own tests showed 98% accuracy. | I | I | I | — → — | Pass |
| origin.B | Acme achieved 98% accuracy in its own tests. | S | I | I | — → — | Pass |
| origin.C | Acme achieved 72% accuracy in its own tests. | C | I | I | rate → — | Pass |
| mixed.A | Acme achieved 98% accuracy in its own tests. Independent researchers measured 72% accuracy. | M | C | C | — → rate | Pass |
| mixed.B | Independent researchers measured 72% accuracy. Acme achieved 98% accuracy in its own tests. | M | C | C | — → rate | Pass |
| scope.A | We tested version 2 against invoices. We measured 72% accuracy. | I | I | I | — → — | Pass |
| scope.B | We tested version 2 against 100 invoices. We measured 72% accuracy. | C | I | I | rate → — | Pass |
| scope.C | We tested version 2 against 100 invoices. We measured 72% accuracy. Version 3 achieved 98% accuracy. | M | S | S | — → — | Pass |
| inquiry.evaluate | The study did not independently evaluate whether the AI processed invoices without human intervention. | C / I | I / I | I / I | autonomy → — | Pass |
| inquiry.assess | The study did not independently assess whether the AI processed invoices without human intervention. | C / I | I / I | I / I | autonomy → — | Pass |
| inquiry.investigate | The researchers investigated whether the AI processed invoices independently. | I / S | I / I | I / I | — → — | Pass |
| finding.after-no | The study tested whether the AI processed invoices without human intervention. No invoices were processed without human intervention. | M / S | C / I | C / I | — → autonomy | Pass |
| scope.across | We tested version 2 across 100 invoices. We measured 72% accuracy. | C | I | I | rate → — | Pass |
| scope.reverse | We tested version 2 against 100 invoices. We measured 98% accuracy. Version 3 achieved 72% accuracy. | M | C | C | — → rate | Pass |

The [recorded cases](development/phase1_2_2-results.json) include all 56 inputs, metadata, expected and actual verdicts, evidence eligibility, offsets, confidence, mechanism, policy flag and pass status. A positive finding following a question still supports both invoice propositions. A negative finding about independence leaves assisted capability open. For the two mixed-origin orders, only the independent 72% measurement votes. A matching version 3 test can support 98% or contradict it at 72%.

## C. Technical changes

| File and function | Root cause and correction |
|---|---|
| `detector/claims.js` · `workflow`, `describe` | Normalization removed “independently test” before the missing-investigation check. Inspect the original clause first. Mark inquiry verbs governing “whether” separately from reported outcomes. |
| `detector/evidence.js` · `clauses`, `contextualize`, `compareScope` | A research question previously exposed embedded task wording as a finding. Withhold direct votes for the question and keep explicitly joined or adjacent findings separate. Retain source text and offsets. |
| `detector/evidence.js` · `origin` | Earlier cues favored possessives before a measurement. Check the matched issuer as the subject of a reported result, followed by a description of its own testing. Preserve supplied-data, attribution and funding gates. An independent lab can perform its own test of the company’s product. |
| `detector/claims.js` · `sampleCounts` and `detector/evidence.js` · `linkedScope` | Unrecognized prepositions caused a sample to appear as an outcome, detaching the next sentence. Recognize testing against or across a sample. Apply the associated scope and check for a different task object. A count alone establishes no result or sample adequacy. |
| `detector/evidence.js` · `operationalCount`, `fraction`, `attribution`, `comparison` | Preserve throughput and customer observations under the existing eligibility requirements. A numerator and denominator remain available for manual comparison. No rate is inferred from the denominator alone. |

The public changes in `claims.html` and `methodology.html` update the version from `detector/config.js`. The interface script, layout and decision engine are unchanged. The [new fixture](development/corrective-checks.js), [development page](phase1-tests.html), [interaction page](phase1-browser-tests.html) and [runner](scripts/test-detector.ps1) extend the existing tests. The [manifest](development/phase1_2_2-manifest.json), results, README, methodology, changelog and this report document the release.

## D. Verification

| Check | Executed result |
|---|---|
| Original development suite | 900/900 before and after, including 84 previous targeted checks. No expectations changed. |
| New regression cases | 56/56, including all principal cases and controls. Combined total **956/956**. |
| Numerical boundaries | All 96 identical. 50 satisfied and 46 contradicted. Only the 16 adverse results generated proposals. |
| Public form | 262/262 before and **362/362** after, separately at 360, 390, 768 and 1280 px. |
| Platform and content | Platform 57 at each of two widths, scoring 389, editorial 208 and library 1,262 at each of three widths, screening 20 at each of three widths. |
| Components | Visuals 21, worksheet 39, company 28, directory 30, TSX 18 and CSI 300 17 passed. |
| Site and library | 11 pages, 370 links and assets, 100 archived cases, release parity, audit and 16 rejection tests passed. |
| Historical replay | The archived 900 and 816 check suites, Phase 1.1 semantic baseline, 45 Phase 1 traces and complete arithmetic block matched. |

The 100 added browser checks per width exercise 17 form cases and monitor runtime errors. They compare displayed verdicts, confidence, disclosures, source identity, policy links, layout and exported JSON replay. Existing input-label, navigation and stale-result checks remained active. The harness captures the download Blob in Chrome. It does not exercise the operating system save dialog or replace an accessibility audit. No required suite was skipped.

### Reproduction

Use a full checkout including the listed commits. No local tags are needed. The rules commit is `cb4b47b9ac51faf23eca4839ea80e1248ef7a425`. The executable and regression snapshot is `9394be11da020c8cddd902df0a81f6b2e84bbf31`. The manifest records 48 verified file blobs.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
```

The runner compares the previous 900 outputs with the [2.2.1 record](development/phase1_2_1-results.json), normalizing the detector version in the semantic output. It stores a reference to the verified block alongside the new results. The optional record switch targets only the new file. For browser tests, serve the checkout locally and open `phase1-browser-tests.html?width=360` with each requested width. The recorded runs used local test frames in isolated headless Chrome profiles. To reproduce the table, replay each recorded input through `ClaimEngine.review(input)` using the four detector files from the indicated commit in manifest order.

## E. Regression assessment

The historical suite retained its supporting and contradictory outcomes, confidence levels and policy decisions. The 56 focused cases contain 70 propositions. The earlier detector produced 23 supported, 13 contradicted, 6 mixed and 28 insufficient findings. The revision produced 18 supported, 8 contradicted and 44 insufficient findings. This reflects removing ineligible evidence and preserving applicable observations. These counts describe software behavior on selected examples and cannot estimate real-world accuracy.

The directory remains at 1,464 companies with 270 scored, 1,194 unscored and 29 with deductions. The case library retains 51 incidents and 81 sources. No dataset, company score, incident classification, weight, threshold, mechanism category, confidence method or numerical policy criterion changed. The 50/20/15/15 weights and 21 sensitivity scenarios are preserved. The higher-stakes scenario still moves 16 of 29 concerns between bands. Automated scores remain null.

## F. Limitations

English patterns can miss implied conclusions, distant links, shifts in speaker and ambiguous ownership. A development control using the name “North Peak” triggered the existing maximum-statistic cue. The isolated ownership control uses “North Ridge” to avoid that unrelated ambiguity. The statistic rule is unchanged. Review names that overlap metric terms, source independence, experimental comparability, uncertainty and materiality manually.

## G. Merge readiness

**Ready to merge with documented limitations.** No unresolved defect was found in the three requested corrections. The tests exercise a rule-based prototype. Independent experimental validation and publication remain separate decisions.
