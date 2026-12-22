# How much the reviewed scores depend on the formula

**Exploratory arithmetic, 22 December 2026.** The inputs are the saved judgments. All published values are unchanged. This analysis varies the arithmetic while holding those judgments fixed. It provides no estimate of detection accuracy, prevalence or harm.

## What enters the calculation

[The directory](screening-directory.js) contains 1,464 entries across three markets. Replaying the existing logic and a separate reconstruction returned the stored baseline aggregate for every entry. Of these, 1,194 have no score, 241 have a scoped 100, and 29 have a deduction. The 29 contain 30 current or historical factor records. One firm has two records grouped together. The 29 concern scores are the informative denominator for weighting changes. The 270 figure answers a different question about the displayed set.

Deductions d = (G,S,R,O) have caps c = (50,20,15,15). For weights w summing to 100, the claim value is

    q(w) = 100 − round(Σᵢ wᵢ dᵢ / cᵢ)

Each fraction lies in [0,1]. Thus the deduction is bounded by 100 and nondecreasing in each input for nonnegative weights. With w = c the result reduces to exact integer subtraction. Positive half ties round up in deduction space. The exploratory script adds 10⁻¹⁰ before rounding to protect exact half points in floating arithmetic. It does not round four components separately. An observed 100 stays 100. An absent assessment stays null. A malformed or missing factor in an adverse row makes the scenario unassessed, even if other rows are present.

For example, the historical [10,15,5,0] row at SP0000320193 gives 70. Equal weights yield 25 × (0.20 + 0.75 + 1/3 + 0) = 32.0833 deducted, giving 68. A heavier stakes weight gives 62. These differences come entirely from normative priorities. Replacing a saved factor by the raw difference in advertised and measured percentages would mix different units.

Within an incident take the lowest q. Missing identifiers share one group. Across distinct concerns, use the lowest q₁ less one quarter of each additional deduction rounded **up per incident**, subject to an extra cap of 20 and a floor of zero. A 1-point additional concern costs 1 and a 5-point one costs 2. This discontinuity preserves small concerns but can penalize dividing one event into many. With no concern the algorithm returns 100 for at least one assessed claim and null otherwise. Supported claims cannot average away a problem.

## Reading the tables

Δ is the alternative minus the published value on paired entries. Mean absolute is Σ|Δ|/n. Median signed gives direction, median absolute gives typical magnitude. The maximum is max |Δ|. Spearman ρ is the Pearson correlation of descending ranks with ties given their mean rank. Within five includes exactly five. Band change counts each crossing once even if several boundaries are crossed. Band counts run from 0–39 through 40–59, 60–79, 80–99 and 100, with the cut points shifted only in the threshold rows. These are the findings chart bins. The legacy extent display also splits the lowest interval. Percentages are rounded for display.

Weights in G, S, R, O order are baseline 50/20/15/15, equal 25/25/25/25, gap 65/15/10/10, harm 40/35/10/15 and omission 40/15/15/30. These stress scenarios deliberately differ from the milder 60/10/15/15, 40/30/15/15 and 50/15/10/25 choices on the unchanged Findings page. Its single-factor display also rounds weights to integers. Harm here means a change in the weight of the existing stakes proxy. No losses are measured. The scenarios illustrate value choices and were not selected for performance against labels.

### Entries with a deduction

| Scenario | Paired | Mean absolute | Median signed | Median absolute | Maximum absolute | ρ | Within 5 % | Band change % | Counts by band |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| baseline | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| equal | 29 | 3.52 | 0 | 3 | 9 | 0.9769 | 75.9 | 24.1 | 2 / 10 / 13 / 4 / 0 |
| gap | 29 | 2.52 | 1 | 2 | 6 | 0.9960 | 96.6 | 6.9 | 2 / 7 / 16 / 4 / 0 |
| harm | 29 | 7.24 | -7 | 7 | 14 | 0.9720 | 31.0 | 55.2 | 6 / 13 / 8 / 2 / 0 |
| omission | 29 | 6.62 | 7 | 7 | 13 | 0.9864 | 27.6 | 24.1 | 0 / 8 / 13 / 8 / 0 |
| worst | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| cap10 | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| cap40 | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| sum | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| halfHistory | 29 | 3.72 | 0 | 0 | 27 | 0.8255 | 79.3 | 20.7 | 2 / 5 / 14 / 8 / 0 |
| noHistory | 23 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 5 / 13 / 3 / 0 |
| lower | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 10.3 | 2 / 6 / 15 / 6 / 0 |
| higher | 29 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 24.1 | 2 / 11 / 15 / 1 / 0 |

Increasing stakes moves 16 of 29 across bands even with ρ = 0.972. Emphasizing omissions raises the median score because saved omissions are small. Actual observed factor values are G {2,10,25,40}, S {0,5,10,15,20}, R {1,5,10}, O {0,5}. The upper omission and reach ranges are untested. This concentration explains some apparent stability.

### Single-factor changes

For a change δ of ±5 on factor i, all other weights are multiplied by (100 − cᵢ − δ)/(100 − cᵢ). The unrounded deduction changes by δ times the difference between the selected normalized factor and the weighted mean of the remaining normalized factors. That difference lies between −1 and 1. Hence a five-point perturbation can move a baseline integer by at most five, even after rounding. The 100% within-five column below follows from the design. The switching percentages remain informative.

| Scenario | Paired | Mean absolute | Median signed | Median absolute | Maximum absolute | ρ | Within 5 % | Band change % | Counts by band |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Gap-5 | 29 | 1.14 | -1 | 1 | 2 | 0.9988 | 100.0 | 13.8 | 2 / 10 / 14 / 3 / 0 |
| Gap+5 | 29 | 0.83 | 1 | 1 | 2 | 0.9984 | 100.0 | 3.4 | 2 / 7 / 17 / 3 / 0 |
| Stakes-5 | 29 | 2.79 | 3 | 3 | 5 | 0.9938 | 100.0 | 10.3 | 2 / 6 / 15 / 6 / 0 |
| Stakes+5 | 29 | 2.86 | -3 | 3 | 5 | 0.9961 | 100.0 | 20.7 | 2 / 11 / 14 / 2 / 0 |
| Reach-5 | 29 | 0.83 | 0 | 1 | 2 | 0.9975 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 0 |
| Reach+5 | 29 | 0.83 | 0 | 1 | 2 | 0.9971 | 100.0 | 20.7 | 2 / 10 / 12 / 5 / 0 |
| Omission-5 | 29 | 1.97 | -2 | 2 | 4 | 0.9975 | 100.0 | 13.8 | 2 / 10 / 14 / 3 / 0 |
| Omission+5 | 29 | 1.97 | 2 | 2 | 4 | 0.9975 | 100.0 | 6.9 | 2 / 6 / 16 / 5 / 0 |

### All scored entries

| Scenario | Paired | Mean absolute | Median signed | Median absolute | Maximum absolute | ρ | Within 5 % | Band change % | Counts by band |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| baseline | 270 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 6 / 18 / 3 / 241 |
| equal | 270 | 0.38 | 0 | 0 | 9 | 0.9999 | 97.4 | 2.6 | 2 / 10 / 13 / 4 / 241 |
| gap | 270 | 0.27 | 0 | 0 | 6 | 1.0000 | 99.6 | 0.7 | 2 / 7 / 16 / 4 / 241 |
| harm | 270 | 0.78 | 0 | 0 | 14 | 0.9999 | 92.6 | 5.9 | 6 / 13 / 8 / 2 / 241 |
| omission | 270 | 0.71 | 0 | 0 | 13 | 0.9999 | 92.2 | 2.6 | 0 / 8 / 13 / 8 / 241 |
| halfHistory | 270 | 0.40 | 0 | 0 | 27 | 0.9993 | 97.8 | 2.2 | 2 / 5 / 14 / 8 / 241 |
| noHistory | 264 | 0.00 | 0 | 0 | 0 | 1.0000 | 100.0 | 0.0 | 2 / 5 / 13 / 3 / 241 |

The 241 tied 100s mechanically suppress mean movement and increase rank stability. Missing companies are excluded from these denominators, never imputed. Every scenario checks the 1,194 nulls. The [recorded output](development/phase1-results.json) contains both populations for every scenario and changes by entry ID. An absent key in an entry’s changes means unchanged. Explicit null means an assessment was lost.

## History, thresholds and multiple concerns

Seven entries carry a historical concern. Scaling historical deductions by 0.5 before rounding moves six. SP0000051143 has an equal current row, so its minimum remains 45. Omitting history completely leaves six entries without a score. The zero movement in noHistory is conditional on **23 remaining pairs** among concerns. Reclassifying those six as clean would misstate the evidence. The half-weight exercise assumes a flat discount for history, without an estimated decay rate.

The lower and higher rows shift the three internal cut points by −5 or +5 and keep 100 separate. Scores and ranks stay fixed. Moving the thresholds alone reclassifies 3 or 7 of the 29. Avoid interpreting near-boundary classifications as distinct levels of proof.

Worst ignores additional incidents. Cap10, baseline and cap40 apply quarter deductions limited to 10, 20 and 40. Sum charges the entire additional deduction down to zero. All 29 real aggregates contain one grouped incident each. Consequently, identical results here provide **no evidence** that the chosen aggregation or cap is robust. The following synthetic firms have one incident scoring 50 and each additional independent incident scoring 60.

| Incidents | Worst | Cap 10 | Cap 20 | Cap 40 | Full sum |
|---:|---:|---:|---:|---:|---:|
| 1 | 50 | 50 | 50 | 50 | 50 |
| 2 | 50 | 40 | 40 | 40 | 10 |
| 3 | 50 | 40 | 30 | 30 | 0 |
| 4 | 50 | 40 | 30 | 20 | 0 |
| 6 | 50 | 40 | 30 | 10 | 0 |

The tests duplicate each incident, remove keys, and append 500 supported rows. Duplicate keys and supported rows leave the result unchanged. Removing all keys reduces each example to one 50-point concern. This prevents automatic double counting at a real cost if several products have separately evidenced events.

## Recommendation

Preserve rubric 2 for continuity. A small gap such as [2,0,1,0] gives 97. [2,20,1,0] gives 77 despite the same gap. [40,20,10,0] gives 30. This makes the significance of a promise consequential even when the factual gap is small. Stakes can reflect potential consequences, but the current scale does not separately measure realized harm, number reached, materiality to a particular buyer or probability of reliance. A gap and an omitted condition may describe one fact. Require a distinct reason for each deduction and consolidate shared incidents before use.

Size and industry are absent from the arithmetic. A firm with extensive disclosures still has more opportunities for an adverse observation or a separately keyed event. Sector disclosure practices, uneven availability of translations and enforcement visibility can change who enters the sample. A per-product view would reduce that confounding but could hide an enterprise-wide issue. Keep the underlying claim, date, coverage and historical linkage visible alongside each aggregate. Treat points as ordered rubric summaries. Reviewer agreement, fairness, the appropriate weights and the materiality of one point remain open questions.

## Reproduce

Open [the local checks](phase1-tests.html) or run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-detector.ps1` from a Windows checkout with Chrome. [The sensitivity script](development/math.js) uses [the existing utilities](sensitivity.js) for factor extraction, baseline replay and tie-aware ranks. The script compares its JSON to the recorded run by default. Use a separate working tree for intentional changes. No scenario updates a public score.
