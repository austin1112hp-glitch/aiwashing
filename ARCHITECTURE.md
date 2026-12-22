# Static publication and private research

The deployed unit is a set of ordinary files. The browser does not read staging records, require an API key or contact a server to assemble the case collection. The same edition can run from a local directory. External references and any third-party logo fallbacks require connectivity. Only a maintainer running local scripts can generate a new snapshot.

The [scope-rules-2.1.0 manifest](development/phase1_1-manifest.json) pins four browser scripts. Claims supply aspects, measurement semantics and offsets. Evidence retains separate passages with attribution and attached context, eligibility gates, scope checks and quantitative traces. The engine resolves eligible stances before selecting confidence, mechanisms or proposals. The form invalidates stale comparisons. The downloaded packet can be replayed under the same engine. Research fixtures and historical snapshots are outside the public runtime.

| Responsibility | Current boundary | Replaceable extension |
|---|---|---|
| Discovery | Direct research or Read-LocalEvidence in [the importer](scripts/import-evidence.ps1) | Private worker or scheduled adapter returning evidence-1 |
| Normalization | ConvertTo-Candidates, provenance, date and duplicate hints | Licensed text extraction, language checks, entity matching and content hashes |
| Analysis | [Checker](detector/engine.js) compares supplied passages. Reviewers write the separate company profiles. The legacy pilot retains claim-engine.js. | Draft claim extraction with reproducible model and prompt versions |
| Scoring | aiwashing-detector-core.js, aiwashing-company-core.js, screening-directory.js and scripts/score-rules.ps1 | Run a frozen engine against approved inputs and save a separate event |
| Storage | Ignored evidence queue, research/library.json, research/audit.json, directory datasets, sealed releases | Relational tables with stable keys and immutable revisions |
| Review | Explicit editorial states and manual promotion into the curated file | Authenticated roles, recorded signatures, appeals and dual approval |
| Release | [Rules](scripts/library-rules.ps1), [exporter](scripts/publish-library.ps1), shell and homepage generators | Private build that emits the same files to a reviewed Pages branch |
| Presentation | case-library.js, policy-findings.js, company and teaching views | Same snapshot contract, optionally served by a read-only API with static fallback |

### Trust boundary

The importer accepts a local file only. It normalizes a comparison URL without discarding the original, groups exact normalized passages and upstream IDs, and checks against active source URLs. Each immutable queue batch has a SHA-256 file name. Repeat input reuses the queue entry. Similar passages, shortened links, syndication across different batches and namesakes still need review. An unseen URL does not imply independent evidence. The original source text must be checked in context before promotion.

A provider cannot set approval, issue a public verdict, update scores or trigger a release here. The publisher reads only the curated files and the pilot overlap inventory. It rejects draft states, explicit test data, impossible dates, missing links, invalid outcomes and obvious leakage. The verification gate is structural. A maintainer with write access can mislabel data. Require review of the actual diff, separate signing authority for future production, and private storage for sensitive material. Never run untrusted code from a provider or use strings from articles as instructions. Standardize dates and escape rendered data. Review new spreadsheet exports for formula-like leading characters before distributing externally.

The static page loads one pinned library.js so local file access does not depend on fetch. Browser figures group incident IDs by collection. The comparison switch in findings.js intentionally preserves the v1 training analysis. Legacy aiwashing-cases.json, CSV, charts, training JSON, aiwashing-company-data.js and directory links are historical scoring dependencies. Do not regenerate them from the new case corpus. The original interactive HTML is accessible via library-v1.html. The old training renderer targets that file only. The archival ZIP is the fixed reference.

### Company identity and history

Directory entries already have multiple claims, evidence IDs, review dates, linked legacy concerns and optional follow-up text. Seven have explicit old case links. aiwashing-company.js attaches the audit disposition without modifying a score. A revised case is not automatically a current company assessment. No meaningful claim, inadequate evidence or an unresolved lead can leave a company unassessed.

For a database, use company and effective-dated parent relationships, aliases keyed by exchange and jurisdiction, products, claims, sources, claim-source joins with assertion roles, incident membership and append-only assessment events. The [event contract](research/assessment-events.schema.json) requires a reason and prior-event pointer, score or null, confidence, source IDs, review date, rubric version and state. Treat corrections and reversals as new events. Verify foreign keys, no cycles, matching product/claim ownership and increasing effective dates in the private store. Publication selects approved revisions through a declared cutoff. Never backfill a score trend from a single observation.

### Provider contract

Implement a new reader beside Read-LocalEvidence, or preferably write the same JSON envelope from an isolated worker. Use stable EV- prefixed IDs, publisher URLs without credentials, UTC retrieval logs mapped to the review calendar, original language, permitted excerpt, candidate mechanism and upstream origin. Preserve original unit, population, audience and all editorial translations separately. Feed the local adapter first. A verified same-source correction should be reviewed even when the URL is unchanged.

For authenticated adapters, obtain credentials from an environment or secret manager outside the Pages root. The example file is inert and shows a zero budget. No network job or scheduler reads it. Apply per-host token buckets and provider-specific monthly caps before sending a request. Check source permissions, identifying headers and caching terms. Log counts, status, wait time, request ID, permitted content hash, parser version and spend without raw tokens or personal data. Honor retry-after, retry only transient errors with bounded backoff and jitter, quarantine parser changes and stop on unauthorized access. Resume from a last-success watermark after a complete batch. An empty response or outage must leave the last approved release and assessment unchanged.

See [the maintenance guide](RESEARCH_UPDATE_GUIDE.md), [evidence dictionary](DATA_DICTIONARY.md), [validation protocol](VALIDATION_PLAN.md) and [provider assessment](AUTOMATION_ROADMAP.md).
