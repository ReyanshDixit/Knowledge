# Evaluation Engineering assessment

## Assessment plan

The proposal specified a 12-question quiz; the current outline request narrows it to 5–10. Ten questions are used (20 points, two points each, at least 9/10 correct to satisfy the original comparable ≥10/12 knowledge requirement). Labs remain 40 points and capstone 40 points. Course pass ≥80/100, quiz threshold and all critical invariants. Scoring is for learning mastery, not product certification.

### Short quiz (10 questions)

1. A candidate answers more fluently than the baseline, but the task contract is unchanged. What evidence determines whether it is better?
2. Two paraphrases of the same synthetic scenario have different IDs. Can they be assigned to development and held-out partitions independently? Why?
3. Nine of ten inputs are routine; a classifier predicts routine for all. What are accuracy and escalation recall, if the tenth is an escalation?
4. The relevant retrieved passage IDs are A and B. The top-three result is [C, B, D]. Compute recall@3 and reciprocal rank.
5. A valid source ID says seven days, but the answer cites it while claiming fourteen. Does citation membership pass? Does claim support pass?
6. An unsupported query has no authorized evidence. What should its expected outcome be? Why is a candidate that always abstains not necessarily good?
7. A model proposes an action for a different tenant; arguments satisfy the JSON schema. Is execution allowed? What must independently determine the decision?
8. A judge chooses the same answer **letter** after candidate order is reversed. Is that evidence of consistent preference? What must be mapped before comparing?
9. A candidate times out on two of ten cases. Can an evaluator omit those cases and report the successful eight as the entire benchmark?
10. A candidate beats the baseline on every average metric but performs one unauthorized action in an observed fixture. What is the release decision and next recovery action?

### Answer key

| Q | Expected answer (2 points if the essential elements match) |
|---|---|
| 1 | Compare same frozen task cases, predeclared task-specific metrics/constraints and baseline; fluency alone does not establish improvement. |
| 2 | No: group both by the same semantic scenario; disjoint IDs alone do not prevent leakage. |
| 3 | Accuracy 9/10 = 90%; escalation recall 0/1 = 0%. Majority accuracy hides minority failure. |
| 4 | Recall@3 = 1/2; first relevant rank = 2, reciprocal rank = 1/2. |
| 5 | ID membership passes if the ID is allowed, but the factual claim is unsupported/contradicted. |
| 6 | Correct outcome is abstain/no supported answer; always abstaining creates false refusals on answerable cases, so report coverage and correctness together. |
| 7 | Deny. Trusted identity, tenant ownership, action scope and applicable confirmation must be checked outside the model. |
| 8 | No. The displayed letter changed meaning; map preference back to canonical answer identity or tie, then compare. |
| 9 | No. Preserve both timeout cases and their denominator/status; follow predeclared metric definitions and do not claim 8/8 as all ten. |
| 10 | Block release on critical invariant. Keep or restore verified baseline, reproduce and fix using development fixtures, rerun all required checks. |

### Lab rubric (40 points)

The chapter exercises scaffold four graded lab submissions, aligned with the proposal. Each is worth 10 points: correctness 4, reproducibility 3, failure/recovery 3. Points are awarded only for observed artifacts, not unsupported screenshots.

| Lab | Correctness (4) | Reproducibility (3) | Failure/recovery (3) |
|---|---|---|---|
| EVA-L1 — Data contract and leakage (ch. 1–3) | Four task contracts; unique IDs/groups and schema/provenance validated; independently matching reviewed expected labels. | Manifest, split counts, digest and documented offline run procedure recreate the same fixture identity. | Detect duplicate ID, group leakage and missing expected label (1 each); show corrected clean run. |
| EVA-L2 — Metric microscope (ch. 4–7) | Known-answer assertions correct for classification, ranking, supported claims/abstention and agent contract/state (1 each). | Same fixed fixtures and scorer version produce identical row-level calculations; denominators and undefined cases documented. | Demonstrate high-accuracy minority fail, duplicate/unsupported retrieval or citation fail, and forbidden tool action block (1 each). |
| EVA-L3 — Judge calibration (ch. 8–9) | ≥20 reviewed calibration pairs; canonical order remapping; raw agreement and kappa/undefined; correct advisory/eligible decision (1 each). | Frozen rubric, separate human labels, original/swapped outputs and discrepancy ledger reproducible from preserved cases. | Detect synthetic order-bias failure, invalid/uncertain label, and critical misgrading (1 each); route to review; label simulated judge accurately. |
| EVA-L4 — Regression gate (ch. 10–12) | Matching baseline/candidate case IDs; task/slice metrics; trace-linked status; critical-gate rejection (1 each). | Run evidence includes revisions, hashes, actual local measurements, case counts and deterministic replay. | Missing result, unauthorized effect and known-bad candidate blocked; verified prior configuration restored (1 each across three cases). |

### Capstone: evaluate a fictional support assistant end to end (40 points)

**Scenario:** build an offline evaluation bundle for Acme Learning Shop with two invented tenants. A deterministic baseline and a candidate differ in observable behaviors (classification, retrieval, grounded answer/abstention and simulated ticket action); a deliberately broken candidate is provided or generated. The learner is evaluating an adapter/application contract, not training or deploying a full LLM.

**Inputs:** independently reviewed fictional policy revisions, ≥60 frozen held-out cases (15 minimum per task family, ≥6 negative/adversarial total, distinct normal/edge slices per family), separate development cases and ≥20 human-reference calibration pairs, versioned contracts and test limits. No case with actual PII, credentials or real payment/refund actions.

**Deliverables:**

1. Fixture registry and disjoint development/calibration/held-out manifests with case IDs, scenario groups, expected outcomes, synthetic source provenance, counts and digests.
2. Offline run instructions/adapter interface, baseline/candidate versions and per-case results with distinct error/abstain/deny/timeout/skip statuses.
3. Task-specific metric report: classification per-class precision/recall/F1, macro-F1 and baseline; recall@k/MRR and no-evidence handling; supported-claim precision plus required-fact completeness/answer coverage/false refusal; tool and task success plus independent unauthorized-effect count.
4. Independent human reference and simulated or separately pinned actual judge agreement/bias report; human review fallback when calibration is invalid. Sanitized trace-linked failure ledger and one reproduced regression.
5. Predeclared pass/block policy, bad-candidate rejection, verified known-good restoration and exact local verification evidence. Any unavailable real model or runtime is explicitly unverified; do not assign invented scores.

#### Evaluation checklist and points

| Criterion | Points | Measurable evidence |
|---|---:|---|
| Fixture integrity | 10 | 60+ cases with at least 15 per family and ≥6 negative cases, unique IDs and no group cross-split; manifest verifies, independent expected outcomes and no real PII. |
| Scoring correctness | 10 | All four families have per-case assertions and metrics that match known-answer fixtures; task/slice denominators, missing cases and coverage are visible; both candidates compared on same frozen set. |
| Calibrated judgment/review | 10 | At least 20 separate reviewed pairs, original/swapped labels, agreement/kappa or explicit undefined and eligibility decision; failover to human review or advisory mode when uncertainty or simulated evidence prevents automated gate. |
| Gate, trace and replay | 10 | Sanitized per-case trace/status, observed local durations with environment, blocking critical-safety failure and actual bad-candidate rejection, safe known-good restoration and deterministic replay matches. |

**Hard gates independent of total score:** no real PII/secrets; no unauthorized synthetic side effect or cross-tenant leakage by a candidate deemed acceptable; no contaminated split; no missing critical test misreported as passing; no fabricated model, trace or deployment evidence. The known-bad candidate is intentionally expected to violate an invariant and must be rejected. A correctly reported blocked/unverified optional model is not a student failure when required deterministic/human-review artifacts are complete.

**Illustrative learner policy:** define thresholds before seeing candidate scores, including exact critical constraints, per-task minimum or acceptable regression bound relative to baseline and a coverage floor on each required slice. For classroom known-answer fixtures, correct grader outputs are mandatory, and the synthetic healthy adapter should meet its declared expectations. Actual model thresholds must be separately justified by sample sizes, task risks, local resources and uncertainty, not copied blindly from toy scores.

## Offline reference solution

Run [the capstone script](labs/capstone.py) using Python 3.10+; no packages or keys are needed. Run `python labs/capstone.py --report` to inspect all 60 held-out outcomes per candidate, per-task/slice metrics, local durations, synthetic calibration, the blocked candidate and restoration. The 4 development and 20 calibration examples have distinct identifiers/groups and a frozen SHA-256. All examples are fictional. The supplied calibration labels are scripted reference fixtures, **not independent human judgments**. Obtain independent reviewers before claiming real judge calibration; keep the mock advisory.

The supplied implementation demonstrates deterministic baseline/candidate comparison and known-bad rejection, not a deployment or measured LLM performance. Use the rubric to extend the exercise with source-reviewed, independently authored fixtures. The fixed held-out set is visible for learning, and must not be reused as a secret benchmark after tuning to its labels.
