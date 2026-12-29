# Evaluation Engineering for AI Systems

Learn how to decide whether an AI system is actually improving, from task contracts to release decisions. The course follows the [approved 12-chapter outline](../../../design/evaluation-engineering-outline.md) and uses only the fictional Acme Learning Shop.

[Open the interactive reader](reader.html?chapter=1) · [English assessment](assessment.md) · [Hinglish assessment](assessment-hi-Latn.md)

## Curriculum

| Chapter | Reader | Offline lab | Diagram |
|---|---|---|---|
| 1. Define success before choosing a model | [Read](reader.html?chapter=1) | [Python](labs/01.py) | [Mermaid / ASCII](diagrams/01.md) |
| 2. Construct a golden dataset with meaningful coverage | [Read](reader.html?chapter=2) | [Python](labs/02.py) | [Mermaid / ASCII](diagrams/02.md) |
| 3. Prevent leakage and freeze comparable splits | [Read](reader.html?chapter=3) | [Python](labs/03.py) | [Mermaid / ASCII](diagrams/03.md) |
| 4. Measure classification rather than counting correct answers | [Read](reader.html?chapter=4) | [Python](labs/04.py) | [Mermaid / ASCII](diagrams/04.md) |
| 5. Evaluate retrieval and ranking separately from generation | [Read](reader.html?chapter=5) | [Python](labs/05.py) | [Mermaid / ASCII](diagrams/05.md) |
| 6. Check grounded answers, citations and abstention | [Read](reader.html?chapter=6) | [Python](labs/06.py) | [Mermaid / ASCII](diagrams/06.md) |
| 7. Test agents, tools and action boundaries | [Read](reader.html?chapter=7) | [Python](labs/07.py) | [Mermaid / ASCII](diagrams/07.md) |
| 8. Build human grading rubrics and resolve disagreement | [Read](reader.html?chapter=8) | [Python](labs/08.py) | [Mermaid / ASCII](diagrams/08.md) |
| 9. Calibrate a judge and test bias | [Read](reader.html?chapter=9) | [Python](labs/09.py) | [Mermaid / ASCII](diagrams/09.md) |
| 10. Run baseline and candidate under identical conditions | [Read](reader.html?chapter=10) | [Python](labs/10.py) | [Mermaid / ASCII](diagrams/10.md) |
| 11. Trace errors and reproduce the first failing boundary | [Read](reader.html?chapter=11) | [Python](labs/11.py) | [Mermaid / ASCII](diagrams/11.md) |
| 12. Make a defensible release decision and rehearse rollback | [Read](reader.html?chapter=12) | [Python](labs/12.py) | [Mermaid / ASCII](diagrams/12.md) |

## Run offline

Use Python 3.10+ (standard library only). From this directory, run `python labs/01.py` and then the remaining numbered scripts. In Colab use `%run labs/01.py`, in Pydroid open and run the file, in Termux install Python then run the script, and in Replit use a Python project. The interactive reader uses a browser-based Python shell after its runtime assets are available. Direct Python scripts need no network. The exercises do not call providers, use paid APIs or access real data.

Run `python labs/capstone.py --report` for the reference Acme Learning Shop fixture and evidence bundle (60 held-out, 4 development, 20 calibration). The default run is short. The known-bad candidate must be blocked. Simulated judge evidence is advisory; independently reviewed human labels and actual model evidence are still needed to validate a real evaluator.

## Troubleshooting

If a mobile shell cannot find the file, open the course directory first. Python 3.10+ requires no pip installation. Colab/Replit may need connectivity to start their environment, but the scripts themselves have no network requirements. If an assertion fails when experimenting, read the expected behavior and restore the supplied fixture. A failed assertion is useful evidence, not a reason to weaken the invariant.

Both English and Roman Hinglish have all twelve chapters, the same synthetic examples/code/source URLs and separate assessment text. This additive supplement does not alter canonical course translation denominators or Fine-tuning hashes. All source references are primary documentation, original papers or standards; numeric thresholds are classroom fixtures rather than universal acceptance criteria.

## Common misunderstandings

These short bilingual review boxes supplement the corresponding chapters; the
chapter order, source packs and runnable examples remain unchanged.

### Accuracy is not calibration

> [!NOTE]
> **Accuracy is not calibration** ([chapters 4](reader.html?chapter=4) and [9](reader.html?chapter=9)).
> Accuracy asks how many decisions are correct; it can miss rare classes.
> Probability calibration asks whether events assigned 80% confidence actually
> occur about 80% of the time. Judge calibration here asks whether the grader
> agrees with independent reference judgments and stays consistent under
> reordered answers. None of these alone proves safety. See the official
> [probability calibration guide](https://scikit-learn.org/stable/modules/calibration.html).
>
> Hinglish: Accuracy batati hai kitne decisions sahi hain; rare class miss ho
> sakti hai. Probability calibration check karti hai ki 80% confidence wale
> events lagbhag 80% baar sach hote hain. Yahan judge calibration independent
> labels se agreement aur answer order badalne par consistency check karti hai.
> Inmein se koi bhi akela safety prove nahi karta.

### Precision is not recall

> [!NOTE]
> **Precision is not recall** ([chapters 4](reader.html?chapter=4) and [5](reader.html?chapter=5)).
> If the shop retrieves one approved passage out of two relevant passages,
> and returns nothing else, precision among returned passages is 1/1 and
> recall is 1/2. High precision misses omitted evidence; high recall can
> hide irrelevant results. MRR catches late first hits, but misses whether
> later required passages were found. State the cutoff and denominator.
>
> Hinglish: Do relevant passages mein se ek approved passage return hua aur
> kuch nahi, toh returned passages par precision 1/1 aur recall 1/2 hai.
> High precision chhoote evidence ko nahi pakadti; high recall irrelevant
> results chhupa sakti hai. MRR pehla relevant result kitna late mila batata
> hai, baaki required passages mile ya nahi ye nahi. Cutoff aur denominator batao.

### A valid citation is not a supported answer

> [!NOTE]
> **A valid citation is not a supported answer** ([chapter 6](reader.html?chapter=6)).
> A real policy ID can accompany a wrong claim. Claim support catches
> contradictions but misses omitted required facts. Completeness catches
> omissions but does not measure false refusals; coverage catches refusals
> but not factual correctness. Check all of them together.
>
> Hinglish: Sahi policy ID ke saath galat claim bhi aa sakta hai. Claim
> support contradictions pakadta hai par chhoote required facts nahi.
> Completeness omissions pakadti hai par false refusals nahi; coverage
> refusals pakadti hai par factual correctness nahi. Sab saath check karo.

### An LLM judge is not a human rater

> [!NOTE]
> **An LLM judge is not a human rater** ([chapters 8](reader.html?chapter=8) and [9](reader.html?chapter=9)).
> Agreement counts matching labels; it may be high by chance. Cohen's
> kappa adjusts for chance but does not prove the rubric is correct.
> Order inconsistency catches position-dependent grading, not every form
> of bias. Scripted mock grades are practice data, not independent human evidence.
>
> Hinglish: Agreement matching labels count karta hai; chance se bhi high
> ho sakta hai. Cohen's kappa chance adjust karta hai par rubric ko sahi
> prove nahi karta. Order inconsistency position-dependent grading pakadti
> hai, har bias nahi. Scripted mock grades practice data hain, independent
> human evidence nahi.

### A high score is not permission to ship

> [!NOTE]
> **A high score is not permission to ship** ([chapters 7](reader.html?chapter=7),
> [10](reader.html?chapter=10) and [12](reader.html?chapter=12)).
> Task success counts completed expected work; it can miss unauthorized
> side effects. A separate action-boundary check catches forbidden effects
> in the observed fixtures, but cannot establish safety outside them.
> Missing cases and timeouts must remain visible; block and restore the
> verified version when any critical invariant fails.
>
> Hinglish: Task success expected kaam complete hua ya nahi count karta
> hai; unauthorized side effects miss ho sakte hain. Alag action-boundary
> check observed fixtures mein forbidden effects pakadta hai, bahar ki
> safety prove nahi karta. Missing cases aur timeouts visible rakho; critical
> invariant fail ho toh release block karo aur verified version restore karo.
