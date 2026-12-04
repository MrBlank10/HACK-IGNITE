// MASTER QUESTION POOL: 50 ULTRA-BASIC PYTHON QUESTIONS (25 Kollywood + 25 Cricket)
// Topics: ONLY basic data types, if/elif/else ladders, and basic loops.

export const MASTER_QUESTIONS = [
  // ==========================================
  // KOLLYWOOD: QUICK FIRE (7 Questions)
  // ==========================================
  {
    id: "KOLL-QF-01",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Thalaivar's Age Type",
    question: "What is the data type of `age = 50` in Python?",
    code: "age = 50\nprint(type(age))",
    options: [
      { id: "A", text: "int" },
      { id: "B", text: "str" },
      { id: "C", text: "float" },
      { id: "D", text: "bool" }
    ],
    correctOption: "A",
    explanation: "Whole numbers without decimals are stored as `int` (integer)."
  },
  {
    id: "KOLL-QF-02",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Kabali's Dialogue Type",
    question: "What is the data type of `hero = 'Kabali'`?",
    code: "hero = 'Kabali'\nprint(type(hero))",
    options: [
      { id: "A", text: "str" },
      { id: "B", text: "int" },
      { id: "C", text: "bool" },
      { id: "D", text: "float" }
    ],
    correctOption: "A",
    explanation: "Text inside quotes is always a `str` (string)."
  },
  {
    id: "KOLL-QF-03",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Ticket Price Decimal",
    question: "What data type is `ticket = 150.5`?",
    code: "ticket = 150.5\nprint(type(ticket))",
    options: [
      { id: "A", text: "float" },
      { id: "B", text: "int" },
      { id: "C", text: "str" },
      { id: "D", text: "bool" }
    ],
    correctOption: "A",
    explanation: "Numbers with a decimal point are `float` in Python."
  },
  {
    id: "KOLL-QF-04",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Hit or Flop Boolean",
    question: "What data type is `is_hit = True`?",
    code: "is_hit = True\nprint(type(is_hit))",
    options: [
      { id: "A", text: "bool" },
      { id: "B", text: "str" },
      { id: "C", text: "int" },
      { id: "D", text: "float" }
    ],
    correctOption: "A",
    explanation: "`True` and `False` are `bool` (boolean) values."
  },
  {
    id: "KOLL-QF-05",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Movie Name Length",
    question: "What does `len('LEO')` return?",
    code: "print(len('LEO'))",
    options: [
      { id: "A", text: "3" },
      { id: "B", text: "2" },
      { id: "C", text: "4" },
      { id: "D", text: "0" }
    ],
    correctOption: "A",
    explanation: "'LEO' has 3 characters: L, E, and O."
  },
  {
    id: "KOLL-QF-06",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "If-Else Keyword",
    question: "Which keyword means 'else if' in Python's if-else ladder?",
    code: "if x > 10:\n    print('Big')\nelif x > 5:\n    print('Medium')",
    options: [
      { id: "A", text: "elif" },
      { id: "B", text: "elseif" },
      { id: "C", text: "else if" },
      { id: "D", text: "if else" }
    ],
    correctOption: "A",
    explanation: "Python uses `elif` for chaining multiple conditions."
  },
  {
    id: "KOLL-QF-07",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Loop Keyword",
    question: "Which keyword is used to exit a `for` or `while` loop early?",
    code: "for i in range(5):\n    if i == 2:\n        break",
    options: [
      { id: "A", text: "break" },
      { id: "B", text: "stop" },
      { id: "C", text: "exit" },
      { id: "D", text: "end" }
    ],
    correctOption: "A",
    explanation: "`break` immediately stops the loop."
  },

  // ==========================================
  // KOLLYWOOD: GUESS THE OUTPUT (7 Questions)
  // ==========================================
  {
    id: "KOLL-GO-01",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Box Office Collection",
    question: "What does this `if-else` code print?",
    code: "crores = 100\nif crores >= 100:\n    print('Blockbuster')\nelse:\n    print('Average')",
    options: [
      { id: "A", text: "Blockbuster" },
      { id: "B", text: "Average" },
      { id: "C", text: "100" },
      { id: "D", text: "Nothing" }
    ],
    correctOption: "A",
    explanation: "Since `100 >= 100` is True, Python prints `'Blockbuster'`."
  },
  {
    id: "KOLL-GO-02",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Ticket Rating Ladder",
    question: "What is printed by this `if-elif-else` ladder?",
    code: "rating = 4\nif rating == 5:\n    print('Super')\nelif rating >= 3:\n    print('Good')\nelse:\n    print('Ok')",
    options: [
      { id: "A", text: "Good" },
      { id: "B", text: "Super" },
      { id: "C", text: "Ok" },
      { id: "D", text: "4" }
    ],
    correctOption: "A",
    explanation: "`rating == 5` is False, so Python checks `rating >= 3` (True) and prints `'Good'`."
  },
  {
    id: "KOLL-GO-03",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "BGM Repeat Loop",
    question: "How many times does `'BGM'` get printed?",
    code: "for i in range(3):\n    print('BGM')",
    options: [
      { id: "A", text: "3 times" },
      { id: "B", text: "2 times" },
      { id: "C", text: "4 times" },
      { id: "D", text: "1 time" }
    ],
    correctOption: "A",
    explanation: "`range(3)` generates 0, 1, 2 — so the loop runs 3 times."
  },
  {
    id: "KOLL-GO-04",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Adding Two Strings",
    question: "What does `'5' + '5'` print?",
    code: "print('5' + '5')",
    options: [
      { id: "A", text: "55" },
      { id: "B", text: "10" },
      { id: "C", text: "5" },
      { id: "D", text: "Error" }
    ],
    correctOption: "A",
    explanation: "Joining two strings with `+` concatenates them into `'55'`."
  },
  {
    id: "KOLL-GO-05",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "While Loop Counter",
    question: "What is printed at the end?",
    code: "x = 1\nwhile x <= 3:\n    x = x + 1\nprint(x)",
    options: [
      { id: "A", text: "4" },
      { id: "B", text: "3" },
      { id: "C", text: "2" },
      { id: "D", text: "1" }
    ],
    correctOption: "A",
    explanation: "When `x` becomes 4, `4 <= 3` is False, so the loop stops and prints `4`."
  },
  {
    id: "KOLL-GO-06",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Range Start and Stop",
    question: "What numbers does `for i in range(1, 4): print(i)` print?",
    code: "for i in range(1, 4):\n    print(i)",
    options: [
      { id: "A", text: "1, 2, 3" },
      { id: "B", text: "1, 2, 3, 4" },
      { id: "C", text: "0, 1, 2, 3" },
      { id: "D", text: "2, 3, 4" }
    ],
    correctOption: "A",
    explanation: "`range(1, 4)` starts at 1 and stops before 4: `1, 2, 3`."
  },
  {
    id: "KOLL-GO-07",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Simple Sum Loop",
    question: "What is the final value of `total`?",
    code: "total = 0\nfor i in range(1, 4):\n    total = total + i\nprint(total)",
    options: [
      { id: "A", text: "6" },
      { id: "B", text: "10" },
      { id: "C", text: "3" },
      { id: "D", text: "4" }
    ],
    correctOption: "A",
    explanation: "`0 + 1 + 2 + 3 = 6`."
  },

  // ==========================================
  // KOLLYWOOD: DEBUG (5 Questions)
  // ==========================================
  {
    id: "KOLL-DB-01",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Missing Colon in If",
    question: "Why does this `if` statement give a SyntaxError?",
    code: "hero = 'Vikram'\nif hero == 'Vikram'\n    print('Ready')",
    options: [
      { id: "A", text: "Missing ':' at the end of the if line" },
      { id: "B", text: "Missing semicolon ';'" },
      { id: "C", text: "Wrong quotes" },
      { id: "D", text: "Variable name is invalid" }
    ],
    correctOption: "A",
    explanation: "Every `if`, `elif`, `else`, `for`, and `while` line must end with a colon `:`."
  },
  {
    id: "KOLL-DB-02",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Indentation Bug",
    question: "Why does this loop fail with IndentationError?",
    code: "for i in range(3):\nprint('Vikram')",
    options: [
      { id: "A", text: "print('Vikram') is not indented" },
      { id: "B", text: "range(3) is invalid" },
      { id: "C", text: "Missing brackets around i" },
      { id: "D", text: "Missing semicolon" }
    ],
    correctOption: "A",
    explanation: "Code inside a `for` loop must be indented (e.g. 4 spaces)."
  },
  {
    id: "KOLL-DB-03",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "String Plus Integer",
    question: "What happens when you run `'Score: ' + 10`?",
    code: "print('Score: ' + 10)",
    options: [
      { id: "A", text: "TypeError (cannot add str and int)" },
      { id: "B", text: "Prints Score: 10" },
      { id: "C", text: "Prints 10" },
      { id: "D", text: "Prints None" }
    ],
    correctOption: "A",
    explanation: "In Python, you cannot directly add a `str` and an `int` with `+`."
  },
  {
    id: "KOLL-DB-04",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Assignment vs Comparison",
    question: "What is wrong with `if x = 5:`?",
    code: "x = 5\nif x = 5:\n    print('Equal')",
    options: [
      { id: "A", text: "Should use '==' instead of '=' for comparison" },
      { id: "B", text: "x cannot be 5" },
      { id: "C", text: "Missing parentheses" },
      { id: "D", text: "Nothing is wrong" }
    ],
    correctOption: "A",
    explanation: "`=` assigns a value; `==` checks if two values are equal."
  },
  {
    id: "KOLL-DB-05",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Else With Condition",
    question: "Why does `else x < 5:` cause a SyntaxError?",
    code: "if x > 5:\n    print('High')\nelse x < 5:\n    print('Low')",
    options: [
      { id: "A", text: "else cannot have a condition (use elif instead)" },
      { id: "B", text: "x < 5 is false" },
      { id: "C", text: "Missing print" },
      { id: "D", text: "Missing quotes" }
    ],
    correctOption: "A",
    explanation: "`else:` takes no condition. Use `elif x < 5:` when you need a condition."
  },

  // ==========================================
  // KOLLYWOOD: LOGIC (5 Questions)
  // ==========================================
  {
    id: "KOLL-LG-01",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Even or Odd Ticket",
    question: "What does this `if-else` print for `seat = 8`?",
    code: "seat = 8\nif seat % 2 == 0:\n    print('Even')\nelse:\n    print('Odd')",
    options: [
      { id: "A", text: "Even" },
      { id: "B", text: "Odd" },
      { id: "C", text: "8" },
      { id: "D", text: "0" }
    ],
    correctOption: "A",
    explanation: "`8 % 2` is `0`, so `0 == 0` is True and it prints `'Even'`."
  },
  {
    id: "KOLL-LG-02",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "While Loop Steps",
    question: "How many times does `'Hi'` print?",
    code: "i = 0\nwhile i < 2:\n    print('Hi')\n    i = i + 1",
    options: [
      { id: "A", text: "2 times" },
      { id: "B", text: "1 time" },
      { id: "C", text: "3 times" },
      { id: "D", text: "0 times" }
    ],
    correctOption: "A",
    explanation: "It prints for `i = 0` and `i = 1`, then stops when `i` becomes `2`."
  },
  {
    id: "KOLL-LG-03",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Convert String to Int",
    question: "What does `int('20') + 5` evaluate to?",
    code: "print(int('20') + 5)",
    options: [
      { id: "A", text: "25" },
      { id: "B", text: "205" },
      { id: "C", text: "Error" },
      { id: "D", text: "20" }
    ],
    correctOption: "A",
    explanation: "`int('20')` converts `'20'` to the integer `20`, and `20 + 5 = 25`."
  },
  {
    id: "KOLL-LG-04",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "If-Elif Order",
    question: "What does this ladder print when `marks = 85`?",
    code: "marks = 85\nif marks >= 90:\n    print('A')\nelif marks >= 80:\n    print('B')\nelse:\n    print('C')",
    options: [
      { id: "A", text: "B" },
      { id: "B", text: "A" },
      { id: "C", text: "C" },
      { id: "D", text: "B and C" }
    ],
    correctOption: "A",
    explanation: "`85 >= 90` is False, `85 >= 80` is True, so it prints `'B'` and skips `else`."
  },
  {
    id: "KOLL-LG-05",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Counting Loop",
    question: "What is `count` after this loop?",
    code: "count = 0\nfor i in range(4):\n    count = count + 1\nprint(count)",
    options: [
      { id: "A", text: "4" },
      { id: "B", text: "3" },
      { id: "C", text: "5" },
      { id: "D", text: "0" }
    ],
    correctOption: "A",
    explanation: "The loop runs 4 times (`0, 1, 2, 3`), adding 1 each time, so `count` is `4`."
  },

  // ==========================================
  // KOLLYWOOD: FINAL BOSS (1 Question)
  // ==========================================
  {
    id: "KOLL-BOSS-01",
    theme: "KOLLYWOOD",
    category: "FINAL_BOSS",
    title: "FINAL BOSS: CHITTI POWER LOOP",
    question: "FINAL BOSS: What is the final value of `power`?",
    code: "power = 1\nfor i in range(1, 4):\n    power = power + i\nprint(power)",
    options: [
      { id: "A", text: "7 (1 + 1 + 2 + 3)" },
      { id: "B", text: "6" },
      { id: "C", text: "10" },
      { id: "D", text: "4" }
    ],
    correctOption: "A",
    explanation: "`power` starts at 1, then adds 1, 2, and 3: `1 + 1 + 2 + 3 = 7`."
  },

  // ==========================================
  // CRICKET: QUICK FIRE (7 Questions)
  // ==========================================
  {
    id: "CRIC-QF-01",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Jersey Number Type",
    question: "What is the data type of `jersey = 7`?",
    code: "jersey = 7\nprint(type(jersey))",
    options: [
      { id: "A", text: "int" },
      { id: "B", text: "str" },
      { id: "C", text: "float" },
      { id: "D", text: "bool" }
    ],
    correctOption: "A",
    explanation: "`7` is a whole number, so its type is `int`."
  },
  {
    id: "CRIC-QF-02",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Run Rate Type",
    question: "What is the data type of `run_rate = 6.5`?",
    code: "run_rate = 6.5\nprint(type(run_rate))",
    options: [
      { id: "A", text: "float" },
      { id: "B", text: "int" },
      { id: "C", text: "str" },
      { id: "D", text: "bool" }
    ],
    correctOption: "A",
    explanation: "Numbers with decimals are `float`."
  },
  {
    id: "CRIC-QF-03",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Team Name Length",
    question: "What does `len('CSK')` return?",
    code: "print(len('CSK'))",
    options: [
      { id: "A", text: "3" },
      { id: "B", text: "2" },
      { id: "C", text: "4" },
      { id: "D", text: "1" }
    ],
    correctOption: "A",
    explanation: "'CSK' has 3 characters."
  },
  {
    id: "CRIC-QF-04",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Out or Not Out",
    question: "What data type is `is_out = False`?",
    code: "is_out = False\nprint(type(is_out))",
    options: [
      { id: "A", text: "bool" },
      { id: "B", text: "str" },
      { id: "C", text: "int" },
      { id: "D", text: "float" }
    ],
    correctOption: "A",
    explanation: "`False` is a `bool` (boolean) value."
  },
  {
    id: "CRIC-QF-05",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Balls in an Over",
    question: "How many times does `for ball in range(6):` loop?",
    code: "for ball in range(6):\n    print(ball)",
    options: [
      { id: "A", text: "6 times" },
      { id: "B", text: "5 times" },
      { id: "C", text: "7 times" },
      { id: "D", text: "1 time" }
    ],
    correctOption: "A",
    explanation: "`range(6)` runs for 0, 1, 2, 3, 4, 5 — 6 times total."
  },
  {
    id: "CRIC-QF-06",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Boolean Comparison",
    question: "What does `10 > 4` evaluate to?",
    code: "print(10 > 4)",
    options: [
      { id: "A", text: "True" },
      { id: "B", text: "False" },
      { id: "C", text: "10" },
      { id: "D", text: "4" }
    ],
    correctOption: "A",
    explanation: "10 is greater than 4, so Python returns `True`."
  },
  {
    id: "CRIC-QF-07",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Skip One Iteration",
    question: "Which keyword skips the current loop step and moves to the next?",
    code: "for i in range(3):\n    if i == 1:\n        continue",
    options: [
      { id: "A", text: "continue" },
      { id: "B", text: "skip" },
      { id: "C", text: "next" },
      { id: "D", text: "pass" }
    ],
    correctOption: "A",
    explanation: "`continue` jumps to the next iteration of the loop."
  },

  // ==========================================
  // CRICKET: GUESS THE OUTPUT (7 Questions)
  // ==========================================
  {
    id: "CRIC-GO-01",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Century Check",
    question: "What does this `if-else` print?",
    code: "runs = 102\nif runs >= 100:\n    print('Century')\nelse:\n    print('Half Century')",
    options: [
      { id: "A", text: "Century" },
      { id: "B", text: "Half Century" },
      { id: "C", text: "102" },
      { id: "D", text: "100" }
    ],
    correctOption: "A",
    explanation: "`102 >= 100` is True, so it prints `'Century'`."
  },
  {
    id: "CRIC-GO-02",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Boundary Ladder",
    question: "What does this `if-elif-else` print when `runs = 4`?",
    code: "runs = 4\nif runs == 6:\n    print('Six')\nelif runs == 4:\n    print('Four')\nelse:\n    print('Single')",
    options: [
      { id: "A", text: "Four" },
      { id: "B", text: "Six" },
      { id: "C", text: "Single" },
      { id: "D", text: "4" }
    ],
    correctOption: "A",
    explanation: "`runs == 4` matches the `elif`, printing `'Four'`."
  },
  {
    id: "CRIC-GO-03",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Adding Runs",
    question: "What is printed?",
    code: "score = 50\nscore = score + 6\nprint(score)",
    options: [
      { id: "A", text: "56" },
      { id: "B", text: "50" },
      { id: "C", text: "6" },
      { id: "D", text: "506" }
    ],
    correctOption: "A",
    explanation: "`50 + 6 = 56`."
  },
  {
    id: "CRIC-GO-04",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Looping Over Team",
    question: "How many lines are printed?",
    code: "for ch in 'RCB':\n    print(ch)",
    options: [
      { id: "A", text: "3" },
      { id: "B", text: "1" },
      { id: "C", text: "2" },
      { id: "D", text: "0" }
    ],
    correctOption: "A",
    explanation: "The loop prints `'R'`, `'C'`, and `'B'` — 3 lines."
  },
  {
    id: "CRIC-GO-05",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "String Multiplication",
    question: "What does `'SIX!' * 2` print?",
    code: "print('SIX!' * 2)",
    options: [
      { id: "A", text: "SIX!SIX!" },
      { id: "B", text: "SIX! 2" },
      { id: "C", text: "Error" },
      { id: "D", text: "SIX!" }
    ],
    correctOption: "A",
    explanation: "Multiplying a string by 2 repeats it twice."
  },
  {
    id: "CRIC-GO-06",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "While Countdown",
    question: "What is the last number printed?",
    code: "balls = 3\nwhile balls > 0:\n    print(balls)\n    balls = balls - 1",
    options: [
      { id: "A", text: "1" },
      { id: "B", text: "0" },
      { id: "C", text: "3" },
      { id: "D", text: "2" }
    ],
    correctOption: "A",
    explanation: "It prints `3`, `2`, `1`, then stops when `balls` becomes `0`."
  },
  {
    id: "CRIC-GO-07",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Int Casting",
    question: "What does `int(4.9)` print?",
    code: "print(int(4.9))",
    options: [
      { id: "A", text: "4" },
      { id: "B", text: "5" },
      { id: "C", text: "4.9" },
      { id: "D", text: "Error" }
    ],
    correctOption: "A",
    explanation: "`int()` drops the decimal part and returns `4`."
  },

  // ==========================================
  // CRICKET: DEBUG (5 Questions)
  // ==========================================
  {
    id: "CRIC-DB-01",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Zero Division",
    question: "What error does `100 / 0` raise?",
    code: "avg = 100 / 0",
    options: [
      { id: "A", text: "ZeroDivisionError" },
      { id: "B", text: "ValueError" },
      { id: "C", text: "TypeError" },
      { id: "D", text: "SyntaxError" }
    ],
    correctOption: "A",
    explanation: "Dividing by zero in Python raises `ZeroDivisionError`."
  },
  {
    id: "CRIC-DB-02",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Missing Colon in For",
    question: "Why does `for i in range(5)` fail?",
    code: "for i in range(5)\n    print(i)",
    options: [
      { id: "A", text: "Missing ':' after range(5)" },
      { id: "B", text: "range(5) is too big" },
      { id: "C", text: "i is not defined" },
      { id: "D", text: "Missing semicolon" }
    ],
    correctOption: "A",
    explanation: "`for` loops require a colon `:` at the end of the line."
  },
  {
    id: "CRIC-DB-03",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Undefined Variable",
    question: "What error happens if you print `runs` before creating it?",
    code: "print(runs)\nruns = 50",
    options: [
      { id: "A", text: "NameError" },
      { id: "B", text: "TypeError" },
      { id: "C", text: "ValueError" },
      { id: "D", text: "Prints 0" }
    ],
    correctOption: "A",
    explanation: "Using a variable before defining it raises `NameError`."
  },
  {
    id: "CRIC-DB-04",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Infinite While Loop",
    question: "Why does this `while` loop never stop?",
    code: "i = 1\nwhile i <= 5:\n    print(i)",
    options: [
      { id: "A", text: "i is never increased" },
      { id: "B", text: "5 is too small" },
      { id: "C", text: "Missing else" },
      { id: "D", text: "i should start at 0" }
    ],
    correctOption: "A",
    explanation: "Without `i = i + 1`, `i` stays `1` forever."
  },
  {
    id: "CRIC-DB-05",
    theme: "CRICKET",
    category: "DEBUG",
    title: "String Quote Mismatch",
    question: "Why does `team = 'India\"` cause a SyntaxError?",
    code: "team = 'India\"",
    options: [
      { id: "A", text: "Opening and closing quotes do not match" },
      { id: "B", text: "India is a reserved word" },
      { id: "C", text: "Missing semicolon" },
      { id: "D", text: "Variable cannot be lowercase" }
    ],
    correctOption: "A",
    explanation: "A string must start and end with the same quote type (`'...'` or `\"...\"`)."
  },

  // ==========================================
  // CRICKET: LOGIC (5 Questions)
  // ==========================================
  {
    id: "CRIC-LG-01",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Match Result Check",
    question: "What does this `if-elif-else` print when `a = 150` and `b = 150`?",
    code: "a = 150\nb = 150\nif a > b:\n    print('A wins')\nelif b > a:\n    print('B wins')\nelse:\n    print('Tie')",
    options: [
      { id: "A", text: "Tie" },
      { id: "B", text: "A wins" },
      { id: "C", text: "B wins" },
      { id: "D", text: "150" }
    ],
    correctOption: "A",
    explanation: "Both `a > b` and `b > a` are False, so it runs `else:` and prints `'Tie'`."
  },
  {
    id: "CRIC-LG-02",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Loop Even Numbers",
    question: "How many numbers are printed?",
    code: "for i in range(1, 5):\n    if i % 2 == 0:\n        print(i)",
    options: [
      { id: "A", text: "2 numbers (2 and 4)" },
      { id: "B", text: "4 numbers" },
      { id: "C", text: "1 number" },
      { id: "D", text: "3 numbers" }
    ],
    correctOption: "A",
    explanation: "In `1, 2, 3, 4`, only `2` and `4` are even."
  },
  {
    id: "CRIC-LG-03",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Powerplay Overs",
    question: "What is `overs` after the loop?",
    code: "overs = 0\nfor i in range(6):\n    overs = overs + 1\nprint(overs)",
    options: [
      { id: "A", text: "6" },
      { id: "B", text: "5" },
      { id: "C", text: "7" },
      { id: "D", text: "0" }
    ],
    correctOption: "A",
    explanation: "The loop runs 6 times, adding 1 each time, so `overs` is `6`."
  },
  {
    id: "CRIC-LG-04",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Bool of Zero",
    question: "What does `bool(0)` return?",
    code: "print(bool(0))",
    options: [
      { id: "A", text: "False" },
      { id: "B", text: "True" },
      { id: "C", text: "0" },
      { id: "D", text: "None" }
    ],
    correctOption: "A",
    explanation: "In Python, `0` converts to `False` (any non-zero number is `True`)."
  },
  {
    id: "CRIC-LG-05",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Target Chased",
    question: "What does this `if-else` print?",
    code: "target = 120\nscored = 125\nif scored >= target:\n    print('Won')\nelse:\n    print('Lost')",
    options: [
      { id: "A", text: "Won" },
      { id: "B", text: "Lost" },
      { id: "C", text: "125" },
      { id: "D", text: "120" }
    ],
    correctOption: "A",
    explanation: "`125 >= 120` is True, so it prints `'Won'`."
  },

  // ==========================================
  // CRICKET: FINAL BOSS (1 Question)
  // ==========================================
  {
    id: "CRIC-BOSS-01",
    theme: "CRICKET",
    category: "FINAL_BOSS",
    title: "FINAL BOSS: SUPER OVER",
    question: "FINAL BOSS: What is printed at the end?",
    code: "runs = 0\nfor ball in range(3):\n    runs = runs + 4\nprint(runs)",
    options: [
      { id: "A", text: "12" },
      { id: "B", text: "4" },
      { id: "C", text: "8" },
      { id: "D", text: "16" }
    ],
    correctOption: "A",
    explanation: "Adding `4` three times (`4 + 4 + 4`) equals `12`!"
  }
];

// Helper to assemble a 15-question exam for a student
export function generateStudentDeck() {
  const quickFire = MASTER_QUESTIONS.filter(q => q.category === 'QUICK_FIRE');
  const guessOutput = MASTER_QUESTIONS.filter(q => q.category === 'GUESS_OUTPUT');
  const debug = MASTER_QUESTIONS.filter(q => q.category === 'DEBUG');
  const logic = MASTER_QUESTIONS.filter(q => q.category === 'LOGIC');
  const bosses = MASTER_QUESTIONS.filter(q => q.category === 'FINAL_BOSS');

  // Helper shuffle
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

  const selected = [
    ...shuffle(quickFire).slice(0, 4),
    ...shuffle(guessOutput).slice(0, 4),
    ...shuffle(debug).slice(0, 3),
    ...shuffle(logic).slice(0, 3)
  ];

  // Pick 1 Final Boss
  const boss = shuffle(bosses)[0];

  // Shuffle categories 1-14 so questions aren't predictable
  const shuffledDeck = shuffle(selected);

  // Position 15 is always the Final Boss
  return [...shuffledDeck, boss];
}
