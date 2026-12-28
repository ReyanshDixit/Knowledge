window.knowledgeFlowDiagramSpecs = {
  "ai-foundations": {
    "0-5": {
      "title": "From a vague goal to a testable task",
      "caption": "Example: a customer asks where an order is. Define observable success, trust boundaries and a fallback before selecting an AI model.",
      "edges": [
        {
          "from": "goal",
          "to": "input",
          "kind": "normal"
        },
        {
          "from": "input",
          "to": "truth",
          "kind": "normal"
        },
        {
          "from": "truth",
          "to": "measure",
          "kind": "normal"
        },
        {
          "from": "measure",
          "to": "choice",
          "kind": "normal"
        },
        {
          "from": "choice",
          "to": "test",
          "kind": "normal"
        },
        {
          "from": "test",
          "to": "ready",
          "label": "Requirements met",
          "kind": "conditional"
        },
        {
          "from": "test",
          "to": "revise",
          "label": "Failure",
          "kind": "conditional"
        },
        {
          "from": "revise",
          "to": "choice",
          "label": "Retest",
          "kind": "feedback"
        }
      ],
      "lanes": [
        {
          "label": "Specify",
          "nodes": [
            {
              "id": "goal",
              "label": "User goal",
              "detail": "Describe the outcome: retrieve the current status of an order the caller is allowed to view.",
              "tone": "input"
            },
            {
              "id": "input",
              "label": "Allowed inputs",
              "detail": "Define the caller identity, order reference and information available at request time.",
              "tone": "process"
            },
            {
              "id": "truth",
              "label": "Source of truth",
              "detail": "Use the authenticated order service rather than a model’s remembered estimate.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Set acceptance",
          "nodes": [
            {
              "id": "measure",
              "label": "Success check",
              "detail": "Specify correctness, coverage, latency and no unauthorized order disclosure.",
              "tone": "process"
            },
            {
              "id": "choice",
              "label": "Choose a method",
              "detail": "Compare a deterministic API lookup against model-assisted intent parsing; use the simplest sufficient method.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Validate",
          "nodes": [
            {
              "id": "test",
              "label": "Test edge cases",
              "detail": "Exercise valid orders, missing records, unavailable service and unauthorized access.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "revise",
              "label": "Revise the design",
              "detail": "If any required behavior fails, improve the contract or implementation, not the test answers.",
              "tone": "process"
            },
            {
              "id": "ready",
              "label": "Accept the task",
              "detail": "Proceed only when the defined requirements are supported by observed evidence.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "1-2": {
      "title": "Two ways to explore the same graph",
      "caption": "BFS and DFS can use the same graph and visited-state policy; choosing the frontier operation changes the order of exploration.",
      "edges": [
        {
          "from": "start",
          "to": "bfs",
          "label": "Breadth-first",
          "kind": "normal"
        },
        {
          "from": "start",
          "to": "dfs",
          "label": "Depth-first",
          "kind": "normal"
        },
        {
          "from": "bfs",
          "to": "pop",
          "kind": "normal"
        },
        {
          "from": "dfs",
          "to": "pop",
          "kind": "normal"
        },
        {
          "from": "pop",
          "to": "check",
          "kind": "normal"
        },
        {
          "from": "check",
          "to": "path",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "check",
          "to": "expand",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "expand",
          "to": "empty",
          "kind": "normal"
        },
        {
          "from": "empty",
          "to": "pop",
          "label": "No",
          "kind": "feedback"
        },
        {
          "from": "empty",
          "to": "none",
          "label": "Yes",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Search start",
          "nodes": [
            {
              "id": "start",
              "label": "Start state",
              "detail": "Record the starting graph node and initialize the frontier.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Frontier choice",
          "nodes": [
            {
              "id": "bfs",
              "label": "FIFO queue",
              "detail": "BFS removes the oldest frontier state first, exploring by depth.",
              "tone": "process"
            },
            {
              "id": "dfs",
              "label": "LIFO stack",
              "detail": "DFS removes the newest frontier state first, exploring one branch deeply.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Visit",
          "nodes": [
            {
              "id": "pop",
              "label": "Take next state",
              "detail": "Remove a candidate according to the chosen frontier policy; if the goal is reached, return its path.",
              "tone": "process"
            },
            {
              "id": "check",
              "label": "Goal reached?",
              "detail": "For an unweighted graph, a correctly implemented BFS finds a minimum-edge path; DFS may return a longer one.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Expansion",
          "nodes": [
            {
              "id": "expand",
              "label": "Add unvisited neighbors",
              "detail": "Record predecessors and mark discovered states to avoid repeating cycles.",
              "tone": "process"
            },
            {
              "id": "empty",
              "label": "Frontier empty?",
              "detail": "If candidates remain, continue; otherwise the finite reachable search space is exhausted.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "path",
              "label": "Return path",
              "detail": "Reconstruct the route from predecessors.",
              "tone": "output"
            },
            {
              "id": "none",
              "label": "No reachable goal",
              "detail": "Report failure; for unbounded graphs an explicit search limit may be necessary.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "1-3": {
      "title": "A* chooses the cheapest estimated route",
      "caption": "A* balances measured path cost g with an estimate h of remaining cost. This is a finite weighted graph example, with nonnegative costs and an admissible heuristic.",
      "edges": [
        {
          "from": "init",
          "to": "select",
          "kind": "normal"
        },
        {
          "from": "select",
          "to": "goal",
          "kind": "normal"
        },
        {
          "from": "goal",
          "to": "return",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "goal",
          "to": "relax",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "relax",
          "to": "better",
          "kind": "normal"
        },
        {
          "from": "better",
          "to": "update",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "better",
          "to": "next",
          "label": "No improvement",
          "kind": "conditional"
        },
        {
          "from": "update",
          "to": "next",
          "label": "Neighbors processed",
          "kind": "normal"
        },
        {
          "from": "next",
          "to": "select",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "next",
          "to": "fail",
          "label": "No",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Search",
          "nodes": [
            {
              "id": "init",
              "label": "Initialize frontier",
              "detail": "Store the start with g = 0 and f = g + h. Use a priority queue ordered by estimated total cost.",
              "tone": "process"
            },
            {
              "id": "select",
              "label": "Take smallest f",
              "detail": "Remove the best current candidate. Ignore stale entries if a cheaper route to that node was recorded.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Goal check",
          "nodes": [
            {
              "id": "goal",
              "label": "Is this the goal?",
              "detail": "If the popped candidate is the goal, reconstruct the route under the stated optimality conditions.",
              "tone": "decision"
            },
            {
              "id": "return",
              "label": "Return least-cost path",
              "detail": "Under the assumptions, the final goal cost is optimal.",
              "tone": "output"
            }
          ]
        },
        {
          "label": "Edge relaxation",
          "nodes": [
            {
              "id": "relax",
              "label": "Check outgoing edges",
              "detail": "For each neighbor, calculate tentative g as current g plus the actual edge cost.",
              "tone": "process"
            },
            {
              "id": "better",
              "label": "Cheaper path?",
              "detail": "Compare tentative g with the best-known cost to that neighbor.",
              "tone": "decision"
            },
            {
              "id": "update",
              "label": "Update best route",
              "detail": "If cheaper, update predecessor, g and priority f. Reopen improved states where required.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Continue",
          "nodes": [
            {
              "id": "next",
              "label": "More candidates?",
              "detail": "After processing all neighbors, continue if the frontier contains reachable candidates.",
              "tone": "decision"
            },
            {
              "id": "fail",
              "label": "No route",
              "detail": "An empty frontier means no reachable goal in this finite graph.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "2-2": {
      "title": "Two ways of creating a learning signal",
      "caption": "Self-supervision derives targets from data; reinforcement learning derives feedback from actions and environment transitions.",
      "edges": [
        {
          "from": "data",
          "to": "hide",
          "kind": "normal"
        },
        {
          "from": "hide",
          "to": "predict",
          "kind": "normal"
        },
        {
          "from": "predict",
          "to": "update",
          "kind": "normal"
        },
        {
          "from": "update",
          "to": "hide",
          "label": "Next example",
          "kind": "feedback"
        },
        {
          "from": "state",
          "to": "action",
          "kind": "normal"
        },
        {
          "from": "action",
          "to": "reward",
          "kind": "normal"
        },
        {
          "from": "reward",
          "to": "policy",
          "kind": "normal"
        },
        {
          "from": "policy",
          "to": "state",
          "label": "Next decision",
          "kind": "feedback"
        }
      ],
      "lanes": [
        {
          "label": "Learning signals",
          "nodes": [
            {
              "id": "data",
              "label": "Unlabelled text",
              "detail": "Example: a sentence is already available without human category labels.",
              "tone": "input"
            },
            {
              "id": "state",
              "label": "Observe state",
              "detail": "Example: a simulated agent observes its location in a grid world.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Prepare input / action",
          "nodes": [
            {
              "id": "hide",
              "label": "Construct a target",
              "detail": "Use earlier tokens as input and the next token as the target.",
              "tone": "process"
            },
            {
              "id": "action",
              "label": "Choose action",
              "detail": "The policy selects a move, allowing exploration of alternatives.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Measure feedback",
          "nodes": [
            {
              "id": "predict",
              "label": "Predict and compare",
              "detail": "Compute a prediction distribution and training loss against the derived target.",
              "tone": "process"
            },
            {
              "id": "reward",
              "label": "Transition and reward",
              "detail": "The simulator returns the next state and feedback for the action.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Improve",
          "nodes": [
            {
              "id": "update",
              "label": "Update parameters",
              "detail": "Reduce the prediction loss using gradients; repeat with more examples.",
              "tone": "process"
            },
            {
              "id": "policy",
              "label": "Improve policy",
              "detail": "Estimate long-term reward and adjust the policy or value estimates.",
              "tone": "process"
            }
          ]
        }
      ]
    },
    "3-5": {
      "title": "The browser-to-model request path",
      "caption": "A model is one component of an AI application. Server-side boundaries remain responsible for access, tool permission and output handling.",
      "edges": [
        {
          "from": "browser",
          "to": "api",
          "kind": "normal"
        },
        {
          "from": "api",
          "to": "context",
          "label": "Valid",
          "kind": "normal"
        },
        {
          "from": "api",
          "to": "reject",
          "label": "Invalid",
          "kind": "normal"
        },
        {
          "from": "context",
          "to": "runtime",
          "kind": "normal"
        },
        {
          "from": "runtime",
          "to": "tool",
          "label": "Tool proposed",
          "kind": "normal"
        },
        {
          "from": "tool",
          "to": "context",
          "label": "Allowed result or denial",
          "kind": "feedback"
        },
        {
          "from": "runtime",
          "to": "validate",
          "label": "Answer",
          "kind": "normal"
        },
        {
          "from": "validate",
          "to": "reply",
          "label": "Valid",
          "kind": "normal"
        },
        {
          "from": "validate",
          "to": "reject",
          "label": "Invalid",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Client",
          "nodes": [
            {
              "id": "browser",
              "label": "Browser",
              "detail": "Send the user’s request with a scoped session credential. Render responses; never store model provider secrets here.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Server boundary",
          "nodes": [
            {
              "id": "api",
              "label": "Authenticate and validate",
              "detail": "Check session, payload shape, input limits and request deadline. Reject invalid requests.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Compute",
          "nodes": [
            {
              "id": "context",
              "label": "Assemble context",
              "detail": "Build the model request from allowed instructions, conversation and optional authorized retrieval.",
              "tone": "process"
            },
            {
              "id": "runtime",
              "label": "Model runtime",
              "detail": "Execute inference using an explicitly selected backend and return generated output or proposed actions.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Policy",
          "nodes": [
            {
              "id": "tool",
              "label": "Authorize tool proposal",
              "detail": "Only structured requests within the caller’s permissions may execute; return results as untrusted evidence.",
              "tone": "safety"
            },
            {
              "id": "validate",
              "label": "Validate output",
              "detail": "Check response structure, sensitive-data rules and error conditions.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "reply",
              "label": "Render response",
              "detail": "Deliver approved response events to the browser with completion or error status.",
              "tone": "output"
            },
            {
              "id": "reject",
              "label": "Safe rejection",
              "detail": "Do not call the model for unauthorized requests. Provide a bounded error without private information.",
              "tone": "safety"
            }
          ]
        }
      ]
    }
  },
  "machine-learning": {
    "0-5": {
      "title": "Learning from actions and delayed reward",
      "caption": "A tabular reinforcement-learning example: each move changes the environment and the information used for later decisions.",
      "edges": [
        {
          "from": "state",
          "to": "choose",
          "kind": "normal"
        },
        {
          "from": "choose",
          "to": "step",
          "kind": "normal"
        },
        {
          "from": "step",
          "to": "target",
          "kind": "normal"
        },
        {
          "from": "target",
          "to": "learn",
          "kind": "normal"
        },
        {
          "from": "learn",
          "to": "terminal",
          "kind": "normal"
        },
        {
          "from": "terminal",
          "to": "state",
          "label": "No: use s′",
          "kind": "feedback"
        },
        {
          "from": "terminal",
          "to": "reset",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "reset",
          "to": "state",
          "label": "Next episode",
          "kind": "feedback"
        }
      ],
      "lanes": [
        {
          "label": "Environment",
          "nodes": [
            {
              "id": "state",
              "label": "Observe state",
              "detail": "Observe state s, such as a robot position in a simulator.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Decision",
          "nodes": [
            {
              "id": "choose",
              "label": "Select action",
              "detail": "The policy chooses a move a, balancing exploration and exploitation.",
              "tone": "process"
            },
            {
              "id": "step",
              "label": "Environment step",
              "detail": "Apply the action and receive reward r, new state s′, and a terminal indicator.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Learning",
          "nodes": [
            {
              "id": "target",
              "label": "Estimate return",
              "detail": "For Q-learning, the target is r + γ max Q(s′,a′); omit the future term if terminal.",
              "tone": "process"
            },
            {
              "id": "learn",
              "label": "Update Q estimate",
              "detail": "Move Q(s,a) toward the target by a learning-rate-scaled prediction error.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Control",
          "nodes": [
            {
              "id": "terminal",
              "label": "Episode ended?",
              "detail": "Stop this episode at terminal state; otherwise carry the new state forward.",
              "tone": "decision"
            },
            {
              "id": "reset",
              "label": "Reset simulator",
              "detail": "Start another episode; evaluate a frozen policy separately from training.",
              "tone": "process"
            }
          ]
        }
      ]
    },
    "1-3": {
      "title": "Gradient descent on a linear prediction",
      "caption": "For one labelled sample, predict ŷ = wx + b, then differentiate squared error and update the parameters. In batches, average sample gradients.",
      "edges": [
        {
          "from": "sample",
          "to": "pred",
          "kind": "normal"
        },
        {
          "from": "pred",
          "to": "loss",
          "kind": "normal"
        },
        {
          "from": "loss",
          "to": "grad",
          "kind": "normal"
        },
        {
          "from": "grad",
          "to": "update",
          "kind": "normal"
        },
        {
          "from": "update",
          "to": "repeat",
          "kind": "normal"
        },
        {
          "from": "repeat",
          "to": "pred",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "repeat",
          "to": "eval",
          "label": "No",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Input",
          "nodes": [
            {
              "id": "sample",
              "label": "Input and target",
              "detail": "Use x = 2, target y = 7 as an illustrative sample. Begin with w = 1, b = 0.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Forward computation",
          "nodes": [
            {
              "id": "pred",
              "label": "Compute prediction",
              "detail": "The initial prediction is 2. The residual ŷ − y is −5.",
              "tone": "process"
            },
            {
              "id": "loss",
              "label": "Compute squared loss",
              "detail": "The sample loss is (2 − 7)² = 25.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Optimization",
          "nodes": [
            {
              "id": "grad",
              "label": "Find derivatives",
              "detail": "For this sample: ∂L/∂w = 2(−5)·2 = −20; ∂L/∂b = −10.",
              "tone": "process"
            },
            {
              "id": "update",
              "label": "Update w and b",
              "detail": "Using learning rate 0.05 yields w = 2 and b = 0.5. Update both from the old gradient.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Result",
          "nodes": [
            {
              "id": "repeat",
              "label": "More training steps?",
              "detail": "Recompute prediction with new weights, check finite loss and follow the predefined iteration budget.",
              "tone": "decision"
            },
            {
              "id": "eval",
              "label": "Evaluate held-out data",
              "detail": "Measure generalization independently. A small training loss on one example is not sufficient.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "2-4": {
      "title": "A decision tree routes one prediction",
      "caption": "This illustrates a small hypothetical trained model for equipment inspection. The thresholds are examples, not safety instructions or evidence of a validated system.",
      "edges": [
        {
          "from": "input",
          "to": "vibration",
          "kind": "normal"
        },
        {
          "from": "vibration",
          "to": "routine",
          "label": "No",
          "kind": "normal"
        },
        {
          "from": "vibration",
          "to": "temp",
          "label": "Yes",
          "kind": "normal"
        },
        {
          "from": "temp",
          "to": "inspect",
          "label": "No",
          "kind": "normal"
        },
        {
          "from": "temp",
          "to": "priority",
          "label": "Yes",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Features",
          "nodes": [
            {
              "id": "input",
              "label": "Equipment reading",
              "detail": "Two validated features arrive: vibration score and temperature.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "First split",
          "nodes": [
            {
              "id": "vibration",
              "label": "Vibration > 0.8?",
              "detail": "An internal node routes observations based on a single learned threshold.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Second split",
          "nodes": [
            {
              "id": "routine",
              "label": "Routine review",
              "detail": "This leaf returns a low model score for the illustrative population.",
              "tone": "output"
            },
            {
              "id": "temp",
              "label": "Temperature > 70?",
              "detail": "The high-vibration branch applies a second feature test to capture an interaction.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Remaining leaves",
          "nodes": [
            {
              "id": "inspect",
              "label": "Inspect",
              "detail": "This leaf emits an intermediate model score and requests a review.",
              "tone": "output"
            },
            {
              "id": "priority",
              "label": "Priority review",
              "detail": "This leaf emits a high model score; operational safety rules remain separate from this model.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "3-0": {
      "title": "K-means alternates assignment and update",
      "caption": "The objective is the sum of squared distances to cluster centroids. The number of clusters and similarity metric are selected before fitting.",
      "edges": [
        {
          "from": "input",
          "to": "init",
          "kind": "normal"
        },
        {
          "from": "init",
          "to": "assign",
          "kind": "normal"
        },
        {
          "from": "assign",
          "to": "mean",
          "kind": "normal"
        },
        {
          "from": "mean",
          "to": "loss",
          "kind": "normal"
        },
        {
          "from": "loss",
          "to": "done",
          "kind": "normal"
        },
        {
          "from": "done",
          "to": "assign",
          "label": "Continue",
          "kind": "feedback"
        },
        {
          "from": "done",
          "to": "review",
          "label": "Stop",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Prepare",
          "nodes": [
            {
              "id": "input",
              "label": "Numerical features",
              "detail": "Use scaled two-dimensional points and choose k = 2 for the illustration.",
              "tone": "input"
            },
            {
              "id": "init",
              "label": "Initialize centers",
              "detail": "Choose two initial centroids. Different initializations may lead to different results.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Iterate",
          "nodes": [
            {
              "id": "assign",
              "label": "Assign nearest center",
              "detail": "For each point, compare squared Euclidean distance and record its nearest centroid.",
              "tone": "process"
            },
            {
              "id": "mean",
              "label": "Calculate cluster means",
              "detail": "Move each centroid to the coordinate-wise mean of assigned points. Handle empty clusters explicitly.",
              "tone": "process"
            },
            {
              "id": "loss",
              "label": "Check objective",
              "detail": "Track the within-cluster sum of squared distances; valid assignment and update steps do not increase it.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Convergence",
          "nodes": [
            {
              "id": "done",
              "label": "Converged or limit?",
              "detail": "Stop when assignments or centers stabilize, or when the iteration limit is reached.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Review",
          "nodes": [
            {
              "id": "review",
              "label": "Inspect clusters",
              "detail": "Compare several initializations and examine members. Numeric cluster labels have no inherent category meaning.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "4-0": {
      "title": "Protect the final held-out test set",
      "caption": "Use independent groups or a chronological boundary when observations are related. A final test set is not a tuning dataset.",
      "edges": [
        {
          "from": "raw",
          "to": "split",
          "kind": "normal"
        },
        {
          "from": "split",
          "to": "train",
          "label": "Fit",
          "kind": "normal"
        },
        {
          "from": "split",
          "to": "validation",
          "label": "Develop",
          "kind": "normal"
        },
        {
          "from": "train",
          "to": "validation",
          "label": "Fitted model",
          "kind": "normal"
        },
        {
          "from": "validation",
          "to": "tune",
          "kind": "normal"
        },
        {
          "from": "tune",
          "to": "train",
          "label": "Revise",
          "kind": "feedback"
        },
        {
          "from": "tune",
          "to": "freeze",
          "label": "Final choice",
          "kind": "conditional"
        },
        {
          "from": "freeze",
          "to": "test",
          "kind": "normal"
        },
        {
          "from": "test",
          "to": "decision",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Partition",
          "nodes": [
            {
              "id": "raw",
              "label": "Versioned dataset",
              "detail": "Validate target, identifiers, dates, source and privacy constraints.",
              "tone": "store"
            },
            {
              "id": "split",
              "label": "Split once",
              "detail": "Choose a split strategy matching deployment. Keep related groups and near-duplicates from crossing boundaries.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Development",
          "nodes": [
            {
              "id": "train",
              "label": "Training partition",
              "detail": "Fit preprocessing and model parameters here only.",
              "tone": "process"
            },
            {
              "id": "validation",
              "label": "Validation partition",
              "detail": "Apply the fitted pipeline unchanged. Compare candidate designs and operating thresholds.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Selection",
          "nodes": [
            {
              "id": "tune",
              "label": "Choose configuration",
              "detail": "If development continues, return to train or adjust hyperparameters based on validation, not test.",
              "tone": "decision"
            },
            {
              "id": "freeze",
              "label": "Freeze candidate",
              "detail": "Lock model, transformations, decision threshold and evaluation procedure.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Final evaluation",
          "nodes": [
            {
              "id": "test",
              "label": "Held-out test",
              "detail": "Run independent evaluation on the frozen candidate; report limitations and errors.",
              "tone": "process"
            },
            {
              "id": "decision",
              "label": "Release decision",
              "detail": "If additional tuning follows test results, obtain a fresh holdout for the next final decision.",
              "tone": "output"
            }
          ]
        }
      ]
    }
  },
  "deep-learning": {
    "1-4": {
      "title": "Backpropagation reverses a calculation graph",
      "caption": "One scalar example: z = wx, L = (z − y)². The local derivative at each backward edge is multiplied by the incoming gradient.",
      "edges": [
        {
          "from": "x",
          "to": "z",
          "label": "Forward",
          "kind": "normal"
        },
        {
          "from": "w",
          "to": "z",
          "label": "Forward",
          "kind": "normal"
        },
        {
          "from": "z",
          "to": "loss",
          "kind": "normal"
        },
        {
          "from": "loss",
          "to": "dz",
          "label": "Backward",
          "kind": "normal"
        },
        {
          "from": "dz",
          "to": "dw",
          "label": "Chain rule",
          "kind": "normal"
        },
        {
          "from": "dw",
          "to": "new",
          "label": "Optimizer",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Forward inputs",
          "nodes": [
            {
              "id": "x",
              "label": "Input x = 2",
              "detail": "A fixed input enters the forward computation.",
              "tone": "input"
            },
            {
              "id": "w",
              "label": "Weight w = 3",
              "detail": "A trainable scalar parameter contributes to z.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Forward operations",
          "nodes": [
            {
              "id": "z",
              "label": "Multiply: z = 6",
              "detail": "Compute wx, retaining the inputs required for derivatives.",
              "tone": "process"
            },
            {
              "id": "loss",
              "label": "Loss L = 4",
              "detail": "With target y = 8, the difference is −2 and squared loss is 4.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Backward derivatives",
          "nodes": [
            {
              "id": "dz",
              "label": "∂L/∂z = −4",
              "detail": "Backward step: derivative of squared error is 2(z − y).",
              "tone": "process"
            },
            {
              "id": "dw",
              "label": "∂L/∂w = −8",
              "detail": "Multiply the incoming gradient by ∂z/∂w = x = 2.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Parameter update",
          "nodes": [
            {
              "id": "new",
              "label": "Update parameter",
              "detail": "For learning rate 0.1, w becomes 3 − 0.1(−8) = 3.8.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "2-3": {
      "title": "Training and evaluation have different state changes",
      "caption": "The model learns during training. Evaluation uses frozen parameters and evaluation-mode layer behavior; metrics inform a separate selection step.",
      "edges": [
        {
          "from": "mode",
          "to": "batch",
          "kind": "normal"
        },
        {
          "from": "batch",
          "to": "forward",
          "kind": "normal"
        },
        {
          "from": "forward",
          "to": "backward",
          "kind": "normal"
        },
        {
          "from": "backward",
          "to": "optimizer",
          "kind": "normal"
        },
        {
          "from": "optimizer",
          "to": "more",
          "kind": "normal"
        },
        {
          "from": "more",
          "to": "batch",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "more",
          "to": "eval",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "eval",
          "to": "metrics",
          "kind": "normal"
        },
        {
          "from": "metrics",
          "to": "select",
          "kind": "normal"
        },
        {
          "from": "select",
          "to": "mode",
          "label": "Next epoch if planned",
          "kind": "feedback"
        }
      ],
      "lanes": [
        {
          "label": "Train",
          "nodes": [
            {
              "id": "mode",
              "label": "Set training mode",
              "detail": "Enable training-specific layer behavior and gradient recording.",
              "tone": "process"
            },
            {
              "id": "batch",
              "label": "Fetch mini-batch",
              "detail": "Select training examples and clear prior gradients unless intentionally accumulating.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Model update",
          "nodes": [
            {
              "id": "forward",
              "label": "Forward and loss",
              "detail": "Compute predictions and scalar training loss; verify finite values.",
              "tone": "process"
            },
            {
              "id": "backward",
              "label": "Backward pass",
              "detail": "Compute gradients through the dependency graph.",
              "tone": "process"
            },
            {
              "id": "optimizer",
              "label": "Optimizer update",
              "detail": "Apply gradient updates to trainable parameters and optimizer state.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Control",
          "nodes": [
            {
              "id": "more",
              "label": "More training batches?",
              "detail": "Continue until the configured training interval ends.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Validate",
          "nodes": [
            {
              "id": "eval",
              "label": "Set eval mode",
              "detail": "Disable training-mode dropout behavior and use no-gradient inference as appropriate.",
              "tone": "process"
            },
            {
              "id": "metrics",
              "label": "Collect validation metrics",
              "detail": "Run independent examples without optimizer or preprocessing updates.",
              "tone": "process"
            },
            {
              "id": "select",
              "label": "Select checkpoint",
              "detail": "Save the selected checkpoint and its reproducibility manifest according to the predefined criterion.",
              "tone": "process"
            }
          ]
        }
      ]
    },
    "3-0": {
      "title": "Convolution reuses one filter across an image",
      "caption": "A single-channel 5 × 5 input, one 3 × 3 filter, stride 1, no padding and no dilation produce a 3 × 3 feature map.",
      "edges": [
        {
          "from": "image",
          "to": "patch",
          "kind": "normal"
        },
        {
          "from": "kernel",
          "to": "compute",
          "label": "Shared weights",
          "kind": "normal"
        },
        {
          "from": "patch",
          "to": "compute",
          "kind": "normal"
        },
        {
          "from": "compute",
          "to": "place",
          "kind": "normal"
        },
        {
          "from": "place",
          "to": "next",
          "kind": "normal"
        },
        {
          "from": "next",
          "to": "patch",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "next",
          "to": "map",
          "label": "No",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Input and shared weights",
          "nodes": [
            {
              "id": "image",
              "label": "5 × 5 input",
              "detail": "Think of the matrix as pixel intensities or earlier learned spatial features.",
              "tone": "input"
            },
            {
              "id": "kernel",
              "label": "3 × 3 filter",
              "detail": "Nine learned coefficients are shared across spatial positions, with optional bias.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Local operation",
          "nodes": [
            {
              "id": "patch",
              "label": "Select local patch",
              "detail": "At each valid location, take the neighboring 3 × 3 input patch.",
              "tone": "process"
            },
            {
              "id": "compute",
              "label": "Multiply and sum",
              "detail": "Combine corresponding patch and filter weights, add bias, yielding one output value.",
              "tone": "process"
            },
            {
              "id": "place",
              "label": "Write output cell",
              "detail": "Store the result at the feature-map position, then shift by one input cell.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Iteration",
          "nodes": [
            {
              "id": "next",
              "label": "Unvisited positions?",
              "detail": "There are three valid horizontal and three valid vertical placements.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Output",
          "nodes": [
            {
              "id": "map",
              "label": "3 × 3 feature map",
              "detail": "Collect the nine values. Additional filters would generate additional output channels.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "3-4": {
      "title": "Attention gathers information using Q, K and V",
      "caption": "Scaled dot-product attention compares a query with accessible keys and computes a weighted sum of corresponding values.",
      "edges": [
        {
          "from": "input",
          "to": "query",
          "kind": "normal"
        },
        {
          "from": "input",
          "to": "key",
          "kind": "normal"
        },
        {
          "from": "input",
          "to": "value",
          "kind": "normal"
        },
        {
          "from": "query",
          "to": "scores",
          "kind": "normal"
        },
        {
          "from": "key",
          "to": "scores",
          "kind": "normal"
        },
        {
          "from": "scores",
          "to": "mask",
          "kind": "normal"
        },
        {
          "from": "mask",
          "to": "weights",
          "kind": "normal"
        },
        {
          "from": "weights",
          "to": "output",
          "kind": "normal"
        },
        {
          "from": "value",
          "to": "output",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Input sequence",
          "nodes": [
            {
              "id": "input",
              "label": "Input representations",
              "detail": "Start with hidden vectors for each position in a sequence.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Learned projections",
          "nodes": [
            {
              "id": "query",
              "label": "Project queries Q",
              "detail": "Learned projections represent what each position seeks from other positions.",
              "tone": "process"
            },
            {
              "id": "key",
              "label": "Project keys K",
              "detail": "Keys provide signals that queries compare against.",
              "tone": "process"
            },
            {
              "id": "value",
              "label": "Project values V",
              "detail": "Values provide the content that will be combined.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Attention weights",
          "nodes": [
            {
              "id": "scores",
              "label": "Scores: QKᵀ / √dₖ",
              "detail": "Compute similarity scores across positions with scale for the key dimension.",
              "tone": "process"
            },
            {
              "id": "mask",
              "label": "Apply mask",
              "detail": "For causal decoding, disallow future positions before softmax; padding may also be masked.",
              "tone": "process"
            },
            {
              "id": "weights",
              "label": "Softmax over keys",
              "detail": "Normalize accessible scores so their weights sum to one.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Context output",
          "nodes": [
            {
              "id": "output",
              "label": "Weighted sum: AV",
              "detail": "Multiply the attention weight matrix A by V to form context-dependent representations.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "4-3": {
      "title": "Diffusion learns corruption reversal",
      "caption": "Training predicts a known corruption target; generation iteratively samples a reverse process beginning with noise. These are distinct workflows.",
      "edges": [
        {
          "from": "image",
          "to": "noise",
          "kind": "normal"
        },
        {
          "from": "noise",
          "to": "predict",
          "kind": "normal"
        },
        {
          "from": "predict",
          "to": "error",
          "kind": "normal"
        },
        {
          "from": "error",
          "to": "image",
          "label": "Next training example",
          "kind": "feedback"
        },
        {
          "from": "random",
          "to": "reverse",
          "kind": "normal"
        },
        {
          "from": "reverse",
          "to": "remaining",
          "kind": "normal"
        },
        {
          "from": "remaining",
          "to": "reverse",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "remaining",
          "to": "result",
          "label": "No",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Different starting inputs",
          "nodes": [
            {
              "id": "image",
              "label": "Training image",
              "detail": "Use a properly sourced image or its encoded latent representation.",
              "tone": "process"
            },
            {
              "id": "random",
              "label": "Generation noise",
              "detail": "Begin with random noise, usually at the final noise level. Use frozen learned weights.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Prepare sample or reverse step",
          "nodes": [
            {
              "id": "noise",
              "label": "Sample noise and step",
              "detail": "Draw noise and a timestep; form the noisy sample under the chosen schedule.",
              "tone": "process"
            },
            {
              "id": "reverse",
              "label": "Predict reverse update",
              "detail": "Use the network and sampler to estimate the next less-noisy sample.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Prediction or continuation",
          "nodes": [
            {
              "id": "predict",
              "label": "Denoiser prediction",
              "detail": "The network sees the noisy sample and timestep, optionally conditioning input.",
              "tone": "process"
            },
            {
              "id": "remaining",
              "label": "More denoising steps?",
              "detail": "Follow the prescribed sampling schedule; steps depend on the selected sampler.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Training objective or output",
          "nodes": [
            {
              "id": "error",
              "label": "Compare with target",
              "detail": "For noise prediction, compare output with the sampled noise and update model parameters.",
              "tone": "process"
            },
            {
              "id": "result",
              "label": "Decode final output",
              "detail": "If using a latent model, decode the final latent to pixels. Evaluate independently.",
              "tone": "output"
            }
          ]
        }
      ]
    }
  },
  "data-engineering": {
    "1-2": {
      "title": "Reliable cursor-based ingestion",
      "caption": "The cursor advances only after a page has been safely written. Duplicate events on retry must not create duplicate destination records.",
      "edges": [
        {
          "from": "request",
          "to": "status",
          "kind": "normal"
        },
        {
          "from": "status",
          "to": "retry",
          "label": "Transient",
          "kind": "conditional"
        },
        {
          "from": "status",
          "to": "stop",
          "label": "Permanent",
          "kind": "conditional"
        },
        {
          "from": "retry",
          "to": "request",
          "label": "Budget remains",
          "kind": "feedback"
        },
        {
          "from": "retry",
          "to": "stop",
          "label": "Budget exhausted",
          "kind": "normal"
        },
        {
          "from": "status",
          "to": "validate",
          "label": "Valid",
          "kind": "conditional"
        },
        {
          "from": "validate",
          "to": "write",
          "kind": "normal"
        },
        {
          "from": "write",
          "to": "save",
          "label": "Durable success",
          "kind": "normal"
        },
        {
          "from": "write",
          "to": "stop",
          "label": "Write failure",
          "kind": "normal"
        },
        {
          "from": "save",
          "to": "more",
          "kind": "normal"
        },
        {
          "from": "more",
          "to": "request",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "more",
          "to": "done",
          "label": "No",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Request",
          "nodes": [
            {
              "id": "request",
              "label": "Request current cursor",
              "detail": "Fetch the documented page using a scoped credential, timeout and saved cursor.",
              "tone": "process"
            },
            {
              "id": "status",
              "label": "Response acceptable?",
              "detail": "Distinguish a valid page from transient failure, invalid credentials and other permanent errors.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Failure handling",
          "nodes": [
            {
              "id": "retry",
              "label": "Backoff and retry",
              "detail": "Retry only eligible transient failures within a bounded attempt budget; keep the same cursor.",
              "tone": "process"
            },
            {
              "id": "stop",
              "label": "Stop and alert",
              "detail": "Report sanitized failure without leaving a falsely completed checkpoint.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Successful page",
          "nodes": [
            {
              "id": "validate",
              "label": "Validate page records",
              "detail": "Check declared schema and required stable identifiers. Quarantine invalid records by policy.",
              "tone": "safety"
            },
            {
              "id": "write",
              "label": "Idempotent write",
              "detail": "Upsert or deduplicate records using stable keys and confirm success before acknowledging progress.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Advance",
          "nodes": [
            {
              "id": "save",
              "label": "Save next cursor",
              "detail": "Persist progress only once durable writes are confirmed; retry an uncommitted page safely.",
              "tone": "store"
            },
            {
              "id": "more",
              "label": "Next cursor exists?",
              "detail": "Use the provider’s continuation token. Do not guess page count or token values.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Finish",
          "nodes": [
            {
              "id": "done",
              "label": "Commit manifest",
              "detail": "Record source version, accepted and rejected counts, and completed range.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "1-3": {
      "title": "ETL and ELT have different transformation boundaries",
      "caption": "Two possible architectures for approved source records. ETL transforms before loading into a final target; ELT loads into a governed environment before transforming.",
      "edges": [
        {
          "from": "source",
          "to": "extract",
          "kind": "normal"
        },
        {
          "from": "extract",
          "to": "transform",
          "label": "ETL branch",
          "kind": "normal"
        },
        {
          "from": "transform",
          "to": "load",
          "kind": "normal"
        },
        {
          "from": "extract",
          "to": "raw",
          "label": "ELT branch",
          "kind": "normal"
        },
        {
          "from": "raw",
          "to": "inside",
          "kind": "normal"
        },
        {
          "from": "load",
          "to": "curated",
          "kind": "normal"
        },
        {
          "from": "inside",
          "to": "curated",
          "kind": "normal"
        },
        {
          "from": "curated",
          "to": "consumer",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Ingest",
          "nodes": [
            {
              "id": "source",
              "label": "Authorized source",
              "detail": "Select approved files or API records with documented source contracts.",
              "tone": "input"
            },
            {
              "id": "extract",
              "label": "Extract records",
              "detail": "Fetch an immutable source snapshot with a timestamp and provenance reference.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Two architectures",
          "nodes": [
            {
              "id": "transform",
              "label": "Transform first (ETL)",
              "detail": "Validate, redact, clean and map into the destination format before final loading.",
              "tone": "process"
            },
            {
              "id": "raw",
              "label": "Load raw (ELT)",
              "detail": "Write source records into a restricted controlled zone. Apply access and retention policy.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Transform or load",
          "nodes": [
            {
              "id": "load",
              "label": "Load target (ETL)",
              "detail": "Write approved structured records to the final curated table.",
              "tone": "process"
            },
            {
              "id": "inside",
              "label": "Transform in target (ELT)",
              "detail": "Run versioned transformations in the destination compute or storage environment.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Governed output",
          "nodes": [
            {
              "id": "curated",
              "label": "Curated dataset",
              "detail": "Expose only validated, approved output. Attach lineage, quality metrics and version.",
              "tone": "process"
            },
            {
              "id": "consumer",
              "label": "Authorized consumer",
              "detail": "Use the curated data for analytics or a versioned ML dataset rather than exposing raw records.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "1-5": {
      "title": "Quarantine faulty data before publishing",
      "caption": "Separate invalid input from infrastructure failure. A record can be valid individually while the batch still violates quality or freshness expectations.",
      "edges": [
        {
          "from": "batch",
          "to": "row",
          "kind": "normal"
        },
        {
          "from": "row",
          "to": "quarantine",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "row",
          "to": "staging",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "quarantine",
          "to": "aggregate",
          "label": "Rejection counts",
          "kind": "normal"
        },
        {
          "from": "staging",
          "to": "aggregate",
          "label": "Accepted records",
          "kind": "normal"
        },
        {
          "from": "aggregate",
          "to": "reject",
          "label": "Fail",
          "kind": "conditional"
        },
        {
          "from": "aggregate",
          "to": "publish",
          "label": "Pass",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Input",
          "nodes": [
            {
              "id": "batch",
              "label": "Incoming batch",
              "detail": "Capture source identity and expected schema; keep sensitive data access restricted.",
              "tone": "input"
            },
            {
              "id": "row",
              "label": "Valid record?",
              "detail": "Check required fields, units, type, ranges and stable key constraints.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Record outcomes",
          "nodes": [
            {
              "id": "quarantine",
              "label": "Restricted quarantine",
              "detail": "Record the minimal rejection reason and reference; avoid unnecessary sensitive duplication.",
              "tone": "safety"
            },
            {
              "id": "staging",
              "label": "Stage valid records",
              "detail": "Store only records that passed individual checks in a governed staging location.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Batch controls",
          "nodes": [
            {
              "id": "aggregate",
              "label": "Batch quality gate",
              "detail": "Check duplicates, null rates, label distribution, expected count and freshness.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Release outcome",
          "nodes": [
            {
              "id": "reject",
              "label": "Block publication",
              "detail": "Preserve sanitized evidence and alert the owner. A pipeline write failure is not a bad data row.",
              "tone": "safety"
            },
            {
              "id": "publish",
              "label": "Publish version",
              "detail": "Release the curated snapshot with its manifest after required checks succeed.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "2-6": {
      "title": "Training-only preprocessing prevents leakage",
      "caption": "Fit learned transformations once on training examples. Reuse the exact stored transformations for validation, test and inference.",
      "edges": [
        {
          "from": "dataset",
          "to": "train",
          "kind": "normal"
        },
        {
          "from": "dataset",
          "to": "valid",
          "kind": "normal"
        },
        {
          "from": "train",
          "to": "fit",
          "kind": "normal"
        },
        {
          "from": "fit",
          "to": "artifact",
          "kind": "normal"
        },
        {
          "from": "artifact",
          "to": "traindata",
          "kind": "normal"
        },
        {
          "from": "train",
          "to": "traindata",
          "label": "Rows",
          "kind": "normal"
        },
        {
          "from": "artifact",
          "to": "evaldata",
          "kind": "normal"
        },
        {
          "from": "valid",
          "to": "evaldata",
          "label": "Rows",
          "kind": "normal"
        },
        {
          "from": "artifact",
          "to": "live",
          "label": "Frozen transform",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Define split",
          "nodes": [
            {
              "id": "dataset",
              "label": "Raw dataset",
              "detail": "Define features and split groups or time windows before estimating preprocessing statistics.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Independent partitions",
          "nodes": [
            {
              "id": "train",
              "label": "Train partition",
              "detail": "Contains the examples allowed to influence learned imputation, encoding and scaling.",
              "tone": "process"
            },
            {
              "id": "valid",
              "label": "Validation and test",
              "detail": "Hold out examples from fitting and avoid learning distribution statistics from these partitions.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Learned transform",
          "nodes": [
            {
              "id": "fit",
              "label": "Fit transformer",
              "detail": "Estimate numeric means and scales, category dictionaries or other feature parameters.",
              "tone": "process"
            },
            {
              "id": "artifact",
              "label": "Save transform artifact",
              "detail": "Record column order, fitted values, unknown-category policy, schema and version.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Apply only",
          "nodes": [
            {
              "id": "traindata",
              "label": "Transform train data",
              "detail": "Apply the fitted transformer to train examples before model fitting.",
              "tone": "output"
            },
            {
              "id": "evaldata",
              "label": "Transform held-out data",
              "detail": "Apply the identical saved transformer without calling a fit operation.",
              "tone": "output"
            },
            {
              "id": "live",
              "label": "New inference record",
              "detail": "Validate input and apply that same saved feature transform before model prediction.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "3-4": {
      "title": "A point-in-time feature join",
      "caption": "Example: reproduce the interaction count available before a historical prediction timestamp. Future events and late-arriving information must not leak into training.",
      "edges": [
        {
          "from": "event",
          "to": "define",
          "kind": "normal"
        },
        {
          "from": "define",
          "to": "offline",
          "label": "Historical computation",
          "kind": "normal"
        },
        {
          "from": "labels",
          "to": "offline",
          "kind": "normal"
        },
        {
          "from": "offline",
          "to": "train",
          "kind": "normal"
        },
        {
          "from": "define",
          "to": "online",
          "label": "Fresh computation",
          "kind": "normal"
        },
        {
          "from": "online",
          "to": "serve",
          "kind": "normal"
        },
        {
          "from": "train",
          "to": "parity",
          "kind": "normal"
        },
        {
          "from": "serve",
          "to": "parity",
          "kind": "normal"
        }
      ],
      "lanes": [
        {
          "label": "Feature source",
          "nodes": [
            {
              "id": "event",
              "label": "Versioned event log",
              "detail": "Each interaction records an entity key, event time and availability time.",
              "tone": "input"
            },
            {
              "id": "labels",
              "label": "Historical observations",
              "detail": "Each training row includes an entity key and its original prediction timestamp.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Shared transformation",
          "nodes": [
            {
              "id": "define",
              "label": "Shared feature definition",
              "detail": "Compute a seven-day count using only records both in the window and available at prediction time.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Offline and online",
          "nodes": [
            {
              "id": "offline",
              "label": "Point-in-time offline join",
              "detail": "For each historical row, retrieve features that would genuinely have been available then.",
              "tone": "process"
            },
            {
              "id": "online",
              "label": "Online feature store",
              "detail": "Maintain current computed values with freshness and access controls.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Learning and serving",
          "nodes": [
            {
              "id": "train",
              "label": "Training features",
              "detail": "Join to the independently defined outcome label. Preserve the feature timestamp and dataset version.",
              "tone": "process"
            },
            {
              "id": "serve",
              "label": "Inference request",
              "detail": "Retrieve the same feature definition for the authorized entity at the current prediction time.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Check",
          "nodes": [
            {
              "id": "parity",
              "label": "Compare feature parity",
              "detail": "Replay equivalent snapshots and detect training-serving skew or stale values.",
              "tone": "process"
            }
          ]
        }
      ]
    }
  },
  "ai-production": {
    "1-1": {
      "title": "Verify an artifact before safe loading",
      "caption": "A cryptographic hash verifies equality to expected bytes; it does not independently establish trust in a manifest or guarantee model quality.",
      "edges": [
        {
          "from": "manifest",
          "to": "hash",
          "label": "Expected",
          "kind": "normal"
        },
        {
          "from": "download",
          "to": "hash",
          "label": "Actual",
          "kind": "normal"
        },
        {
          "from": "hash",
          "to": "match",
          "kind": "normal"
        },
        {
          "from": "match",
          "to": "refuse",
          "label": "Mismatch",
          "kind": "conditional"
        },
        {
          "from": "match",
          "to": "compat",
          "label": "Match",
          "kind": "conditional"
        },
        {
          "from": "compat",
          "to": "load",
          "label": "Compatible",
          "kind": "conditional"
        },
        {
          "from": "compat",
          "to": "refuse",
          "label": "Invalid",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Trust and bytes",
          "nodes": [
            {
              "id": "manifest",
              "label": "Trusted manifest",
              "detail": "Obtain expected hashes, revision and artifact identity from an authenticated release channel.",
              "tone": "store"
            },
            {
              "id": "download",
              "label": "Downloaded files",
              "detail": "Place weights, tokenizer and optional adapter in a controlled staging directory.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Verification",
          "nodes": [
            {
              "id": "hash",
              "label": "Recompute SHA-256",
              "detail": "Calculate digests of the downloaded bytes and compare with trusted expected values.",
              "tone": "process"
            },
            {
              "id": "match",
              "label": "All digests match?",
              "detail": "Reject missing, unexpected or modified files when required by the manifest.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Runtime compatibility",
          "nodes": [
            {
              "id": "compat",
              "label": "Compatibility check",
              "detail": "Verify model architecture, tokenizer, base revision, adapter metadata and safe loader policy.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "load",
              "label": "Load approved files",
              "detail": "Use the supported safe loading path; keep artifact immutable after verification.",
              "tone": "output"
            },
            {
              "id": "refuse",
              "label": "Reject and report",
              "detail": "Do not activate the artifact. Return a sanitized exact reason and retrieve a trusted replacement.",
              "tone": "safety"
            }
          ]
        }
      ]
    },
    "2-0": {
      "title": "Bounded queues protect inference capacity",
      "caption": "An overloaded system must decline work before consuming unbounded memory. Deadlines and cancellation are checked before expensive generation begins.",
      "edges": [
        {
          "from": "request",
          "to": "capacity",
          "kind": "normal"
        },
        {
          "from": "capacity",
          "to": "queue",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "capacity",
          "to": "reject",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "queue",
          "to": "worker",
          "kind": "normal"
        },
        {
          "from": "worker",
          "to": "deadline",
          "kind": "normal"
        },
        {
          "from": "deadline",
          "to": "reject",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "deadline",
          "to": "generate",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "generate",
          "to": "finish",
          "kind": "normal"
        },
        {
          "from": "finish",
          "to": "worker",
          "label": "Next queued task",
          "kind": "feedback"
        }
      ],
      "lanes": [
        {
          "label": "Admission",
          "nodes": [
            {
              "id": "request",
              "label": "Incoming request",
              "detail": "Receive a validated inference request with its absolute deadline and cancellation context.",
              "tone": "input"
            },
            {
              "id": "capacity",
              "label": "Queue capacity available?",
              "detail": "Check a bounded admission limit and reject work that cannot be accepted safely.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Scheduling",
          "nodes": [
            {
              "id": "queue",
              "label": "Enqueue request",
              "detail": "Store only the bounded request state; track enqueue time and remaining deadline.",
              "tone": "store"
            },
            {
              "id": "worker",
              "label": "Worker claims next",
              "detail": "Choose the next eligible task when a worker becomes available.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Deadline check",
          "nodes": [
            {
              "id": "deadline",
              "label": "Expired or cancelled?",
              "detail": "Check the deadline and client cancellation before reserving expensive model resources.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "generate",
              "label": "Run inference",
              "detail": "Reserve bounded resources, generate with limits and respect cancellation where supported.",
              "tone": "process"
            },
            {
              "id": "reject",
              "label": "Return bounded error",
              "detail": "Reject overloaded or expired requests with an appropriate status. Do not start unnecessary inference.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Release resources",
          "nodes": [
            {
              "id": "finish",
              "label": "Return completion",
              "detail": "Release the worker’s resources after success, failure or interruption.",
              "tone": "process"
            }
          ]
        }
      ]
    },
    "3-1": {
      "title": "Model release gates require independent evidence",
      "caption": "Freeze the candidate and evaluate both current and proposed releases on the same representative holdout. Passing releases need not be deployed automatically.",
      "edges": [
        {
          "from": "candidate",
          "to": "evaluate",
          "kind": "normal"
        },
        {
          "from": "holdout",
          "to": "evaluate",
          "kind": "normal"
        },
        {
          "from": "baseline",
          "to": "evaluate",
          "kind": "normal"
        },
        {
          "from": "evaluate",
          "to": "gate",
          "kind": "normal"
        },
        {
          "from": "gate",
          "to": "block",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "gate",
          "to": "approve",
          "label": "Yes",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Frozen evidence",
          "nodes": [
            {
              "id": "candidate",
              "label": "Frozen candidate",
              "detail": "Record artifact digest, runtime config, code revision and dataset manifest.",
              "tone": "input"
            },
            {
              "id": "holdout",
              "label": "Independent evaluation set",
              "detail": "Use cases excluded from training, including challenging slices and known regressions.",
              "tone": "input"
            },
            {
              "id": "baseline",
              "label": "Current release and baseline",
              "detail": "Run the same cases and measurement definitions against reference systems.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Evaluation",
          "nodes": [
            {
              "id": "evaluate",
              "label": "Execute evaluation",
              "detail": "Calculate task metrics, critical failure categories, quality slices and resource behavior.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Required gates",
          "nodes": [
            {
              "id": "gate",
              "label": "All required gates pass?",
              "detail": "Check predefined thresholds and failure constraints; no average score overrides a critical safety gate.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "block",
              "label": "Block promotion",
              "detail": "Record exact failing cases and preserve evidence; fix candidate and use an appropriate fresh holdout if tuning on test findings.",
              "tone": "safety"
            },
            {
              "id": "approve",
              "label": "Eligible for approval",
              "detail": "Store reproducible report and allow controlled rollout only under the release policy.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "3-5": {
      "title": "Readiness controls canary rollout",
      "caption": "This release pattern keeps the previous healthy model available while validating a candidate. Readiness, liveness and rollout quality are separate checks.",
      "edges": [
        {
          "from": "start",
          "to": "ready",
          "kind": "normal"
        },
        {
          "from": "ready",
          "to": "hold",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "hold",
          "to": "ready",
          "label": "Recheck within budget",
          "kind": "feedback"
        },
        {
          "from": "ready",
          "to": "canary",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "canary",
          "to": "monitor",
          "kind": "normal"
        },
        {
          "from": "monitor",
          "to": "increase",
          "label": "Pass",
          "kind": "conditional"
        },
        {
          "from": "monitor",
          "to": "rollback",
          "label": "Fail",
          "kind": "conditional"
        },
        {
          "from": "increase",
          "to": "full",
          "kind": "normal"
        },
        {
          "from": "full",
          "to": "monitor",
          "label": "No",
          "kind": "feedback"
        },
        {
          "from": "full",
          "to": "serve",
          "label": "Yes",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Startup",
          "nodes": [
            {
              "id": "start",
              "label": "Start candidate",
              "detail": "Initialize the verified artifact, model dependencies and serving scheduler.",
              "tone": "input"
            },
            {
              "id": "ready",
              "label": "Ready for traffic?",
              "detail": "Use a bounded readiness check for initialized dependencies and available request admission.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Readiness outcome",
          "nodes": [
            {
              "id": "hold",
              "label": "No candidate traffic",
              "detail": "An unready process stays out of traffic. Apply bounded startup handling and investigate persistent failures.",
              "tone": "safety"
            },
            {
              "id": "canary",
              "label": "Route small traffic share",
              "detail": "Send a controlled fraction of eligible requests to the ready candidate while retaining the prior release.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Canary gate",
          "nodes": [
            {
              "id": "monitor",
              "label": "Canary metrics acceptable?",
              "detail": "Observe quality, errors, latency, resource headroom and critical failure signals over a suitable period.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Rollout or recovery",
          "nodes": [
            {
              "id": "increase",
              "label": "Increase traffic gradually",
              "detail": "Move through predefined rollout stages; recheck at each stage.",
              "tone": "process"
            },
            {
              "id": "rollback",
              "label": "Restore previous release",
              "detail": "Disable candidate routing if metrics violate policy. Preserve sanitized diagnostics.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Completion",
          "nodes": [
            {
              "id": "full",
              "label": "Staged rollout complete?",
              "detail": "Stop increasing when rollout reaches the approved target.",
              "tone": "decision"
            },
            {
              "id": "serve",
              "label": "Serve approved revision",
              "detail": "Continue monitoring; a liveness check may trigger separate recovery from a stuck process.",
              "tone": "output"
            }
          ]
        }
      ]
    },
    "4-2": {
      "title": "Incident mitigation and evidence-based recovery",
      "caption": "Example: a newly deployed model causes repeated accelerator memory failures. Restore stable service first and keep diagnostic evidence without exposing user content.",
      "edges": [
        {
          "from": "detected",
          "to": "assess",
          "kind": "normal"
        },
        {
          "from": "assess",
          "to": "mitigate",
          "kind": "normal"
        },
        {
          "from": "mitigate",
          "to": "rollback",
          "kind": "normal"
        },
        {
          "from": "rollback",
          "to": "restore",
          "label": "Yes",
          "kind": "normal"
        },
        {
          "from": "rollback",
          "to": "fallback",
          "label": "No",
          "kind": "normal"
        },
        {
          "from": "restore",
          "to": "verify",
          "kind": "normal"
        },
        {
          "from": "fallback",
          "to": "verify",
          "kind": "normal"
        },
        {
          "from": "verify",
          "to": "mitigate",
          "label": "Not recovered",
          "kind": "feedback"
        },
        {
          "from": "verify",
          "to": "review",
          "label": "Recovered",
          "kind": "conditional"
        }
      ],
      "lanes": [
        {
          "label": "Detect and assess",
          "nodes": [
            {
              "id": "detected",
              "label": "Detect degradation",
              "detail": "An alert identifies elevated error rate or memory failures on the candidate revision.",
              "tone": "input"
            },
            {
              "id": "assess",
              "label": "Assess scope and harm",
              "detail": "Confirm affected traffic, current version and severity; engage the incident owner.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Mitigate",
          "nodes": [
            {
              "id": "mitigate",
              "label": "Limit candidate traffic",
              "detail": "Stop or reduce affected requests, bound queues and preserve sanitized logs and traces.",
              "tone": "safety"
            },
            {
              "id": "rollback",
              "label": "Prior release verified?",
              "detail": "Check that the previous artifact is known to be safe and compatible before restoring it.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Recovery choices",
          "nodes": [
            {
              "id": "restore",
              "label": "Restore prior revision",
              "detail": "Re-route to the verified earlier deployment and verify its loaded version.",
              "tone": "process"
            },
            {
              "id": "fallback",
              "label": "Disable affected capability",
              "detail": "If rollback is unsafe or unavailable, use a controlled degraded mode or explicit service pause.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Verify",
          "nodes": [
            {
              "id": "verify",
              "label": "Confirm service recovery",
              "detail": "Check error rate, tail latency, resource health and critical safety checks against expectations.",
              "tone": "decision"
            },
            {
              "id": "review",
              "label": "Document and prevent recurrence",
              "detail": "Record timeline, impact, cause hypothesis, corrective tests and responsibility before approving another rollout.",
              "tone": "output"
            }
          ]
        }
      ]
    }
  },
  "ai-libraries": {
    "0-2": {
      "title": "Broadcasting aligns trailing dimensions",
      "caption": "A batch of three samples has four features each. Add a four-element bias vector without manually copying it into every row.",
      "lanes": [
        {
          "label": "Operands",
          "nodes": [
            {
              "id": "batch",
              "label": "Array (3, 4)",
              "detail": "A two-dimensional NumPy array holds three rows with four numeric features per row.",
              "tone": "input"
            },
            {
              "id": "bias",
              "label": "Bias vector (4,)",
              "detail": "One bias value per feature; the trailing dimension matches the batch feature dimension.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Shape alignment",
          "nodes": [
            {
              "id": "rules",
              "label": "Compare trailing axes",
              "detail": "Treat the bias vector as shape (1, 4) conceptually. Aligned dimensions must match or one must be one.",
              "tone": "process"
            },
            {
              "id": "valid",
              "label": "Compatible shapes?",
              "detail": "If every aligned axis satisfies the broadcasting rule, compute the elementwise operation.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "result",
              "label": "Output (3, 4)",
              "detail": "The operation applies the same four bias values across three rows; inputs need not be physically tiled.",
              "tone": "output"
            },
            {
              "id": "error",
              "label": "Shape error",
              "detail": "For incompatible axes, reject the operation and correct shapes explicitly rather than guessing intent.",
              "tone": "safety"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "batch",
          "to": "rules",
          "kind": "normal"
        },
        {
          "from": "bias",
          "to": "rules",
          "kind": "normal"
        },
        {
          "from": "rules",
          "to": "valid",
          "kind": "normal"
        },
        {
          "from": "valid",
          "to": "result",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "valid",
          "to": "error",
          "label": "No",
          "kind": "conditional"
        }
      ]
    },
    "1-1": {
      "title": "One fitted pipeline for every prediction",
      "caption": "Example: a tabular classifier standardizes numerical columns and encodes categories. Fitting transformations on training data only prevents leakage.",
      "lanes": [
        {
          "label": "Separate partitions",
          "nodes": [
            {
              "id": "train",
              "label": "Training rows",
              "detail": "Define training rows before fitting imputers, scalers or encoders.",
              "tone": "input"
            },
            {
              "id": "test",
              "label": "Held-out rows",
              "detail": "Keep evaluation rows independent, including their labels and distribution statistics.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Fit once",
          "nodes": [
            {
              "id": "pre",
              "label": "Fit preprocessing",
              "detail": "A ColumnTransformer learns numeric scaling and categorical encodings from training rows.",
              "tone": "process"
            },
            {
              "id": "model",
              "label": "Fit estimator",
              "detail": "The estimator learns from transformed training features and corresponding target labels.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Reusable artifact",
          "nodes": [
            {
              "id": "pipeline",
              "label": "Fitted pipeline",
              "detail": "Store preparation and estimator together with feature schema and version metadata.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Predict or evaluate",
          "nodes": [
            {
              "id": "score",
              "label": "Predict held-out rows",
              "detail": "Call predict on the frozen pipeline, which transforms but never refits. Compare predictions with labels.",
              "tone": "output"
            },
            {
              "id": "serve",
              "label": "Predict new rows",
              "detail": "Use the same input schema and frozen pipeline for inference.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "train",
          "to": "pre",
          "kind": "normal"
        },
        {
          "from": "pre",
          "to": "model",
          "label": "Transformed X",
          "kind": "normal"
        },
        {
          "from": "train",
          "to": "model",
          "label": "Labels",
          "kind": "normal"
        },
        {
          "from": "model",
          "to": "pipeline",
          "kind": "normal"
        },
        {
          "from": "pre",
          "to": "pipeline",
          "kind": "normal"
        },
        {
          "from": "pipeline",
          "to": "score",
          "kind": "normal"
        },
        {
          "from": "test",
          "to": "score",
          "kind": "normal"
        },
        {
          "from": "pipeline",
          "to": "serve",
          "kind": "normal"
        }
      ]
    },
    "2-0": {
      "title": "Autograd tracks operations and computes derivatives",
      "caption": "Illustrative scalar example: x = 2, trainable weight w = 3, target y = 8. With squared error, the loss is 4 and the weight gradient is −8.",
      "lanes": [
        {
          "label": "Tensor inputs",
          "nodes": [
            {
              "id": "x",
              "label": "x = 2",
              "detail": "A regular input tensor used in the computation.",
              "tone": "input"
            },
            {
              "id": "w",
              "label": "w = 3",
              "detail": "A floating-point tensor with gradient tracking enabled.",
              "tone": "input"
            }
          ]
        },
        {
          "label": "Forward pass",
          "nodes": [
            {
              "id": "pred",
              "label": "Multiply: 6",
              "detail": "The multiplication w × x is recorded in the dependency graph.",
              "tone": "process"
            },
            {
              "id": "loss",
              "label": "Squared loss: 4",
              "detail": "Subtract the fixed target 8 and square the residual. The result is scalar.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Reverse pass",
          "nodes": [
            {
              "id": "back",
              "label": "loss.backward()",
              "detail": "Traverse the recorded graph backward and apply the chain rule to compute parameter gradients.",
              "tone": "process"
            },
            {
              "id": "grad",
              "label": "w.grad = −8",
              "detail": "The derivative is 2(6 − 8) × 2 = −8. Gradients accumulate unless explicitly cleared.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "x",
          "to": "pred",
          "kind": "normal"
        },
        {
          "from": "w",
          "to": "pred",
          "kind": "normal"
        },
        {
          "from": "pred",
          "to": "loss",
          "kind": "normal"
        },
        {
          "from": "loss",
          "to": "back",
          "label": "Seed gradient",
          "kind": "normal"
        },
        {
          "from": "back",
          "to": "grad",
          "kind": "normal"
        }
      ]
    },
    "2-2": {
      "title": "A DataLoader prepares training mini-batches",
      "caption": "PyTorch separates sample retrieval from batch assembly. Only one training batch is sent into the compute step at a time.",
      "lanes": [
        {
          "label": "Sample source",
          "nodes": [
            {
              "id": "dataset",
              "label": "Dataset",
              "detail": "For a map-style dataset, indexing retrieves one sample and its target. Transform and validate according to the split.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Batch construction",
          "nodes": [
            {
              "id": "sampler",
              "label": "Sampler indices",
              "detail": "Select the next group of record indices; shuffle training indices when appropriate.",
              "tone": "process"
            },
            {
              "id": "workers",
              "label": "Load samples",
              "detail": "Fetch records in the configured worker processes or in the main process if no workers are configured.",
              "tone": "process"
            },
            {
              "id": "collate",
              "label": "Collate samples",
              "detail": "Stack equal-shaped tensors or use a custom padding and collation function for variable-length sequences.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Compute",
          "nodes": [
            {
              "id": "batch",
              "label": "Tensor mini-batch",
              "detail": "Receive a batch shaped by the task, for example image tensors [B,C,H,W] and corresponding labels.",
              "tone": "output"
            },
            {
              "id": "device",
              "label": "Move to device",
              "detail": "Transfer the batch explicitly to the model device, such as CUDA when available.",
              "tone": "process"
            },
            {
              "id": "model",
              "label": "Forward pass",
              "detail": "Compute outputs from the batch. The DataLoader does not update model parameters.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "dataset",
          "to": "sampler",
          "kind": "normal"
        },
        {
          "from": "sampler",
          "to": "workers",
          "kind": "normal"
        },
        {
          "from": "workers",
          "to": "collate",
          "kind": "normal"
        },
        {
          "from": "collate",
          "to": "batch",
          "kind": "normal"
        },
        {
          "from": "batch",
          "to": "device",
          "kind": "normal"
        },
        {
          "from": "device",
          "to": "model",
          "kind": "normal"
        }
      ]
    },
    "2-3": {
      "title": "Train with gradients; evaluate without updates",
      "caption": "A typical supervised PyTorch loop distinguishes training-mode layer behavior, gradient computation and optimizer updates from validation.",
      "lanes": [
        {
          "label": "Training setup",
          "nodes": [
            {
              "id": "mode",
              "label": "model.train()",
              "detail": "Set training behavior. Iterate over the training DataLoader.",
              "tone": "process"
            },
            {
              "id": "zero",
              "label": "Clear gradients",
              "detail": "Call optimizer.zero_grad() unless intentionally accumulating across mini-batches.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Parameter update",
          "nodes": [
            {
              "id": "forward",
              "label": "Forward and loss",
              "detail": "Compute predictions from inputs and compare with training labels.",
              "tone": "process"
            },
            {
              "id": "back",
              "label": "Backward",
              "detail": "Call loss.backward() to compute gradients. Stop on non-finite loss according to the training policy.",
              "tone": "process"
            },
            {
              "id": "step",
              "label": "Optimizer step",
              "detail": "Update trainable parameters using the computed gradients and optimizer state.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Loop control",
          "nodes": [
            {
              "id": "more",
              "label": "More train batches?",
              "detail": "If another batch remains, clear or accumulate gradients according to the intended algorithm.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Validation",
          "nodes": [
            {
              "id": "eval",
              "label": "model.eval()",
              "detail": "Switch dropout and batch-normalization layers to evaluation behavior. This alone does not disable gradient recording.",
              "tone": "process"
            },
            {
              "id": "nograd",
              "label": "Inference without grads",
              "detail": "Use torch.no_grad() or inference_mode for validation predictions as appropriate. Do not update the optimizer.",
              "tone": "process"
            },
            {
              "id": "metrics",
              "label": "Report validation",
              "detail": "Compute metrics using independent validation data. Select checkpoints only under the specified criteria.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "mode",
          "to": "zero",
          "kind": "normal"
        },
        {
          "from": "zero",
          "to": "forward",
          "kind": "normal"
        },
        {
          "from": "forward",
          "to": "back",
          "kind": "normal"
        },
        {
          "from": "back",
          "to": "step",
          "kind": "normal"
        },
        {
          "from": "step",
          "to": "more",
          "kind": "normal"
        },
        {
          "from": "more",
          "to": "zero",
          "label": "Yes",
          "kind": "feedback"
        },
        {
          "from": "more",
          "to": "eval",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "eval",
          "to": "nograd",
          "kind": "normal"
        },
        {
          "from": "nograd",
          "to": "metrics",
          "kind": "normal"
        },
        {
          "from": "metrics",
          "to": "mode",
          "label": "Next epoch",
          "kind": "feedback"
        }
      ]
    },
    "3-1": {
      "title": "How text generation moves through Transformers",
      "caption": "Decoder-only generation example. A compatible tokenizer and checkpoint turn a text prompt into tensors and repeatedly predict the next token.",
      "lanes": [
        {
          "label": "Load assets",
          "nodes": [
            {
              "id": "checkpoint",
              "label": "Pinned model revision",
              "detail": "Load compatible trusted weights and configuration. Do not enable arbitrary remote code without review.",
              "tone": "store"
            },
            {
              "id": "tokenizer",
              "label": "Matching tokenizer",
              "detail": "Use the tokenizer from the intended model family and revision, including the prompt formatting convention.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Request preparation",
          "nodes": [
            {
              "id": "prompt",
              "label": "Prompt text",
              "detail": "For chat models, apply the documented chat template and generation prompt.",
              "tone": "input"
            },
            {
              "id": "encode",
              "label": "Tokenize prompt",
              "detail": "Convert text to token IDs, construct the attention mask and place tensors on the required device.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Generation",
          "nodes": [
            {
              "id": "forward",
              "label": "Forward pass",
              "detail": "Run the decoder to compute logits for the next token, reusing past key-value projections where supported.",
              "tone": "process"
            },
            {
              "id": "select",
              "label": "Select next token",
              "detail": "Apply the configured decoding strategy, such as greedy selection or bounded sampling.",
              "tone": "process"
            },
            {
              "id": "stop",
              "label": "Stop condition?",
              "detail": "End at a documented end token, maximum generated-token limit or other configured stopping criterion.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Response",
          "nodes": [
            {
              "id": "decode",
              "label": "Decode token IDs",
              "detail": "Convert generated IDs back to text. For decoder-only outputs, distinguish generated IDs from the original prompt if needed.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "checkpoint",
          "to": "forward",
          "kind": "normal"
        },
        {
          "from": "tokenizer",
          "to": "encode",
          "kind": "normal"
        },
        {
          "from": "prompt",
          "to": "encode",
          "kind": "normal"
        },
        {
          "from": "encode",
          "to": "forward",
          "kind": "normal"
        },
        {
          "from": "forward",
          "to": "select",
          "kind": "normal"
        },
        {
          "from": "select",
          "to": "stop",
          "kind": "normal"
        },
        {
          "from": "stop",
          "to": "forward",
          "label": "Append token and repeat",
          "kind": "feedback"
        },
        {
          "from": "stop",
          "to": "decode",
          "label": "Done",
          "kind": "conditional"
        },
        {
          "from": "tokenizer",
          "to": "decode",
          "kind": "normal"
        }
      ]
    }
  },
  "cloud-computing": {
    "1-0": {
      "title": "CPU and GPU divide an AI workload",
      "caption": "A typical GPU-accelerated inference application uses CPU threads for request handling and tokenization while supported tensor kernels execute on a GPU.",
      "lanes": [
        {
          "label": "Host workload",
          "nodes": [
            {
              "id": "request",
              "label": "Input request",
              "detail": "An authenticated service receives text and checks payload size and deadline.",
              "tone": "input"
            },
            {
              "id": "cpu",
              "label": "CPU prepares tensors",
              "detail": "Tokenization, request scheduling and orchestration usually happen on the host CPU.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Compute placement",
          "nodes": [
            {
              "id": "choice",
              "label": "GPU available?",
              "detail": "Check model compatibility, accelerator availability and sufficient device memory.",
              "tone": "decision"
            },
            {
              "id": "gpu",
              "label": "GPU tensor kernels",
              "detail": "Move required tensors to device memory. Parallel kernels execute attention and matrix operations.",
              "tone": "process"
            },
            {
              "id": "host",
              "label": "CPU tensor execution",
              "detail": "Use the supported CPU backend when appropriate. Latency and memory limits differ.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Return",
          "nodes": [
            {
              "id": "output",
              "label": "Process model output",
              "detail": "Return tokens or predictions through the host application. Decode text and validate output.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "request",
          "to": "cpu",
          "kind": "normal"
        },
        {
          "from": "cpu",
          "to": "choice",
          "kind": "normal"
        },
        {
          "from": "choice",
          "to": "gpu",
          "label": "Supported",
          "kind": "conditional"
        },
        {
          "from": "choice",
          "to": "host",
          "label": "CPU fallback",
          "kind": "conditional"
        },
        {
          "from": "gpu",
          "to": "output",
          "kind": "normal"
        },
        {
          "from": "host",
          "to": "output",
          "kind": "normal"
        }
      ]
    },
    "2-0": {
      "title": "A secure HTTPS request reaches an AI service",
      "caption": "Illustrative path for a publicly reachable HTTPS API. DNS resolves a name; TLS authenticates the server and protects transport; API authentication establishes caller identity.",
      "lanes": [
        {
          "label": "Client",
          "nodes": [
            {
              "id": "url",
              "label": "HTTPS request",
              "detail": "The client requests an approved endpoint using its hostname.",
              "tone": "input"
            },
            {
              "id": "dns",
              "label": "DNS lookup",
              "detail": "Resolve the hostname to a service or load-balancer address through the configured resolver.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Network connection",
          "nodes": [
            {
              "id": "tls",
              "label": "Establish TLS",
              "detail": "Connect to the resolved endpoint and validate the certificate and hostname. Do not bypass verification.",
              "tone": "process"
            },
            {
              "id": "edge",
              "label": "Load balancer",
              "detail": "Route the HTTPS request to a healthy backend. TLS may terminate here or continue to the backend according to policy.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Application boundary",
          "nodes": [
            {
              "id": "auth",
              "label": "Authorized request?",
              "detail": "Validate application credentials, permissions, request size and rate limits. Transport security does not replace authorization.",
              "tone": "decision"
            },
            {
              "id": "inference",
              "label": "AI service",
              "detail": "Process only allowed work with the intended model runtime and a bounded request deadline.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Response",
          "nodes": [
            {
              "id": "reply",
              "label": "HTTPS response",
              "detail": "Return the response through the configured secure connection.",
              "tone": "output"
            },
            {
              "id": "deny",
              "label": "Reject request",
              "detail": "Return a minimal authentication or validation error without exposing internal credentials.",
              "tone": "safety"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "url",
          "to": "dns",
          "kind": "normal"
        },
        {
          "from": "dns",
          "to": "tls",
          "label": "Resolved address",
          "kind": "normal"
        },
        {
          "from": "tls",
          "to": "edge",
          "kind": "normal"
        },
        {
          "from": "edge",
          "to": "auth",
          "kind": "normal"
        },
        {
          "from": "auth",
          "to": "inference",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "auth",
          "to": "deny",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "inference",
          "to": "reply",
          "kind": "normal"
        }
      ]
    },
    "2-2": {
      "title": "Choose storage by access pattern",
      "caption": "Separate block storage, shared file storage and object storage. Each exposes different semantics rather than serving as an interchangeable disk.",
      "lanes": [
        {
          "label": "Data needs",
          "nodes": [
            {
              "id": "need",
              "label": "Application data",
              "detail": "Identify whether the workload needs a mounted device, shared file paths or whole-object access.",
              "tone": "input"
            },
            {
              "id": "profile",
              "label": "Access pattern",
              "detail": "Compare access latency, sharing, durability, capacity and cost.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Storage choice",
          "nodes": [
            {
              "id": "block",
              "label": "Block volume",
              "detail": "A VM can mount block storage through a filesystem or use it directly. Useful for many database disk workloads.",
              "tone": "store"
            },
            {
              "id": "file",
              "label": "Shared filesystem",
              "detail": "Clients read and write hierarchical paths using an appropriate file protocol. Useful for shared-file workflows.",
              "tone": "store"
            },
            {
              "id": "object",
              "label": "Object storage",
              "detail": "Use an API to read or write objects addressed by bucket and key. Useful for immutable datasets and checkpoints.",
              "tone": "store"
            }
          ]
        },
        {
          "label": "Operational safeguards",
          "nodes": [
            {
              "id": "security",
              "label": "Protect stored data",
              "detail": "Apply scoped access, encryption requirements, lifecycle rules and tested recovery according to each storage type.",
              "tone": "safety"
            },
            {
              "id": "verify",
              "label": "Validate access and recovery",
              "detail": "Measure workload performance and verify backups, checksums or versioning where supported.",
              "tone": "output"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "need",
          "to": "profile",
          "kind": "normal"
        },
        {
          "from": "profile",
          "to": "block",
          "label": "Device",
          "kind": "conditional"
        },
        {
          "from": "profile",
          "to": "file",
          "label": "File paths",
          "kind": "conditional"
        },
        {
          "from": "profile",
          "to": "object",
          "label": "Objects",
          "kind": "conditional"
        },
        {
          "from": "block",
          "to": "security",
          "kind": "normal"
        },
        {
          "from": "file",
          "to": "security",
          "kind": "normal"
        },
        {
          "from": "object",
          "to": "security",
          "kind": "normal"
        },
        {
          "from": "security",
          "to": "verify",
          "kind": "normal"
        }
      ]
    },
    "3-0": {
      "title": "Least-privilege cloud identity and access",
      "caption": "A running inference workload reads a verified model artifact using its workload identity. The service should not contain long-lived access keys.",
      "lanes": [
        {
          "label": "Identity",
          "nodes": [
            {
              "id": "service",
              "label": "Inference workload",
              "detail": "Run the service with an assigned workload identity or role.",
              "tone": "input"
            },
            {
              "id": "creds",
              "label": "Short-lived credentials",
              "detail": "Obtain temporary credentials through the provider’s supported identity mechanism.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Authorization",
          "nodes": [
            {
              "id": "request",
              "label": "Read artifact request",
              "detail": "Request the specific versioned object with authenticated identity and expected resource identifier.",
              "tone": "process"
            },
            {
              "id": "policy",
              "label": "Permission allowed?",
              "detail": "The storage service evaluates applicable identity and resource policies, explicit denies and relevant conditions.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Outcome",
          "nodes": [
            {
              "id": "artifact",
              "label": "Allowed object read",
              "detail": "Retrieve only authorized bytes through a secure connection and verify artifact identity and checksum before loading.",
              "tone": "output"
            },
            {
              "id": "deny",
              "label": "Access denied",
              "detail": "Explicitly stop or degrade safely. Do not broaden permissions automatically or retry indefinitely.",
              "tone": "safety"
            },
            {
              "id": "audit",
              "label": "Sanitized audit record",
              "detail": "Record outcome, workload identity and resource reference without exposing credentials or content.",
              "tone": "store"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "service",
          "to": "creds",
          "kind": "normal"
        },
        {
          "from": "creds",
          "to": "request",
          "kind": "normal"
        },
        {
          "from": "request",
          "to": "policy",
          "kind": "normal"
        },
        {
          "from": "policy",
          "to": "artifact",
          "label": "Allowed",
          "kind": "conditional"
        },
        {
          "from": "policy",
          "to": "deny",
          "label": "Denied",
          "kind": "conditional"
        },
        {
          "from": "artifact",
          "to": "audit",
          "kind": "normal"
        },
        {
          "from": "deny",
          "to": "audit",
          "kind": "normal"
        }
      ]
    },
    "5-0": {
      "title": "Kubernetes routes work only to ready pods",
      "caption": "A typical deployment manages replicas; the scheduler assigns pending pods to eligible nodes, and Service endpoints include ready workloads.",
      "lanes": [
        {
          "label": "Control plane",
          "nodes": [
            {
              "id": "deploy",
              "label": "Deployment specification",
              "detail": "Declare container image, resource requests, replica count and health probes.",
              "tone": "input"
            },
            {
              "id": "replicas",
              "label": "ReplicaSet and pods",
              "detail": "The controller works towards the declared number of pods.",
              "tone": "process"
            },
            {
              "id": "schedule",
              "label": "Choose eligible node",
              "detail": "The scheduler finds a node satisfying requested CPU, memory, GPU and placement constraints.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Node execution",
          "nodes": [
            {
              "id": "runtime",
              "label": "Start container",
              "detail": "The kubelet coordinates the container runtime. Initialize the service and model.",
              "tone": "process"
            },
            {
              "id": "ready",
              "label": "Readiness passes?",
              "detail": "A readiness probe checks whether the application should receive traffic; liveness is a separate concern.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Traffic",
          "nodes": [
            {
              "id": "serve",
              "label": "Service endpoint",
              "detail": "Ready pods can receive requests through the Service’s configured networking.",
              "tone": "output"
            },
            {
              "id": "hold",
              "label": "Withhold traffic",
              "detail": "Unready pods remain unavailable through normal ready endpoints and can be rechecked.",
              "tone": "safety"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "deploy",
          "to": "replicas",
          "kind": "normal"
        },
        {
          "from": "replicas",
          "to": "schedule",
          "kind": "normal"
        },
        {
          "from": "schedule",
          "to": "runtime",
          "kind": "normal"
        },
        {
          "from": "runtime",
          "to": "ready",
          "kind": "normal"
        },
        {
          "from": "ready",
          "to": "serve",
          "label": "Yes",
          "kind": "conditional"
        },
        {
          "from": "ready",
          "to": "hold",
          "label": "No",
          "kind": "conditional"
        },
        {
          "from": "hold",
          "to": "ready",
          "label": "Recheck",
          "kind": "feedback"
        }
      ]
    },
    "7-0": {
      "title": "Deploy a secure model service in the cloud",
      "caption": "Reference architecture for a small cloud-hosted model API. Budget and load tests establish limits; approved artifacts and role-scoped access protect startup and serving.",
      "lanes": [
        {
          "label": "Deployment inputs",
          "nodes": [
            {
              "id": "artifact",
              "label": "Verified artifact store",
              "detail": "Keep model weights, tokenizer, expected hashes and configuration under versioned access-controlled storage.",
              "tone": "store"
            },
            {
              "id": "role",
              "label": "Workload role",
              "detail": "Grant the runtime read-only access to required artifacts and specific service capabilities.",
              "tone": "safety"
            }
          ]
        },
        {
          "label": "Startup",
          "nodes": [
            {
              "id": "init",
              "label": "Initialize compute",
              "detail": "Choose a CPU or GPU instance by measured memory and latency requirements. Fetch and verify artifacts before loading.",
              "tone": "process"
            },
            {
              "id": "ready",
              "label": "Readiness gate",
              "detail": "Expose only bounded health checks; route no application traffic until intended artifact initialization succeeds.",
              "tone": "decision"
            }
          ]
        },
        {
          "label": "Serving",
          "nodes": [
            {
              "id": "client",
              "label": "Authenticated API client",
              "detail": "Connect over TLS and present scoped credentials.",
              "tone": "input"
            },
            {
              "id": "edge",
              "label": "Gateway and limits",
              "detail": "Authenticate, authorize, cap request size and enforce a deadline and bounded admission.",
              "tone": "safety"
            },
            {
              "id": "worker",
              "label": "Ready inference service",
              "detail": "Generate with resource limits and return validated responses.",
              "tone": "process"
            }
          ]
        },
        {
          "label": "Operations",
          "nodes": [
            {
              "id": "observability",
              "label": "Monitor service",
              "detail": "Record latency percentiles, errors, utilization and permitted sanitized traces. Set budget alerts and test rollback.",
              "tone": "output"
            },
            {
              "id": "blocked",
              "label": "Block unsafe work",
              "detail": "Reject requests or withhold candidate traffic on startup failures, overload or unsafe authorization.",
              "tone": "safety"
            }
          ]
        }
      ],
      "edges": [
        {
          "from": "artifact",
          "to": "init",
          "kind": "normal"
        },
        {
          "from": "role",
          "to": "init",
          "kind": "normal"
        },
        {
          "from": "init",
          "to": "ready",
          "kind": "normal"
        },
        {
          "from": "ready",
          "to": "worker",
          "label": "Ready",
          "kind": "conditional"
        },
        {
          "from": "ready",
          "to": "blocked",
          "label": "Not ready",
          "kind": "conditional"
        },
        {
          "from": "client",
          "to": "edge",
          "kind": "normal"
        },
        {
          "from": "edge",
          "to": "worker",
          "label": "Authorized and admitted",
          "kind": "conditional"
        },
        {
          "from": "edge",
          "to": "blocked",
          "label": "Denied or overloaded",
          "kind": "conditional"
        },
        {
          "from": "worker",
          "to": "observability",
          "kind": "normal"
        },
        {
          "from": "blocked",
          "to": "observability",
          "kind": "normal"
        }
      ]
    }
  }
};
