# AI Claim Review interface review

21 December 2026 · Local GitHub Pages preview

[Open the homepage](../../index.html) · [Apple assessment](../../aiwashingdetector.html?company=AAPL) · [Methodology](../../methodology.html#confidence)

The review covered all 11 main pages, the company profile, and the detailed evidence dialog. The directory still contains 1,464 entries and 270 numerical assessments. The separate case library still contains 100 records. No assessment, factor weight, confidence classification, citation dataset, or validation result changed.

## Score and confidence

Apple’s 70/100 and Moderate confidence now appear together before the analysis. The three segments repeat the written rating, with none filled for Unrated. A missing score stays unscored. The same visual language appears in the evidence dialog, comparison rows, claim summaries, findings and the worked example.

The question mark opens a keyboard-accessible explanation of source quality, scope and corroboration. It explains why a narrow claim can score 100 with limited evidence. A company-specific note appears where the underlying record supports it. Apple’s note identifies the self-regulatory source and the company’s disagreement. The panel links to the method and closes with Escape, a close button or an outside click. Comparison lists have a shared help button so each result can be one selectable row.

[Desktop explanation](confidence-1260.jpg) · [Tablet explanation](confidence-820.jpg) · [Mobile explanation](confidence-390.jpg) · [Company comparisons](browse-820.jpg)

![Mobile Apple assessment showing the score, confidence rating and explanation](confidence-390.jpg)

## Before and after

Each comparison shows the original on the left and the local revision on the right. The screenshots use the same viewport width and a common crop. The desktop set covers every main page. The mobile set covers the eight views captured before editing. I also checked the revised pages at tablet and mobile widths.

| Page and file | What changed | Desktop | Mobile |
| --- | --- | --- | --- |
| [Home](../../index.html) | A fictional customer-service advertisement replaces the Evidence Lens. Three selectable phrases explain scope, resolution and human intervention. A short reading list replaces repeated navigation cards. | [Compare](index-1260.jpg) | [Compare](index-390.jpg) |
| [Companies](../../aiwashingdetector.html) | The search and filters lead into a guide to the two measurements. | [Compare](companies-1260.jpg) | |
| [Apple profile](../../aiwashingdetector.html?company=AAPL) | The profile places claim, evidence, limitations and sources beside the assessment. Mechanisms link to the learning guide and related cases. | [Compare](apple-1260.jpg) | [Compare](apple-390.jpg) |
| Evidence dialog | A single header pairs the score and confidence. The deduction table includes reasons and shows a zero deduction as 0. | [Compare](breakdown-1260.jpg) | |
| [Learn](../../aiwashinginfo.html) | Switch between the advertised and underlying process for all 11 mechanisms. Each fictional example identifies evidence a reviewer could request. | [Compare](learn-1260.jpg) | [Compare](learn-390.jpg) |
| [Cases](../../aiwashingcases.html) | Illustrated summaries for Presto, Apple and Workado link to the underlying records. Readers can filter by mechanism and open the consolidated guide and downloads. | [Compare](cases-1260.jpg) | [Compare](cases-390.jpg) |
| [Method](../../methodology.html) | A timeline and four expandable deductions walk through Apple’s recorded assessment. | [Compare](method-1260.jpg) | [Compare](method-390.jpg) |
| [Policy](../../policy.html) | The fictional advertisement has a proposed revision. Current jurisdictional rules and prevention proposals remain separate. | [Compare](policy-1260.jpg) | [Compare](policy-390.jpg) |
| [Findings](../../findings.html) | Select any chart label to inspect its group. Captions explain denominators, overlap and limits on interpretation. | [Compare](findings-1260.jpg) | [Compare](findings-390.jpg) |
| [Claim checker](../../claims.html) | The claim and supporting observations sit side by side on wide screens and stack on narrow ones. | [Compare](claims-1260.jpg) | [Compare](claims-390.jpg) |
| [Practice](../../practice.html) | The prompt separates observation from claim. The selected answer stays visually and programmatically marked. | [Compare](practice-1260.jpg) | |
| [Advanced review](../../aiwashingreview.html) | A shorter introduction and compact review steps bring the work area into view. | [Compare](review-1260.jpg) | |
| [Validation](../../validation.html) | The sample and limits appear first. The original research question remains available in a disclosure. | [Compare](validation-1260.jpg) | |

### Selected tablet interactions

[Behind the scenes](order-820.jpg) · [Full case record](inside-820.jpg) · [Worked deductions](open-820.jpg) · [Proposed disclosure](revised-820.jpg) · [Chart records](nested-820.jpg)

## Shared implementation

- [editorial.css](../../editorial.css) applies the serif and sans-serif typography, paper background, navy and teal palette, rules, responsive layouts, focus states and motion preferences. The navigation uses a new inline document mark.
- [dispatch.svg](../../assets/dispatch.svg) is an original ticket-processing illustration. [stories.js](../../stories.js) contains the original line drawings, interactive scenarios, annotations, featured cases and policy comparison. These visuals are illustrations. They do not reproduce corporate advertisements or source documents.
- [research-visuals.js](../../research-visuals.js), [aiwashing-company.js](../../aiwashing-company.js) and [site-interactions.js](../../site-interactions.js) handle confidence, company profiles, detailed reports and the help panel. [findings.js](../../findings.js) and [practice.js](../../practice.js) handle the linked chart labels and response feedback.
- [update-site-shell.ps1](../../scripts/update-site-shell.ps1) regenerates shared navigation and the compact case index from the saved assessments. [update-home-stats.ps1](../../scripts/update-home-stats.ps1) regenerates saved counts without animated counters. Run these in that order after a data refresh. The Apple walkthrough is an editorial snapshot of AW026 and should be checked if that record changes.
- [editorial-tests.html](../../editorial-tests.html) adds browser regression checks. The screenshots in this folder are review materials only. The public pages do not load them.

## Verification

| Check | Result |
| --- | --- |
| [Site validator](../../scripts/validate-site-pages.ps1) | 11 pages, 526 local links and assets, navigation, unique IDs, 100 case records and 270 scores passed. Regenerating the shell and statistics again produced identical HTML. |
| External references | All 278 original external link occurrences across the edited HTML pages retained their destinations. The test compared saved links and did not verify the current availability of each external host. |
| [Editorial interactions](../../editorial-tests.html) | 179 checks passed at each of 320, 390, 744, 820, 990 and 1,260 px in headless Chrome with reduced motion. Includes keyboard focus, Escape, outside clicks, Unrated, popover bounds, score overlap, the 11 mechanisms, all cases expanded and chart drill-downs. |
| [Scoring](../../scoring-expansion-tests.html) | 389 of 389 passed. |
| [Platform](../../platform-tests.html) and [company browser checks](../../screening-browser-tests.html) | 57 passed at both 375 and 1,280 px. 20 passed at each of 375, 820 and 1,260 px. |
| Existing tests for company records, detector, visualizations, combined directory, CSI 300 and TSX | 28, 39, 21, 30, 17 and 18 passed respectively. |
| Contrast and layout | Primary text colours measured at least 5.85 to 1 on the selected paper, pale green and white surfaces. Segment outlines measured at least 3.80 to 1. The mobile results overlap found in screenshot review was fixed and covered by a regression test. |
| Repository checks | Git whitespace check passed. No new framework, external font service or live data request was added. |

### Local performance and limits

Median milliseconds from navigation to the end of the DOMContentLoaded event over five alternating local loads per version in headless Chrome. The test used the original tracked HTML and scripts and the edited files at 1,260 px. It excludes live network conditions and does not measure time until every image has painted.

| View | Before | After |
| --- | ---: | ---: |
| Home | 18.5 | 25.6 |
| Apple profile | 120.3 | 114.4 |
| Case library | 53.8 | 64.1 |
| Findings | 147.6 | 147.2 |
| Learn | 16.1 | 18.6 |
| Method | 19.5 | 17.0 |
| Claim checker | 18.3 | 23.2 |
| Advanced review | 17.9 | 19.0 |
| Practice | 16.2 | 15.4 |
| Policy | 19.3 | 21.2 |
| Validation | 20.9 | 18.5 |

The largest median increase was 10.3 ms for the case library. Its small embedded index avoids a second download of the full case dataset. The larger company and findings pages still load the existing market datasets.

This was a local Chrome review with simulated viewport widths. It did not include physical-device testing, other browser engines, a screen-reader audit or deployment. The published site will change only after the repository is deployed.
