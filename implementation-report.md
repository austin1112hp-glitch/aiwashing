# AI Claim Review implementation report

See the [current implementation and research report](platform-report.md) for the subsequent research platform release.

> This report records the initial interface release. Its totals and three pilot reassessments predate the [full concern migration and coverage update](reassessment-report.md).

December 20, 2026 · Directory rubric v2

[Company screening](aiwashingdetector.html) · [Scoring and method](methodology.html) · [Policy and regulation](policy.html) · [Case library](aiwashingcases.html)

## Coverage

Counts refer to dated roster entries. Issuers across universes may overlap. All have saved initial screens, which can leave eligibility, independent testing or follow-up questions unresolved. Scored totals include matched historical assessments.

| Universe | Entries | Scored | Logo coverage before | Logo coverage after |
| --- | ---: | ---: | ---: | ---: |
| S&P 500 | 500 | 155 | 2 (0.40%) | 494 (98.80%) |
| CSI 300 | 300 | 67 | 1 (0.33%) | 277 (92.33%) |
| TSX | 664 | 2 | 0 (0%) | 505 (76.05%) |
| Total | 1,464 | 224 (15.30%) | 3 (0.20%) | 1,276 (87.16%) |

Of the 224 scored entries, 196 have no identified concern in the reviewed scope and 28 retain a concern, including 17 conditional assessments. The remaining 1,240 entries have no score. Two previously saved CSI assessments became visible after rebuilding from existing sources. No screening number establishes current misconduct.

### Logo verification

The before count covers three attributed local SVGs. The after count includes those three plus 1,273 Financial Modeling Prep images verified at the roster-symbol and image-file level. Technical checks include decoding, dimensions, colors, contrast, duplicate hashes and ID-to-symbol validation. The [audit file](assets/logos/checked.csv) records the provider keys and hashes. Individual issuer authentication of every design has not been established. Artwork can change, third-party availability can vary and ticker reuse can produce mistakes.

The site lazy-loads these provider images because redistribution permission was not established. Requests expose the symbol and network address to the provider. All 188 unmatched entries and failed image loads use initials. [Credits and refresh procedure](assets/logos/README.md).

## How the assessment changed

The directory checks saved evidence references and displays the leading comparison first. The accessible review dialog, print view and company exports retain responses, citations, history and calculation details. The search supports original Chinese aliases and codes, while the default display uses English. Original source titles and search terms remain available. The domicile filter uses the roster headquarters country as an operational proxy. Regional and missing locations remain unknown. Legal incorporation may differ.

A score is an integer from 0 to 100. The four deductions cover discrepancy (0–50), materiality (0–20), affected scope (0–15) and separate omitted limitations (0–15). The [mechanical rules](methodology.html#rubric) include examples, confidence and limitations. Independent incidents require an ID and rationale. Keep the largest deduction within each incident. Apply the worst in full plus each additional deduction divided by four and rounded up. Cap the total extra at 20 and the final score at a minimum of zero. Unseparated legacy concerns count once, including the overlapping IBM historical record. No additional independent incident was inferred from article counts or category overlap.

| Reassessment | Prior | Components | Current | Reason |
| --- | ---: | --- | ---: | --- |
| [eBay](aiwashingdetector.html?company=EBAY) | 80 | 2 + 0 + 1 + 0 | 97 | Corrected novelty wording for an existing listing flow |
| [Hasbro](aiwashingdetector.html?company=HAS) | 80 | 10 + 5 + 1 + 0 | 84 | Incorrect attribution for one marketing asset, later corrected |
| [Axon](aiwashingdetector.html?company=AXON) | 40 | 25 + 15 + 10 + 0 | 50 | One controlled setting did not reproduce the advertised time savings. The test does not establish zero benefit elsewhere. |

The reassessments match issuer, original score, exact claim and evidence. The underlying market snapshots, original research queue review scores and historical v1 profiles preserve the earlier values. The company JSON carries the current result, component basis, original values, incident calculations and evidence. Other rated claims retain their documented anchor deductions. These are editorial weights without statistical calibration.

## Policy and learning

The policy page links US, Chinese and Canadian legal sources next to their summaries. It separates applicable rules, regulatory guidance, enforcement history, proposals and original safeguards. All 28 directory entries with concerns have a targeted proposal. The 100 training cases also include separate proposed controls. These are educational suggestions subject to local law and facts. The methodology explains eleven mechanisms through seven steps each, the ten-stage screening workflow, manual judgments and automated checks.

## Changed files

- Screening and presentation include `aiwashingdetector.html`, `aiwashing-company.js`, `screening-directory.js`, `research-visuals.js` and `research-design.css`.
- Navigation and learning include `index.html`, `aiwashinginfo.html`, `methodology.html`, `policy.html`, `aiwashingreview.html`, `aiwashingcases.html` and `historical-prevention.json`.
- Logo assets and tools include `company-logos.js`, `company-marks.js`, `assets/logos/README.md`, `assets/logos/checked.csv` and the check-marks and build-marks scripts.
- Research synchronization includes `company-eligibility.json`, CSI screening JS and JSON, CSI review progress, deep review progress and report, the archived scoring expansion report, README and company and market methodology files.
- Build and validation changes in `scripts/` cover the three market builders, case training, deep review import and progress, score rules, home statistics, shared shell, review validation and page validation.
- Browser tests include `directory-v2-tests.js`, `research-visuals-tests.js`, `scoring-expansion-tests.html`, `scoring-expansion-ui-tests.js` and `screening-browser-tests.html`.

## Verification

- [Combined regression page](scoring-expansion-tests.html) passed 299 of 299 checks in headless Chrome. The checks include all 1,464 compact and full review render paths, category and proposal coverage, arithmetic, scope, confidence, original-name search, filtering, sorting and selected JSON and HTML exports including all three migrations.
- [Browser interaction checks](screening-browser-tests.html) passed 16 of 16 at each of 375 and 1,304 CSS pixels. Tests cover range filtering, browsing, selection, compact view, modal focus and closure, overflow, historical scope, Chinese search and logo fallback. A local desktop preview also showed the eBay provider image.
- PowerShell review validation and the market builders completed. Site validation checked seven main pages, 279 local links and assets, unique IDs, dependencies, 100 case records, training notes and proposals, logo mappings and generated totals.
- Regenerate the library with `scripts/build-case-training.ps1 -PageOnly`. Run `scripts/update-home-stats.ps1` after a market rebuild, followed by `scripts/validate-site-pages.ps1`. The site remains static and uses relative links for GitHub Pages.

The checks establish software behavior on the tested data and browser. They do not establish detection accuracy, independent legal review, actual product performance, comprehensive issuer verification, other-browser compatibility or availability of every external citation. No public deployment was performed.
