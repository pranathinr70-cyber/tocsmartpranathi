// tocData.js – all static data, questions, and automata definitions

// ─── Topic Registry ───────────────────────────────────────────────────────────
export const TOPICS = [
  { id: 'dfa',      label: 'DFA',                  color: 'blue',   icon: '⚙️',  description: 'Deterministic Finite Automaton' },
  { id: 'nfa',      label: 'NFA',                  color: 'purple', icon: '🔀',  description: 'Nondeterministic Finite Automaton' },
  { id: 'enfa',     label: 'ε-NFA',                color: 'green',  icon: '✨',  description: 'Epsilon-NFA with ε-transitions' },
  { id: 'dfamin',   label: 'DFA Minimization',      color: 'red',    icon: '🔬',  description: 'Minimize DFA using table-filling' },
  { id: 'dfa2nfa',  label: 'DFA → NFA',            color: 'blue',   icon: '↔️',  description: 'Convert DFA to equivalent NFA' },
  { id: 'nfa2dfa',  label: 'NFA → DFA',            color: 'purple', icon: '🔄',  description: 'Subset construction algorithm' },
  { id: 'enfa2dfa', label: 'ε-NFA → DFA',          color: 'green',  icon: '🔀',  description: 'ε-closure + subset construction' },
  { id: 'regex',    label: 'Regular Expressions',   color: 'red',    icon: '📝',  description: 'RE to automata and back' },
  { id: 'enfa2nfa', label: 'ε-NFA → NFA',          color: 'purple', icon: '🌀',  description: 'Eliminate ε-transitions' },
  { id: 'diag2tt',  label: 'Diagram → Tuple',       color: 'blue',   icon: '📊',  description: 'Transition table & 5-tuple from diagram' },
]

// ─── Quiz Questions ───────────────────────────────────────────────────────────
export const QUIZ_QUESTIONS = {
  dfa: [
    {
      q: 'A DFA is defined as a 5-tuple (Q, Σ, δ, q₀, F). What does δ represent?',
      options: ['Set of states', 'Transition function', 'Start state', 'Set of final states'],
      answer: 1,
      explanation: 'δ: Q × Σ → Q is the transition function mapping a state and input symbol to exactly one next state.',
    },
    {
      q: 'Which property distinguishes a DFA from an NFA?',
      options: ['DFA cannot have final states', 'DFA has exactly one transition per (state, symbol) pair', 'DFA cannot process ε', 'DFA requires more states than NFA'],
      answer: 1,
      explanation: 'In a DFA, δ is a total function — for each state and each symbol, there is exactly one transition.',
    },
    {
      q: 'A DFA accepts a string w if:',
      options: ['It starts in a final state', 'It ends in any state', 'It ends in a final state after processing all of w', 'It loops forever'],
      answer: 2,
      explanation: 'The DFA accepts w iff the computation starting from q₀ on w ends in a state q ∈ F.',
    },
    {
      q: 'The language recognized by a DFA is called:',
      options: ['Context-free language', 'Recursive language', 'Regular language', 'Recursively enumerable language'],
      answer: 2,
      explanation: 'DFAs recognize exactly the class of regular languages.',
    },
    {
      q: 'How many transitions does a complete DFA with |Q|=3 and |Σ|=2 have?',
      options: ['3', '5', '6', '8'],
      answer: 2,
      explanation: '|Q| × |Σ| = 3 × 2 = 6 transitions. Each state has one transition per symbol.',
    },
  ],
  nfa: [
    {
      q: 'In an NFA, the transition function δ maps to:',
      options: ['A single state', 'A set of states', 'An empty set only', 'A symbol'],
      answer: 1,
      explanation: 'NFA transition: δ: Q × Σ → 2^Q (the power set of Q), allowing 0 or more next states.',
    },
    {
      q: 'An NFA accepts a string w if:',
      options: ['All computation paths end in final states', 'At least one computation path ends in a final state', 'No path ends in a dead state', 'All paths are equal length'],
      answer: 1,
      explanation: 'NFA acceptance is nondeterministic — if any one path leads to a final state, the string is accepted.',
    },
    {
      q: 'An NFA with n states can be converted to a DFA with at most how many states?',
      options: ['n', 'n²', '2ⁿ', 'n!'],
      answer: 2,
      explanation: 'Subset construction can produce up to 2ⁿ states (one per subset of Q), though often fewer are reachable.',
    },
    {
      q: 'Which of the following can an NFA have that a DFA cannot?',
      options: ['Final states', 'Multiple start states or ε-transitions (in ε-NFA)', 'An alphabet', 'A dead state'],
      answer: 1,
      explanation: 'NFAs can have multiple possible transitions per symbol, and ε-NFAs can also have ε-moves.',
    },
    {
      q: 'The expressive power of NFA compared to DFA is:',
      options: ['NFA is strictly more powerful', 'DFA is strictly more powerful', 'They are equivalent in expressive power', 'Neither is more powerful'],
      answer: 2,
      explanation: 'Every NFA has an equivalent DFA (by subset construction). They recognize the same class: regular languages.',
    },
  ],
  enfa: [
    {
      q: 'The ε-closure of a state q is:',
      options: ['The set of states reachable by reading exactly ε', 'The set of states reachable from q by zero or more ε-transitions', 'The set of states with ε-transitions', 'The empty set'],
      answer: 1,
      explanation: 'ε-closure(q) = all states reachable from q via any number (including zero) of ε-transitions.',
    },
    {
      q: 'Adding ε-transitions to an NFA:',
      options: ['Makes it more powerful than a DFA', 'Does not increase expressive power beyond NFA/DFA', 'Converts it to a PDA', 'Makes it non-deterministic'],
      answer: 1,
      explanation: 'ε-NFAs are still equivalent in power to DFAs and NFAs — they all recognize regular languages.',
    },
    {
      q: 'To simulate ε-NFA on input symbol a from state q, we:',
      options: ['Directly apply δ(q, a)', 'Compute ε-closure(δ(ε-closure(q), a))', 'Ignore ε-transitions', 'Only compute ε-closure(q)'],
      answer: 1,
      explanation: 'First take ε-closure of q, then apply a-transitions, then take ε-closure of the result.',
    },
    {
      q: 'An ε-NFA is converted to a DFA using:',
      options: ['Thompson construction', 'Subset construction with ε-closures', 'Table-filling algorithm', 'Kleene theorem'],
      answer: 1,
      explanation: 'The ε-closure + subset construction merges ε-reachable states into DFA states.',
    },
  ],
  dfamin: [
    {
      q: 'DFA minimization uses which algorithm?',
      options: ['CYK algorithm', 'Table-filling (Myhill–Nerode) algorithm', 'Thompson construction', 'Pumping lemma'],
      answer: 1,
      explanation: 'The table-filling (Myhill–Nerode) algorithm marks distinguishable state pairs to find equivalence classes.',
    },
    {
      q: 'Two states p and q are distinguishable if:',
      options: ['They have the same transitions', 'There exists a string w such that exactly one of δ*(p,w), δ*(q,w) is a final state', 'They are both final states', 'They are both non-final states'],
      answer: 1,
      explanation: 'States are distinguishable iff some string w separates them — one leads to acceptance, the other does not.',
    },
    {
      q: 'In the minimized DFA, each state represents:',
      options: ['A single original state', 'An equivalence class of indistinguishable states', 'A subset of input symbols', 'A dead state'],
      answer: 1,
      explanation: 'Indistinguishable states are merged into a single equivalence class, forming one state in the minimal DFA.',
    },
    {
      q: 'Unreachable states in a DFA should be:',
      options: ['Kept as dead states', 'Removed before minimization', 'Converted to final states', 'Duplicated'],
      answer: 1,
      explanation: 'Unreachable states (not reachable from q₀) are removed first; they cannot affect language acceptance.',
    },
  ],
  nfa2dfa: [
    {
      q: 'Subset construction converts an NFA to a DFA by:',
      options: ['Removing ε-transitions first', 'Creating one DFA state for each subset of NFA states', 'Adding extra states for each symbol', 'Reversing all transitions'],
      answer: 1,
      explanation: 'Each DFA state corresponds to a set of NFA states (a subset of 2^Q), tracking all possible current states.',
    },
    {
      q: 'The start state of the DFA obtained from NFA is:',
      options: ['The same as the NFA start state', 'The set {q₀} (or ε-closure({q₀}) for ε-NFA)', 'The set of all NFA states', 'Any arbitrary state'],
      answer: 1,
      explanation: 'The DFA start state corresponds to the NFA start state (or its ε-closure if ε-transitions exist).',
    },
    {
      q: 'A DFA state obtained from subset construction is a final state if:',
      options: ['It contains no NFA states', 'It contains at least one NFA final state', 'All its NFA states are final', 'It is the start state'],
      answer: 1,
      explanation: 'Any DFA subset-state that contains at least one NFA final state is itself a final state.',
    },
  ],
  regex: [
    {
      q: 'Which operator in regular expressions denotes "zero or more repetitions"?',
      options: ['+', '*', '?', '|'],
      answer: 1,
      explanation: 'The Kleene star (*) means zero or more repetitions of the preceding expression.',
    },
    {
      q: 'The regular expression (a|b)* matches:',
      options: ['Only "ab"', 'Any string of a\'s and b\'s (including empty)', 'Only "a" or "b"', 'Strings starting with a'],
      answer: 1,
      explanation: '(a|b)* matches any string over {a,b}, including ε (the empty string).',
    },
    {
      q: 'Thompson\'s construction converts a regular expression to:',
      options: ['DFA directly', 'ε-NFA', 'Pushdown automaton', 'Turing machine'],
      answer: 1,
      explanation: 'Thompson\'s construction builds an ε-NFA from a regex, which can then be converted to a DFA.',
    },
    {
      q: 'The regular expression a+ is equivalent to:',
      options: ['a*', 'aa*', 'a|ε', 'a?'],
      answer: 1,
      explanation: 'a+ means one or more a\'s, which equals aa* (one a followed by zero or more a\'s).',
    },
  ],
  diag2tt: [
    {
      q: 'In a 5-tuple (Q, Σ, δ, q₀, F), what is Σ?',
      options: ['Set of states', 'Transition function', 'Input alphabet', 'Set of final states'],
      answer: 2,
      explanation: 'Σ is the input alphabet — the set of all input symbols the automaton can read.',
    },
    {
      q: 'A transition table for a DFA with 3 states and alphabet {0,1} has how many rows of transitions?',
      options: ['2', '3', '6', '8'],
      answer: 1,
      explanation: 'There is one row per state: 3 rows (excluding the header), one column per symbol.',
    },
    {
      q: 'In a diagram, an arrow from state A to state B labeled "0" means:',
      options: ['δ(B, 0) = A', 'δ(A, 0) = B', 'δ(A, B) = 0', 'δ(0, A) = B'],
      answer: 1,
      explanation: 'An arrow A →⁰ B means "from state A, on reading 0, go to state B", i.e., δ(A, 0) = B.',
    },
    {
      q: 'In a DFA diagram, the initial state is indicated by:',
      options: ['A double circle', 'An incoming arrow with no source', 'A star symbol', 'A colored border'],
      answer: 1,
      explanation: 'The start state is traditionally indicated by an arrow pointing to it from nowhere (no source state).',
    },
    {
      q: 'Accept (final) states in an automaton diagram are shown as:',
      options: ['Single circles', 'Double circles', 'Squares', 'Triangles'],
      answer: 1,
      explanation: 'Final/accept states use a double circle (an inner circle within the outer circle).',
    },
  ],
}

// ─── Diagram Challenge Definitions ───────────────────────────────────────────
export const DIAGRAM_CHALLENGES = [
  {
    id: 'dc1',
    topic: 'dfa',
    title: 'DFA: Strings ending in "ab"',
    description: 'The diagram shows a DFA. Identify the transition table and 5-tuple.',
    states: ['q0', 'q1', 'q2'],
    alphabet: ['a', 'b'],
    startState: 'q0',
    finalStates: ['q2'],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q2', to: 'q1', label: 'a' },
      { from: 'q2', to: 'q0', label: 'b' },
    ],
    questions: [
      {
        q: 'What is δ(q0, a)?',
        options: ['q0', 'q1', 'q2'],
        answer: 1,
      },
      {
        q: 'What is the set of final states F?',
        options: ['{q0}', '{q1}', '{q2}'],
        answer: 2,
      },
      {
        q: 'Does this DFA accept the string "aab"?',
        options: ['Yes', 'No'],
        answer: 0,
      },
    ],
  },
  {
    id: 'dc2',
    topic: 'nfa',
    title: 'NFA: Contains "aa" or "bb"',
    description: 'An NFA that accepts strings containing "aa" or "bb" as substring.',
    states: ['q0', 'q1', 'q2', 'q3', 'q4'],
    alphabet: ['a', 'b'],
    startState: 'q0',
    finalStates: ['q2', 'q4'],
    transitions: [
      { from: 'q0', to: 'q0', label: 'a,b' },
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'a' },
      { from: 'q0', to: 'q3', label: 'b' },
      { from: 'q3', to: 'q4', label: 'b' },
      { from: 'q2', to: 'q2', label: 'a,b' },
      { from: 'q4', to: 'q4', label: 'a,b' },
    ],
    questions: [
      {
        q: 'How many final states does this NFA have?',
        options: ['1', '2', '3'],
        answer: 1,
      },
      {
        q: 'What is the start state?',
        options: ['q1', 'q0', 'q2'],
        answer: 1,
      },
      {
        q: 'Does "ab" get accepted?',
        options: ['Yes', 'No'],
        answer: 1,
      },
    ],
  },
  {
    id: 'dc3',
    topic: 'dfa',
    title: 'DFA: Even number of 0s',
    description: 'A minimal DFA accepting binary strings with an even number of 0s.',
    states: ['even', 'odd'],
    alphabet: ['0', '1'],
    startState: 'even',
    finalStates: ['even'],
    transitions: [
      { from: 'even', to: 'odd',  label: '0' },
      { from: 'even', to: 'even', label: '1' },
      { from: 'odd',  to: 'even', label: '0' },
      { from: 'odd',  to: 'odd',  label: '1' },
    ],
    questions: [
      {
        q: 'What is δ(even, 0)?',
        options: ['even', 'odd', 'dead'],
        answer: 1,
      },
      {
        q: 'Does the string "1010" get accepted?',
        options: ['Yes — ends in even (2 zeros)', 'No — ends in odd'],
        answer: 0,
      },
      {
        q: 'Is this DFA minimal?',
        options: ['Yes', 'No — it can be reduced'],
        answer: 0,
      },
    ],
  },
]

// ─── Reverse Automata Lab ─────────────────────────────────────────────────────
// Each puzzle shows a language description; student picks the correct automaton
export const REVERSE_PUZZLES = [
  {
    id: 'r1',
    language: 'Strings over {a,b} that end with "b"',
    automataOptions: [
      {
        label: 'Option A',
        states: ['q0', 'q1'],
        alphabet: ['a', 'b'],
        startState: 'q0',
        finalStates: ['q1'],
        transitions: [
          { from: 'q0', to: 'q0', label: 'a' },
          { from: 'q0', to: 'q1', label: 'b' },
          { from: 'q1', to: 'q0', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
      {
        label: 'Option B',
        states: ['q0', 'q1'],
        alphabet: ['a', 'b'],
        startState: 'q0',
        finalStates: ['q0'],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q0', label: 'b' },
          { from: 'q1', to: 'q0', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
    ],
    correctOption: 0,
    explanation: 'Option A accepts strings ending with b: the final state q1 is reached only after reading b, and stays in q1 on more b\'s.',
  },
  {
    id: 'r2',
    language: 'Binary strings divisible by 3',
    automataOptions: [
      {
        label: 'Option A',
        states: ['r0', 'r1', 'r2'],
        alphabet: ['0', '1'],
        startState: 'r0',
        finalStates: ['r0'],
        transitions: [
          { from: 'r0', to: 'r0', label: '0' },
          { from: 'r0', to: 'r1', label: '1' },
          { from: 'r1', to: 'r2', label: '0' },
          { from: 'r1', to: 'r0', label: '1' },
          { from: 'r2', to: 'r1', label: '0' },
          { from: 'r2', to: 'r2', label: '1' },
        ],
      },
      {
        label: 'Option B',
        states: ['r0', 'r1'],
        alphabet: ['0', '1'],
        startState: 'r0',
        finalStates: ['r0'],
        transitions: [
          { from: 'r0', to: 'r1', label: '0' },
          { from: 'r0', to: 'r1', label: '1' },
          { from: 'r1', to: 'r0', label: '0' },
          { from: 'r1', to: 'r0', label: '1' },
        ],
      },
    ],
    correctOption: 0,
    explanation: 'The 3-state DFA tracks remainder mod 3. State r0 = rem 0 (accept), r1 = rem 1, r2 = rem 2.',
  },
  {
    id: 'r3',
    language: 'Strings over {a,b} starting with "a"',
    automataOptions: [
      {
        label: 'Option A',
        states: ['q0', 'q1', 'qdead'],
        alphabet: ['a', 'b'],
        startState: 'q0',
        finalStates: ['q1'],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'qdead', label: 'b' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
          { from: 'qdead', to: 'qdead', label: 'a' },
          { from: 'qdead', to: 'qdead', label: 'b' },
        ],
      },
      {
        label: 'Option B',
        states: ['q0', 'q1'],
        alphabet: ['a', 'b'],
        startState: 'q0',
        finalStates: ['q0'],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q0', label: 'b' },
          { from: 'q1', to: 'q0', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
    ],
    correctOption: 0,
    explanation: 'Option A: reading "a" first moves to accepting state q1 (all further chars accepted). Reading "b" first goes to dead state.',
  },
]

// ─── Automata Solver – Predefined Examples ────────────────────────────────────
export const SOLVER_EXAMPLES = {
  dfa: {
    label: 'DFA – ends with "ab"',
    states: ['q0', 'q1', 'q2'],
    alphabet: ['a', 'b'],
    startState: 'q0',
    finalStates: ['q2'],
    transitions: {
      q0: { a: 'q1', b: 'q0' },
      q1: { a: 'q1', b: 'q2' },
      q2: { a: 'q1', b: 'q0' },
    },
  },
  nfa: {
    label: 'NFA – contains "ab"',
    states: ['q0', 'q1', 'q2'],
    alphabet: ['a', 'b'],
    startState: 'q0',
    finalStates: ['q2'],
    transitions: {
      q0: { a: ['q0', 'q1'], b: ['q0'] },
      q1: { a: [],           b: ['q2'] },
      q2: { a: ['q2'],       b: ['q2'] },
    },
  },
  enfa: {
    label: 'ε-NFA – a*b*',
    states: ['q0', 'q1', 'q2'],
    alphabet: ['a', 'b'],
    startState: 'q0',
    finalStates: ['q2'],
    transitions: {
      q0: { a: ['q0'], ε: ['q1'] },
      q1: { b: ['q1'], ε: ['q2'] },
      q2: {},
    },
  },
}
