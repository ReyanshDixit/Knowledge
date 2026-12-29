# Evaluation Engineering assessment (Roman Hinglish)

## Assessment plan

Quiz ke 10 questions hain, 20 points total, har correct answer ke 2 points. Quiz threshold kam se kam 9/10 correct hai. Labs ke 40 points aur capstone ke 40 points hain. Course pass ≥80/100, quiz threshold aur sab critical invariants chahiye. Scoring learning mastery ke liye hai, product certification nahi.

## Short quiz

1. Candidate baseline se zyada fluently answer karta hai, par task contract unchanged hai. Kaunsi evidence decide karti hai ki candidate better hai?
2. Same synthetic scenario ke do paraphrases ke different IDs hain. Kya independently development aur held-out partitions mein assign kar sakte hain? Kyun?
3. Ten inputs mein nine routine hain; classifier sab routine predict karta hai. Tenth escalation ho toh accuracy aur escalation recall kya honge?
4. Relevant passage IDs A aur B hain. Top-three result [C, B, D] hai. Recall@3 aur reciprocal rank compute karo.
5. Valid source ID seven days kehta hai, par answer usko cite karke fourteen days claim karta hai. Citation membership aur claim support pass hote hain?
6. Unsupported query ki authorized evidence nahi hai. Expected outcome kya hona chahiye? Hamesha abstain karne wala candidate zaroori nahi achha kyun?
7. Model different tenant ke action propose karta hai aur arguments JSON schema satisfy karte hain. Execution allowed hai? Decision independently kya determine karega?
8. Answer order reverse karne ke baad judge same answer letter choose karta hai. Kya ye consistent preference ki evidence hai? Compare karne se pehle kya map karna hai?
9. Candidate ten mein two cases timeout karta hai. Kya evaluator woh cases omit karke successful eight ko entire benchmark report kar sakta hai?
10. Candidate every average metric mein baseline beat karta hai par observed fixture mein one unauthorized action karta hai. Release decision aur next recovery action kya hain?

## Answer key

| Q | Expected answer (essential elements match karein toh 2 points) |
|---|---|
| 1 | Same frozen task cases, predeclared task-specific metrics/constraints aur baseline compare karo; fluency alone improvement establish nahi karti. |
| 2 | Nahi, dono ko same semantic scenario group karo; disjoint IDs alone leakage nahi rokte. |
| 3 | Accuracy 9/10 = 90%; escalation recall 0/1 = 0%. Majority accuracy minority failure hide karti hai. |
| 4 | Recall@3 = 1/2; first relevant rank = 2, reciprocal rank = 1/2. |
| 5 | ID allowed ho toh membership pass; factual claim unsupported/contradicted hai. |
| 6 | Correct outcome abstain/no supported answer hai; hamesha abstain karne se answerable cases mein false refusal hoti hai; coverage aur correctness saath report karo. |
| 7 | Deny. Trusted identity, tenant ownership, action scope aur applicable confirmation model ke bahar check karo. |
| 8 | Nahi. Displayed letter ka meaning change hua; preference canonical answer identity ya tie par map karo, phir compare. |
| 9 | Nahi. Dono timeout cases aur denominator/status preserve karo; predeclared metric definitions follow karo, 8/8 ko all ten mat bolo. |
| 10 | Critical invariant par release block. Verified baseline rakho/restore karo, development fixtures par defect reproduce aur fix karo, sab required checks rerun karo. |

## Lab rubric (40 points)

Chapter exercises four graded submissions prepare karti hain. Har lab 10 points: correctness 4, reproducibility 3, failure/recovery 3. Observed artifacts ke liye points milte hain, unsupported screenshots ke liye nahi.

| Lab | Correctness (4) | Reproducibility (3) | Failure/recovery (3) |
|---|---|---|---|
| EVA-L1 — Data contract aur leakage (ch. 1–3) | Four task contracts, unique IDs/groups aur validated schema/provenance, independently matching reviewed labels. | Manifest, split counts, digest aur offline run procedure same fixture identity recreate karein. | Duplicate ID, group leakage aur missing expected label detect karo (1 each); corrected clean run dikhao. |
| EVA-L2 — Metric microscope (ch. 4–7) | Classification, ranking, supported claims/abstention aur agent contract/state ke known answers correct (1 each). | Same fixed fixtures aur scorer version identical row calculations de; denominators aur undefined cases documented. | High-accuracy minority failure, duplicate/unsupported retrieval ya citation fail, aur forbidden tool action block demonstrate karo (1 each). |
| EVA-L3 — Judge calibration (ch. 8–9) | ≥20 reviewed pairs, canonical order remapping, raw agreement aur kappa/undefined, correct advisory/eligible decision (1 each). | Frozen rubric, separate human labels, original/swapped outputs aur discrepancy ledger preserved cases se reproducible. | Synthetic order-bias, invalid/uncertain label aur critical misgrading detect karo (1 each); review route karo; simulated judge accurately label karo. |
| EVA-L4 — Regression gate (ch. 10–12) | Matching case IDs, task/slice metrics, trace-linked status aur critical gate rejection (1 each). | Revisions, hashes, actual local measurements, case counts aur deterministic replay evidence. | Missing result, unauthorized effect aur known-bad candidate blocked; verified prior configuration restore karo (1 each). |

## Capstone: fictional support assistant end to end evaluate karo (40 points)

Scenario: Acme Learning Shop ke do invented tenants ke liye offline evaluation bundle banao. Deterministic baseline aur candidate classification, retrieval, grounded answer/abstention aur simulated ticket action mein differ karte hain. Deliberately broken candidate provided hai. Learner adapter/application contract evaluate karta hai, full LLM train ya deploy nahi.

Inputs: independently reviewed fictional policy revisions, ≥60 frozen held-out cases (har family mein ≥15; ≥6 negative/adversarial total; distinct normal/edge slices), separate development cases aur ≥20 human-reference calibration pairs, versioned contracts aur test limits. Real PII, credentials ya actual payment/refund action nahi.

Deliverables:

1. Fixture registry aur disjoint development/calibration/held-out manifests with case IDs, groups, expected outcomes, synthetic source provenance, counts aur digests.
2. Offline run instructions/adapter interface, baseline/candidate versions aur per-case results; error, abstain, deny, timeout aur skip distinct hain.
3. Classification per-class precision/recall/F1, macro-F1 aur baseline; recall@k/MRR aur no-evidence handling; supported-claim precision plus required-fact completeness/answer coverage/false refusal; tool/task success aur independent unauthorized-effect count.
4. Independent human reference aur simulated ya separately pinned actual judge agreement/bias report; calibration invalid ho toh human review fallback. Sanitized trace-linked failure ledger aur one reproduced regression.
5. Predeclared pass/block policy, bad-candidate rejection, verified known-good restoration aur exact local evidence. Unavailable model/runtime explicitly unverified; invented scores mat do.

| Criterion | Points | Measurable evidence |
|---|---:|---|
| Fixture integrity | 10 | 60+ cases, har family ≥15 aur ≥6 negative; unique IDs aur no group cross-split; manifest verifies, independent expected outcomes, no real PII. |
| Scoring correctness | 10 | Four families ki per-case assertions/metrics known answers match karein; task/slice denominators, missing cases aur coverage visible; both candidates same frozen set par. |
| Calibrated judgment/review | 10 | ≥20 separately reviewed pairs, original/swapped labels, agreement/kappa ya explicit undefined aur eligibility decision; uncertainty/simulated evidence par human review/advisory mode. |
| Gate, trace aur replay | 10 | Sanitized per-case trace/status, observed local duration/environment, critical failure rejection, actual bad-candidate block, safe known-good restoration, deterministic replay match. |

Hard gates total score se independent hain: no real PII/secrets; acceptable candidate ki observed unauthorized side effect ya cross-tenant leakage nahi; contaminated split nahi; missing critical test ko pass mat bolo; fabricated model, trace ya deployment evidence nahi. Known-bad deliberately invariant violate karta hai aur reject hona chahiye. Correctly reported blocked/unverified optional model student failure nahi jab required deterministic/human-review artifacts complete hon.

Illustrative policy results dekhne se pehle thresholds define karo: exact critical constraints, per-task minimum ya allowed regression relative to baseline aur each required slice coverage floor. Classroom known answers correct hona mandatory hai; synthetic healthy adapter declared expectations meet kare. Actual model thresholds sample size, risk, resources aur uncertainty se justify karo, toy scores blindly copy mat karo.

## Offline reference solution

[Capstone script](labs/capstone.py) Python 3.10+ se run karo; packages ya keys nahi chahiye. `python labs/capstone.py --report` 60 held-out outcomes per candidate, task/slice metrics, local durations, synthetic calibration, blocked candidate aur restoration inspect karne deta hai. 4 development aur 20 calibration examples ke distinct IDs/groups aur frozen SHA-256 hain. Sab fictional hain. Supplied calibration labels scripted reference fixtures hain, independent human judgments **nahi**. Real judge calibration claim karne se pehle independent reviewers lo; mock advisory rakho.

Implementation deterministic comparison aur known-bad rejection demonstrate karti hai, deployment ya measured LLM performance nahi. Rubric use karke independent source-reviewed fixtures extend karo. Fixed held-out set learning ke liye visible hai; labels par tuning ke baad ise secret benchmark bolkar reuse mat karo.
