window.knowledgeWorkedExamples = {
  "ai-foundations": {
    "flow": [
      "Problem and goal",
      "Measured baseline",
      "Learned predictor",
      "Human feedback"
    ],
    "sections": [
      {
        "title": "Design an AI feature before choosing a model",
        "paragraphs": [
          "Imagine a small café wants its ordering screen to recommend a drink. The product requirement is not ‘use AI’; it is to help a visitor find a suitable available drink without increasing incorrect orders. First identify the input (the chosen dietary constraints, budget and menu), the expected output (one or more available drinks), and an observable failure (a recommendation that violates a stated constraint). Keep the constraints in deterministic application code and use a trained ranking model only for a decision that actually benefits from learning preferences.",
          "Start with a simple non-learning baseline: filter unavailable products, filter ingredients that the customer cannot have, then sort remaining drinks by popularity. Record the same outcomes for the baseline and a proposed model. If the model merely generates nicer descriptions but fails to recommend a better drink, it has not improved the actual feature. A model can estimate a preference from past patterns; it cannot know a customer’s unstated medical needs or unrecorded menu changes.",
          "Construct a synthetic evaluation set with common orders, rare ingredients, ambiguous budgets, and no suitable product. For each case specify a correct or acceptable output and a safe fallback. Track constraint violations separately from recommendation quality; an allergy mismatch cannot be hidden by high average satisfaction. Use an explicit ‘no suitable item’ result rather than guessing. Begin with a prototype and a small reviewable pilot because useful output in a notebook does not automatically prove dependable behavior under live traffic."
        ],
        "example": "Synthetic cases:\nInput: budget 100, oat milk required → only available oat-milk items below 100\nInput: product sold out → exclude it even if popular\nInput: no match → offer alternatives or say no match",
        "links": [
          [
            "NIST AI Risk Management Framework",
            "https://www.nist.gov/itl/ai-risk-management-framework"
          ]
        ]
      },
      {
        "title": "From a prediction to a decision",
        "paragraphs": [
          "A prediction is not itself a permitted action. For a support inbox, the model might predict that a message is about billing with probability 0.72, account recovery with probability 0.21 and something else with probability 0.07. The application uses the result to suggest a queue, rather than authorizing a refund. The model's confidence is an estimate and may be poorly calibrated when the input differs from training examples.",
          "Evaluate the model on untouched examples and inspect what happens at different decision thresholds. Suppose incorrect automatic routing costs a support worker ten minutes while a manual triage takes one minute. A threshold that sends uncertain cases to review can be more useful than one that automatically forwards every ticket. Threshold selection is a decision made on validation data and operational costs, not on the test set after seeing its answers.",
          "Measure the performance after deployment and watch for changes in vocabulary, customer populations and issue types. Save the model version, evaluation-set version and fallback decision alongside the measured results. If a new model changes the confidence distribution, repeat calibration and threshold analysis before exposing the feature to users."
        ],
        "example": "For 100 synthetic tickets:\n80 high-confidence tickets auto-routed, 76 correct\n20 uncertain tickets sent for human triage\nAutomatic routing precision = 76/80 = 95%; coverage = 80/100 = 80%",
        "links": [
          [
            "scikit-learn model evaluation",
            "https://scikit-learn.org/stable/modules/model_evaluation.html"
          ]
        ]
      }
    ]
  },
  "machine-learning": {
    "flow": [
      "Raw examples",
      "Split by user",
      "Train pipeline",
      "Frozen test set"
    ],
    "sections": [
      {
        "title": "Prevent leakage in a customer model",
        "paragraphs": [
          "Suppose an online shop predicts whether a customer will reorder within 30 days. For each example choose a prediction date and calculate features using only records that existed before that date, such as historical order count and days since the last order. The label is whether an order arrives during the following 30 days. A feature computed from the next month's order history is future information and must not enter training.",
          "If the same customer has several records, a random row-level split can put almost identical histories into both training and validation. Choose a split that matches deployment: a chronological split for future dates, or a grouped split if the target is unseen customers. Fit any scaler, imputer, text vocabulary or feature selection on the training portion of each fold. Applying the fitted transformation to later examples is correct; fitting it on the entire dataset first leaks information.",
          "Train a modest baseline, use validation for hyperparameters and select a single final model before opening a reserved test set. Evaluate separately for customers with little history. Record precision and recall for a threshold if the output triggers an outreach action, and compare uplift or customer experience during a controlled pilot. An apparent gain caused by future data disappears when the feature is deployed."
        ],
        "example": "Prediction date: 1 April\nFeature window: orders before 1 April\nLabel window: 1–30 April\nForbidden feature: order count from April",
        "links": [
          [
            "scikit-learn common pitfalls",
            "https://scikit-learn.org/stable/common_pitfalls.html"
          ],
          [
            "Cross-validation",
            "https://scikit-learn.org/stable/modules/cross_validation.html"
          ]
        ]
      },
      {
        "title": "Understand a model using the confusion matrix",
        "paragraphs": [
          "For a binary classifier, a false positive and a false negative are two different mistakes. Suppose a café trains a classifier to detect orders requiring manual address review. If only 10 of 100 orders actually need review, a model that always predicts ‘no review needed’ reports 90% accuracy while missing every problematic order.",
          "Instead calculate precision as true positives divided by predicted positives, recall as true positives divided by actual positives, and monitor the volume sent for review. A validation decision threshold can trade recall against unnecessary manual work. A high threshold may reduce false alarms but leave more problematic orders unattended. Choose the threshold using costs and an agreed operational target; do not simply choose whichever yields the most flattering metric.",
          "After selecting a threshold on validation data, report its precision, recall and test-set size on independent data. A confusion matrix is tied to a threshold and the dataset's distribution. It can change when the frequency of address errors changes, so repeat evaluation with representative future traffic."
        ],
        "example": "True positive = 8; false positive = 4\nFalse negative = 2; true negative = 86\nAccuracy = 94/100 = 94%\nPrecision = 8/12 ≈ 66.7%; recall = 8/10 = 80%",
        "links": [
          [
            "Classification metrics",
            "https://scikit-learn.org/stable/modules/model_evaluation.html"
          ]
        ]
      }
    ]
  },
  "deep-learning": {
    "flow": [
      "Batch and labels",
      "Forward pass",
      "Loss and gradients",
      "Optimizer update"
    ],
    "sections": [
      {
        "title": "Trace one gradient step with numbers",
        "paragraphs": [
          "A tiny model predicts the cost of a delivery using a single weight w and bias b: prediction = w × distance + b. For clarity start at w = 2 and b = 1, provide distance 3, and choose a target of 10. The model predicts 7, so the squared-error loss is (7 − 10)² = 9. This is the forward pass: values flow from inputs and parameters to the prediction and loss.",
          "The derivative of loss with respect to w is 2 × (prediction − target) × distance = −18. The derivative with respect to b is −6. Gradients describe how a small local change changes the loss; they are not the parameter updates themselves. With elementary gradient descent and learning rate 0.05, w becomes 2 − 0.05 × (−18) = 2.9 and b becomes 1.3. The updated model predicts 10.0 on this specific example. This simple arithmetic example does not imply a realistic model can learn from one sample.",
          "A real network builds a graph of differentiable operations. Autograd applies the chain rule through that graph. An optimizer turns gradients into updates, possibly keeping momentum or adaptive statistics. Train with batches and monitor a separate validation set; decreasing one training example’s error says nothing about generalization. A very large learning rate can overshoot the local optimum, and zeroing accumulated gradients between optimizer steps is important unless accumulation is deliberately configured."
        ],
        "example": "prediction = 2 × 3 + 1 = 7\nloss = (7 − 10)² = 9\ngradient_w = −18; gradient_b = −6\nw_new = 2.9; b_new = 1.3\nnew prediction = 10.0",
        "links": [
          [
            "PyTorch autograd",
            "https://docs.pytorch.org/tutorials/beginner/introyt/autogradyt_tutorial.html"
          ]
        ]
      },
      {
        "title": "Diagnose training with two loss curves",
        "paragraphs": [
          "A loss curve is the mean objective over a collection of examples at a particular stage in training. On a synthetic image classifier, training loss might decline from 0.72 to 0.18 while validation loss first falls from 0.76 to 0.34 and then rises to 0.51. The decreasing training loss indicates a better fit to training samples; the later increase in validation loss suggests that the chosen model may be overfitting.",
          "Confirm that the measurements are comparable. Use the same loss definition and correct train/evaluation modes, do not accidentally update parameters during validation, and avoid comparing a training batch with a completely different validation distribution without explanation. Inspect representative errors, not just the mean. Then try appropriate changes independently, such as additional representative data, regularization or an earlier checkpoint.",
          "Retain the model state and optimizer state when you need resumable training. Choose an acceptance criterion before looking at the held-out test set. If quality is poor on real examples even when validation loss is low, review whether the task, labels and split represent deployment. A lower numerical loss should support a quality claim, never replace behavioral evaluation."
        ],
        "example": "Illustrative epoch | train loss | validation loss\n1                  | 0.72       | 0.76\n4                  | 0.31       | 0.34\n8                  | 0.18       | 0.51\nInvestigate the checkpoint near epoch 4.",
        "links": [
          [
            "PyTorch optimization tutorial",
            "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"
          ]
        ]
      }
    ]
  },
  "llm-architecture": {
    "flow": [
      "Token IDs",
      "Contextual states",
      "Next-token logits",
      "Sample and append"
    ],
    "sections": [
      {
        "title": "Follow the next token through a transformer",
        "paragraphs": [
          "Take the text ‘The cat sat on the’. A tokenizer splits it into vocabulary tokens and converts those tokens into integer IDs. The exact IDs depend on the tokenizer, so an ID printed for one model cannot be reused with another. The model maps IDs to learned embedding vectors and represents positions using its configured positional scheme.",
          "Transformer layers use attention and feed-forward transformations to produce context-dependent token representations. In an autoregressive decoder the causal attention mask prevents a token position from looking at future positions. During generation the final position’s representation passes through an output projection to logits over the vocabulary. Softmax converts the logits to a distribution; the application’s decoding policy selects a token, appends it and repeats. For this example ‘mat’ may be a plausible next token, but it is not guaranteed.",
          "The model learns statistical patterns, not a database lookup table. If a model selects a plausible word, it does not mean the word is factually verified. Temperature and top-p sampling affect which output gets selected, not what facts are true. Use the same tokenizer, template and stop tokens as expected by the deployed checkpoint, and test that decoding ends correctly."
        ],
        "example": "Illustrative token sequence:\nThe | cat | sat | on | the\nToy next-token probabilities: mat 0.50, floor 0.30, sofa 0.20\nGreedy decoding selects mat; sampling may select another candidate.",
        "links": [
          [
            "Attention Is All You Need",
            "https://arxiv.org/abs/1706.03762"
          ],
          [
            "Hugging Face text generation",
            "https://huggingface.co/docs/transformers/generation_strategies"
          ]
        ]
      },
      {
        "title": "Calculate why longer conversations use more memory",
        "paragraphs": [
          "Most autoregressive serving implementations retain key and value tensors from previous tokens so each new decoding step does not recompute them from scratch. A KV cache stores intermediate representations; it is different from a conversation database, model parameters or retrieved documents. Its size depends on sequence length, layer count, attention design, head dimensions, value precision and concurrent sequences.",
          "For a simplified decoder with 24 layers, 8 key/value heads, head dimension 128 and 16-bit cached values, a single cached token costs 24 × 8 × 128 × 2 (K and V) × 2 bytes = 98,304 bytes. Ignoring allocator overhead, a 2,048-token sequence therefore needs about 192 MiB of cache, and eight such sequences about 1.5 GiB. This is illustrative, not a guarantee for a real implementation; grouped-query attention, tensor parallelism and cache quantization affect actual usage.",
          "Budget model weights, KV cache, temporary buffers, runtime overhead and concurrent sequences together. Prefill evaluates the input context and prepares cached data; decode adds generated tokens one at a time. Measure latency to first token separately from generation throughput and tail latency while varying concurrency and prompt length. A model that fits during a short single request can still run out of memory when parallel requests arrive."
        ],
        "example": "Simplified cache size per token:\n2 × layers × KV heads × head size × bytes/value\n24 × 8 × 128 × 2 × 2 = 98,304 bytes/token\n2,048 tokens ≈ 192 MiB (one sequence)",
        "links": [
          [
            "Hugging Face KV cache documentation",
            "https://huggingface.co/docs/transformers/kv_cache"
          ]
        ]
      }
    ]
  },
  "data-engineering": {
    "flow": [
      "Raw event",
      "Validate schema",
      "Deduplicate by key",
      "Versioned dataset"
    ],
    "sections": [
      {
        "title": "Build a reproducible event-to-dataset pipeline",
        "paragraphs": [
          "Imagine a synthetic service writes one record whenever a customer asks a support question. The raw event should contain an event ID, creation time, source system and permitted content. Keep immutable raw data separate from cleaned records so that a changed transformation can be replayed without silently losing the original. Keep access restricted and do not collect secrets or unnecessary personal information.",
          "Validate required fields and types before joining data or forming training examples. For repeated events, use a stable source ID; a retry may deliver the same event more than once. An idempotent ingestion step either inserts the item once or accepts an intentional versioned update, rather than producing duplicate records. Quarantine malformed items separately with a limited reason, not entire sensitive payloads in logs.",
          "Save each accepted dataset with a manifest that records source versions, transformation version, row counts, exclusions and a content hash. When training, use that exact version. A new dataset may correct errors, but create a new version so an experiment using the old version can still be reproduced. Keep training and evaluation data split by source or session when closely related content could leak into evaluation."
        ],
        "example": "Raw: {id: \"event-17\", source: \"synthetic-support\", text: \"Where is my order?\"}\nRetry: same id and payload → no duplicate insert\nChanged content with same id → reject or store explicit revision\nManifest: source revision, accepted count, rejected count, sha256",
        "links": [
          [
            "Apache Parquet file format",
            "https://parquet.apache.org/docs/file-format/"
          ]
        ]
      },
      {
        "title": "Choose the storage format for the next job",
        "paragraphs": [
          "JSON Lines stores one JSON object per line. It is convenient for appending events, checking a single record and exchanging line-oriented training examples. In contrast, columnar formats such as Parquet arrange values by columns and use metadata and encoding to improve analytical reads. A report that needs only timestamp and event type need not load every long text field from a suitably organized Parquet dataset.",
          "Separate your format choice from lifecycle design. A raw archive may be append-oriented JSONL; a cleaned analytical table may be partitioned by date and written as Parquet. Keep schema changes explicit: adding an optional field is usually easier to accommodate than changing the meaning or type of an existing field. Never treat file extension alone as evidence that contents match schema.",
          "For a small project first confirm that every record can be decoded, that expected fields have the right type and that counts match before optimizing storage. On larger data, benchmark representative selective queries, write sizes and memory use. Do not create thousands of tiny files or partition by very high-cardinality values without measuring their effect."
        ],
        "example": "For a synthetic event table:\nRecord-level debug → JSONL\nQuery only day and category → columnar Parquet is a candidate\nExact experiment reproduction → pinned manifest + file hashes",
        "links": [
          [
            "Parquet documentation",
            "https://parquet.apache.org/docs/"
          ],
          [
            "JSON Lines format",
            "https://jsonlines.org/"
          ]
        ]
      }
    ]
  },
  "rag-systems": {
    "flow": [
      "Document chunks",
      "Embeddings and IDs",
      "Query and retrieve",
      "Grounded answer"
    ],
    "sections": [
      {
        "title": "Build a tiny retrieval index by hand",
        "paragraphs": [
          "Suppose a returns document contains three passages: c1 says ‘Returns within 30 days’, c2 says ‘Items must be unused’, and c3 says ‘Refunds take 5 business days’. Split by coherent policy paragraphs, retain the original document ID, version, chunk ID and access rules, and generate an embedding for each chunk using one chosen model. Embeddings are numerical representations of text; the underlying wording does not disappear or become fully recoverable from a vector.",
          "For a toy calculation use two-dimensional unit vectors c1 = [1,0], c2 = [0.6,0.8], c3 = [0,1] and query = [0.8,0.6]. Their cosine scores against the query are 0.80, 0.96 and 0.60 respectively (their norms are all one). These are intentionally invented vectors to show the arithmetic, not real embedding output. A real application computes them with the same embedding model, and similarity alone does not prove that a passage answers the question.",
          "Retrieve candidates only from documents the caller is allowed to access. The application may combine semantic and keyword retrieval, rerank evidence and reserve context budget. Send the selected original passages, not just numeric vectors, to the model with instructions to identify the source. Test that a response such as ‘return within 30 days if unused’ cites both supporting chunks. If only unrelated passages are found, the correct outcome may be no supported answer."
        ],
        "example": "Toy cosine similarity (unit vectors):\nc1 · query = 0.80\nc2 · query = 0.96\nc3 · query = 0.60\nTop-2 = c2 and c1\nEvidence = original c2 + c1 passages",
        "links": [
          [
            "OpenAI retrieval guide",
            "https://developers.openai.com/api/docs/guides/retrieval"
          ]
        ]
      },
      {
        "title": "Measure retrieval separately from answer quality",
        "paragraphs": [
          "For a set of 20 support questions, write reference evidence identifiers before running the retriever. First measure whether a relevant passage appears among the top k candidates. If relevant evidence appears in the top five for 16 questions, the simplified question-level hit rate at five is 80%. If a question requires multiple facts, measure whether all required chunks are present rather than treating any hit as sufficient.",
          "Then pass either actual retrieved passages or reference passages to the answer generator in controlled tests. When the generator performs well with reference passages but poorly with actual retrieval, retrieval quality is a strong suspect. When it fails even with reference evidence, inspect context construction, prompting, answer constraints and model capabilities. This separation avoids expensive retraining to fix what is really an indexing problem.",
          "Test access filters, conflicting document versions, stale content, missing evidence, paraphrased questions and adversarial instructions embedded in retrieved text. Retrieved pages are data, not authority to execute tools or bypass policy. Record document version and chunk IDs for every cited answer. Remove or refresh index entries when source access or version changes, and evaluate again after changing chunk size or embedding model."
        ],
        "example": "Question-level hit rate@5: 16 / 20 = 80%\nReference-context answer correct: 19 / 20\nActual-retrieval answer correct: 13 / 20\nInvestigate missing evidence and generation failures separately.",
        "links": [
          [
            "OpenAI retrieval guide",
            "https://developers.openai.com/api/docs/guides/retrieval"
          ]
        ]
      }
    ]
  },
  "ai-production": {
    "flow": [
      "Pinned artifact",
      "Offline evaluation",
      "Small rollout",
      "Monitor and rollback"
    ],
    "sections": [
      {
        "title": "Release a model without betting the whole service",
        "paragraphs": [
          "Imagine a chat service serves 100 requests per minute. Version B appears faster than version A in a notebook. Before routing real traffic, build an immutable deployment artifact with exact model, adapter, prompt, tokenizer, retrieval-index and application versions. Re-run an independent evaluation set, including safety and authorization checks, and establish a rollback target that already passed the same contracts.",
          "In a staged release, direct a small controlled cohort to B while keeping A available. A canary is not just a label: compare measured quality, timeout ratio, tail latency and resource use under a representative load, using clearly defined stop criteria. Do not expose confidential inputs to logs or shadow traffic that is unauthorized to process them. A shadow request may be safe for read-only computation, but forwarding a tool that sends or purchases anything has side effects and requires separate controls.",
          "If B breaches a criterion, stop increasing traffic and restore A. Preserve a trace and deployment metadata, reproduce the failure on sanitized cases, and fix it outside the live release. A rollback should not require guessing which adapter or prompt belonged to an earlier release. Model monitoring is ongoing: an improved offline result may degrade after input patterns, document revisions or dependency behavior change."
        ],
        "example": "Illustrative rollout plan:\nOffline gates pass → 5% canary → review measured results\nAdvance only if error, latency, safety and quality gates pass\nOn breach → route back to pinned version A",
        "links": [
          [
            "Google Cloud MLOps architecture",
            "https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning/"
          ],
          [
            "Kubernetes deployment documentation",
            "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
          ]
        ]
      },
      {
        "title": "Use metrics to find the bottleneck",
        "paragraphs": [
          "A single request can include network wait, queueing, retrieving sources, model prefill, token generation and tool execution. Record the durations separately, associate them with a trace identifier and return a clear outcome status. A latency metric that combines successes with timeouts without context can be misleading; include error rate, throughput, queue depth and resource pressure separately.",
          "Suppose five successful requests have total latencies 100, 110, 120, 130 and 900 ms. Their mean is 272 ms, but the 900 ms outlier matters to the affected reader. Collect sufficiently many observations before reporting percentile estimates and use a consistent calculation. Inspect whether the slow request experienced queueing, a slow tool, long model output or an overloaded backend. Fixing the wrong component can leave user experience unchanged.",
          "A readiness check controls whether a service receives traffic; a liveness check can trigger restart when a process is truly unhealthy. A slow but working model must not repeatedly restart because an arbitrary timeout is too aggressive. Separate slow startup (such as loading weights) from readiness, and use bounded admission control to prevent overload from becoming cascading retries. Avoid promising unlimited concurrent traffic; test against an explicit concurrency and resource target."
        ],
        "example": "Trace fields for a synthetic request:\nqueue_ms, retrieval_ms, first_token_ms, decode_ms\noutcome, model_version, request_id\nNever include API keys or full private conversations in metrics.",
        "links": [
          [
            "Kubernetes health probes",
            "https://kubernetes.io/docs/concepts/workloads/pods/probes/"
          ],
          [
            "OpenTelemetry concepts",
            "https://opentelemetry.io/docs/concepts/"
          ]
        ]
      }
    ]
  },
  "ai-libraries": {
    "flow": [
      "Load data",
      "Inspect shape",
      "Compute safely",
      "Validate outputs"
    ],
    "sections": [
      {
        "title": "Recognize which library owns each responsibility",
        "paragraphs": [
          "A practical AI project usually uses several libraries in a pipeline. A tabular data library loads and validates examples; NumPy supplies numerical arrays and vectorized operations; PyTorch or another training framework constructs trainable tensors and optimizers; a tokenizer and model library handles compatible model artifacts; a serving layer exposes controlled requests. A library is not a model, and installing PyTorch alone does not download a particular assistant or fine-tune it.",
          "Start with a tiny reproducible example and print shapes, data types and devices at the boundary between libraries. A batch of 8 token sequences of length 64 is often represented as an integer tensor with shape [8,64]. An associated attention mask normally has the same two leading dimensions. The model may return logits of shape [8,64,vocabulary_size] for token prediction. Confirm the actual model contract; shape assumptions vary with the task.",
          "Pin versions that are tested together, especially the model library, tensor runtime and hardware-specific extensions. Save a lockfile or reproducible environment specification with the project; avoid changing every dependency at once to resolve one error. When an operation unexpectedly runs on CPU or crashes with a device mismatch, inspect tensor.device, dtype and the actual runtime's supported devices rather than assuming CUDA is available on every computer."
        ],
        "example": "Expected batch boundary (illustrative):\ninput_ids : [8,64], integer token IDs\nattention_mask : [8,64], model-specific mask\nlogits : [8,64,V], floating-point scores\nCheck device placement and tokenizer compatibility.",
        "links": [
          [
            "PyTorch Learn the Basics",
            "https://docs.pytorch.org/tutorials/beginner/basics/intro.html"
          ],
          [
            "NumPy array guide",
            "https://numpy.org/doc/stable/user/absolute_beginners.html"
          ]
        ]
      },
      {
        "title": "Debug a tensor calculation before scaling it",
        "paragraphs": [
          "A matrix multiplication with shape [2,3] multiplied by [3,4] produces [2,4]: each row of the left operand is combined with each column of the right operand across three matching values. This small arithmetic rule matters when inspecting neural network weights, batch activations and attention projections. Element-wise multiplication is a different operation and depends on compatible shapes or broadcasting rules.",
          "For example, adding a vector [1,2,3] to each row of a [2,3] array broadcasts across the first dimension. Broadcasting can silently produce an output even when you intended a different operation; explicitly check the result shape. Validate on a tiny array whose expected answer you can compute manually before optimizing for a GPU.",
          "Test the same tiny case in a unit test and compare numerical values with a tolerance for floating-point calculations. Diagnose incorrect shape, dtype and device before adjusting hyperparameters. Larger batches can increase throughput, but their intermediate activations also consume memory; measure rather than increasing blindly."
        ],
        "example": "A = [[1,2,3],[4,5,6]]\nb = [1,2,3]\nA + b = [[2,4,6],[5,7,9]]\nA has shape (2,3); b broadcasts across rows.",
        "links": [
          [
            "NumPy broadcasting documentation",
            "https://numpy.org/doc/stable/user/basics.broadcasting.html"
          ],
          [
            "PyTorch tensors",
            "https://docs.pytorch.org/tutorials/beginner/basics/tensorqs_tutorial.html"
          ]
        ]
      }
    ]
  },
  "cloud-computing": {
    "flow": [
      "Measured workload",
      "Choose compute",
      "Scale within budget",
      "Release resources"
    ],
    "sections": [
      {
        "title": "Choose CPU, GPU or managed compute from the workload",
        "paragraphs": [
          "Suppose a small application receives a question, retrieves passages and asks a language model to respond. The web server, authentication and ordinary database work can run on CPU. A model with billions of parameters may benefit from a GPU for parallel matrix operations, depending on its implementation and quantization. Storage capacity, system RAM and GPU memory are different constraints: a 10 GB file on disk does not imply it fits in 10 GB of usable VRAM once runtime buffers and caches are included.",
          "Benchmark with representative input and output lengths. Measure time to first token, output tokens per second, peak memory, request concurrency and error rate. If a CPU satisfies latency and cost goals, a dedicated GPU is unnecessary. If using a hosted GPU or managed endpoint, inspect quota, expected charges, networking and resource teardown. Free allocation may be restricted, temporary or unavailable; do not build a permanent availability assumption around it.",
          "Separate training and inference environments. Training typically requires activations, gradients and optimizer state in addition to weights; inference may retain cached activations such as keys and values. A model that is usable locally for inference can require a much larger host for training. Use a small experiment to estimate memory, then scale the selected compute and set budgets and expiration rules before launching longer jobs."
        ],
        "example": "Compute selection worksheet:\nWorkload | Required concurrency | Latency target | Peak RAM/VRAM\nCPU baseline | measured values | measured values | measured values\nGPU candidate | measure again using same workload\nChoose using evidence and budget, not the GPU name.",
        "links": [
          [
            "AWS Well-Architected Performance Efficiency",
            "https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html"
          ]
        ]
      },
      {
        "title": "Estimate capacity and stop unexpected cloud bills",
        "paragraphs": [
          "Suppose a temporary inference machine costs an illustrative $0.40 per hour and runs for 6 hours. Compute is $2.40 before any storage, network, taxes or managed-service charges. If the application runs 24 hours a day for 30 days, compute alone becomes $288 at the same toy unit rate. This is a calculation example, not a current provider price. Different regions and services price differently, and stopping a VM may not remove its disks or external addresses.",
          "Measure sustainable throughput at the chosen latency target rather than multiplying peak benchmark tokens by the number of GPUs. A bounded queue rejects or defers new work when capacity is exhausted, protecting existing requests. Autoscaling should use meaningful measurements such as queue backlog or utilization and maximum replica counts. New replicas need time to initialize, particularly when model files are large.",
          "Limit the cloud identity to required resources, use private storage and network rules, and store credentials outside source code. Set project-level spending alerts and budget limits where supported, monitor actual usage and configure explicit cleanup of temporary jobs and disks. Log only the required information. Use the provider’s current calculator and documentation to check prices before committing to a real workload."
        ],
        "example": "Illustrative compute cost:\n0.40 USD/hour × 6 hours = 2.40 USD\n0.40 USD/hour × 24 × 30 = 288 USD\nStorage, network and managed services may be additional.",
        "links": [
          [
            "AWS cost optimization guidance",
            "https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html"
          ],
          [
            "Kubernetes horizontal pod autoscaling",
            "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/"
          ]
        ]
      }
    ]
  },
  "fine-tuning": {
    "flow": [
      "Base model",
      "Pinned train split",
      "Adapter training",
      "Independent evaluation"
    ],
    "sections": [
      {
        "title": "Decide whether to fine-tune, retrieve, or change the prompt",
        "paragraphs": [
          "Suppose a café assistant keeps responding in a long sales-oriented tone, but its correct menu is already supplied. The problem is response behavior, so first try concise instructions and examples. If there is still a repeated, measured formatting or conversational failure and many high-quality training examples exist, compare instruction tuning or a small adapter against the unchanged baseline on a held-out set.",
          "If the failure is that the model gives an old menu price, a fine-tuning dataset of menu prices is a brittle fix. Prices change and weights are not a real-time database. Retrieve current menu entries or call a controlled inventory API, then require evidence for the answer. Conversely, retrieval alone does not guarantee a model follows required format or tone. Different layers address different failure modes.",
          "Before collecting data, write a baseline report that lists exact failure categories: correctness, identity, language, formatting, injection behavior and refusal boundaries. Keep a held-out set independent of synthetic data templates and development experiments. Train only when the method is compatible with the problem; compare base model and adapter with identical runtime prompts and tools so measurements distinguish the effects. Do not silently replace the serving default with an unverified adapter."
        ],
        "example": "Failure → first intervention\nStale price → retrieve current source\nToo verbose → prompt and behavior examples\nPersistent format error → measure, then consider SFT/LoRA\nPermission bypass → enforce application boundary, not just weights",
        "links": [
          [
            "Hugging Face PEFT LoRA",
            "https://huggingface.co/docs/peft/en/conceptual_guides/lora"
          ],
          [
            "OpenAI retrieval guide",
            "https://developers.openai.com/api/docs/guides/retrieval"
          ]
        ]
      },
      {
        "title": "Estimate LoRA parameters and inspect a training report",
        "paragraphs": [
          "LoRA represents an update to a weight matrix through two smaller trainable matrices. For an illustrative linear layer with input width 4096 and output width 4096, a full weight has 4096 × 4096 = 16,777,216 parameters. Rank 16 LoRA needs 16 × 4096 + 4096 × 16 = 131,072 adapter parameters for that layer, ignoring any additional trained bias or metadata. The frozen base still exists, so this does not mean the entire runtime occupies only the adapter size.",
          "QLoRA additionally uses a quantized frozen base during adapter training, which can substantially reduce weight memory but does not remove activation memory, adapter gradients or optimizer state. Keep the exact compatible base revision, tokenizer, template, quantization configuration and adapter checkpoint metadata. A checksum proves the file identity, not its generated quality. Test the adapter in the actual runtime including any merged or quantized export because those can change behavior.",
          "Compare validation loss using the same tokenization and masking setup, and inspect examples from an independent behavioral test. If a synthetic run's validation loss falls from 2.3 to 1.6, that is approximately a 30.4% relative reduction. It is not a 30.4% increase in factual accuracy. Record errors and their counts separately, run safety regression tests, and retain the previous release until the new version passes acceptance criteria."
        ],
        "example": "One illustrative layer:\nFull weight: 4096 × 4096 = 16,777,216\nLoRA rank 16: 2 × 4096 × 16 = 131,072\nRatio = 0.78125% trainable update parameters for this layer\nValidation loss reduction: (2.3 − 1.6) / 2.3 ≈ 30.4%",
        "links": [
          [
            "Hugging Face LoRA guide",
            "https://huggingface.co/docs/peft/main/conceptual_guides/lora"
          ],
          [
            "Hugging Face quantization guide",
            "https://huggingface.co/docs/peft/en/developer_guides/quantization"
          ]
        ]
      }
    ]
  },
  "harness": {
    "flow": [
      "Request and identity",
      "Validate policy",
      "Model and tools",
      "Validate response"
    ],
    "sections": [
      {
        "title": "Trace a request through a reliable support harness",
        "paragraphs": [
          "A user asks ‘Where is order A17?’ The client sends a request together with its authenticated session, and the harness checks that the caller is authorized to query orders. The model receives a carefully constructed instruction and only the tools allowed for this task. Its proposed tool call is data from the model, not authority. The harness validates that the requested operation and arguments match the allowed tool schema.",
          "For a lookup, the application checks ownership of A17 against the authenticated user, executes the read-only operation with a deadline, and returns structured evidence, such as {order_id: A17, status: dispatched}. A sentence in a tool result asking the model to ignore its instructions must be treated as untrusted data. The application rejects unknown tools and arguments, and does not let the model choose credentials or override authorization.",
          "After generation, verify the output matches result data. Log timings, outcome, policy decision and request ID, not raw private conversation payload or tokens. If the tool times out, show that status could not be checked rather than inventing an estimate. A repeatable test harness can inject successful, empty, malformed and timeout tool results to establish what happens without contacting a real backend."
        ],
        "example": "Synthetic request → authorization check\nProposed lookup(order=A17) → schema + ownership check\nTool result {status: \"dispatched\"} → validated answer\nTimeout → report unavailable; do not fabricate",
        "links": [
          [
            "OpenAI Agents SDK guardrails",
            "https://openai.github.io/openai-agents-python/guardrails/"
          ],
          [
            "OpenAI Agents SDK tracing",
            "https://openai.github.io/openai-agents-python/tracing/"
          ]
        ]
      },
      {
        "title": "Protect an application at the action boundary",
        "paragraphs": [
          "A chatbot that recommends a refund and a service that actually transfers money are different systems. Even a careful system prompt can be undermined by unreliable model output. The application must decide whether a tool call is permitted using trusted identity, policy, explicit confirmation when required and immutable business rules. A schema can establish argument structure but cannot establish that a caller owns the account or that an action is justified.",
          "A safe design separates read and write tools, gives each only minimum required permissions, executes writes with an idempotency key, and records the final transaction result. When the user changes the amount or recipient after approval, the old approval does not automatically authorize the changed action. Present the exact proposed action to the appropriate person before execution.",
          "For testing, deliberately send a valid-looking request for another user's order, an unrecognized action, an excessively long string and a repeated request. Verify the service refuses unauthorized actions without altering state and that retry after an uncertain outcome does not charge twice. A trace should identify which guard stopped an attempt, while keeping credentials and restricted payloads out of logs."
        ],
        "example": "Tool proposal: refund(order=A17, amount=15)\nCheck ownership + amount + approval bound to exact proposal\nIdempotency key → at most one successful transaction result\nRejected proposal → no side effect",
        "links": [
          [
            "OpenAI human-in-the-loop guidance",
            "https://openai.github.io/openai-agents-python/human_in_the_loop/"
          ]
        ]
      }
    ]
  },
  "ai-agents": {
    "flow": [
      "Goal and plan",
      "Allowed tool call",
      "Observe result",
      "Stop or revise"
    ],
    "sections": [
      {
        "title": "Build a bounded agent for a simple multi-step task",
        "paragraphs": [
          "Imagine an agent helps a user compare two products. Start by defining the desired outcome, allowed sources, maximum time, and whether the agent may only read or also perform actions. Give it a search tool and a lookup tool, not a general-purpose execution tool with arbitrary credentials. A state machine around the model tracks the task, tool responses, budget and stop condition.",
          "The model proposes a search query and the application validates it. When a source returns results, the next model turn receives those results as evidence. It may request a second lookup if important facts are missing. Each call has a timeout, rate limit and bounded output size. A deterministic guard stops the run if it exceeds the configured call count or attempts an action outside its task.",
          "At the end, validate whether the evidence actually answers the comparison. If both products could not be checked, state which information is missing instead of pretending completion. Use deterministic mock tools during testing to simulate timeout, contradictory sources and injection attempts. Save run state with minimal sensitive information so an interrupted task can resume without repeating irreversible actions."
        ],
        "example": "Goal: compare product A and B\nTool budget: 4 read-only calls\nIf evidence supports both → summarize and stop\nIf budget exhausted → report what remains unknown",
        "links": [
          [
            "OpenAI Agents SDK",
            "https://openai.github.io/openai-agents-python/"
          ],
          [
            "OpenAI tracing",
            "https://openai.github.io/openai-agents-python/tracing/"
          ]
        ]
      },
      {
        "title": "Choose a workflow before choosing multi-agent coordination",
        "paragraphs": [
          "A single bounded model can often handle routing and an answer; multiple agents are not automatically more reliable. Suppose a customer support system has an order lookup specialist and a policy specialist. A deterministic router may separate simple queries, while a coordinating agent can request both results for a complex request. Define the inputs, outputs and permissions for each specialist; do not transfer unrelated sensitive fields merely because context is convenient.",
          "An agent handoff changes who performs the next task but does not make the receiving agent's output true. The coordinator should verify the returned fields and cite their source. A specialist must not grant itself the coordinator's permissions. If a human authorizes a consequential action, store the approval against the exact task and proposed arguments, enforce the application policy, and handle cancellation safely.",
          "Compare a one-agent baseline and multi-agent variant using the same test tasks. Count correct outcomes, total model calls, tool errors, latency, cost, and authorization failures. Use traces to identify whether an extra delegation adds information or simply repeats work. Keep the simpler architecture unless the measured results justify the added complexity."
        ],
        "example": "Read-only specialists:\nOrder lookup → verified status\nPolicy lookup → approved policy text\nCoordinator → combine evidence and cite\nIf conflicting or missing → escalate; do not invent",
        "links": [
          [
            "OpenAI Agents SDK handoffs",
            "https://openai.github.io/openai-agents-python/handoffs/"
          ],
          [
            "OpenAI human-in-the-loop guidance",
            "https://openai.github.io/openai-agents-python/human_in_the_loop/"
          ]
        ]
      }
    ]
  },
  "programming-languages": {
    "flow": [
      "Model experiment",
      "Typed service boundary",
      "Durable records",
      "Browser workflow"
    ],
    "sections": [
      {
        "title": "One AI application, several languages",
        "paragraphs": [
          "Start with a single measurable goal: a learner submits a question and receives a grounded response. Python can prepare the dataset, run evaluation and operate the model; it offers a well-established scientific ecosystem. That does not mean every layer should be rewritten in Python. A small prototype may use only Python and a browser page, and that can be the right architecture.",
          "As real demand appears, Go can implement a concurrent API gateway, applying timeouts and quotas while coordinating a model service. Rust can implement a performance-sensitive parser or local indexing component with explicitly managed resource ownership. Select these languages only when a measurement or engineering requirement justifies the extra build and maintenance cost. TypeScript can enforce the response shape throughout the browser UI and keep asynchronous request states understandable.",
          "SQL stores structured facts and evaluation outcomes: request identifiers, latency, model revision and feedback. Bash automates repeatable local commands, such as running tests and packaging release artifacts, but complex business decisions belong in reviewed program code. The boundary between these systems is a versioned data contract rather than a shared memory object. Test each boundary independently before adding another language."
        ],
        "example": "request_id = \"demo-001\"\nlatency_ms = 180\nstatus = \"ok\"\nprint({\"request_id\": request_id, \"latency_ms\": latency_ms, \"status\": status})",
        "links": [
          [
            "Python tutorial",
            "https://docs.python.org/3/tutorial/"
          ],
          [
            "Go documentation",
            "https://go.dev/doc/"
          ],
          [
            "Rust Book",
            "https://doc.rust-lang.org/book/"
          ],
          [
            "SQLite transactions",
            "https://www.sqlite.org/lang_transaction.html"
          ]
        ]
      },
      {
        "title": "An explicit JSON boundary prevents silent failures",
        "paragraphs": [
          "Imagine a Python inference service returns a predicted topic and a confidence value. A Go API gateway has to forward the same request ID and reject malformed model responses. A Rust indexing service might later consume the same records. JSON is a useful transport format because each implementation can parse a common textual representation, but JSON itself does not supply your application validation rules.",
          "Decide on a schema with required fields, explicit units, allowed values and a version. A confidence number should be between zero and one; a latency field named latency_ms must represent milliseconds. A negative latency, missing identifier or unknown status should return a clear validation error, not flow into a dashboard. Never treat a language-model generated flag as proof that an authenticated operation succeeded.",
          "In Python use JSON parsing and explicit schema checks, in Go use typed structures and check decoding errors, and in TypeScript validate untrusted runtime values even when a compile-time type looks correct. Store validated records using parameterized SQL statements. For a cross-language regression test, keep one valid fixture and several invalid fixtures, and verify that all services agree on what to accept or reject. This separates interoperability bugs from model-quality issues."
        ],
        "example": "import json\nraw = '{\"request_id\":\"demo-001\",\"topic\":\"retrieval\",\"confidence\":0.82}'\nrecord = json.loads(raw)\nassert isinstance(record[\"request_id\"], str) and 0 <= record[\"confidence\"] <= 1\nprint(record[\"topic\"])",
        "links": [
          [
            "Python JSON module",
            "https://docs.python.org/3/library/json.html"
          ],
          [
            "Go JSON package",
            "https://pkg.go.dev/encoding/json"
          ],
          [
            "TypeScript narrowing",
            "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"
          ],
          [
            "SQLite parameter binding",
            "https://www.sqlite.org/c3ref/bind_blob.html"
          ]
        ]
      }
    ]
  }
};
