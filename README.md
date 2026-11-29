# AI Claim Review

Open **`index.html`** for the research homepage, or **`aiwashingdetector.html`** for company screening. Both work locally without a server.

The redesigned interface uses `research-design.css` across the six main pages. `methodology.html` provides a readable research guide. `research-visuals.js` renders score gauges, the rubric spectrum and evidence counts without changing the scoring core. `company-logos.js` maps verified local logos by stable ID and supplies initials elsewhere; source credits are in `assets/logos/README.md`. The homepage illustration is an original conceptual SVG, not company data.

After updating datasets, run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/update-home-stats.ps1` to rebuild the homepage counts from the saved JSON. The homepage does not load the large company datasets. Run `scripts/update-site-shell.ps1` to synchronize shared navigation and footers, and `scripts/validate-site-pages.ps1` for static page checks. These scripts are idempotent.

Deployment remains buildless: commit the changed HTML, CSS, JavaScript, assets and scripts, then push to the repository's existing GitHub Pages publishing branch. Keep relative paths and the folder structure. No API key, server or subscription is required. Open the published homepage after Pages finishes, then check screening, case filters and exports. No deployment was performed as part of the local redesign.

Redesign verification: all 112 existing scoring/directory checks and 15 new score-presentation checks passed. Simulated DOM checks selected all 800 companies and generated 800 JSON plus 800 HTML reports. All 100 historical case records and training notes remain present; datasets, scoring cores and methodology documents were unchanged. Browser rendering at desktop/mobile sizes and manual screen-reader testing remain unverified in this environment. Open `research-visuals-tests.html` for the presentation checks; numerical tests are not validation of research conclusions.

- **Screening:** search 800 companies across the dated S&P 500 and CSI 300 rosters. Search supports English names, Chinese names and stock codes, including leading zeroes. Historical cases are not screening options. Results are concise; evidence, sources and scoring details expand on demand.
- **Information:** `aiwashinginfo.html` explains the essentials and score interpretation.
- **Case library:** `aiwashingcases.html` preserves all 100 historical records as training material. Every case includes a tailored analysis, three suggested investigative records, a review exercise and a discussion guide, alongside its original evidence, charts and limitations. JSON and CSV downloads include the additions.
- **Advanced review:** `aiwashingreview.html` retains the optional manual evidence workflow.

The November 22, 2026 S&P 500 roster was reconciled against November 20 holdings. The screening tool combines saved company reviews with earlier discovery records and historical concerns. Each review records its scope, claims, evidence, reasoning, sources and limitations. Numerical scores require supported claim assessments; missing evidence stays unscored. A limited review is not an exhaustive company audit, and selecting a company does not run a live scan.

All 500 companies in the dated S&P 500 roster have a scoped screening record. This completes initial coverage, not the requested exhaustive investigation of every company's activities. Many records remain unscored because public statements alone do not establish either misleading claims or a clean result.

The CSI 300 expansion uses the official constituent spreadsheet dated November 25, 2026. All 300 constituents have collection records, issuer-matched annual-report metadata and Chinese-language news feeds; article contents and filing contents require separate review. As of November 27, all 300 also have individual scoped reviews, with no initial reviews pending. All 300 remain unscored and retain specific evidence requests: company statements, search excerpts and deployment announcements do not by themselves establish a measured representation gap or a clean result. Company-specific review coverage and evidence requests are tracked in [the CSI queue](csi300-review-progress.json). The search displays the index and dated membership, and exports retain Chinese names. See [the CSI collection and review method](csi300-research-methodology.md).

CSI reviews are maintained separately in `csi300-reviews-*.json`. Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-csi300-data.ps1` to validate them and rebuild the CSI browser data and queue. Open `csi300-directory-tests.html` for combined-directory checks. S&P research and historical training records are preserved separately.

CSI integration validation (November 27): all 300 review records pass structural/source-reference validation; all 112 scoring and directory checks pass. Simulated DOM checks cover all 300 CSI results, 300 JSON exports and 300 HTML exports, empty-query suggestion suppression and existing US-company selection. These are not rendered-browser tests or validation of the research judgments.

See [the saved progress and follow-up queue](company-review-progress.json) for coverage and unresolved work. The website's Research coverage panel distinguishes collection, saved screens and scored claims. The follow-up queue includes limited, unresolved and conditional assessments; even scored records retain their stated scope limits.

After adding reviews, run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-company-reviews.ps1`, then `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-sp500-data.ps1` to validate the evidence records and rebuild the website data.

Follow-up checkpoint (November 25, 2026): 192 of the original 399 queued records have an additional research pass saved and incorporated; 207 still await that pass. These are focused follow-ups, not completed company-wide investigations. Evidence that requires internal records or independent testing remains explicitly unresolved. The progress file separates `follow_up_addressed_count` and `follow_up_pending_count` from records with residual limitations. The website shows each completed pass's checks, sources and remaining questions, including in exported reports.

Follow-up replacements are preserved in `followup-*-updates.json`, including `followup-continuation-updates.json`. Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/merge-company-followups.ps1` to merge these saved files into their original research files and validate them, then run the data builder above. The merger is idempotent and rejects duplicate or unknown company IDs. Resume from `follow_up_pending_companies` in the progress file; the assignment snapshots retain the original queue and must not be mistaken for completed reviews.

Checkpoint validation: all 500 review records pass structural and source-reference validation; 95 scoring/directory checks pass against the rebuilt data with 192 follow-ups. A second merge changes no records. Earlier simulated UI checks covered the first 42 follow-up records and both JSON/HTML exports, plus empty-search suggestion suppression; those browser-facing checks have not been repeated for the expanded dataset. These checks do not replace a rendered-browser inspection or independent validation of the research judgments.

Read [collection coverage and refresh instructions](sp500-research-methodology.md), [the scoring method](aiwashing-company-methodology.md), and [the manual-review method](aiwashing-detector-methodology.md).

Run engineering checks by opening `screening-directory-tests.html`, `aiwashing-company-tests.html`, and `aiwashing-detector-tests.html`. These checks do not establish real-world detection accuracy.

Historical training notes are maintained in `historical-case-training.json`. Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-case-training.ps1` to synchronize them into the static case library and the JSON/CSV downloads. The builder preserves original factual fields and source-review dates. The added investigation prompts are editorial training material, not newly obtained evidence or refreshed legal findings.
