# Phase 1 development log

2026-12-22 · local work on phase-1-detector

- Started from a clean main at 8c2c0898ba31f183bf38a0a2b697304529448abc. Annotated local tag detector-baseline-rules-1.1 preserves the full repository and data. No remote changes.
- Audited the three decision paths, confirmed 51 incidents and six exposed pilot packets, traced old outputs and checked the scoring anchors against code. See DETECTOR_TECHNICAL_AUDIT.md. Next are the separate engine, development fixtures, mathematical analysis, integration and reproducibility checks. No human verification or independent experiment in this phase.
- Stages 3–4 · Added a separate scope-rules-2.0.0 implementation for the checker. Source spans, qualification, task and scope checks precede evidence classification. Mechanism-specific proposals and confidence remain separate from reviewer deductions. Initial probes led to stricter population, time and baseline checks. No directory or pilot outputs replaced. Next is reproducible development analysis.
