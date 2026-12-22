# Updating the case library

## Start with the last released record

Open [the changelog](DATASET_CHANGELOG.md), [progress log](RESEARCH_PROGRESS.md) and meta in research/library.json. Check Git status and the edition pinned in aiwashingcases.html. Run the preflight below in Windows PowerShell 5.1 from the repository root. The scripts need no network connection. Keep unpublished notes, personal data, keys, copies of restricted text and blind test packets outside the repository.

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/import-evidence.ps1 -Path tests/evidence-fixture.json -Preview
~~~

Start a dated log entry with previous cutoff, intended interval, jurisdiction, translations, scope and gaps. Preserve any known release unchanged. Work on a separate diff. For the next annual collection adjust periodStart, retaining older incidents with their actual dates. End on the actual date of substantive work in Toronto, never a future date. Keep the original 2025–26 collection bounded by 2026-12-31. Preserve the exact original data, detector and pilot versions used for earlier findings.

## Find and assess evidence

1. First check every unresolved incident, including each named respondent, founder, docket, alias and related criminal or civil matter. Look for final orders, appeals, corrections, refunds, released features, technical replications and reversals. Review the seven directory links before changing their relevance. A procedural change can be material without deciding the facts.
2. Search original terms and local-language equivalents by mechanism and industry, not just the phrase AI washing. Pair representations with evidence about operation at the same time, on the same task, population, market and product version. Include qualifying studies and favorable or competing evidence. Consult Canadian and non-US authorities deliberately. Keep query, language, outcome and reasons for rejection in a permitted research log.
3. A local source batch can follow [the test envelope](tests/evidence-fixture.json). Never recycle its examples into the library. Use a distinct EV- key for each item, one stable origin for syndicated material, and a related AW ID when established. Stage a permitted local file by replacing the sample path below. The command without Preview writes only an ignored, content-addressed queue. It makes no network requests.

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/import-evidence.ps1 -Path tests/evidence-fixture.json
~~~

4. Inspect every candidate and duplicate flag. Open original documents, verify parties, named provision, exact language, limitations, quote context, publication and access dates. Use filings for allegations and signed orders for remedies. Distinguish product capability, a subjective sales pitch, commercial failure, human assistance and an actual mismatch. A failed fetch cannot prove anything adverse. Record unresolved access and retry via public authorized sources only.
5. Keep group, entity and source exposure separate from evaluation. Consult [the protocol](VALIDATION_PLAN.md). Do not put blind evidence in a public staging area. Never present automated labels as human adjudication.
6. In research/library.json, explicitly transcribe only publishable material. Use the dictionary. An editorial reviewer verifies each assertion, records qualifications and agrees to the narrow release interpretation before setting source review and case approval to editorial-review. Record whether review was automated or human. Keep dates.human null without an independent signed record. Never copy queue approvals or bulk-stamp review dates. Add a high-confidence source only for what it establishes.
7. Allocate new AW and incident IDs, retain old IDs on updates and preserve source numbers. Attach all respondents to the same incident when the campaign is one event. Update each source origin list. Refresh the audit for changed legacy decisions. For a reversal add context, remove the case from adverse tallies and create a new release. The current audit maps the original 100 records. Additional mergers need an explicit successor link and tests.
8. Set the principal status, collection, severity, confidence and evidence strength independently. Resolve ambiguous dates before allowing temporal inclusion. Record when earlier conduct is documented or settled in the new period. A reference in a later article alone is insufficient. Update dates.review only for records substantively checked. Carry forward earlier verification dates elsewhere.

## Build and test a new edition

Increment meta.version, note the changes and set the release date after review. The exporter refuses to replace a different release under an existing version. Inspect the working data before sealing it. Publish-library writes local files only. If a build is interrupted, keep the incomplete version out of navigation and inspect it separately before using a fresh version.

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/publish-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/update-site-shell.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/update-home-stats.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-library.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-site-pages.ps1
git diff --check
~~~

The shell pins the current data for the library, directory, policy and findings. The homepage script derives coverage from saved company data. Findings rebuild in the browser. Check all four page pins, downloads, selectors and count definitions, plus any dated case examples in teaching materials. The release gate does not audit facts. Update changelog, research audit, prior links, validation exposure and test expectations explicitly when design or classification changes.

Open library-tests.html and editorial-tests.html with width=320, 390, 820 and 1260 in the query string. Use a same-origin local preview or isolated browser test environment allowing sibling files. Run platform-tests.html, screening-browser-tests.html, scoring-expansion-tests.html, aiwashing-company-tests.html, aiwashing-detector-tests.html, research-visuals-tests.html, csi300-directory-tests.html, screening-directory-tests.html and tsx-directory-tests.html. Inspect real browser screenshots at mobile and desktop widths and keyboard navigation. Check the old links, award/settlement distinctions, translated passages and source availability manually. Compare checksums and watch for credential or confidential information in the entire staged diff.

## Approval, corrections and recovery

A provider outage should produce a queue error only. Fix the reader and repeat the import. Never infer that an earlier finding disappeared. For disputed interpretations, keep a reasoned record and seek a second reviewer. Publish accepted corrections as a new version with the old edition linked. If a newly discovered problem affects a score or an experiment, isolate it and preserve the prior results. Correcting case text alone cannot authorize a change to the scoring engine.

Submit the reviewed changes through the existing GitHub Pages workflow only when authorized. After deployment verify the public URLs with the site’s repository-relative prefix. If a rendering regression appears, restore the last approved page and snapshot pins together through a reviewed deployment, then issue a documented correction. No remote publication, subscription or schedule is part of these scripts.
