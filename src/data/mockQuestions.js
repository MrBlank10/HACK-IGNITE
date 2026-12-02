// MASTER QUESTION POOL: 50 QUESTIONS (25 Kollywood + 25 Cricket)
// Beginner-friendly Python, witty satire, 4 Quick Fire, 4 Output, 3 Debug, 3 Logic, 1 Boss breakdown.

export const MASTER_QUESTIONS = [
  // ==========================================
  // KOLLYWOOD: QUICK FIRE (7 Questions)
  // ==========================================
  {
    id: "KOLL-QF-01",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Kabali's Truth Value",
    question: "Rajinikanth walks in as Kabali and declares: `bool('False')`. What does Python return?",
    code: "dialogue = 'False'\nprint(bool(dialogue))",
    options: [
      { id: "A", text: "True (Non-empty strings are always truthy)" },
      { id: "B", text: "False (Python reads English keywords)" },
      { id: "C", text: "None" },
      { id: "D", text: "SyntaxError: Thalaivar Exception" }
    ],
    correctOption: "A",
    explanation: "In Python, any non-empty string evaluates to True, even if the text says 'False'!"
  },
  {
    id: "KOLL-QF-02",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Master JD's Dict Keys",
    question: "JD puts his Kadhai in a dictionary: `d = {1: 'Kadhai', 1.0: 'Kutti Kadhai'}`. What is `len(d)`?",
    code: "jd_dict = {1: 'Kadhai', 1.0: 'Kutti Kadhai'}\nprint(len(jd_dict))",
    options: [
      { id: "A", text: "1 (1 and 1.0 share the same hash and equality)" },
      { id: "B", text: "2" },
      { id: "C", text: "TypeError: Float key not allowed" },
      { id: "D", text: "0 (JD forgot the keys in the hostel)" }
    ],
    correctOption: "A",
    explanation: "Because 1 == 1.0 and hash(1) == hash(1.0), Python overwrites the value and key count remains 1."
  },
  {
    id: "KOLL-QF-03",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Mankatha Coin Toss Pop",
    question: "Vinayak Mahadev does a coin toss: `gang = ['Vinayak', 'Prithviraj', 'Sumanth']`. What does `gang.pop()` return?",
    code: "gang = ['Vinayak', 'Prithviraj', 'Sumanth']\nresult = gang.pop()\nprint(result)",
    options: [
      { id: "A", text: "'Sumanth' (Last element popped)" },
      { id: "B", text: "'Vinayak'" },
      { id: "C", text: "['Vinayak', 'Prithviraj']" },
      { id: "D", text: "None (Vinayak stole the money)" }
    ],
    correctOption: "A",
    explanation: "List.pop() removes and returns the last element of the list."
  },
  {
    id: "KOLL-QF-04",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Dasavathaaram Length",
    question: "Kamal Haasan plays 10 roles in a tuple: `roles = ('Govind',)*10`. What is `len(roles)`?",
    code: "roles = ('Govind',)*10\nprint(len(roles))",
    options: [
      { id: "A", text: "10" },
      { id: "B", text: "1" },
      { id: "C", text: "TypeError" },
      { id: "D", text: "11 (Fletcher sneaked in)" }
    ],
    correctOption: "A",
    explanation: "A single-item tuple multiplied by 10 duplicates the tuple elements 10 times."
  },
  {
    id: "KOLL-QF-05",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Dhanush's VIP Slicing",
    question: "Raghuvaran rides his moped backwards: `s = 'RAGHUVARAN'`. How do you reverse it in Python?",
    code: "s = 'RAGHUVARAN'\nreverse_moped = s[::-1]",
    options: [
      { id: "A", text: "s[::-1]" },
      { id: "B", text: "s.reverse()" },
      { id: "C", text: "s[-1:0]" },
      { id: "D", text: "reverse(s)" }
    ],
    correctOption: "A",
    explanation: "Strings are immutable, so s[::-1] creates a reversed copy using slice step -1."
  },
  {
    id: "KOLL-QF-06",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Ghilli Muthupandi Kabaddi Set",
    question: "Muthupandi searches for Dhanalakshmi in a set: `s = {1, 2, 2, 3}`. What is `s`?",
    code: "s = {1, 2, 2, 3}\nprint(s)",
    options: [
      { id: "A", text: "{1, 2, 3} (Sets only store unique elements)" },
      { id: "B", text: "{1, 2, 2, 3}" },
      { id: "C", text: "[1, 2, 3]" },
      { id: "D", text: "Error: Chellama cannot be repeated" }
    ],
    correctOption: "A",
    explanation: "Python sets automatically deduplicate repeated items."
  },
  {
    id: "KOLL-QF-07",
    theme: "KOLLYWOOD",
    category: "QUICK_FIRE",
    title: "Chitti 1.0 Robot Memory",
    question: "Dr. Vaseegaran initializes Chitti's speed: `speed = 1_000_000`. What data type is `speed`?",
    code: "speed = 1_000_000\nprint(type(speed))",
    options: [
      { id: "A", text: "<class 'int'>" },
      { id: "B", text: "<class 'str'>" },
      { id: "C", text: "<class 'float'>" },
      { id: "D", text: "<class 'SpeedException'>" }
    ],
    correctOption: "A",
    explanation: "Underscores in numeric literals are ignored by Python for readability and evaluate as normal ints."
  },

  // ==========================================
  // KOLLYWOOD: GUESS THE OUTPUT (7 Questions)
  // ==========================================
  {
    id: "KOLL-GO-01",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Vadivelu: Building Strong Base Weak",
    question: "Vadivelu attempts to build a list multiplier. What gets printed?",
    code: "building = ['Brick'] * 3\nbuilding[0] = 'Weak'\nprint(building)",
    options: [
      { id: "A", text: "['Weak', 'Brick', 'Brick']" },
      { id: "B", text: "['Weak', 'Weak', 'Weak']" },
      { id: "C", text: "['Brick', 'Brick', 'Brick']" },
      { id: "D", text: "Error: Building collapsed" }
    ],
    correctOption: "A",
    explanation: "Multiplying a list of strings creates independent string references, so only index 0 is altered."
  },
  {
    id: "KOLL-GO-02",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Goundamani's Missing Banana",
    question: "Senthil holds 2 bananas. Goundamani asks: `bananas = [1, 2]; g = bananas; g.append(3)`. What is `bananas`?",
    code: "bananas = [1, 2]\ng = bananas\ng.append(3)\nprint(bananas)",
    options: [
      { id: "A", text: "[1, 2, 3] (Lists are mutable and share reference)" },
      { id: "B", text: "[1, 2]" },
      { id: "C", text: "[3]" },
      { id: "D", text: "['Soppana Sundari']" }
    ],
    correctOption: "A",
    explanation: "Variables in Python store object references. Modifying `g` also mutates `bananas`."
  },
  {
    id: "KOLL-GO-03",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Naanum Rowdy Thaan String Split",
    question: "Pandian declares rowdy status. What does this code print?",
    code: "quote = 'Naanum-Rowdy-Thaan'\nprint(quote.split('-', 1))",
    options: [
      { id: "A", text: "['Naanum', 'Rowdy-Thaan']" },
      { id: "B", text: "['Naanum', 'Rowdy', 'Thaan']" },
      { id: "C", text: "['Naanum-Rowdy', 'Thaan']" },
      { id: "D", text: "'Naanum'" }
    ],
    correctOption: "A",
    explanation: "split('-', 1) only splits at the first occurrence of the delimiter."
  },
  {
    id: "KOLL-GO-04",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Anniyan's Split Personality",
    question: "Ambi, Remo and Anniyan run in a list comprehension. What is the output?",
    code: "personalities = ['Ambi', 'Remo', 'Anniyan']\nres = [p[0] for p in personalities]\nprint(''.join(res))",
    options: [
      { id: "A", text: "'ARA'" },
      { id: "B", text: "'AmbiRemoAnniyan'" },
      { id: "C", text: "['A', 'R', 'A']" },
      { id: "D", text: "Garuda Puranam Error" }
    ],
    correctOption: "A",
    explanation: "The list comprehension extracts the first letter of each string ('A', 'R', 'A') and joins them."
  },
  {
    id: "KOLL-GO-05",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Jailer Tiger Ka Hukum Condition",
    question: "Muthuvel Pandian evaluates the threat level. What prints?",
    code: "threat = 10\nprint('Alapparai' if threat > 5 else 'Tiger Hukum')",
    options: [
      { id: "A", text: "'Alapparai'" },
      { id: "B", text: "'Tiger Hukum'" },
      { id: "C", text: "SyntaxError" },
      { id: "D", text: "None" }
    ],
    correctOption: "A",
    explanation: "Python ternary condition: `A if condition else B`. Since 10 > 5 is True, it returns 'Alapparai'."
  },
  {
    id: "KOLL-GO-06",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Leo Das's Secret Recipe",
    question: "Parthiban claims he is a peaceful baker. What is `is` versus `==` output?",
    code: "a = [10, 20]\nb = [10, 20]\nprint(a == b, a is b)",
    options: [
      { id: "A", text: "True False" },
      { id: "B", text: "True True" },
      { id: "C", text: "False False" },
      { id: "D", text: "False True" }
    ],
    correctOption: "A",
    explanation: "`==` checks value equality (True), while `is` checks memory identity (False for separate list instances)."
  },
  {
    id: "KOLL-GO-07",
    theme: "KOLLYWOOD",
    category: "GUESS_OUTPUT",
    title: "Padayappa's Mountain Height",
    question: "Padayappa counts the gold in the hill: `sum(range(1, 4))`. What is the result?",
    code: "print(sum(range(1, 4)))",
    options: [
      { id: "A", text: "6 (1 + 2 + 3)" },
      { id: "B", text: "10 (1 + 2 + 3 + 4)" },
      { id: "C", text: "4" },
      { id: "D", text: "Error: Neelambari stopped the loop" }
    ],
    correctOption: "A",
    explanation: "range(1, 4) produces [1, 2, 3] (stop argument is exclusive). Sum is 6."
  },

  // ==========================================
  // KOLLYWOOD: DEBUG (5 Questions)
  // ==========================================
  {
    id: "KOLL-DB-01",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Anirudh's Missing Colon",
    question: "Anirudh wrote a function for the BGM beat drop but it fails to compile. Why?",
    code: "def beat_drop()\n    return 'Hukum Tiger Ka Hukum'",
    options: [
      { id: "A", text: "Missing colon ':' after function signature" },
      { id: "B", text: "Function name must start with uppercase" },
      { id: "C", text: "Return statement cannot use strings" },
      { id: "D", text: "Needs 808 bass plugin" }
    ],
    correctOption: "A",
    explanation: "In Python, def function_name(): requires a colon before the indented block."
  },
  {
    id: "KOLL-DB-02",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Nelson's Dark Humor Indentation",
    question: "Nelson's script crashes with IndentationError. Which line is the culprit?",
    code: "1: doctor = True\n2: if doctor:\n3: print('Varun Doctor')\n4:     print('Dark Humor')",
    options: [
      { id: "A", text: "Line 3 (missing indentation inside if block)" },
      { id: "B", text: "Line 1" },
      { id: "C", text: "Line 2" },
      { id: "D", text: "Line 4" }
    ],
    correctOption: "A",
    explanation: "Statements inside an if block must be consistently indented."
  },
  {
    id: "KOLL-DB-03",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Chitti Immutable Tuple Crash",
    question: "Chitti tries to hotfix his firmware tuple: `chips = ('Red', 'Blue'); chips[0] = 'Black'`. What happens?",
    code: "chips = ('Red', 'Blue')\nchips[0] = 'Black'",
    options: [
      { id: "A", text: "TypeError: 'tuple' object does not support item assignment" },
      { id: "B", text: "chips becomes ('Black', 'Blue')" },
      { id: "C", text: "IndexError" },
      { id: "D", text: "Bohra takes over the lab" }
    ],
    correctOption: "A",
    explanation: "Tuples in Python are strictly immutable; item assignment raises a TypeError."
  },
  {
    id: "KOLL-DB-04",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Lokesh Cinematic Universe Key Error",
    question: "Loki looks for Dilli in Vikram's contacts: `agents = {'Amar': 1, 'Vikram': 2}; print(agents['Dilli'])`. What happens?",
    code: "agents = {'Amar': 1, 'Vikram': 2}\nprint(agents['Dilli'])",
    options: [
      { id: "A", text: "KeyError: 'Dilli'" },
      { id: "B", text: "Returns None" },
      { id: "C", text: "Biryani delivered automatically" },
      { id: "D", text: "Returns 0" }
    ],
    correctOption: "A",
    explanation: "Direct dictionary indexing with square brackets throws KeyError when the key does not exist. (Use .get() for default)."
  },
  {
    id: "KOLL-DB-05",
    theme: "KOLLYWOOD",
    category: "DEBUG",
    title: "Santhanam's Type Conversion",
    question: "Santhanam tries to add comedy punch count: `'5' + 5`. What happens?",
    code: "result = '5' + 5",
    options: [
      { id: "A", text: "TypeError: can only concatenate str to str" },
      { id: "B", text: "'55'" },
      { id: "C", text: "10" },
      { id: "D", text: "'10'" }
    ],
    correctOption: "A",
    explanation: "Python is strongly typed and does not implicitly coerce integers to strings for the + operator."
  },

  // ==========================================
  // KOLLYWOOD: LOGIC (5 Questions)
  // ==========================================
  {
    id: "KOLL-LG-01",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Rolex's Lifetime Clock",
    question: "Rolex gives 5 minutes: `count = 0; while count < 3: count += 1`. What is `count` after loop?",
    code: "count = 0\nwhile count < 3:\n    count += 1\nprint(count)",
    options: [
      { id: "A", text: "3" },
      { id: "B", text: "2" },
      { id: "C", text: "4" },
      { id: "D", text: "Lifetime settlement" }
    ],
    correctOption: "A",
    explanation: "The loop terminates when count reaches 3 (since 3 < 3 is False)."
  },
  {
    id: "KOLL-LG-02",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Sivaji The Boss 1 Rupee Coin",
    question: "Sivaji starts with 1 rupee and doubles it 3 times: `1 << 3`. What is the value?",
    code: "sivaji_rupee = 1 << 3\nprint(sivaji_rupee)",
    options: [
      { id: "A", text: "8 (1 * 2^3)" },
      { id: "B", text: "6" },
      { id: "C", text: "3" },
      { id: "D", text: "Black money seized" }
    ],
    correctOption: "A",
    explanation: "Bitwise left shift `1 << 3` computes 1 * 2^3 = 8."
  },
  {
    id: "KOLL-LG-03",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Leo's Cafe Filter",
    question: "Parthiban filters coffee orders: `list(filter(lambda x: x % 2 == 0, [1, 2, 3, 4, 5]))`. What is returned?",
    code: "orders = [1, 2, 3, 4, 5]\neven_orders = list(filter(lambda x: x % 2 == 0, orders))\nprint(even_orders)",
    options: [
      { id: "A", text: "[2, 4]" },
      { id: "B", text: "[1, 3, 5]" },
      { id: "C", text: "[True, False, True]" },
      { id: "D", text: "['Coffee', 'Tea']" }
    ],
    correctOption: "A",
    explanation: "Filter with `x % 2 == 0` keeps only even numbers."
  },
  {
    id: "KOLL-LG-04",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Thalapathi Friendship Check",
    question: "Surya and Deva share loyalty: `True and False or True`. What is the Boolean result?",
    code: "loyalty = True and False or True\nprint(loyalty)",
    options: [
      { id: "A", text: "True (and has higher precedence than or)" },
      { id: "B", text: "False" },
      { id: "C", text: "None" },
      { id: "D", text: "Friendship broken" }
    ],
    correctOption: "A",
    explanation: "`and` has higher precedence than `or`: (True and False) evaluates to False, then (False or True) evaluates to True."
  },
  {
    id: "KOLL-LG-05",
    theme: "KOLLYWOOD",
    category: "LOGIC",
    title: "Ayan Smuggling Range Step",
    question: "Deva skips airport checkpoints: `list(range(10, 0, -3))`. What numbers are generated?",
    code: "checkpoints = list(range(10, 0, -3))\nprint(checkpoints)",
    options: [
      { id: "A", text: "[10, 7, 4, 1]" },
      { id: "B", text: "[10, 7, 4]" },
      { id: "C", text: "[10, 6, 2]" },
      { id: "D", text: "Customs caught him" }
    ],
    correctOption: "A",
    explanation: "Starting at 10, stepping by -3 until > 0 gives: 10, 7, 4, 1."
  },

  // ==========================================
  // KOLLYWOOD: FINAL BOSS (1 Question)
  // ==========================================
  {
    id: "KOLL-BOSS-01",
    theme: "KOLLYWOOD",
    category: "FINAL_BOSS",
    title: "CHITTI 2.0: RED CHIP TERMINAL OVERDRIVE",
    question: "FINAL BOSS: Chitti 2.0 loads his destructive loop. What is the final value of `chitti_power`?",
    code: "# CHITTI SPEED: 1 TERAHERTZ\npower = 1\nfor i in [2, 3, 4]:\n    power += i\nprint(power)",
    options: [
      { id: "A", text: "10 (1 + 2 + 3 + 4)" },
      { id: "B", text: "9 (2 + 3 + 4)" },
      { id: "C", text: "24 (Factorial)" },
      { id: "D", text: "System Overheat: Black Sheep Mode" }
    ],
    correctOption: "A",
    explanation: "Initial value is 1; adding 2, 3, and 4 yields exactly 10! The Red Chip has been deactivated!"
  },

  // ==========================================
  // CRICKET: QUICK FIRE (7 Questions)
  // ==========================================
  {
    id: "CRIC-QF-01",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Thala For A Reason",
    question: "MS Dhoni checks jersey number logic: `len('CRICKET')`. What is the result?",
    code: "jersey = len('CRICKET')\nprint(jersey)",
    options: [
      { id: "A", text: "7 (Thala For A Reason!)" },
      { id: "B", text: "6" },
      { id: "C", text: "8" },
      { id: "D", text: "Zero" }
    ],
    correctOption: "A",
    explanation: "'CRICKET' has exactly 7 letters. Thala for a reason confirmed!"
  },
  {
    id: "CRIC-QF-02",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "King Kohli Run Machine",
    question: "Virat Kohli adds 4 to his century tally: `runs = 100; runs += 4`. What operator is `+=` called?",
    code: "runs = 100\nruns += 4",
    options: [
      { id: "A", text: "Augmented assignment operator" },
      { id: "B", text: "Cover drive operator" },
      { id: "C", text: "Double addition pointer" },
      { id: "D", text: "Logical AND" }
    ],
    correctOption: "A",
    explanation: "+= is an augmented assignment operator that adds and assigns in place."
  },
  {
    id: "CRIC-QF-03",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Hitman's 264 Scorecard Slice",
    question: "Rohit Sharma's record: `score = '264'`. What is `int(score) + 1`?",
    code: "score = '264'\nprint(int(score) + 1)",
    options: [
      { id: "A", text: "265" },
      { id: "B", text: "'2641'" },
      { id: "C", text: "TypeError" },
      { id: "D", text: "Pull Shot Out" }
    ],
    correctOption: "A",
    explanation: "int('264') casts the string into integer 264, and adding 1 gives 265."
  },
  {
    id: "CRIC-QF-04",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Bumrah's In-Swinging Yorker",
    question: "Bumrah bowls a maiden over: `balls = [0] * 6`. What is `len(balls)`?",
    code: "balls = [0] * 6\nprint(len(balls))",
    options: [
      { id: "A", text: "6 (One over)" },
      { id: "B", text: "0" },
      { id: "C", text: "1" },
      { id: "D", text: "Toe crushed" }
    ],
    correctOption: "A",
    explanation: "[0] * 6 creates a list of six zeros representing 6 dot balls in a maiden over."
  },
  {
    id: "CRIC-QF-05",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Ashwin's Mankad Rule Check",
    question: "Ashwin checks non-striker crease: `'crease' in 'crease_line'`. What is the result?",
    code: "is_out = 'crease' in 'crease_line'\nprint(is_out)",
    options: [
      { id: "A", text: "True (Membership operator)" },
      { id: "B", text: "False" },
      { id: "C", text: "Spirit of Cricket Warning" },
      { id: "D", text: "TypeError" }
    ],
    correctOption: "A",
    explanation: "The `in` keyword checks for substring containment and returns True."
  },
  {
    id: "CRIC-QF-06",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Sir Jadeja Sword Celebration",
    question: "Jadeja spins his sword 360 degrees: `360 % 360`. What does Python return?",
    code: "sword = 360 % 360\nprint(sword)",
    options: [
      { id: "A", text: "0 (Modulo remainder)" },
      { id: "B", text: "1" },
      { id: "C", text: "360" },
      { id: "D", text: "Four runs saved" }
    ],
    correctOption: "A",
    explanation: "360 divided by 360 leaves zero remainder."
  },
  {
    id: "CRIC-QF-07",
    theme: "CRICKET",
    category: "QUICK_FIRE",
    title: "Hardik Pandya Finish",
    question: "Pandya evaluates his match fee: `type(None)`. What type is it?",
    code: "print(type(None))",
    options: [
      { id: "A", text: "<class 'NoneType'>" },
      { id: "B", text: "<class 'null'>" },
      { id: "C", text: "<class 'void'>" },
      { id: "D", text: "<class 'undefined'>" }
    ],
    correctOption: "A",
    explanation: "In Python, the singleton None has the type <class 'NoneType'>."
  },

  // ==========================================
  // CRICKET: GUESS THE OUTPUT (7 Questions)
  // ==========================================
  {
    id: "CRIC-GO-01",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Dhoni's DRS Review System",
    question: "Dhoni takes DRS: `drs = ['Out']; drs.clear(); print(drs)`. What is the result?",
    code: "drs = ['Out']\ndrs.clear()\nprint(drs)",
    options: [
      { id: "A", text: "[] (Empty list)" },
      { id: "B", text: "None" },
      { id: "C", text: "['Out']" },
      { id: "D", text: "Umpire's Call" }
    ],
    correctOption: "A",
    explanation: "list.clear() empties the list in place and leaves an empty list []."
  },
  {
    id: "CRIC-GO-02",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Super Over Boundary Count",
    question: "New Zealand and England tie. What does this list comprehension print?",
    code: "boundaries = [4, 6, 4]\nprint(sum([x * 2 for x in boundaries]))",
    options: [
      { id: "A", text: "28 (8 + 12 + 8)" },
      { id: "B", text: "14" },
      { id: "C", text: "56" },
      { id: "D", text: "Rule abolished by ICC" }
    ],
    correctOption: "A",
    explanation: "[4*2, 6*2, 4*2] = [8, 12, 8]. The sum is 28."
  },
  {
    id: "CRIC-GO-03",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Duckworth Lewis Rain Calculator",
    question: "Rain stops play at Chepauk: `target = 150 // 4`. What is `target`?",
    code: "target = 150 // 4\nprint(target)",
    options: [
      { id: "A", text: "37 (Floor division)" },
      { id: "B", text: "37.5" },
      { id: "C", text: "38" },
      { id: "D", text: "Match abandoned" }
    ],
    correctOption: "A",
    explanation: "// performs integer floor division, discarding the remainder: 150 // 4 is 37."
  },
  {
    id: "CRIC-GO-04",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Gautam Gambhir Strike Rotation",
    question: "Gambhir rotates the strike: `runs = [1, 2, 3]; runs.reverse(); print(runs)`. What is `runs`?",
    code: "runs = [1, 2, 3]\nruns.reverse()\nprint(runs)",
    options: [
      { id: "A", text: "[3, 2, 1]" },
      { id: "B", text: "None" },
      { id: "C", text: "[1, 2, 3]" },
      { id: "D", text: "Singles only" }
    ],
    correctOption: "A",
    explanation: "list.reverse() reverses the list in place."
  },
  {
    id: "CRIC-GO-05",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Third Umpire Ultra-Edge Sound Spike",
    question: "Third umpire zooms in on snicko: `'spike' in ['flat', 'spike', 'flat']`. What is the output?",
    code: "snicko = ['flat', 'spike', 'flat']\nprint('spike' in snicko)",
    options: [
      { id: "A", text: "True" },
      { id: "B", text: "False" },
      { id: "C", text: "Rock n Roll please" },
      { id: "D", text: "Stay with your on-field decision" }
    ],
    correctOption: "A",
    explanation: "'spike' is indeed an element of the list, returning True."
  },
  {
    id: "CRIC-GO-06",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "Chepauk Pitch Dust Bowl",
    question: "Ashwin inspects turn on Day 5: `turn = {1, 2} & {2, 3}`. What is `turn`?",
    code: "turn = {1, 2} & {2, 3}\nprint(turn)",
    options: [
      { id: "A", text: "{2} (Set intersection)" },
      { id: "B", text: "{1, 2, 3}" },
      { id: "C", text: "{1, 3}" },
      { id: "D", text: "Square turner" }
    ],
    correctOption: "A",
    explanation: "The & operator computes set intersection, keeping only common elements {2}."
  },
  {
    id: "CRIC-GO-07",
    theme: "CRICKET",
    category: "GUESS_OUTPUT",
    title: "KL Rahul Strike Rate Counter",
    question: "KL Rahul paces his innings: `list(enumerate(['Dot', 'Four']))`. What does it return?",
    code: "print(list(enumerate(['Dot', 'Four'])))",
    options: [
      { id: "A", text: "[(0, 'Dot'), (1, 'Four')]" },
      { id: "B", text: "[('Dot', 0), ('Four', 1)]" },
      { id: "C", text: "{0: 'Dot', 1: 'Four'}" },
      { id: "D", text: "Orange cap retained" }
    ],
    correctOption: "A",
    explanation: "enumerate() returns pairs of (index, item) starting at 0."
  },

  // ==========================================
  // CRICKET: DEBUG (5 Questions)
  // ==========================================
  {
    id: "CRIC-DB-01",
    theme: "CRICKET",
    category: "DEBUG",
    title: "No Ball Overstepping Index Error",
    question: "The bowler oversteps: `line = ['Crease']; print(line[1])`. What error is raised?",
    code: "line = ['Crease']\nprint(line[1])",
    options: [
      { id: "A", text: "IndexError: list index out of range" },
      { id: "B", text: "Free hit awarded" },
      { id: "C", text: "KeyError" },
      { id: "D", text: "None" }
    ],
    correctOption: "A",
    explanation: "The list has length 1 (valid index 0 only). Accessing index 1 throws IndexError."
  },
  {
    id: "CRIC-DB-02",
    theme: "CRICKET",
    category: "DEBUG",
    title: "DRS Ball Tracking Zero Division",
    question: "Hawkeye calculates speed: `speed = 145 / 0`. What exception is thrown?",
    code: "speed = 145 / 0",
    options: [
      { id: "A", text: "ZeroDivisionError: division by zero" },
      { id: "B", text: "Infinity" },
      { id: "C", text: "NaN" },
      { id: "D", text: "SpeedGunBrokenError" }
    ],
    correctOption: "A",
    explanation: "Dividing any number by 0 in Python immediately raises a ZeroDivisionError."
  },
  {
    id: "CRIC-DB-03",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Ravi Shastri Mic Indentation Error",
    question: "Ravi Shastri screams on mic: `if tracer_bullet: print('Smashed')`. Why does it fail if not indented?",
    code: "tracer_bullet = True\nif tracer_bullet:\nprint('Like a tracer bullet!')",
    options: [
      { id: "A", text: "IndentationError: expected an indented block" },
      { id: "B", text: "SyntaxError: missing semicolon" },
      { id: "C", text: "NameError" },
      { id: "D", text: "Microphone clipped" }
    ],
    correctOption: "A",
    explanation: "Python enforces whitespace indentation for control blocks."
  },
  {
    id: "CRIC-DB-04",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Captain's Unbound Variable",
    question: "Captain tries to print `toss_call` before declaring it. What error does Python give?",
    code: "print(toss_call)\ntoss_call = 'Heads'",
    options: [
      { id: "A", text: "NameError: name 'toss_call' is not defined" },
      { id: "B", text: "UnboundLocalError" },
      { id: "C", text: "None" },
      { id: "D", text: "Coin lost on grass" }
    ],
    correctOption: "A",
    explanation: "Accessing an undeclared global variable raises NameError."
  },
  {
    id: "CRIC-DB-05",
    theme: "CRICKET",
    category: "DEBUG",
    title: "Powerplay Immutable String Bug",
    question: "Umpire tries to edit signal: `s = 'SIX'; s[0] = 'F'`. What happens?",
    code: "s = 'SIX'\ns[0] = 'F'",
    options: [
      { id: "A", text: "TypeError: 'str' object does not support item assignment" },
      { id: "B", text: "s becomes 'FIX'" },
      { id: "C", text: "IndexError" },
      { id: "D", text: "Match Referee Fine" }
    ],
    correctOption: "A",
    explanation: "Python strings are immutable. You must slice and reconstruct a new string."
  },

  // ==========================================
  // CRICKET: LOGIC (5 Questions)
  // ==========================================
  {
    id: "CRIC-LG-01",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Required Run Rate Modulo",
    question: "CSK needs 6 runs off 1 ball: `runs_needed = 6; balls = 1`. What is `runs_needed % 2`?",
    code: "runs_needed = 6\nprint(runs_needed % 2 == 0)",
    options: [
      { id: "A", text: "True (6 is even)" },
      { id: "B", text: "False" },
      { id: "C", text: "0" },
      { id: "D", text: "Super Over" }
    ],
    correctOption: "A",
    explanation: "6 % 2 is 0, so 0 == 0 evaluates to True."
  },
  {
    id: "CRIC-LG-02",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Orange Cap Leader Sort",
    question: "Batsmen runs: `scores = [85, 102, 45]`. What is `max(scores)`?",
    code: "scores = [85, 102, 45]\nprint(max(scores))",
    options: [
      { id: "A", text: "102" },
      { id: "B", text: "85" },
      { id: "C", text: "45" },
      { id: "D", text: "[102]" }
    ],
    correctOption: "A",
    explanation: "max() retrieves the largest number in an iterable."
  },
  {
    id: "CRIC-LG-03",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Gully Cricket Ruleset",
    question: "Gully rule: 'One tip one hand out': `tip = True; hand = 1; out = tip and hand == 1`. What is `out`?",
    code: "tip = True\nhand = 1\nout = tip and hand == 1\nprint(out)",
    options: [
      { id: "A", text: "True (Batsman gone, my bat my batting)" },
      { id: "B", text: "False" },
      { id: "C", text: "Fight starts on road" },
      { id: "D", text: "None" }
    ],
    correctOption: "A",
    explanation: "True and (1 == 1) evaluates to True and True, which is True."
  },
  {
    id: "CRIC-LG-04",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Over Rate Penalty Counter",
    question: "Slow over rate: `overs = 0; for _ in range(5): overs += 1`. What is `overs`?",
    code: "overs = 0\nfor _ in range(5):\n    overs += 1\nprint(overs)",
    options: [
      { id: "A", text: "5" },
      { id: "B", text: "4" },
      { id: "C", text: "6" },
      { id: "D", text: "Captain suspended for 1 match" }
    ],
    correctOption: "A",
    explanation: "The loop runs 5 times (0 to 4), incrementing overs by 1 on each step."
  },
  {
    id: "CRIC-LG-05",
    theme: "CRICKET",
    category: "LOGIC",
    title: "Yorker Length Slicing",
    question: "Bowler's lengths: `pitch = ['Bouncer', 'Good', 'Yorker']`. What is `pitch[-1]`?",
    code: "pitch = ['Bouncer', 'Good', 'Yorker']\nprint(pitch[-1])",
    options: [
      { id: "A", text: "'Yorker'" },
      { id: "B", text: "'Bouncer'" },
      { id: "C", text: "'Good'" },
      { id: "D", text: "Wicket shattered" }
    ],
    correctOption: "A",
    explanation: "Negative indexing -1 accesses the last item in the list."
  },

  // ==========================================
  // CRICKET: FINAL BOSS (1 Question)
  // ==========================================
  {
    id: "CRIC-BOSS-01",
    theme: "CRICKET",
    category: "FINAL_BOSS",
    title: "WORLD CUP 2011: DHONI FINISHES OFF IN STYLE",
    question: "FINAL BOSS: Ravi Shastri screams: 'Dhoni finishes off in style into the crowd!' What does this finish output?",
    code: "# 2011 FINAL: NEED 4 RUNS OFF 11 BALLS\nshots = ['Single', 'Six']\nfinisher = shots[-1]\nprint('CHAMPIONS: ' + finisher)",
    options: [
      { id: "A", text: "'CHAMPIONS: Six'" },
      { id: "B", text: "'CHAMPIONS: Single'" },
      { id: "C", text: "IndexError" },
      { id: "D", text: "Wankhede Stadium Erupts" }
    ],
    correctOption: "A",
    explanation: "shots[-1] accesses 'Six'. String concatenation with 'CHAMPIONS: ' yields 'CHAMPIONS: Six'!"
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
