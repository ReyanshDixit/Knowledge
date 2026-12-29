window.knowledgeSupplementalCourseCatalog = [
  {
    "id": "langchain-ecosystem",
    "title": "LangChain Ecosystem",
    "label": "LangChain Ecosystem",
    "scope": "supplemental",
    "description": "LangChain orchestration, LangGraph agents, retrieval, LangSmith, Langfuse, OpenTelemetry, evaluation and production.",
    "path": "content/courses/langchain-ecosystem/course.json",
    "source_sha256": "e75e09c6d59a785a0110cf508a1b0f575f9ad9c72b69b26449692ac99ced585e",
    "manifest": "content/courses/langchain-ecosystem/manifest.json",
    "reader": "content/courses/langchain-ecosystem/reader.html",
    "status": "published",
    "ready": [
      "en",
      "hi-Latn"
    ],
    "chapter_count": 28,
    "diagram_count": 28,
    "lab_count": 28,
    "parts": [
      {
        "number": 1,
        "titles": {
          "en": "Foundations",
          "hi-Latn": "Foundations: shuruaat"
        },
        "chapters": [
          "langchain-01",
          "langchain-02",
          "langchain-03",
          "langchain-04",
          "langchain-05",
          "langchain-06",
          "langchain-07",
          "langchain-08"
        ]
      },
      {
        "number": 2,
        "titles": {
          "en": "Building blocks and tracing basics",
          "hi-Latn": "Building blocks aur tracing ki shuruaat"
        },
        "chapters": [
          "langchain-09",
          "langchain-10",
          "langchain-11",
          "langchain-12",
          "langchain-13",
          "langchain-14"
        ]
      },
      {
        "number": 3,
        "titles": {
          "en": "Agents and state graphs",
          "hi-Latn": "Agents aur state graphs"
        },
        "chapters": [
          "langchain-15",
          "langchain-16",
          "langchain-17",
          "langchain-18"
        ]
      },
      {
        "number": 4,
        "titles": {
          "en": "Observability and evaluation",
          "hi-Latn": "Observability aur evaluation"
        },
        "chapters": [
          "langchain-19",
          "langchain-20",
          "langchain-21",
          "langchain-22",
          "langchain-23"
        ]
      },
      {
        "number": 5,
        "titles": {
          "en": "Advanced engineering and production",
          "hi-Latn": "Advanced engineering aur production"
        },
        "chapters": [
          "langchain-24",
          "langchain-25",
          "langchain-26",
          "langchain-27",
          "langchain-28"
        ]
      }
    ],
    "aliases": [
      "LangChain Ecosystem",
      "LangChain",
      "LangGraph",
      "LangSmith",
      "Langfuse",
      "LCEL",
      "Runnable",
      "OpenTelemetry",
      "LLM observability",
      "prompt management",
      "evaluation-driven development"
    ],
    "prerequisites": [
      {
        "course": "harness",
        "anchor": "harness-chapter-1-2",
        "title": "Harness: request flow"
      },
      {
        "course": "ai-agents",
        "anchor": "ai-agents-chapter-0-7",
        "title": "AI Agents: agent loop"
      },
      {
        "course": "rag-systems",
        "anchor": "rag-systems-chapter-0-0",
        "title": "RAG Systems: retrieval-augmented generation"
      },
      {
        "course": "fine-tuning",
        "anchor": "fine-tuning-block-180",
        "title": "Fine-tuning: prompt engineering"
      },
      {
        "course": "ai-production",
        "anchor": "ai-production-chapter-3-1",
        "title": "AI Systems & MLOps: release gates"
      }
    ],
    "chapters": [
      {
        "id": "langchain-01",
        "number": 1,
        "slug": "why-orchestration",
        "title": "Why orchestration frameworks exist",
        "titles": {
          "en": "Why orchestration frameworks exist",
          "hi-Latn": "Orchestration frameworks kyun chahiye"
        },
        "part": 1,
        "aliases": [
          "LangChain",
          "orchestration frameworks"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=1",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/01.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/01.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/01.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/01.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/01.py",
        "related": []
      },
      {
        "id": "langchain-02",
        "number": 2,
        "slug": "llm-api-provider-abstraction",
        "title": "LLM API basics and the provider abstraction",
        "titles": {
          "en": "LLM API basics and the provider abstraction",
          "hi-Latn": "LLM API basics aur provider abstraction"
        },
        "part": 1,
        "aliases": [
          "LLM API",
          "provider abstraction"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=2",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/02.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/02.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/02.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/02.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/02.py",
        "related": []
      },
      {
        "id": "langchain-03",
        "number": 3,
        "slug": "langchain-packages-v1",
        "title": "LangChain package layout and v1 changes",
        "titles": {
          "en": "LangChain package layout and v1 changes",
          "hi-Latn": "LangChain package layout aur v1 changes"
        },
        "part": 1,
        "aliases": [
          "langchain-core",
          "langchain-community",
          "provider integrations",
          "LangChain v1"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=3",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/03.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/03.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/03.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/03.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/03.py",
        "related": []
      },
      {
        "id": "langchain-04",
        "number": 4,
        "slug": "messages-prompt-templates",
        "title": "Messages, prompts and prompt templates",
        "titles": {
          "en": "Messages, prompts and prompt templates",
          "hi-Latn": "Messages, prompts aur prompt templates"
        },
        "part": 1,
        "aliases": [
          "prompt templates",
          "chat messages"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=4",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/04.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/04.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/04.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/04.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/04.py",
        "related": []
      },
      {
        "id": "langchain-05",
        "number": 5,
        "slug": "chat-completion-runnables",
        "title": "Chat models, completion models and the Runnable interface",
        "titles": {
          "en": "Chat models, completion models and the Runnable interface",
          "hi-Latn": "Chat models, completion models aur Runnable interface"
        },
        "part": 1,
        "aliases": [
          "Runnable",
          "chat models",
          "completion models"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=5",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/05.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/05.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/05.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/05.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/05.py",
        "related": [
          {
            "course": "harness",
            "anchor": "harness-chapter-0-6",
            "title": "Harness: context window"
          }
        ]
      },
      {
        "id": "langchain-06",
        "number": 6,
        "slug": "structured-output-parsers",
        "title": "Output parsers and structured output",
        "titles": {
          "en": "Output parsers and structured output",
          "hi-Latn": "Output parsers aur structured output"
        },
        "part": 1,
        "aliases": [
          "output parsers",
          "structured output"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=6",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/06.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/06.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/06.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/06.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/06.py",
        "related": []
      },
      {
        "id": "langchain-07",
        "number": 7,
        "slug": "lcel-fundamentals",
        "title": "LCEL fundamentals",
        "titles": {
          "en": "LCEL fundamentals",
          "hi-Latn": "LCEL fundamentals"
        },
        "part": 1,
        "aliases": [
          "LCEL",
          "LangChain Expression Language"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=7",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/07.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/07.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/07.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/07.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/07.py",
        "related": []
      },
      {
        "id": "langchain-08",
        "number": 8,
        "slug": "branching-parallel-streaming",
        "title": "Chaining, branching, parallelism and streaming",
        "titles": {
          "en": "Chaining, branching, parallelism and streaming",
          "hi-Latn": "Chaining, branching, parallelism aur streaming"
        },
        "part": 1,
        "aliases": [
          "branching",
          "parallelism",
          "streaming"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=8",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/08.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/08.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/08.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/08.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/08.py",
        "related": []
      },
      {
        "id": "langchain-09",
        "number": 9,
        "slug": "embeddings-vector-stores-retrievers",
        "title": "Embeddings, vector stores, and retrievers",
        "titles": {
          "en": "Embeddings, vector stores, and retrievers",
          "hi-Latn": "Embeddings, vector stores aur retrievers"
        },
        "part": 2,
        "aliases": [
          "embeddings",
          "vector stores",
          "retrievers"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=9",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/09.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/09.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/09.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/09.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/09.py",
        "related": [
          {
            "course": "rag-systems",
            "anchor": "rag-systems-chapter-2-0",
            "title": "RAG Systems: embeddings"
          }
        ]
      },
      {
        "id": "langchain-10",
        "number": 10,
        "slug": "document-loaders-text-splitters",
        "title": "Document loaders and text splitters",
        "titles": {
          "en": "Document loaders and text splitters",
          "hi-Latn": "Document loaders aur text splitters"
        },
        "part": 2,
        "aliases": [
          "document loaders",
          "text splitters"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=10",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/10.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/10.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/10.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/10.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/10.py",
        "related": []
      },
      {
        "id": "langchain-11",
        "number": 11,
        "slug": "rag-chain-end-to-end",
        "title": "A RAG chain end to end",
        "titles": {
          "en": "A RAG chain end to end",
          "hi-Latn": "RAG chain end to end"
        },
        "part": 2,
        "aliases": [
          "RAG chains",
          "retrieval augmented generation"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=11",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/11.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/11.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/11.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/11.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/11.py",
        "related": [
          {
            "course": "rag-systems",
            "anchor": "rag-systems-chapter-0-0",
            "title": "RAG Systems: retrieval-augmented generation"
          }
        ]
      },
      {
        "id": "langchain-12",
        "number": 12,
        "slug": "tools-function-calling-chains",
        "title": "Tools, function calling, and tool-using chains",
        "titles": {
          "en": "Tools, function calling, and tool-using chains",
          "hi-Latn": "Tools, function calling aur tool-using chains"
        },
        "part": 2,
        "aliases": [
          "function calling",
          "tool calling"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=12",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/12.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/12.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/12.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/12.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/12.py",
        "related": [
          {
            "course": "harness",
            "anchor": "harness-chapter-2-0",
            "title": "Harness: tool calling"
          },
          {
            "course": "ai-agents",
            "anchor": "ai-agents-chapter-0-11",
            "title": "AI Agents: function selection"
          }
        ]
      },
      {
        "id": "langchain-13",
        "number": 13,
        "slug": "memory-conversation-state",
        "title": "Memory and conversation state",
        "titles": {
          "en": "Memory and conversation state",
          "hi-Latn": "Memory aur conversation state"
        },
        "part": 2,
        "aliases": [
          "memory",
          "conversation state"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=13",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/13.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/13.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/13.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/13.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/13.py",
        "related": []
      },
      {
        "id": "langchain-14",
        "number": 14,
        "slug": "callbacks-tracing-run-metadata",
        "title": "Callbacks, tracing hooks, and run metadata",
        "titles": {
          "en": "Callbacks, tracing hooks, and run metadata",
          "hi-Latn": "Callbacks, tracing hooks aur run metadata"
        },
        "part": 2,
        "aliases": [
          "callbacks",
          "tracing hooks",
          "run metadata"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=14",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/14.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/14.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/14.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/14.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/14.py",
        "related": []
      },
      {
        "id": "langchain-15",
        "number": 15,
        "slug": "langgraph-state-nodes-edges",
        "title": "LangGraph fundamentals: state, nodes and edges",
        "titles": {
          "en": "LangGraph fundamentals: state, nodes and edges",
          "hi-Latn": "LangGraph fundamentals: state, nodes aur edges"
        },
        "part": 3,
        "aliases": [
          "LangGraph",
          "state graphs"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=15",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/15.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/15.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/15.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/15.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/15.py",
        "related": [
          {
            "course": "ai-agents",
            "anchor": "ai-agents-chapter-0-7",
            "title": "AI Agents: agent loop"
          }
        ]
      },
      {
        "id": "langchain-16",
        "number": 16,
        "slug": "langgraph-checkpoints-human-review",
        "title": "State machines, checkpointing and human review",
        "titles": {
          "en": "State machines, checkpointing and human review",
          "hi-Latn": "State machines, checkpointing aur human review"
        },
        "part": 3,
        "aliases": [
          "checkpointing",
          "human in the loop",
          "time travel",
          "resumability"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=16",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/16.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/16.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/16.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/16.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/16.py",
        "related": []
      },
      {
        "id": "langchain-17",
        "number": 17,
        "slug": "langgraph-multi-agent-patterns",
        "title": "Multi-agent patterns: routing and bounded workers",
        "titles": {
          "en": "Multi-agent patterns: routing and bounded workers",
          "hi-Latn": "Multi-agent patterns: routing aur bounded workers"
        },
        "part": 3,
        "aliases": [
          "multi-agent",
          "routing"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=17",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/17.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/17.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/17.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/17.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/17.py",
        "related": []
      },
      {
        "id": "langchain-18",
        "number": 18,
        "slug": "langgraph-tool-permission-boundaries",
        "title": "Graph tool calling: sandboxing and permissions",
        "titles": {
          "en": "Graph tool calling: sandboxing and permissions",
          "hi-Latn": "Graph tool calling: sandboxing aur permissions"
        },
        "part": 3,
        "aliases": [
          "tool sandbox",
          "permissions"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=18",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/18.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/18.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/18.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/18.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/18.py",
        "related": [
          {
            "course": "harness",
            "anchor": "harness-chapter-2-3",
            "title": "Harness: authorization"
          }
        ]
      },
      {
        "id": "langchain-19",
        "number": 19,
        "slug": "langsmith-tracing",
        "title": "LangSmith: projects, runs, traces and datasets",
        "titles": {
          "en": "LangSmith: projects, runs, traces and datasets",
          "hi-Latn": "LangSmith: projects, runs, traces aur datasets"
        },
        "part": 4,
        "aliases": [
          "LangSmith",
          "trace anatomy",
          "datasets"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=19",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/19.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/19.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/19.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/19.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/19.py",
        "related": [
          {
            "course": "harness",
            "anchor": "harness-chapter-2-9",
            "title": "Harness: telemetry"
          }
        ]
      },
      {
        "id": "langchain-20",
        "number": 20,
        "slug": "langsmith-evaluation",
        "title": "LangSmith evaluators, experiments and judge calibration",
        "titles": {
          "en": "LangSmith evaluators, experiments and judge calibration",
          "hi-Latn": "LangSmith evaluators, experiments aur judge calibration"
        },
        "part": 4,
        "aliases": [
          "LangSmith evaluators",
          "LLM-as-judge",
          "judge calibration"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=20",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/20.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/20.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/20.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/20.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/20.py",
        "related": [
          {
            "course": "ai-agents",
            "anchor": "ai-agents-chapter-3-4",
            "title": "AI Agents: evaluation"
          }
        ]
      },
      {
        "id": "langchain-21",
        "number": 21,
        "slug": "langfuse",
        "title": "Langfuse: traces, prompts, evals and self-hosting",
        "titles": {
          "en": "Langfuse: traces, prompts, evals and self-hosting",
          "hi-Latn": "Langfuse: traces, prompts, evals aur self-hosting"
        },
        "part": 4,
        "aliases": [
          "Langfuse",
          "LangFuse",
          "prompt management",
          "self-hosting"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=21",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/21.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/21.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/21.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/21.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/21.py",
        "related": []
      },
      {
        "id": "langchain-22",
        "number": 22,
        "slug": "opentelemetry",
        "title": "OpenTelemetry: framework-agnostic tracing",
        "titles": {
          "en": "OpenTelemetry: framework-agnostic tracing",
          "hi-Latn": "OpenTelemetry: framework-agnostic tracing"
        },
        "part": 4,
        "aliases": [
          "OpenTelemetry",
          "LLM observability",
          "OTel"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=22",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/22.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/22.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/22.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/22.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/22.py",
        "related": [
          {
            "course": "ai-production",
            "anchor": "ai-production-chapter-4-0",
            "title": "AI Systems & MLOps: traces"
          }
        ]
      },
      {
        "id": "langchain-23",
        "number": 23,
        "slug": "observability-decision",
        "title": "Choosing LangSmith, Langfuse or a portable alternative",
        "titles": {
          "en": "Choosing LangSmith, Langfuse or a portable alternative",
          "hi-Latn": "LangSmith, Langfuse ya portable alternative kaise choose karein"
        },
        "part": 4,
        "aliases": [
          "observability comparison",
          "LangSmith vs Langfuse"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=23",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/23.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/23.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/23.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/23.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/23.py",
        "related": []
      },
      {
        "id": "langchain-24",
        "number": 24,
        "slug": "evaluation-and-prompt-versioning",
        "title": "Evaluation-driven development and prompt versioning",
        "titles": {
          "en": "Evaluation-driven development and prompt versioning",
          "hi-Latn": "Evaluation-driven development aur prompt versioning"
        },
        "part": 5,
        "aliases": [
          "evaluation-driven development",
          "prompt management",
          "prompt versioning",
          "regression gates"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=24",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/24.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/24.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/24.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/24.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/24.py",
        "related": [
          {
            "course": "fine-tuning",
            "anchor": "fine-tuning-block-255",
            "title": "Fine-tuning: baseline evaluation"
          },
          {
            "course": "ai-production",
            "anchor": "ai-production-chapter-3-1",
            "title": "AI Systems & MLOps: release gates"
          }
        ]
      },
      {
        "id": "langchain-25",
        "number": 25,
        "slug": "cost-latency-and-token-tracking",
        "title": "Cost, latency and token tracking",
        "titles": {
          "en": "Cost, latency and token tracking",
          "hi-Latn": "Cost, latency aur token tracking"
        },
        "part": 5,
        "aliases": [
          "cost",
          "latency",
          "token tracking"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=25",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/25.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/25.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/25.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/25.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/25.py",
        "related": []
      },
      {
        "id": "langchain-26",
        "number": 26,
        "slug": "production-deployment",
        "title": "Production deployment and recovery",
        "titles": {
          "en": "Production deployment and recovery",
          "hi-Latn": "Production deployment aur recovery"
        },
        "part": 5,
        "aliases": [
          "deployment",
          "recovery"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=26",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/26.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/26.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/26.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/26.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/26.py",
        "related": [
          {
            "course": "ai-production",
            "anchor": "ai-production-chapter-4-2",
            "title": "AI Systems & MLOps: rollback"
          }
        ]
      },
      {
        "id": "langchain-27",
        "number": 27,
        "slug": "security-and-guardrails",
        "title": "Security: prompt injection, tool misuse and privacy",
        "titles": {
          "en": "Security: prompt injection, tool misuse and privacy",
          "hi-Latn": "Security: prompt injection, tool misuse aur privacy"
        },
        "part": 5,
        "aliases": [
          "prompt injection",
          "tool misuse",
          "PII",
          "guardrails"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=27",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/27.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/27.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/27.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/27.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/27.py",
        "related": [
          {
            "course": "harness",
            "anchor": "harness-chapter-2-3",
            "title": "Harness: authorization"
          }
        ]
      },
      {
        "id": "langchain-28",
        "number": 28,
        "slug": "migration-to-v1",
        "title": "Migration to LangChain v1 and LangGraph v1",
        "titles": {
          "en": "Migration to LangChain v1 and LangGraph v1",
          "hi-Latn": "LangChain v1 aur LangGraph v1 migration"
        },
        "part": 5,
        "aliases": [
          "migration",
          "LangChain v1 migration",
          "LangGraph v1 migration"
        ],
        "href": "content/courses/langchain-ecosystem/reader.html?chapter=28",
        "diagram": {
          "renderer": "static-svg",
          "svg": "content/courses/langchain-ecosystem/diagrams/28.svg",
          "mermaid": "content/courses/langchain-ecosystem/diagrams/28.mmd",
          "text": "content/courses/langchain-ecosystem/diagrams/28.txt",
          "source": "content/courses/langchain-ecosystem/diagrams/28.md",
          "motion": "static"
        },
        "lab": "content/courses/langchain-ecosystem/labs/28.py",
        "related": []
      }
    ]
  }
];
