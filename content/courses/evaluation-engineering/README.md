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
