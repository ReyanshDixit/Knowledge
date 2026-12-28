(() => {
  const walkthroughs = {
  "programming-languages-chapter-0-0": {
    "steps": [
      "Start with print(\"Hello, World!\"). Read it left to right. print is the name of a built-in function; Python already knows how to call it.",
      "The opening parenthesis starts the function call. The quoted characters form one string. The closing parenthesis ends the call. Quotation marks are syntax, not characters that appear in the printed line.",
      "The interpreter evaluates the string, passes the value into print, writes its visible characters to standard output, and adds a newline. Execution then moves to the next line of code.",
      "The second print call follows the same procedure. Neither call stores its result in a variable; print produces a visible side effect and returns None."
    ],
    "practice": "Run the existing example. Replace only Hello, World! with Learning Python and run again. The first output line changes, and the second remains the same. Try print(2 + 3): Python evaluates the sum before printing 5."
  },
  "programming-languages-chapter-0-1": {
    "steps": [
      "cups = 2 binds the name cups to the integer 2; price = 15 separately binds price to 15. A variable is a name referring to a value, not a permanent mathematical equation.",
      "total = cups * price evaluates the right-hand side first: 2 multiplied by 15 gives 30. Python then binds total to the integer 30.",
      "cups = cups + 1 reads the existing 2, adds 1, and rebinds cups to the new integer 3. Because total is already a value, it does not automatically recalculate.",
      "The final print(cups * price) evaluates 3 multiplied by 15 now and prints 45. When a derived value must stay up to date, calculate it after its inputs change."
    ],
    "practice": "Change cups to 4 in the first line: predict the three lines 5, 60, 75 before running. Explain why total is different from the last calculation."
  },
  "programming-languages-chapter-0-2": {
    "steps": [
      "The two quotation marks in raw = \"12\" create text, even though the characters look numeric. int(raw) parses a valid integer string, returning the number 12.",
      "float(\"0.75\") produces a floating-point number. A floating-point value is useful for decimal approximations such as scores, but is not exact decimal arithmetic in general.",
      "type(raw).__name__ reports the type name str, while type(count).__name__ reports int. Using a type check is a useful way to diagnose text/numeric confusion.",
      "True is a Boolean, representing a yes/no result. None represents the absence of a value. The expression None is None checks object identity and returns True."
    ],
    "practice": "Change raw to \"7\" and run. The sum changes to 9. Then try raw = \"seven\"; int cannot parse it and raises ValueError. Restore the original value after observing the error."
  },
  "programming-languages-chapter-0-3": {
    "steps": [
      "Open Program input using its keyboard icon in the Shell if it is collapsed. The first line contains Asha and the second contains 3. Each input() call consumes one input line as text.",
      "name = input() saves the text Asha. quantity = int(input()) reads the text 3, then int converts it to the numeric integer 3.",
      "An f-string starts with f before its quotation marks. Inside the braces, Python evaluates name or quantity * price and inserts the result into the output text.",
      "price is 15, so the last expression computes 3 × 15 = 45. The screen output is a result of the program, not another input."
    ],
    "practice": "Enter Maya and 4 on separate lines in Program input. The output should be Customer: Maya and Total: 60. Enter a nonnumeric second line to observe ValueError; input validation and exceptions are covered later."
  },
  "programming-languages-chapter-0-4": {
    "steps": [
      "The first two expressions calculate 17 + 3 and 17 - 3, yielding 20 and 14. print separates comma-delimited arguments by a space by default.",
      "Multiplication with * repeats the size of a quantity by a factor. / performs true division and yields a float, so 17 / 2 displays 8.5.",
      "// performs floor division and % returns the remainder under Python's floor-division rule. For positive values, 17 // 5 is 3 and 17 % 5 is 2. This is useful when batching examples.",
      "Exponentiation uses **, not ^. 2 ** 3 is 2 multiplied by itself three times. ^ means bitwise exclusive OR, a different operation."
    ],
    "practice": "Set records to 23 and batch_size to 5, then run. The quotient and remainder line is 4 3. To calculate how many batches are needed for all records, add one when the remainder is nonzero."
  },
  "programming-languages-chapter-0-5": {
    "steps": [
      "The first assignment stores a count of 80 and a budget of 100. tokens == limit asks whether those values are equal; it does not update either variable. tokens < limit checks whether the count is smaller.",
      "The expression enabled and tokens <= limit requires both the feature flag and the budget check to be true. With enabled = True and 80 <= 100, the combined result is True.",
      "tokens += 30 is augmented assignment. For this integer it updates the bound value to 110. It does not compare anything and it does not modify limit.",
      "not reverses a Boolean result. tokens <= limit is now False; not False becomes True. This can express a violation of the maximum budget."
    ],
    "practice": "Change enabled to False and tokens to 100 before running. Predict each line: True False, False, 130, True. This is the kind of rule a request validator uses before permitting costly model inference."
  },
  "programming-languages-chapter-0-6": {
    "steps": [
      "Python evaluates multiplication before addition, so 2 + 3 * 4 becomes 2 + 12 and finally 14.",
      "Parentheses explicitly specify grouping: (2 + 3) * 4 becomes 5 * 4, yielding 20. They are useful even when not strictly required because they communicate the intended calculation.",
      "The power operator associates from right to left: 2 ** 3 ** 2 is 2 ** 9, or 512, not (2 ** 3) ** 2.",
      "The subtotal example subtracts 20 and adds 5 to 100. Parentheses make it explicit that the discount is calculated before the fee is added."
    ],
    "practice": "Add print((2 ** 3) ** 2) to the shell and compare 64 with the existing 512. Explain why the parentheses changed the first operation."
  },
  "programming-languages-chapter-0-7": {
    "steps": [
      "Imagine an AI service that accepts a token count from a request. It must reject negative counts, reject counts greater than its limit, and accept valid counts. A conditional expresses these alternative outcomes.",
      "Python evaluates tokens < 0 first. For tokens = 120, this is False so the indented Invalid token count line is skipped. elif then tests tokens > limit, which is True because 120 > 100.",
      "Only that first True branch runs, producing Too large. The final else is a fallback with no condition of its own; it runs only if every earlier condition was False.",
      "Indentation defines the branch body. The unindented Validation complete line is outside the entire if chain and executes regardless of which branch was selected."
    ],
    "practice": "Run with tokens = -1, 0, 100, and 101, one at a time. Expected first lines: Invalid token count, Accepted, Accepted, Too large. Every run also prints Validation complete. This checks both boundaries, not just the easy case."
  },
  "programming-languages-chapter-0-8": {
    "steps": [
      "An empty list is false in a Boolean context; a populated list is true. Thus bool(allowed_docs) is False. A nonempty string is true irrespective of its spelling, so bool(\"false\") is True.",
      "The code uses confidence is None instead of if confidence, because 0.0 is a valid numerical score but also false in a Boolean context.",
      "When confidence is 0.0, the absence check is False and the else branch prints the score. This preserves the difference between missing information and a measured zero.",
      "The separate if allowed_docs branch routes the request according to whether there is at least one usable document. Empty input produces No evidence."
    ],
    "practice": "Set allowed_docs = [\"paper\"] and confidence = None. Explain why the first Boolean becomes True and the score line switches to Missing."
  },
  "programming-languages-chapter-0-9": {
    "steps": [
      "counts contains three numbers. enumerate(counts, start=1) supplies a pair on each iteration: a one-based index and the corresponding value.",
      "Python assigns the pair to index and count, prints them, then increases total. At the start of each iteration the running total is the sum of earlier items.",
      "The three updates are 0 + 10 = 10, 10 + 25 = 35, and 35 + 15 = 50. The final print after the loop runs once.",
      "range(2, 5) generates 2, 3 and 4; its stop value is exclusive. list materializes that range so the values can be displayed."
    ],
    "practice": "Append 5 to counts and run. Predict the fourth printed item and final total of 55. This mirrors aggregating example lengths before selecting a training batch."
  },
  "programming-languages-chapter-1-0": {
    "steps": [
      "fn declares a function, main is its name, and the empty parentheses mean the function has no parameters. For a Rust executable, main is the normal entry point.",
      "The opening and closing braces mark the function body. Rust executes the statement inside these braces when the executable starts.",
      "println! is a standard-library macro. Its exclamation mark is important: this syntax invokes a macro rather than an ordinary function. The quoted text is the value to display.",
      "The semicolon ends the statement. When the source is compiled, Rust checks its syntax and types before producing an executable; the executable writes the line to standard output."
    ],
    "practice": "Run the supplied program, then replace Rust is ready. with Hello, Rust! and run again. If the local sandbox is unavailable, the shell reports that no code ran; it does not simulate a Rust compiler."
  },
  "programming-languages-chapter-1-1": {
    "steps": [
      "The first println! emits its literal string followed by a newline. The quotation marks delimit the source string; they are not sent to output.",
      "The second println! uses {} as a formatting placeholder. The literal argument \"Rust\" supplies the value inserted where {} appears.",
      "The third macro call contains three placeholders and three arguments. Rust evaluates 2 + 3 before formatting its value and writes 2 + 3 = 5.",
      "All statements run sequentially from top to bottom in main. Formatting is useful for showing intermediate values while learning algorithms and debugging services."
    ],
    "practice": "Modify the final arguments to 4, 6, 4 + 6. Predict 4 + 6 = 10, and then run. Remove one formatting argument to see why compiler validation prevents an incomplete formatting call."
  },
  "programming-languages-chapter-1-2": {
    "steps": [
      "const LIMIT: u32 = 10 declares a constant with an unsigned 32-bit integer type. Explicit type annotations clarify the range of values.",
      "let mut remaining = LIMIT creates a mutable binding. remaining -= 3 subtracts 3 from 10, then updates remaining to 7.",
      "let label = \"7\" creates a binding to text. A new let label = label.len() shadows that binding with a new numeric binding whose value is the byte length 1.",
      "println!(\"remaining={remaining}\") inserts the value into the format string. The other output prints the shadowed numeric length."
    ],
    "practice": "Change the original string to \"Rust\" and subtract 2 instead of 3. Expect remaining=8 and label length=4. Remove mut and see why the compiler rejects changing remaining."
  },
  "programming-languages-chapter-1-4": {
    "steps": [
      "let mut used = 4 introduces a mutable integer. used += 3 updates it to 7; the assignment does not itself test the budget.",
      "Rust evaluates multiplication before addition: 2 + 3 * 4 is 14. Parentheses force addition before multiplication and yield 20.",
      "Both operands in 7 / 2 are integers, so the quotient is 3. The % operator gives the remainder 1. Use a floating-point operand when fractional division is intended.",
      "<= compares two values. != checks inequality. && requires both Boolean comparisons to be true, so used <= 10 && used != 0 is true for 7."
    ],
    "practice": "Change used's starting value to 9, keeping the update. The allowed line becomes false because 12 exceeds the budget. Try replacing the logical && with || and explain why it would admit an over-budget request."
  },
  "programming-languages-chapter-1-5": {
    "steps": [
      "use std::io brings the standard-library I/O module into scope. String::new creates an empty growable String; let mut permits it to change.",
      "io::stdin().read_line(&mut value) reads the provided input into that string using a mutable reference. read_line returns a Result, not a guarantee of success.",
      "is_err() checks whether the input operation failed. That early return exits main before parsing invalid input. trim removes surrounding whitespace and parse::<u32>() attempts an unsigned integer conversion.",
      "match handles both parse outcomes. Ok(n) extracts the numeric value and prints n * 2; Err(_) handles conversion failure without panicking."
    ],
    "practice": "Change the input from 7 to 12. The printed result is Twice: 24. Enter -3 or hello and expect Not a valid whole number because u32 does not accept negative or nonnumeric values."
  },
  "programming-languages-chapter-1-6": {
    "steps": [
      "An if expression evaluates a Boolean condition. The result must be Boolean, not an arbitrary integer or string. Curly braces delimit each branch.",
      "For tokens = 80, tokens > 100 is false, and tokens == 100 is also false. Rust selects the else branch.",
      "Each branch ends with a string expression without a semicolon. The if expression therefore supplies a compatible string value to the binding status. It avoids repeating the print call.",
      "println! executes once outside the conditional to display the selected value. This separates decision logic from how a program reports the decision."
    ],
    "practice": "Try tokens = 101, 100, 99. The program prints too large, at limit, and accepted respectively. This tests the exact boundary at 100."
  },
  "programming-languages-chapter-2-0": {
    "steps": [
      "package main identifies source belonging to an executable Go program. A program with executable intent normally has a main package and a main function.",
      "import \"fmt\" makes the standard-library formatting package available. It contains Println for printing values followed by a newline.",
      "func main() declares the starting function. The statements inside its braces execute when the compiled executable runs.",
      "fmt.Println(\"Go is running\") invokes Println through the package name fmt. Text between the quotes is a string argument."
    ],
    "practice": "Run the program and replace Go is running with Hello, Go! to see the effect of the string argument. If the optional local runner is unavailable, no Go code executes."
  },
  "programming-languages-chapter-2-1": {
    "steps": [
      "Go looks for main as the entry point of package main. The import permits calls to fmt.Println from that function.",
      "The first Println receives a string. It writes the characters Hello, World! and adds a newline. The second call therefore begins on a new line.",
      "Go identifiers are case-sensitive. Println starts with a capital P because it is exported by fmt. Writing println instead invokes a different built-in, not this package function.",
      "The two calls are independent. Changing the argument to one does not change what the other prints."
    ],
    "practice": "Change the second argument to Learning Go step by step. Then add fmt.Println(2 + 3) and predict a third line containing 5."
  },
  "programming-languages-chapter-2-2": {
    "steps": [
      "var model string = \"small\" declares a string variable explicitly. tokenBudget := 100 uses short declaration and infers an integer type.",
      "const reserve = 20 declares a constant. Unlike tokenBudget, reserve is not a variable you can reassign in later statements.",
      "tokenBudget = tokenBudget + 50 evaluates the right side first, resulting in 150. The single = then assigns that result to the existing variable.",
      "fmt.Println prints the value of each argument, separated by spaces. The arguments are evaluated in the current program state and the newline is appended."
    ],
    "practice": "Set tokenBudget to 200 in its declaration, run, and check small 250 20. Try changing reserve later in the function to observe the compiler error before restoring the source."
  },
  "programming-languages-chapter-2-4": {
    "steps": [
      "var tokens int declares a variable initialized to Go's integer zero value. fmt.Scan(&tokens) reads from standard input and needs the variable's address so it can write the parsed number.",
      "The short declaration n, err := captures both results. n reports how many input values were scanned; err reports an error, if one occurred.",
      "The condition err != nil || n != 1 rejects either an input error or an unexpected scanned-item count. return ends main early, preventing invalid data from reaching later output.",
      "fmt.Printf uses a format string; %d formats the integer token count as decimal, and the escaped newline marks the end of the line."
    ],
    "practice": "Open Program input, replace 32 with 64 and run: Received 64 tokens. Enter abc and expect Invalid input. The parser handles forms of input; a production token validator would also check that the number is nonnegative."
  },
  "programming-languages-chapter-2-5": {
    "steps": [
      "total := 5 creates an integer. total += 3 updates it to 8; total++ then increments it to 9. These are statements, not values you can use inside arbitrary Go expressions.",
      "Multiplication has higher precedence than addition. Therefore 2+3*4 yields 14, while grouping (2+3)*4 yields 20.",
      "17/5 performs integer division, giving the quotient 3, and 17%5 gives the remainder 2. Positive counts can use this information to decide whether a final partial batch is necessary.",
      "The expressions inside fmt.Println are evaluated before display. Operators help transform input values, while the output call only presents the results."
    ],
    "practice": "Change the last two operands from 17 to 23. Expected quotient/remainder: 4 3. Change the first total from 5 to 10 and predict the line 14."
  },
  "programming-languages-chapter-2-6": {
    "steps": [
      "authenticated is a Boolean flag. tokens and limit are numbers. The comparison tokens <= limit produces the Boolean withinBudget, which is true for 75 <= 100.",
      "&& combines two Boolean requirements. Here a request passes only when authenticated and withinBudget are both true; neither number itself is implicitly a Boolean.",
      "! negates a Boolean value. The final expression !authenticated || !withinBudget reports whether either requirement is false.",
      "Logical conditions directly represent policy. Separating a named budget check from authentication makes the requirements easier to inspect and test."
    ],
    "practice": "Set authenticated to false and run: true, false, true. Then set it true and tokens to 101, expecting false, false, true. These two tests check the individual failure paths."
  },
  "programming-languages-chapter-2-7": {
    "steps": [
      "The decision chain has four outcomes for a token count. A negative value is invalid. Remaining values from zero through 100 route to the small model; values 101 through 500 route to the large model.",
      "Go evaluates the conditions from top to bottom. For tokens := 120, the first condition is false and the second is false, but tokens <= 500 is true.",
      "The corresponding branch prints large model. Go skips the final else and every other branch because only the first true branch is chosen.",
      "The order of thresholds matters. If the <= 500 branch came before <= 100, then all nonnegative small requests would also satisfy <= 500 and be routed incorrectly."
    ],
    "practice": "Run the provided code with -1, 0, 100, 101, 500, and 501. Expect invalid, small model, small model, large model, large model, over budget. This is a boundary test, useful for real-world request routing."
  },
  "programming-languages-chapter-2-8": {
    "steps": [
      "The operation variable holds one string describing the requested action. switch compares it against a sequence of case values.",
      "The first case lists two supported operations, classify and summarize. With summarize, Go executes that single branch and prints text route.",
      "The embed case separates requests for vector generation. The default branch catches unsupported operation values that match none of the listed cases.",
      "Go switch branches do not fall through automatically. A method that routes tasks this way can keep its supported operation names explicit and avoid an ambiguous fallback."
    ],
    "practice": "Change operation to embed and then unknown. Expect vector route and unsupported. Add a third supported name alongside classify and summarize if it should use the same text route."
  }
};
  function element(tag, value, className) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (className) el.className = className;
    return el;
  }
  window.appendKnowledgeProgrammingWalkthroughs = (panel, courseId, language) => {
    if (courseId !== "programming-languages" || language !== "en") return;
    for (const heading of panel.querySelectorAll("h2[id]")) {
      const lesson = walkthroughs[heading.id];
      if (!lesson || panel.querySelector('[data-walkthrough="' + heading.id + '"]')) continue;
      const block = element("section", "", "programming-walkthrough");
      block.dataset.walkthrough = heading.id;
      block.setAttribute("aria-label", "Code walkthrough");
      block.append(element("h3", "How the code works"));
      const steps = element("ol", "", "programming-walkthrough-steps");
      for (const step of lesson.steps) steps.append(element("li", step));
      block.append(steps);
      const practice = element("p", "", "programming-walkthrough-practice");
      practice.append(element("strong", "Try it: "), document.createTextNode(lesson.practice));
      block.append(practice);
      let next = heading.nextElementSibling;
      while (next && !/^H[12]$/.test(next.tagName) && !next.classList.contains("knowledge-programming-shell-slot")) next = next.nextElementSibling;
      panel.insertBefore(block, next);
    }
  };
})();
