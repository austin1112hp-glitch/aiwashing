# CSI 300 evidence collection and review

The directory uses the official China Securities Index constituent spreadsheet dated **November 25, 2026**. It contains 300 unique mainland-listed securities. The source supplies Chinese and English names, six-digit stock codes and the exchange. Leading zeroes are preserved; `.SS` denotes Shanghai and `.SZ` Shenzhen. The existing S&P 500 snapshot is separate and unchanged.

Official source: [CSI 300 constituent spreadsheet](https://oss-ch.csindex.com.cn/static/html/csindex/public/uploads/file/autofile/cons/000300cons.xls). Its date and row count were checked before building `csi300-roster.json`. Membership is frozen to that date; it is not a live index feed. The November 2026 community CSV was downloaded for discovery but was not used instead of the official roster.

## Collection and evidence

`scripts/refresh-csi300.ps1` matches each stock code to CNINFO's public issuer directory, then queries annual-report announcement metadata for January 1, 2025 through the snapshot date. It keeps the issuer-specific report URL and the exact query parameters. Metadata retrieval does **not** mean the full report was read. The collector does not run an AI full-text search of the reports.

Chinese-language news queries combine the company name with 人工智能, 大模型, AI and 智能化. Up to five dated headlines per company are saved as discovery leads. The broader term 智能化 can refer to ordinary automation; it is not independently sufficient evidence of AI use or misleading claims. Similar names, parent/subsidiary attribution and report dates require review. Google News links are discovery URLs, not independent verification of article contents.

Collection uses three workers, per-request delays, resumable checkpoints and a shared host pause on HTTP 429. Failed requests remain explicit. `scripts/retry-csi300-news.ps1` retries unavailable news feeds only, preserves successful records and stops on a new rate limit. Retry dates are separate from the frozen search window. A failed search never establishes that a company has no AI activity.

## Individual reviews

`csi300-reviews-*.json` holds the company-specific screening records. Each states its scope, search terms or a description of the searches performed, claims, evidence, limitations and source links. Search descriptions are not a complete reproducible query log. Sources distinguish search-returned text from opened documents. Review and access dates may be later than the membership snapshot. Chinese names are retained; English summaries are research paraphrases, not certified translations.

The [v2 scoring method](methodology.html#rubric) accepts integer scores from 0 through 100. It retains historical evidence and the largest deduction plus a capped contribution from additional independent incidents. Scores are not probabilities or legal findings. Missing validation stays `null`, not 100 and not a deduction. Generic AI risks, pilot announcements, infrastructure sales, model/token counts and company-reported savings do not by themselves establish misleading conduct. Group-level claims are not automatically assigned to a listed subsidiary.

These are bounded public-source reviews, not comprehensive audits. A source can establish what management claims without independently verifying the outcome. Regulatory allegations, issuer clarifications and established findings must remain distinct. A company with no relevant claim located remains uncertain unless a scoped exclusion and its justification are explicitly recorded.

The [review queue](csi300-review-progress.json) separately counts companies awaiting an initial review and reviewed companies with unresolved evidence requests. The website does not make new web requests when a user selects a company. Historical training cases remain in the case library, not in company search.

## Build and checks

Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-csi300-data.ps1` to validate membership, source references, score anchors, aggregates and exclusions, then regenerate the browser JSON/JavaScript and queue. It rejects duplicate or unknown company IDs and invalid score/source combinations. It does not validate the factual truth of a source.

Open `csi300-directory-tests.html` to check combined search, Chinese names, leading-zero stock codes, index labels, export metadata and missing-evidence behavior. Existing S&P 500 checks remain separate. Neither engineering tests nor 300 saved collection records establish real-world detection accuracy or completion of every investigative follow-up.
