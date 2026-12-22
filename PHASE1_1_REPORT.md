# Phase 1.1 reliability review

22 December 2026 · [Check a claim](claims.html) · [Decision rules](DETECTION_METHODOLOGY.md) · [Version manifest](development/phase1_1-manifest.json)

**Ready for another pre-merge review.** The local branch `phase-1-detector` now runs scope-rules-2.1.0 and evidence-1.1. No merge, deployment, remote push, new research sample or independent validation took place. A scoped contradiction remains a reason to inspect a claim. It establishes neither intent nor legal liability.

## What failed and what changed

The original Phase 1 checkout was clean at `6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba`. Its 266 checks passed before any edits. The additional probes below nevertheless reproduced the reported failures. [Original observations](development/phase1_1-before.json) and [new observations](development/phase1_1-results.json) share stable probe IDs. The table abbreviates some wording. The files retain the exact inputs and individual outcomes. All 45 probes deliberately supplied affirmative scope, metric and baseline confirmations, a dated outside test and a fixed cutoff.

| ID | Claim | Evidence | Phase 1 | Phase 1.1 and expected interpretation |
|---|---|---|---|---|
| 1 | AI processes invoices without human intervention | Independent test found AI processed invoices | Supported | Autonomy insufficient. Processing supported. The investigator’s independence says nothing about staff help. |
| 2 | Same | Independent test found processing **with** human intervention | Supported | Autonomy contradicted. Processing supported. Staff participated in that operation. |
| 3 | AI is fully autonomous | Independent test measured 72% accuracy | Supported | Insufficient. No workflow evidence. |
| 4–5 | No intervention in invoice processing | Without intervention, or with optional review | Both supported | Explicit independent completion supports autonomy. Optional review leaves it open. |
| 7–11, 14–15 | AI is 98% accurate | Bare repetition, quoted copies, attribution in adjacent text, “according to the company” or CEO announcement | Bare repeat insufficient, other forms supported | All insufficient. Quotation, punctuation, an article or a change of speaker cannot verify the result. |
| 12–13 | AI is 98% accurate | Researchers measured 98%, or company claim followed by measured 72% | Supported, contradicted | Same two outcomes. Keep the measurement and exclude the marketing sentence. These controls already worked. |
| 16–17 | Processes invoices in 10 seconds | Processing took 8 or 12 seconds | Contradicted, insufficient | Insufficient, contradicted. Less time is better. A better observation alone cannot establish an exact value. |
| 18 | At most a 1% error rate | 0.9% measured | Insufficient | Supported. The article previously hid the inclusive upper bound. |
| 19, 21 | Saves 10 seconds per invoice, or costs $10 per invoice | Saves 8 seconds, or costs $12 | Contradicted, insufficient | Both contradicted. More savings and less absolute cost are preferable. |
| 23–24 | 100 users, or at least 100 users | Audit counted 90 | Both contradicted | Unbounded count insufficient. The explicit minimum is contradicted. |
| 25–27 | Version 3 achieves 98% accuracy | 72% on version 2, same sentence or clarified separately | Same sentence insufficient. Detached version contradicted. | All insufficient. The mismatched version blocks the comparison and policy proposal. |
| 28 | Same | Version 2 achieved 72%. Version 3 achieved 98%. | Supported | Supported. Separate measurements keep their own versions. |
| 29–32 | Same | 72% followed by a sample restriction, uncertainty, seller provenance or laboratory condition | Contradicted | Insufficient. The attached qualification changes eligibility. |
| 33 | Does not use a third-party model | Review confirms an in-house model | Ownership supported and integration contradicted | Ownership supported only. Denying one supplier leaves AI integration possible. |
| 36–38 | Assistance versus replacement, detection versus independent blocking, AI use versus development | Separate observations on each predicate | Negation lost or spread to AI use | Evaluate each predicate. In 38 integration is supported and ownership remains unresolved because the development layer is unclear. |
| 40, 44–45 | 98% accuracy, availability, 5% failure rate | Quote and measured 72% in one sentence, demo-only access, 6% measured failure rate | Insufficient, supported, insufficient | Contradicted, insufficient, contradicted. The rules now separate observations, attach limitations and recognize failure rates. |

### Implementation

* [Claim extraction](detector/claims.js) previously assigned broad autonomy and negation flags to an entire clause. It now checks operational attachment, keeps local polarity and component context, separates relevant facets and defines levels, savings, changes, directions and bounds centrally.
* [Evidence processing](detector/evidence.js) previously checked restatement at whole-source level and decided each sentence in isolation. It now preserves offsets, checks attribution per passage, links related context, groups repeated reports and tests incompatible metadata before comparing. It records quantity, unit, operator, direction, statistic, signed and absolute differences, shortfall and limitations. The signed difference is advertised minus observed. No tolerance or significance threshold was added.
* [Decisions](detector/engine.js) restrict direct votes to eligible outside observations. Material indirect warnings can prompt mixed review. A linked restriction can prevent the affected vote in the first place. Dependent passages, unresolved and mixed results cannot independently trigger an intervention. A denial contradicted by a stronger capability should not produce a recommendation about exaggerating that capability. The checker retains a null automatic company score.
* [The interface](claims.js) invalidates prior results and affected confirmations, retains source-specific reasons and linked passages, and exports replayable inputs. [Checker confidence](methodology.html#checker-confidence) opens directly. The [directory explanation](methodology.html#confidence) remains distinct. Source independence, dates, sample adequacy and originality require user verification. Text and citation patterns can catch contradictions in those declarations but cannot authenticate them.

Additional probes covered time saved versus time consumed, percentage points, energy consumption, throughput periods, statistical summaries, passive voice, a failed verification attempt, quality checks, quoted marketing followed by genuine measurement, conflicting passages and shared studies. The audit also caught human labeling mistaken for autonomous operation, secondary statements echoing seller claims, elapsed time confused with savings, missing population information, and overstatement proposals pointing in the wrong direction.

## Results and exposure

| Exposed material | Phase 1 | Phase 1.1 |
|---|---:|---:|
| 45 audit prompts with at least one firm finding | 33 | 23 |
| Firm points among all audit points | 34 of 49 | 28 of 53 |
| Supported / contradicted / mixed / insufficient / no testable point | 17 / 17 / 1 / 13 / 1 | 14 / 14 / 0 / 25 / 0 |
| Earlier 44 prompts with at least one firm finding | 24 | 24 |
| Earlier firm points | 26 of 49 | 26 of 49 |
| Six previously seen pilot prompts with a firm finding | 1 | 1 |

Firm means supported or contradicted. Additional task facets change the denominator. Removing votes from quoted claims, wrong versions and unscoped measurements accounts for lost decisions. Requiring context can also discard a genuine result expressed less explicitly. The earlier 44 label sequences were unchanged. These deliberately exposed prompts cannot estimate false positive rates, false negative rates or accuracy on unfamiliar material. All supplied examples, exploratory variants, [new test fixtures](development/reliability.js), browser exercises, earlier pilot packets and previously reviewed research remain development-exposed. See the [earlier exposure record](DEVELOPMENT_ANALYSIS.md) as well.

### Verification

* **542 checks passed, zero final failures** in [the local runner](phase1-tests.html). All 266 previous checks remain, including the updated active-version assertion. The 276 additional checks cover the targeted reliability problems. Existing detector expectations and math code are unchanged. During development a task guard withheld the earlier explicit denial of autonomous trading. An initial change also made a directly observed selective benchmark qualify itself as mixed. Restricting those guards restored both original expectations.
* **51 browser checks passed per width** at 360, 390, 768 and 1280 px. The [interaction suite](phase1-browser-tests.html) checks the active version, marks, confidence and both explanation destinations, source edits and removal, disclosure text, policy destinations, form reset, escaped input, layout and replay. It intercepts the download Blob to verify its contents and replay, without simulating an operating-system save dialog. Expanded results were visually inspected at 360 and 1280 px.
* Existing platform checks passed 57 per width at 375 and 1280 px. Editorial passed 208 at each of 360, 768 and 1260. Screening passed 20 at each of 360, 768 and 1280. Library passed 1,262 at each of 390, 768 and 1260. Scoring expansion passed 389. Individual suites passed company 28, worksheet 39, visuals 21, directory 30, CSI 300 17 and TSX 18. Counts overlap.
* Local validation passed for 11 pages, 370 local references, 51 published incidents and 81 sources. Export parity, earlier snapshots and 16 library rejection checks passed. The historical record of 100 scenarios is intact. Git comparisons covered the original pilot and predictions, library, scoring code, company records, math and Phase 1 artifacts. No firm was rescored for publication.
* A second Chrome run matched the saved revised JSON after line-ending normalization. The history check extracted the original four detector scripts from Git and matched all 45 historical traces. The complete math block matched Phase 1, covering 21 scenarios and the same 1,464 entries, 270 scored and 1,194 unscored. The higher-stakes scenario still changes the band for **16 of 29** entries with deductions. That sensitivity finding does not authorize a change in weights.
* All planned local suites ran. Browser coverage was local Chrome on Windows. No cross-browser testing, external source verification, remote checkout test, human evaluation or independent validation was performed.

## Reproduction without unpublished tags

Use a full clone containing the relevant branch history. The original and Phase 1 hashes were resolved locally, including the Phase 1 remote-tracking ref. The two earlier annotated tags resolve locally and were left untouched. They need not exist on GitHub. The Phase 1.1 commits remain local until the owner publishes them. A clone must include those commits before it can reproduce the revision.

| Version | Commit |
|---|---|
| Original rules-1.1 | `8c2c0898ba31f183bf38a0a2b697304529448abc` |
| Reviewed Phase 1 scope-rules-2.0.0 | `6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba` |
| Phase 1.1 scope-rules-2.1.0 complete executable and test snapshot | `59e235dd0bb183230ee8b5b53f65d168b02658f1` |

The detector commit is `bf35c04`, the reliability follow-up and replay suite are `e99dc80`, and the browser integration is `59e235d`. The [new manifest](development/phase1_1-manifest.json) records the final implementation commit and 38 verified blob IDs. The subsequent documentation commit contains the manifest itself. The original [manifest](development/phase1-manifest.json) and [results](development/phase1-results.json) remain untouched.

```powershell
git worktree add --detach ../acr-original 8c2c0898ba31f183bf38a0a2b697304529448abc
git worktree add --detach ../acr-phase1 6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba
git worktree add --detach ../acr-phase11 59e235dd0bb183230ee8b5b53f65d168b02658f1
Set-Location ../acr-phase11
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
```

With a local static server open `phase1-browser-tests.html?width=360`, then change width to 390, 768 and 1280. The engine page works directly from disk. Chrome frame checks on local files need a dedicated test profile with local frame access. The PowerShell runner accepts a Chromium executable via `-Browser`. Omit `-VerifyHistory` to compare current results without extracting old scripts. The optional `-Record` switch replaces only the revised results and is unnecessary for verification.

## Remaining decisions

Rule-based English matching can misread implied promises, unfamiliar product names, fragments, ambiguous pronouns, complex qualification, quoted speech and nested negation. Local context linking can attach a qualification too widely or too narrowly. A paraphrased syndicated article can escape grouping. A common host can hide independent work. Converting units, distinguishing complex baselines and judging measurement uncertainty can require domain expertise. Supplied excerpts may omit corrective disclosures. None of the software checks establishes source truth, audience interpretation, real-world harm or legal significance.

The owner still needs to judge the evidentiary standard for a single outside account, the narrow official-finding exception, treatment of ambiguous or approximate results, when task and autonomy findings deserve separate weight, and the trade-off between missed and unsupported findings. Materiality, scoring calibration, thresholds, company aggregation and any independent research design remain open. The proposed next step is review of the local changes before any publication.
