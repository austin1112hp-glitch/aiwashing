# Phase 1.2.3 pre-merge corrections

22 December 2026 · `phase-1-detector` · `scope-rules-2.2.2` → `scope-rules-2.2.3`

The [41 development cases](development/premerge-checks.js) use fresh sources dated 1 January 2026, a 31 January cutoff, a test URL and both confirmations. Each row below shows the verdict and whether the performance proposal was eligible. The public form also checks the visible link in the opened evidence disclosure.

| Evidence | Reviewed 2.2.2 | Revised 2.2.3 |
|---|---|---|
| Version 2 question, 72% measured, with or without the sample | Contradicted, yes | Insufficient, no |
| Version 2 question, 98% measured | Supported, no | Insufficient, no |
| Version 2 at 72% followed by an explicit version 3 at 98% | Mixed, no | Supported, no |
| Version 3 question followed by 72% or 98% | Contradicted, yes / supported, no | Unchanged |
| Researchers ask about 70 or 100 invoices per hour | Contradicted, yes / supported, no | Insufficient, no for both |
| Product page says 70 invoices per hour | Contradicted, yes | Insufficient, no |
| Direct observation of 70 or 100 invoices per hour | Contradicted, yes / supported, no | Unchanged |
| Issuer test ownership before 72% or 98% | Contradicted, yes / supported, no | Insufficient, no for both |
| Issuer test ownership after 72% or 98% | Insufficient, no for both | Unchanged |
| Lab explicitly ran its own test, 72% or 98% | Insufficient, no for both | Contradicted, yes / supported, no |

The scope group compares a version 3 claim of 98% accuracy with independent tests. The operational group compares a minimum of 100 invoices per hour with independent reporting and a blank company. The ownership group uses independent reporting about Acme’s 98% claim. The [recorded inputs and traces](development/phase1_2_3-results.json) include variations and controls. Of the 41 verdicts, 22 changed. All 23 insufficient results withheld proposals. The seven eligible results had an independent adverse measurement.

## Verification

* All 956 historical checks reproduced. The 41 additional checks brought the total to 997. All 96 numerical boundary decisions retained their outcomes and 16 proposals.
* At 360, 390, 768 and 1280 px, all 362 prior checks and 205 new checks passed per width. Each new case exercises layout, verdict and explanation, exported JSON replay, evidence and context offsets, and policy visibility.
* Site and library validation and the platform, scoring, editorial, library, screening, visuals, company, detector and three market directory browser suites passed. No applicable suite was skipped. No dataset, score or historical release changed.

## Replay

The [manifest](development/phase1_2_3-manifest.json) pins 51 verified files. The reviewed commit is `5395dbd61f1ccc1ac6391c94a284a4357a31f18e`, the rules commit is `931f530f13dc8d26759525b3a895925916c821ae` and the test snapshot is `380d71fef70651ec6d925d8610f586aa95e83984`.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
```

Use the full Git history for the archived runs. To compare the new cases across versions, load the four detector scripts from each commit in manifest order and run `ClaimEngine.review(input)` on each recorded input. Open [the form suite](phase1-browser-tests.html?width=360) locally with each listed width. Chrome captures the export before the operating system save dialog.

These examples informed the rules. They cannot estimate real-world accuracy. English wording can leave the test operator or the connection between distant sentences unclear. Review the original study and source independence before acting.
