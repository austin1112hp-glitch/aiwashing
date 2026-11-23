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
- Six index companies link to prior historical assessments: Apple, Microsoft, Alphabet, IBM, Meta and Tesla. The remaining 494 have no automated numerical score.
- 33 companies have at least one collection error: 11 SEC search HTTP 500 responses and 23 news HTTP 429 responses, with one company overlapping. These are recorded rather than treated as negative search findings.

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

New metadata, headlines and company statements never create an AI-washing score. Only explicitly mapped, reviewed historical case profiles supply scores. A parent company is not automatically assigned liability for a subsidiary's case. Related litigation, privacy issues and registration violations remain separate from proven AI-capability misrepresentation.

Existing case profiles remain unchanged. The six S&P links show the original claim, outcome, procedural status, qualifications and dates. Fresh discovery results do not automatically alter those historical scores.

The scan is not an exhaustive legal review, current product audit or validated classifier. A company marked “not assessed” has no clean bill of health and no default score of 100.

## Release verification

All 84 engineering checks passed: 19 directory/data checks plus the 65 existing scoring and evidence-rule checks. Simulated UI checks rendered all 500 S&P companies and 100 historical selections, including collection switching, expandable coverage, collapsed evidence, JSON/HTML exports, printing and empty states. Native checks confirmed local asset links, valid source URL schemes, no news beyond the snapshot date and valid PowerShell syntax. The original 100 case records and scoring profiles were preserved. Rendered-browser and accessibility audits were unavailable in this workspace.
