# Final targeted patch for pre-merge review

22 December 2026 · `phase-1-detector` · `scope-rules-2.2.0` → **`scope-rules-2.2.1`**

**Ready for independent pre-merge review.** All four failures reproduced on the clean reviewed commit `cd7a0995e4508e5a0ef9e59236037b4d5f365f3b`. The patch retains five verdicts, evidence-1.2, mechanisms-1.0 and directory rubric 2. The examples below are development-exposed software checks. They provide no independent estimate of detection accuracy.

## Problems and decisions

| Failure | Cause | Correction |
|---|---|---|
| Better performance generated an adverse finding | A failed inequality doubled as the shortfall flag. The test oracle repeated that assumption. | Evaluate literal satisfaction, performance direction and adverse eligibility separately. Only a missed requirement with worse performance can justify a numerical overstatement proposal. |
| Negative quantities reversed autonomy | A positive manner phrase or the word “required” could dominate a zero count. Some negated investigative verbs looked like findings about the AI. | Identify whether zero refers to tasks or human involvement. Treat missing investigations as unresolved. Keep assisted capability separate. |
| Named issuer tests received independent votes | Role patterns knew generic seller nouns and ignored the company field. | Match the supplied name literally with case, apostrophe, punctuation and common legal suffix handling. Apply role rules locally. Preserve third-party tests of the product, including mixed sources in either order. Verify control of funded research. |
| Sample counts detached the test version | A count with a unit could mark the setup as a separate outcome. | Recognize experiment inputs and participation separately from output counts. Link the setup and retain the sample in the trace. A sample count establishes neither adequacy nor representativeness. |

The checker explains the distinction in the existing disclosure, confidence text, severity description and JSON. Numerical conflicts without an adverse gap cannot generate a gap deduction. Materiality, exposure and legal conclusions remain unassessed. A conservative inaccuracy alone establishes neither exaggeration nor honesty.

## Principal examples

IDs match [the 25 principal inputs](development/patch-checks.js). S means supported, C contradicted, I insufficient and M mixed. Each pair in the negation group reports autonomy first, then processing capability. The last column identifies the revised proposal topic, if any.

| ID | Condensed comparison | 2.2.0 | 2.2.1 | Proposal |
|---|---|---|---|---|
| Math A | Accuracy ≤95%, observed 95.1% | C | C, better | None |
| Math B | Error ≥2%, observed 1% | C | C, better | None |
| Math C | Accuracy ≥95%, observed 94.9% | C | C, worse | Performance |
| Math D | Error ≤2%, observed 4% | C | C, worse | Performance |
| Math E | Accuracy >95%, observed 95% | C | C, equal boundary | None |
| Negation A | Invoices processed independently | S / S | S / S | None |
| Negation B | No invoices processed independently | S / S | C / I | Automation |
| Negation C | None of the invoices processed independently | S / S | C / I | Automation |
| Negation D | No invoices processed without intervention | S / C | C / I | Automation only |
| Negation E | Processed with no human intervention required | S / S | S / S | None |
| Negation F | Same, no manual intervention required | C / S | S / S | None |
| Negation G | Same, zero human intervention required | C / S | S / S | None |
| Negation H | Study did not examine the question | C / I | I / I | None |
| Negation I | Study did not test the question | I / I | I / I | None |
| Company A | Company's own test, 98% | I | I | None |
| Company B | Acme's own test, 98% | S | I | None |
| Company C | Acme's own test, 72% | C | I | None |
| Company D | Acme 98%, independent 72% | M | C | Performance |
| Company E | Acme tested its AI, 98% | S | I | None |
| Company F | Independent researchers tested Acme's AI, 98% | S | S | None |
| Sample A | Version 2 measured 72% | I | I | None |
| Sample B | Same, 100 invoices | C | I | None |
| Sample C | Version 2 measured 72%, version 3 measured 98% | S | S | None |
| Sample D | Same, version 2 tested on 100 invoices | M | S | None |
| Sample E | Version 3 measured 72% on 100 invoices | C | C | Performance |

Company examples use Acme as the declared issuer and independent reporting for a 98% claim. Sample examples concern version 3 at 98% with scope and metric confirmations. Only the version 3 result can decide those comparisons.

## Expectations and coverage

All **96** boundary verdicts were preserved across 32 word and symbol forms at 94.9%, 95% and 95.1%. The old test expected a proposal for every contradiction. The [active truth table](development/semantic-consistency.js) now checks the operator, literal outcome, direction, numerical gap, mechanism and policy eligibility independently. The reviewed commit retains the original assertion and [results](development/phase1_2-results.json).

| Boundary group | Comparisons | Old proposals | Revised proposals |
|---|---:|---:|---:|
| Requirement met | 50 | 0 | 0 |
| Better than the stated ceiling | 16 | 16 | 0 |
| Exactly on an excluded boundary | 14 | 14 | 0 |
| Worse than the required minimum | 16 | 16 | 16 |

The 14 equality cases fail the literal inequality by definition. The numerical difference is zero. This patch withholds an adverse finding for equality and requests a precision, rounding and materiality check. Two existing browser assertions for “greater than” and “more than” now require the same absence of a proposal. Better results against exact claims remain unresolved. A directionless count can contradict a bound without proving overstatement. The 90-user observation in reliability probe 24 illustrates that change. Probe 41 now explicitly identifies missing investigation.

All historical synthetic, pilot, reliability and semantic verdicts were preserved. Among the 25 principal inputs, 27/34 propositions previously resolved and 21/34 now resolve. Insufficient findings rose from 5 to 13 and mixed results fell from 2 to 0. Across all 84 targeted inputs, resolved propositions fell from 75/99 to 56/99. The added abstentions include issuer-only figures, unexamined properties, assisted capability and mismatched releases. These are selected problem cases. Coverage is descriptive.

## Verification and reproduction

* **900/900** active development checks passed. These comprise 542 earlier checks, 178 existing semantic cases, 96 boundary checks and 84 targeted probes. The 59 additional controls include consumption versus savings, cost and error reductions, neutral counts, other tasks, company name variants, mixed origins, experimental samples, throughput, adoption and ambiguous denominators.
* **262/262** browser checks passed at each of 360, 390, 768 and 1280 px. The earlier 144 checks per width passed on the reviewed version. The revised public form exercises all 25 principal inputs, company edits, confirmations, source roles, policy links, navigation, mobile overflow, disclosure text and JSON Blob capture and replay. This tests download content without opening a system save dialog.
* Historical replay reproduced all 816 reviewed checks with the archived fixtures, the Phase 1.1 semantic baseline and 45 original Phase 1 traces. The complete mathematical block matched. The [new record](development/phase1_2_1-results.json) references the identical math and original development summaries after comparison.
* Platform passed 57 checks per width, scoring expansion 389, editorial 208 per width, library 1,262 per width and screening 20 per width. Visualization, worksheet, company, directory, TSX and CSI 300 suites passed 21, 39, 28, 30, 18 and 17 checks respectively. Site and library validation passed for 11 pages, 370 links and assets, 100 archived cases, export parity and 16 rejection tests.
* Published data remain unchanged. The directory has 1,464 entries, 270 scored, 1,194 unscored and 29 with deductions. The library retains 51 incidents and 81 sources. Weights remain 50/20/15/15. The 21 scenarios still show 16 of 29 concerns moving bands under higher stakes. No company was rescored. Automatic scores remain null.

Use a full checkout with the historical commits, Windows PowerShell and installed Chrome. The [manifest](development/phase1_2_1-manifest.json) records 45 verified Git blobs, the rules commit `b3bf6365e37e6c1a49de6b590e68a7845e972366` and executable test snapshot `360c1b65a906fc7957e1eec09eda744c9d9c98cf`. No local tags are required.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
```

Serve the checkout locally and open `phase1-browser-tests.html?width=360` at each requested width. The recorded runs used isolated Chrome profiles with local test frame access. For the before comparison, run the same fixture inputs with the four detector scripts from the reviewed commit. Use the input context and cutoff in the fixture. The additional result fields were introduced in 2.2.1.

## Files in this patch

* Detector and interface — `detector/config.js`, `detector/claims.js`, `detector/evidence.js`, `detector/engine.js`, `claims.js`, `claims.html`, `methodology.html`.
* Verification — `development/semantic-consistency.js`, `development/patch-checks.js`, `phase1-tests.html`, `phase1-browser-tests.html`, `scripts/test-detector.ps1`, `development/phase1_2_1-results.json`, `development/phase1_2_1-manifest.json`.
* Documentation — `DETECTION_METHODOLOGY.md`, `DETECTOR_CHANGELOG.md`, `README.md` and this report.

## Review limits

No remaining publication blocker was identified in the requested scope. The rules can miss complex negatives, aliases, changing speakers, implicit affiliations, unusual measurement units and ambiguous links across experiments. Supplied names are matching cues, without identity verification. Source independence, statistical adequacy, precision, materiality and policy suitability require human review. Independent experimental design and publication remain open decisions.
