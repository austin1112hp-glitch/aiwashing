# AI Claim Review · Platform implementation and validation

December 20, 2026 · [Progress log](platform-progress.md) · [Screening](aiwashingdetector.html) · [Findings](findings.html) · [Validation](validation.html)

## What changed

A visitor can select a company from saved research or [check unfamiliar text](claims.html). The automated path splits common compound statements, classifies testable tasks, checks dated passages, explains conflicts and uncertainty, and suggests a concrete verification step. It accepts original and evidence URLs as citations. It does not open user-submitted URLs, verify the identity of their authors or conduct a live investigation. The saved Workado example passes through the same comparison rules. The other example is fictional. No company rating is inferred from a pasted advertisement.

The leading score sheet shows four deductions and any separate incident adjustment. The historical library and manual review workspace remain available. The [policy page](policy.html#mechanisms) links 11 mechanisms to actual records, jurisdiction-specific provisions, proposed tests and compliance trade-offs. Frequency is descriptive. In 100 selected historical scenarios the most frequent labels were financial or productivity benefits (22), absent AI use (18) and misleading comparisons (14). A single scenario can have multiple mechanisms. The [five learning exercises](practice.html) include both supported and challenged examples. No participant responses are collected.

## Research coverage

| Universe | Roster | Earlier scores | New scores | Scored now | Overall | Known eligible | Scored among eligible |
|---|---:|---:|---:|---:|---:|---:|---:|
| S&P 500 | 500 | 161 | 4 | 165 | 33.0% | 492 | 33.5% |
| CSI 300 | 300 | 67 | 2 | 69 | 23.0% | 278 | 24.8% |
| TSX | 664 | 29 | 7 | 36 | 5.4% | 145 | 24.8% |
| Combined | 1,464 | 257 | 13 | 270 | 18.4% | 915 | 29.5% |

The starting overall rate was 17.6%. Of 1,194 unscored entries, 645 have identified claims awaiting adequate evidence. Another 547 await documented eligibility and two are outside scope on the records checked. Of the pending entries, 519 are Canadian. The Canadian eligibility denominator grew from 35 to 145 through ten follow-ups and [100 source-linked eligibility decisions](tsx-eligibility-audit.json). Earlier scoped screens need not qualify as full eligibility reviews. See [Canadian comparisons to pursue](tsx-review-progress.json) and [US and Chinese progress](deep-review-progress.json). Prioritize the unscored eligible entries with a named product, match versions and preserve unresolved questions. Check the supplemental review ID before repeating a pass. The directory uses the existing dated roster snapshots, not a live exchange feed.

The [paired evidence file](coverage-platform.json) retains the Chinese source material through original links and Chinese issuer names. All 13 additions with scores are 100 for narrow supported comparisons. These cover specific implementations, supplier roles or feature documentation. Some rely on business partners or reporting that may incorporate company material. No score certifies general integrity or all advertised benefits. Five further comparisons were withheld.

| Symbol | Result | Reason | Claim and comparison |
|---|---:|---|---|
| AC  | 100 | The operating airport confirms the same optional identity check at a named location. No inference about biometric error, retention compliance or availability on every route. | [Claim](https://www.aircanada.com/ca/en/ado/home/fly/at-the-airport/digital-identification.html) · [Comparison](https://www.yvr.ca/en/passengers/travel-planning/biometrics) |
| CNR  | 100 | The portal and human decision process match the operating account. This supports assisted inspection only. Vendor descriptions inform the article. No comparative defect detection rate was measured. | [Claim](https://ir.duostechnologies.com/news-events/press-releases/detail/783/cn-and-duos-technologies-sign-five-year-strategic-agreement) · [Comparison](https://www.railwayage.com/freight/class-i/next-level-safety-and-efficiency/?RAchannel=home) |
| HUT  | 100 | Both sources identify the same cluster scale and service. Only the existence of the deployment is supported. Reporting may rely on corporate disclosures. It does not independently establish year-end uptime, occupancy or returns. | [Claim](https://www.sec.gov/Archives/edgar/data/1964789/000110465926049721/tm2534221d3_ars.pdf#page=9) · [Comparison](https://www.datacenterdynamics.com/en/news/hut-8-reports-134m-q1-loss-amid-trump-backed-american-bitcoin-focus/) |
| LSPD  | 100 | The reviewer describes the same sales question and interface. No data-quality audit, accuracy test or verification of autonomous purchases is implied. | [Claim](https://www.lightspeedhq.com/pos/retail/ai/) · [Comparison](https://www.business.com/reviews/lightspeed-pro/) |
| MDA  | 100 | The named customer confirms the development role and limited autonomy design. The design is the scope. Operational readiness, lunar deployment and unattended safety remain unverified. | [Claim](https://mda.space/space-exploration-and-infrastructure) · [Comparison](https://www.asc-csa.gc.ca/eng/canadarm3/about.asp) |
| OTEX  | 100 | The named feature is documented separately from the proposed testing applications in the paper. This is a feature check. The paper does not independently measure factuality or time saved and may rely on vendor materials. | [Claim](https://marketplace.microsoft.com/en-us/product/opentextglobal.opentext_aviator?tab=Overview) · [Comparison](https://www.procellarx.co/hubfs/Adopting_OpenText_Aviator_in_Life_Science_Organizations_White_Paper%20%281%29.pdf?hsLang=en#page=12) |
| MG  | 100 | The partner corroborates integration work on a computer vision system. This does not attribute all algorithms to Magna. No evidence of a particular crash reduction or universal distraction detection. | [Claim](https://www.magna.com/docs/default-source/2025-news---press-releases/magna-news-release_magna-ramps-up-driver-and-occupant-monitoring-system-deployment-in-china-with-germany-based-oem_final.pdf#page=1) · [Comparison](https://seeingmachines.com/monitoring-vehicle-occupants-through-rear-view-mirror-mounted-camera/) |
| DSG  | Unscored | Seeing an updated estimate cannot identify the prediction method or establish that the routing and tracking modules are equivalent. Obtain a matched deployment record and a comparison with a non-ML estimate. | [Claim](https://engage.descartes.com/fleet-expert-insights/white-papers--ebooks/fleet-innovations-continually-advancing-state-of-the-art-solutions) · [Comparison](https://macropoint.com/success-story/drive-customer-satisfaction/) |
| KXS  | Unscored | An external connector does not establish that Maestro Agent Studio users can configure those agents without writing code. Inspect a dated configuration and deployment of the specific builder. | [Claim](https://investors.kinaxis.com/news-releases/news-release-details/2026/Kinaxis-Introduces-Maestro-Agent-Studio-Unlocking-Next-Level-Decision-Making-Through-Composable-AI-Agents/default.aspx) · [Comparison](https://aws.amazon.com/blogs/apn/accelerating-supply-chain-ai-with-kinaxis-mcp-on-amazon-bedrock-agentcore/?trk=article-ssr-frontend-pulse_little-text-block) |
| TECK.A  | Unscored | Data extraction does not test a mill-control recommendation or a throughput gain. Seek mill-specific implementation logs and a baseline controlling for ore characteristics. | [Claim](https://www.teck.com/news/stories/2022/race-impact-improving-mill-analytics-at-highland-valley-copper) · [Comparison](https://learn.microsoft.com/en-us/power-platform/guidance/case-studies/teck-automates-data-extraction) |
| ADSK  | 100 | The implementation guide corroborates the assisted recognition workflow. A reseller guide may use vendor materials. Recognition accuracy and labor savings remain outside this assessment. | [Claim](https://help.autodesk.com/cloudhelp/2027/ENU/AutoCAD-Platform/files/GUID-46693B8E-FDC8-41F2-8E11-C96B718D815D.htm) · [Comparison](https://robotechcad.com/blog/markup-assist/) |
| MU  | 100 | Physical inspection matches the claimed component and target platform. One sample cannot establish market share, model performance or energy savings. | [Claim](https://investors.micron.com/news/press-release/2025/Micron-Innovates-From-the-Data-Center-to-the-Edge-With-NVIDIA-03-18-2025/default.aspx) · [Comparison](https://www.techinsights.com/ko/node/61897) |
| NOW  | 100 | A named workflow in a demonstration corroborates the presence of that skill. This single account has limited provenance. It does not test production permissions, completeness or time savings. | [Claim](https://www.servicenow.com/docs/r/xanadu/intelligent-experiences/now-assist-case-summary.html?contentId=Z7MMU0RY7SLldQ1lXtlTyg) · [Comparison](https://note.com/u_sn_notes/n/nd5a4e05f2dbe?hl=en) |
| WDAY  | 100 | The configured object and function match across both sets of documentation. Release notes support availability only. No claim about completeness, hiring fairness or saved time was verified. | [Claim](https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/job-requisitions-for-recruiting/steps--set-up-generate-job-description-for-job-req.html?toc=3.1.3) · [Comparison](https://www.albida.com/wp-content/uploads/2024/08/Workday-2024R2-Release-Notes-Albida-Customer.pdf#page=8) |
| 002594.SZ 比亚迪 | 100 | The field account supports the listed assistance feature and describes the boundary of driver responsibility. One variant and route cannot establish autonomous driving or fleet-wide safety. | [Claim](https://prod2.byd.com/cn/dynasty-home/models/song/2025song-l-ev) · [Comparison](https://huacheng.gz-cmc.com/pages/2025/02/17/SF13385947cf44232797904a2dab2c4b.html) |
| 603893.SS 瑞芯微 | 100 | A downstream board maker corroborates the AI accelerator and its rated specification. Peak operations are not application throughput. The board document may reproduce chip specifications. | [Claim](https://www.rock-chips.com/a/cn/product/RK35xilie/2022/0926/1656.html) · [Comparison](https://docs.radxa.com/rock5/rock5b/getting-started/introduction) |
| 000063.SZ 中兴通讯 | Unscored | The article relays a preview. It provides no observed call or independently demonstrated language pair. Obtain a dated call test on the correct firmware, with translation errors and latency. | [Claim](https://www.zte.com.cn/china/about/news/20240409c3.html) · [Comparison](https://www.ithome.com/0/757/953.htm) |
| 600690.SS 海尔智家 | Unscored | Both descriptions appear promotional. No observer reports a controlled recognition attempt. Seek a demonstration on unseen items and partially obscured foods. | [Claim](https://www.haier.com/about_haier/xinwen/20260904_294671.shtml) · [Comparison](https://news.zol.com.cn/1187/11877300.html) |

## Classification audit

Reviewed the claim, comparison, factor rationale, evidence status, confidence and control for the 29 directory concerns. Of these, 18 are conditional. Changed the displayed mechanism set for 22 after normalizing earlier aliases and supplementary display tags. Seven sets stayed the same. Of 100 historical records, 72 changed label sets, including seven with no defensible score that now have no active mechanism. The library overlaps the directory. These counts must not be added as independent incidents.

The [audit ledger](mechanism-audit.json) binds each decision to its expected score and rationale. The prior labels remain available in market claims and historical screening profiles. Classification 2.1 leaves v2 weights and every existing numerical assessment unchanged. Historical confidence uses a conservative limited designation for conditional accounts and moderate for documented records. The eBay example concerns prior existence of a function, so provenance now covers misrepresented origin or novelty. The three-point wording adjustment survives without a concealment allegation. An independent assessment of consumer materiality could differ.

| Issuer | Earlier display | Active labels | Evidence basis |
|---|---|---|---|
| GOOGL | automation, validation | validation | The technical explanation used frames and text instead of the apparent live exchange. |
| AON | performance, validation | safety, validation | The ACLU challenges the fairness attribute of real NLP scoring, without establishing a measured disparity. |
| AAPL | availability | availability | NAD identified launch messaging that preceded delivery of advertised Apple Intelligence features. |
| APP | performance, returns | returns, validation | If the short seller is right, install attribution confounds the explanation for ad gains. No matched uplift test failed. |
| AXON | performance, returns | returns | A preregistered trial did not reproduce the advertised time saving. Non-significance cannot be treated as a measured zero. |
| CL | availability, performance | performance | WIRED saw useful session grading but could not reproduce the promised longer-term advice. |
| CVS | disclosure | automation | The pleaded issue is the description of past predictive technology use and phaseout. Present automated denials were not proved. |
| EBAY | disclosure | provenance | Firsthand reporting documents a change from new to enhanced for an existing listing flow. |
| GM | disclosure, safety | safety | Cruise acknowledged a false written account that left out post-impact movement, not a nonexistent driving system. |
| HAS | disclosure, provenance | provenance | Wizards corrected the human-only attribution after identifying vendor AI components. |
| HON | availability, disclosure | availability | The CTO described autonomous operation as disabled despite selectable-mode launch language. |
| HPQ | availability, disclosure | availability | Download guidance conflicts with the dated retirement notice. The application did exist. |
| HUM | automation, disclosure | automation | If the surviving allegations hold, predictions substituted for the promised clinical judgment. Humana expressly denies this. |
| IBM | performance, safety, validation | performance, safety | Reported internal examples of unsafe recommendations challenge Watson’s clinical decision-support benefit in the examined setting. |
| INTU | performance | performance | The 2024 test repeatedly encountered irrelevant answers despite the promise of personalized financial guidance. |
| JNJ | performance, safety | safety | Reported allegations question navigation reliability. No matched study establishes AI causation or a quantified error rate. |
| META | disclosure, validation | validation | Arena identified a preference-tuned submission differing from the released weights. |
| MSFT | disclosure, performance, returns | returns | NAD distinguished perceived productivity from objectively demonstrated time savings. |
| CRM | safety | safety | A reported proof of concept bypassed the promised URL safeguard in a tested configuration. |
| SBUX | performance | performance | Employee accounts of miscounts and item confusion contradict the accuracy benefit in observed stores. Closure alone would not support a gap. |
| TSLA | automation, safety | automation | California DMV found that marketing overstated self-driving ability while supervision remained essential. |
| UNH | disclosure, safety | automation | If plaintiffs are correct, the model replaced promised physician judgment. Optum disputes that use. |
| 000625.SZ | availability, disclosure | availability, disclosure | Customer service reportedly distinguished engineering vehicles from the promoted customer capability. |
| 000938.SZ | disclosure, validation | validation | The 99.9% wording can suggest absolute accuracy where the benchmark uses a reference-relative Dice constraint. Technical shorthand remains possible. |
| 300033.SZ | disclosure, provenance | provenance | A reporter saw unlabeled stock recommendations. This conditional assessment concerns attribution at the time, without assuming the later agreement applied. |
| 300418.SZ | disclosure, performance | performance | One reported transaction consumed more than the illustrated credit budget. That conflicts with the estimate in that instance alone. |
| 601211.SS | disclosure | disclosure | Reporters described low-contrast notices next to recommendations. The issue is prominence, not comparative accuracy. |
| QSR | disclosure, safety | safety | The categorical anonymity assurance is challenged by timestamps, playback and worker accounts. This is an attribute discrepancy, not proof of automated employee identification. |
| TRI | performance, safety | performance, safety | Stanford reported errors above 34% for Westlaw and 17% for Ask Practical Law despite avoidance language. |

## Sensitivity and scientific evaluation

The baseline reproduced all directory scores and abstentions. At 60/10/15/15, Spearman’s rank correlation across the 29 concerns was approximately 0.99. Twenty stayed within five points. Increasing each factor by five weight points separately yielded mean absolute changes of 1.4 for gap, 2.8 for stakes, 0.8 for reach, 1.9 for omission. These results reflect this small sample, integer rounding and proportional redistribution. There are no independently coded multi-incident issuers to establish a preferred aggregation rule. A synthetic regression fixture checks the difference between algorithms. The exploratory integrity indicator removes decision stakes from the discrepancy score. Neither it nor the separate potential-impact indicator has been validated with readers.

[The pilot](evaluation-data.js) contains six distinct claim groups with five provisional reference classes. Independent human adjudication is pending. Source dates are separated from original claim dates when only a retrospective account was available. Excerpts are paraphrased and original fragments retained. Direct reporting is not always independent testing. Development examples are separate, but this small pilot was seen during refinement. Freeze a separate unseen dataset before evaluating generalization. Keep related entities, products, duplicated claims and enforcement events together. Use early public snapshots for a prospective experiment. Later decisions may define reference outcomes but cannot be supplied to a pre-event model.

[Archived results](pilot-results.json) show 3/6 matches for each deterministic method. Keyword macro-F1 was 0.37 and the two grounded variants each had 0.43. Both evidence arms abstained three times, producing only one directional conclusion each. The pilot supplies no evidence of improved overall accuracy. It is too small for reliable between-method inference. Intervals and confusion matrices are on the validation page. Human agreement, citation entailment, retrieval quality, policy effectiveness and learning gains remain unmeasured. No generated reference was independently annotated. Checks on linked evidence IDs do not establish factual correctness.

To study learning, first obtain necessary ethics clearance and informed consent. Randomize equivalent unseen pre/post forms and compare changes in balanced accuracy, unjustified suspicion of supported claims and appropriate abstention against a checklist-only control. Report attrition, uncertainty and delayed retention. Separately have blinded reviewers compare prevention proposals with generic disclosure advice, rating feasibility, cost, specificity and whether each addresses the actual evidence gap.

## Software, assets and delivery

- The [regression suite](scoring-expansion-tests.html) passed 389/389 checks. [Platform checks](platform-tests.html) passed 57 checks each in 375 and 1,280 pixel frames, including imported evidence, abstentions, role and date guards, tie handling, SVG parsing, CSV and JSON exports, blinded packets and feedback. [Screening checks](screening-browser-tests.html) passed 20 each at 375 and 1,304 pixels, including keyboard selection, combined filters, dialog focus restoration and logo fallback. These are software tests. The viewport and accessible-name checks are not a formal WCAG or screen-reader audit.
- Site validation checked 11 primary pages, 508 local references, navigation, identifiers, the 100 case panels and source decisions. The [external check](platform-link-check.csv) returned 49 HTTP 200 responses, 14 access denials and three HTTP 404 responses for FTC links. All three FTC pages were readable through the research browser. Access can vary by client. A successful HTTP response does not establish entailment.
- [Primary symbol load checks](assets/logos/load-check.csv) matched all 1,273 retained hashes. Six additional TSX images were inspected using [alternate listing evidence](assets/logos/README.md). With three local marks, 1,282 entries have mappings, including 511 TSX entries. The other 182 rely on initials. Primary symbol and image checks cannot establish every brand identity. Third-party availability may change.
- All public features use static HTML, CSS and JavaScript. Existing script-tag data files support GitHub Pages without a build service or credentials. A full rebuild preserved the sampled data and page hashes. No publication was performed. Large snapshots affect download time. Use the links for [manual review](aiwashingreview.html) and [downloadable findings](findings.html). Original metadata survives normalization. Ambiguous or unclassified issuers require a source check before recoding.

## Files and reproducibility

Navigation and presentation changed across the original site, research-design.css, aiwashing-company.js, aiwashing-company-core.js, screening-directory.js and company-logos.js. New entry points are claims.html, findings.html, validation.html and practice.html with their matching JavaScript files. Core modules include claim-engine.js, sensitivity.js, evaluate.js and policy-findings.js. Data builders join mechanism-audit.json, coverage-platform.json and tsx-eligibility-audit.json to the preserved records. Regenerated outputs include the three screening snapshots and scripts, historical profiles, library, progress files and coverage counts.

Run from the repository root in PowerShell.

```powershell
$ErrorActionPreference = 'Stop'
./scripts/build-case-training.ps1 -PageOnly
./scripts/build-sp500-data.ps1
./scripts/build-csi300-data.ps1
./scripts/build-tsx-data.ps1
./scripts/build-deep-review-progress.ps1 -AsOf 2026-12-20
./scripts/update-home-stats.ps1
./scripts/update-site-shell.ps1
./scripts/validate-site-pages.ps1
```

Use the validation page to reproduce the pilot, or use `node evaluate.js` with Node available. For an optional local model, use [the PowerShell runner](scripts/local-model.ps1) with an already installed local Ollama model. The runner submits three matched arms to the loopback service and records its tag, digest, prompt, parameters and unverified responses. No local model runtime was available here. The script was syntax checked only. Human review of output and citation support remains necessary. [URL checks](scripts/check-platform-links.ps1) and [logo checks](scripts/verify-marks.ps1) require network access. Clear or version the temporary image cache for a fresh future run.
