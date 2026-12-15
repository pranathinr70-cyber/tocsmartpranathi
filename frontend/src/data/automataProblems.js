// automataProblems.js – All TOC Automata Solver problems
// Add new problems to AUTOMATA_PROBLEMS to extend the solver

export const AUTOMATA_PROBLEMS = [
  // ─── Problem 1: DFA starts with 'a' ─────────────────────────────────────────
  {
    id: 'dfa_starts_a',
    title: 'DFA: Strings starting with "a"',
    question: 'Construct a DFA over Σ = {a, b} that accepts all strings starting with "a".',
    type: 'DFA',
    alphabet: ['a', 'b'],
    states: ['q0', 'q1', 'q2'],
    startState: 'q0',
    finalStates: ['q1'],
    trapStates: ['q2'],
    transitions: [
      { from: 'q0', to: 'q1', symbol: 'a' },
      { from: 'q0', to: 'q2', symbol: 'b' },
      { from: 'q1', to: 'q1', symbol: 'a' },
      { from: 'q1', to: 'q1', symbol: 'b' },
      { from: 'q2', to: 'q2', symbol: 'a' },
      { from: 'q2', to: 'q2', symbol: 'b' },
    ],
    layout: {
      viewBox: '0 0 580 340',
      positions: {
        q0: { x: 120, y: 170 },
        q1: { x: 370, y: 100, selfLoopDir: 'top' },
        q2: { x: 370, y: 255, selfLoopDir: 'bottom' },
      },
    },
    explanation: [
      'State q0 is the start state — it represents "no symbol has been read yet".',
      'On reading "a" from q0, we move to q1 (the accept state) — the condition is satisfied.',
      'On reading "b" from q0, we move to q2 — a dead/trap state since the string cannot start with "a".',
      'q1 loops on both "a" and "b" — once we start with "a", any continuation is accepted.',
      'q2 is a trap state: it loops on all input, forever rejecting the string.',
      'The DFA accepts a string iff it finishes in q1 after reading all symbols.',
    ],
    acceptedStrings: [
      { str: 'a',    trace: 'q0 →ᵃ q1 ✓' },
      { str: 'ab',   trace: 'q0 →ᵃ q1 →ᵇ q1 ✓' },
      { str: 'aa',   trace: 'q0 →ᵃ q1 →ᵃ q1 ✓' },
      { str: 'abb',  trace: 'q0 →ᵃ q1 →ᵇ q1 →ᵇ q1 ✓' },
      { str: 'abba', trace: 'q0 →ᵃ q1 →ᵇ q1 →ᵇ q1 →ᵃ q1 ✓' },
    ],
    rejectedStrings: [
      { str: 'b',   trace: 'q0 →ᵇ q2 (dead) ✗' },
      { str: 'ba',  trace: 'q0 →ᵇ q2 →ᵃ q2 ✗' },
      { str: 'bab', trace: 'q0 →ᵇ q2 (trapped forever) ✗' },
      { str: 'ε',   trace: 'q0 (not a final state) ✗' },
    ],
    formalDef: {
      Q: '{q0, q1, q2}',
      Sigma: '{a, b}',
      q0: 'q0',
      F: '{q1}',
      delta: [
        ['q0', 'a', 'q1'],
        ['q0', 'b', 'q2'],
        ['q1', 'a', 'q1'],
        ['q1', 'b', 'q1'],
        ['q2', 'a', 'q2'],
        ['q2', 'b', 'q2'],
      ],
    },
    keyTakeaway: 'This DFA uses a dead/trap state (q2) to permanently reject strings that begin with "b". The key insight is that the first symbol completely determines acceptance — if it\'s "a", we enter the accepting zone (q1) and stay there forever; if it\'s "b", we enter the trap (q2) and can never escape. Only 3 states are needed: start, accept, and trap.',
  },

  // ─── Problem 2: DFA ends with 'b' ───────────────────────────────────────────
  {
    id: 'dfa_ends_b',
    title: 'DFA: Strings ending with "b"',
    question: 'Construct a DFA over Σ = {a, b} that accepts all strings ending with "b".',
    type: 'DFA',
    alphabet: ['a', 'b'],
    states: ['q0', 'q1'],
    startState: 'q0',
    finalStates: ['q1'],
    trapStates: [],
    transitions: [
      { from: 'q0', to: 'q0', symbol: 'a' },
      { from: 'q0', to: 'q1', symbol: 'b' },
      { from: 'q1', to: 'q0', symbol: 'a' },
      { from: 'q1', to: 'q1', symbol: 'b' },
    ],
    layout: {
      viewBox: '0 0 580 220',
      positions: {
        q0: { x: 155, y: 130, selfLoopDir: 'top' },
        q1: { x: 420, y: 130, selfLoopDir: 'top' },
      },
    },
    explanation: [
      'q0 is the start state: represents "the last symbol read is NOT b (or nothing read yet)".',
      'q1 is the final/accept state: represents "the last symbol read IS b".',
      'From q0, reading "a" keeps us in q0 — the string still doesn\'t end with "b".',
      'From q0, reading "b" moves us to q1 — the string now ends with "b".',
      'From q1, reading "b" stays in q1 — the string still ends with "b".',
      'From q1, reading "a" returns to q0 — the last char is now "a", no longer ending with "b".',
      'This elegant 2-state DFA only needs to remember the last symbol read.',
    ],
    acceptedStrings: [
      { str: 'b',    trace: 'q0 →ᵇ q1 ✓' },
      { str: 'ab',   trace: 'q0 →ᵃ q0 →ᵇ q1 ✓' },
      { str: 'aab',  trace: 'q0 →ᵃ q0 →ᵃ q0 →ᵇ q1 ✓' },
      { str: 'abb',  trace: 'q0 →ᵃ q0 →ᵇ q1 →ᵇ q1 ✓' },
      { str: 'bab',  trace: 'q0 →ᵇ q1 →ᵃ q0 →ᵇ q1 ✓' },
    ],
    rejectedStrings: [
      { str: 'a',   trace: 'q0 →ᵃ q0 (not final) ✗' },
      { str: 'ba',  trace: 'q0 →ᵇ q1 →ᵃ q0 ✗' },
      { str: 'aba', trace: 'q0 →ᵃ q0 →ᵇ q1 →ᵃ q0 ✗' },
      { str: 'ε',   trace: 'q0 (not a final state) ✗' },
    ],
    formalDef: {
      Q: '{q0, q1}',
      Sigma: '{a, b}',
      q0: 'q0',
      F: '{q1}',
      delta: [
        ['q0', 'a', 'q0'],
        ['q0', 'b', 'q1'],
        ['q1', 'a', 'q0'],
        ['q1', 'b', 'q1'],
      ],
    },
    keyTakeaway: 'This minimal 2-state DFA tracks whether the most recently read character is "b". No trap state is needed — both states handle all inputs gracefully. The state effectively acts as a 1-bit memory: q0 = "last char ≠ b" and q1 = "last char = b". This pattern generalizes to any "ends with X" problem.',
  },

  // ─── Problem 3: DFA starts with 'a' AND ends with 'b' ───────────────────────
  {
    id: 'dfa_starts_a_ends_b',
    title: 'DFA: Starts with "a" and ends with "b"',
    question: 'Construct a DFA over Σ = {a, b} that accepts strings that start with "a" and end with "b".',
    type: 'DFA',
    alphabet: ['a', 'b'],
    states: ['q0', 'q1', 'q2', 'q3'],
    startState: 'q0',
    finalStates: ['q2'],
    trapStates: ['q3'],
    transitions: [
      { from: 'q0', to: 'q1', symbol: 'a' },
      { from: 'q0', to: 'q3', symbol: 'b' },
      { from: 'q1', to: 'q1', symbol: 'a' },
      { from: 'q1', to: 'q2', symbol: 'b' },
      { from: 'q2', to: 'q1', symbol: 'a' },
      { from: 'q2', to: 'q2', symbol: 'b' },
      { from: 'q3', to: 'q3', symbol: 'a' },
      { from: 'q3', to: 'q3', symbol: 'b' },
    ],
    layout: {
      viewBox: '0 0 680 410',
      positions: {
        q0: { x: 110, y: 200 },
        q1: { x: 320, y: 120, selfLoopDir: 'top' },
        q2: { x: 530, y: 200, selfLoopDir: 'top' },
        q3: { x: 320, y: 310, selfLoopDir: 'bottom' },
      },
    },
    explanation: [
      'Two conditions must both hold: the string starts with "a" AND ends with "b".',
      'q0 is the start state (nothing read yet). On "a" → q1 (started correctly); on "b" → q3 (trap).',
      'q1: "started with a, last char is a" — not yet accepting. On "b" → q2 (both conditions met!).',
      'q2 is the final state: "started with a AND last char is b". On "a" → q1; on "b" → stays in q2.',
      'q3 is the trap state for strings starting with "b" — self-loops on all input, never escapes.',
      'From q2, reading "a" goes back to q1 — the string no longer ends with "b".',
      'From q1, reading "b" moves to q2 again — the "ends with b" condition is restored.',
    ],
    acceptedStrings: [
      { str: 'ab',   trace: 'q0 →ᵃ q1 →ᵇ q2 ✓' },
      { str: 'aab',  trace: 'q0 →ᵃ q1 →ᵃ q1 →ᵇ q2 ✓' },
      { str: 'abb',  trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵇ q2 ✓' },
      { str: 'abab', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵃ q1 →ᵇ q2 ✓' },
    ],
    rejectedStrings: [
      { str: 'a',   trace: 'q0 →ᵃ q1 (not final) ✗' },
      { str: 'b',   trace: 'q0 →ᵇ q3 (dead) ✗' },
      { str: 'ba',  trace: 'q0 →ᵇ q3 (trapped) ✗' },
      { str: 'aba', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵃ q1 (not final) ✗' },
      { str: 'ε',   trace: 'q0 (not final) ✗' },
    ],
    formalDef: {
      Q: '{q0, q1, q2, q3}',
      Sigma: '{a, b}',
      q0: 'q0',
      F: '{q2}',
      delta: [
        ['q0', 'a', 'q1'],
        ['q0', 'b', 'q3'],
        ['q1', 'a', 'q1'],
        ['q1', 'b', 'q2'],
        ['q2', 'a', 'q1'],
        ['q2', 'b', 'q2'],
        ['q3', 'a', 'q3'],
        ['q3', 'b', 'q3'],
      ],
    },
    keyTakeaway: 'This DFA enforces two simultaneous conditions with 4 states. q3 acts as a permanent trap for the "starts with b" failure. States q1 and q2 handle the "ends with b" tracking within the "started with a" zone — q1 means "in zone but not ending with b", q2 means "in zone AND ending with b". The string "ab" is the shortest accepted string.',
  },

  // ─── Problem 4: DFA contains '01' ───────────────────────────────────────────
  {
    id: 'dfa_contains_01',
    title: 'DFA: Contains "01" as substring',
    question: 'Construct a DFA over Σ = {0, 1} that accepts all strings containing "01" as a substring.',
    type: 'DFA',
    alphabet: ['0', '1'],
    states: ['q0', 'q1', 'q2'],
    startState: 'q0',
    finalStates: ['q2'],
    trapStates: [],
    transitions: [
      { from: 'q0', to: 'q1', symbol: '0' },
      { from: 'q0', to: 'q0', symbol: '1' },
      { from: 'q1', to: 'q1', symbol: '0' },
      { from: 'q1', to: 'q2', symbol: '1' },
      { from: 'q2', to: 'q2', symbol: '0' },
      { from: 'q2', to: 'q2', symbol: '1' },
    ],
    layout: {
      viewBox: '0 0 640 210',
      positions: {
        q0: { x: 115, y: 125, selfLoopDir: 'top' },
        q1: { x: 320, y: 125, selfLoopDir: 'top' },
        q2: { x: 525, y: 125, selfLoopDir: 'top' },
      },
    },
    explanation: [
      'The DFA scans the string left-to-right, tracking progress toward finding "01".',
      'q0: No progress — "0" not yet seen at the right position. On "1" → stay q0. On "0" → q1.',
      'q1: A "0" was just read — potential start of "01". On "0" → stay q1 (update the "last 0"). On "1" → q2.',
      'q2: The substring "01" has been found! This is the accepting state. Self-loops on 0 and 1.',
      'Once in q2, all further input is irrelevant — "01" is already present in the string.',
      'The self-loop in q1 on "0" handles consecutive zeros (e.g., "001") correctly by resetting the "last 0" position.',
    ],
    acceptedStrings: [
      { str: '01',   trace: 'q0 →⁰ q1 →¹ q2 ✓' },
      { str: '001',  trace: 'q0 →⁰ q1 →⁰ q1 →¹ q2 ✓' },
      { str: '101',  trace: 'q0 →¹ q0 →⁰ q1 →¹ q2 ✓' },
      { str: '0011', trace: 'q0 →⁰ q1 →⁰ q1 →¹ q2 →¹ q2 ✓' },
      { str: '1101', trace: 'q0 →¹ q0 →¹ q0 →⁰ q1 →¹ q2 ✓' },
    ],
    rejectedStrings: [
      { str: '0',   trace: 'q0 →⁰ q1 (not final) ✗' },
      { str: '1',   trace: 'q0 →¹ q0 (not final) ✗' },
      { str: '10',  trace: 'q0 →¹ q0 →⁰ q1 (not final) ✗' },
      { str: '00',  trace: 'q0 →⁰ q1 →⁰ q1 (not final) ✗' },
      { str: '11',  trace: 'q0 →¹ q0 →¹ q0 ✗' },
    ],
    formalDef: {
      Q: '{q0, q1, q2}',
      Sigma: '{0, 1}',
      q0: 'q0',
      F: '{q2}',
      delta: [
        ['q0', '0', 'q1'],
        ['q0', '1', 'q0'],
        ['q1', '0', 'q1'],
        ['q1', '1', 'q2'],
        ['q2', '0', 'q2'],
        ['q2', '1', 'q2'],
      ],
    },
    keyTakeaway: 'This is a classic pattern-matching DFA. The 3 states represent the stages of progress toward the target pattern "01": q0 = no progress, q1 = partial match ("0" seen, waiting for "1"), q2 = full match found (accept all). The self-loop at q1 on "0" is crucial — it handles repeated zeros by treating each new "0" as the potential start of "01".',
  },

  // ─── Problem 5: DFA contains at least one '1' ────────────────────────────────
  {
    id: 'dfa_at_least_one_1',
    title: 'DFA: Contains at least one "1"',
    question: 'Construct a DFA over Σ = {0, 1} that accepts all strings containing at least one "1".',
    type: 'DFA',
    alphabet: ['0', '1'],
    states: ['q0', 'q1'],
    startState: 'q0',
    finalStates: ['q1'],
    trapStates: [],
    transitions: [
      { from: 'q0', to: 'q0', symbol: '0' },
      { from: 'q0', to: 'q1', symbol: '1' },
      { from: 'q1', to: 'q1', symbol: '0' },
      { from: 'q1', to: 'q1', symbol: '1' },
    ],
    layout: {
      viewBox: '0 0 560 210',
      positions: {
        q0: { x: 148, y: 125, selfLoopDir: 'top' },
        q1: { x: 408, y: 125, selfLoopDir: 'top' },
      },
    },
    explanation: [
      'q0 is the start state: "no 1 has been seen yet in the input".',
      'q1 is the final/accepting state: "at least one 1 has been seen".',
      'In q0, reading "0" stays in q0 — still no 1 seen.',
      'In q0, reading "1" moves to q1 — first 1 found! Condition satisfied.',
      'In q1, both "0" and "1" keep us in q1 — the condition is permanently satisfied.',
      'The string is accepted iff we end in q1 (i.e., at least one "1" was read).',
      'This is among the simplest possible non-trivial DFAs — only 2 states needed.',
    ],
    acceptedStrings: [
      { str: '1',   trace: 'q0 →¹ q1 ✓' },
      { str: '01',  trace: 'q0 →⁰ q0 →¹ q1 ✓' },
      { str: '10',  trace: 'q0 →¹ q1 →⁰ q1 ✓' },
      { str: '001', trace: 'q0 →⁰ q0 →⁰ q0 →¹ q1 ✓' },
      { str: '11',  trace: 'q0 →¹ q1 →¹ q1 ✓' },
    ],
    rejectedStrings: [
      { str: '0',   trace: 'q0 →⁰ q0 (not final) ✗' },
      { str: '00',  trace: 'q0 →⁰ q0 →⁰ q0 ✗' },
      { str: '000', trace: 'q0 →⁰ q0 →⁰ q0 →⁰ q0 ✗' },
      { str: 'ε',   trace: 'q0 (not a final state) ✗' },
    ],
    formalDef: {
      Q: '{q0, q1}',
      Sigma: '{0, 1}',
      q0: 'q0',
      F: '{q1}',
      delta: [
        ['q0', '0', 'q0'],
        ['q0', '1', 'q1'],
        ['q1', '0', 'q1'],
        ['q1', '1', 'q1'],
      ],
    },
    keyTakeaway: 'This minimal 2-state DFA is the complement of the DFA for "strings of only 0s". Once q1 is reached (after seeing the first "1"), the automaton permanently accepts — the condition "at least one 1" can never become false. The language of this DFA is {0,1}* minus {0}* (all binary strings except those containing only zeros).',
  },
]

// Keyword-based matcher for search input
export function findProblem(query) {
  const q = query.toLowerCase().trim()
  if (!q) return null
  // Exact id match
  const byId = AUTOMATA_PROBLEMS.find(p => p.id === q.replace(/\s+/g, '_'))
  if (byId) return byId
  // Score-based keyword match
  const scored = AUTOMATA_PROBLEMS.map(p => {
    let score = 0
    const text = (p.question + ' ' + p.title + ' ' + p.id).toLowerCase()
    if (text.includes(q)) score += 10
    const keywords = q.split(/\s+/)
    keywords.forEach(kw => { if (text.includes(kw)) score += 1 })
    return { p, score }
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score)
  return scored[0]?.p || null
}
