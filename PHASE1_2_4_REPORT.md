# Phase 1.2.4 · Test operator ownership

22 December 2026 · `phase-1-detector` · `scope-rules-2.2.4`

In [origin()](detector/evidence.js), a possessive such as “its lab” now prompts an ownership check before the operator can count as independent. A preceding issuer result with no competing operator gives `issuerTest`. A missing or competing antecedent gives `unclearOperator`. Both exclude the observation from independent votes.

| Operator in the [paired checks](development/ownership-checks.js) | 72% against a 98% claim | 98% against a 98% claim |
|---|---|---|
| Issuer’s researchers, lab, internal team, own lab or in-house auditors | Insufficient | Insufficient |
| Ambiguous possessive | Insufficient | Insufficient |
| Independent laboratory | Contradicted, performance proposal | Supported |

On `fba329244c17a2a1e7d63f745e9ed588551da2fa` the first two rows incorrectly counted as independent, giving a contradiction and proposal at 72% and support at 98%. Only the independent laboratory at 72% remains eligible for a proposal. The examples are development data. Complex references still require human review.

The [recorded run](development/phase1_2_4-results.json) passed 997 historical and 14 new checks. The [form suite](phase1-browser-tests.html?width=360) passed 567 historical and 70 new checks per width at 360, 390, 768 and 1280 px. The browser checks include the visible policy link, explanation and export replay. Site and library validation passed.

The [manifest](development/phase1_2_4-manifest.json) pins the rule and test snapshot at `1e9f8677fe56cec292b32cbbf764df252a74ed20`. Run the following from a full checkout to reproduce the development checks and historical comparisons.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1 -VerifyHistory
```
