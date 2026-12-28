window.knowledgeProgrammingExamples = {
  "courseId": "programming-languages",
  "examples": [
    {
      "sectionId": "programming-languages-chapter-0-0",
      "language": "python",
      "code": "print(\"Hello, World!\")\nprint(\"My first program\")\n",
      "expectedOutput": "Hello, World!\nMy first program\n",
      "brief": "Edit the greeting, preserve the quotes, and run."
    },
    {
      "sectionId": "programming-languages-chapter-0-1",
      "language": "python",
      "code": "cups = 2\nprice = 15\ntotal = cups * price\ncups = cups + 1\nprint(cups)\nprint(total)\nprint(cups * price)\n",
      "expectedOutput": "3\n30\n45\n",
      "brief": "Predict each line after changing cups."
    },
    {
      "sectionId": "programming-languages-chapter-0-2",
      "language": "python",
      "code": "raw = \"12\"\ncount = int(raw)\nscore = float(\"0.75\")\nprint(type(raw).__name__, type(count).__name__)\nprint(count + 2, score)\nprint(type(True).__name__, None is None)\n",
      "expectedOutput": "str int\n14 0.75\nbool True\n",
      "brief": "Change the input strings and inspect their types."
    },
    {
      "sectionId": "programming-languages-chapter-0-3",
      "language": "python",
      "code": "name = input()\nquantity = int(input())\nprice = 15\nprint(f\"Customer: {name}\")\nprint(f\"Total: {quantity * price}\")\n",
      "expectedOutput": "Customer: Asha\nTotal: 45\n",
      "brief": "Edit the two supplied stdin lines: name and quantity.",
      "stdin": "Asha\n3\n"
    },
    {
      "sectionId": "programming-languages-chapter-0-4",
      "language": "python",
      "code": "records = 17\nbatch_size = 5\nprint(records + 3, records - 3)\nprint(records * 2, records / 2)\nprint(records // batch_size, records % batch_size)\nprint(2 ** 3)\n",
      "expectedOutput": "20 14\n34 8.5\n3 2\n8\n",
      "brief": "Change the number of records and batch size."
    },
    {
      "sectionId": "programming-languages-chapter-0-5",
      "language": "python",
      "code": "tokens = 80\nlimit = 100\nenabled = True\nprint(tokens == limit, tokens < limit)\nprint(enabled and tokens <= limit)\ntokens += 30\nprint(tokens)\nprint(not (tokens <= limit))\n",
      "expectedOutput": "False True\nTrue\n110\nTrue\n",
      "brief": "Explore boundary comparisons and the not operator."
    },
    {
      "sectionId": "programming-languages-chapter-0-6",
      "language": "python",
      "code": "print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 3 ** 2)\nsubtotal = 100\ndiscount = 20\nfee = 5\nprint((subtotal - discount) + fee)\n",
      "expectedOutput": "14\n20\n512\n85\n",
      "brief": "Predict the output of each expression."
    },
    {
      "sectionId": "programming-languages-chapter-0-7",
      "language": "python",
      "code": "tokens = 120\nlimit = 100\nif tokens < 0:\n    print(\"Invalid token count\")\nelif tokens > limit:\n    print(\"Too large\")\nelse:\n    print(\"Accepted\")\nprint(\"Validation complete\")\n",
      "expectedOutput": "Too large\nValidation complete\n",
      "brief": "Run with -1, 100 and 101."
    },
    {
      "sectionId": "programming-languages-chapter-0-8",
      "language": "python",
      "code": "allowed_docs = []\nconfidence = 0.0\nprint(bool(allowed_docs))\nprint(bool(\"false\"))\nif confidence is None:\n    print(\"Missing\")\nelse:\n    print(\"Confidence:\", confidence)\nif allowed_docs:\n    print(\"Evidence available\")\nelse:\n    print(\"No evidence\")\n",
      "expectedOutput": "False\nTrue\nConfidence: 0.0\nNo evidence\n",
      "brief": "Compare zero, None and empty versus nonempty lists."
    },
    {
      "sectionId": "programming-languages-chapter-0-9",
      "language": "python",
      "code": "counts = [10, 25, 15]\ntotal = 0\nfor index, count in enumerate(counts, start=1):\n    print(index, count)\n    total += count\nprint(\"Total:\", total)\nprint(list(range(2, 5)))\n",
      "expectedOutput": "1 10\n2 25\n3 15\nTotal: 50\n[2, 3, 4]\n",
      "brief": "Add another count and predict the result."
    },
    {
      "sectionId": "programming-languages-chapter-0-10",
      "language": "python",
      "code": "statuses = [\"temporary\", \"temporary\", \"ok\"]\nattempt = 0\nwhile attempt < min(3, len(statuses)):\n    status = statuses[attempt]\n    attempt += 1\n    if status == \"temporary\":\n        print(\"Retry\", attempt)\n        continue\n    print(\"Success\", attempt)\n    break\nelse:\n    print(\"Attempt limit reached\")\n",
      "expectedOutput": "Retry 1\nRetry 2\nSuccess 3\n",
      "brief": "Try all temporary outcomes and verify termination."
    },
    {
      "sectionId": "programming-languages-chapter-0-11",
      "language": "python",
      "code": "raw = \"  Hello AI engineer  \"\ntext = raw.strip()\nprint(text)\nprint(text[:5])\nprint(text[-8:])\nprint(text.lower())\nprint(len(text.split()))\n",
      "expectedOutput": "Hello AI engineer\nHello\nengineer\nhello ai engineer\n3\n",
      "brief": "Edit the text and explore slice boundaries."
    },
    {
      "sectionId": "programming-languages-chapter-0-12",
      "language": "python",
      "code": "counts = [12, 8, 20]\ncounts.append(10)\nworking = counts.copy()\nworking.append(6)\nprint(counts)\nprint(working)\nprint(working[1:3])\nprint(sum(counts))\n",
      "expectedOutput": "[12, 8, 20, 10]\n[12, 8, 20, 10, 6]\n[8, 20]\n50\n",
      "brief": "Replace copy with assignment and compare both values."
    },
    {
      "sectionId": "programming-languages-chapter-0-13",
      "language": "python",
      "code": "record = (\"doc-1\", 48)\ndoc_id, tokens = record\nprint(doc_id, tokens)\nfound = {\"doc-1\", \"doc-2\", \"doc-1\"}\nallowed = {\"doc-2\", \"doc-3\"}\nprint(sorted(found))\nprint(sorted(found & allowed))\n",
      "expectedOutput": "doc-1 48\n['doc-1', 'doc-2']\n['doc-2']\n",
      "brief": "Change the set of allowed document IDs."
    },
    {
      "sectionId": "programming-languages-chapter-0-14",
      "language": "python",
      "code": "config = {\"model\": \"demo-small\", \"requests\": 2}\nprint(config[\"model\"])\nprint(config.get(\"temperature\", 0.2))\nconfig[\"requests\"] += 1\nfor key, value in config.items():\n    print(key, value)\n",
      "expectedOutput": "demo-small\n0.2\nmodel demo-small\nrequests 3\n",
      "brief": "Add a toy configuration setting."
    },
    {
      "sectionId": "programming-languages-chapter-0-15",
      "language": "python",
      "code": "def calculate_total(quantity, unit_price):\n    total = quantity * unit_price\n    return total\n\ntotal = 100\nprint(calculate_total(3, 15))\nprint(total)\nprint(calculate_total(2, 10))\n",
      "expectedOutput": "45\n100\n20\n",
      "brief": "Try different values without changing the function's body."
    },
    {
      "sectionId": "programming-languages-chapter-0-16",
      "language": "python",
      "code": "import math\n\ndef rounded_cost(tokens, rate=2):\n    return math.ceil(tokens * rate)\n\nprint(rounded_cost(3))\nprint(rounded_cost(3, rate=1.5))\nprint(math.sqrt(81))\n",
      "expectedOutput": "6\n5\n9.0\n",
      "brief": "Supply different positional and named arguments."
    },
    {
      "sectionId": "programming-languages-chapter-0-17",
      "language": "python",
      "code": "def parse_count(raw):\n    count = int(raw)\n    if count < 0:\n        raise ValueError(\"Negative count\")\n    return count\n\nfor raw in [\"12\", \"oops\", \"-3\"]:\n    try:\n        print(parse_count(raw))\n    except ValueError:\n        print(\"Invalid:\", raw)\n",
      "expectedOutput": "12\nInvalid: oops\nInvalid: -3\n",
      "brief": "Test invalid text, zero, and negative numbers."
    },
    {
      "sectionId": "programming-languages-chapter-0-18",
      "language": "python",
      "code": "with open(\"lesson_example.txt\", \"w\", encoding=\"utf-8\") as handle:\n    handle.write(\"hello\\nmodel\\n\")\n\nwith open(\"lesson_example.txt\", \"r\", encoding=\"utf-8\") as handle:\n    for line in handle:\n        print(line.strip())\n",
      "expectedOutput": "hello\nmodel\n",
      "brief": "Create only your own disposable sample file."
    },
    {
      "sectionId": "programming-languages-chapter-0-19",
      "language": "python",
      "code": "class TokenTracker:\n    def __init__(self):\n        self.total = 0\n\n    def record(self, count):\n        if count < 0:\n            raise ValueError(\"Negative count\")\n        self.total += count\n\nfirst = TokenTracker()\nsecond = TokenTracker()\nfirst.record(12)\nfirst.record(8)\nsecond.record(5)\nprint(first.total)\nprint(second.total)\n",
      "expectedOutput": "20\n5\n",
      "brief": "Create a third tracker and inspect independent state."
    },
    {
      "sectionId": "programming-languages-chapter-0-20",
      "language": "python",
      "code": "counts = [3, -1, 5, 0, 7]\nvalid = [n for n in counts if n > 0]\ndoubled = [n * 2 for n in valid]\nmapping = {n: n * 2 for n in valid}\nprint(valid)\nprint(doubled)\nprint(mapping)\n",
      "expectedOutput": "[3, 5, 7]\n[6, 10, 14]\n{3: 6, 5: 10, 7: 14}\n",
      "brief": "Rewrite the first comprehension using a regular loop."
    },
    {
      "sectionId": "programming-languages-chapter-0-21",
      "language": "python",
      "code": "def squares(limit):\n    for value in range(limit):\n        yield value * value\n\nstream = squares(5)\nprint(next(stream))\nprint(next(stream))\nprint(list(stream))\nprint(list(stream))\n",
      "expectedOutput": "0\n1\n[4, 9, 16]\n[]\n",
      "brief": "Predict how the generator advances after each call."
    },
    {
      "sectionId": "programming-languages-chapter-0-22",
      "language": "python",
      "code": "import unittest\n\ndef total_tokens(counts: list[int]) -> int:\n    if any(count < 0 for count in counts):\n        raise ValueError(\"Negative token count\")\n    return sum(counts)\n\ntest = unittest.TestCase()\ntest.assertEqual(total_tokens([5, 10]), 15)\ntest.assertEqual(total_tokens([]), 0)\nwith test.assertRaises(ValueError):\n    total_tokens([-1])\nprint(\"3 checks passed\")\n",
      "expectedOutput": "3 checks passed\n",
      "brief": "Add a test for a list containing only zero."
    },
    {
      "sectionId": "programming-languages-chapter-0-23",
      "language": "python",
      "code": "n = 4\nwrong = sum(range(1, n))\ncorrect = sum(range(1, n + 1))\nprint(\"excluded last:\", wrong)\nprint(\"included last:\", correct)\nprint(list(range(1, n + 1)))\n",
      "expectedOutput": "excluded last: 6\nincluded last: 10\n[1, 2, 3, 4]\n",
      "brief": "Try n=0 and n=1, then identify the original failure."
    },
    {
      "sectionId": "programming-languages-chapter-0-24",
      "language": "python",
      "code": "import json\n\ndef simulate(body):\n    request = json.loads(body)\n    text = request.get(\"message\")\n    if not isinstance(text, str) or not text.strip():\n        return 400, {\"error\": \"message required\"}\n    return 200, {\"word_count\": len(text.split())}\n\nstatus, response = simulate(json.dumps({\"message\": \"Hello AI\"}))\nprint(status)\nprint(json.dumps(response, sort_keys=True))\n",
      "expectedOutput": "200\n{\"word_count\": 2}\n",
      "brief": "Edit the fake request body; no live server is contacted."
    },
    {
      "sectionId": "programming-languages-chapter-0-25",
      "language": "python",
      "code": "records = [(\"one word\", \"short\"), (\"one two three four\", \"long\"), (\"three words here\", \"short\")]\ncorrect = 0\nfor text, expected in records:\n    predicted = \"long\" if len(text.split()) >= 3 else \"short\"\n    print(predicted, expected)\n    correct += int(predicted == expected)\nprint(f\"Accuracy: {correct}/{len(records)}\")\n",
      "expectedOutput": "short short\nlong long\nlong short\nAccuracy: 2/3\n",
      "brief": "Try threshold 4 and compare errors."
    },
    {
      "sectionId": "programming-languages-chapter-0-26",
      "language": "python",
      "code": "project = \"AI Engineer\"\nprint(\"Hello,\", project)\nprint(\"Ready to learn\")\n",
      "expectedOutput": "Hello, AI Engineer\nReady to learn",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-27",
      "language": "python",
      "code": "def fits_budget(prompt_tokens: int, answer_tokens: int, limit: int) -> bool:\n    return prompt_tokens >= 0 and answer_tokens >= 0 and prompt_tokens + answer_tokens <= limit\n\nprint(fits_budget(120, 60, 200))\nprint(fits_budget(180, 60, 200))\n",
      "expectedOutput": "True\nFalse",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-28",
      "language": "python",
      "code": "messages = [\"  hello \", \"hello\", \"good morning\", \" \"]\nseen = set()\nclean = []\nfor value in messages:\n    value = value.strip()\n    if value and value not in seen:\n        seen.add(value)\n        clean.append(value)\nprint(clean)\n",
      "expectedOutput": "['hello', 'good morning']",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-29",
      "language": "python",
      "code": "import json\n\nrows = ['{\"prompt\":\"Hi\",\"answer\":\"Hello\"}', '{\"prompt\":\"Missing\"}', 'not json']\naccepted = rejected = 0\nfor row in rows:\n    try:\n        record = json.loads(row)\n        if not isinstance(record, dict) or not all(\n            isinstance(record.get(k), str) and record[k].strip()\n            for k in (\"prompt\", \"answer\")\n        ):\n            raise ValueError(\"invalid record\")\n        accepted += 1\n    except (ValueError, TypeError):\n        rejected += 1\nprint(\"accepted:\", accepted)\nprint(\"rejected:\", rejected)\n",
      "expectedOutput": "accepted: 1\nrejected: 2",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-30",
      "language": "python",
      "code": "def total_tokens(counts: list[int]) -> int:\n    if any(n < 0 for n in counts):\n        raise ValueError(\"negative count\")\n    return sum(counts)\n\nassert total_tokens([12, 8]) == 20\nassert total_tokens([]) == 0\ntry:\n    total_tokens([-1])\nexcept ValueError:\n    print(\"negative input rejected\")\nelse:\n    raise AssertionError(\"invalid count accepted\")\nprint(\"tests passed\")\n",
      "expectedOutput": "negative input rejected\ntests passed",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-31",
      "language": "python",
      "code": "import asyncio\n\nasync def main():\n    limit = asyncio.Semaphore(2)\n    async def fetch(number):\n        async with limit:\n            await asyncio.sleep(0.001)\n            return number * 2\n    return await asyncio.wait_for(asyncio.gather(*(fetch(i) for i in [1, 2, 3])), 1)\n\nprint(asyncio.run(main()))\n",
      "expectedOutput": "[2, 4, 6]",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-32",
      "language": "python",
      "code": "import math\n\ndef cosine(left, right):\n    if len(left) != len(right):\n        raise ValueError(\"different dimensions\")\n    denom = math.sqrt(sum(v*v for v in left)*sum(v*v for v in right))\n    if denom == 0:\n        raise ValueError(\"zero vector\")\n    return sum(a*b for a, b in zip(left, right)) / denom\n\nprint(f\"{cosine([0.8, 0.6], [1, 0]):.2f}\")\nprint(f\"{cosine([0.8, 0.6], [0.6, 0.8]):.2f}\")\n",
      "expectedOutput": "0.80\n0.96",
      "brief": "Run the self-contained python example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-0-33",
      "language": "python",
      "code": "import numpy as np\n\nbatch = np.array([[1, 2, 3], [4, 5, 6]], dtype=np.int32)\nprint(batch.tolist())\nprint(batch.shape)\nprint(batch.ndim, batch.size)\nprint(batch.dtype.name)\n",
      "expectedOutput": "[[1, 2, 3], [4, 5, 6]]\n(2, 3)\n2 6\nint32\n",
      "brief": "Change the number of rows and inspect the shape.",
      "requires": [
        "numpy"
      ]
    },
    {
      "sectionId": "programming-languages-chapter-0-34",
      "language": "python",
      "code": "import numpy as np\n\nmatrix = np.array([[1, 2, 3], [4, 5, 6]])\nleft = matrix[0]\nright = matrix[1]\nprint(matrix[:, 1].tolist())\nprint((left * 2).tolist())\nprint(int(left @ right))\nchanged = matrix[:, 1].copy()\nchanged[0] = 99\nprint(matrix[:, 1].tolist())\n",
      "expectedOutput": "[2, 5]\n[2, 4, 6]\n32\n[2, 5]\n",
      "brief": "Calculate the dot product by hand before running.",
      "requires": [
        "numpy"
      ]
    },
    {
      "sectionId": "programming-languages-chapter-0-35",
      "language": "python",
      "code": "import numpy as np\n\nvectors = np.array([[3.0, 4.0], [0.0, 5.0]])\nquery = np.array([3.0, 4.0])\nnorms = np.linalg.norm(vectors, axis=1)\nscores = (vectors @ query) / (norms * np.linalg.norm(query))\nprint(norms.tolist())\nprint(np.round(scores, 2).tolist())\nprint((vectors + np.array([1.0, 0.0])).tolist())\n",
      "expectedOutput": "[5.0, 5.0]\n[1.0, 0.8]\n[[4.0, 4.0], [1.0, 5.0]]\n",
      "brief": "Change the query to another nonzero vector.",
      "requires": [
        "numpy"
      ]
    },
    {
      "sectionId": "programming-languages-chapter-0-36",
      "language": "python",
      "code": "from io import StringIO\nimport pandas as pd\n\ncsv = StringIO(\"model,latency_ms\\nsmall,40\\nlarge,90\\nsmall,60\\n\")\nframe = pd.read_csv(csv)\nprint(frame.shape)\nprint(frame.columns.tolist())\nprint(frame.iloc[1][\"model\"])\nprint(frame.loc[frame[\"latency_ms\"] <= 60, \"model\"].tolist())\n",
      "expectedOutput": "(3, 2)\n['model', 'latency_ms']\nlarge\n['small', 'small']\n",
      "brief": "Change the filter threshold or add a synthetic row.",
      "requires": [
        "pandas"
      ]
    },
    {
      "sectionId": "programming-languages-chapter-0-37",
      "language": "python",
      "code": "import pandas as pd\n\nframe = pd.DataFrame({\n    \"model\": [\"small\", \"small\", \"large\", \"small\", \"large\", \"large\"],\n    \"duration_ms\": [40, 60, 90, 40, None, 110]\n})\nclean = frame.drop_duplicates().dropna(subset=[\"duration_ms\"])\nmeans = clean.groupby(\"model\")[\"duration_ms\"].mean().sort_index()\nprint(\"original:\", len(frame))\nprint(\"retained:\", len(clean))\nfor model, duration in means.items():\n    print(model, f\"{duration:.1f}\")\n",
      "expectedOutput": "original: 6\nretained: 4\nlarge 100.0\nsmall 50.0\n",
      "brief": "Add a duplicate and missing value and inspect retained counts.",
      "requires": [
        "pandas"
      ]
    },
    {
      "sectionId": "programming-languages-chapter-1-0",
      "language": "rust",
      "code": "fn main() {\n    println!(\"Rust is ready.\");\n}\n",
      "expectedOutput": "Rust is ready.\n",
      "brief": "Change the printed sentence and observe what the compiler runs."
    },
    {
      "sectionId": "programming-languages-chapter-1-1",
      "language": "rust",
      "code": "fn main() {\n    println!(\"Hello, world!\");\n    println!(\"Hello, {}!\", \"Rust\");\n    println!(\"{} + {} = {}\", 2, 3, 2 + 3);\n}\n",
      "expectedOutput": "Hello, world!\nHello, Rust!\n2 + 3 = 5\n",
      "brief": "Replace the string and add your own formatted arithmetic line."
    },
    {
      "sectionId": "programming-languages-chapter-1-2",
      "language": "rust",
      "code": "fn main() {\n    const LIMIT: u32 = 10;\n    let mut remaining = LIMIT;\n    remaining -= 3;\n    let label = \"7\";\n    let label = label.len();\n    println!(\"remaining={remaining}\");\n    println!(\"label length={label}\");\n}\n",
      "expectedOutput": "remaining=7\nlabel length=1\n",
      "brief": "Adjust the subtraction and explain how the two label bindings differ."
    },
    {
      "sectionId": "programming-languages-chapter-1-3",
      "language": "rust",
      "code": "fn main() {\n    let tokens: u32 = 7;\n    let seconds: f64 = 2.0;\n    let ready: bool = true;\n    let marker: char = 'R';\n    println!(\"{:.2}\", tokens as f64 / seconds);\n    println!(\"{ready} {marker}\");\n    println!(\"fits={}\", u8::try_from(300_u32).is_ok());\n}\n",
      "expectedOutput": "3.50\ntrue R\nfits=false\n",
      "brief": "Change token counts, inspect checked conversion, and compare numeric types."
    },
    {
      "sectionId": "programming-languages-chapter-1-4",
      "language": "rust",
      "code": "fn main() {\n    let mut used = 4;\n    used += 3;\n    println!(\"precedence={}\", 2 + 3 * 4);\n    println!(\"grouping={}\", (2 + 3) * 4);\n    println!(\"division={} remainder={}\", 7 / 2, 7 % 2);\n    println!(\"allowed={}\", used <= 10 && used != 0);\n}\n",
      "expectedOutput": "precedence=14\ngrouping=20\ndivision=3 remainder=1\nallowed=true\n",
      "brief": "Change grouping and budget values; predict every Boolean result."
    },
    {
      "sectionId": "programming-languages-chapter-1-5",
      "language": "rust",
      "code": "use std::io;\n\nfn main() {\n    let mut value = String::new();\n    if io::stdin().read_line(&mut value).is_err() {\n        println!(\"Input error\");\n        return;\n    }\n    match value.trim().parse::<u32>() {\n        Ok(n) => println!(\"Twice: {}\", n * 2),\n        Err(_) => println!(\"Not a valid whole number\"),\n    }\n}\n",
      "expectedOutput": "Twice: 14\n",
      "brief": "Supply 7 as input. Try a word to see the recoverable error.",
      "stdin": "7\n"
    },
    {
      "sectionId": "programming-languages-chapter-1-6",
      "language": "rust",
      "code": "fn main() {\n    let tokens = 80;\n    let status = if tokens > 100 {\n        \"too large\"\n    } else if tokens == 100 {\n        \"at limit\"\n    } else {\n        \"accepted\"\n    };\n    println!(\"{status}\");\n}\n",
      "expectedOutput": "accepted\n",
      "brief": "Set tokens to 100 or 101 and predict the selected branch."
    },
    {
      "sectionId": "programming-languages-chapter-1-7",
      "language": "rust",
      "code": "fn main() {\n    let request = \"summarize\";\n    let action = match request {\n        \"summarize\" => \"text\",\n        \"embed\" => \"vector\",\n        _ => \"unsupported\",\n    };\n    println!(\"route={action}\");\n}\n",
      "expectedOutput": "route=text\n",
      "brief": "Replace summarize with embed or an unsupported request."
    },
    {
      "sectionId": "programming-languages-chapter-1-8",
      "language": "rust",
      "code": "fn main() {\n    let mut sum = 0;\n    for n in 1..=4 {\n        sum += n;\n    }\n    let mut batches = 0;\n    while batches < 2 {\n        batches += 1;\n    }\n    let value = loop {\n        break sum + batches;\n    };\n    println!(\"sum={sum} batches={batches} result={value}\");\n}\n",
      "expectedOutput": "sum=10 batches=2 result=12\n",
      "brief": "Change the inclusive range and explain why the loop stops."
    },
    {
      "sectionId": "programming-languages-chapter-1-9",
      "language": "rust",
      "code": "fn estimate_batches(examples: u32, batch: u32) -> u32 {\n    examples / batch + u32::from(examples % batch != 0)\n}\n\nfn main() {\n    let total = 10;\n    let per_batch = 4;\n    println!(\"batches={}\", estimate_batches(total, per_batch));\n}\n",
      "expectedOutput": "batches=3\n",
      "brief": "Try 12 examples and 4 per batch. Explain the returned expression."
    },
    {
      "sectionId": "programming-languages-chapter-1-10",
      "language": "rust",
      "code": "fn show(text: &str) {\n    println!(\"bytes={} scalars={}\", text.len(), text.chars().count());\n}\nfn main() {\n    let mut text = String::from(\"Hi\");\n    text.push_str(\"é\");\n    println!(\"{text}\");\n    show(&text);\n}\n",
      "expectedOutput": "Hié\nbytes=4 scalars=3\n",
      "brief": "Try another Unicode symbol and compare byte length with scalar count."
    },
    {
      "sectionId": "programming-languages-chapter-1-11",
      "language": "rust",
      "code": "fn main() {\n    let fixed = [2, 4, 6];\n    let (name, size) = (\"batch\", fixed.len());\n    let mut values = vec![1, 3];\n    values.push(5);\n    println!(\"{name} size={size}\");\n    println!(\"{:?}\", values);\n    println!(\"missing={}\", values.get(9).is_none());\n}\n",
      "expectedOutput": "batch size=3\n[1, 3, 5]\nmissing=true\n",
      "brief": "Add a vector element and test a valid and missing index."
    },
    {
      "sectionId": "programming-languages-chapter-1-12",
      "language": "rust",
      "code": "use std::collections::{BTreeMap, BTreeSet};\nfn main() {\n    let mut counts = BTreeMap::new();\n    let labels = [\"rag\", \"qa\", \"rag\"];\n    for label in labels {\n        *counts.entry(label).or_insert(0) += 1;\n    }\n    for (label, count) in counts {\n        println!(\"{label}: {count}\");\n    }\n    let unique = BTreeSet::from([1, 1, 2]);\n    println!(\"unique={}\", unique.len());\n}\n",
      "expectedOutput": "qa: 1\nrag: 2\nunique=2\n",
      "brief": "Add a repeated label and observe the updated count."
    },
    {
      "sectionId": "programming-languages-chapter-1-13",
      "language": "rust",
      "code": "fn main() {\n    let original = String::from(\"request\");\n    let owned = original;\n    let duplicate = owned.clone();\n    let a = 3_u32;\n    let b = a;\n    println!(\"{owned} {duplicate}\");\n    println!(\"{a} {b}\");\n}\n",
      "expectedOutput": "request request\n3 3\n",
      "brief": "Explain why original is not used again but integer a can still be read."
    },
    {
      "sectionId": "programming-languages-chapter-1-14",
      "language": "rust",
      "code": "fn count(values: &[i32]) -> usize {\n    values.len()\n}\nfn append(values: &mut Vec<i32>, n: i32) {\n    values.push(n);\n}\nfn main() {\n    let mut values = vec![2, 4];\n    println!(\"before={}\", count(&values));\n    append(&mut values, 6);\n    println!(\"after={}\", count(&values));\n}\n",
      "expectedOutput": "before=2\nafter=3\n",
      "brief": "Change the appended value and explain shared read versus exclusive update."
    },
    {
      "sectionId": "programming-languages-chapter-1-15",
      "language": "rust",
      "code": "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}\nfn main() {\n    let values = [1, 2, 3, 4];\n    let view = &values[1..3];\n    let a = String::from(\"short\");\n    let b = String::from(\"embedding\");\n    println!(\"{:?}\", view);\n    println!(\"{}\", longer(&a, &b));\n}\n",
      "expectedOutput": "[2, 3]\nembedding\n",
      "brief": "Alter the slice bounds or strings and explain which owned values remain in scope."
    },
    {
      "sectionId": "programming-languages-chapter-1-16",
      "language": "rust",
      "code": "struct Request {\n    id: u32,\n    input: u32,\n    output: u32,\n}\nimpl Request {\n    fn total(&self) -> u32 {\n        self.input + self.output\n    }\n}\nfn main() {\n    let request = Request { id: 7, input: 30, output: 12 };\n    println!(\"request {}: {} tokens\", request.id, request.total());\n}\n",
      "expectedOutput": "request 7: 42 tokens\n",
      "brief": "Change the token fields and see the derived total."
    },
    {
      "sectionId": "programming-languages-chapter-1-17",
      "language": "rust",
      "code": "enum Job {\n    Ready(u32),\n    Pending,\n}\nfn describe(job: Job) {\n    match job {\n        Job::Ready(n) => println!(\"ready: {n}\"),\n        Job::Pending => println!(\"pending\"),\n    }\n}\nfn main() {\n    describe(Job::Ready(4));\n    describe(Job::Pending);\n    let values = [10, 20];\n    println!(\"{}\", values.get(9).copied().unwrap_or(0));\n}\n",
      "expectedOutput": "ready: 4\npending\n0\n",
      "brief": "Provide a different Ready value and replace the fallback value for missing data."
    },
    {
      "sectionId": "programming-languages-chapter-1-18",
      "language": "rust",
      "code": "fn parse_limit(text: &str) -> Result<u32, &'static str> {\n    let value = text.parse::<u32>().map_err(|_| \"invalid number\")?;\n    if value == 0 {\n        return Err(\"must be positive\");\n    }\n    Ok(value)\n}\nfn main() {\n    for value in [\"8\", \"abc\", \"0\"] {\n        match parse_limit(value) {\n            Ok(n) => println!(\"accepted={n}\"),\n            Err(e) => println!(\"error={e}\"),\n        }\n    }\n}\n",
      "expectedOutput": "accepted=8\nerror=invalid number\nerror=must be positive\n",
      "brief": "Add a new invalid or valid input and predict its Result branch."
    },
    {
      "sectionId": "programming-languages-chapter-1-19",
      "language": "rust",
      "code": "fn main() {\n    let scores = vec![2, 5, 8, 1];\n    let selected: Vec<i32> = scores.iter()\n        .copied()\n        .filter(|n| *n >= 5)\n        .map(|n| n * 2)\n        .collect();\n    let sum: i32 = selected.iter().sum();\n    println!(\"{:?}\", selected);\n    println!(\"total={sum}\");\n}\n",
      "expectedOutput": "[10, 16]\ntotal=26\n",
      "brief": "Change the filtering threshold and map operation."
    },
    {
      "sectionId": "programming-languages-chapter-1-20",
      "language": "rust",
      "code": "use std::fmt::Display;\ntrait Named {\n    fn name(&self) -> &str;\n}\nstruct Model;\nimpl Named for Model {\n    fn name(&self) -> &str { \"demo\" }\n}\nfn show<T: Display>(value: T) {\n    println!(\"{value}\");\n}\nfn main() {\n    show(42);\n    show(\"ready\");\n    show(Model.name());\n}\n",
      "expectedOutput": "42\nready\ndemo\n",
      "brief": "Pass a new value to show and explain why Display is required."
    },
    {
      "sectionId": "programming-languages-chapter-1-21",
      "language": "rust",
      "code": "mod metrics {\n    pub fn remaining(limit: u32, used: u32) -> u32 {\n        limit.saturating_sub(used)\n    }\n}\nuse metrics::remaining;\nfn main() {\n    println!(\"remaining={}\", remaining(10, 3));\n}\n",
      "expectedOutput": "remaining=7\n",
      "brief": "Change the budget and explain why remaining needs public visibility."
    },
    {
      "sectionId": "programming-languages-chapter-1-22",
      "language": "rust",
      "code": "fn clip(value: i32) -> i32 {\n    value.clamp(0, 100)\n}\nfn main() {\n    assert_eq!(clip(-5), 0);\n    assert_eq!(clip(40), 40);\n    assert_eq!(clip(150), 100);\n    println!(\"3 checks passed\");\n}\n",
      "expectedOutput": "3 checks passed\n",
      "brief": "Add a check for 100 and intentionally change an expectation to see a failure."
    },
    {
      "sectionId": "programming-languages-chapter-1-23",
      "language": "rust",
      "code": "use std::thread;\nfn main() {\n    let first = thread::spawn(|| [1, 2, 3].iter().sum::<i32>());\n    let second = thread::spawn(|| [4, 5].iter().sum::<i32>());\n    let a = first.join().expect(\"worker failed\");\n    let b = second.join().expect(\"worker failed\");\n    println!(\"{a} + {b} = {}\", a + b);\n}\n",
      "expectedOutput": "6 + 9 = 15\n",
      "brief": "Explain why joins control the output order even if workers finish in another order."
    },
    {
      "sectionId": "programming-languages-chapter-1-24",
      "language": "rust",
      "code": "fn cosine(a: &[f64], b: &[f64]) -> Option<f64> {\n    if a.len() != b.len() { return None; }\n    let dot: f64 = a.iter().zip(b).map(|(x, y)| x * y).sum();\n    let aa: f64 = a.iter().map(|x| x * x).sum();\n    let bb: f64 = b.iter().map(|x| x * x).sum();\n    let norm = (aa * bb).sqrt();\n    if norm == 0.0 { None } else { Some(dot / norm) }\n}\nfn main() {\n    let a = [1.0, 0.0];\n    let b = [3.0, 4.0];\n    match cosine(&a, &b) {\n        Some(score) => println!(\"cosine={score:.2}\"),\n        None => println!(\"invalid vectors\"),\n    }\n}\n",
      "expectedOutput": "cosine=0.60\n",
      "brief": "Try equal vectors, a zero vector, and differently sized inputs."
    },
    {
      "sectionId": "programming-languages-chapter-1-25",
      "language": "rust",
      "code": "struct Usage {\n    id: u32,\n    input: u32,\n    output: u32,\n}\nfn classify(usage: &Usage, limit: u32) -> &'static str {\n    match usage.input.checked_add(usage.output) {\n        Some(total) if total <= limit => \"accepted\",\n        Some(_) => \"over budget\",\n        None => \"overflow\",\n    }\n}\nfn main() {\n    let requests = [\n        Usage { id: 1, input: 60, output: 20 },\n        Usage { id: 2, input: 90, output: 20 },\n        Usage { id: 3, input: u32::MAX, output: 1 },\n    ];\n    for request in &requests {\n        println!(\"{}: {}\", request.id, classify(request, 100));\n    }\n}\n",
      "expectedOutput": "1: accepted\n2: over budget\n3: overflow\n",
      "brief": "Change the fixed limit and test both budget boundaries and overflow handling."
    },
    {
      "sectionId": "programming-languages-chapter-1-26",
      "language": "rust",
      "code": "fn main() {\n    let language = \"Rust\";\n    println!(\"Hello, {}!\", language);\n}\n",
      "expectedOutput": "Hello, Rust!",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-27",
      "language": "rust",
      "code": "fn inspect(text: &str) -> usize {\n    text.len()\n}\nfn main() {\n    let reply = String::from(\"AI\");\n    println!(\"{} bytes\", inspect(&reply));\n    println!(\"{}\", reply);\n}\n",
      "expectedOutput": "2 bytes\nAI",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-28",
      "language": "rust",
      "code": "fn budget(text: &str) -> Result<u32, &'static str> {\n    let parsed = text.parse::<u32>().map_err(|_| \"invalid number\")?;\n    if (1..=4096).contains(&parsed) { Ok(parsed) } else { Err(\"out of range\") }\n}\nfn main() {\n    for value in [\"512\", \"5000\", \"bad\"] {\n        match budget(value) {\n            Ok(n) => println!(\"accepted {n}\"),\n            Err(e) => println!(\"{e}\"),\n        }\n    }\n}\n",
      "expectedOutput": "accepted 512\nout of range\ninvalid number",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-29",
      "language": "rust",
      "code": "trait Model {\n    fn answer(&self, input: &str) -> String;\n}\nstruct Echo;\nimpl Model for Echo {\n    fn answer(&self, input: &str) -> String { format!(\"echo:{input}\") }\n}\nfn call<M: Model>(backend: &M, input: &str) -> String {\n    backend.answer(input)\n}\nfn main() {\n    let result = call(&Echo, \"test\");\n    assert_eq!(result, \"echo:test\");\n    println!(\"{}\", result);\n}\n",
      "expectedOutput": "echo:test",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-30",
      "language": "rust",
      "code": "fn main() {\n    let requests = [(true, 10u64), (false, 100u64), (true, 30u64)];\n    let successful: Vec<u64> = requests.iter().filter(|r| r.0).map(|r| r.1).collect();\n    let total: u64 = successful.iter().sum();\n    let average = total / successful.len() as u64;\n    println!(\"successful: {}\", successful.len());\n    println!(\"average: {} ms\", average);\n}\n",
      "expectedOutput": "successful: 2\naverage: 20 ms",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-31",
      "language": "rust",
      "code": "use std::{sync::mpsc, thread};\nfn main() {\n    let (tx, rx) = mpsc::sync_channel(1);\n    let worker = thread::spawn(move || {\n        for n in 1..=3 { tx.send(n * n).expect(\"receiver exists\"); }\n    });\n    let values: Vec<i32> = rx.iter().collect();\n    worker.join().expect(\"worker completed\");\n    println!(\"{values:?}\");\n}\n",
      "expectedOutput": "[1, 4, 9]",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-1-32",
      "language": "rust",
      "code": "fn acceptable(payload: &str, maximum_bytes: usize) -> bool {\n    !payload.is_empty() && payload.len() <= maximum_bytes\n}\nfn main() {\n    assert!(acceptable(\"1234\", 4));\n    assert!(!acceptable(\"\", 4));\n    assert!(!acceptable(\"12345\", 4));\n    println!(\"all boundary checks passed\");\n}\n",
      "expectedOutput": "all boundary checks passed",
      "brief": "Run the self-contained rust example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-0",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Go is running\")\n}\n",
      "expectedOutput": "Go is running",
      "brief": "Change the literal to your own short message and observe the new output."
    },
    {
      "sectionId": "programming-languages-chapter-2-1",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Hello, World!\")\n    fmt.Println(\"Learning Go\")\n}\n",
      "expectedOutput": "Hello, World!\nLearning Go",
      "brief": "Read each line aloud, then add another Println call."
    },
    {
      "sectionId": "programming-languages-chapter-2-2",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    var model string = \"small\"\n    tokenBudget := 100\n    const reserve = 20\n    tokenBudget = tokenBudget + 50\n    fmt.Println(model, tokenBudget, reserve)\n}\n",
      "expectedOutput": "small 150 20",
      "brief": "Increase the token budget and notice that reserve stays constant."
    },
    {
      "sectionId": "programming-languages-chapter-2-3",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    var count int\n    var enabled bool\n    var label string\n    total := 5\n    fmt.Printf(\"zero: %d %t %q\\n\", count, enabled, label)\n    fmt.Printf(\"integer: %d, decimal: %.1f\\n\", total/2, float64(total)/2)\n}\n",
      "expectedOutput": "zero: 0 false \"\"\ninteger: 2, decimal: 2.5",
      "brief": "Change total to an odd number and compare both division expressions."
    },
    {
      "sectionId": "programming-languages-chapter-2-4",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    var tokens int\n    n, err := fmt.Scan(&tokens)\n    if err != nil || n != 1 {\n        fmt.Println(\"Invalid input\")\n        return\n    }\n    fmt.Printf(\"Received %d tokens\\n\", tokens)\n}\n",
      "expectedOutput": "Received 32 tokens",
      "brief": "Edit the input to 48 or a nonnumeric word and compare results.",
      "stdin": "32\n"
    },
    {
      "sectionId": "programming-languages-chapter-2-5",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    total := 5\n    total += 3\n    total++\n    fmt.Println(total)\n    fmt.Println(2+3*4, (2+3)*4)\n    fmt.Println(17/5, 17%5)\n}\n",
      "expectedOutput": "9\n14 20\n3 2",
      "brief": "Change the parentheses or the divisor, then predict and check the output."
    },
    {
      "sectionId": "programming-languages-chapter-2-6",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    authenticated := true\n    tokens := 75\n    limit := 100\n    withinBudget := tokens <= limit\n    fmt.Println(withinBudget)\n    fmt.Println(authenticated && withinBudget)\n    fmt.Println(!authenticated || !withinBudget)\n}\n",
      "expectedOutput": "true\ntrue\nfalse",
      "brief": "Raise tokens above the limit to see the authorization decision change."
    },
    {
      "sectionId": "programming-languages-chapter-2-7",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    tokens := 120\n    if tokens < 0 {\n        fmt.Println(\"invalid\")\n    } else if tokens <= 100 {\n        fmt.Println(\"small model\")\n    } else if tokens <= 500 {\n        fmt.Println(\"large model\")\n    } else {\n        fmt.Println(\"over budget\")\n    }\n}\n",
      "expectedOutput": "large model",
      "brief": "Set tokens to 100, 101, 500, and 501 to inspect boundaries."
    },
    {
      "sectionId": "programming-languages-chapter-2-8",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    operation := \"summarize\"\n    switch operation {\n    case \"classify\", \"summarize\":\n        fmt.Println(\"text route\")\n    case \"embed\":\n        fmt.Println(\"vector route\")\n    default:\n        fmt.Println(\"unsupported\")\n    }\n}\n",
      "expectedOutput": "text route",
      "brief": "Try embed and unknown to see the other routes."
    },
    {
      "sectionId": "programming-languages-chapter-2-9",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    total := 0\n    for i := 1; i <= 5; i++ {\n        if i == 3 {\n            continue\n        }\n        total += i\n        if total >= 7 {\n            break\n        }\n    }\n    fmt.Println(\"total:\", total)\n    for i, name := range []string{\"a\", \"b\"} {\n        fmt.Println(i, name)\n    }\n}\n",
      "expectedOutput": "total: 7\n0 a\n1 b",
      "brief": "Remove continue and compare the totals; test changing the collection length."
    },
    {
      "sectionId": "programming-languages-chapter-2-10",
      "language": "go",
      "code": "package main\n\nimport (\n    \"fmt\"\n    \"strings\"\n    \"unicode/utf8\"\n)\n\nfunc main() {\n    text := \"Go नमस्ते\"\n    fmt.Println(len(text), utf8.RuneCountInString(text))\n    fmt.Println(strings.ToUpper(\"go\"))\n    fmt.Println(strings.TrimSpace(\"  answer  \"))\n}\n",
      "expectedOutput": "21 9\nGO\nanswer",
      "brief": "Replace the sample with your own text and compare bytes with rune count."
    },
    {
      "sectionId": "programming-languages-chapter-2-11",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    a := [3]int{10, 20, 30}\n    s := []int{4, 5}\n    s = append(s, 6)\n    fmt.Println(a[1], len(a))\n    fmt.Println(s, len(s))\n    copyOfS := append([]int(nil), s...)\n    copyOfS[0] = 99\n    fmt.Println(s[0], copyOfS[0])\n}\n",
      "expectedOutput": "20 3\n[4 5 6] 3\n4 99",
      "brief": "Append another value and inspect the original and copied slice."
    },
    {
      "sectionId": "programming-languages-chapter-2-12",
      "language": "go",
      "code": "package main\n\nimport (\n    \"fmt\"\n    \"sort\"\n)\n\nfunc main() {\n    counts := map[string]int{\"small\": 2, \"large\": 1}\n    counts[\"small\"]++\n    v, ok := counts[\"missing\"]\n    fmt.Println(v, ok)\n    keys := make([]string, 0, len(counts))\n    for key := range counts {\n        keys = append(keys, key)\n    }\n    sort.Strings(keys)\n    for _, key := range keys {\n        fmt.Println(key, counts[key])\n    }\n}\n",
      "expectedOutput": "0 false\nlarge 1\nsmall 3",
      "brief": "Insert a third model name and check that the printed order remains sorted."
    },
    {
      "sectionId": "programming-languages-chapter-2-13",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc tokenTotal(input, output int) int {\n    return input + output\n}\n\nfunc main() {\n    total := tokenTotal(80, 20)\n    fmt.Println(total)\n    fmt.Println(tokenTotal(10, 5))\n}\n",
      "expectedOutput": "100\n15",
      "brief": "Add a third argument representing cached tokens, then update the function and call sites."
    },
    {
      "sectionId": "programming-languages-chapter-2-14",
      "language": "go",
      "code": "package main\n\nimport (\n    \"errors\"\n    \"fmt\"\n)\n\nfunc remaining(limit, used int) (int, error) {\n    if used < 0 || limit < 0 || used > limit {\n        return 0, errors.New(\"invalid budget\")\n    }\n    return limit - used, nil\n}\n\nfunc main() {\n    result, err := remaining(100, 25)\n    if err != nil {\n        fmt.Println(err)\n        return\n    }\n    fmt.Println(result)\n    _, err = remaining(100, 120)\n    fmt.Println(err)\n}\n",
      "expectedOutput": "75\ninvalid budget",
      "brief": "Change used to a negative number or to the exact limit."
    },
    {
      "sectionId": "programming-languages-chapter-2-15",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc byValue(n int) {\n    n++\n}\n\nfunc byPointer(n *int) {\n    *n = *n + 1\n}\n\nfunc main() {\n    count := 10\n    byValue(count)\n    fmt.Println(count)\n    byPointer(&count)\n    fmt.Println(count)\n}\n",
      "expectedOutput": "10\n11",
      "brief": "Change the increment in byPointer and predict the caller value."
    },
    {
      "sectionId": "programming-languages-chapter-2-16",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Request struct {\n    ID     string\n    Model  string\n    Tokens int\n}\n\nfunc main() {\n    r := Request{ID: \"r1\", Model: \"small\", Tokens: 32}\n    r.Tokens += 8\n    fmt.Println(r.ID, r.Model, r.Tokens)\n    duplicate := r\n    duplicate.Tokens = 0\n    fmt.Println(r.Tokens, duplicate.Tokens)\n}\n",
      "expectedOutput": "r1 small 40\n40 0",
      "brief": "Add a field named Cached and print whether the request uses cached results."
    },
    {
      "sectionId": "programming-languages-chapter-2-17",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Usage struct {\n    Input  int\n    Output int\n}\n\nfunc (u Usage) Total() int {\n    return u.Input + u.Output\n}\n\nfunc (u *Usage) AddOutput(n int) {\n    u.Output += n\n}\n\nfunc main() {\n    u := Usage{Input: 10, Output: 5}\n    fmt.Println(u.Total())\n    u.AddOutput(3)\n    fmt.Println(u.Total())\n}\n",
      "expectedOutput": "15\n18",
      "brief": "Add another method called IsEmpty that returns whether the total is zero."
    },
    {
      "sectionId": "programming-languages-chapter-2-18",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Ranker interface {\n    Score(text string) int\n}\n\ntype LengthRanker struct{}\n\nfunc (LengthRanker) Score(text string) int {\n    return len([]rune(text))\n}\n\nfunc describe(r Ranker, text string) {\n    fmt.Println(r.Score(text))\n}\n\nfunc main() {\n    describe(LengthRanker{}, \"go\")\n    describe(LengthRanker{}, \"model\")\n}\n",
      "expectedOutput": "2\n5",
      "brief": "Implement a second Ranker returning a fixed score, then pass it to describe."
    },
    {
      "sectionId": "programming-languages-chapter-2-19",
      "language": "go",
      "code": "package main\n\nimport (\n    \"errors\"\n    \"fmt\"\n)\n\nfunc check(ok bool) error {\n    defer fmt.Println(\"cleanup\")\n    if !ok {\n        return errors.New(\"request rejected\")\n    }\n    fmt.Println(\"request accepted\")\n    return nil\n}\n\nfunc main() {\n    if err := check(false); err != nil {\n        fmt.Println(err)\n    }\n}\n",
      "expectedOutput": "cleanup\nrequest rejected",
      "brief": "Pass true into check and observe that cleanup still runs."
    },
    {
      "sectionId": "programming-languages-chapter-2-20",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Number interface {\n    ~int | ~float64\n}\n\nfunc sum[T Number](values []T) T {\n    var total T\n    for _, value := range values {\n        total += value\n    }\n    return total\n}\n\nfunc main() {\n    fmt.Println(sum([]int{1, 2, 3}))\n    fmt.Println(sum([]float64{0.5, 1.5}))\n}\n",
      "expectedOutput": "6\n2",
      "brief": "Call sum with a named integer type and inspect how the constraint permits it."
    },
    {
      "sectionId": "programming-languages-chapter-2-21",
      "language": "go",
      "code": "package main\n\nimport (\n    \"fmt\"\n    \"math\"\n    \"strings\"\n)\n\nfunc main() {\n    topic := strings.TrimSpace(\"  retrieval  \")\n    fmt.Println(topic)\n    fmt.Printf(\"%.1f\\n\", math.Sqrt(81))\n}\n",
      "expectedOutput": "retrieval\n9.0",
      "brief": "Identify which imported package provides each function and remove an unused import to learn the compiler check."
    },
    {
      "sectionId": "programming-languages-chapter-2-22",
      "language": "go",
      "code": "package main\n\nimport (\n    \"encoding/json\"\n    \"fmt\"\n    \"strings\"\n)\n\ntype Request struct {\n    Model  string `json:\"model\"`\n    Tokens int    `json:\"tokens\"`\n}\n\nfunc main() {\n    var r Request\n    dec := json.NewDecoder(strings.NewReader(`{\"model\":\"small\",\"tokens\":32}`))\n    dec.DisallowUnknownFields()\n    if err := dec.Decode(&r); err != nil {\n        fmt.Println(\"Bad JSON\")\n        return\n    }\n    if r.Model == \"\" || r.Tokens <= 0 {\n        fmt.Println(\"Invalid request\")\n        return\n    }\n    encoded, err := json.Marshal(r)\n    if err != nil {\n        fmt.Println(err)\n        return\n    }\n    fmt.Println(string(encoded))\n}\n",
      "expectedOutput": "{\"model\":\"small\",\"tokens\":32}",
      "brief": "Try an unknown field or a negative token count and observe the corresponding error."
    },
    {
      "sectionId": "programming-languages-chapter-2-23",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc allowed(tokens, limit int) bool {\n    return tokens > 0 && tokens <= limit\n}\n\nfunc main() {\n    cases := []struct {\n        tokens int\n        want   bool\n    }{{0, false}, {1, true}, {100, true}, {101, false}, {-1, false}}\n    for _, c := range cases {\n        if allowed(c.tokens, 100) != c.want {\n            fmt.Println(\"FAIL\", c.tokens)\n            return\n        }\n    }\n    fmt.Println(\"All 5 checks passed\")\n}\n",
      "expectedOutput": "All 5 checks passed",
      "brief": "Intentionally change <= to < and identify which boundary check fails."
    },
    {
      "sectionId": "programming-languages-chapter-2-24",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    result := make(chan int)\n    go func() {\n        result <- 7 * 6\n    }()\n    fmt.Println(<-result)\n}\n",
      "expectedOutput": "42",
      "brief": "Change the calculation inside the goroutine and retrieve the new result."
    },
    {
      "sectionId": "programming-languages-chapter-2-25",
      "language": "go",
      "code": "package main\n\nimport (\n    \"context\"\n    \"fmt\"\n    \"sync\"\n)\n\nfunc main() {\n    inputs := []int{2, 3, 4}\n    results := make([]int, len(inputs))\n    jobs := make(chan int)\n    var wg sync.WaitGroup\n    for w := 0; w < 2; w++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            for i := range jobs {\n                results[i] = inputs[i] * inputs[i]\n            }\n        }()\n    }\n    for i := range inputs {\n        jobs <- i\n    }\n    close(jobs)\n    wg.Wait()\n    fmt.Println(results)\n    ctx, cancel := context.WithCancel(context.Background())\n    cancel()\n    <-ctx.Done()\n    fmt.Println(ctx.Err())\n}\n",
      "expectedOutput": "[4 9 16]\ncontext canceled",
      "brief": "Try three workers or four input numbers; the printed ordering should remain stable."
    },
    {
      "sectionId": "programming-languages-chapter-2-26",
      "language": "go",
      "code": "package main\n\nimport (\n    \"context\"\n    \"errors\"\n    \"fmt\"\n)\n\ntype Reply struct {\n    Model  string\n    Tokens int\n}\n\nfunc route(ctx context.Context, tokens int) (Reply, error) {\n    if err := ctx.Err(); err != nil {\n        return Reply{}, err\n    }\n    if tokens <= 0 || tokens > 100 {\n        return Reply{}, errors.New(\"token budget rejected\")\n    }\n    model := \"small\"\n    if tokens > 50 {\n        model = \"large\"\n    }\n    return Reply{Model: model, Tokens: tokens}, nil\n}\n\nfunc main() {\n    response, err := route(context.Background(), 60)\n    if err != nil {\n        fmt.Println(err)\n        return\n    }\n    fmt.Println(response.Model, response.Tokens)\n    _, err = route(context.Background(), 101)\n    fmt.Println(err)\n}\n",
      "expectedOutput": "large 60\ntoken budget rejected",
      "brief": "Adjust the approved token range and test cancellation using a canceled context."
    },
    {
      "sectionId": "programming-languages-chapter-2-27",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Hello, Go\")\n    fmt.Println(\"Gateway ready\")\n}\n",
      "expectedOutput": "Hello, Go\nGateway ready",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-28",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    requests := []string{\"small\", \"large\", \"small\"}\n    counts := map[string]int{}\n    for _, model := range requests {\n        counts[model]++\n    }\n    fmt.Println(\"small:\", counts[\"small\"])\n    fmt.Println(\"large:\", counts[\"large\"])\n}\n",
      "expectedOutput": "small: 2\nlarge: 1",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-29",
      "language": "go",
      "code": "package main\n\nimport (\n    \"encoding/json\"\n    \"fmt\"\n    \"strings\"\n)\n\ntype Request struct {\n    Prompt string `json:\"prompt\"`\n    MaxTokens int `json:\"max_tokens\"`\n}\nfunc main() {\n    raw := []byte(`{\"prompt\":\"  hi  \",\"max_tokens\":64}`)\n    var request Request\n    if err := json.Unmarshal(raw, &request); err != nil {\n        fmt.Println(\"invalid JSON\")\n        return\n    }\n    if strings.TrimSpace(request.Prompt) == \"\" || request.MaxTokens < 1 || request.MaxTokens > 1024 {\n        fmt.Println(\"invalid request\")\n        return\n    }\n    fmt.Println(\"accepted:\", request.MaxTokens)\n}\n",
      "expectedOutput": "accepted: 64",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-30",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\ntype Model interface {\n    Answer(prompt string) string\n}\ntype Echo struct{}\nfunc (Echo) Answer(prompt string) string {\n    return \"echo:\" + prompt\n}\nfunc Reply(model Model, prompt string) string {\n    return model.Answer(prompt)\n}\nfunc main() {\n    fmt.Println(Reply(Echo{}, \"test\"))\n}\n",
      "expectedOutput": "echo:test",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-31",
      "language": "go",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    jobs := make(chan int, 2)\n    results := make(chan int)\n    go func() {\n        defer close(results)\n        for number := range jobs {\n            results <- number * number\n        }\n    }()\n    go func() {\n        defer close(jobs)\n        for _, n := range []int{1, 2, 3} { jobs <- n }\n    }()\n    for result := range results {\n        fmt.Println(result)\n    }\n}\n",
      "expectedOutput": "1\n4\n9",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-32",
      "language": "go",
      "code": "package main\n\nimport (\n    \"context\"\n    \"fmt\"\n)\nfunc main() {\n    ctx, cancel := context.WithCancel(context.Background())\n    cancel()\n    <-ctx.Done()\n    fmt.Println(ctx.Err())\n}\n",
      "expectedOutput": "context canceled",
      "brief": "Run the self-contained go example in a fresh isolated workspace. Compare output with the illustrative expected result before changing it."
    },
    {
      "sectionId": "programming-languages-chapter-2-33",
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
