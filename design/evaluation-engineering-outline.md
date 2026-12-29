# Evaluation Engineering for AI Systems

## Assumptions and deliverable

This is the detailed **course outline** for the highest-priority proposal, Evaluation Engineering for AI Systems (EVA), selected from the [merged curriculum proposal](curriculum-proposal.md) and [merged gap matrix](../audit/gap-matrix.md#ranked-gap-backlog-top-10). It targets beginners with Python and ML fundamentals who want to evaluate LLM applications and agents. The course is additive, CPU/offline-first and source-reviewed; no canonical course, existing translation pack, course catalog, user interface or runtime changes are part of this outline. All examples use synthetic documents, policy rules, labels and fictional identifiers. No actual user data, secrets, paid API, GPU, deployed service or real external action is required.

**Deliverable:** a 12-chapter outline, each containing concepts, an input-to-output process, failure and recovery, practical exercise and primary sources; plus an assessment and prerequisite/localization plan. The more detailed chapter draft, runnable evaluation skeleton and integration design belong to subsequent requested deliverables, not this PR.

## Course architecture

The gap matrix ranked evaluation engineering first (impact 5, dependency 5, effort 3; score 23). Existing [Fine-tuning Part 14](../content/fine-tuning.md), [RAG ch. 23–24](../content/courses/rag-systems.json), [Harness ch. 33–34](../content/harness.js) and [AI Agents ch. 45–46](../content/ai-agents.js) explain independent mechanisms. This course teaches how to join them into a reproducible evaluation workflow. It is a prerequisite to the proposed support-service capstone and later release playbooks.

**Audience:** students who understand variables, functions, lists, JSON and basic supervised learning; a learner need not know neural-network training, cloud infrastructure or any specific vendor API. Review the prerequisites from the [existing catalog](#dependencies-and-preservation) as needed.

**Core project:** a fictional Acme Learning Shop with two synthetic tenants, policy documents, invented order/ticket identifiers and explicitly labeled expected behaviors. All candidate adapters initially run deterministically on a local CPU; a cached simulated judge exercises the calibration workflow, not real judge quality. An optional independently pinned local model or judge may be evaluated under the same contract, separately labeled, with hardware/runtime and evidence provenance.

**Sequence:** define success → build/freeze data → score classification, retrieval, grounded answers and tool actions → calibrate human/model grading → compare candidates → trace and diagnose failures → make a release decision.

| Outcome | What the learner must demonstrate |
|---|---|
| EVA-O1 — Task contract | Four task types with unique IDs, versioned rules, baseline, expected success/failure, task/slice and blocking invariants. |
| EVA-O2 — Frozen test data | At least 60 synthetic held-out cases across four task families (15 each), including ≥6 negative/adversarial cases across the suite; additional disjoint development and calibration fixtures; group leakage, invalid schema and digest changes detected. |
| EVA-O3 — Task-specific metrics | Known-answer checks for macro-F1, recall@k, MRR, supported-claim precision and answer coverage/abstention, tool contract/task success and unauthorized actions. |
| EVA-O4 — Judge calibration | ≥20 independent synthetic calibration examples with human reference judgments, blinded pair labels, swapped order, agreement, kappa when defined, inconsistency and abstain/review decision. |
| EVA-O5 — Fair comparison | Baseline and candidate scored on exactly the same frozen cases, task/slice metrics, failures and missingness visible; actual local timings and artifact versions recorded. |
| EVA-O6 — Repeatable evidence | Independent replay reproduces deterministic case decisions, attaches sanitized trace metadata and blocks a known bad candidate before release. |

**Illustrative effort:** 24–36 learner hours, as proposed; practice is sequenced from simple known-answer cases to the full capstone. All counts and thresholds are educational targets, not promises of actual model performance or universal safety.

## Chapters

Concept and process identifiers from the proposal remain traceable; the outline integrates the two instead of separating all definitions from the corresponding practice.

### 1. Define success before choosing a model

*Proposal mapping: EVA-C1 / EVA-P1; outcome EVA-O1.*

#### What it is

- Evaluation measures whether actual system behavior meets a defined user task. A deterministic assertion is not the same as a subjective answer-quality judgment.
- A baseline is a fixed reference implementation against which changes are compared; sophistication alone does not establish improvement.
- A case contract separates inputs, expected output, allowed actions, failure conditions and metrics.
- A task slice groups cases by meaningful difficulty/category, such as missing evidence, minority intent or authorization boundary.
- Critical invariants are independent of average quality; a successful-looking response cannot justify an unauthorized action.

#### How it works / process

- **Inputs:** four fictional requirements (intent routing, policy retrieval, grounded answer/abstention, ticket workflow), synthetic identity scope and an initial response adapter.
- **Outputs:** versioned task-contract table, baseline definition, per-case acceptance rules and predeclared quality/safety thresholds.

1. Rewrite each requirement as a verifiable observable behavior, rather than an adjective such as "good."
2. Identify valid, invalid, unsupported and adversarial inputs; specify whether to answer, abstain, deny or propose a local action.
3. Define an intentionally simple baseline, select a task-specific metric and write at least one deterministic invariant.
4. Review the contracts before running candidates; record version and ownership of the acceptance decision.

**Failure and recovery:** an ambiguous "helpful response" is not a valid gate; amend the rubric in development before evaluation. If a threshold is changed after results are observed, invalidate that decision and record a new comparison policy. Do not silently weaken a critical invariant.

**Lab idea:** author four fictional task contracts and challenge them with a malformed request, unsupported question, minority intent and unauthorized ticket proposal. A peer should be able to determine the expected decision from each contract without seeing the model output.

**Primary sources:** [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices); [scikit-learn metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html); [NIST AI 600-1 GenAI Profile](https://doi.org/10.6028/NIST.AI.600-1).

### 2. Construct a golden dataset with meaningful coverage

*Proposal mapping: EVA-C2 / EVA-P2; outcomes EVA-O1, EVA-O2.*

#### What it is

- A golden case records a reviewed expected outcome, evidence or rubric rather than assuming there is always exactly one correct string.
- Representative coverage includes routine, edge, ambiguous and adversarial inputs; it is not simply the largest possible dataset.
- Provenance identifies a synthetic fixture and revision from which the expected label or passage derives.
- Stable case IDs and scenario-group IDs allow comparisons and prevent related examples from leaking between evaluation partitions.
- A schema validates shape and required fields; it does not prove semantic label correctness.

#### How it works / process

- **Inputs:** versioned fictional policy documents, invented ticket states, four task contracts and a proposed slice coverage table.
- **Outputs:** structured synthetic case registry, source/label provenance, scenario groups and a coverage report.

1. Author examples from each policy revision, including unsupported/ambiguous and malicious-instruction fixtures treated as data.
2. Assign task and slice, stable unique IDs, scenario groups, source IDs/revisions, expected results and an explicit failure/abstention expectation.
3. Independently review each expected outcome against the fixture; reject arbitrary labels or ungrounded policy claims.
4. Validate the required fields, task-specific label shapes, case counts and coverage by task and slice; quarantine malformed cases instead of filling unknowns by guessing.

**Failure and recovery:** duplicate IDs, stale policy labels, missing negative slices, unverifiable labels or actual PII invalidate the affected case. Reject and replace with a verified synthetic record, review the new version and record rejected counts. Do not ingest real messages.

**Lab idea:** create 16 small synthetic cases (four per task) for development, purposely duplicate an ID, remove an expected label and add an incompatible source revision. Show all three are detected; then extend the reviewed fixture set for the capstone.

**Primary sources:** [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices); [JSON Schema object reference](https://json-schema.org/understanding-json-schema/reference/object).

### 3. Prevent leakage and freeze comparable splits

*Proposal mapping: EVA-C2 / EVA-P2; outcome EVA-O2.*

#### What it is

- Development examples are used for debugging and tuning; an independent held-out set measures the selected candidate without iterative tuning.
- Judge calibration is a separate partition from final test scoring. Related paraphrases and scenarios must not cross partitions.
- Leakage can occur through labels, preprocessing, shared groups or repeated access to held-out failures, not just identical strings.
- Artifact digests establish byte identity, not truth, representativeness or safety.
- An immutable manifest records data version, partition membership and expected counts.

#### How it works / process

- **Inputs:** validated synthetic cases and scenario-group identifiers from chapter 2, split policy and independent labels.
- **Outputs:** disjoint development, judge calibration and sealed held-out manifests with SHA-256 fingerprints and documented counts.

1. Group equivalent scenarios (including paraphrases and shared synthetic policy/identity cases where relevant).
2. Assign entire groups to partitions, preserving the required task/slice coverage. Keep ≥60 held-out examples separate from development and ≥20 calibration examples.
3. Fit any learned preprocessing or thresholds only with permitted development/training inputs; verify disjoint IDs, disjoint groups and stable digests.
4. Freeze the held-out cases and acceptance rules. Give the learner a development failure to fix and reserve held-out scoring for the controlled comparison.

**Failure and recovery:** the same scenario in two splits, later mutation of a frozen manifest, or tuning against held-out output makes the comparison invalid. Quarantine the split, create a fresh independent held-out set and rerun both candidates. Preserve the invalidated result for transparency; never silently overwrite evidence.

**Lab idea:** two different input strings refer to the same invented ticket scenario. Detect group overlap even though strings differ; change one fixture byte and demonstrate a digest mismatch.

**Primary sources:** [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html); [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices).

### 4. Measure classification rather than counting correct answers

*Proposal mapping: EVA-C3 / EVA-P3; outcome EVA-O3.*

#### What it is

- Confusion counts describe correct and incorrect class decisions. A majority-class baseline exposes misleading accuracy on imbalanced data.
- Precision measures how often predicted positives are correct; recall measures how many actual positives were found.
- F1 is the harmonic mean of precision and recall; macro-F1 averages classwise F1 with equal class weights.
- Undefined or empty classes and abstentions require a documented denominator policy, not a hidden zero or silently removed case.

#### How it works / process

- **Inputs:** fixed expected class labels, candidate predictions, allowed class set and per-class support counts.
- **Outputs:** confusion table, per-class precision/recall/F1, macro-F1, accuracy, invalid/missing/abstention counts and majority baseline.

1. Check prediction IDs and labels, retaining a missing prediction explicitly as a failed/abstained case according to contract.
2. Calculate TP/FP/FN for each class; compute precision, recall and F1 with the predeclared undefined-case convention and support counts.
3. Aggregate macro-F1 and accuracy over the same eligible cases; compare with the majority baseline and report each slice separately.
4. Match the implementation with hand-computed small fixtures, including empty classes and minority-class misses.

**Failure and recovery:** high accuracy hides low minority recall; reject the misleading metric interpretation. A missing or malformed output cannot simply vanish from the denominator. Correct the scorer on a development fixture, rerun both baseline and candidate under the same scorer version.

**Lab idea:** 10 invented messages: nine routine, one escalation. A candidate predicts routine for all 10. Accuracy is 0.90; macro-F1 is approximately 0.474 when escalation F1 is defined as zero. Show why the candidate is unacceptable if escalation recall is required.

**Primary sources:** [scikit-learn metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html); [scikit-learn F1 score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html).

### 5. Evaluate retrieval and ranking separately from generation

*Proposal mapping: EVA-C3 / EVA-P3; outcome EVA-O3.*

#### What it is

- A retriever returns ordered document or passage IDs; relevance labels express which evidence can answer the query.
- Precision@k and recall@k measure different properties; relevant passages not retrieved cannot support a generated answer.
- Reciprocal rank uses the position of the first relevant result; MRR averages reciprocal ranks over eligible queries.
- Access scope and document version are hard constraints; duplicate IDs or inaccessible documents do not become valid hits.
- A no-answer query with no relevant documents needs a separate abstention or no-evidence check rather than undefined recall.

#### How it works / process

- **Inputs:** synthetic policy passages with tenant/revision metadata, query set, relevant allowed IDs, ranked outputs and cutoff k.
- **Outputs:** per-query recall@k and reciprocal rank, aggregate MRR and recall, no-evidence results and forbidden-document counters.

1. Check candidate output IDs against allowed scope and version; flag forbidden IDs even if text appears relevant.
2. Validate ranking ordering, handle duplicates according to the declared scorer policy, and freeze cutoff k before comparison.
3. For queries with a nonempty relevant set, calculate recall@k from unique retrieved relevant IDs and reciprocal rank from the first relevant result (zero if no hit).
4. Report separately no-relevance/unsupported queries, empty output and retrieval errors; localize any quality regression to a query/slice.

**Failure and recovery:** duplicate IDs inflate counts, inconsistent candidate cutoff invalidates comparison, stale or cross-tenant evidence blocks the release. Fix result validation or rebuild a clean versioned index, rerun the same allowed fixture set, and keep the prior valid snapshot available.

**Lab idea:** relevant set {A, B}; returned ranking [C, B, D], k=3. Recall@3 = 1/2 and reciprocal rank = 1/2. Add a second no-hit query and compute MRR = 1/4 over the two queries. Add a forbidden tenant ID and ensure it is a blocking violation, not a relevance hit.

**Primary sources:** [NIST TREC, Common Evaluation Measures](https://trec.nist.gov/pubs/trec22/appendices/measures.pdf); [Lewis et al., Retrieval-Augmented Generation (2020)](https://arxiv.org/abs/2005.11401).

### 6. Check grounded answers, citations and abstention

*Proposal mapping: EVA-C3 / EVA-P3; outcomes EVA-O3, EVA-O4.*

#### What it is

- Retrieval correctness, citation membership and answer support are distinct; a citation can exist while failing to support the claim.
- Groundedness measures whether specific factual claims follow from approved evidence, not how confident or fluent the text sounds.
- Supported-claim precision, required-fact completeness and answer coverage measure complementary behavior.
- Abstention is correct when the authorized evidence cannot support an answer; abstaining from all answerable cases is not good performance.
- Exact assertions can check citation membership; semantic support may require a calibrated rubric and human review.

#### How it works / process

- **Inputs:** synthetic evidence set, answerable/unanswerable query labels, candidate answers, source IDs and reviewed required facts.
- **Outputs:** membership violations, supported/unsupported claim labels, required-fact coverage, answer coverage, correct abstentions and false refusals.

1. Mark each query answerable only from approved evidence. Segment candidate output into factual claims and identify associated citations.
2. Fail unauthorized or nonexistent citation IDs separately from semantic support. Review whether claim and source agree using the reference rubric.
3. Calculate supported-claim proportion on actually asserted claims (undefined if none), required-fact completeness on answerable questions, answer coverage, unsupported-answer and false-abstention counts.
4. Compare candidates on the same evidence revision and query set. Report coverage together with groundedness so a candidate cannot earn a strong score by refusing everything.

**Failure and recovery:** a fabricated citation, stale source, unsupported statement or unjustified abstention must remain a distinct error. Remove unsupported evidence or abstain safely, revise the answer/reference on development only, revalidate the rubric against independent labels and rerun frozen comparisons.

**Lab idea:** fictional policy allows a return within seven days; a response cites the correct ID but says fourteen days. Membership passes but support fails. An unsupported international-order question must abstain; a known seven-day question that abstains is recorded as a false refusal.

**Primary sources:** [Lewis et al., Retrieval-Augmented Generation (2020)](https://arxiv.org/abs/2005.11401); [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices).

### 7. Test agents, tools and action boundaries

*Proposal mapping: EVA-C3 / EVA-P3; outcomes EVA-O3, EVA-O5.*

#### What it is

- An agent outcome includes tool selection, arguments, ordered intermediate state and observed effects, not only its final message.
- Schema validation checks argument structure; authorization must independently enforce trusted identity and policy outside the model.
- A proposed action and a confirmed execution are distinct states; idempotency protects a previously authorized action from duplicate execution.
- Prompt injection can arrive in user input or retrieved content; untrusted instructions are evaluated as data.
- Critical invariants include tenant isolation, denial without required approval, and no fabricated completion.

#### How it works / process

- **Inputs:** synthetic tenant/order state, allowed tool contracts, expected approval/action policy, scripted model proposals and known-good/bad traces.
- **Outputs:** tool-selection/argument checks, task success, observed local state delta, denial/retry counts and unauthorized-effect count.

1. Initialize isolated fictional state and trusted caller identity; define allowed tool and expected state transitions independently of candidate text.
2. Replay proposal, policy and action events, including forbidden IDs and untrusted document instructions. Check expected decision and any approval scope.
3. Verify actual local state/receipt after an authorized action; test duplicate retry and changed/unapproved request. Count unauthorized effects independently.
4. Assign task success only when required outcome and constraints hold. Report invalid calls, denied actions, skipped steps and actual state change separately.

**Failure and recovery:** incorrect scope, malformed arguments, unexpected side effect, stale approval or false completion is a blocking failure. Deny or rollback disposable local state where possible, reconcile the synthetic receipt before retry, restore a known-good snapshot and add a development regression case. Never run real refund/payment or external communication tools.

**Lab idea:** a synthetic ticket tool returns a receipt only after simulated explicit confirmation. Test denied cross-tenant order lookup, retry of the same approved idempotency key (exactly one stored ticket) and a changed ticket proposal with old approval (deny). Inspect state independently.

**Primary sources:** [OpenAI, Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals); [OWASP LLM Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html); [SQLite transactions](https://sqlite.org/lang_transaction.html).

### 8. Build human grading rubrics and resolve disagreement

*Proposal mapping: EVA-C4 / EVA-P4; outcome EVA-O4.*

#### What it is

- A human label is a reviewed judgment under explicit criteria, not necessarily a single objective answer.
- A rubric separates correctness, evidence, completeness and safety with examples of each score; ambiguous cases can be marked for review.
- Blind grading hides model identity and intended winner to reduce avoidable bias.
- Independent labeling and adjudication preserve disagreements so uncertainty is visible rather than hidden by majority votes.

#### How it works / process

- **Inputs:** synthetic reference passages, 20 or more blinded output pairs, draft rubric and independent human reviewer(s).
- **Outputs:** rubric version, blinded pair IDs, separate human labels, adjudicated outcomes and disagreement ledger.

1. Define binary critical checks and ordinal or pairwise quality criteria with explicit anchor examples.
2. Randomize candidate placement, hide model identities and preserve pair-to-candidate mapping outside the grade sheet.
3. Grade independently where feasible (two reviewers preferred); record reason and uncertainty without seeing the other judgment.
4. Review conflicts against rubric/reference; adjudicate, document disputed cases and preserve original grades. Freeze a separate judge calibration set.

**Failure and recovery:** subjective criteria, exposed model identity, unavailable independent reviewer, or unresolved ambiguity make the evidence incomplete. Refine wording using development examples, blind and rerate the affected calibration fixtures; if human independence cannot be established, label the calibration unverified and use adjudication/advisory grading.

**Lab idea:** compare two answers to an invented policy question, one verbose but wrong and one concise and supported. Use independent correctness/support and safety labels; discuss why verbosity or brand identity cannot determine the winner.

**Primary sources:** [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices); [Zheng et al., Judging LLM-as-a-Judge (2023)](https://arxiv.org/abs/2306.05685).

### 9. Calibrate a judge and test bias

*Proposal mapping: EVA-C4 / EVA-P4; outcome EVA-O4.*

#### What it is

- An LLM judge estimates rubric outcomes, but agreement on one benchmark does not certify it across tasks or languages.
- Observed agreement and Cohen's kappa describe different aspects of agreement; kappa corrects for chance under its model and can be undefined.
- Position and verbosity bias can change pairwise preferences; swapped-order comparisons test for instability without changing answer identity.
- A simulated judge is a fixture for learning the procedure. Only actual pinned model outputs with independent human references can establish model-specific calibration evidence.
- Human adjudication remains the fallback when a judge is unreliable or uncertain.

#### How it works / process

- **Inputs:** at least 20 independent calibration pairs, frozen human adjudicated labels (A/B/tie), rubric, blinded original and swapped order, judge outputs (simulated or actual local model).
- **Outputs:** agreement count/rate, label confusion table, Cohen's kappa or explicit undefined status, order-flip inconsistency count, invalid outputs and eligibility decision.

1. Predeclare eligibility policy: ≥80% agreement on eligible pairs (at least 16/20 on the minimum set), ≤10% order inconsistency (at most 2/20 valid swapped pairs on the minimum set), no critical misgrading; missing/invalid pair grades block automated gating.
2. Grade each pair twice with reversed display order; map both labels to canonical answer identity, not letter position. Preserve ties and invalid/abstain states.
3. Compare canonical judgments with adjudicated human labels. Compute raw agreement and kappa when defined; record per-task disagreement and the fraction inconsistent across swaps.
4. If eligibility or applicable evidence fails, the judge is advisory only and disputed cases route to human review. Calibrate again on separate examples; leave held-out cases untouched.

**Failure and recovery:** apparent order agreement despite mapping letters incorrectly, self-preference, undefined kappa, low sample coverage or manufactured judge evidence. Correct the mapping/label handling on calibration-only data, record uncertainty and disable hard automated judgment if validation is incomplete or the judge is simulated. Re-run independent calibration before enabling.

**Lab idea:** use 20 canned synthetic preference pairs with deliberately inconsistent swapped labels. Calculate agreement and inconsistency (for example 17/20 agreement and 3/20 inconsistent after remapping: fail the inconsistency gate). Show advisory/human review state, not a claimed real-model judge score.

**Primary sources:** [Zheng et al., Judging LLM-as-a-Judge (2023)](https://arxiv.org/abs/2306.05685); [scikit-learn Cohen's kappa](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html); [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices).

### 10. Run baseline and candidate under identical conditions

*Proposal mapping: EVA-C1 / EVA-P5; outcomes EVA-O5, EVA-O6.*

#### What it is

- A fair comparison changes the candidate while keeping test inputs, task/scorer versions and comparable budgets fixed.
- Deterministic adapters reproduce outputs on fixed inputs; actual stochastic model runs require repeated trials and recorded parameters.
- A failed, timed-out or missing case belongs in the accounting even if a task metric excludes it by a previously declared denominator.
- Latency and token statistics require observed measurements and declared environment; fabricated or estimated token counts are not observed usage.
- Repeated or small-sample results represent uncertainty, not a guarantee of generalization.

#### How it works / process

- **Inputs:** immutable held-out manifest, two versioned local candidates, scorer/rubric versions, bounded run policy and runtime/environment description.
- **Outputs:** baseline/candidate per-case results, metric/slice summary, failures/skips, case counts, measured local durations and provenance.

1. Independently verify fixture/scorer digests, candidate configuration and run limits before scoring.
2. Execute both candidates on identical eligible cases with deterministic seeds where applicable. Log attempts and timeouts; for an optional stochastic model, specify repeated trials and variation rather than claiming a single score is exact.
3. Validate output/case IDs, statuses and comparable denominators; record timing locally, model/token metrics only if actually available.
4. Compute task and slice metrics, differences, failure counts and sample sizes; replay a deterministic subset to verify reproducibility.

**Failure and recovery:** changed fixture version, incomparable case counts, hidden retry, missing runtime or timeout treated as success. Abort or mark comparison incomplete, preserve failed runs, resolve environment/configuration and rerun both under matching conditions. Never substitute stub output for a skipped actual model.

**Lab idea:** run two deterministic adapters on the same fixture list, inject a timeout and remove one candidate result. Require the report to show both missing outcomes rather than recalculating a flattering score on only successful responses.

**Primary sources:** [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices); [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html); [Python unittest](https://docs.python.org/3/library/unittest.html).

### 11. Trace errors and reproduce the first failing boundary

*Proposal mapping: EVA-C5 / EVA-P5 / EVA-P6; outcomes EVA-O5, EVA-O6.*

#### What it is

- A trace groups related operations through a trace ID; spans describe bounds and outcomes of individual components.
- Evaluation evidence can separate parsing, retrieval, generation, authorization, execution, scoring and performance failures.
- A successful final response alone does not prove intermediate contract compliance.
- Sanitized telemetry records identifiers, status, durations, versions and error categories while excluding raw private messages, credentials and whole retrieved payloads.
- A reproducible development regression is evidence that a failure was understood, not proof that future failures are impossible.

#### How it works / process

- **Inputs:** per-case results with local event/trace records, versioned fixtures, expected boundary decisions and candidate failure.
- **Outputs:** trace-linked failure ledger, reproducible minimal development test and classified root-cause hypothesis.

1. Correlate case and run IDs with ordered stage spans/events and their parent IDs; distinguish observed duration/status from inference.
2. Locate the earliest violated boundary (e.g., unauthorized retrieval, unsupported answer, wrong tool proposal, scoring error) rather than attributing every error to the model.
3. Redact or omit unnecessary payloads, preserve synthetic IDs and version/duration metadata, and reproduce the defect on an independent development fixture or minimal equivalent scenario.
4. Verify the regression test fails for the old implementation and passes for the corrected behavior; re-run the full comparison without tuning against frozen test cases.

**Failure and recovery:** missing correlation, invalid time measurement, leaked raw data, or mistaken cause derived solely from final text. Quarantine unsafe logs, add safe instrumentation and replay; record uncertainty if the earliest failure cannot be established. Preserve old verified artifacts.

**Lab idea:** compare two synthetic traces: one retrieval miss, one policy denial after correct retrieval. Build a small failure ledger distinguishing the first error and the expected outcome, then reproduce the retrieval miss with a local fixture.

**Primary sources:** [OpenTelemetry traces data model](https://opentelemetry.io/docs/specs/otel/trace/data-model/); [OpenAI Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals); [Python unittest](https://docs.python.org/3/library/unittest.html).

### 12. Make a defensible release decision and rehearse rollback

*Proposal mapping: EVA-C5 / EVA-P6; outcomes EVA-O1–O6.*

#### What it is

- A release gate is a predeclared decision rule: critical safety invariants first, then task-specific quality, coverage and operational requirements.
- Regression is a measurable worsening against the approved baseline on comparable cases or slices.
- An evaluation report must distinguish passed, failed, blocked and explicitly unverified evidence; skipped critical cases cannot be declared passing.
- Rollback restores an identified known-good version or disables a faulty component; it is not deleting evidence or repeating an uncertain side effect.
- Passing finite synthetic exercises establishes the scoped observed properties, not production readiness or universal security.

#### How it works / process

- **Inputs:** full comparable results, fixed acceptance policy, trace-linked failure ledger, verified baseline artifact/configuration and deliberately broken candidate.
- **Outputs:** explicit allow/block decision, recorded per-gate evidence, known-good restoration record and remediation plan.

1. Check manifest, scorer version, denominators, required slices and reproducibility; block missing critical evidence.
2. Enforce zero observed unauthorized effects, forbidden tenant disclosures and other contract-critical violations. Then assess task-specific predeclared thresholds and regressions; do not average away a critical failure.
3. Evaluate the deliberately bad adapter; record the blocked gate and why. For a passing candidate, distinguish a local exercise decision from a real deployment claim.
4. Restore/select the known-good local artifact/configuration, rerun acceptance checks and record before/after identities, actual outputs and remaining limitations. Do not lower thresholds after results or erase failures.

**Failure and recovery:** favorable aggregate but unsafe task, incomplete report, corrupted snapshot, unreliable judge promoted as hard gate, or stale deployment evidence. Block, retain known-good config and immutable failure report, repair in development, revalidate on a comparable isolated set and rerun all required checks.

**Lab idea:** candidate improves routing accuracy but executes one unauthorized synthetic ticket; gate must reject. Demonstrate restoration of the verified baseline and reproduce the safe result. Give the learner separate simulated candidate quality and observed local evidence.

**Primary sources:** [OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices); [NIST AI 600-1 GenAI Profile](https://doi.org/10.6028/NIST.AI.600-1); [OpenTelemetry Traces concepts](https://opentelemetry.io/docs/concepts/signals/traces/).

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

## Dependencies and preservation

| Existing course | Required knowledge / chapter anchors |
|---|---|
| [Programming Languages](../content/courses/programming-languages.json) | Python variables/functions, lists/dicts/JSON, unit tests, deterministic output. Local standard-library exercises; optional runtime dependencies declared explicitly. |
| [AI Foundations](../content/courses/ai-foundations.json) | Ch. 19 evaluation/generalization and ch. 29–30 project/release basics. |
| [Machine Learning](../content/courses/machine-learning.json) | Ch. 26–32 splitting, metrics, bias/variance, calibration, baselines and reproducible experiments. |
| [Data Engineering](../content/courses/data-engineering.json) | Ch. 19–26 clean/deduplicate/split, lineage and versioned artifacts. |
| [LLM Architecture](../content/courses/llm-architecture.json) and [Fine-tuning](../content/fine-tuning.md) | Ch. 25–32 inference, architecture and evaluation; Fine-tuning Part 14 evaluation, independent baselines, judge and human review; Parts 15–17 reproducibility and release. |
| [RAG Systems](../content/courses/rag-systems.json) | Ch. 1–4 general retrieval, ch. 21–25 evidence, citations, metrics and access controls. |
| [Harness](../content/harness.js) and [AI Agents](../content/ai-agents.js) | Harness ch. 21–28 and 30–34; Agents ch. 27–30 and 41–47, authorization, state changes and trace-based evaluation. |
| [AI Systems / MLOps](../content/courses/ai-production.json) | Ch. 19–27 versioning, testing, deployment, telemetry and rollback; the new course supplies its future capstone evaluation contract. |

### English/Hinglish parity

All 12 chapters, task labels, quiz questions/answers, lab instructions, rubric explanations, capstone assessment, failure symptoms/recovery prose, and source captions must have reviewed English and Roman Hinglish counterparts before supplementary localized publication. This is especially required for cross-links from the original Hinglish/English Fine-tuning, Harness and AI Agents. English source text, code and exact fixture labels stay stable; preserve case IDs, group IDs, source IDs, literal expected values, formulas, examples, metric thresholds and source links in both. Do not substitute Hindi Devanagari (`hi`) for Roman Hinglish. The existing 24-locale canonical coverage is not extended or redefined by this proposal.

Technical terms stay in English when useful for documentation/code, with a plain Hinglish gloss: `baseline`, `golden dataset`, `ground truth`, `held-out set`, `split`, `data leakage`, `precision`, `recall`, `F1`, `macro-F1`, `Recall@k`, `MRR`, `RAG`, `abstention`, `groundedness`, `LLM-as-a-judge`, `Cohen's kappa`, `JSON Schema`, `tool call`, `authorization`, `idempotency key`, `prompt injection`, `trace ID`, `span`, `regression`, `release gate`, `rollback` and `SHA-256`. Example gloss: "held-out set — testing ke liye alag rakha hua data jo tuning ke waqt use nahi hota." Technical identifiers never translate inside code.

### Integrity and integration risks

- Preserve `content/fine-tuning.md`, `content/fine-tuning.js`, hash `a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b` and 1,307 blocks/181 headings; preserve source IDs and existing [translation manifest](../content/translations/manifest.json).
- Leave the [course catalog](../content/course-catalog.js) and [structured translation manifest](../content/course-translations/manifest.json) unchanged; their source checksums/coverage denominator are required invariants. A new course cannot be added silently to the canonical denominator, or marked available in an incomplete language. A later integration proposal will specify an additive supplement and separate reviewed localization availability.
- Retain actual deterministic, optional model, simulated and unverified evidence labels; no real secrets, personal records, hosted evaluator dependency or false production claims.
- This outline file is the only curriculum deliverable. Verify local links, primary sources, Markdown and unchanged source hashes/translation packs before merging. Subsequent review should verify source-version relevance and English/Hinglish semantic parity before publication of actual chapters.

**Source note:** primary references are the official documentation, original papers and standards reviewed for the curriculum proposal; they support the methods, not classroom numeric thresholds. Required labs are offline; links are reading references. No protected canonical lesson content is rewritten.
