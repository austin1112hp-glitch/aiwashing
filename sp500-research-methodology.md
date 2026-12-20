# S&P 500 research collection

Snapshot: November 22, 2026. Holdings comparison: November 20, 2026. The website displays saved sources, not a live web scan on selection.

## Coverage and results

- 503 constituent share listings, consolidated by SEC CIK into 500 companies.
- 500 company source-collection records.
- 500 successful SEC submissions responses.
- 497 annual filings identified from those submissions; three had no qualifying annual form in the returned recent-filings window.
- 489 successful SEC annual-filing keyword-search responses.
- 477 successful Google News RSS responses.
- 1,429 initially retained news leads; 801 displayed after filtering titles for explicit AI-related language.
- Eight manually reviewed primary company AI claims: NVIDIA, Salesforce, Adobe, ServiceNow, Accenture, Walmart, Oracle and JPMorgan Chase.
- Related regulatory/legal records for GM/Cruise, Amazon and Workday are clearly separated from established AI-washing findings.
- Six index companies link to prior historical assessments: Apple, Microsoft, Alphabet, IBM, Meta and Tesla. Additional company reviews are stored in `research-*-reviews.json` and incorporated by the builder. Current counts and the remaining company queue are in `company-review-progress.json`; the website calculates scored coverage from supported claims and linked history.
- 33 companies have at least one collection error: 11 SEC search HTTP 500 responses and 23 news HTTP 429 responses, with one company overlapping. These are recorded rather than treated as negative search findings.

## Individual company reviews and scores

As of November 24, 2026, all 500 roster companies have an initial scoped record. This is not completion of exhaustive company-wide research. The final screening batch explicitly records whether evidence was reviewed as search-returned text or on an opened source page. Limited and conditional records remain in the follow-up queue even when every company has an initial record. A generic AI policy or risk disclosure does not establish a deployed product or justify excluding the company as having no AI activity.

Reviews prioritize specific AI-oriented claims, identify sources and compare the claimed scope with available evidence. Sources may establish that a product or pilot exists without validating its benefits. Company and partner statements are distinguished from independent tests, reporting and official findings. Each record retains searches, access dates, uncertainty and review scope. Limited reviews are not exhaustive audits of every subsidiary, product or internal system.

The [v2 scoring method](methodology.html#rubric) accepts integer scores from 0 through 100. It retains historical evidence and the largest deduction plus a capped contribution from additional independent incidents. Stronger new claims do not erase older concerns. Conditional allegations remain conditional. Scores describe the extent of the reviewed representation gap, not a probability, prevalence estimate or legal determination. Missing substantiation available to this researcher alone does not justify a deduction. Unknown claims stay null and are not counted as clean.

An exclusion requires an explicit note that no relevant claim was found in the reviewed scope. It never asserts that the company uses no AI anywhere. Sparse searches and generic risk disclosures are insufficient to establish that assertion. Full scoring details are in `aiwashing-company-methodology.md`.

Run `scripts/validate-company-reviews.ps1` before rebuilding. It checks roster membership, duplicate reviews, source references, supported score anchors, aggregate consistency and exclusion notes. These are structural checks, not validation of the detector's real-world accuracy.

## Roster reconciliation

The [public constituent table](https://en.wikipedia.org/wiki/List_of_S%26P_500_companies) was retrieved and parsed into ticker, company, sector, industry, headquarters and CIK fields.

It was cross-checked against [iShares IVV holdings](https://www.ishares.com/us/products/239726/ishares-core-s-p-500-etf/latest-holdings.csv), dated November 20, 2026. EQUITY rows were selected; cash, futures and warrants were excluded. The residual HOLX holding was excluded because Hologic left the index, as documented in [S&P's April 6 announcement](https://press.spglobal.com/2026-04-06-Caseys-General-Stores-Set-to-Join-S-P-500-DigitalOcean-Holdings-to-Join-S-P-MidCap-400-Broadstone-Net-Lease-to-Join-S-P-SmallCap-600). Space-separated share classes were normalized to dots for comparison.

After reconciliation, all 503 symbols matched with no differences. Alphabet, Fox and News Corp share classes are consolidated by CIK. This is a public-source reconstruction, not a licensed official constituent feed.

Recent membership was also checked against [S&P's Okta announcement](https://press.spglobal.com/2026-10-30-Okta-Set-to-Join-S-P-500-Others-to-Join-S-P-MidCap-400-and-S-P-SmallCap-600), effective November 4. The roster includes Okta and Twilio and excludes Kenvue and Warner Bros. Discovery.

## Collection method

For each company, the collector:

1. Requests its public SEC submissions JSON using CIK and identifies a recent annual form (10-K, 20-F or 40-F), excluding filings dated after the snapshot.
2. Queries the SEC's public full-text search index for the exact phrase “artificial intelligence” in annual forms from January 1, 2025 through November 22, 2026. Stores counts and matched filing identifiers.
3. Retrieves a company-name Google News RSS query about AI, claims, automation, accuracy and misleading representations. Stores up to three discovery results dated no later than the snapshot.
4. Records failures and saves a resumable per-company checkpoint.

Direct SEC archive requests returned HTTP 403. The collection therefore **does not claim to have read the full annual filings**. Metadata and search-index matches remain labeled as such. A search hit may be a risk disclosure, and its absence may reflect vocabulary or indexing limitations.

The displayed news subset requires an explicit headline reference to AI, artificial intelligence, machine learning, generative/agentic technology, autonomy, automation or ChatGPT. Article bodies and entity matches are not independently verified. Filtering can omit relevant stories. Headlines are discovery leads, not proof of misleading conduct.

Company-source pages were opened separately and their claims paraphrased with scope and limitations. Those pages establish what a company says, not whether a claimed benefit is independently verified. Expected benefits are not presented as measured results.

## Access and refresh

The collector uses three workers and per-request delays. HTTP 429 triggers a shared host pause for at least 15 minutes or a longer numeric Retry-After period. It does not change identity or bypass an access block. Requests interrupted by access limits remain errors in the saved snapshot.

Files:

- `sp500-roster.json`: the dated roster.
- `sp500-research.json`: discovery responses and errors.
- `sp500-reviewed-sources.json`: manually reviewed primary claims and related evidence.
- `sp500-screening-data.json` and `.js`: the combined, browser-ready data.
- `research-cache/`: resumable per-company records and raw source snapshots; excluded from source control.
- `scripts/refresh-sp500.ps1`: network collector; uses the existing roster.
- `scripts/build-sp500-data.ps1`: builds browser data without network access.

Example, from this repository in PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/refresh-sp500.ps1 -AsOf 2026-11-22
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-sp500-data.ps1 -AsOf 2026-11-22
```

The execution-policy argument affects that process only. The collector needs permitted network access. It skips same-date cached records unless `-Refresh` is supplied. Do not present a later run as current index coverage without independently refreshing and reconciling the roster and holdings date first. The builder preserves that distinction.

## Scoring and interpretation

Metadata and headlines never automatically create an AI-washing score. Supported individual claim reviews and explicitly linked historical profiles supply scores under the published rubric. A company statement alone does not independently verify a benefit or establish misrepresentation. A parent company is not automatically assigned liability for a subsidiary's case. Related litigation, privacy issues and registration violations remain separate from proven AI-capability misrepresentation.

Existing case profiles remain unchanged. The six S&P links show the original claim, outcome, procedural status, qualifications and dates. Fresh discovery results do not automatically alter those historical scores.

The scan is not an exhaustive legal review, current product audit or validated classifier. A company marked “not assessed” has no clean bill of health and no default score of 100.

## Release verification

The updated engineering suites contain 91 checks: 26 directory/data checks plus 65 existing scoring and evidence-rule checks. They passed using the saved roster and a projection preserving actual claim scores, conditionality and source references; review prose was replaced with placeholders in the test projection only. Structural validation separately checks the complete saved review files. Earlier simulated UI checks covered 500 S&P selections and 100 historical selections, exports and printing. These checks do not validate the research conclusions or establish detection accuracy. The original 100 historical case records and scoring profiles were preserved. No rendered-browser or accessibility audit was performed.
# Follow-up research status

An `addressed` follow-up means an additional, documented public-source research pass was saved. It does not mean every question was resolved. Each pass retains the original question, checks performed, evidence sources, disposition and remaining questions. `external_evidence_needed` identifies missing substantiation; `monitoring_contested_record` retains adverse or disputed evidence requiring further review; `resolved_in_scope` is reserved for a question actually answered within its stated scope. None is a company-wide certification.

The progress file reports pending research passes separately from residual limitations. Missing benchmarks do not create a misconduct finding or a default score of 100. Historical vulnerabilities retain their version scope and remediation; vendor-republished figures are not treated as independent replications. Roster and collection snapshot dates remain unchanged when an individual review is updated.

