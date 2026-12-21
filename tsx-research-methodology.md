# TSX company directory and evidence review

## Scope and dated roster

The official [TMX TSX company-directory endpoint](https://www.tsx.com/json/company-directory/search/tsx/*) reports a November 27, 2026 update and 2,366 directory entries. It was retrieved November 28. The [official October issuer workbook](https://www.tsx.com/en/resource/571) supplies dated issuer IDs and sector classifications. Raw downloads stay in research-cache; the published roster preserves extracted factual identities, source URLs, retrieval dates and the directory SHA-256.

The directory includes **664 issuer entries**, representing **978 listed instruments** grouped as TMX supplies them. It excludes 1,702 ETPs, closed-end fund products, Canadian depositary receipts and explicitly named new fund products. Every excluded entry and its reason is listed in tsx-roster.json. Operating trusts and REITs are retained. TSX Venture is not included. This is not merely the S&P/TSX Composite.

Six new/unmatched issuers are retained with unclassified sectors, rather than silently dropped. Exact issuer names are matched first, then root tickers and documented class/unit suffixes. Classification metadata predates the directory snapshot and can require follow-up. Two Brookfield Infrastructure directory entities share an older workbook ID; their current root symbols disambiguate them instead of assuming they are the same legal issuer.

## What is complete and what is not

Roster integration and **all 664 initial public-source screens are complete as of December 8, 2026** for this stated snapshot and scope. The final 166 screens are saved in tsx-reviews-50.json through tsx-reviews-57.json. These are scoped initial assessments, not completed company-wide investigations: all 664 records retain evidence requests, and no new numerical scores were assigned in this final batch. Consult tsx-review-progress.json for the current counts.

The initial news collector was rate-limited after 12 issuer requests. Of these, 11 returned limited leads and one hit HTTP 429. The other 652 were marked blocked without bypassing the provider limit. The initial compound-query construction also failed to implement two separate intended queries; these records are labeled protocol version 1 and incomplete. The corrected collector creates separate queries and preserves the original discovery limitations. Those automated collection attempts remain incomplete; the separately saved manual public-source screens supply initial review coverage without relabelling failed collections as successful.

Direct-source reviews are maintained in tsx-reviews-*.json. They identify actual public claims, examine accessible source text, distinguish company evidence from independent validation, and specify evidence still needed. A search-excerpt-only review is labeled explicitly. Neither these focused reviews nor discovery attempts are exhaustive audits.

Missing sources, no search results and provider blocks never establish that a company does not use AI. No company is excluded on that basis. Unreviewed companies remain pending, not clean.

## Scores and historical evidence

The [v2 scoring method](methodology.html#rubric) accepts integer scores from 0 through 100. It retains historical evidence and the largest deduction plus a capped contribution from additional independent incidents. Insufficient evidence stays null. Public claims alone do not justify either a concern deduction or a score of 100. Scoring requires evidence matched to the claim and a reasoned extent assessment.

Thomson Reuters retains the existing AW046 historical assessment, including its conditional status and limitations. This is not a refreshed current-company verdict. All historical training cases remain in the case library; they are not added as separate company options.

## Rebuild and resume

1. Download the two official roster sources into research-cache and run read-tsx-workbook.ps1, then build-tsx-roster.ps1. Reconcile classifications before replacing the saved snapshot.
2. Do not bypass a provider rate limit. The collector honors research-cache/tsx/host-paused. Once provider availability is confirmed, clear that sentinel and run refresh-tsx.ps1 with -Refresh and a small -Limit first. Without -Refresh, existing records are preserved.
3. Review remaining_companies in tsx-review-progress.json using issuer product documentation, filings, independent tests and relevant regulatory records. Record accessible evidence and company responses; do not turn headlines into findings.
4. Save reviews in tsx-reviews-*.json, then run build-tsx-data.ps1 and update-home-stats.ps1. The builder rejects duplicate IDs, mismatched symbols, missing source references and unsupported scores.
5. Run the existing tests plus tsx-directory-tests.html and scripts/validate-site-pages.ps1.

PowerShell commands may require the per-process invocation: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-tsx-data.ps1. No backend or paid API is required for the site.

## December 20, 2026 follow-up

The [supplemental review file](coverage-2026-12-20.json) includes 33 TSX issuers. For each comparison, read the claim source, the matching evidence and its access notes together. Supplier documentation, shared announcements and indexed passages have limited scope. An AI maturity ranking can verify placement only. A deployment can establish availability without establishing savings or accuracy. Six comparisons remain unscored.

The TSX progress file counts 28 issuers with a direct score. The directory also includes a linked historical assessment for Thomson Reuters. Prior discovery failures and unresolved claims remain in the records.

## Platform follow-up

The [platform batch](coverage-platform.json) adds ten TSX comparisons. Seven are scored on bounded evidence. The [eligibility ledger](tsx-eligibility-audit.json) matches a further 100 unscored records by issuer, ticker and saved claim without asserting that the representation is proven. The latest [progress file](tsx-review-progress.json) lists 35 direct assessments plus one linked historical assessment, 109 eligible comparisons still needing evidence and 519 entries pending eligibility. Use `compare_next` for the next targeted pass.
