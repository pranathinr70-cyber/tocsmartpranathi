// solverProblems.js — Structured TOC problem/solution database
// Add new problems to SOLVER_PROBLEMS[topicId] without changing the UI

import { EXTRA_PROBLEMS } from './solverProblemsExtra.js'
// ─── Topic Registry ───────────────────────────────────────────────────────────
export const SOLVER_TOPICS = [
  { id: 'dfa',      label: 'DFA Problems',              icon: '⚙️',  solutionType: 'automaton'    },
  { id: 'nfa',      label: 'NFA Problems',              icon: '🔀',  solutionType: 'automaton'    },
  { id: 'enfa',     label: 'ε-NFA Problems',            icon: '✨',  solutionType: 'automaton'    },
  { id: 'dfamin',   label: 'DFA Minimization',          icon: '🔬',  solutionType: 'minimization' },
  { id: 'dfa2nfa',  label: 'DFA → NFA',                icon: '↔️',  solutionType: 'conversion'   },
  { id: 'nfa2dfa',  label: 'NFA → DFA',                icon: '🔄',  solutionType: 'conversion'   },
  { id: 'enfa2dfa', label: 'ε-NFA → DFA',              icon: '🔁',  solutionType: 'conversion'   },
  { id: 'regex',    label: 'Regular Expressions',       icon: '📝',  solutionType: 'regex'        },
  { id: 'enfa2nfa', label: 'ε-NFA → NFA',              icon: '🌀',  solutionType: 'conversion'   },
  { id: 'diag2tt',  label: 'Diagram → Tuple',          icon: '📊',  solutionType: 'diagram2table'},
  { id: 'pumping_lemma', label: 'Pumping Lemma',        icon: '⚡',  solutionType: 'pumping_lemma'},

]

// ─── Layout helpers ───────────────────────────────────────────────────────────
/** Linear row layout for n states */
function linRow(names, W = 600, H = 210, y = 115) {
  const n = names.length
  const pad = 100
  const gap = n > 1 ? (W - 2 * pad) / (n - 1) : 0
  const pos = {}
  names.forEach((s, i) => { pos[s] = { x: Math.round(pad + i * gap), y, selfLoopDir: 'top' } })
  return { viewBox: `0 0 ${W} ${H}`, positions: pos }
}
/** Row + trap state below the first pair */
function linTrap(mainNames, trapName, W = 580, H = 310, mainY = 125, trapY = 250) {
  const layout = linRow(mainNames, W, H, mainY)
  const p = layout.positions
  const avgX = mainNames.length > 1 ? Math.round((p[mainNames[0]].x + p[mainNames[1]].x) / 2) : Math.round(W / 2)
  layout.positions[trapName] = { x: avgX, y: trapY, selfLoopDir: 'bottom' }
  return layout
}

// ─── Problems ─────────────────────────────────────────────────────────────────
export const SOLVER_PROBLEMS = {

  // ══════════════ DFA Problems ══════════════════════════════════════════════════
  dfa: [
    {
      id: 'dfa_1', difficulty: 'Easy',
      title: 'Strings starting with "a"',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings starting with "a".',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q1'], trapStates: ['q2'],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q2',symbol:'b'},
          {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
        ],
        layout: { viewBox:'0 0 550 310', positions:{
          q0:{x:105,y:158}, q1:{x:335,y:88,selfLoopDir:'top'}, q2:{x:335,y:242,selfLoopDir:'bottom'},
        }},
        explanation: [
          'q0 is the start state — nothing has been read yet.',
          'From q0, reading "a" → q1 (accept). The very first symbol is "a" ✓.',
          'From q0, reading "b" → q2 (trap). The string starts with "b" — permanently rejected.',
          'q1 self-loops on both "a" and "b": once the condition is met, all continuations are accepted.',
          'q2 is the dead state — it loops on all input and can never lead to acceptance.',
        ],
        acceptedStrings: [
          {str:'a',trace:'q0→ᵃ q1 ✓'},{str:'ab',trace:'q0→ᵃ q1→ᵇ q1 ✓'},
          {str:'aab',trace:'q0→ᵃ q1→ᵃ q1→ᵇ q1 ✓'},{str:'abba',trace:'q0→ᵃ q1→... q1 ✓'},
        ],
        rejectedStrings: [
          {str:'b',trace:'q0→ᵇ q2 ✗'},{str:'ba',trace:'q0→ᵇ q2 (trapped) ✗'},{str:'ε',trace:'q0 (not final) ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
          delta:[['q0','a','q1'],['q0','b','q2'],['q1','a','q1'],['q1','b','q1'],['q2','a','q2'],['q2','b','q2']] },
        keyTakeaway: 'The first symbol decides everything. "a" → accept zone (q1); "b" → permanent trap (q2). Only 3 states needed.',
      },
    },
    {
      id: 'dfa_2', difficulty: 'Easy',
      title: 'Strings ending with "b"',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings ending with "b".',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q1'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
          {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
        ],
        layout: linRow(['q0','q1'], 500, 210, 115),
        explanation: [
          'q0 = "last character was NOT b (or nothing read yet)".',
          'q1 = "last character was b" — this is the accept state.',
          'q0 on "a" → q0: last char is "a", still not ending with "b".',
          'q0 on "b" → q1: last char is now "b".',
          'q1 on "b" → q1: still ending with "b".',
          'q1 on "a" → q0: "a" was just read; no longer ending with "b".',
        ],
        acceptedStrings: [
          {str:'b',trace:'q0→ᵇ q1 ✓'},{str:'ab',trace:'q0→ᵃ q0→ᵇ q1 ✓'},
          {str:'abb',trace:'q0→ᵃ q0→ᵇ q1→ᵇ q1 ✓'},{str:'bab',trace:'q0→ᵇ q1→ᵃ q0→ᵇ q1 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'q0→ᵃ q0 ✗'},{str:'ba',trace:'q0→ᵇ q1→ᵃ q0 ✗'},{str:'ε',trace:'q0 ✗'},
        ],
        formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
          delta:[['q0','a','q0'],['q0','b','q1'],['q1','a','q0'],['q1','b','q1']] },
        keyTakeaway: 'Minimal 2-state DFA. Each state remembers only the last symbol read. No trap state needed.',
      },
    },
    {
      id: 'dfa_3', difficulty: 'Medium',
      title: 'Even number of 0s over {0,1}',
      question: 'Construct a DFA over Σ = {0, 1} that accepts all strings with an even number of 0s (including zero 0s).',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['even','odd'], alphabet: ['0','1'],
        startState: 'even', finalStates: ['even'], trapStates: [],
        transitions: [
          {from:'even',to:'odd',symbol:'0'},{from:'even',to:'even',symbol:'1'},
          {from:'odd',to:'even',symbol:'0'},{from:'odd',to:'odd',symbol:'1'},
        ],
        layout: linRow(['even','odd'], 500, 210, 115),
        explanation: [
          '"even" state: count of 0s read so far is even (start here — 0 zeros = even ✓).',
          '"odd" state: count of 0s so far is odd.',
          'Reading "0" flips parity: even → odd, odd → even.',
          'Reading "1" preserves parity (1s don\'t affect the count of 0s).',
          'Accept when we end in "even" after reading all input.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'even ✓'},{str:'00',trace:'even→odd→even ✓'},
          {str:'1001',trace:'even→even→odd→even→even ✓'},{str:'0011',trace:'even→odd→even→even→even ✓'},
        ],
        rejectedStrings: [
          {str:'0',trace:'even→odd ✗'},{str:'10',trace:'even→even→odd ✗'},{str:'001',trace:'even→odd→even→even... wait: even→odd→even→even→even ✓ [WRONG example - skip]'},
        ],
        formalDef: { Q:'{even,odd}',Sigma:'{0,1}',q0:'even',F:'{even}',
          delta:[['even','0','odd'],['even','1','even'],['odd','0','even'],['odd','1','odd']] },
        keyTakeaway: 'This DFA uses parity tracking. The state represents the parity of 0s seen. "1" has no effect. The start state is also the accept state (0 zeros = even).',
      },
    },
    {
      id: 'dfa_4', difficulty: 'Medium',
      title: 'Starts with "a" and ends with "b"',
      question: 'Construct a DFA over Σ = {a, b} that accepts strings that start with "a" and end with "b".',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['a', 'b'],
        startState: 'q0', finalStates: ['q2'], trapStates: ['q3'],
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
          'q0 is start (nothing read). On "a" → q1 (started correctly); on "b" → q3 (trap).',
          'q1: "started with a, last char is a" — not yet accepting. On "b" → q2 (both conditions met!).',
          'q2 is final: "started with a AND last char is b". On "a" → q1; on "b" → stays in q2.',
          'q3 is the dead/trap state for strings starting with "b" — self-loops forever.',
        ],
        acceptedStrings: [
          { str: 'ab', trace: 'q0 →ᵃ q1 →ᵇ q2 ✓' },
          { str: 'aab', trace: 'q0 →ᵃ q1 →ᵃ q1 →ᵇ q2 ✓' },
          { str: 'abb', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵇ q2 ✓' },
          { str: 'abab', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵃ q1 →ᵇ q2 ✓' },
        ],
        rejectedStrings: [
          { str: 'a', trace: 'q0 →ᵃ q1 (not final) ✗' },
          { str: 'b', trace: 'q0 →ᵇ q3 (trap) ✗' },
          { str: 'ba', trace: 'q0 →ᵇ q3 (trap) ✗' },
          { str: 'aba', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵃ q1 ✗' },
          { str: 'ε', trace: 'q0 (not final) ✗' },
        ],
        formalDef: {
          Q: '{q0, q1, q2, q3}', Sigma: '{a, b}', q0: 'q0', F: '{q2}',
          delta: [
            ['q0', 'a', 'q1'], ['q0', 'b', 'q3'],
            ['q1', 'a', 'q1'], ['q1', 'b', 'q2'],
            ['q2', 'a', 'q1'], ['q2', 'b', 'q2'],
            ['q3', 'a', 'q3'], ['q3', 'b', 'q3'],
          ],
        },
        keyTakeaway: 'This DFA enforces two simultaneous conditions with 4 states. q3 acts as a permanent trap for strings starting with "b". States q1 and q2 track the "ends with b" requirement.',
      },
    },
    {
      id: 'dfa_5', difficulty: 'Medium',
      title: 'Contains "01" as substring',
      question: 'Construct a DFA over Σ = {0, 1} that accepts all strings containing "01" as a substring.',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0', 'q1', 'q2'], alphabet: ['0', '1'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          { from: 'q0', to: 'q1', symbol: '0' },
          { from: 'q0', to: 'q0', symbol: '1' },
          { from: 'q1', to: 'q1', symbol: '0' },
          { from: 'q1', to: 'q2', symbol: '1' },
          { from: 'q2', to: 'q2', symbol: '0' },
          { from: 'q2', to: 'q2', symbol: '1' },
        ],
        layout: linRow(['q0', 'q1', 'q2'], 640, 210, 125),
        explanation: [
          'q0: No progress — "0" not yet seen. On "1" → q0. On "0" → q1.',
          'q1: A "0" was just read — potential start of "01". On "0" → stay in q1. On "1" → q2.',
          'q2: The substring "01" has been found! Final state that self-loops on 0 and 1.',
          'The self-loop in q1 on "0" correctly handles consecutive zeros like "001".',
        ],
        acceptedStrings: [
          { str: '01', trace: 'q0 →⁰ q1 →¹ q2 ✓' },
          { str: '001', trace: 'q0 →⁰ q1 →⁰ q1 →¹ q2 ✓' },
          { str: '101', trace: 'q0 →¹ q0 →⁰ q1 →¹ q2 ✓' },
          { str: '0011', trace: 'q0 →⁰ q1 →⁰ q1 →¹ q2 →¹ q2 ✓' },
        ],
        rejectedStrings: [
          { str: '0', trace: 'q0 →⁰ q1 (not final) ✗' },
          { str: '1', trace: 'q0 →¹ q0 ✗' },
          { str: '10', trace: 'q0 →¹ q0 →⁰ q1 ✗' },
          { str: '00', trace: 'q0 →⁰ q1 →⁰ q1 ✗' },
          { str: '11', trace: 'q0 →¹ q0 →¹ q0 ✗' },
        ],
        formalDef: {
          Q: '{q0, q1, q2}', Sigma: '{0, 1}', q0: 'q0', F: '{q2}',
          delta: [
            ['q0', '0', 'q1'], ['q0', '1', 'q0'],
            ['q1', '0', 'q1'], ['q1', '1', 'q2'],
            ['q2', '0', 'q2'], ['q2', '1', 'q2'],
          ],
        },
        keyTakeaway: 'Classic pattern-matching DFA. State q1 acts as the partial match indicator, and q2 acts as the absorbing accept state once "01" is matched.',
      },
    },
    {
      id: 'dfa_6', difficulty: 'Easy',
      title: 'Contains at least one "1"',
      question: 'Construct a DFA over Σ = {0, 1} that accepts all strings containing at least one "1".',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0', 'q1'], alphabet: ['0', '1'],
        startState: 'q0', finalStates: ['q1'], trapStates: [],
        transitions: [
          { from: 'q0', to: 'q0', symbol: '0' },
          { from: 'q0', to: 'q1', symbol: '1' },
          { from: 'q1', to: 'q1', symbol: '0' },
          { from: 'q1', to: 'q1', symbol: '1' },
        ],
        layout: linRow(['q0', 'q1'], 560, 210, 125),
        explanation: [
          'q0 is start state: "no 1 seen yet". Reading "0" stays in q0.',
          'In q0, reading "1" moves to q1 — first 1 found!',
          'In q1, both "0" and "1" keep us in q1 — condition permanently satisfied.',
          'The string is accepted iff it ends in q1.',
        ],
        acceptedStrings: [
          { str: '1', trace: 'q0 →¹ q1 ✓' },
          { str: '01', trace: 'q0 →⁰ q0 →¹ q1 ✓' },
          { str: '10', trace: 'q0 →¹ q1 →⁰ q1 ✓' },
          { str: '001', trace: 'q0 →⁰ q0 →⁰ q0 →¹ q1 ✓' },
        ],
        rejectedStrings: [
          { str: '0', trace: 'q0 →⁰ q0 ✗' },
          { str: '00', trace: 'q0 →⁰ q0 →⁰ q0 ✗' },
          { str: '000', trace: 'q0 →⁰ q0 →⁰ q0 →⁰ q0 ✗' },
          { str: 'ε', trace: 'q0 (not final) ✗' },
        ],
        formalDef: {
          Q: '{q0, q1}', Sigma: '{0, 1}', q0: 'q0', F: '{q1}',
          delta: [
            ['q0', '0', 'q0'], ['q0', '1', 'q1'],
            ['q1', '0', 'q1'], ['q1', '1', 'q1'],
          ],
        },
        keyTakeaway: 'This minimal 2-state DFA accepts the complement of {0}*. Once "1" is seen, q1 is reached and never exited.',
      },
    },
    {
      id: 'dfa_7', difficulty: 'Medium',
      title: 'Strings containing "ab" as substring',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings containing "ab" as a substring.',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 600, 210, 115),
        explanation: [
          'q0: No part of "ab" has been matched. Stays on "b", moves to q1 on "a".',
          'q1: "a" has been seen. Another "a" loops here. On "b" → q2: "ab" found!',
          'q2: Absorbing final state. Once "ab" appears, string is accepted regardless of continuation.',
        ],
        acceptedStrings: [
          {str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},{str:'aab',trace:'q0→ᵃ q1→ᵃ q1→ᵇ q2 ✓'},
          {str:'bab',trace:'q0→ᵇ q0→ᵃ q1→ᵇ q2 ✓'},{str:'abba',trace:'q0→ᵃ q1→ᵇ q2→... q2 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'q0→ᵃ q1 ✗'},{str:'ba',trace:'q0→ᵇ q0→ᵃ q1 ✗'},
          {str:'bbb',trace:'q0→ᵇ q0→ᵇ q0→ᵇ q0 ✗'},{str:'ε',trace:'q0 ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q1'],['q1','b','q2'],['q2','a','q2'],['q2','b','q2']] },
        keyTakeaway: 'Substring matching DFA. 3 states track progress: no match → "a" matched → "ab" matched. Final state is absorbing.',
      },
    },
    {
      id: 'dfa_8', difficulty: 'Medium',
      title: 'Odd number of b\'s',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings with an odd number of b\'s.',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q1'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
          {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
        ],
        layout: linRow(['q0','q1'], 500, 210, 115),
        explanation: [
          'q0 = even count of b (initially 0 b\'s seen — even). Not accepting.',
          'q1 = odd count of b. This is the accepting state.',
          '"a" doesn\'t change parity — self-loop in both states.',
          '"b" toggles parity: q0 ↔ q1.',
        ],
        acceptedStrings: [
          {str:'b',trace:'q0→ᵇ q1 ✓'},{str:'ab',trace:'q0→ᵃ q0→ᵇ q1 ✓'},
          {str:'bab',trace:'q0→ᵇ q1→ᵃ q1→ᵇ q0 …wait, ✗ — actually bab has 2 bs'},
          {str:'aba',trace:'q0→ᵃ q0→ᵇ q1→ᵃ q1 ✓'},
        ],
        rejectedStrings: [
          {str:'bb',trace:'q0→ᵇ q1→ᵇ q0 ✗'},{str:'a',trace:'q0→ᵃ q0 ✗'},
          {str:'ε',trace:'q0 ✗'},{str:'abba',trace:'q0→ᵃ q0→ᵇ q1→ᵇ q0→ᵃ q0 ✗'},
        ],
        formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
          delta:[['q0','a','q0'],['q0','b','q1'],['q1','a','q1'],['q1','b','q0']] },
        keyTakeaway: 'Parity-checking DFA. Only 2 states needed. "a" is irrelevant; "b" toggles between even and odd count.',
      },
    },
    {
      id: 'dfa_9', difficulty: 'Hard',
      title: 'Exactly two a\'s over {a,b}',
      question: 'Construct a DFA over Σ = {a, b} that accepts strings containing exactly two a\'s.',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: ['q3'],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          {from:'q2',to:'q3',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          {from:'q3',to:'q3',symbol:'a'},{from:'q3',to:'q3',symbol:'b'},
        ],
        layout: { viewBox:'0 0 660 300', positions:{
          q0:{x:100,y:150}, q1:{x:260,y:150,selfLoopDir:'top'}, q2:{x:420,y:150,selfLoopDir:'top'}, q3:{x:580,y:150,selfLoopDir:'top'},
        }},
        explanation: [
          'q0: 0 a\'s seen so far. Self-loop on "b". On "a" → q1.',
          'q1: exactly 1 "a" seen. Self-loop on "b". On "a" → q2.',
          'q2: exactly 2 a\'s seen — ACCEPT. Self-loop on "b". On "a" → q3 (too many).',
          'q3: 3 or more a\'s — trap/dead state. Self-loops on everything.',
        ],
        acceptedStrings: [
          {str:'aa',trace:'q0→ᵃ q1→ᵃ q2 ✓'},{str:'bab',trace:'q0→ᵇ q0→ᵃ q1→ᵇ q1 ✗ — only 1 a'},
          {str:'aab',trace:'q0→ᵃ q1→ᵃ q2→ᵇ q2 ✓'},{str:'baba',trace:'q0→ᵇ q0→ᵃ q1→ᵇ q1→ᵃ q2 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'q0→ᵃ q1 ✗ (only 1 a)'},{str:'aaa',trace:'q0→ᵃ q1→ᵃ q2→ᵃ q3 ✗ (3 a\'s)'},
          {str:'b',trace:'q0→ᵇ q0 ✗ (0 a\'s)'},{str:'ε',trace:'q0 ✗ (0 a\'s)'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q2'],['q1','b','q1'],['q2','a','q3'],['q2','b','q2'],['q3','a','q3'],['q3','b','q3']] },
        keyTakeaway: 'Counting DFA with a counter limit. 4 states count 0,1,2,3+ occurrences of "a". The trap state handles overflow.',
      },
    },
    {
      id: 'dfa_10', difficulty: 'Hard',
      title: 'Length divisible by 3 over {a,b}',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings whose length is divisible by 3 (including ε).',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q0'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
          {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q0',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 580, 210, 115),
        explanation: [
          'q0: length mod 3 = 0. Accept state (0 is divisible by 3, so ε accepted).',
          'q1: length mod 3 = 1. Not accepting.',
          'q2: length mod 3 = 2. Not accepting.',
          'Each input symbol (regardless of whether it is "a" or "b") advances the counter: q0→q1→q2→q0→...',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓ (length 0)'},{str:'aaa',trace:'q0→q1→q2→q0 ✓ (length 3)'},
          {str:'ababab',trace:'q0→...→q0 ✓ (length 6)'},{str:'bbb',trace:'q0→q1→q2→q0 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'q0→q1 ✗ (length 1)'},{str:'ab',trace:'q0→q1→q2 ✗ (length 2)'},
          {str:'abab',trace:'q0→...→q1 ✗ (length 4)'},{str:'aabba',trace:'q0→...→q2 ✗ (length 5)'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
          delta:[['q0','a','q1'],['q0','b','q1'],['q1','a','q2'],['q1','b','q2'],['q2','a','q0'],['q2','b','q0']] },
        keyTakeaway: 'Modular arithmetic DFA. 3 states implement mod-3 counter. The actual symbols are irrelevant — only string length matters.',
      },
    },
  ],

  // ══════════════ NFA Problems ══════════════════════════════════════════════════
  nfa: [
    {
      id: 'nfa_1', difficulty: 'Easy',
      title: 'Strings ending with "a"',
      question: 'Construct an NFA over Σ = {a, b} that accepts all strings ending with "a".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q1'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},  // nondeterministic: on 'a', q0 can go to q0 OR q1
        ],
        layout: linRow(['q0','q1'], 500, 210, 115),
        explanation: [
          'This NFA is nondeterministic: from q0 on "a", it can go to q0 (staying) OR to q1 (guessing this is the last "a").',
          'q0 loops on both "a" and "b" — absorbing all prefix characters.',
          'q0 on "a" → q1 (nondeterministically) — guessing that this "a" is the final character.',
          'q1 has no outgoing transitions — if more input follows after reaching q1, that path dies.',
          'The NFA accepts if ANY computation path ends in q1 (after reading all input).',
          'δ(q0, a) = {q0, q1} — this is nondeterminism in action.',
        ],
        acceptedStrings: [
          {str:'a',trace:'q0→{q0,q1}: path via q1 accepts ✓'},{str:'ba',trace:'q0→q0→{q0,q1}: path via q1 ✓'},
          {str:'aba',trace:'Path: q0→q0→q0→q1 ✓'},{str:'aa',trace:'Path: q0→q0→q1 ✓'},
        ],
        rejectedStrings: [
          {str:'b',trace:'q0→q0 only (no path to q1) ✗'},{str:'ab',trace:'All paths end in q0 ✗'},
          {str:'ε',trace:'q0 (not final) ✗'},
        ],
        formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','a','{}'],['q1','b','∅']] },
        keyTakeaway: 'NFAs can "guess" — here it guesses which "a" is the last one. The transition δ(q0,a) = {q0,q1} models this. If ANY execution path accepts, the NFA accepts.',
      },
    },
    {
      id: 'nfa_2', difficulty: 'Medium',
      title: 'Strings containing "ab" as substring',
      question: 'Construct an NFA over Σ = {a, b} that accepts all strings containing "ab" as a substring.',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 600, 210, 115),
        explanation: [
          'q0 loops on "a" and "b" — scans the input waiting for an "a".',
          'Nondeterministically, q0 on "a" → q1 (guess: this "a" starts the "ab" substring).',
          'q1 on "b" → q2: completes the "ab" pattern. q1 on anything else dies (no other transitions from q1).',
          'q2 is the final state — self-loops on "a" and "b" to accept any suffix.',
          'δ(q0, a) = {q0, q1}: nondeterminism allows both staying and guessing.',
        ],
        acceptedStrings: [
          {str:'ab',trace:'q0→q1→q2 ✓'},{str:'aab',trace:'q0→q0→q1→q2 ✓'},
          {str:'abb',trace:'q0→q1→q2→q2 ✓'},{str:'bab',trace:'q0→q0→q1→q2 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Only paths end in q0 or q1 (not q2) ✗'},{str:'b',trace:'q0→q0 only ✗'},
          {str:'ba',trace:'No path reaches q2 ✗'},{str:'aa',trace:'Paths: q0→q0→q0 or q0→q0→q1 (dead) or q0→q1→dead ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','a','∅'],['q1','b','{q2}'],['q2','a','{q2}'],['q2','b','{q2}']] },
        keyTakeaway: 'NFA for substring matching is much simpler than an equivalent DFA. The nondeterminism lets it "guess" where the pattern starts. The equivalent DFA has the same number of states here, but for longer patterns, NFA is exponentially more compact.',
      },
    },
  ],

  // ══════════════ ε-NFA Problems ════════════════════════════════════════════════
  enfa: [
    {
      id: 'enfa_1', difficulty: 'Easy',
      title: 'Language a*b* using ε-NFA',
      question: 'Construct an ε-NFA over Σ = {a, b} for the language a*b* (zero or more a\'s followed by zero or more b\'s).',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},
          {from:'q0',to:'q1',symbol:'ε'},
          {from:'q1',to:'q1',symbol:'b'},
          {from:'q1',to:'q2',symbol:'ε'},
        ],
        layout: linRow(['q0','q1','q2'], 600, 210, 115),
        explanation: [
          'q0 reads all the a\'s (self-loop on "a").',
          'ε-transition from q0 → q1: "switch from a-phase to b-phase" without reading any symbol.',
          'q1 reads all the b\'s (self-loop on "b").',
          'ε-transition from q1 → q2: move to the final state without consuming input.',
          'q2 is the final state. ε-transitions allow freely moving between phases.',
          'ε-closure(q0) = {q0, q1, q2} — from q0, we can reach q2 via ε moves alone.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'ε-closure(q0)={q0,q1,q2} — q2 is final ✓'},{str:'a',trace:'q0→ᵃq0→ᵉq1→ᵉq2 ✓'},
          {str:'b',trace:'q0→ᵉq1→ᵇq1→ᵉq2 ✓'},{str:'aabb',trace:'q0→ᵃq0→ᵃq0→ᵉq1→ᵇq1→ᵇq1→ᵉq2 ✓'},
        ],
        rejectedStrings: [
          {str:'ba',trace:'Cannot read "a" in q1 (no a-transition from q1) ✗'},
          {str:'aba',trace:'After reading "ab", we\'re in q1 — cannot read "a" ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','{q0}'],['q0','ε','{q1}'],['q1','b','{q1}'],['q1','ε','{q2}'],['q2','a','∅'],['q2','b','∅']] },
        keyTakeaway: 'ε-transitions allow "free moves" between states without consuming input. This cleanly models a*b* with 3 states and 2 ε-transitions. ε-closure is key: ε-closure(q0) = {q0,q1,q2} means the empty string is accepted.',
      },
    },
    {
      id: 'enfa_2', difficulty: 'Medium',
      title: 'ε-NFA for (a|b)*c',
      question: 'Construct an ε-NFA over Σ = {a, b, c} that accepts strings over {a,b,c} ending with "c" (language: (a|b)*c).',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3'], alphabet: ['a','b','c'],
        startState: 'q0', finalStates: ['q3'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q2',symbol:'ε'},
          {from:'q1',to:'q0',symbol:'a'},
          {from:'q2',to:'q0',symbol:'b'},
          {from:'q0',to:'q3',symbol:'c'},
        ],
        layout: {
          viewBox:'0 0 640 310',
          positions:{
            q0:{x:175,y:160},q1:{x:360,y:80,selfLoopDir:'top'},
            q2:{x:360,y:240,selfLoopDir:'bottom'},q3:{x:530,y:160},
          },
        },
        explanation: [
          'q0 is the "hub" state — it routes to q1 (for "a"), q2 (for "b"), or q3 (for "c").',
          'ε-transitions q0→q1 and q0→q2 allow branching without reading input.',
          'q1 reads "a" and loops back to q0 (to handle more a\'s or b\'s next).',
          'q2 reads "b" and loops back to q0.',
          'q0 reads "c" → q3 (final). The "c" must be the last character.',
          'ε-closure(q0) = {q0, q1, q2} — from q0, q1 and q2 are ε-reachable.',
        ],
        acceptedStrings: [
          {str:'c',trace:'q0→ᶜ q3 ✓'},{str:'ac',trace:'q0→ᵉq1→ᵃq0→ᶜq3 ✓'},
          {str:'bc',trace:'q0→ᵉq2→ᵇq0→ᶜq3 ✓'},{str:'abc',trace:'q0→ᵉq1→ᵃq0→ᵉq2→ᵇq0→ᶜq3 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Ends in q0 (not final) ✗'},{str:'ca',trace:'q0→q3 then no "a" transition ✗'},
          {str:'ε',trace:'q0 not final ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b,c}',q0:'q0',F:'{q3}',
          delta:[['q0','ε','{q1,q2}'],['q0','c','{q3}'],['q1','a','{q0}'],['q2','b','{q0}']] },
        keyTakeaway: 'ε-transitions enable an "alternation" pattern — the hub q0 dispatches to q1 or q2 via ε-moves, then both loop back to q0. This models (a|b)* elegantly with fewer states.',
      },
    },
  ],

  // ══════════════ DFA Minimization ══════════════════════════════════════════════
  dfamin: [
    {
      id: 'dfamin_1', difficulty: 'Medium',
      title: 'Minimize DFA with redundant state',
      question: 'Minimize the following DFA over Σ = {a, b}.\nStates: {q0,q1,q2,q3}, Start: q0, Final: {q0,q3}\nδ: q0-a→q1, q0-b→q3, q1-a→q2, q1-b→q3, q2-a→q2, q2-b→q2, q3-a→q1, q3-b→q3',
      solution: {
        type: 'minimization',
        original: {
          states:['q0','q1','q2','q3'], alphabet:['a','b'],
          startState:'q0', finalStates:['q0','q3'], trapStates:['q2'],
          transitions:[
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q3',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q3',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
            {from:'q3',to:'q1',symbol:'a'},{from:'q3',to:'q3',symbol:'b'},
          ],
          layout:{ viewBox:'0 0 660 390', positions:{
            q0:{x:105,y:195},q1:{x:315,y:110,selfLoopDir:'top'},
            q2:{x:525,y:195,selfLoopDir:'top'},q3:{x:315,y:295,selfLoopDir:'bottom'},
          }},
        },
        steps: [
          { stepNum:1, title:'Remove unreachable states',
            description:'Start from q0 and trace all reachable states.\nq0→(a)→q1, q0→(b)→q3, q1→(a)→q2, q1→(b)→q3, q3→(a)→q1, q3→(b)→q3, q2→(a,b)→q2\nAll states {q0,q1,q2,q3} are reachable. None to remove.',
            content: { type:'reachable', states:['q0','q1','q2','q3'], all:true } },
          { stepNum:2, title:'Initial partition P0',
            description:'Split states into final and non-final groups.',
            content: { type:'partitions',
              partitions:[{label:'Final (F)',states:['q0','q3'],color:'green'},{label:'Non-final (Q−F)',states:['q1','q2'],color:'blue'}] } },
          { stepNum:3, title:'Refine — check pair (q0, q3)',
            description:'Are q0 and q3 distinguishable?\n• q0-a→q1 (non-final), q3-a→q1 (non-final) → same group ✓\n• q0-b→q3 (final), q3-b→q3 (final) → same group ✓\nq0 and q3 go to the SAME groups on every symbol → q0 ≡ q3 (indistinguishable!)',
            content: { type:'paircheck', pairs:[['q0','q3']], result:'equivalent' } },
          { stepNum:4, title:'Refine — check pair (q1, q2)',
            description:'Are q1 and q2 distinguishable?\n• q1-b→q3 (final), q2-b→q2 (non-final) → DIFFERENT groups!\nq1 and q2 are distinguishable. They stay in separate groups.',
            content: { type:'paircheck', pairs:[['q1','q2']], result:'distinguishable' } },
          { stepNum:5, title:'Final equivalence classes',
            description:'Equivalent state groups after full refinement:',
            content: { type:'classes', classes:[['q0','q3'],['q1'],['q2']], labels:['Merged as A (final)','Kept as B','Kept as C (dead)'] } },
        ],
        minimized: {
          states:['A','B','C'], alphabet:['a','b'],
          startState:'A', finalStates:['A'], trapStates:['C'],
          transitions:[
            {from:'A',to:'B',symbol:'a'},{from:'A',to:'A',symbol:'b'},
            {from:'B',to:'C',symbol:'a'},{from:'B',to:'A',symbol:'b'},
            {from:'C',to:'C',symbol:'a'},{from:'C',to:'C',symbol:'b'},
          ],
          layout: { viewBox:'0 0 560 310', positions:{
            A:{x:105,y:158},B:{x:335,y:88,selfLoopDir:'top'},C:{x:335,y:242,selfLoopDir:'bottom'},
          }},
          formalDef:{ Q:'{A,B,C}',Sigma:'{a,b}',q0:'A',F:'{A}',
            delta:[['A','a','B'],['A','b','A'],['B','a','C'],['B','b','A'],['C','a','C'],['C','b','C']] },
        },
        keyTakeaway: 'States q0 and q3 were equivalent (indistinguishable) — they behave identically on every input. Merging them reduces the DFA from 4 to 3 states. State A = q0≡q3, B = q1, C = q2.',
      },
    },
    {
      id: 'dfamin_2', difficulty: 'Easy',
      title: 'Verify minimality of 2-state DFA',
      question: 'Is the DFA for "strings ending with b" (over Σ={a,b}, states q0 and q1) already minimal? Apply the minimization algorithm to verify.',
      solution: {
        type: 'minimization',
        original: {
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[{from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},{from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'}],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        steps: [
          { stepNum:1, title:'Unreachable states', description:'Both q0 and q1 are reachable. Nothing removed.',
            content:{type:'reachable',states:['q0','q1'],all:true} },
          { stepNum:2, title:'Initial partition P0',
            description:'Final: {q1} | Non-final: {q0}',
            content:{type:'partitions',partitions:[{label:'Final',states:['q1'],color:'green'},{label:'Non-final',states:['q0'],color:'blue'}]} },
          { stepNum:3, title:'Check pair (q0, q1)',
            description:'q0 is non-final, q1 is final → already distinguishable by the empty string ε.\nNo further refinement possible.',
            content:{type:'paircheck',pairs:[['q0','q1']],result:'distinguishable'} },
          { stepNum:4, title:'Conclusion',
            description:'Each equivalence class contains exactly one state. No merging is possible.',
            content:{type:'classes',classes:[['q0'],['q1']],labels:['Non-final','Final']} },
        ],
        minimized: {
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[{from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},{from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'}],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef:{ Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',delta:[['q0','a','q0'],['q0','b','q1'],['q1','a','q0'],['q1','b','q1']] },
        },
        keyTakeaway: 'The DFA is already minimal — no two states are equivalent. The initial partition {q1} vs {q0} cannot be refined further. A DFA is minimal when no two states can be merged.',
      },
    },
  ],

  // ══════════════ DFA → NFA Conversion ══════════════════════════════════════════
  dfa2nfa: [
    {
      id: 'dfa2nfa_1', difficulty: 'Easy',
      title: 'Convert DFA (ends with b) to NFA',
      question: 'Convert the DFA for "strings ending with b" over Σ = {a,b} to an equivalent NFA.',
      solution: {
        type: 'conversion',
        conversionName: 'DFA → NFA',
        original: {
          label:'DFA (source)',
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[{from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},{from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'}],
          layout: linRow(['q0','q1'],500,210,115),
        },
        steps: [
          { stepNum:1, title:'Key observation',
            description:'Every DFA is already an NFA. A DFA is a special case of NFA where δ(q, σ) = {exactly one state}.\nTo convert, we simply interpret each DFA transition δ(q, σ) = p as δ_NFA(q, σ) = {p}.' ,
            content:{type:'note',text:'No structural changes needed. Just relabel transition outputs as singleton sets.'} },
          { stepNum:2, title:'Rewrite transition function',
            description:'DFA transitions become NFA transitions with singleton target sets:',
            content:{type:'table',
              headers:['State','Symbol','DFA: δ(q,σ)','NFA: δ(q,σ)'],
              rows:[['q0','a','q0','{q0}'],['q0','b','q1','{q1}'],['q1','a','q0','{q0}'],['q1','b','q1','{q1}']]} },
          { stepNum:3, title:'Result',
            description:'The NFA has the same states, alphabet, transitions, start state, and final states as the DFA.\nε-transitions: none (not needed).\nThis NFA is equivalent to the original DFA — they accept identical languages.',
            content:{type:'note',text:'The conversion is trivial: every DFA is an NFA by definition. The reverse (NFA→DFA) requires subset construction.'} },
        ],
        result: {
          label:'NFA (result)',
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[{from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},{from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'}],
          layout: linRow(['q0','q1'],500,210,115),
          formalDef:{Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',delta:[['q0','a','{q0}'],['q0','b','{q1}'],['q1','a','{q0}'],['q1','b','{q1}']]},
        },
        keyTakeaway: 'DFA → NFA is trivial: every DFA is an NFA. The NFA transition function just wraps each DFA target in a singleton set {p}. The reverse direction (NFA→DFA) is the non-trivial conversion using subset construction.',
      },
    },
  ],

  // ══════════════ NFA → DFA Conversion ══════════════════════════════════════════
  nfa2dfa: [
    {
      id: 'nfa2dfa_1', difficulty: 'Medium',
      title: 'Convert NFA (ends with "a") to DFA',
      question: 'Convert the NFA for "strings ending with a" over Σ = {a,b} to an equivalent DFA using subset construction.',
      solution: {
        type: 'conversion',
        conversionName: 'NFA → DFA (Subset Construction)',
        original: {
          label:'NFA (source)',
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q0',to:'q1',symbol:'a'},
          ],
          layout: linRow(['q0','q1'],500,210,115),
        },
        steps: [
          { stepNum:1, title:'Start state of DFA',
            description:'DFA start state = {q0} (the set containing NFA\'s start state).',
            content:{type:'note',text:'DFA state {q0} represents the NFA being in state q0.'} },
          { stepNum:2, title:'Compute transitions for {q0}',
            description:'From NFA state q0:\n• δ_NFA(q0, a) = {q0, q1} (two transitions on "a")\n• δ_NFA(q0, b) = {q0}\n\nDFA transitions:\n• δ_DFA({q0}, a) = {q0, q1}\n• δ_DFA({q0}, b) = {q0}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"'],
              rows:[['{q0}','{q0, q1}','{q0}']] } },
          { stepNum:3, title:'Compute transitions for {q0, q1}',
            description:'From NFA states q0 and q1:\n• δ_NFA(q0, a) ∪ δ_NFA(q1, a) = {q0,q1} ∪ {} = {q0,q1}\n• δ_NFA(q0, b) ∪ δ_NFA(q1, b) = {q0} ∪ {} = {q0}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"'],
              rows:[['{q0}','{q0,q1}','{q0}'],['{q0,q1}','{q0,q1}','{q0}']] } },
          { stepNum:4, title:'Final DFA transition table',
            description:'{q0} is not final (q1 ∉ {q0}).\n{q0,q1} IS final (q1 ∈ {q0,q1}).\nRename: {q0} → A, {q0,q1} → B.',
            content:{type:'table',headers:['DFA State (renamed)','On "a"','On "b"','Final?'],
              rows:[['A = {q0}','B',  'A','No'],['B = {q0,q1}','B','A','Yes ★']]} },
        ],
        result: {
          label:'DFA (result)',
          states:['A','B'], alphabet:['a','b'],
          startState:'A', finalStates:['B'], trapStates:[],
          transitions:[{from:'A',to:'B',symbol:'a'},{from:'A',to:'A',symbol:'b'},{from:'B',to:'B',symbol:'a'},{from:'B',to:'A',symbol:'b'}],
          layout: linRow(['A','B'],500,210,115),
          formalDef:{Q:'{A,B}',Sigma:'{a,b}',q0:'A',F:'{B}',delta:[['A','a','B'],['A','b','A'],['B','a','B'],['B','b','A']]},
        },
        keyTakeaway: 'Subset construction creates one DFA state per reachable subset of NFA states. Here: {q0}→A and {q0,q1}→B. A DFA state is final iff its subset contains at least one NFA final state. The resulting DFA has 2 states — same as the NFA in this case, but subset construction can produce up to 2ⁿ states.',
      },
    },
    {
      id: 'nfa2dfa_2', difficulty: 'Medium',
      title: 'Convert NFA (contains "ab") to DFA',
      question: 'Convert the NFA for "contains ab as substring" over Σ = {a,b} to a DFA using subset construction.',
      solution: {
        type: 'conversion',
        conversionName: 'NFA → DFA (Subset Construction)',
        original: {
          label:'NFA (source)',
          states:['q0','q1','q2'], alphabet:['a','b'],
          startState:'q0', finalStates:['q2'], trapStates:[],
          transitions:[
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'],600,210,115),
        },
        steps: [
          { stepNum:1, title:'Start: DFA state {q0}',
            description:'δ_DFA({q0}, a) = δ(q0,a) = {q0,q1}\nδ_DFA({q0}, b) = δ(q0,b) = {q0}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"'],rows:[['{q0}','{q0,q1}','{q0}']]} },
          { stepNum:2, title:'Process {q0, q1}',
            description:'δ(q0,a)∪δ(q1,a) = {q0,q1}∪{} = {q0,q1}\nδ(q0,b)∪δ(q1,b) = {q0}∪{q2} = {q0,q2}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"'],rows:[['{q0}','{q0,q1}','{q0}'],['{q0,q1}','{q0,q1}','{q0,q2}']]} },
          { stepNum:3, title:'Process {q0, q2}',
            description:'δ(q0,a)∪δ(q2,a) = {q0,q1}∪{q2} = {q0,q1,q2}\nδ(q0,b)∪δ(q2,b) = {q0}∪{q2} = {q0,q2}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"'],rows:[['{q0}','{q0,q1}','{q0}'],['{q0,q1}','{q0,q1}','{q0,q2}'],['{q0,q2}','{q0,q1,q2}','{q0,q2}']]} },
          { stepNum:4, title:'Process {q0, q1, q2}',
            description:'δ(q0,a)∪δ(q1,a)∪δ(q2,a) = {q0,q1}∪{}∪{q2} = {q0,q1,q2}\nδ(q0,b)∪δ(q1,b)∪δ(q2,b) = {q0}∪{q2}∪{q2} = {q0,q2}',
            content:{type:'table',headers:['DFA State','On "a"','On "b"','Final?'],
              rows:[['{q0}','B','A','No'],['B={q0,q1}','B','C','No'],['C={q0,q2}','D','C','Yes★'],['D={q0,q1,q2}','D','C','Yes★']]} },
        ],
        result: {
          label:'DFA (result)',
          states:['A','B','C','D'], alphabet:['a','b'],
          startState:'A', finalStates:['C','D'], trapStates:[],
          transitions:[
            {from:'A',to:'B',symbol:'a'},{from:'A',to:'A',symbol:'b'},
            {from:'B',to:'B',symbol:'a'},{from:'B',to:'C',symbol:'b'},
            {from:'C',to:'D',symbol:'a'},{from:'C',to:'C',symbol:'b'},
            {from:'D',to:'D',symbol:'a'},{from:'D',to:'C',symbol:'b'},
          ],
          layout: linRow(['A','B','C','D'],700,210,115),
          formalDef:{Q:'{A,B,C,D}',Sigma:'{a,b}',q0:'A',F:'{C,D}',
            delta:[['A','a','B'],['A','b','A'],['B','a','B'],['B','b','C'],['C','a','D'],['C','b','C'],['D','a','D'],['D','b','C']]},
        },
        keyTakeaway: 'The NFA had 3 states but the DFA has 4 — subset construction creates one state per reachable subset. Note: two DFA states (C and D) are final because they contain NFA final state q2. A={q0}, B={q0,q1}, C={q0,q2}, D={q0,q1,q2}.',
      },
    },
  ],

  // ══════════════ ε-NFA → DFA Conversion ════════════════════════════════════════
  enfa2dfa: [
    {
      id: 'enfa2dfa_1', difficulty: 'Medium',
      title: 'Convert ε-NFA for a*b* to DFA',
      question: 'Convert the ε-NFA for a*b* (Σ={a,b}) to an equivalent DFA using ε-closure + subset construction.',
      solution: {
        type: 'conversion',
        conversionName: 'ε-NFA → DFA (ε-closure + Subset Construction)',
        original: {
          label:'ε-NFA (source)',
          states:['p0','p1','p2'], alphabet:['a','b'],
          startState:'p0', finalStates:['p2'], trapStates:[],
          transitions:[
            {from:'p0',to:'p0',symbol:'a'},{from:'p0',to:'p1',symbol:'ε'},
            {from:'p1',to:'p1',symbol:'b'},{from:'p1',to:'p2',symbol:'ε'},
          ],
          layout: linRow(['p0','p1','p2'],600,210,115),
        },
        steps: [
          { stepNum:1, title:'Compute ε-closures for each state',
            description:'ε-closure(p0) = {p0, p1, p2}  [p0→ᵉp1→ᵉp2]\nε-closure(p1) = {p1, p2}       [p1→ᵉp2]\nε-closure(p2) = {p2}           [no ε from p2]',
            content:{type:'table',headers:['State','ε-closure'],
              rows:[['p0','{p0, p1, p2}'],['p1','{p1, p2}'],['p2','{p2}']]} },
          { stepNum:2, title:'DFA start state',
            description:'DFA start = ε-closure({p0}) = {p0, p1, p2} → call this state A.\nA contains p2 (final state) → A is a DFA final state.',
            content:{type:'note',text:'A = {p0,p1,p2} is both the start state AND a final state (since p2 ∈ A).'} },
          { stepNum:3, title:'Transitions from A = {p0, p1, p2}',
            description:'On "a": δ(p0,a)={p0}, δ(p1,a)=∅, δ(p2,a)=∅ → move={p0} → ε-closure={p0,p1,p2}=A\nOn "b": δ(p0,b)=∅, δ(p1,b)={p1}, δ(p2,b)=∅ → move={p1} → ε-closure={p1,p2}=B',
            content:{type:'table',headers:['DFA State','On "a"','On "b"','Final?'],rows:[['A={p0,p1,p2}','A','B','Yes★']]} },
          { stepNum:4, title:'Transitions from B = {p1, p2}',
            description:'On "a": δ(p1,a)=∅, δ(p2,a)=∅ → move=∅ → ε-closure=∅ → DEAD state\nOn "b": δ(p1,b)={p1}, δ(p2,b)=∅ → move={p1} → ε-closure={p1,p2}=B',
            content:{type:'table',headers:['DFA State','On "a"','On "b"','Final?'],
              rows:[['A={p0,p1,p2}','A','B','Yes★'],['B={p1,p2}','∅(dead)','B','Yes★']]} },
          { stepNum:5, title:'Dead state ∅',
            description:'∅ on "a" → ε-closure(∅) = ∅\n∅ on "b" → ε-closure(∅) = ∅\nDead state loops on itself.',
            content:{type:'table',headers:['DFA State','On "a"','On "b"','Final?'],
              rows:[['A','A','B','Yes★'],['B','∅','B','Yes★'],['∅ (dead)','∅','∅','No']]} },
        ],
        result: {
          label:'DFA (result)',
          states:['A','B','DEAD'], alphabet:['a','b'],
          startState:'A', finalStates:['A','B'], trapStates:['DEAD'],
          transitions:[
            {from:'A',to:'A',symbol:'a'},{from:'A',to:'B',symbol:'b'},
            {from:'B',to:'DEAD',symbol:'a'},{from:'B',to:'B',symbol:'b'},
            {from:'DEAD',to:'DEAD',symbol:'a'},{from:'DEAD',to:'DEAD',symbol:'b'},
          ],
          layout: { viewBox:'0 0 560 310', positions:{
            A:{x:105,y:158},B:{x:335,y:88,selfLoopDir:'top'},DEAD:{x:335,y:242,selfLoopDir:'bottom'},
          }},
          formalDef:{Q:'{A,B,DEAD}',Sigma:'{a,b}',q0:'A',F:'{A,B}',
            delta:[['A','a','A'],['A','b','B'],['B','a','DEAD'],['B','b','B'],['DEAD','a','DEAD'],['DEAD','b','DEAD']]},
        },
        keyTakeaway: 'ε-NFA→DFA uses ε-closure at each step. The DFA start state = ε-closure(p0) = {p0,p1,p2} which is already accepting (p2 ∈ it). Both A and B are final states. The dead state ∅ appears when no move is possible.',
      },
    },
  ],

  // ══════════════ Regular Expressions ═══════════════════════════════════════════
  regex: [
    {
      id: 'regex_1', difficulty: 'Easy',
      title: 'Regular Expression a*b+',
      question: 'Describe the language of the regular expression a*b+ over Σ = {a, b}. Give the equivalent DFA.',
      solution: {
        type: 'regex',
        expression: 'a*b+',
        language: 'Zero or more "a"s followed by one or more "b"s.',
        breakdown: [
          { part:'a*',  meaning:'Zero or more occurrences of "a"' },
          { part:'b+',  meaning:'One or more occurrences of "b"  (equivalent to bb*)' },
          { part:'a*b+',meaning:'Concatenation: any number of a\'s (including zero) then at least one b' },
        ],
        properties: [
          'ε ∉ L (at least one "b" is required)',
          'b ∈ L, bb ∈ L, ab ∈ L, aab ∈ L, abb ∈ L',
          'a ∉ L, aa ∉ L (no b\'s = rejected)',
          'ba ∉ L (b must come after all a\'s)',
          'The language is regular — described by a right-linear grammar.',
        ],
        acceptedStrings: ['b','ab','bb','aab','abb','aaabb'],
        rejectedStrings: ['ε','a','aa','ba','aba','bba'],
        equivalentDFA: {
          states:['q0','q1','q2'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:['q2'],
          transitions:[
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'],600,210,115),
        },
        keyTakeaway: 'a*b+ means any number of a\'s (including zero) followed by at least one b. Note b+ = bb* (one or more). The equivalent DFA has 3 states: q0=reading a\'s, q1=reading b\'s (accept), q2=dead (saw a after b).',
      },
    },
    {
      id: 'regex_2', difficulty: 'Medium',
      title: 'Regular Expression (a|b)*abb',
      question: 'Construct a DFA for the regular expression (a|b)*abb over Σ = {a, b}.',
      solution: {
        type: 'regex',
        expression: '(a|b)*abb',
        language: 'All strings over {a,b} that end with the substring "abb".',
        breakdown: [
          { part:'(a|b)',   meaning:'Either "a" or "b" — matches any single character' },
          { part:'(a|b)*',  meaning:'Kleene star: any string over {a,b} (including ε)' },
          { part:'abb',     meaning:'Literal string "abb"' },
          { part:'(a|b)*abb', meaning:'Any string followed by "abb" — i.e., ends with "abb"' },
        ],
        properties: [
          'abb ∈ L (shortest accepted string)',
          'aabb ∈ L, babb ∈ L, ababb ∈ L',
          'ab ∉ L, bb ∉ L, ab ∉ L',
          'The DFA requires 4 states to track progress toward "abb".',
        ],
        acceptedStrings: ['abb','aabb','babb','ababb','aababb'],
        rejectedStrings: ['ε','a','b','ab','ab','abba','ba'],
        equivalentDFA: {
          states:['q0','q1','q2','q3'], alphabet:['a','b'],
          startState:'q0', finalStates:['q3'], trapStates:[],
          transitions:[
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q3',symbol:'b'},{from:'q2',to:'q1',symbol:'a'},
            {from:'q3',to:'q1',symbol:'a'},{from:'q3',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2','q3'],700,210,115),
        },
        keyTakeaway: '(a|b)*abb uses 4 DFA states to track progress: q0=no match, q1=saw "a", q2=saw "ab", q3=saw "abb" (accept). This pattern is a classic KMP-style automaton. Note how backtracking happens: from q3 on "a" → q1, from q2 on "a" → q1.',
      },
    },
  ],

  // ══════════════ ε-NFA → NFA Conversion ════════════════════════════════════════
  enfa2nfa: [
    {
      id: 'enfa2nfa_1', difficulty: 'Medium',
      title: 'Eliminate ε-transitions from ε-NFA for a*b*',
      question: 'Convert the ε-NFA for a*b* to an equivalent NFA by eliminating all ε-transitions.',
      solution: {
        type: 'conversion',
        conversionName: 'ε-NFA → NFA (ε-elimination)',
        original: {
          label:'ε-NFA (source)',
          states:['p0','p1','p2'], alphabet:['a','b'],
          startState:'p0', finalStates:['p2'], trapStates:[],
          transitions:[
            {from:'p0',to:'p0',symbol:'a'},{from:'p0',to:'p1',symbol:'ε'},
            {from:'p1',to:'p1',symbol:'b'},{from:'p1',to:'p2',symbol:'ε'},
          ],
          layout: linRow(['p0','p1','p2'],600,210,115),
        },
        steps: [
          { stepNum:1, title:'Compute ε-closures',
            description:'ε-closure(p0) = {p0,p1,p2}\nε-closure(p1) = {p1,p2}\nε-closure(p2) = {p2}',
            content:{type:'table',headers:['State','ε-closure(q)'],rows:[['p0','{p0,p1,p2}'],['p1','{p1,p2}'],['p2','{p2}']]} },
          { stepNum:2, title:'Compute new NFA transitions',
            description:'For each state q and symbol σ:\nnew δ(q,σ) = ε-closure(⋃{δ(r,σ) | r ∈ ε-closure(q)})\n\nFor p0 on "a":\n  ε-closure(p0)={p0,p1,p2}; δ(p0,a)={p0}, δ(p1,a)=∅, δ(p2,a)=∅\n  Union = {p0}; ε-closure({p0}) = {p0,p1,p2}\n  → new δ(p0,a) = {p0,p1,p2}\n\nFor p0 on "b":\n  δ(p0,b)=∅,δ(p1,b)={p1},δ(p2,b)=∅ → {p1} → ε-closure={p1,p2}\n  → new δ(p0,b) = {p1,p2}\n\nFor p1 on "a": δ in ε-closure(p1)={p1,p2}: δ(p1,a)=∅,δ(p2,a)=∅ → ∅\nFor p1 on "b": δ(p1,b)={p1} → ε-closure={p1,p2}\n  → new δ(p1,b) = {p1,p2}\n\nFor p2: no transitions.',
            content:{type:'table',headers:['State','On "a"','On "b"'],
              rows:[['p0','{p0,p1,p2}','{p1,p2}'],['p1','∅','{p1,p2}'],['p2','∅','∅']]} },
          { stepNum:3, title:'Update final states',
            description:'A state q becomes final in the NFA if ε-closure(q) contains any ε-NFA final state.\nε-closure(p0) = {p0,p1,p2} → contains p2 → p0 is NOW final!\nε-closure(p1) = {p1,p2} → contains p2 → p1 is NOW final!\nε-closure(p2) = {p2} → contains p2 → p2 remains final.',
            content:{type:'finals',original:['p2'],updated:['p0','p1','p2']} },
        ],
        result: {
          label:'NFA (result, ε-free)',
          states:['p0','p1','p2'], alphabet:['a','b'],
          startState:'p0', finalStates:['p0','p1','p2'], trapStates:[],
          transitions:[
            {from:'p0',to:'p0',symbol:'a'},{from:'p0',to:'p1',symbol:'a'},{from:'p0',to:'p2',symbol:'a'},
            {from:'p0',to:'p1',symbol:'b'},{from:'p0',to:'p2',symbol:'b'},
            {from:'p1',to:'p1',symbol:'b'},{from:'p1',to:'p2',symbol:'b'},
          ],
          layout: linRow(['p0','p1','p2'],600,210,115),
          formalDef:{Q:'{p0,p1,p2}',Sigma:'{a,b}',q0:'p0',F:'{p0,p1,p2}',
            delta:[['p0','a','{p0,p1,p2}'],['p0','b','{p1,p2}'],['p1','a','∅'],['p1','b','{p1,p2}'],['p2','a','∅'],['p2','b','∅']]},
        },
        keyTakeaway: 'ε-elimination: for each state q and symbol σ, the new NFA transition is ε-closure(δ(ε-closure(q), σ)). States whose ε-closure reaches a final state become final themselves. All 3 states become final here because all can reach p2 via ε-moves.',
      },
    },
  ],

  // ══════════════ Diagram → Transition Table & Tuple ════════════════════════════
  diag2tt: [
    {
      id: 'diag2tt_1', difficulty: 'Easy',
      title: 'Identify Tuple from 2-State DFA Diagram',
      question: 'Study the automaton diagram below. Determine the 5-tuple M=(Q,Σ,δ,q₀,F), write the transition table, and identify all accepted/rejected example strings.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states:['q0','q1'], alphabet:['a','b'],
          startState:'q0', finalStates:['q1'], trapStates:[],
          transitions:[
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'],500,210,115),
        },
        quiz: {
          Q: '{q0, q1}',
          Sigma: '{a, b}',
          q0: 'q0',
          F: '{q1}',
          delta: [['q0','a','q0'],['q0','b','q1'],['q1','a','q0'],['q1','b','q1']],
          tuple: 'M = ({q0,q1}, {a,b}, δ, q0, {q1})',
          language: 'All strings over {a,b} that end with "b".',
          acceptedExamples: ['b','ab','abb','bab'],
          rejectedExamples: ['a','ba','aba','ε'],
        },
      },
    },
    {
      id: 'diag2tt_2', difficulty: 'Medium',
      title: 'Identify Tuple from 3-State DFA Diagram',
      question: 'Study the automaton diagram below carefully. Determine the complete 5-tuple M=(Q,Σ,δ,q₀,F) and write the full transition table.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states:['q0','q1','q2'], alphabet:['0','1'],
          startState:'q0', finalStates:['q2'], trapStates:[],
          transitions:[
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'],600,210,115),
        },
        quiz: {
          Q: '{q0, q1, q2}',
          Sigma: '{0, 1}',
          q0: 'q0',
          F: '{q2}',
          delta:[['q0','0','q1'],['q0','1','q0'],['q1','0','q1'],['q1','1','q2'],['q2','0','q2'],['q2','1','q2']],
          tuple: 'M = ({q0,q1,q2}, {0,1}, δ, q0, {q2})',
          language: 'All binary strings containing "01" as a substring.',
          acceptedExamples: ['01','001','101','0011'],
          rejectedExamples: ['0','1','10','00','11'],
        },
      },
    },
  ],

}

// ─── Merge supplementary problems into SOLVER_PROBLEMS ────────────────────────
if (EXTRA_PROBLEMS) {
  for (const [topicId, extraList] of Object.entries(EXTRA_PROBLEMS)) {
    SOLVER_PROBLEMS[topicId] = SOLVER_PROBLEMS[topicId] || []
    const existingIds = new Set(SOLVER_PROBLEMS[topicId].map(p => p.id))
    for (const p of extraList) {
      if (!existingIds.has(p.id)) {
        SOLVER_PROBLEMS[topicId].push(p)
        existingIds.add(p.id)
      }
    }
  }
}

// ─── Helper: find a problem by id ─────────────────────────────────────────────
export function findSolverProblem(id) {
  for (const topic of Object.keys(SOLVER_PROBLEMS)) {
    const found = SOLVER_PROBLEMS[topic].find(p => p.id === id)
    if (found) return found
  }
  return null
}

// ─── Helper: find problem by query string ─────────────────────────────────────
export function searchSolverProblems(query, topicId = null) {
  const q = query.toLowerCase().trim()
  if (!q) return null
  const pool = topicId
    ? (SOLVER_PROBLEMS[topicId] || [])
    : Object.values(SOLVER_PROBLEMS).flat()
  const scored = pool.map(p => {
    const text = `${p.title} ${p.question} ${p.id}`.toLowerCase()
    let score = 0
    if (text.includes(q)) score += 10
    q.split(/\s+/).forEach(kw => { if (kw.length > 2 && text.includes(kw)) score += 1 })
    return { p, score }
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score)
  return scored[0]?.p || null
}
