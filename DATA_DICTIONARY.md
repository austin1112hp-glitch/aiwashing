# AI Claim Review data dictionary

## Reading a release

Open [cases.json](releases/2.1/cases.json) for the complete edition. In a browser without a server, library.js assigns the same payload to CaseRelease. The CSV pair is UTF-8 with headers. Join [cases.csv](releases/2.1/cases.csv) to [sources.csv](releases/2.1/sources.csv) through the array in sources. Nested lists and objects use JSON inside quoted CSV fields. Dates have a date_ prefix in flat files. Import dates as text. Null in JSON and a blank scalar in CSV mean unknown or unestablished, never zero or proof that an event did not happen.

The frozen [audit](releases/2.1/audit.json) covers the original 100 IDs. The compact audit inside the release omits the old link inventory. Consult the separate original training files only to reproduce the older work.

## Release fields

| Field | Meaning |
|---|---|
| meta.version, release | Edition and local release date, independent of deployment |
| periodStart, cutoff | Inclusive research window in Toronto calendar dates |
| method, directory, rubric, detector, validation | Selection protocol, original directory commit prefix, point rubric, rules suffix and pilot identifier |
| included, excluded, changes, limitations | Edition-level interpretation and outstanding verification |
| counts | records, distinct incidents, sources, current, historical, unresolved, participants and businesses |
| cases, sources, audit | Profiles, assertion-level bibliography and legacy decisions |

## Incident and assessment

| Field | Definition |
|---|---|
| id, incident | Persistent AW link and underlying incident key. One row per incident in this release, including multi-party cases. Never recycle an ID. |
| companies, entities | Ordered display names and corresponding label/kind entries. Kinds are business, university and unknown operator. Brands and trading names are counted once for an operation. The count describes named business participants, not a legal-entity or beneficial ownership census. |
| product, industry, jurisdiction, authority | Product or practice, editorial sector, review or conduct location, and body or bodies. This sector system differs from the directory. Country charts combine California with the US. |
| collection | current for a substantive event in the research window, historical for earlier completed records, unresolved for a material allegation lacking resolution on the specific representation. Pending takes priority regardless of year. |
| status | See legal scope below. An incident can have parallel proceedings. Outcome text qualifies the principal status. |
| mechanism | Nonexclusive tags. First item drives the preview and related policy link. |
| strength | Direct means the cited original record, detailed authority account or acknowledgment directly addresses the issue. Reported indicates reliance on reported or contested operating details. Direct evidence of an allegation need not prove its content. |
| confidence | High for a closely matched, specific record. Moderate when scope or available evidence limits an inference. Limited when important facts are disputed or unresolved. Concerns the specific interpretation, not the probability of guilt. |
| severity | Qualitative potential stakes. Limited scope for bounded attribution or presentation issues, Material for a potentially consequential purchase or decision, High stakes for significant safety, savings, rights or investment exposure. No measured damage or score is implied. |
| headline, claim, operation, discrepancy | Editorial overview, represented benefit, documented or alleged process and the inference at issue |
| evidence, response, outcome, limits | Basis, counterposition or missing response, operative disposition and uncertainty |
| impact, proposal, lesson | Actual or potential consequences, an original intervention and a transferable question. Costs and enforceability require local review. |
| sources, story | Source keys and optional four-part figure comprising three annotations and an explanation. Drawings are explanatory reconstructions. |
| role, pilot, legacy | Exposed to research or teaching, prior pilot packet if matched, and presence in version 1 |
| approval | editorial-review is an explicit release decision after AI-assisted review. Independent human adjudication has a separate field. Incoming provider records cannot set this state. |

### Legal scope

* **court** covers criminal judgments against individuals where the account links the conduct to an AI representation. **finding** covers substantive administrative findings. The formal filter includes only those two. Read the named party and appeal limitations.
* **consent** covers regulatory settlements, orders and assurances, including cases that contain agency findings without admission. **civil** denotes a private settlement. **commitments** means a closed undertaking without an infringement determination. Read response and outcome for admissions, denials and relief.
* **self** covers independent industry advertising review, including NAD and ASA. **correction** means the speaker corrected or acknowledged a specific issue. **pending** describes an allegation unresolved on available evidence, even if a different issue was decided.
* **documented** and **reversed** are reserved for an independently demonstrated discrepancy without a legal decision and a dismissed, overturned or exonerated matter respectively. A future reversal requires a new release, a prominent correction and exclusion from adverse counts.

### Mechanisms

| Key | Question |
|---|---|
| human | Which staff interventions are missing from the description? |
| automation | What supervision or manual work remains? |
| use | Did the represented AI function operate at all? |
| performance | Does the measured result support the stated capability? |
| validation | Does the comparison test the same task, version and population? |
| availability | Who could actually use the advertised feature and when? |
| provenance | Who built, supplied or authorized the technology? |
| returns | Are claimed earnings, savings or productivity benefits supported? |
| safety | Does evidence support a protective or clinical inference? |
| expertise | Is the impression of professional ability supported? |
| disclosure | Is a material restriction visible where the decision is made? |

## Dates

Use YYYY, YYYY-MM or YYYY-MM-DD. No imputation is displayed. Within the annual collections, a year alone documents an event only at that precision. Partial dates sort lexically with unknown first-documentation dates last. Never invent the first of a month. Do not assign a partially dated event to a window if the evidence cannot establish which side of a boundary it falls on.

| dates field | Milestone |
|---|---|
| claim | Earliest attributable representation or beginning of the documented marketing period in the reviewed evidence |
| available | Verified availability or observed use in the cited setting, potentially only one release or pilot |
| documented | Earliest public documentation of the issue located for this review. It may postdate first discovery by others. |
| investigation | Opening when established, distinct from publication |
| action | Relevant public filing, proceeding or decision, including advertising actions. For unknown action dates the year filter shows Unknown. |
| resolution | Settlement, adjudication or decision on the principal matter. A later appeal or related civil matter is described separately. |
| latest | Last verified material event, including corrective rollout or remedy implementation. A routine republication does not qualify. |
| review, human, added | Last substantive AI-assisted verification, independent human sign-off if documented, and inclusion in this reconstructed series. Builds cannot refresh them. |

## Bibliography and provenance

Each source has an id, original url, title, publisher, author where identified, publication or relevant document/posting date, accessed date, tier, section, support, limit, lang, origin and review. Origin lists connected AW IDs joined with +. It prevents treating several documents in a proceeding as independent replications. Identical IDs may support different incidents. Tier 1 includes decisions, complaints, official summaries, product documentation and other primary records. Tier 2 covers independent reporting or technical investigation. Tier 3 is supporting commentary or first-party explanation. A filing may be authoritative for an allegation alone. A translated summary retains the original source language. No translated passage is presented as an official translation.

Audit entries contain id, previousName, decision, reason and links. Link access text means the browser returned material for inspection, not necessarily an accessible original document, complete extraction or successful verification. Unavailable means inadequate retrievable content. Archived indicates additional context or evidence is needed. Excluded indicates the available record missed the inclusion test. Both remain in the frozen archive.

## Other files

* [Evidence fixture](tests/evidence-fixture.json) illustrates the evidence-1 local envelope. Rows identify a provider item, company key, publisher, title, URL, publication, retrieval, language, translation status, candidate claim, excerpt, mechanism, proposed tier, upstream origin, possible related case and synthetic flag. The importer adds canonical URL, potential duplicate and basis, and forces needs-review.
* [Assessment event schema](research/assessment-events.schema.json) defines future dated company, parent, claim and product relationships, evidence references, scope, confidence, rubric, score, previous event and change reason. Null scores are meaningful. No trends were reconstructed.
* [Comparison examples](research/comparisons.json) and the [annotation header](research/annotations.csv) belong to separate workflows described in the [validation plan](VALIDATION_PLAN.md).
