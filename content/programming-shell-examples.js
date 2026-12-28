window.knowledgeProgrammingExamples = {
  "courseId": "programming-languages",
  "examples": [
    {
      "sectionId": "programming-languages-chapter-0-0",
      "language": "python",
      "code": "project = \"AI Engineer\"\nprint(\"Hello,\", project)\nprint(\"Ready to learn\")\n",
      "expectedOutput": "Hello, AI Engineer\nReady to learn",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-1",
      "language": "python",
      "code": "def fits_budget(prompt_tokens: int, answer_tokens: int, limit: int) -> bool:\n    return prompt_tokens >= 0 and answer_tokens >= 0 and prompt_tokens + answer_tokens <= limit\n\nprint(fits_budget(120, 60, 200))\nprint(fits_budget(180, 60, 200))\n",
      "expectedOutput": "True\nFalse",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-2",
      "language": "python",
      "code": "messages = [\"  hello \", \"hello\", \"good morning\", \" \"]\nseen = set()\nclean = []\nfor value in messages:\n    value = value.strip()\n    if value and value not in seen:\n        seen.add(value)\n        clean.append(value)\nprint(clean)\n",
      "expectedOutput": "['hello', 'good morning']",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-3",
      "language": "python",
      "code": "import json\n\nrows = ['{\"prompt\":\"Hi\",\"answer\":\"Hello\"}', '{\"prompt\":\"Missing\"}', 'not json']\naccepted = rejected = 0\nfor row in rows:\n    try:\n        record = json.loads(row)\n        if not isinstance(record, dict) or not all(\n            isinstance(record.get(k), str) and record[k].strip()\n            for k in (\"prompt\", \"answer\")\n        ):\n            raise ValueError(\"invalid record\")\n        accepted += 1\n    except (ValueError, TypeError):\n        rejected += 1\nprint(\"accepted:\", accepted)\nprint(\"rejected:\", rejected)\n",
      "expectedOutput": "accepted: 1\nrejected: 2",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-4",
      "language": "python",
      "code": "def total_tokens(counts: list[int]) -> int:\n    if any(n < 0 for n in counts):\n        raise ValueError(\"negative count\")\n    return sum(counts)\n\nassert total_tokens([12, 8]) == 20\nassert total_tokens([]) == 0\ntry:\n    total_tokens([-1])\nexcept ValueError:\n    print(\"negative input rejected\")\nelse:\n    raise AssertionError(\"invalid count accepted\")\nprint(\"tests passed\")\n",
      "expectedOutput": "negative input rejected\ntests passed",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-5",
      "language": "python",
      "code": "import asyncio\n\nasync def main():\n    limit = asyncio.Semaphore(2)\n    async def fetch(number):\n        async with limit:\n            await asyncio.sleep(0.001)\n            return number * 2\n    return await asyncio.wait_for(asyncio.gather(*(fetch(i) for i in [1, 2, 3])), 1)\n\nprint(asyncio.run(main()))\n",
      "expectedOutput": "[2, 4, 6]",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-6",
      "language": "python",
      "code": "import math\n\ndef cosine(left, right):\n    if len(left) != len(right):\n        raise ValueError(\"different dimensions\")\n    denom = math.sqrt(sum(v*v for v in left)*sum(v*v for v in right))\n    if denom == 0:\n        raise ValueError(\"zero vector\")\n    return sum(a*b for a, b in zip(left, right)) / denom\n\nprint(f\"{cosine([0.8, 0.6], [1, 0]):.2f}\")\nprint(f\"{cosine([0.8, 0.6], [0.6, 0.8]):.2f}\")\n",
      "expectedOutput": "0.80\n0.96",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-0",
      "language": "rust",
      "code": "fn main() {\n    let language = \"Rust\";\n    println!(\"Hello, {}!\", language);\n}\n",
      "expectedOutput": "Hello, Rust!",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-1",
      "language": "rust",
      "code": "fn inspect(text: &str) -> usize {\n    text.len()\n}\nfn main() {\n    let reply = String::from(\"AI\");\n    println!(\"{} bytes\", inspect(&reply));\n    println!(\"{}\", reply);\n}\n",
      "expectedOutput": "2 bytes\nAI",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-2",
      "language": "rust",
      "code": "fn budget(text: &str) -> Result<u32, &'static str> {\n    let parsed = text.parse::<u32>().map_err(|_| \"invalid number\")?;\n    if (1..=4096).contains(&parsed) { Ok(parsed) } else { Err(\"out of range\") }\n}\nfn main() {\n    for value in [\"512\", \"5000\", \"bad\"] {\n        match budget(value) {\n            Ok(n) => println!(\"accepted {n}\"),\n            Err(e) => println!(\"{e}\"),\n        }\n    }\n}\n",
      "expectedOutput": "accepted 512\nout of range\ninvalid number",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-3",
      "language": "rust",
      "code": "trait Model {\n    fn answer(&self, input: &str) -> String;\n}\nstruct Echo;\nimpl Model for Echo {\n    fn answer(&self, input: &str) -> String { format!(\"echo:{input}\") }\n}\nfn call<M: Model>(backend: &M, input: &str) -> String {\n    backend.answer(input)\n}\nfn main() {\n    let result = call(&Echo, \"test\");\n    assert_eq!(result, \"echo:test\");\n    println!(\"{}\", result);\n}\n",
      "expectedOutput": "echo:test",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-4",
      "language": "rust",
      "code": "fn main() {\n    let requests = [(true, 10u64), (false, 100u64), (true, 30u64)];\n    let successful: Vec<u64> = requests.iter().filter(|r| r.0).map(|r| r.1).collect();\n    let total: u64 = successful.iter().sum();\n    let average = total / successful.len() as u64;\n    println!(\"successful: {}\", successful.len());\n    println!(\"average: {} ms\", average);\n}\n",
      "expectedOutput": "successful: 2\naverage: 20 ms",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-5",
      "language": "rust",
      "code": "use std::{sync::mpsc, thread};\nfn main() {\n    let (tx, rx) = mpsc::sync_channel(1);\n    let worker = thread::spawn(move || {\n        for n in 1..=3 { tx.send(n * n).expect(\"receiver exists\"); }\n    });\n    let values: Vec<i32> = rx.iter().collect();\n    worker.join().expect(\"worker completed\");\n    println!(\"{values:?}\");\n}\n",
      "expectedOutput": "[1, 4, 9]",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-6",
      "language": "rust",
      "code": "fn acceptable(payload: &str, maximum_bytes: usize) -> bool {\n    !payload.is_empty() && payload.len() <= maximum_bytes\n}\nfn main() {\n    assert!(acceptable(\"1234\", 4));\n    assert!(!acceptable(\"\", 4));\n    assert!(!acceptable(\"12345\", 4));\n    println!(\"all boundary checks passed\");\n}\n",
      "expectedOutput": "all boundary checks passed",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-0",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Hello, Go\")\n    fmt.Println(\"Gateway ready\")\n}\n",
      "expectedOutput": "Hello, Go\nGateway ready",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-1",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    requests := []string{\"small\", \"large\", \"small\"}\n    counts := map[string]int{}\n    for _, model := range requests {\n        counts[model]++\n    }\n    fmt.Println(\"small:\", counts[\"small\"])\n    fmt.Println(\"large:\", counts[\"large\"])\n}\n",
      "expectedOutput": "small: 2\nlarge: 1",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-2",
      "language": "go",
      "code": "package main\n\nimport (\n    \"encoding/json\"\n    \"fmt\"\n    \"strings\"\n)\n\ntype Request struct {\n    Prompt string `json:\"prompt\"`\n    MaxTokens int `json:\"max_tokens\"`\n}\nfunc main() {\n    raw := []byte(`{\"prompt\":\"  hi  \",\"max_tokens\":64}`)\n    var request Request\n    if err := json.Unmarshal(raw, &request); err != nil {\n        fmt.Println(\"invalid JSON\")\n        return\n    }\n    if strings.TrimSpace(request.Prompt) == \"\" || request.MaxTokens < 1 || request.MaxTokens > 1024 {\n        fmt.Println(\"invalid request\")\n        return\n    }\n    fmt.Println(\"accepted:\", request.MaxTokens)\n}\n",
      "expectedOutput": "accepted: 64",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-3",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Model interface {\n    Answer(prompt string) string\n}\ntype Echo struct{}\nfunc (Echo) Answer(prompt string) string {\n    return \"echo:\" + prompt\n}\nfunc Reply(model Model, prompt string) string {\n    return model.Answer(prompt)\n}\nfunc main() {\n    fmt.Println(Reply(Echo{}, \"test\"))\n}\n",
      "expectedOutput": "echo:test",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-4",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    jobs := make(chan int, 2)\n    results := make(chan int)\n    go func() {\n        defer close(results)\n        for number := range jobs {\n            results <- number * number\n        }\n    }()\n    go func() {\n        defer close(jobs)\n        for _, n := range []int{1, 2, 3} { jobs <- n }\n    }()\n    for result := range results {\n        fmt.Println(result)\n    }\n}\n",
      "expectedOutput": "1\n4\n9",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-5",
      "language": "go",
      "code": "package main\n\nimport (\n    \"context\"\n    \"fmt\"\n)\nfunc main() {\n    ctx, cancel := context.WithCancel(context.Background())\n    cancel()\n    <-ctx.Done()\n    fmt.Println(ctx.Err())\n}\n",
      "expectedOutput": "context canceled",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-6",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc allowed(n int) bool { return n >= 1 && n <= 128 }\nfunc main() {\n    cases := []struct{ value int; want bool }{{1,true},{128,true},{0,false},{129,false}}\n    for _, test := range cases {\n        if allowed(test.value) != test.want { panic(\"boundary assertion failed\") }\n    }\n    fmt.Println(\"4 boundary tests passed\")\n}\n",
      "expectedOutput": "4 boundary tests passed",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-0",
      "language": "typescript",
      "code": "const project: string = \"AI Chat\";\nconst enabled: boolean = true;\nconsole.log(project);\nconsole.log(enabled ? \"ready\" : \"disabled\");\n",
      "expectedOutput": "AI Chat\nready",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-1",
      "language": "typescript",
      "code": "type Message = { role: \"user\" | \"assistant\"; text: string };\nconst messages: Message[] = [\n  { role: \"user\", text: \"hello\" },\n  { role: \"assistant\", text: \"hi\" },\n  { role: \"user\", text: \"thanks\" }\n];\nconst user = messages.filter(m => m.role === \"user\").map(m => m.text);\nconsole.log(user.join(\" | \"));\n",
      "expectedOutput": "hello | thanks",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-2",
      "language": "typescript",
      "code": "type RequestShape = { prompt: string; maxTokens: number };\nfunction isRequest(value: unknown): value is RequestShape {\n  if (typeof value !== \"object\" || value === null) return false;\n  const r = value as Record<string, unknown>;\n  return typeof r.prompt === \"string\" && r.prompt.trim().length > 0 &&\n    typeof r.maxTokens === \"number\" && Number.isInteger(r.maxTokens) &&\n    r.maxTokens >= 1 && r.maxTokens <= 512;\n}\nconsole.log(isRequest({ prompt: \"hi\", maxTokens: 64 }));\nconsole.log(isRequest({ prompt: \"\", maxTokens: 64 }));\nconsole.log(isRequest({ prompt: \"hi\", maxTokens: \"64\" }));\n",
      "expectedOutput": "true\nfalse\nfalse",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-3",
      "language": "typescript",
      "code": "async function lookup(id: number): Promise<string> {\n  return \"record-\" + id;\n}\nasync function main(): Promise<void> {\n  const results = await Promise.all([lookup(1), lookup(2)]);\n  console.log(results.join(\",\"));\n}\nmain().catch(error => console.error(String(error)));\n",
      "expectedOutput": "record-1,record-2",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-4",
      "language": "typescript",
      "code": "type Result<T> = { ok: true; value: T } | { ok: false; reason: string };\nfunction show(result: Result<string>): string {\n  return result.ok ? result.value : \"Error: \" + result.reason;\n}\nconsole.log(show({ ok: true, value: \"answer\" }));\nconsole.log(show({ ok: false, reason: \"timeout\" }));\n",
      "expectedOutput": "answer\nError: timeout",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-5",
      "language": "typescript",
      "code": "type State = { requestId: string; text: string; phase: \"streaming\" | \"complete\" };\ntype Token = { requestId: string; delta: string };\nfunction append(state: State, event: Token): State {\n  if (state.phase !== \"streaming\" || state.requestId !== event.requestId) return state;\n  return { ...state, text: state.text + event.delta };\n}\nlet state: State = { requestId: \"a\", text: \"\", phase: \"streaming\" };\nstate = append(state, { requestId: \"old\", delta: \"wrong\" });\nstate = append(state, { requestId: \"a\", delta: \"hello\" });\nconsole.log(state.text);\n",
      "expectedOutput": "hello",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-3-6",
      "language": "typescript",
      "code": "type Session = { userId: string };\ntype DocumentRecord = { id: string; ownerId: string };\nfunction mayRead(session: Session, document: DocumentRecord): boolean {\n  return session.userId === document.ownerId;\n}\nconst record: DocumentRecord = { id: \"d1\", ownerId: \"alice\" };\nif (!mayRead({userId:\"alice\"}, record)) throw new Error(\"owner rejected\");\nif (mayRead({userId:\"bob\"}, record)) throw new Error(\"unauthorized access\");\nconsole.log(\"access checks passed\");\n",
      "expectedOutput": "access checks passed",
      "brief": "Run the self-contained typescript example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-0",
      "language": "sql",
      "code": "CREATE TABLE requests (\n  id INTEGER PRIMARY KEY,\n  model TEXT NOT NULL,\n  tokens INTEGER NOT NULL CHECK (tokens >= 0)\n);\nINSERT INTO requests VALUES (1,'small',40),(2,'large',80);\nSELECT id,model,tokens FROM requests ORDER BY id;\n",
      "expectedOutput": "1|small|40\n2|large|80",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-1",
      "language": "sql",
      "code": "CREATE TABLE calls (id INTEGER PRIMARY KEY,status TEXT,latency_ms INTEGER);\nINSERT INTO calls VALUES (1,'ok',120),(2,'error',NULL),(3,'ok',80),(4,'ok',210);\nSELECT id,latency_ms FROM calls\nWHERE status='ok' AND latency_ms <= 150\nORDER BY latency_ms,id LIMIT 2;\n",
      "expectedOutput": "3|80\n1|120",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-2",
      "language": "sql",
      "code": "PRAGMA foreign_keys = ON;\nCREATE TABLE models (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE calls (id INTEGER PRIMARY KEY, model_id INTEGER REFERENCES models(id), tokens INTEGER);\nINSERT INTO models VALUES (1,'small'),(2,'large');\nINSERT INTO calls VALUES (101,1,25),(102,1,35),(103,2,100);\nSELECT c.id,m.name,c.tokens FROM calls c JOIN models m ON c.model_id=m.id ORDER BY c.id;\n",
      "expectedOutput": "101|small|25\n102|small|35\n103|large|100",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-3",
      "language": "sql",
      "code": "CREATE TABLE usage (model TEXT, status TEXT, tokens INTEGER);\nINSERT INTO usage VALUES ('small','ok',10),('small','ok',30),('small','error',0),('large','ok',90);\nSELECT model,status,COUNT(*),SUM(tokens) FROM usage\nGROUP BY model,status ORDER BY model,status;\n",
      "expectedOutput": "large|ok|1|90\nsmall|error|1|0\nsmall|ok|2|40",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-4",
      "language": "sql",
      "code": "CREATE TABLE events (id INTEGER PRIMARY KEY, user_id TEXT, minute INTEGER);\nINSERT INTO events VALUES (1,'a',10),(2,'a',20),(3,'b',12);\nWITH ranked AS (\n SELECT id,user_id,ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY minute,id) AS n\n FROM events\n)\nSELECT user_id,id FROM ranked WHERE n=1 ORDER BY user_id;\n",
      "expectedOutput": "a|1\nb|3",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-5",
      "language": "sql",
      "code": "CREATE TABLE results (id TEXT PRIMARY KEY, outcome TEXT NOT NULL);\nBEGIN;\nINSERT INTO results VALUES ('request-1','ok');\nCOMMIT;\nBEGIN;\nINSERT INTO results VALUES ('request-2','rejected');\nROLLBACK;\nSELECT id,outcome FROM results ORDER BY id;\n",
      "expectedOutput": "request-1|ok",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-4-6",
      "language": "sql",
      "code": "CREATE TABLE orders (id INTEGER PRIMARY KEY,customer TEXT,day INTEGER);\nINSERT INTO orders VALUES (1,'a',1),(2,'a',7),(3,'a',12),(4,'b',4);\nCREATE INDEX ix_customer_day ON orders(customer,day);\nSELECT COUNT(*) FROM orders WHERE customer='a' AND day<10;\n",
      "expectedOutput": "2",
      "brief": "Run the self-contained SQLite example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-0",
      "language": "bash",
      "code": "project=\"AI Workspace\"\nprintf 'Project: %s\\n' \"$project\"\nprintf 'Arguments stay intact when quoted.\\n'\n",
      "expectedOutput": "Project: AI Workspace\nArguments stay intact when quoted.",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-1",
      "language": "bash",
      "code": "model_dir='My Models/*'\nargs=(\"run\" \"$model_dir\")\nprintf 'argument count: %d\\n' \"${#args[@]}\"\nprintf '<%s>\\n' \"${args[@]}\"\n",
      "expectedOutput": "argument count: 2\n<run>\n<My Models/*>",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-2",
      "language": "bash",
      "code": "for stage in data train evaluate; do\n  printf 'stage: %s\\n' \"$stage\"\ndone\nif false; then\n  printf 'unexpected\\n'\nelse\n  printf 'failed check handled\\n'\nfi\n",
      "expectedOutput": "stage: data\nstage: train\nstage: evaluate\nfailed check handled",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-3",
      "language": "bash",
      "code": "set -o pipefail\nprintf '%s\\n' 'accepted:1' 'rejected:2' 'accepted:3' |\n  awk -F: '$1==\"accepted\" {count++} END {print \"accepted rows:\", count+0}'\n",
      "expectedOutput": "accepted rows: 2",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-4",
      "language": "bash",
      "code": "work=\"$(mktemp -d)\" || exit 1\nfile=\"$work/sample.txt\"\nprintf 'synthetic result\\n' > \"$file\"\ncat \"$file\"\nrm -- \"$file\"\nrmdir -- \"$work\"\n",
      "expectedOutput": "synthetic result",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-5",
      "language": "bash",
      "code": "run_stage() {\n  local stage=\"$1\"\n  case \"$stage\" in\n    validate|evaluate) printf '%s: done\\n' \"$stage\" ;;\n    *) printf 'unknown stage\\n' >&2; return 2 ;;\n  esac\n}\nrun_stage validate && run_stage evaluate\n",
      "expectedOutput": "validate: done\nevaluate: done",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-5-6",
      "language": "bash",
      "code": "check_equal() {\n  if [[ \"$1\" != \"$2\" ]]; then\n    printf 'check failed\\n' >&2\n    return 1\n  fi\n}\ncheck_equal \"ready\" \"ready\" || exit 1\ncheck_equal \"version-1\" \"version-1\" || exit 1\nprintf '2 checks passed\\n'\n",
      "expectedOutput": "2 checks passed",
      "brief": "Run the self-contained bash example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    }
  ]
};
