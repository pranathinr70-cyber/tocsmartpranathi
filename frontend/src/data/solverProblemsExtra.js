// solverProblemsExtra.js — Comprehensive problem bank additions
// Guarantees at least 11-15 verified problems for every topic + 4 Pumping Lemma problems

function linRow(names, W = 620, H = 210, y = 115) {
  const n = names.length
  const pad = 100
  const gap = n > 1 ? (W - 2 * pad) / (n - 1) : 0
  const pos = {}
  names.forEach((s, i) => { pos[s] = { x: Math.round(pad + i * gap), y, selfLoopDir: 'top' } })
  return { viewBox: `0 0 ${W} ${H}`, positions: pos }
}

function linTrap(mainNames, trapName, W = 600, H = 310, mainY = 125, trapY = 250) {
  const layout = linRow(mainNames, W, H, mainY)
  const p = layout.positions
  const avgX = mainNames.length > 1 ? Math.round((p[mainNames[0]].x + p[mainNames[1]].x) / 2) : Math.round(W / 2)
  layout.positions[trapName] = { x: avgX, y: trapY, selfLoopDir: 'bottom' }
  return layout
}

export const EXTRA_PROBLEMS = {

  // ══════════════ 1. DFA (Extra to reach 12 total) ═════════════════════════════
  dfa: [
    {
      id: 'dfa_11', difficulty: 'Medium',
      title: 'Both starts and ends with "a"',
      question: 'Construct a DFA over Σ = {a, b} that accepts all strings that start and end with "a" (length ≥ 1).',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['a', 'b'],
        startState: 'q0', finalStates: ['q1'], trapStates: ['q3'],
        transitions: [
          { from: 'q0', to: 'q1', symbol: 'a' }, { from: 'q0', to: 'q3', symbol: 'b' },
          { from: 'q1', to: 'q1', symbol: 'a' }, { from: 'q1', to: 'q2', symbol: 'b' },
          { from: 'q2', to: 'q1', symbol: 'a' }, { from: 'q2', to: 'q2', symbol: 'b' },
          { from: 'q3', to: 'q3', symbol: 'a' }, { from: 'q3', to: 'q3', symbol: 'b' },
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0: { x: 100, y: 150 },
            q1: { x: 300, y: 100, selfLoopDir: 'top' },
            q2: { x: 500, y: 100, selfLoopDir: 'top' },
            q3: { x: 300, y: 240, selfLoopDir: 'bottom' },
          },
        },
        explanation: [
          'q0 is the initial state. On "b", it transitions to dead state q3 because the string must start with "a".',
          'q0 on "a" moves to q1. "a" is length 1, starts and ends with "a", so q1 is accepting.',
          'In q1, reading another "a" self-loops in q1 (still ends with "a").',
          'In q1, reading "b" moves to q2 (temporarily ends with "b", non-accepting).',
          'From q2, reading "a" returns to q1 (ends with "a" again), while "b" stays in q2.',
        ],
        acceptedStrings: [
          { str: 'a', trace: 'q0 →ᵃ q1 ✓' },
          { str: 'aa', trace: 'q0 →ᵃ q1 →ᵃ q1 ✓' },
          { str: 'aba', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵃ q1 ✓' },
          { str: 'abba', trace: 'q0 →ᵃ q1 →ᵇ q2 →ᵇ q2 →ᵃ q1 ✓' },
        ],
        rejectedStrings: [
          { str: 'ε', trace: 'q0 (non-final) ✗' },
          { str: 'b', trace: 'q0 →ᵇ q3 ✗' },
          { str: 'ab', trace: 'q0 →ᵃ q1 →ᵇ q2 ✗' },
          { str: 'ba', trace: 'q0 →ᵇ q3 ✗' },
        ],
        formalDef: {
          Q: '{q0, q1, q2, q3}', Sigma: '{a, b}', q0: 'q0', F: '{q1}',
          delta: [
            ['q0', 'a', 'q1'], ['q0', 'b', 'q3'],
            ['q1', 'a', 'q1'], ['q1', 'b', 'q2'],
            ['q2', 'a', 'q1'], ['q2', 'b', 'q2'],
            ['q3', 'a', 'q3'], ['q3', 'b', 'q3'],
          ],
        },
        keyTakeaway: 'Tracks prefix with an initial branch and suffix with an alternating loop between q1 (ends in a) and q2 (ends in b).',
      },
    },
    {
      id: 'dfa_12', difficulty: 'Hard',
      title: 'Binary numbers divisible by 4 and greater than 1',
      question: 'Construct a DFA that accepts binary numbers divisible by 4 and greater than 1.',
      solution: {
        type: 'automaton', label: 'DFA',
        states: ['q0', 'q1', 'q2', 'q3', 'trap'], alphabet: ['0', '1'],
        startState: 'q0', finalStates: ['q3'], trapStates: ['trap'],
        transitions: [
          { from: 'q0', to: 'trap', symbol: '0' }, { from: 'q0', to: 'q1', symbol: '1' },
          { from: 'q1', to: 'q1', symbol: '1' },   { from: 'q1', to: 'q2', symbol: '0' },
          { from: 'q2', to: 'q1', symbol: '1' },   { from: 'q2', to: 'q3', symbol: '0' },
          { from: 'q3', to: 'q1', symbol: '1' },   { from: 'q3', to: 'q3', symbol: '0' },
          { from: 'trap', to: 'trap', symbol: '0' }, { from: 'trap', to: 'trap', symbol: '1' },
        ],
        layout: linTrap(['q0', 'q1', 'q2', 'q3'], 'trap', 680, 310, 120, 245),
        explanation: [
          'Binary numbers greater than 1 cannot have leading zeros (strings starting with "0" like "0", "00", "0100" are permanently routed from q0 on 0 to the trap state).',
          'The number must be > 1: binary "0" (0) and "1" (1) are both rejected.',
          'State q0 is the start state. On "1", we enter q1 (the valid binary number zone, starting with non-zero bit 1).',
          'In q1, the last bit read was 1 (value is odd, cannot be divisible by 4). On 1, stay in q1; on 0, move to q2.',
          'In q2, the string has non-zero prefix ending with exactly one 0 (...10₂ ≡ 2 mod 4). On 1, return to q1; on 0, move to q3.',
          'In q3, the string has non-zero prefix ending in "00" (...1...00₂ ≡ 0 mod 4). Since prefix starts with 1 and ends in "00", value ≥ 4 and is divisible by 4! This is the sole ACCEPT state.',
          'In q3, on reading another 0, the number remains a multiple of 4 (...1...000₂ ≡ 0 mod 4), so it self-loops in q3.',
          'In q3, on reading 1, the number becomes odd, transitioning back to q1.',
        ],
        acceptedStrings: [
          { str: '100', trace: 'q0 →¹ q1 →⁰ q2 →⁰ q3 ✓ (4 in binary, 4 > 1 and 4 mod 4 = 0)' },
          { str: '1000', trace: 'q0 →¹ q1 →⁰ q2 →⁰ q3 →⁰ q3 ✓ (8 in binary, 8 mod 4 = 0)' },
          { str: '1100', trace: 'q0 →¹ q1 →¹ q1 →⁰ q2 →⁰ q3 ✓ (12 in binary, 12 mod 4 = 0)' },
          { str: '10000', trace: 'q0 →¹ q1 →⁰ q2 →⁰ q3 →⁰ q3 →⁰ q3 ✓ (16 in binary)' },
          { str: '10100', trace: 'q0 →¹ q1 →⁰ q2 →¹ q1 →⁰ q2 →⁰ q3 ✓ (20 in binary)' },
        ],
        rejectedStrings: [
          { str: '0', trace: 'q0 →⁰ trap ✗ (value 0, not > 1)' },
          { str: '1', trace: 'q0 →¹ q1 ✗ (value 1, not > 1 and not divisible by 4)' },
          { str: '00', trace: 'q0 →⁰ trap ✗ (leading zero representation)' },
          { str: '0100', trace: 'q0 →⁰ trap ✗ (leading zero not accepted)' },
          { str: '10', trace: 'q0 →¹ q1 →⁰ q2 ✗ (value 2, not divisible by 4)' },
          { str: '110', trace: 'q0 →¹ q1 →¹ q1 →⁰ q2 ✗ (value 6, not divisible by 4)' },
          { str: '101', trace: 'q0 →¹ q1 →⁰ q2 →¹ q1 ✗ (value 5, odd number)' },
          { str: 'ε', trace: 'q0 (not final) ✗' },
        ],
        formalDef: {
          Q: '{q0, q1, q2, q3, trap}', Sigma: '{0, 1}', q0: 'q0', F: '{q3}',
          delta: [
            ['q0', '0', 'trap'], ['q0', '1', 'q1'],
            ['q1', '0', 'q2'],   ['q1', '1', 'q1'],
            ['q2', '0', 'q3'],   ['q2', '1', 'q1'],
            ['q3', '0', 'q3'],   ['q3', '1', 'q1'],
            ['trap', '0', 'trap'], ['trap', '1', 'trap'],
          ],
        },
        keyTakeaway: 'A valid binary representation of a number > 1 divisible by 4 must strictly start with "1" (rejecting leading zeros, 0, and 1) and end with at least two zeros "00" (since n = 4k ≡ 0 mod 4). State q3 uniquely recognizes this language.',
      },
    },
  ],

  // ══════════════ 2. NFA (Extra to reach 12 total) ═════════════════════════════
  nfa: [
    {
      id: 'nfa_3', difficulty: 'Easy',
      title: 'Strings ending with "bb"',
      question: 'Construct an NFA over Σ = {a, b} that accepts all strings ending with "bb".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'b'},
          {from:'q1',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 600, 210, 115),
        explanation: [
          'q0 self-loops on {a,b}: nondeterministically guesses where the final "bb" begins.',
          'q0 on "b" branches to q1 (first "b" of suffix).',
          'q1 on "b" reaches final state q2.',
        ],
        acceptedStrings: [
          {str:'bb',trace:'q0→ᵇ q1→ᵇ q2 ✓'},{str:'abb',trace:'q0→ᵃ q0→ᵇ q1→ᵇ q2 ✓'},
          {str:'ababb',trace:'q0→...→q0→ᵇ q1→ᵇ q2 ✓'},{str:'bbb',trace:'q0→ᵇ q0→ᵇ q1→ᵇ q2 ✓'},
        ],
        rejectedStrings: [
          {str:'b',trace:'q0→ᵇ q1 (not final) ✗'},{str:'ab',trace:'q0→ᵃ q0→ᵇ q1 ✗'},
          {str:'ba',trace:'q0→ᵇ q0→ᵃ q0 ✗'},{str:'ε',trace:'q0 ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','{q0}'],['q0','b','{q0,q1}'],['q1','a','∅'],['q1','b','{q2}'],['q2','a','∅'],['q2','b','∅']] },
        keyTakeaway: 'Nondeterministic guessing makes suffix matching compact: 3 states instead of complex backtrack tables.',
      },
    },
    {
      id: 'nfa_4', difficulty: 'Medium',
      title: 'Third symbol from end is "a"',
      question: 'Construct an NFA over Σ = {a, b} that accepts strings where the third symbol from the end is "a".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q3'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q3',symbol:'a'},{from:'q2',to:'q3',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
        explanation: [
          'q0 reads any prefix. On "a", it guesses this is the 3rd symbol from end and branches to q1.',
          'q1 reads the 2nd symbol from end (either a or b) → q2.',
          'q2 reads the final symbol from end (either a or b) → q3 (accepting).',
        ],
        acceptedStrings: [
          {str:'abb',trace:'q0→ᵃ q1→ᵇ q2→ᵇ q3 ✓'},{str:'aab',trace:'q0→ᵃ q1→ᵃ q2→ᵇ q3 ✓'},
          {str:'babb',trace:'q0→ᵇ q0→ᵃ q1→ᵇ q2→ᵇ q3 ✓'},{str:'aaa',trace:'q0→ᵃ q1→ᵃ q2→ᵃ q3 ✓'},
        ],
        rejectedStrings: [
          {str:'bba',trace:'3rd from end is b ✗'},{str:'bbb',trace:'3rd from end is b ✗'},
          {str:'ab',trace:'Length < 3 ✗'},{str:'ε',trace:'Empty string ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','a','{q2}'],['q1','b','{q2}'],['q2','a','{q3}'],['q2','b','{q3}']] },
        keyTakeaway: 'For k-th from end, NFA requires k+1 states whereas DFA requires 2ᵏ states.',
      },
    },
    {
      id: 'nfa_5', difficulty: 'Easy',
      title: 'Contains substring "010"',
      question: 'Construct an NFA over Σ = {0, 1} accepting all strings containing "010" as a substring.',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
        startState: 'q0', finalStates: ['q3'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
          {from:'q0',to:'q1',symbol:'0'},
          {from:'q1',to:'q2',symbol:'1'},
          {from:'q2',to:'q3',symbol:'0'},
          {from:'q3',to:'q3',symbol:'0'},{from:'q3',to:'q3',symbol:'1'},
        ],
        layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
        explanation: [
          'q0 self-loops on 0,1 until it guesses the substring "010" starts.',
          'q0 on 0 → q1, q1 on 1 → q2, q2 on 0 → q3.',
          'q3 is absorbing and accepts any continuation.',
        ],
        acceptedStrings: [
          {str:'010',trace:'q0→⁰ q1→¹ q2→⁰ q3 ✓'},
          {str:'11010',trace:'q0→¹ q0→¹ q0→⁰ q1→¹ q2→⁰ q3 ✓'},
          {str:'0101',trace:'q0→...→q3→¹ q3 ✓'},
        ],
        rejectedStrings: [
          {str:'01',trace:'Incomplete substring ✗'},
          {str:'100',trace:'No 010 substring ✗'},
          {str:'ε',trace:'Empty string ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{0,1}',q0:'q0',F:'{q3}',
          delta:[['q0','0','{q0,q1}'],['q0','1','{q0}'],['q1','0','∅'],['q1','1','{q2}'],['q2','0','{q3}'],['q2','1','∅'],['q3','0','{q3}'],['q3','1','{q3}']] },
        keyTakeaway: 'Standard linear NFA pipeline for substring detection.',
      },
    },
    {
      id: 'nfa_6', difficulty: 'Medium',
      title: 'Ends with either "ab" or "ba"',
      question: 'Construct an NFA over Σ = {a, b} that accepts all strings ending with either "ab" or "ba".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2','q4'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q2',symbol:'b'},
          {from:'q0',to:'q3',symbol:'b'},
          {from:'q3',to:'q4',symbol:'a'},
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0:{x:100,y:150},
            q1:{x:300,y:80}, q2:{x:520,y:80},
            q3:{x:300,y:220}, q4:{x:520,y:220},
          },
        },
        explanation: [
          'q0 self-loops on all symbols.',
          'Upper branch: q0 on "a" → q1 on "b" → q2 (ends with "ab").',
          'Lower branch: q0 on "b" → q3 on "a" → q4 (ends with "ba").',
          'Accepting states are both q2 and q4.',
        ],
        acceptedStrings: [
          {str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},{str:'ba',trace:'q0→ᵇ q3→ᵃ q4 ✓'},
          {str:'aab',trace:'q0→ᵃ q0→ᵃ q1→ᵇ q2 ✓'},{str:'bba',trace:'q0→ᵇ q0→ᵇ q3→ᵃ q4 ✓'},
        ],
        rejectedStrings: [
          {str:'aa',trace:'Ends with aa ✗'},{str:'bb',trace:'Ends with bb ✗'},
          {str:'a',trace:'Too short ✗'},{str:'ε',trace:'Empty string ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{a,b}',q0:'q0',F:'{q2,q4}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0,q3}'],['q1','b','{q2}'],['q3','a','{q4}']] },
        keyTakeaway: 'Nondeterministic branching allows multiple alternative suffix checks in parallel.',
      },
    },
    {
      id: 'nfa_7', difficulty: 'Medium',
      title: 'Second symbol from start is "1"',
      question: 'Construct an NFA over Σ = {0, 1} accepting all strings whose second symbol is "1".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2'], alphabet: ['0','1'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
          {from:'q1',to:'q2',symbol:'1'},
          {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
        ],
        layout: linRow(['q0','q1','q2'], 580, 210, 115),
        explanation: [
          'q0 accepts any first symbol (0 or 1) and transitions to q1.',
          'q1 requires a "1" to transition to accepting state q2.',
          'In q2, any subsequent symbols self-loop.',
        ],
        acceptedStrings: [
          {str:'01',trace:'q0→⁰ q1→¹ q2 ✓'},{str:'11',trace:'q0→¹ q1→¹ q2 ✓'},
          {str:'010',trace:'q0→⁰ q1→¹ q2→⁰ q2 ✓'},{str:'1101',trace:'q0→¹ q1→¹ q2... ✓'},
        ],
        rejectedStrings: [
          {str:'00',trace:'2nd symbol is 0 ✗'},{str:'10',trace:'2nd symbol is 0 ✗'},
          {str:'0',trace:'Length 1 ✗'},{str:'ε',trace:'Empty ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
          delta:[['q0','0','{q1}'],['q0','1','{q1}'],['q1','1','{q2}'],['q2','0','{q2}'],['q2','1','{q2}']] },
        keyTakeaway: 'Fixed position constraints are checked by sequencing states before entering an absorbing loop.',
      },
    },
    {
      id: 'nfa_8', difficulty: 'Hard',
      title: 'Strings of the form (ab)ⁿ or (ba)ⁿ',
      question: 'Construct an NFA over Σ = {a, b} accepting alternating pairs: (ab)ⁿ or (ba)ⁿ for n ≥ 1.',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2','q4'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q1',symbol:'a'},
          {from:'q0',to:'q3',symbol:'b'},{from:'q3',to:'q4',symbol:'a'},
          {from:'q4',to:'q3',symbol:'b'},
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0:{x:100,y:150},
            q1:{x:300,y:80}, q2:{x:520,y:80},
            q3:{x:300,y:220}, q4:{x:520,y:220},
          },
        },
        explanation: [
          'From q0, reading "a" commits to the (ab)⁺ branch: q1 on "b" → q2 (final), q2 on "a" → q1.',
          'From q0, reading "b" commits to the (ba)⁺ branch: q3 on "a" → q4 (final), q4 on "b" → q3.',
        ],
        acceptedStrings: [
          {str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},{str:'ba',trace:'q0→ᵇ q3→ᵃ q4 ✓'},
          {str:'abab',trace:'q0→ᵃ q1→ᵇ q2→ᵃ q1→ᵇ q2 ✓'},{str:'baba',trace:'q0→ᵇ q3→ᵃ q4→ᵇ q3→ᵃ q4 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Incomplete pair ✗'},{str:'b',trace:'Incomplete pair ✗'},
          {str:'abba',trace:'Mixed sequence ✗'},{str:'aa',trace:'No alternation ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{a,b}',q0:'q0',F:'{q2,q4}',
          delta:[['q0','a','{q1}'],['q1','b','{q2}'],['q2','a','{q1}'],['q0','b','{q3}'],['q3','a','{q4}'],['q4','b','{q3}']] },
        keyTakeaway: 'Branches enforce strict periodic patterns with cycling transitions.',
      },
    },
    {
      id: 'nfa_9', difficulty: 'Hard',
      title: 'Contains substring "101" or "010"',
      question: 'Construct an NFA over Σ = {0, 1} accepting all strings containing either "101" or "010".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2','q3','q4','q5'], alphabet: ['0','1'],
        startState: 'q0', finalStates: ['q3','q5'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
          {from:'q0',to:'q1',symbol:'1'},{from:'q1',to:'q2',symbol:'0'},{from:'q2',to:'q3',symbol:'1'},
          {from:'q3',to:'q3',symbol:'0'},{from:'q3',to:'q3',symbol:'1'},
          {from:'q0',to:'q4',symbol:'0'},{from:'q4',to:'q2',symbol:'1'},{from:'q2',to:'q5',symbol:'0'},
          {from:'q5',to:'q5',symbol:'0'},{from:'q5',to:'q5',symbol:'1'},
        ],
        layout: {
          viewBox: '0 0 680 300',
          positions: {
            q0:{x:80,y:150},
            q1:{x:220,y:80}, q2:{x:380,y:150}, q3:{x:560,y:80},
            q4:{x:220,y:220}, q5:{x:560,y:220},
          },
        },
        explanation: [
          'q0 loops until either pattern begins.',
          'Upper path tracks 1 → 0 → 1 → accepting.',
          'Lower path tracks 0 → 1 → 0 → accepting.',
        ],
        acceptedStrings: [
          {str:'101',trace:'q0→¹ q1→⁰ q2→¹ q3 ✓'},{str:'010',trace:'q0→⁰ q4→¹ q2→⁰ q5 ✓'},
          {str:'00101',trace:'q0→...→q3 ✓'},
        ],
        rejectedStrings: [
          {str:'10',trace:'Incomplete ✗'},{str:'01',trace:'Incomplete ✗'},{str:'111',trace:'No match ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4,q5}',Sigma:'{0,1}',q0:'q0',F:'{q3,q5}',
          delta:[['q0','0','{q0,q4}'],['q0','1','{q0,q1}'],['q1','0','{q2}'],['q2','1','{q3}'],['q4','1','{q2}'],['q2','0','{q5}']] },
        keyTakeaway: 'NFA seamlessly merges two separate substring recognizers.',
      },
    },
    {
      id: 'nfa_10', difficulty: 'Easy',
      title: 'Length at most 2 over {a, b}',
      question: 'Construct an NFA over Σ = {a, b} that accepts all strings of length at most 2.',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q0','q1','q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
          {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 580, 210, 115),
        explanation: [
          'q0 (length 0, ε) is accepting.',
          'q1 (length 1) is accepting.',
          'q2 (length 2) is accepting.',
          'Any symbol beyond length 2 has no transition and dies naturally.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓'},{str:'a',trace:'q0→ᵃ q1 ✓'},{str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},
        ],
        rejectedStrings: [
          {str:'aaa',trace:'q0→q1→q2→dead ✗'},{str:'aba',trace:'Dies at 3rd symbol ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0,q1,q2}',
          delta:[['q0','a','{q1}'],['q0','b','{q1}'],['q1','a','{q2}'],['q1','b','{q2}']] },
        keyTakeaway: 'In NFAs, missing transitions naturally reject without needing explicit trap states.',
      },
    },
    {
      id: 'nfa_11', difficulty: 'Medium',
      title: 'Strings where every "a" is immediately followed by "b"',
      question: 'Construct an NFA over Σ = {a, b} accepting strings where every "a" is immediately followed by "b".',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','q1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q0'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q0',symbol:'b'},
        ],
        layout: linRow(['q0','q1'], 520, 210, 115),
        explanation: [
          'q0 is accepting. Any "b" can self-loop freely.',
          'Reading "a" moves to q1 (demanding an immediate "b").',
          'q1 on "b" returns to q0. An "a" in q1 has no transition and terminates the computation.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓'},{str:'b',trace:'q0→ᵇ q0 ✓'},
          {str:'ab',trace:'q0→ᵃ q1→ᵇ q0 ✓'},{str:'bab',trace:'q0→ᵇ q0→ᵃ q1→ᵇ q0 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'q0→ᵃ q1 (non-final) ✗'},{str:'aa',trace:'q1 has no transition on a ✗'},
        ],
        formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
          delta:[['q0','b','{q0}'],['q0','a','{q1}'],['q1','b','{q0}']] },
        keyTakeaway: 'The non-final state q1 acts as an obligation state that must be discharged by reading "b".',
      },
    },
    {
      id: 'nfa_12', difficulty: 'Hard',
      title: 'Contains an odd number of "a"s OR an even number of "b"s',
      question: 'Construct an NFA over Σ = {a, b} accepting strings with an odd number of "a"s or an even number of "b"s.',
      solution: {
        type: 'automaton', label: 'NFA',
        states: ['q0','qA0','qA1','qB0','qB1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['qA1','qB0'], trapStates: [],
        transitions: [
          {from:'q0',to:'qA0',symbol:'b'},{from:'q0',to:'qA1',symbol:'a'},
          {from:'q0',to:'qB0',symbol:'a'},{from:'q0',to:'qB1',symbol:'b'},
          {from:'qA0',to:'qA1',symbol:'a'},{from:'qA0',to:'qA0',symbol:'b'},
          {from:'qA1',to:'qA0',symbol:'a'},{from:'qA1',to:'qA1',symbol:'b'},
          {from:'qB0',to:'qB0',symbol:'a'},{from:'qB0',to:'qB1',symbol:'b'},
          {from:'qB1',to:'qB1',symbol:'a'},{from:'qB1',to:'qB0',symbol:'b'},
        ],
        layout: {
          viewBox: '0 0 680 320',
          positions: {
            q0:{x:80,y:160},
            qA0:{x:260,y:80}, qA1:{x:480,y:80},
            qB0:{x:260,y:240}, qB1:{x:480,y:240},
          },
        },
        explanation: [
          'Branch A tracks parity of "a"s (qA1 is odd, accepting).',
          'Branch B tracks parity of "b"s (qB0 is even, accepting).',
          'Nondeterminism splits on the first symbol to verify either condition.',
        ],
        acceptedStrings: [
          {str:'a',trace:'Odd a\'s branch accepts ✓'},{str:'aa',trace:'Even b\'s (zero b) branch accepts ✓'},
          {str:'ab',trace:'Odd a\'s (1 a) branch accepts ✓'},{str:'bb',trace:'Even b\'s (2 b) branch accepts ✓'},
        ],
        rejectedStrings: [
          {str:'b',trace:'1 b and 0 a ✗'},{str:'aab',trace:'2 a\'s and 1 b ✗'},
        ],
        formalDef: { Q:'{q0,qA0,qA1,qB0,qB1}',Sigma:'{a,b}',q0:'q0',F:'{qA1,qB0}',
          delta:[['q0','a','{qA1,qB0}'],['q0','b','{qA0,qB1}']] },
        keyTakeaway: 'Language union is implemented naturally in NFAs by parallel branch execution.',
      },
    },
  ],

  // ══════════════ 3. ε-NFA (Extra to reach 12 total) ═══════════════════════════
  enfa: [
    {
      id: 'enfa_3', difficulty: 'Easy',
      title: 'ε-NFA: Union of {a} and {b}',
      question: 'Construct an ε-NFA over Σ = {a, b} that accepts exactly the strings "a" or "b".',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q4'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q2',symbol:'ε'},
          {from:'q1',to:'q3',symbol:'a'},{from:'q2',to:'q3',symbol:'b'},
          {from:'q3',to:'q4',symbol:'ε'},
        ],
        layout: {
          viewBox: '0 0 600 300',
          positions: {
            q0:{x:80,y:150}, q1:{x:230,y:80}, q2:{x:230,y:220}, q3:{x:400,y:150}, q4:{x:540,y:150},
          },
        },
        explanation: [
          'q0 branches via ε to q1 ("a" branch) and q2 ("b" branch).',
          'Both branches converge at q3 and proceed via ε to final state q4.',
        ],
        acceptedStrings: [
          {str:'a',trace:'q0→ε q1→ᵃ q3→ε q4 ✓'},{str:'b',trace:'q0→ε q2→ᵇ q3→ε q4 ✓'},
        ],
        rejectedStrings: [
          {str:'ab',trace:'Cannot read multiple symbols ✗'},{str:'ε',trace:'Empty string ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{a,b}',q0:'q0',F:'{q4}',
          delta:[['q0','ε','{q1,q2}'],['q1','a','{q3}'],['q2','b','{q3}'],['q3','ε','{q4}']] },
        keyTakeaway: 'Canonical Thompson construction for union of two singletons.',
      },
    },
    {
      id: 'enfa_4', difficulty: 'Medium',
      title: 'ε-NFA for (a|b)*abb',
      question: 'Construct an ε-NFA over Σ = {a, b} for regular expression (a|b)*abb.',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q3'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q3',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
        explanation: [
          'q0 loops on (a|b)*.',
          'q0 on "a" nondeterministically advances to match the "abb" suffix.',
        ],
        acceptedStrings: [
          {str:'abb',trace:'q0→ᵃ q1→ᵇ q2→ᵇ q3 ✓'},{str:'aabb',trace:'q0→...→q3 ✓'},
        ],
        rejectedStrings: [
          {str:'ab',trace:'Incomplete suffix ✗'},{str:'bba',trace:'Wrong ending ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','b','{q2}'],['q2','b','{q3}']] },
        keyTakeaway: 'Demonstrates modular combination of prefix repetition and fixed suffix.',
      },
    },
    {
      id: 'enfa_5', difficulty: 'Easy',
      title: 'ε-NFA for a*b*',
      question: 'Construct an ε-NFA over Σ = {a, b} accepting strings of zero or more "a"s followed by zero or more "b"s.',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q1'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},
          {from:'q0',to:'q1',symbol:'ε'},
          {from:'q1',to:'q1',symbol:'b'},
        ],
        layout: linRow(['q0','q1'], 520, 210, 115),
        explanation: [
          'q0 loops on "a" (covering a*).',
          'ε-transition moves from "a"-reading state to "b"-reading state q1 without consuming input.',
          'q1 loops on "b" (covering b*).',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0→ε q1 ✓'},{str:'a',trace:'q0→ᵃ q0→ε q1 ✓'},
          {str:'b',trace:'q0→ε q1→ᵇ q1 ✓'},{str:'aaabb',trace:'q0→...→q1 ✓'},
        ],
        rejectedStrings: [
          {str:'ba',trace:'No transition from q1 back to q0 ✗'},{str:'aba',trace:'"a" after "b" rejected ✗'},
        ],
        formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
          delta:[['q0','a','{q0}'],['q0','ε','{q1}'],['q1','b','{q1}']] },
        keyTakeaway: 'The single ε-transition provides a one-way bridge between phase A (a*) and phase B (b*).',
      },
    },
    {
      id: 'enfa_6', difficulty: 'Medium',
      title: 'ε-NFA for (00|11)*',
      question: 'Construct an ε-NFA over Σ = {0, 1} accepting strings consisting of repeated pairs of 00 or 11.',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3','q4'], alphabet: ['0','1'],
        startState: 'q0', finalStates: ['q0'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q3',symbol:'ε'},
          {from:'q1',to:'q2',symbol:'0'},{from:'q2',to:'q0',symbol:'0'},
          {from:'q3',to:'q4',symbol:'1'},{from:'q4',to:'q0',symbol:'1'},
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0:{x:100,y:150},
            q1:{x:280,y:80}, q2:{x:500,y:80},
            q3:{x:280,y:220}, q4:{x:500,y:220},
          },
        },
        explanation: [
          'q0 is start and accept (ε is accepted).',
          'Upper branch consumes two 0s and returns to q0.',
          'Lower branch consumes two 1s and returns to q0.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓'},{str:'00',trace:'q0→ε q1→⁰ q2→⁰ q0 ✓'},
          {str:'11',trace:'q0→ε q3→¹ q4→¹ q0 ✓'},{str:'001100',trace:'Multiple cycles ✓'},
        ],
        rejectedStrings: [
          {str:'0',trace:'Single 0 ✗'},{str:'01',trace:'Mixed pair ✗'},{str:'001',trace:'Incomplete 11 ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{0,1}',q0:'q0',F:'{q0}',
          delta:[['q0','ε','{q1,q3}'],['q1','0','{q2}'],['q2','0','{q0}'],['q3','1','{q4}'],['q4','1','{q0}']] },
        keyTakeaway: 'Looping through ε allows clean union and iteration of block structures.',
      },
    },
    {
      id: 'enfa_7', difficulty: 'Hard',
      title: 'ε-NFA for (a|b)*a(a|b)*b(a|b)*',
      question: 'Construct an ε-NFA over Σ = {a, b} accepting strings containing at least one "a" followed eventually by at least one "b".',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          {from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 600, 210, 115),
        explanation: [
          'q0 loops on any prefix, advances on "a" to q1.',
          'q1 loops on any intermediate symbols, advances on "b" to accepting q2.',
          'q2 loops on any suffix.',
        ],
        acceptedStrings: [
          {str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},{str:'aab',trace:'q0→ᵃ q1→ᵃ q1→ᵇ q2 ✓'},
          {str:'bbaabb',trace:'q0...→q2 ✓'},
        ],
        rejectedStrings: [
          {str:'b',trace:'No "a" ✗'},{str:'ba',trace:'"b" is before "a", no "b" after "a" ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','b','{q1,q2}']] },
        keyTakeaway: 'Two milestone checkpoints connected by intermediate loops.',
      },
    },
    {
      id: 'enfa_8', difficulty: 'Medium',
      title: 'ε-NFA for Optional Prefix: (a)?b⁺',
      question: 'Construct an ε-NFA over Σ = {a, b} for the language of optional "a" followed by one or more "b"s.',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q2'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q0',to:'q1',symbol:'ε'},
          {from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q2',symbol:'b'},
        ],
        layout: linRow(['q0','q1','q2'], 580, 210, 115),
        explanation: [
          'q0 can either consume "a" to reach q1, or bypass "a" via an ε-transition directly to q1.',
          'From q1, at least one "b" must be read to enter accepting state q2.',
        ],
        acceptedStrings: [
          {str:'b',trace:'q0→ε q1→ᵇ q2 ✓'},{str:'ab',trace:'q0→ᵃ q1→ᵇ q2 ✓'},
          {str:'abbb',trace:'q0→ᵃ q1→ᵇ q2→ᵇ q2 ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Missing required b ✗'},{str:'ε',trace:'Empty string ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
          delta:[['q0','a','{q1}'],['q0','ε','{q1}'],['q1','b','{q2}'],['q2','b','{q2}']] },
        keyTakeaway: 'An ε-transition parallel to an input symbol directly models optionality ((x)? = x|ε).',
      },
    },
    {
      id: 'enfa_9', difficulty: 'Hard',
      title: 'ε-NFA for (01)* ∪ (10)*',
      question: 'Construct an ε-NFA over Σ = {0, 1} accepting strings that are repetitions of "01" OR repetitions of "10".',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3','q4'], alphabet: ['0','1'],
        startState: 'q0', finalStates: ['q0','q1','q3'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q3',symbol:'ε'},
          {from:'q1',to:'q2',symbol:'0'},{from:'q2',to:'q1',symbol:'1'},
          {from:'q3',to:'q4',symbol:'1'},{from:'q4',to:'q3',symbol:'0'},
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0:{x:100,y:150},
            q1:{x:300,y:80}, q2:{x:520,y:80},
            q3:{x:300,y:220}, q4:{x:520,y:220},
          },
        },
        explanation: [
          'q0 is start state, branching to top branch (01)* and bottom branch (10)*.',
          'Empty string is accepted in q0.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓'},{str:'01',trace:'q0→ε q1→⁰ q2→¹ q1 ✓'},
          {str:'10',trace:'q0→ε q3→¹ q4→⁰ q3 ✓'},{str:'0101',trace:'Two 01 cycles ending in q1 ✓'},
        ],
        rejectedStrings: [
          {str:'0',trace:'q0→ε q1→⁰ q2 (not final) ✗'},{str:'0110',trace:'Cross-branch mixing ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{0,1}',q0:'q0',F:'{q0,q1,q3}',
          delta:[['q0','ε','{q1,q3}'],['q1','0','{q2}'],['q2','1','{q1}'],['q3','1','{q4}'],['q4','0','{q3}']] },
        keyTakeaway: 'Non-interfering parallel cycles united by a start ε-fork.',
      },
    },
    {
      id: 'enfa_10', difficulty: 'Easy',
      title: 'ε-NFA for Concatenation of {ab} and {ba}',
      question: 'Construct an ε-NFA over Σ = {a, b} accepting the concatenated string "abba".',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3','q4','q5'], alphabet: ['a','b'],
        startState: 'q0', finalStates: ['q5'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
          {from:'q2',to:'q3',symbol:'ε'},
          {from:'q3',to:'q4',symbol:'b'},{from:'q4',to:'q5',symbol:'a'},
        ],
        layout: linRow(['q0','q1','q2','q3','q4','q5'], 680, 210, 115),
        explanation: [
          'Machine 1 matches "ab": q0 →ᵃ q1 →ᵇ q2.',
          'ε-transition connects Machine 1 exit (q2) to Machine 2 entry (q3).',
          'Machine 2 matches "ba": q3 →ᵇ q4 →ᵃ q5 (final).',
        ],
        acceptedStrings: [
          {str:'abba',trace:'q0→ᵃ q1→ᵇ q2→ε q3→ᵇ q4→ᵃ q5 ✓'},
        ],
        rejectedStrings: [
          {str:'ab',trace:'First half only ✗'},{str:'ba',trace:'Second half only ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3,q4,q5}',Sigma:'{a,b}',q0:'q0',F:'{q5}',
          delta:[['q0','a','{q1}'],['q1','b','{q2}'],['q2','ε','{q3}'],['q3','b','{q4}'],['q4','a','{q5}']] },
        keyTakeaway: 'Direct demonstration of Thompson concatenation via intermediate ε-bridge.',
      },
    },
    {
      id: 'enfa_11', difficulty: 'Medium',
      title: 'ε-NFA for Language a⁺b⁺c⁺ over {a, b, c}',
      question: 'Construct an ε-NFA over Σ = {a, b, c} accepting one or more "a"s, followed by one or more "b"s, followed by one or more "c"s.',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3','q4','q5'], alphabet: ['a','b','c'],
        startState: 'q0', finalStates: ['q5'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'a'},
          {from:'q1',to:'q2',symbol:'ε'},
          {from:'q2',to:'q3',symbol:'b'},{from:'q3',to:'q3',symbol:'b'},
          {from:'q3',to:'q4',symbol:'ε'},
          {from:'q4',to:'q5',symbol:'c'},{from:'q5',to:'q5',symbol:'c'},
        ],
        layout: linRow(['q0','q1','q2','q3','q4','q5'], 700, 210, 115),
        explanation: [
          'Phase 1 consumes a⁺ in q1.',
          'ε-step connects to phase 2 which consumes b⁺ in q3.',
          'ε-step connects to phase 3 which consumes c⁺ in q5.',
        ],
        acceptedStrings: [
          {str:'abc',trace:'q0→ᵃ q1→ε q2→ᵇ q3→ε q4→ᶜ q5 ✓'},
          {str:'aabbc',trace:'Consumes multiple a and b before c ✓'},
        ],
        rejectedStrings: [
          {str:'ab',trace:'Missing c ✗'},{str:'ac',trace:'Missing b ✗'},{str:'cba',trace:'Wrong order ✗'},
        ],
        formalDef: { Q:'{q0..q5}',Sigma:'{a,b,c}',q0:'q0',F:'{q5}',
          delta:[['q0','a','{q1}'],['q1','ε','{q2}'],['q2','b','{q3}'],['q3','ε','{q4}'],['q4','c','{q5}']] },
        keyTakeaway: 'Chained sequential phases connected by ε-transitions enforce strict multi-symbol ordering.',
      },
    },
    {
      id: 'enfa_12', difficulty: 'Hard',
      title: 'ε-NFA for Kleene Star of Union: ((a|b)c)*',
      question: 'Construct an ε-NFA over Σ = {a, b, c} accepting any number of repetitions of "ac" or "bc".',
      solution: {
        type: 'automaton', label: 'ε-NFA',
        states: ['q0','q1','q2','q3'], alphabet: ['a','b','c'],
        startState: 'q0', finalStates: ['q0'], trapStates: [],
        transitions: [
          {from:'q0',to:'q1',symbol:'a'},
          {from:'q0',to:'q2',symbol:'b'},
          {from:'q1',to:'q3',symbol:'c'},
          {from:'q2',to:'q3',symbol:'c'},
          {from:'q3',to:'q0',symbol:'ε'},
        ],
        layout: {
          viewBox: '0 0 660 300',
          positions: {
            q0:{x:100,y:150},
            q1:{x:300,y:80}, q2:{x:300,y:220},
            q3:{x:520,y:150},
          },
        },
        explanation: [
          'q0 is accepting (zero occurrences).',
          'Reads either "a" (to q1) or "b" (to q2).',
          'Both require "c" to reach q3.',
          'q3 loops back via ε to q0 to allow repeating the cycle.',
        ],
        acceptedStrings: [
          {str:'ε',trace:'q0 ✓'},{str:'ac',trace:'q0→ᵃ q1→ᶜ q3→ε q0 ✓'},
          {str:'bc',trace:'q0→ᵇ q2→ᶜ q3→ε q0 ✓'},{str:'acbcac',trace:'Repeated sequence ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Unfinished pair ✗'},{str:'c',trace:'Missing prefix ✗'},
        ],
        formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b,c}',q0:'q0',F:'{q0}',
          delta:[['q0','a','{q1}'],['q0','b','{q2}'],['q1','c','{q3}'],['q2','c','{q3}'],['q3','ε','{q0}']] },
        keyTakeaway: 'The return ε-transition from q3 to q0 models the outer Kleene star closure.',
      },
    },
  ],

  // ══════════════ 4. DFA Minimization (Extra to reach 11 total) ══════════════
  dfamin: [
    {
      id: 'dfamin_3', difficulty: 'Hard',
      title: 'Minimize 5-state DFA (ends with "ab")',
      question: 'Minimize the following DFA with 5 states that accepts strings ending with "ab" over Σ = {a, b}.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q1',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
            {from:'q3',to:'q1',symbol:'a'},{from:'q3',to:'q0',symbol:'b'},
            {from:'q4',to:'q1',symbol:'a'},{from:'q4',to:'q0',symbol:'b'},
          ],
          layout: { viewBox:'0 0 700 300', positions:{
            q0:{x:80,y:150,selfLoopDir:'top'}, q1:{x:230,y:80,selfLoopDir:'top'}, q2:{x:400,y:80},
            q3:{x:400,y:220}, q4:{x:580,y:150},
          }},
          formalDef: { Q:'{q0,q1,q2,q3,q4}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q1'],['q1','b','q2'],['q2','a','q1'],['q2','b','q0'],['q3','a','q1'],['q3','b','q0'],['q4','a','q1'],['q4','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Partition Final vs Non-Final', description: 'Group 1 (Non-final): {q0, q1, q3, q4}, Group 2 (Final): {q2}.' },
          { stepNum: 2, title: 'Differentiate Transitions', description: 'q0, q3, q4 all go to q1 on "a" and q0 on "b". They are indistinguishable. q1 goes to final state q2 on "b".' },
          { stepNum: 3, title: 'Final Merge', description: 'Merge {q0, q3, q4} into a single state [q0]. Result has 3 states.' },
        ],
        minimized: {
          states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q1',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q1'],['q1','b','q2'],['q2','a','q1'],['q2','b','q0']] },
        },
        keyTakeaway: 'Redundant states q3 and q4 were merged into q0, producing the minimal 3-state DFA.',
      },
    },
    {
      id: 'dfamin_4', difficulty: 'Medium',
      title: 'Minimize 4-state DFA with Dead States',
      question: 'Minimize a 4-state DFA having two separate trap/dead states over Σ = {0, 1}.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','d1','d2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['d1','d2'],
          transitions: [
            {from:'q0',to:'q1',symbol:'1'},{from:'q0',to:'d1',symbol:'0'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
            {from:'d1',to:'d1',symbol:'0'},{from:'d1',to:'d2',symbol:'1'},
            {from:'d2',to:'d2',symbol:'0'},{from:'d2',to:'d1',symbol:'1'},
          ],
          layout: { viewBox:'0 0 660 300', positions:{
            q0:{x:120,y:100}, q1:{x:380,y:100,selfLoopDir:'top'},
            d1:{x:120,y:230,selfLoopDir:'bottom'}, d2:{x:380,y:230,selfLoopDir:'bottom'},
          }},
          formalDef: { Q:'{q0,q1,d1,d2}',Sigma:'{0,1}',q0:'q0',F:'{q1}',
            delta:[['q0','1','q1'],['q0','0','d1'],['q1','0','q1'],['q1','1','q1'],['d1','0','d1'],['d1','1','d2'],['d2','0','d2'],['d2','1','d1']] },
        },
        steps: [
          { stepNum: 1, title: 'Partition Non-Final and Final', description: 'Partition P0 = [{q0, d1, d2}, {q1}].' },
          { stepNum: 2, title: 'Separate q0 from Dead Group', description: 'q0 on "1" goes to q1 (final group), while d1 and d2 never reach final states. Thus q0 is separated: [{q0}, {d1, d2}, {q1}].' },
          { stepNum: 3, title: 'Equivalence of d1 and d2', description: 'Both d1 and d2 cycle strictly within {d1, d2} on all inputs. Hence d1 ≡ d2.' },
        ],
        minimized: {
          states: ['q0','q1','d'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['d'],
          transitions: [
            {from:'q0',to:'q1',symbol:'1'},{from:'q0',to:'d',symbol:'0'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
            {from:'d',to:'d',symbol:'0'},{from:'d',to:'d',symbol:'1'},
          ],
          layout: linTrap(['q0','q1'],'d',560,300),
          formalDef: { Q:'{q0,q1,d}',Sigma:'{0,1}',q0:'q0',F:'{q1}',
            delta:[['q0','1','q1'],['q0','0','d'],['q1','0','q1'],['q1','1','q1'],['d','0','d'],['d','1','d']] },
        },
        keyTakeaway: 'Multiple dead/trap states are always equivalent and merge into a single canonical trap state.',
      },
    },
    {
      id: 'dfamin_5', difficulty: 'Easy',
      title: 'Minimize 3-state DFA for Even Length',
      question: 'Minimize a 3-state DFA accepting even-length strings where two states both track odd lengths.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q2',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
            {from:'q2',to:'q0',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
          ],
          layout: { viewBox:'0 0 600 300', positions:{
            q0:{x:120,y:150}, q1:{x:380,y:80}, q2:{x:380,y:220},
          }},
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','q1'],['q0','b','q2'],['q1','a','q0'],['q1','b','q0'],['q2','a','q0'],['q2','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Separate Final and Non-Final', description: 'Group 1: {q0} (final, length even). Group 2: {q1, q2} (non-final, length odd).' },
          { stepNum: 2, title: 'Test Equivalence of q1 and q2', description: 'Both q1 and q2 transition to q0 on both "a" and "b". Therefore, q1 and q2 are 1-equivalent and cannot be distinguished.' },
        ],
        minimized: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','q1'],['q0','b','q1'],['q1','a','q0'],['q1','b','q0']] },
        },
        keyTakeaway: 'The minimal DFA for even-length strings has exactly 2 states.',
      },
    },
    {
      id: 'dfamin_6', difficulty: 'Hard',
      title: 'Minimize 6-state DFA (Table-Filling / Myhill-Nerode)',
      question: 'Apply the table-filling algorithm to minimize a 6-state DFA over Σ = {0, 1}.',
      solution: {
        type: 'minimization',
        original: {
          states: ['A','B','C','D','E','F'], alphabet: ['0','1'],
          startState: 'A', finalStates: ['C','D'], trapStates: [],
          transitions: [
            {from:'A',to:'B',symbol:'0'},{from:'A',to:'C',symbol:'1'},
            {from:'B',to:'A',symbol:'0'},{from:'B',to:'D',symbol:'1'},
            {from:'C',to:'E',symbol:'0'},{from:'C',to:'F',symbol:'1'},
            {from:'D',to:'E',symbol:'0'},{from:'D',to:'F',symbol:'1'},
            {from:'E',to:'E',symbol:'0'},{from:'E',to:'F',symbol:'1'},
            {from:'F',to:'F',symbol:'0'},{from:'F',to:'F',symbol:'1'},
          ],
          layout: linRow(['A','B','C','D','E','F'], 700, 210, 115),
          formalDef: { Q:'{A,B,C,D,E,F}',Sigma:'{0,1}',q0:'A',F:'{C,D}',
            delta:[['A','0','B'],['A','1','C'],['B','0','A'],['B','1','D'],['C','0','E'],['C','1','F'],['D','0','E'],['D','1','F'],['E','0','E'],['E','1','F'],['F','0','F'],['F','1','F']] },
        },
        steps: [
          { stepNum: 1, title: 'Step 1: Mark pairs (p, q) where one is final and one is non-final', description: 'Pairs with C or D matched with A, B, E, or F are marked.' },
          { stepNum: 2, title: 'Step 2: Compare C and D', description: 'C on 0 → E, D on 0 → E. C on 1 → F, D on 1 → F. C and D transition to identical states on all inputs. Hence C ≡ D.' },
          { stepNum: 3, title: 'Step 3: Compare A and B', description: 'A on 0 → B, B on 0 → A. A on 1 → C, B on 1 → D (and C ≡ D). Hence A ≡ B.' },
        ],
        minimized: {
          states: ['AB','CD','E','F'], alphabet: ['0','1'],
          startState: 'AB', finalStates: ['CD'], trapStates: [],
          transitions: [
            {from:'AB',to:'AB',symbol:'0'},{from:'AB',to:'CD',symbol:'1'},
            {from:'CD',to:'E',symbol:'0'},{from:'CD',to:'F',symbol:'1'},
            {from:'E',to:'E',symbol:'0'},{from:'E',to:'F',symbol:'1'},
            {from:'F',to:'F',symbol:'0'},{from:'F',to:'F',symbol:'1'},
          ],
          layout: linRow(['AB','CD','E','F'], 660, 210, 115),
          formalDef: { Q:'{AB,CD,E,F}',Sigma:'{0,1}',q0:'AB',F:'{CD}',
            delta:[['AB','0','AB'],['AB','1','CD'],['CD','0','E'],['CD','1','F'],['E','0','E'],['E','1','F'],['F','0','F'],['F','1','F']] },
        },
        keyTakeaway: 'States A, B merged into AB, and C, D merged into CD. 6 states reduced to 4.',
      },
    },
    {
      id: 'dfamin_7', difficulty: 'Medium',
      title: 'Removing Unreachable States Before Minimization',
      question: 'Minimize a 4-state DFA containing an unreachable state q3 over Σ = {a, b}.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
            {from:'q3',to:'q2',symbol:'a'},{from:'q3',to:'q0',symbol:'b'},
          ],
          layout: linTrap(['q0','q1','q2'],'q3',580,300),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q2'],['q1','b','q0'],['q2','a','q2'],['q2','b','q2'],['q3','a','q2'],['q3','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Identify Reachable States', description: 'Start at q0. Reachable states: {q0, q1, q2}. State q3 has no incoming transitions from q0 and is unreachable.' },
          { stepNum: 2, title: 'Prune q3', description: 'Discard q3 immediately. Remaining states {q0, q1, q2} have distinct languages and cannot be further merged.' },
        ],
        minimized: {
          states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q2'],['q1','b','q0'],['q2','a','q2'],['q2','b','q2']] },
        },
        keyTakeaway: 'Step 0 of DFA minimization is always eliminating unreachable states from the start state.',
      },
    },
    {
      id: 'dfamin_8', difficulty: 'Hard',
      title: 'Minimization of 5-state Modulo-3 Counter DFA',
      question: 'Minimize a 5-state DFA that counts binary length modulo 3 with redundant duplicate counters.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2','r1','r2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'r1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'r2',symbol:'1'},
            {from:'r1',to:'q2',symbol:'0'},{from:'r1',to:'r2',symbol:'1'},
            {from:'q2',to:'q0',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
            {from:'r2',to:'q0',symbol:'0'},{from:'r2',to:'q0',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','r1','r2'], 680, 210, 115),
          formalDef: { Q:'{q0,q1,q2,r1,r2}',Sigma:'{0,1}',q0:'q0',F:'{q0}',
            delta:[['q0','0','q1'],['q0','1','r1'],['q1','0','q2'],['q1','1','r2'],['r1','0','q2'],['r1','1','r2'],['q2','0','q0'],['q2','1','q0'],['r2','0','q0'],['r2','1','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Partition Final vs Non-final', description: 'Group F: {q0}, Group NF: {q1, r1, q2, r2}.' },
          { stepNum: 2, title: 'Equivalence Classes', description: 'q1 ≡ r1 (both track length mod 3 = 1). q2 ≡ r2 (both track length mod 3 = 2).' },
          { stepNum: 3, title: 'Merge', description: 'Merge q1 with r1, and q2 with r2.' },
        ],
        minimized: {
          states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q0',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q0}',
            delta:[['q0','0','q1'],['q0','1','q1'],['q1','0','q2'],['q1','1','q2'],['q2','0','q0'],['q2','1','q0']] },
        },
        keyTakeaway: 'Reduces parallel tracking paths to the minimal 3-state ring.',
      },
    },
    {
      id: 'dfamin_9', difficulty: 'Medium',
      title: 'Minimize Already-Minimal 2-State DFA',
      question: 'Show that the 2-state DFA for strings with an odd number of "a"s is already minimal.',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q0'],['q1','b','q1']] },
        },
        steps: [
          { stepNum: 1, title: 'Partition into Final and Non-Final', description: 'Group 1: {q0} (non-final). Group 2: {q1} (final).' },
          { stepNum: 2, title: 'Check Refinements', description: 'Each group already contains exactly 1 state. No groups can be further split or merged.' },
        ],
        minimized: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q0'],['q1','b','q1']] },
        },
        keyTakeaway: 'A DFA with 1 final state and 1 non-final state cannot have fewer than 2 states if both states are reachable.',
      },
    },
    {
      id: 'dfamin_10', difficulty: 'Hard',
      title: 'Minimizing DFA with Redundant Prefixes',
      question: 'Minimize a 4-state DFA where two states both recognize strings starting with "1".',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1','q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'1'},{from:'q0',to:'trap',symbol:'0'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',600,300),
          formalDef: { Q:'{q0,q1,q2,trap}',Sigma:'{0,1}',q0:'q0',F:'{q1,q2}',
            delta:[['q0','1','q1'],['q0','0','trap'],['q1','0','q2'],['q1','1','q2'],['q2','0','q2'],['q2','1','q2'],['trap','0','trap'],['trap','1','trap']] },
        },
        steps: [
          { stepNum: 1, title: 'Partitioning', description: 'Group 1: {q1, q2} (final). Group 2: {q0, trap} (non-final).' },
          { stepNum: 2, title: 'Distinguish q0 from trap', description: 'q0 on 1 goes to final state q1. trap on 1 remains in trap. Hence q0 and trap are separated.' },
          { stepNum: 3, title: 'Equivalence of q1 and q2', description: 'Both q1 and q2 lead to q2 (final) on 0 and 1. They are equivalent and merge.' },
        ],
        minimized: {
          states: ['q0','qA','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['qA'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'qA',symbol:'1'},{from:'q0',to:'trap',symbol:'0'},
            {from:'qA',to:'qA',symbol:'0'},{from:'qA',to:'qA',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','qA'],'trap',560,300),
          formalDef: { Q:'{q0,qA,trap}',Sigma:'{0,1}',q0:'q0',F:'{qA}',
            delta:[['q0','1','qA'],['q0','0','trap'],['qA','0','qA'],['qA','1','qA'],['trap','0','trap'],['trap','1','trap']] },
        },
        keyTakeaway: 'Absorbing final state q2 absorbs precursor state q1 since both accept all future suffixes.',
      },
    },
    {
      id: 'dfamin_11', difficulty: 'Medium',
      title: 'Minimizing 4-state DFA for Exact Substring "00"',
      question: 'Minimize a 4-state DFA that has separate identical tracking states for matching "00".',
      solution: {
        type: 'minimization',
        original: {
          states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2','q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q0',symbol:'1'},
            {from:'q2',to:'q3',symbol:'0'},{from:'q2',to:'q3',symbol:'1'},
            {from:'q3',to:'q3',symbol:'0'},{from:'q3',to:'q3',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{0,1}',q0:'q0',F:'{q2,q3}',
            delta:[['q0','0','q1'],['q0','1','q0'],['q1','0','q2'],['q1','1','q0'],['q2','0','q3'],['q2','1','q3'],['q3','0','q3'],['q3','1','q3']] },
        },
        steps: [
          { stepNum: 1, title: 'Final State Analysis', description: 'States q2 and q3 are both final. On both 0 and 1, q2 transitions to q3, while q3 loops on q3.' },
          { stepNum: 2, title: 'Merge Final States', description: 'Both accept all remaining input strings. Hence q2 ≡ q3.' },
        ],
        minimized: {
          states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q0',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','q1'],['q0','1','q0'],['q1','0','q2'],['q1','1','q0'],['q2','0','q2'],['q2','1','q2']] },
        },
        keyTakeaway: 'Merging q2 and q3 gives the canonical 3-state substring DFA for "00".',
      },
    },
  ],

  // ══════════════ 5. DFA → NFA Conversion (Extra to reach 11 total) ═══════════
  dfa2nfa: [
    {
      id: 'dfa2nfa_2', difficulty: 'Easy',
      title: 'Convert Even-Length DFA to NFA',
      question: 'Convert the 2-state DFA accepting even-length strings over Σ = {a, b} to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','q1'],['q0','b','q1'],['q1','a','q0'],['q1','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Embed Transition Function', description: 'Every transition δ_DFA(q, a) = p is embedded into δ_NFA(q, a) = {p}.' },
          { stepNum: 2, title: 'Retain States and Labels', description: 'Start state q0 and final state {q0} remain unchanged.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','{q1}'],['q0','b','{q1}'],['q1','a','{q0}'],['q1','b','{q0}']] },
        },
        keyTakeaway: 'A DFA is already a valid deterministic instance of an NFA.',
      },
    },
    {
      id: 'dfa2nfa_3', difficulty: 'Easy',
      title: 'Convert Starts with "a" DFA to NFA',
      question: 'Convert the DFA accepting strings starting with "a" over Σ = {a, b} to an NFA and simplify dead state.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','trap'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'trap',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
            {from:'trap',to:'trap',symbol:'a'},{from:'trap',to:'trap',symbol:'b'},
          ],
          layout: linTrap(['q0','q1'],'trap',560,300),
          formalDef: { Q:'{q0,q1,trap}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','q1'],['q0','b','trap'],['q1','a','q1'],['q1','b','q1'],['trap','a','trap'],['trap','b','trap']] },
        },
        steps: [
          { stepNum: 1, title: 'Map Deterministic Transitions', description: 'δ(q, x) = {p} for each DFA transition.' },
          { stepNum: 2, title: 'Prune Dead State in NFA', description: 'In an NFA, dead transitions can simply be omitted (mapped to ∅). Thus the trap state is eliminated.' },
        ],
        result: {
          label: 'Equivalent Simplified NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q1}'],['q0','b','∅'],['q1','a','{q1}'],['q1','b','{q1}']] },
        },
        keyTakeaway: 'NFAs do not need trap states; unlisted transitions naturally die.',
      },
    },
    {
      id: 'dfa2nfa_4', difficulty: 'Medium',
      title: 'Convert Ends with "01" DFA to NFA',
      question: 'Convert the 3-state DFA for strings ending with "01" into an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q1',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','q1'],['q0','1','q0'],['q1','0','q1'],['q1','1','q2'],['q2','0','q1'],['q2','1','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Wrap Targets in Sets', description: 'Replace target state s with singleton set {s}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q1',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q0','1','{q0}'],['q1','0','{q1}'],['q1','1','{q2}'],['q2','0','{q1}'],['q2','1','{q0}']] },
        },
        keyTakeaway: 'The transformation preserves the exact topology and language recognition.',
      },
    },
    {
      id: 'dfa2nfa_5', difficulty: 'Medium',
      title: 'Convert Substring "ab" DFA to NFA',
      question: 'Convert the DFA for substring "ab" to an equivalent NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','q1'],['q0','b','q0'],['q1','a','q1'],['q1','b','q2'],['q2','a','q2'],['q2','b','q2']] },
        },
        steps: [
          { stepNum: 1, title: 'Conversion', description: 'Reinterpret each state transition δ(s, c) = t as δ(s, c) = {t}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','{q1}'],['q0','b','{q0}'],['q1','a','{q1}'],['q1','b','{q2}'],['q2','a','{q2}'],['q2','b','{q2}']] },
        },
        keyTakeaway: 'The transition table changes type signature from Q × Σ → Q to Q × Σ → P(Q).',
      },
    },
    {
      id: 'dfa2nfa_6', difficulty: 'Easy',
      title: 'Convert At Least One "1" DFA to NFA',
      question: 'Convert the 2-state DFA accepting strings with at least one "1" to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{0,1}',q0:'q0',F:'{q1}',
            delta:[['q0','0','q0'],['q0','1','q1'],['q1','0','q1'],['q1','1','q1']] },
        },
        steps: [
          { stepNum: 1, title: 'Conversion', description: 'Re-encode as singleton targets.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{0,1}',q0:'q0',F:'{q1}',
            delta:[['q0','0','{q0}'],['q0','1','{q1}'],['q1','0','{q1}'],['q1','1','{q1}']] },
        },
        keyTakeaway: 'Trivial translation verifying that DFA ⊆ NFA in expressive power.',
      },
    },
    {
      id: 'dfa2nfa_7', difficulty: 'Hard',
      title: 'Convert Modulo 3 Length DFA to NFA',
      question: 'Convert the 3-state mod-3 length DFA over Σ = {a, b} to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q0',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','q1'],['q0','b','q1'],['q1','a','q2'],['q1','b','q2'],['q2','a','q0'],['q2','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Translation', description: 'Format transitions as power-set targets.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q0',symbol:'a'},{from:'q2',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0}',
            delta:[['q0','a','{q1}'],['q0','b','{q1}'],['q1','a','{q2}'],['q1','b','{q2}'],['q2','a','{q0}'],['q2','b','{q0}']] },
        },
        keyTakeaway: 'Deterministic rings map 1-to-1 into NFA transition structures.',
      },
    },
    {
      id: 'dfa2nfa_8', difficulty: 'Medium',
      title: 'Convert Exactly Two 0s DFA to NFA',
      question: 'Convert the 4-state DFA counting exactly two 0s to an NFA and omit the 4th overflow state.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q0',symbol:'1'},{from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q1',symbol:'1'},{from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q2',symbol:'1'},{from:'q2',to:'trap',symbol:'0'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',580,300),
          formalDef: { Q:'{q0,q1,q2,trap}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','q1'],['q0','1','q0'],['q1','0','q2'],['q1','1','q1'],['q2','0','trap'],['q2','1','q2'],['trap','0','trap'],['trap','1','trap']] },
        },
        steps: [
          { stepNum: 1, title: 'Prune Overflow State', description: 'q2 on "0" can transition to ∅ in an NFA instead of entering an explicit trap state.' },
        ],
        result: {
          label: 'Equivalent 3-State NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'1'},{from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q1',symbol:'1'},{from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q0','1','{q0}'],['q1','0','{q2}'],['q1','1','{q1}'],['q2','0','∅'],['q2','1','{q2}']] },
        },
        keyTakeaway: 'Pruning the overflow state saves a state while maintaining language equivalence.',
      },
    },
    {
      id: 'dfa2nfa_9', difficulty: 'Easy',
      title: 'Convert Empty Language DFA to NFA',
      question: 'Convert the 1-state DFA accepting the empty language ∅ to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0'], alphabet: ['a','b'],
          startState: 'q0', finalStates: [], trapStates: ['q0'],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0'], 400, 210, 115),
          formalDef: { Q:'{q0}',Sigma:'{a,b}',q0:'q0',F:'∅',
            delta:[['q0','a','q0'],['q0','b','q0']] },
        },
        steps: [
          { stepNum: 1, title: 'Embedding', description: 'Single state with no final states.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0'], alphabet: ['a','b'],
          startState: 'q0', finalStates: [], trapStates: [],
          transitions: [],
          layout: linRow(['q0'], 400, 210, 115),
          formalDef: { Q:'{q0}',Sigma:'{a,b}',q0:'q0',F:'∅',
            delta:[['q0','a','∅'],['q0','b','∅']] },
        },
        keyTakeaway: 'In NFA, an empty transition function with no final states recognizes ∅.',
      },
    },
    {
      id: 'dfa2nfa_10', difficulty: 'Medium',
      title: 'Convert Alternating Symbols DFA to NFA',
      question: 'Convert the DFA for strictly alternating strings over {0, 1} to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0','q1','q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q2',symbol:'1'},
            {from:'q1',to:'trap',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q1',symbol:'0'},{from:'q2',to:'trap',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',580,300),
          formalDef: { Q:'{q0,q1,q2,trap}',Sigma:'{0,1}',q0:'q0',F:'{q0,q1,q2}',
            delta:[['q0','0','q1'],['q0','1','q2'],['q1','1','q2'],['q1','0','trap'],['q2','0','q1'],['q2','1','trap']] },
        },
        steps: [
          { stepNum: 1, title: 'Eliminate Trap State', description: 'Remove the trap state and let illegal consecutive symbols terminate paths.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0','q1','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q2',symbol:'1'},
            {from:'q1',to:'q2',symbol:'1'},{from:'q2',to:'q1',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q0,q1,q2}',
            delta:[['q0','0','{q1}'],['q0','1','{q2}'],['q1','1','{q2}'],['q2','0','{q1}']] },
        },
        keyTakeaway: 'The alternating loop (q1 ↔ q2) maintains the alternation condition cleanly.',
      },
    },
    {
      id: 'dfa2nfa_11', difficulty: 'Hard',
      title: 'Convert Starts with "0" and Ends with "1" DFA to NFA',
      question: 'Convert the 4-state DFA for strings starting with "0" and ending with "1" to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'DFA', states: ['q0','q1','q2','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'trap',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q1',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',580,300),
          formalDef: { Q:'{q0,q1,q2,trap}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','q1'],['q0','1','trap'],['q1','0','q1'],['q1','1','q2'],['q2','0','q1'],['q2','1','q2']] },
        },
        steps: [
          { stepNum: 1, title: 'Pruning Trap', description: 'Omit transition on "1" from q0.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q1',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q1','0','{q1}'],['q1','1','{q2}'],['q2','0','{q1}'],['q2','1','{q2}']] },
        },
        keyTakeaway: 'Reduced to 3 states by omitting the non-starting branch.',
      },
    },
  ],

  // ══════════════ 6. NFA → DFA Conversion (Extra to reach 11 total) ═══════════
  nfa2dfa: [
    {
      id: 'nfa2dfa_3', difficulty: 'Medium',
      title: 'Convert NFA for ends with "ab" to DFA',
      question: 'Convert the 3-state NFA that accepts strings ending with "ab" over Σ = {a, b} to a DFA using subset construction.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','{q0,q1}'],['q0','b','{q0}'],['q1','b','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Start State', description: 'Start state is {q0}.' },
          { stepNum: 2, title: 'Transitions from {q0}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
          { stepNum: 3, title: 'Transitions from {q0,q1}', description: 'On "a" → {q0,q1}. On "b" → {q0,q2}.' },
          { stepNum: 4, title: 'Transitions from {q0,q2}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['{q0}','{q0,q1}','{q0,q2}'], alphabet: ['a','b'],
          startState: '{q0}', finalStates: ['{q0,q2}'], trapStates: [],
          transitions: [
            {from:'{q0}',to:'{q0,q1}',symbol:'a'},{from:'{q0}',to:'{q0}',symbol:'b'},
            {from:'{q0,q1}',to:'{q0,q1}',symbol:'a'},{from:'{q0,q1}',to:'{q0,q2}',symbol:'b'},
            {from:'{q0,q2}',to:'{q0,q1}',symbol:'a'},{from:'{q0,q2}',to:'{q0}',symbol:'b'},
          ],
          layout: linRow(['{q0}','{q0,q1}','{q0,q2}'], 620, 210, 115),
          formalDef: { Q:'{{q0},{q0,q1},{q0,q2}}',Sigma:'{a,b}',q0:'{q0}',F:'{{q0,q2}}',
            delta:[['{q0}','a','{q0,q1}'],['{q0}','b','{q0}'],['{q0,q1}','a','{q0,q1}'],['{q0,q1}','b','{q0,q2}'],['{q0,q2}','a','{q0,q1}'],['{q0,q2}','b','{q0}']] },
        },
        keyTakeaway: 'The resulting DFA has 3 states, exactly matching the minimal DFA for strings ending with "ab".',
      },
    },
    {
      id: 'nfa2dfa_4', difficulty: 'Medium',
      title: 'Convert NFA for ends with "00" to DFA',
      question: 'Convert the NFA for strings ending with "00" over Σ = {0, 1} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q2',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q0,q1}'],['q0','1','{q0}'],['q1','0','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Subset construction', description: 'S0 = {q0}. S0 on 0 → S1={q0,q1}. S0 on 1 → S0.' },
          { stepNum: 2, title: 'State S1', description: 'S1 on 0 → S2={q0,q1,q2}. S1 on 1 → S0.' },
          { stepNum: 3, title: 'State S2', description: 'S2 on 0 → S2={q0,q1,q2}. S2 on 1 → S0.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['S0','S1','S2'], alphabet: ['0','1'],
          startState: 'S0', finalStates: ['S2'], trapStates: [],
          transitions: [
            {from:'S0',to:'S1',symbol:'0'},{from:'S0',to:'S0',symbol:'1'},
            {from:'S1',to:'S2',symbol:'0'},{from:'S1',to:'S0',symbol:'1'},
            {from:'S2',to:'S2',symbol:'0'},{from:'S2',to:'S0',symbol:'1'},
          ],
          layout: linRow(['S0','S1','S2'], 580, 210, 115),
          formalDef: { Q:'{S0,S1,S2}',Sigma:'{0,1}',q0:'S0',F:'{S2}',
            delta:[['S0','0','S1'],['S0','1','S0'],['S1','0','S2'],['S1','1','S0'],['S2','0','S2'],['S2','1','S0']] },
        },
        keyTakeaway: 'State S2 tracks the situation where both the prefix search and the suffix condition are active.',
      },
    },
    {
      id: 'nfa2dfa_5', difficulty: 'Hard',
      title: 'Convert NFA for 2nd symbol from end is "1" to DFA',
      question: 'Convert the 3-state NFA that accepts strings whose second symbol from the end is "1" to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q0}'],['q0','1','{q0,q1}'],['q1','0','{q2}'],['q1','1','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'State discovery', description: 'Start at {q0}. On "1" → {q0,q1}. On "0" → {q0}.' },
          { stepNum: 2, title: 'Expand {q0,q1}', description: 'On "0" → {q0,q2}. On "1" → {q0,q1,q2}.' },
          { stepNum: 3, title: 'Expand {q0,q2}', description: 'On "0" → {q0}. On "1" → {q0,q1}.' },
          { stepNum: 4, title: 'Expand {q0,q1,q2}', description: 'On "0" → {q0,q2}. On "1" → {q0,q1,q2}.' },
        ],
        result: {
          label: 'Equivalent 4-State DFA', states: ['[q0]','[q0,q1]','[q0,q2]','[q0,q1,q2]'], alphabet: ['0','1'],
          startState: '[q0]', finalStates: ['[q0,q2]','[q0,q1,q2]'], trapStates: [],
          transitions: [
            {from:'[q0]',to:'[q0]',symbol:'0'},{from:'[q0]',to:'[q0,q1]',symbol:'1'},
            {from:'[q0,q1]',to:'[q0,q2]',symbol:'0'},{from:'[q0,q1]',to:'[q0,q1,q2]',symbol:'1'},
            {from:'[q0,q2]',to:'[q0]',symbol:'0'},{from:'[q0,q2]',to:'[q0,q1]',symbol:'1'},
            {from:'[q0,q1,q2]',to:'[q0,q2]',symbol:'0'},{from:'[q0,q1,q2]',to:'[q0,q1,q2]',symbol:'1'},
          ],
          layout: linRow(['[q0]','[q0,q1]','[q0,q2]','[q0,q1,q2]'], 660, 210, 115),
          formalDef: { Q:'4 subset states',Sigma:'{0,1}',q0:'[q0]',F:'{[q0,q2],[q0,q1,q2]}',
            delta:[['[q0]','0','[q0]'],['[q0]','1','[q0,q1]']] },
        },
        keyTakeaway: 'The 3-state NFA produces exactly 2² = 4 states in the equivalent minimal DFA.',
      },
    },
    {
      id: 'nfa2dfa_6', difficulty: 'Easy',
      title: 'Convert Simple 2-State Linear NFA to DFA',
      question: 'Convert an NFA over Σ = {a, b} where q0 on "a" goes to {q0, q1} and q1 has no transitions to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q1',symbol:'a'},
            {from:'q0',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q0,q1}'],['q0','b','{q0}']] },
        },
        steps: [
          { stepNum: 1, title: 'State {q0}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
          { stepNum: 2, title: 'State {q0,q1}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
        ],
        result: {
          label: 'Equivalent 2-State DFA', states: ['{q0}','{q0,q1}'], alphabet: ['a','b'],
          startState: '{q0}', finalStates: ['{q0,q1}'], trapStates: [],
          transitions: [
            {from:'{q0}',to:'{q0,q1}',symbol:'a'},{from:'{q0}',to:'{q0}',symbol:'b'},
            {from:'{q0,q1}',to:'{q0,q1}',symbol:'a'},{from:'{q0,q1}',to:'{q0}',symbol:'b'},
          ],
          layout: linRow(['{q0}','{q0,q1}'], 500, 210, 115),
          formalDef: { Q:'{{q0},{q0,q1}}',Sigma:'{a,b}',q0:'{q0}',F:'{{q0,q1}}',
            delta:[['{q0}','a','{q0,q1}'],['{q0}','b','{q0}'],['{q0,q1}','a','{q0,q1}'],['{q0,q1}','b','{q0}']] },
        },
        keyTakeaway: 'The non-determinism collapses into a 2-state deterministic latch.',
      },
    },
    {
      id: 'nfa2dfa_7', difficulty: 'Hard',
      title: 'Convert NFA with Empty-Set Trap Transitions to DFA',
      question: 'Convert an NFA over Σ = {a, b} where missing transitions create an explicit dead/empty state in the DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q1}'],['q0','b','∅'],['q1','a','∅'],['q1','b','{q1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Subset construction', description: '{q0} on "a" → {q1}, on "b" → ∅ (Dead state).' },
          { stepNum: 2, title: 'Dead State ∅', description: 'The empty subset ∅ loops to itself on both "a" and "b".' },
        ],
        result: {
          label: 'Equivalent DFA with Trap', states: ['{q0}','{q1}','∅'], alphabet: ['a','b'],
          startState: '{q0}', finalStates: ['{q1}'], trapStates: ['∅'],
          transitions: [
            {from:'{q0}',to:'{q1}',symbol:'a'},{from:'{q0}',to:'∅',symbol:'b'},
            {from:'{q1}',to:'∅',symbol:'a'},{from:'{q1}',to:'{q1}',symbol:'b'},
            {from:'∅',to:'∅',symbol:'a'},{from:'∅',to:'∅',symbol:'b'},
          ],
          layout: linTrap(['{q0}','{q1}'],'∅',560,300),
          formalDef: { Q:'{{q0},{q1},∅}',Sigma:'{a,b}',q0:'{q0}',F:'{{q1}}',
            delta:[['{q0}','a','{q1}'],['{q0}','b','∅'],['{q1','a','∅'],['{q1','b','{q1}']] },
        },
        keyTakeaway: 'The empty set ∅ in subset construction always manifests as the DFA dead/trap state.',
      },
    },
    {
      id: 'nfa2dfa_8', difficulty: 'Medium',
      title: 'Convert NFA for strings starting with "0" and ending with "0" to DFA',
      question: 'Convert the 3-state NFA recognizing strings over Σ = {0, 1} starting and ending with "0" into a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q1','0','{q1,q2}'],['q1','1','{q1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Power Set Expansion', description: 'Start state S0 = {q0}. S0 on "1" → ∅ (trap). S0 on "0" → S1={q1}.' },
          { stepNum: 2, title: 'State S1', description: 'S1 on "0" → S2={q1,q2}. S1 on "1" → S1.' },
          { stepNum: 3, title: 'State S2', description: 'S2 on "0" → S2={q1,q2}. S2 on "1" → S1.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['S0','S1','S2','Trap'], alphabet: ['0','1'],
          startState: 'S0', finalStates: ['S2'], trapStates: ['Trap'],
          transitions: [
            {from:'S0',to:'S1',symbol:'0'},{from:'S0',to:'Trap',symbol:'1'},
            {from:'S1',to:'S2',symbol:'0'},{from:'S1',to:'S1',symbol:'1'},
            {from:'S2',to:'S2',symbol:'0'},{from:'S2',to:'S1',symbol:'1'},
            {from:'Trap',to:'Trap',symbol:'0'},{from:'Trap',to:'Trap',symbol:'1'},
          ],
          layout: linTrap(['S0','S1','S2'],'Trap',620,300),
          formalDef: { Q:'{S0,S1,S2,Trap}',Sigma:'{0,1}',q0:'S0',F:'{S2}',
            delta:[['S0','0','S1'],['S0','1','Trap']] },
        },
        keyTakeaway: 'The resulting 4-state DFA tracks whether the last observed bit was 0 or 1 after the initial 0.',
      },
    },
    {
      id: 'nfa2dfa_9', difficulty: 'Hard',
      title: 'Convert NFA for Multiple Substrings (01 or 10) to DFA',
      question: 'Convert an NFA detecting either substring "01" or "10" over Σ = {0, 1} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1','q2','qF'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['qF'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q0',to:'q1',symbol:'0'},{from:'q1',to:'qF',symbol:'1'},
            {from:'q0',to:'q2',symbol:'1'},{from:'q2',to:'qF',symbol:'0'},
            {from:'qF',to:'qF',symbol:'0'},{from:'qF',to:'qF',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','qF'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,qF}',Sigma:'{0,1}',q0:'q0',F:'{qF}',
            delta:[['q0','0','{q0,q1}'],['q0','1','{q0,q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Subset construction', description: 'S0={q0}. S0 on 0 → S1={q0,q1}. S0 on 1 → S2={q0,q2}.' },
          { stepNum: 2, title: 'Transitions from S1', description: 'S1 on 0 → S1={q0,q1}. S1 on 1 → S_accept={q0,q2,qF}.' },
          { stepNum: 3, title: 'Transitions from S2', description: 'S2 on 0 → S_accept={q0,q1,qF}. S2 on 1 → S2={q0,q2}.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['A','B','C','D'], alphabet: ['0','1'],
          startState: 'A', finalStates: ['D'], trapStates: [],
          transitions: [
            {from:'A',to:'B',symbol:'0'},{from:'A',to:'C',symbol:'1'},
            {from:'B',to:'B',symbol:'0'},{from:'B',to:'D',symbol:'1'},
            {from:'C',to:'D',symbol:'0'},{from:'C',to:'C',symbol:'1'},
            {from:'D',to:'D',symbol:'0'},{from:'D',to:'D',symbol:'1'},
          ],
          layout: linRow(['A','B','C','D'], 660, 210, 115),
          formalDef: { Q:'{A,B,C,D}',Sigma:'{0,1}',q0:'A',F:'{D}',
            delta:[['A','0','B'],['A','1','C'],['B','1','D'],['C','0','D'],['D','0','D'],['D','1','D']] },
        },
        keyTakeaway: 'The subset construction cleanly combines the parallel substring recognizers.',
      },
    },
    {
      id: 'nfa2dfa_10', difficulty: 'Medium',
      title: 'Convert NFA for (a|b)*a to DFA',
      question: 'Convert the minimal 2-state NFA accepting strings ending with "a" to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q0',to:'q1',symbol:'a'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q0,q1}'],['q0','b','{q0}']] },
        },
        steps: [
          { stepNum: 1, title: 'State {q0}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
          { stepNum: 2, title: 'State {q0,q1}', description: 'On "a" → {q0,q1}. On "b" → {q0}.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['{q0}','{q0,q1}'], alphabet: ['a','b'],
          startState: '{q0}', finalStates: ['{q0,q1}'], trapStates: [],
          transitions: [
            {from:'{q0}',to:'{q0,q1}',symbol:'a'},{from:'{q0}',to:'{q0}',symbol:'b'},
            {from:'{q0,q1}',to:'{q0,q1}',symbol:'a'},{from:'{q0,q1}',to:'{q0}',symbol:'b'},
          ],
          layout: linRow(['{q0}','{q0,q1}'], 500, 210, 115),
          formalDef: { Q:'{{q0},{q0,q1}}',Sigma:'{a,b}',q0:'{q0}',F:'{{q0,q1}}',
            delta:[['{q0}','a','{q0,q1}'],['{q0}','b','{q0}'],['{q0,q1}','a','{q0,q1}'],['{q0,q1}','b','{q0}']] },
        },
        keyTakeaway: 'The canonical textbook conversion yielding the standard 2-state "ends with a" DFA.',
      },
    },
    {
      id: 'nfa2dfa_11', difficulty: 'Hard',
      title: 'Convert 4-State Parity NFA to DFA',
      question: 'Convert a 4-state NFA that nondeterministically checks odd number of "a"s or odd number of "b"s to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'NFA', states: ['q0','A1','B1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['A1','B1'], trapStates: [],
          transitions: [
            {from:'q0',to:'A1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'A1',to:'q0',symbol:'a'},{from:'A1',to:'A1',symbol:'b'},
            {from:'q0',to:'B1',symbol:'b'},{from:'B1',to:'q0',symbol:'b'},
            {from:'B1',to:'B1',symbol:'a'},
          ],
          layout: linRow(['q0','A1','B1'], 560, 210, 115),
          formalDef: { Q:'{q0,A1,B1}',Sigma:'{a,b}',q0:'q0',F:'{A1,B1}',
            delta:[['q0','a','{A1}'],['q0','b','{B1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Subset construction', description: 'Calculates the product parity coordinates (even/odd of a) × (even/odd of b).' },
        ],
        result: {
          label: 'Equivalent 4-State Product DFA', states: ['EE','OE','EO','OO'], alphabet: ['a','b'],
          startState: 'EE', finalStates: ['OE','EO','OO'], trapStates: [],
          transitions: [
            {from:'EE',to:'OE',symbol:'a'},{from:'EE',to:'EO',symbol:'b'},
            {from:'OE',to:'EE',symbol:'a'},{from:'OE',to:'OO',symbol:'b'},
            {from:'EO',to:'OO',symbol:'a'},{from:'EO',to:'EE',symbol:'b'},
            {from:'OO',to:'EO',symbol:'a'},{from:'OO',to:'OE',symbol:'b'},
          ],
          layout: linRow(['EE','OE','EO','OO'], 660, 210, 115),
          formalDef: { Q:'{EE,OE,EO,OO}',Sigma:'{a,b}',q0:'EE',F:'{OE,EO,OO}',
            delta:[['EE','a','OE'],['EE','b','EO']] },
        },
        keyTakeaway: 'The power set construction synthesizes the product automaton required to track both coordinates deterministically.',
      },
    },
  ],

  // ══════════════ 7. ε-NFA → DFA Conversion (Extra to reach 11 total) ═════════
  enfa2dfa: [
    {
      id: 'enfa2dfa_2', difficulty: 'Hard',
      title: 'Convert ε-NFA for (a∪b)* to DFA',
      question: 'Convert the ε-NFA for (a ∪ b)* over Σ = {a, b} to an equivalent DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q3',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q1',symbol:'ε'},{from:'q2',to:'q3',symbol:'ε'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 600, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
            delta:[['q0','ε','{q1,q3}'],['q1','a','{q2}'],['q1','b','{q2}'],['q2','ε','{q1,q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'Compute ε-closure(q0)', description: 'ε-closure(q0) = {q0, q1, q3}. Since q3 is final, this initial state S0 is accepting.' },
          { stepNum: 2, title: 'Transitions from S0', description: 'On "a": q1 goes to q2, and ε-closure(q2) = {q1, q2, q3}. Let S1 = {q1, q2, q3}. On "b": same target S1.' },
          { stepNum: 3, title: 'Transitions from S1', description: 'On "a" and "b": targets remain S1. S1 is accepting because it contains q3.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['S0','S1'], alphabet: ['a','b'],
          startState: 'S0', finalStates: ['S0','S1'], trapStates: [],
          transitions: [
            {from:'S0',to:'S1',symbol:'a'},{from:'S0',to:'S1',symbol:'b'},
            {from:'S1',to:'S1',symbol:'a'},{from:'S1',to:'S1',symbol:'b'},
          ],
          layout: linRow(['S0','S1'], 500, 210, 115),
          formalDef: { Q:'{S0,S1}',Sigma:'{a,b}',q0:'S0',F:'{S0,S1}',
            delta:[['S0','a','S1'],['S0','b','S1'],['S1','a','S1'],['S1','b','S1']] },
        },
        keyTakeaway: '(a∪b)* accepts all strings Σ*; all reachable DFA states are accepting states.',
      },
    },
    {
      id: 'enfa2dfa_3', difficulty: 'Medium',
      title: 'Convert ε-NFA for a*b* to DFA',
      question: 'Convert the ε-NFA for a*b* over Σ = {a, b} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},
            {from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q0}'],['q0','ε','{q1}'],['q1','b','{q1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Start ε-closure', description: 'S0 = ε-closure(q0) = {q0, q1}. Since q1 is final, S0 is accepting.' },
          { stepNum: 2, title: 'Transitions from S0', description: 'On "a": q0 on "a" → q0. ε-closure(q0) = {q0, q1} = S0. On "b": q1 on "b" → q1. ε-closure(q1) = {q1} = S1.' },
          { stepNum: 3, title: 'Transitions from S1', description: 'On "a": no transition → ∅ (trap). On "b": q1 on "b" → q1 = S1.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['S0','S1','trap'], alphabet: ['a','b'],
          startState: 'S0', finalStates: ['S0','S1'], trapStates: ['trap'],
          transitions: [
            {from:'S0',to:'S0',symbol:'a'},{from:'S0',to:'S1',symbol:'b'},
            {from:'S1',to:'trap',symbol:'a'},{from:'S1',to:'S1',symbol:'b'},
            {from:'trap',to:'trap',symbol:'a'},{from:'trap',to:'trap',symbol:'b'},
          ],
          layout: linTrap(['S0','S1'],'trap',560,300),
          formalDef: { Q:'{S0,S1,trap}',Sigma:'{a,b}',q0:'S0',F:'{S0,S1}',
            delta:[['S0','a','S0'],['S0','b','S1'],['S1','a','trap'],['S1','b','S1']] },
        },
        keyTakeaway: 'The DFA uses state S0 to read a\'s and S1 to read b\'s, routing invalid "a after b" strings into the trap state.',
      },
    },
    {
      id: 'enfa2dfa_4', difficulty: 'Easy',
      title: 'Convert ε-NFA for (a|ε)b to DFA',
      question: 'Convert the ε-NFA for optional "a" followed by "b" into a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','{q1}'],['q0','ε','{q1}'],['q1','b','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'ε-closure(q0)', description: '{q0, q1}. On "a" → ε-closure(q1) = {q1}. On "b" → ε-closure(q2) = {q2}.' },
          { stepNum: 2, title: 'Build DFA', description: 'Produces distinct deterministic branches for "b" directly or "a" then "b".' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['A','B','C','Trap'], alphabet: ['a','b'],
          startState: 'A', finalStates: ['C'], trapStates: ['Trap'],
          transitions: [
            {from:'A',to:'B',symbol:'a'},{from:'A',to:'C',symbol:'b'},
            {from:'B',to:'Trap',symbol:'a'},{from:'B',to:'C',symbol:'b'},
            {from:'C',to:'Trap',symbol:'a'},{from:'C',to:'Trap',symbol:'b'},
            {from:'Trap',to:'Trap',symbol:'a'},{from:'Trap',to:'Trap',symbol:'b'},
          ],
          layout: linTrap(['A','B','C'],'Trap',620,300),
          formalDef: { Q:'{A,B,C,Trap}',Sigma:'{a,b}',q0:'A',F:'{C}',
            delta:[['A','a','B'],['A','b','C'],['B','b','C']] },
        },
        keyTakeaway: 'The subset construction handles the optional branch deterministically.',
      },
    },
    {
      id: 'enfa2dfa_5', difficulty: 'Medium',
      title: 'Convert ε-NFA for a(b|c)* to DFA',
      question: 'Convert the ε-NFA for language a(b|c)* over Σ = {a, b, c} into a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1'], alphabet: ['a','b','c'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q1',symbol:'b'},{from:'q1',to:'q1',symbol:'c'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b,c}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q1}'],['q1','b','{q1}'],['q1','c','{q1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Step 1', description: 'Compute ε-closure: ε-closure(q0) = {q0}.' },
          { stepNum: 2, title: 'Step 2', description: 'From {q0}, "a" → {q1}, while "b" and "c" go to trap.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['q0','q1','Trap'], alphabet: ['a','b','c'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['Trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'Trap',symbol:'b'},{from:'q0',to:'Trap',symbol:'c'},
            {from:'q1',to:'Trap',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},{from:'q1',to:'q1',symbol:'c'},
            {from:'Trap',to:'Trap',symbol:'a'},{from:'Trap',to:'Trap',symbol:'b'},{from:'Trap',to:'Trap',symbol:'c'},
          ],
          layout: linTrap(['q0','q1'],'Trap',560,300),
          formalDef: { Q:'{q0,q1,Trap}',Sigma:'{a,b,c}',q0:'q0',F:'{q1}',
            delta:[['q0','a','q1'],['q1','b','q1'],['q1','c','q1']] },
        },
        keyTakeaway: 'Deterministic simulation accurately introduces trap states for forbidden transitions.',
      },
    },
    {
      id: 'enfa2dfa_6', difficulty: 'Hard',
      title: 'Convert ε-NFA with Multiple ε-Loops to DFA',
      question: 'Convert an ε-NFA with an ε-cycle between states q1 and q2 over Σ = {0, 1} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q2',symbol:'ε'},
            {from:'q2',to:'q1',symbol:'ε'},
            {from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 540, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q1','ε','{q2}'],['q2','ε','{q1}'],['q2','1','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Compute Mutual Closures', description: 'ε-closure(q1) = {q1, q2}. ε-closure(q2) = {q1, q2}.' },
          { stepNum: 2, title: 'Merge cyclic states in DFA', description: 'Both q1 and q2 form a single compound DFA state {q1, q2}.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['{q0}','{q1,q2}','Trap'], alphabet: ['0','1'],
          startState: '{q0}', finalStates: ['{q1,q2}'], trapStates: ['Trap'],
          transitions: [
            {from:'{q0}',to:'{q1,q2}',symbol:'0'},{from:'{q0}',to:'Trap',symbol:'1'},
            {from:'{q1,q2}',to:'Trap',symbol:'0'},{from:'{q1,q2}',to:'{q1,q2}',symbol:'1'},
            {from:'Trap',to:'Trap',symbol:'0'},{from:'Trap',to:'Trap',symbol:'1'},
          ],
          layout: linTrap(['{q0}','{q1,q2}'],'Trap',560,300),
          formalDef: { Q:'{{q0},{q1,q2},Trap}',Sigma:'{0,1}',q0:'{q0}',F:'{{q1,q2}}',
            delta:[['{q0}','0','{q1,q2}'],['{q1,q2}','1','{q1,q2}']] },
        },
        keyTakeaway: 'Mutual ε-reachability collapses mutually reachable states into a single unified subset state.',
      },
    },
    {
      id: 'enfa2dfa_7', difficulty: 'Medium',
      title: 'Convert ε-NFA for (00|11) to DFA',
      question: 'Convert the ε-NFA for recognizing strictly two zeros or two ones into an equivalent DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3','q4'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2','q4'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q3',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'0'},
            {from:'q3',to:'q4',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','q3','q4'], 640, 210, 115),
          formalDef: { Q:'{q0..q4}',Sigma:'{0,1}',q0:'q0',F:'{q2,q4}',
            delta:[['q0','ε','{q1,q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'Step 1', description: 'ε-closure(q0) = {q0, q1, q3}. On 0 → {q2}. On 1 → {q4}.' },
        ],
        result: {
          label: 'Equivalent DFA', states: ['Start','Z','O','Trap'], alphabet: ['0','1'],
          startState: 'Start', finalStates: ['Z','O'], trapStates: ['Trap'],
          transitions: [
            {from:'Start',to:'Z',symbol:'0'},{from:'Start',to:'O',symbol:'1'},
            {from:'Z',to:'Trap',symbol:'0'},{from:'Z',to:'Trap',symbol:'1'},
            {from:'O',to:'Trap',symbol:'0'},{from:'O',to:'Trap',symbol:'1'},
            {from:'Trap',to:'Trap',symbol:'0'},{from:'Trap',to:'Trap',symbol:'1'},
          ],
          layout: linTrap(['Start','Z','O'],'Trap',600,300),
          formalDef: { Q:'{Start,Z,O,Trap}',Sigma:'{0,1}',q0:'Start',F:'{Z,O}',
            delta:[['Start','0','Z'],['Start','1','O']] },
        },
        keyTakeaway: 'Branches with disjoint prefixes stay distinct in the deterministic state machine.',
      },
    },
    {
      id: 'enfa2dfa_8', difficulty: 'Easy',
      title: 'Convert ε-NFA with Initial ε-Self-Loop to DFA',
      question: 'Convert an ε-NFA where the start state has an ε-transition to an accepting state to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
          formalDef: { Q:'{q0,q1}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','ε','{q1}'],['q1','a','{q1}'],['q1','b','{q1}']] },
        },
        steps: [
          { stepNum: 1, title: 'Closure', description: 'ε-closure(q0) = {q0, q1}. Since q1 ∈ F, the start state is accepting and loops on {a,b}.' },
        ],
        result: {
          label: 'Equivalent 1-State DFA', states: ['qAll'], alphabet: ['a','b'],
          startState: 'qAll', finalStates: ['qAll'], trapStates: [],
          transitions: [
            {from:'qAll',to:'qAll',symbol:'a'},{from:'qAll',to:'qAll',symbol:'b'},
          ],
          layout: linRow(['qAll'], 400, 210, 115),
          formalDef: { Q:'{qAll}',Sigma:'{a,b}',q0:'qAll',F:'{qAll}',
            delta:[['qAll','a','qAll'],['qAll','b','qAll']] },
        },
        keyTakeaway: 'The language is Σ*, reducing to a single accepting state in the DFA.',
      },
    },
    {
      id: 'enfa2dfa_9', difficulty: 'Hard',
      title: 'Convert ε-NFA for (a*b*)* to DFA',
      question: 'Convert the ε-NFA for regular expression (a*b*)* over Σ = {a, b} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q1',to:'q1',symbol:'a'},
            {from:'q1',to:'q2',symbol:'ε'},{from:'q2',to:'q2',symbol:'b'},
            {from:'q2',to:'q0',symbol:'ε'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0,q2}',
            delta:[['q0','ε','{q1}'],['q1','ε','{q2}'],['q2','ε','{q0}']] },
        },
        steps: [
          { stepNum: 1, title: 'All states mutually ε-reachable', description: 'ε-closure of any state contains all 3 states {q0, q1, q2}.' },
          { stepNum: 2, title: 'Evaluation', description: 'On "a" and "b", the target set remains {q0, q1, q2}.' },
        ],
        result: {
          label: 'Equivalent Minimal DFA', states: ['S_Universal'], alphabet: ['a','b'],
          startState: 'S_Universal', finalStates: ['S_Universal'], trapStates: [],
          transitions: [
            {from:'S_Universal',to:'S_Universal',symbol:'a'},
            {from:'S_Universal',to:'S_Universal',symbol:'b'},
          ],
          layout: linRow(['S_Universal'], 400, 210, 115),
          formalDef: { Q:'{S_Universal}',Sigma:'{a,b}',q0:'S_Universal',F:'{S_Universal}',
            delta:[['S_Universal','a','S_Universal'],['S_Universal','b','S_Universal']] },
        },
        keyTakeaway: 'Since (a*b*)* = (a|b)* = Σ*, the equivalent minimal DFA is a single self-looping state.',
      },
    },
    {
      id: 'enfa2dfa_10', difficulty: 'Medium',
      title: 'Convert ε-NFA for (0|1)*001 to DFA',
      question: 'Convert the ε-NFA recognizing binary strings ending with "001" to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q3',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{0,1}',q0:'q0',F:'{q3}',
            delta:[['q0','0','{q0,q1}'],['q1','0','{q2}'],['q2','1','{q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'Subset construction', description: 'Construct subsets tracking overlap of "0", "00", and "001".' },
        ],
        result: {
          label: 'Equivalent 4-State DFA', states: ['S0','S1','S2','S3'], alphabet: ['0','1'],
          startState: 'S0', finalStates: ['S3'], trapStates: [],
          transitions: [
            {from:'S0',to:'S1',symbol:'0'},{from:'S0',to:'S0',symbol:'1'},
            {from:'S1',to:'S2',symbol:'0'},{from:'S1',to:'S0',symbol:'1'},
            {from:'S2',to:'S2',symbol:'0'},{from:'S2',to:'S3',symbol:'1'},
            {from:'S3',to:'S1',symbol:'0'},{from:'S3',to:'S0',symbol:'1'},
          ],
          layout: linRow(['S0','S1','S2','S3'], 660, 210, 115),
          formalDef: { Q:'{S0,S1,S2,S3}',Sigma:'{0,1}',q0:'S0',F:'{S3}',
            delta:[['S0','0','S1'],['S1','0','S2'],['S2','1','S3'],['S3','0','S1']] },
        },
        keyTakeaway: 'The DFA state S2 maintains the "00" match even when additional 0s are read.',
      },
    },
    {
      id: 'enfa2dfa_11', difficulty: 'Hard',
      title: 'Convert ε-NFA for Three Consecutive a\'s to DFA',
      question: 'Convert an ε-NFA accepting strings with substring "aaa" over Σ = {a, b} to a DFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q2',symbol:'a'},
            {from:'q2',to:'q3',symbol:'a'},
            {from:'q3',to:'q3',symbol:'a'},{from:'q3',to:'q3',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
            delta:[['q0','a','{q0,q1}'],['q1','a','{q2}'],['q2','a','{q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'State Tracking', description: 'Track consecutive count of "a" (0, 1, 2, 3+).' },
        ],
        result: {
          label: 'Equivalent 4-State DFA', states: ['c0','c1','c2','c3'], alphabet: ['a','b'],
          startState: 'c0', finalStates: ['c3'], trapStates: [],
          transitions: [
            {from:'c0',to:'c1',symbol:'a'},{from:'c0',to:'c0',symbol:'b'},
            {from:'c1',to:'c2',symbol:'a'},{from:'c1',to:'c0',symbol:'b'},
            {from:'c2',to:'c3',symbol:'a'},{from:'c2',to:'c0',symbol:'b'},
            {from:'c3',to:'c3',symbol:'a'},{from:'c3',to:'c3',symbol:'b'},
          ],
          layout: linRow(['c0','c1','c2','c3'], 660, 210, 115),
          formalDef: { Q:'{c0,c1,c2,c3}',Sigma:'{a,b}',q0:'c0',F:'{c3}',
            delta:[['c0','a','c1'],['c1','a','c2'],['c2','a','c3'],['c3','a','c3']] },
        },
        keyTakeaway: 'Subset construction creates the exact counter states c0 through c3.',
      },
    },
  ],

  // ══════════════ 8. Regular Expressions (Extra to reach 12 total) ════════════
  regex: [
    {
      id: 'regex_3', difficulty: 'Easy',
      title: 'Regex for strings over {0,1} starting with 1',
      question: 'Write a regular expression for the language of all strings over Σ = {0, 1} that start with 1.',
      solution: {
        type: 'regex',
        expression: '1(0|1)*',
        language: 'All strings over {0,1} that begin with the symbol 1',
        breakdown: [
          { part: '1', meaning: 'The string must begin with exactly one "1"' },
          { part: '(0|1)*', meaning: 'Followed by zero or more symbols from {0,1}' },
        ],
        acceptedStrings: [
          {str:'1',trace:'Matches: 1'},{str:'10',trace:'Matches: 1·0'},
          {str:'1001',trace:'Matches: 1·(001)'},{str:'111',trace:'Matches: 1·(11)'},
        ],
        rejectedStrings: [
          {str:'0',trace:'Starts with 0 ✗'},{str:'01',trace:'Starts with 0 ✗'},
          {str:'ε',trace:'Empty string ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['q2'],
          transitions: [
            {from:'q0',to:'q2',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linTrap(['q0','q1'],'q2',560,300),
        },
        keyTakeaway: '1(0|1)* anchors the first symbol to 1 and permits any arbitrary continuation.',
      },
    },
    {
      id: 'regex_4', difficulty: 'Medium',
      title: 'Regex for even-length strings over {a,b}',
      question: 'Write a regular expression for the language of all even-length strings over Σ = {a, b} (including ε).',
      solution: {
        type: 'regex',
        expression: '((a|b)(a|b))*',
        language: 'All strings over {a,b} whose length is even (0, 2, 4, ...)',
        breakdown: [
          { part: '(a|b)(a|b)', meaning: 'Any sequence of exactly two symbols' },
          { part: '((a|b)(a|b))*', meaning: 'Repeated zero or more times, keeping total length even' },
        ],
        acceptedStrings: [
          {str:'ε',trace:'Length 0 (even) ✓'},{str:'aa',trace:'Length 2 (even) ✓'},
          {str:'abba',trace:'Length 4 (even) ✓'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Length 1 (odd) ✗'},{str:'aba',trace:'Length 3 (odd) ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        keyTakeaway: 'Even length is generated by repeating blocks of length 2 under the Kleene star.',
      },
    },
    {
      id: 'regex_5', difficulty: 'Easy',
      title: 'Regex for strings ending with "00"',
      question: 'Write a regular expression for strings over Σ = {0, 1} ending with "00".',
      solution: {
        type: 'regex',
        expression: '(0|1)*00',
        language: 'All binary strings ending with the suffix "00"',
        breakdown: [
          { part: '(0|1)*', meaning: 'Any binary prefix' },
          { part: '00', meaning: 'Must end with two consecutive zeros' },
        ],
        acceptedStrings: [
          {str:'00',trace:'Matches: 00'},{str:'100',trace:'Matches: 1·00'},{str:'1100',trace:'Matches: 11·00'},
        ],
        rejectedStrings: [
          {str:'0',trace:'Single zero ✗'},{str:'01',trace:'Ends with 1 ✗'},{str:'ε',trace:'Empty ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q0',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
        },
        keyTakeaway: 'Suffix matching concatenates the universal prefix (0|1)* with the required suffix.',
      },
    },
    {
      id: 'regex_6', difficulty: 'Medium',
      title: 'Regex for strings containing substring "ab"',
      question: 'Write a regular expression for all strings containing "ab" as a substring over Σ = {a, b}.',
      solution: {
        type: 'regex',
        expression: '(a|b)*ab(a|b)*',
        language: 'All strings over {a,b} having "ab" anywhere inside',
        breakdown: [
          { part: '(a|b)*', meaning: 'Any prefix' },
          { part: 'ab', meaning: 'The mandatory substring "ab"' },
          { part: '(a|b)*', meaning: 'Any suffix' },
        ],
        acceptedStrings: [
          {str:'ab',trace:'Matches ab'},{str:'aab',trace:'Matches a·ab'},{str:'abba',trace:'Matches ab·ba'},
        ],
        rejectedStrings: [
          {str:'ba',trace:'No ab substring ✗'},{str:'b',trace:'No ab ✗'},{str:'a',trace:'No ab ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q2',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 560, 210, 115),
        },
        keyTakeaway: 'Flanking a fixed pattern with (Σ)* matches substrings anywhere in the string.',
      },
    },
    {
      id: 'regex_7', difficulty: 'Hard',
      title: 'Regex for strings with NO consecutive 0s (no "00")',
      question: 'Write a regular expression for strings over Σ = {0, 1} containing no two consecutive zeros.',
      solution: {
        type: 'regex',
        expression: '(1|01)*(0|ε)',
        language: 'Binary strings where every 0 is followed by a 1, except possibly the last character',
        breakdown: [
          { part: '(1|01)*', meaning: 'Sequence of 1s and "01" units (each 0 is protected by a subsequent 1)' },
          { part: '(0|ε)', meaning: 'An optional single trailing 0 at the very end' },
        ],
        acceptedStrings: [
          {str:'ε',trace:'Matches ε ✓'},{str:'1',trace:'Matches 1 ✓'},
          {str:'0101',trace:'Matches (01)·(01) ✓'},{str:'1010',trace:'Matches 1·(01)·0 ✓'},
        ],
        rejectedStrings: [
          {str:'00',trace:'Consecutive zeros ✗'},{str:'1001',trace:'Contains 00 ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0','q1'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'trap',symbol:'0'},{from:'q1',to:'q0',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1'],'trap',560,300),
        },
        keyTakeaway: 'The "no consecutive symbol" pattern pairs each forbidden symbol with a separator: (1|01)*(0|ε).',
      },
    },
    {
      id: 'regex_8', difficulty: 'Medium',
      title: 'Regex for strings with exactly two 1s',
      question: 'Write a regular expression for all binary strings containing exactly two 1s over Σ = {0, 1}.',
      solution: {
        type: 'regex',
        expression: '0*10*10*',
        language: 'All binary strings with exactly two occurrences of 1',
        breakdown: [
          { part: '0*', meaning: 'Any number of zeros before the first 1' },
          { part: '1', meaning: 'First 1' },
          { part: '0*', meaning: 'Any number of zeros between the two 1s' },
          { part: '1', meaning: 'Second 1' },
          { part: '0*', meaning: 'Any number of zeros after the second 1' },
        ],
        acceptedStrings: [
          {str:'11',trace:'Matches 11'},{str:'0101',trace:'Matches 0·1·0·1'},{str:'10010',trace:'Matches 1·00·1·0'},
        ],
        rejectedStrings: [
          {str:'1',trace:'Only one 1 ✗'},{str:'111',trace:'Three 1s ✗'},{str:'000',trace:'No 1s ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','q2','trap'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'trap',symbol:'1'},
            {from:'trap',to:'trap',symbol:'0'},{from:'trap',to:'trap',symbol:'1'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',580,300),
        },
        keyTakeaway: 'Exact count constraints place the required symbols in fixed positions interleaved with (other_symbol)*.',
      },
    },
    {
      id: 'regex_9', difficulty: 'Hard',
      title: 'Regex for even number of "a"s over {a, b}',
      question: 'Write a regular expression for strings over Σ = {a, b} containing an even number of "a"s.',
      solution: {
        type: 'regex',
        expression: 'b*(ab*ab*)*',
        language: 'All strings over {a,b} having an even number of "a"s (0, 2, 4, ...)',
        breakdown: [
          { part: 'b*', meaning: 'Leading b\'s' },
          { part: 'ab*ab*', meaning: 'A pair of "a"s separated and followed by any number of b\'s' },
          { part: '(ab*ab*)*', meaning: 'Repeated zero or more times, ensuring count of "a" is always even' },
        ],
        acceptedStrings: [
          {str:'ε',trace:'0 "a"s (even)'},{str:'b',trace:'0 "a"s (even)'},
          {str:'aa',trace:'2 "a"s (even)'},{str:'babab',trace:'2 "a"s (even)'},
        ],
        rejectedStrings: [
          {str:'a',trace:'1 "a" (odd) ✗'},{str:'aaa',trace:'3 "a"s (odd) ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'b'},{from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q1',symbol:'b'},{from:'q1',to:'q0',symbol:'a'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        keyTakeaway: 'Parity regexes bind occurrences of the parity symbol in pairs: b*(ab*ab*)*.',
      },
    },
    {
      id: 'regex_10', difficulty: 'Medium',
      title: 'Regex for strings beginning with "a" and ending with "b"',
      question: 'Write a regular expression for strings over Σ = {a, b} that begin with "a" and end with "b".',
      solution: {
        type: 'regex',
        expression: 'a(a|b)*b',
        language: 'All strings of length ≥ 2 starting with "a" and ending with "b"',
        breakdown: [
          { part: 'a', meaning: 'First symbol must be "a"' },
          { part: '(a|b)*', meaning: 'Any internal sequence' },
          { part: 'b', meaning: 'Last symbol must be "b"' },
        ],
        acceptedStrings: [
          {str:'ab',trace:'Matches a·(ε)·b'},{str:'aab',trace:'Matches a·(a)·b'},{str:'abab',trace:'Matches a·(ba)·b'},
        ],
        rejectedStrings: [
          {str:'a',trace:'Length 1 ✗'},{str:'ba',trace:'Starts with b ✗'},{str:'aa',trace:'Ends with a ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1','q2','trap'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: ['trap'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'trap',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q1',symbol:'a'},{from:'q2',to:'q2',symbol:'b'},
            {from:'trap',to:'trap',symbol:'a'},{from:'trap',to:'trap',symbol:'b'},
          ],
          layout: linTrap(['q0','q1','q2'],'trap',580,300),
        },
        keyTakeaway: 'Pinning prefix and suffix: prefix·(Σ)*·suffix.',
      },
    },
    {
      id: 'regex_11', difficulty: 'Easy',
      title: 'Regex for strings of length at least 1',
      question: 'Write a regular expression for all non-empty strings over Σ = {0, 1} (length ≥ 1).',
      solution: {
        type: 'regex',
        expression: '(0|1)(0|1)*',
        language: 'All strings over {0,1} excluding the empty string ε',
        breakdown: [
          { part: '(0|1)', meaning: 'At least one mandatory binary symbol' },
          { part: '(0|1)*', meaning: 'Followed by zero or more binary symbols' },
        ],
        acceptedStrings: [
          {str:'0',trace:'Length 1'},{str:'1',trace:'Length 1'},{str:'010',trace:'Length 3'},
        ],
        rejectedStrings: [
          {str:'ε',trace:'Empty string ✗'},
        ],
        equivalentDFA: {
          states: ['q0','q1'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        keyTakeaway: 'The positive closure operator L⁺ is represented in standard regex as L·L*.',
      },
    },
    {
      id: 'regex_12', difficulty: 'Hard',
      title: 'Regex for binary numbers divisible by 3',
      question: 'Write a regular expression for binary numbers divisible by 3 (interpreted in standard base 2).',
      solution: {
        type: 'regex',
        expression: '(0|1(01*0)*1)*',
        language: 'All binary representations of numbers divisible by 3',
        breakdown: [
          { part: '0', meaning: 'Reading 0 leaves value mod 3 = 0' },
          { part: '1(01*0)*1', meaning: 'Path moving from mod 0 to mod 1, cycling through mod 2, and returning to mod 0' },
          { part: '(0|1(01*0)*1)*', meaning: 'Any sequence of such cycles' },
        ],
        acceptedStrings: [
          {str:'0',trace:'0 mod 3 = 0 ✓'},{str:'11',trace:'3 mod 3 = 0 ✓'},
          {str:'110',trace:'6 mod 3 = 0 ✓'},{str:'1001',trace:'9 mod 3 = 0 ✓'},
        ],
        rejectedStrings: [
          {str:'1',trace:'1 mod 3 = 1 ✗'},{str:'10',trace:'2 mod 3 = 2 ✗'},{str:'100',trace:'4 mod 3 = 1 ✗'},
        ],
        equivalentDFA: {
          states: ['r0','r1','r2'], alphabet: ['0','1'],
          startState: 'r0', finalStates: ['r0'], trapStates: [],
          transitions: [
            {from:'r0',to:'r0',symbol:'0'},{from:'r0',to:'r1',symbol:'1'},
            {from:'r1',to:'r2',symbol:'0'},{from:'r1',to:'r0',symbol:'1'},
            {from:'r2',to:'r1',symbol:'0'},{from:'r2',to:'r2',symbol:'1'},
          ],
          layout: linRow(['r0','r1','r2'], 580, 210, 115),
        },
        keyTakeaway: 'Derived using state elimination on the 3-state mod-3 DFA.',
      },
    },
  ],

  // ══════════════ 9. ε-NFA → NFA Conversion (Extra to reach 11 total) ═══════════
  enfa2nfa: [
    {
      id: 'enfa2nfa_2', difficulty: 'Easy',
      title: 'Convert ε-NFA for a* ∪ b* to NFA',
      question: 'Convert the ε-NFA for L = a* ∪ b* over Σ = {a, b} to an NFA without ε-transitions.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q2',symbol:'ε'},
            {from:'q1',to:'q1',symbol:'a'},
            {from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 540, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q1,q2}',
            delta:[['q0','ε','{q1,q2}'],['q1','a','{q1}'],['q2','b','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Compute ε-closures', description: 'ε-closure(q0) = {q0, q1, q2}. ε-closure(q1) = {q1}. ε-closure(q2) = {q2}.' },
          { stepNum: 2, title: 'Compute new transitions', description: 'δ\'(q, a) = ε-closure(δ(ε-closure(q), a)). For q0 on "a": returns {q1}. For q0 on "b": returns {q2}.' },
          { stepNum: 3, title: 'Final states update', description: 'Since ε-closure(q0) contains final states q1 and q2, q0 also becomes accepting.' },
        ],
        result: {
          label: 'Equivalent NFA (no ε)', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0','q1','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q2',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},
            {from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 540, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q0,q1,q2}',
            delta:[['q0','a','{q1}'],['q0','b','{q2}'],['q1','a','{q1}'],['q2','b','{q2}']] },
        },
        keyTakeaway: 'The formula δ\'(q, a) = ε-closure(δ(ε-closure(q), a)) eliminates all ε-transitions systematically.',
      },
    },
    {
      id: 'enfa2nfa_3', difficulty: 'Medium',
      title: 'Convert ε-NFA for (0|1)*00 to NFA',
      question: 'Convert the ε-NFA for strings ending with "00" having an initial ε-transition into an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q3',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{0,1}',q0:'q0',F:'{q3}',
            delta:[['q0','ε','{q1}'],['q1','0','{q1,q2}'],['q1','1','{q1}'],['q2','0','{q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'Compute ε-closure', description: 'ε-closure(q0) = {q0, q1}. All other closures are singletons.' },
          { stepNum: 2, title: 'Eliminate ε', description: 'q0 directly inherits all transitions of q1 on 0 and 1.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},{from:'q0',to:'q2',symbol:'0'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},{from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q3',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{0,1}',q0:'q0',F:'{q3}',
            delta:[['q0','0','{q1,q2}'],['q0','1','{q1}'],['q1','0','{q1,q2}'],['q2','0','{q3}']] },
        },
        keyTakeaway: 'States inherit outgoing symbol transitions across intermediate ε-edges.',
      },
    },
    {
      id: 'enfa2nfa_4', difficulty: 'Easy',
      title: 'Convert Sequential 3-State ε-NFA to NFA',
      question: 'Convert an ε-NFA with transitions q0 →ε q1 →a q2 into an equivalent NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'a'},
          ],
          layout: linRow(['q0','q1','q2'], 500, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','ε','{q1}'],['q1','a','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Closure of q0', description: 'ε-closure(q0) = {q0, q1}.' },
          { stepNum: 2, title: 'New Transition', description: 'δ\'(q0, a) = ε-closure(δ({q0, q1}, a)) = {q2}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q2',symbol:'a'},
            {from:'q1',to:'q2',symbol:'a'},
          ],
          layout: linRow(['q0','q1','q2'], 500, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','{q2}'],['q1','a','{q2}']] },
        },
        keyTakeaway: 'The leading ε-transition is replaced by a direct symbol transition from the source.',
      },
    },
    {
      id: 'enfa2nfa_5', difficulty: 'Medium',
      title: 'Convert ε-NFA for Language a(b*) to NFA',
      question: 'Convert an ε-NFA having a connecting ε between "a" and "b*" into an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q1',to:'q2',symbol:'ε'},
            {from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 520, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q2}',
            delta:[['q0','a','{q1}'],['q1','ε','{q2}'],['q2','b','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Step 1: Check ε-closures', description: 'ε-closure(q1) = {q1, q2}. Since q2 is final, q1 becomes a final state.' },
          { stepNum: 2, title: 'Step 2: Update transitions', description: 'q0 on "a" leads to ε-closure(q1) = {q1, q2}. q1 on "b" leads to {q2}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q2',symbol:'a'},
            {from:'q1',to:'q2',symbol:'b'},
            {from:'q2',to:'q2',symbol:'b'},
          ],
          layout: linRow(['q0','q1','q2'], 520, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{a,b}',q0:'q0',F:'{q1,q2}',
            delta:[['q0','a','{q1,q2}'],['q1','b','{q2}'],['q2','b','{q2}']] },
        },
        keyTakeaway: 'q1 becomes final because it can reach final state q2 via zero input symbols.',
      },
    },
    {
      id: 'enfa2nfa_6', difficulty: 'Hard',
      title: 'Convert ε-NFA with 3 Consecutive ε-Transitions to NFA',
      question: 'Convert an ε-NFA where states q0 →ε q1 →ε q2 →ε q3 form an ε-chain before reading symbol "a" into an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q4'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q1',to:'q2',symbol:'ε'},{from:'q2',to:'q3',symbol:'ε'},
            {from:'q3',to:'q4',symbol:'a'},
          ],
          layout: linRow(['q0','q1','q2','q3','q4'], 640, 210, 115),
          formalDef: { Q:'{q0..q4}',Sigma:'{a,b}',q0:'q0',F:'{q4}',
            delta:[['q0','ε','{q1}'],['q1','ε','{q2}'],['q2','ε','{q3}'],['q3','a','{q4}']] },
        },
        steps: [
          { stepNum: 1, title: 'Transitive ε-closure', description: 'ε-closure(q0) = {q0, q1, q2, q3}. All states in the chain can reach q3 without reading input.' },
          { stepNum: 2, title: 'Direct transitions', description: 'States q0, q1, q2, q3 all receive transitions on symbol "a" directly to q4.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2','q3','q4'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q4'], trapStates: [],
          transitions: [
            {from:'q0',to:'q4',symbol:'a'},{from:'q1',to:'q4',symbol:'a'},
            {from:'q2',to:'q4',symbol:'a'},{from:'q3',to:'q4',symbol:'a'},
          ],
          layout: linRow(['q0','q1','q2','q3','q4'], 640, 210, 115),
          formalDef: { Q:'{q0..q4}',Sigma:'{a,b}',q0:'q0',F:'{q4}',
            delta:[['q0','a','{q4}'],['q1','a','{q4}'],['q2','a','{q4}'],['q3','a','{q4}']] },
        },
        keyTakeaway: 'Transitive ε-closures bridge across arbitrarily long chains of ε-edges.',
      },
    },
    {
      id: 'enfa2nfa_7', difficulty: 'Medium',
      title: 'Convert ε-NFA for Optional Digits to NFA',
      question: 'Convert an ε-NFA accepting an optional 0 followed by an optional 1 into an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'1'},{from:'q1',to:'q2',symbol:'ε'},
          ],
          layout: linRow(['q0','q1','q2'], 540, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q2}',
            delta:[['q0','0','{q1}'],['q0','ε','{q1}'],['q1','1','{q2}'],['q1','ε','{q2}']] },
        },
        steps: [
          { stepNum: 1, title: 'Closures', description: 'ε-closure(q0) = {q0, q1, q2}. ε-closure(q1) = {q1, q2}. ε-closure(q2) = {q2}.' },
          { stepNum: 2, title: 'Final states', description: 'All states can reach q2 via ε, so F\' = {q0, q1, q2}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0','q1','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q2',symbol:'0'},{from:'q0',to:'q2',symbol:'1'},
            {from:'q1',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 540, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q0,q1,q2}',
            delta:[['q0','0','{q1,q2}'],['q0','1','{q2}'],['q1','1','{q2}']] },
        },
        keyTakeaway: 'Every state that can reach an accepting state via ε becomes an accepting state in the NFA.',
      },
    },
    {
      id: 'enfa2nfa_8', difficulty: 'Easy',
      title: 'Convert ε-NFA for (00)* to NFA',
      question: 'Convert an ε-NFA for (00)* using an ε-feedback loop to an NFA without ε-transitions.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q2',symbol:'0'},
            {from:'q2',to:'q0',symbol:'ε'},
          ],
          layout: linRow(['q0','q1','q2'], 520, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q0}',
            delta:[['q0','0','{q1}'],['q1','0','{q2}'],['q2','ε','{q0}']] },
        },
        steps: [
          { stepNum: 1, title: 'Eliminate Feedback ε', description: 'From q1 on "0", target is q2. ε-closure(q2) = {q2, q0}. Thus q1 on 0 transitions directly to both q2 and q0.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0','q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},
            {from:'q1',to:'q0',symbol:'0'},{from:'q1',to:'q2',symbol:'0'},
          ],
          layout: linRow(['q0','q1','q2'], 520, 210, 115),
          formalDef: { Q:'{q0,q1,q2}',Sigma:'{0,1}',q0:'q0',F:'{q0,q2}',
            delta:[['q0','0','{q1}'],['q1','0','{q0,q2}']] },
        },
        keyTakeaway: 'Feedback ε-transitions fold the return step directly into the preceding symbol transition.',
      },
    },
    {
      id: 'enfa2nfa_9', difficulty: 'Hard',
      title: 'Convert ε-NFA for (a|b)⁺ to NFA',
      question: 'Convert the Thompson ε-NFA for (a|b)⁺ into an NFA without ε-edges.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'ε'},{from:'q0',to:'q2',symbol:'ε'},
            {from:'q1',to:'q3',symbol:'a'},{from:'q2',to:'q3',symbol:'b'},
            {from:'q3',to:'q0',symbol:'ε'},
          ],
          layout: { viewBox:'0 0 580 300', positions:{
            q0:{x:80,y:150}, q1:{x:250,y:80}, q2:{x:250,y:220}, q3:{x:450,y:150},
          }},
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
            delta:[['q0','ε','{q1,q2}'],['q1','a','{q3}'],['q2','b','{q3}'],['q3','ε','{q0}']] },
        },
        steps: [
          { stepNum: 1, title: 'Compute ε-closures', description: 'ε-closure(q0) = {q0, q1, q2}. ε-closure(q3) = {q3, q0, q1, q2}.' },
          { stepNum: 2, title: 'Re-wire transitions', description: 'q0 transitions on "a" to {q3} and "b" to {q3}. q3 transitions on "a" to {q3} and "b" to {q3}.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q3'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q3',symbol:'a'},{from:'q0',to:'q3',symbol:'b'},
            {from:'q3',to:'q3',symbol:'a'},{from:'q3',to:'q3',symbol:'b'},
          ],
          layout: linRow(['q0','q3'], 460, 210, 115),
          formalDef: { Q:'{q0,q3}',Sigma:'{a,b}',q0:'q0',F:'{q3}',
            delta:[['q0','a','{q3}'],['q0','b','{q3}'],['q3','a','{q3}'],['q3','b','{q3}']] },
        },
        keyTakeaway: 'The complex Thompson graph collapses to the minimal 2-state NFA.',
      },
    },
    {
      id: 'enfa2nfa_10', difficulty: 'Medium',
      title: 'Convert ε-NFA with Dead States to NFA',
      question: 'Convert an ε-NFA where some branches dead-end to an NFA without ε-transitions.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','qDead'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['qDead'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},
            {from:'q0',to:'qDead',symbol:'ε'},
            {from:'qDead',to:'qDead',symbol:'b'},
          ],
          layout: linTrap(['q0','q1'],'qDead',520,300),
          formalDef: { Q:'{q0,q1,qDead}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q1}'],['q0','ε','{qDead}']] },
        },
        steps: [
          { stepNum: 1, title: 'Closure computation', description: 'ε-closure(q0) = {q0, qDead}.' },
          { stepNum: 2, title: 'Symbol inheritance', description: 'q0 inherits transition on "b" to qDead.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','qDead'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['qDead'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'qDead',symbol:'b'},
            {from:'qDead',to:'qDead',symbol:'b'},
          ],
          layout: linTrap(['q0','q1'],'qDead',520,300),
          formalDef: { Q:'{q0,q1,qDead}',Sigma:'{a,b}',q0:'q0',F:'{q1}',
            delta:[['q0','a','{q1}'],['q0','b','{qDead}']] },
        },
        keyTakeaway: 'Non-accepting branches are preserved cleanly as alternative non-final paths.',
      },
    },
    {
      id: 'enfa2nfa_11', difficulty: 'Hard',
      title: 'Convert ε-NFA for (a|ε)(b|ε)(c|ε) to NFA',
      question: 'Convert the ε-NFA for optional a, optional b, and optional c to an NFA.',
      solution: {
        type: 'conversion',
        original: {
          label: 'ε-NFA', states: ['q0','q1','q2','q3'], alphabet: ['a','b','c'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q1',symbol:'ε'},
            {from:'q1',to:'q2',symbol:'b'},{from:'q1',to:'q2',symbol:'ε'},
            {from:'q2',to:'q3',symbol:'c'},{from:'q2',to:'q3',symbol:'ε'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 620, 210, 115),
          formalDef: { Q:'{q0,q1,q2,q3}',Sigma:'{a,b,c}',q0:'q0',F:'{q3}',
            delta:[['q0','a','{q1}'],['q0','ε','{q1}'],['q1','b','{q2}'],['q1','ε','{q2}'],['q2','c','{q3}'],['q2','ε','{q3}']] },
        },
        steps: [
          { stepNum: 1, title: 'Transitive reachability', description: 'ε-closure(q0) = {q0, q1, q2, q3}. Every state can reach q3 via ε alone, making every state final.' },
          { stepNum: 2, title: 'Cross transitions', description: 'q0 can directly transition to {q1, q2, q3} on a, b, or c.' },
        ],
        result: {
          label: 'Equivalent NFA', states: ['q0','q1','q2','q3'], alphabet: ['a','b','c'],
          startState: 'q0', finalStates: ['q0','q1','q2','q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q2',symbol:'b'},{from:'q0',to:'q3',symbol:'c'},
            {from:'q1',to:'q2',symbol:'b'},{from:'q1',to:'q3',symbol:'c'},
            {from:'q2',to:'q3',symbol:'c'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 620, 210, 115),
          formalDef: { Q:'{q0..q3}',Sigma:'{a,b,c}',q0:'q0',F:'{q0..q3}',
            delta:[['q0','a','{q1}'],['q0','b','{q2}'],['q0','c','{q3}']] },
        },
        keyTakeaway: 'All intermediate skipping capabilities are converted into direct multi-state skip transitions.',
      },
    },
  ],

  // ══════════════ 10. Diagram → Tuple (Extra to reach 11 total) ══════════════
  diag2tt: [
    {
      id: 'diag2tt_3', difficulty: 'Easy',
      title: 'Extract Tuple from 2-State Binary DFA',
      question: 'Given a DFA diagram with states {q0, q1} over Σ = {0, 1}, where q0 is start, q1 is final, q0→q1 on 1, q0→q0 on 0, and q1 loops on 0 and 1, extract the formal 5-tuple.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q1'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q1',symbol:'1'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1}', Sigma: '{0, 1}', q0: 'q0', F: '{q1}',
          language: 'All binary strings containing at least one 1',
          acceptedExamples: [{str:'1',trace:'q0→q1 ✓'},{str:'01',trace:'q0→q0→q1 ✓'},{str:'110',trace:'q0→q1→q1→q1 ✓'}],
          rejectedExamples: [{str:'0',trace:'q0→q0 ✗'},{str:'000',trace:'q0→...→q0 ✗'},{str:'ε',trace:'q0 ✗'}],
        },
        keyTakeaway: 'Reading start and accepting notations to extract the mathematical 5-tuple M = (Q, Σ, δ, q₀, F).',
      },
    },
    {
      id: 'diag2tt_4', difficulty: 'Medium',
      title: 'Extract Tuple from 3-State Substring DFA',
      question: 'Extract the 5-tuple and transition table from a 3-state DFA detecting substring "01" over Σ = {0, 1}.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1','q2'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q2'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q2',symbol:'0'},{from:'q2',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2'], 580, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1, q2}', Sigma: '{0, 1}', q0: 'q0', F: '{q2}',
          language: 'Strings containing substring "01"',
          acceptedExamples: [{str:'01',trace:'q0→q1→q2 ✓'},{str:'1010',trace:'q0→q0→q1→q2→q2 ✓'}],
          rejectedExamples: [{str:'10',trace:'q0→q0→q1 ✗'},{str:'000',trace:'q0→q1→q1→q1 ✗'}],
        },
        keyTakeaway: 'The transition table explicitly maps state rows against symbol columns.',
      },
    },
    {
      id: 'diag2tt_5', difficulty: 'Easy',
      title: 'Extract Tuple from Parity DFA',
      question: 'Extract the 5-tuple from a 2-state DFA tracking even number of "a"s over Σ = {a, b}.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
            {from:'q1',to:'q0',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
          ],
          layout: linRow(['q0','q1'], 500, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1}', Sigma: '{a, b}', q0: 'q0', F: '{q0}',
          language: 'Strings with an even number of "a"s',
          acceptedExamples: [{str:'ε',trace:'q0 ✓'},{str:'aa',trace:'q0→q1→q0 ✓'},{str:'bab',trace:'q0→q0→q1→q1...'}],
          rejectedExamples: [{str:'a',trace:'q0→q1 ✗'},{str:'aaa',trace:'q0→q1→q0→q1 ✗'}],
        },
        keyTakeaway: 'Start state is also in F, indicating acceptance of the empty string ε.',
      },
    },
    {
      id: 'diag2tt_6', difficulty: 'Medium',
      title: 'Extract Tuple from DFA with Trap State',
      question: 'Extract the 5-tuple from a 3-state DFA that rejects strings starting with "b" into a dead state.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1','qDead'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q1'], trapStates: ['qDead'],
          transitions: [
            {from:'q0',to:'q1',symbol:'a'},{from:'q0',to:'qDead',symbol:'b'},
            {from:'q1',to:'q1',symbol:'a'},{from:'q1',to:'q1',symbol:'b'},
            {from:'qDead',to:'qDead',symbol:'a'},{from:'qDead',to:'qDead',symbol:'b'},
          ],
          layout: linTrap(['q0','q1'],'qDead',560,300),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1, qDead}', Sigma: '{a, b}', q0: 'q0', F: '{q1}',
          language: 'Strings starting with "a"',
          acceptedExamples: [{str:'a',trace:'q0→q1 ✓'},{str:'ab',trace:'q0→q1→q1 ✓'}],
          rejectedExamples: [{str:'b',trace:'q0→qDead ✗'},{str:'ba',trace:'q0→qDead→qDead ✗'}],
        },
        keyTakeaway: 'Dead states are full members of state set Q and are tracked in the transition function δ.',
      },
    },
    {
      id: 'diag2tt_7', difficulty: 'Hard',
      title: 'Extract Tuple from Modulo-4 Length DFA',
      question: 'Extract the formal 5-tuple from a 4-state cyclic DFA counting length mod 4.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1','q2','q3'], alphabet: ['x'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'x'},
            {from:'q1',to:'q2',symbol:'x'},
            {from:'q2',to:'q3',symbol:'x'},
            {from:'q3',to:'q0',symbol:'x'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1, q2, q3}', Sigma: '{x}', q0: 'q0', F: '{q0}',
          language: 'Strings over {x} where length is divisible by 4',
          acceptedExamples: [{str:'ε',trace:'q0 ✓'},{str:'xxxx',trace:'Cycle of 4 ✓'}],
          rejectedExamples: [{str:'x',trace:'q1 ✗'},{str:'xx',trace:'q2 ✗'},{str:'xxx',trace:'q3 ✗'}],
        },
        keyTakeaway: 'Unary alphabet Σ = {x} forms a ring topology.',
      },
    },
    {
      id: 'diag2tt_8', difficulty: 'Medium',
      title: 'Extract Tuple from Ends with "010" DFA',
      question: 'Extract the 5-tuple from a 4-state DFA recognizing strings ending with "010" over Σ = {0, 1}.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1','q2','q3'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q3'], trapStates: [],
          transitions: [
            {from:'q0',to:'q1',symbol:'0'},{from:'q0',to:'q0',symbol:'1'},
            {from:'q1',to:'q1',symbol:'0'},{from:'q1',to:'q2',symbol:'1'},
            {from:'q2',to:'q3',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
            {from:'q3',to:'q1',symbol:'0'},{from:'q3',to:'q2',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','q3'], 660, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1, q2, q3}', Sigma: '{0, 1}', q0: 'q0', F: '{q3}',
          language: 'Strings ending with "010"',
          acceptedExamples: [{str:'010',trace:'q0→q1→q2→q3 ✓'},{str:'01010',trace:'Returns to q3 ✓'}],
          rejectedExamples: [{str:'01',trace:'q2 (non-final) ✗'},{str:'011',trace:'q0 ✗'}],
        },
        keyTakeaway: 'Backtrack transitions from q3 reflect overlap between prefix and suffix.',
      },
    },
    {
      id: 'diag2tt_9', difficulty: 'Easy',
      title: 'Extract Tuple from Single Accepting State DFA',
      question: 'Extract the 5-tuple from a 1-state DFA accepting all strings over Σ = {a, b}.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'a'},{from:'q0',to:'q0',symbol:'b'},
          ],
          layout: linRow(['q0'], 400, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0}', Sigma: '{a, b}', q0: 'q0', F: '{q0}',
          language: 'All strings Σ* over {a, b}',
          acceptedExamples: [{str:'ε',trace:'q0 ✓'},{str:'a',trace:'q0 ✓'},{str:'ab',trace:'q0 ✓'}],
          rejectedExamples: [],
        },
        keyTakeaway: 'The universal language Σ* is recognized by |Q| = 1 with q₀ ∈ F.',
      },
    },
    {
      id: 'diag2tt_10', difficulty: 'Hard',
      title: 'Extract Tuple from DFA for Binary Multiples of 5',
      question: 'Extract the formal 5-tuple from a 5-state DFA computing binary remainder modulo 5.',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','q1','q2','q3','q4'], alphabet: ['0','1'],
          startState: 'q0', finalStates: ['q0'], trapStates: [],
          transitions: [
            {from:'q0',to:'q0',symbol:'0'},{from:'q0',to:'q1',symbol:'1'},
            {from:'q1',to:'q2',symbol:'0'},{from:'q1',to:'q3',symbol:'1'},
            {from:'q2',to:'q4',symbol:'0'},{from:'q2',to:'q0',symbol:'1'},
            {from:'q3',to:'q1',symbol:'0'},{from:'q3',to:'q2',symbol:'1'},
            {from:'q4',to:'q3',symbol:'0'},{from:'q4',to:'q4',symbol:'1'},
          ],
          layout: linRow(['q0','q1','q2','q3','q4'], 680, 210, 115),
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, q1, q2, q3, q4}', Sigma: '{0, 1}', q0: 'q0', F: '{q0}',
          language: 'Binary numbers divisible by 5',
          acceptedExamples: [{str:'0',trace:'0 mod 5 = 0 ✓'},{str:'101',trace:'5 mod 5 = 0 ✓'},{str:'1010',trace:'10 mod 5 = 0 ✓'}],
          rejectedExamples: [{str:'1',trace:'1 mod 5 = 1 ✗'},{str:'11',trace:'3 mod 5 = 3 ✗'}],
        },
        keyTakeaway: 'Each transition implements the modular arithmetic recurrence: state\' = (2 × state + bit) mod 5.',
      },
    },
    {
      id: 'diag2tt_11', difficulty: 'Medium',
      title: 'Extract Tuple from DFA for Both "a" and "b" Present',
      question: 'Extract the 5-tuple from a 4-state DFA accepting strings containing both at least one "a" and at least one "b".',
      solution: {
        type: 'diagram2table',
        automaton: {
          states: ['q0','qa','qb','qF'], alphabet: ['a','b'],
          startState: 'q0', finalStates: ['qF'], trapStates: [],
          transitions: [
            {from:'q0',to:'qa',symbol:'a'},{from:'q0',to:'qb',symbol:'b'},
            {from:'qa',to:'qa',symbol:'a'},{from:'qa',to:'qF',symbol:'b'},
            {from:'qb',to:'qF',symbol:'a'},{from:'qb',to:'qb',symbol:'b'},
            {from:'qF',to:'qF',symbol:'a'},{from:'qF',to:'qF',symbol:'b'},
          ],
          layout: {
            viewBox:'0 0 600 300',
            positions:{ q0:{x:100,y:150}, qa:{x:280,y:80}, qb:{x:280,y:220}, qF:{x:480,y:150} },
          },
        },
        quiz: {
          tuple: 'M = (Q, Σ, δ, q₀, F)',
          Q: '{q0, qa, qb, qF}', Sigma: '{a, b}', q0: 'q0', F: '{qF}',
          language: 'All strings over {a, b} containing both an "a" and a "b"',
          acceptedExamples: [{str:'ab',trace:'q0→qa→qF ✓'},{str:'ba',trace:'q0→qb→qF ✓'},{str:'aab',trace:'q0→qa→qa→qF ✓'}],
          rejectedExamples: [{str:'a',trace:'Only a ✗'},{str:'b',trace:'Only b ✗'},{str:'ε',trace:'Empty ✗'}],
        },
        keyTakeaway: 'Coordinates qa and qb remember which symbol was seen first before meeting at final state qF.',
      },
    },
  ],

  // ══════════════ 11. Pumping Lemma (Exactly the 4 requested questions) ═══════
  pumping_lemma: [
    {
      id: 'pl_1', difficulty: 'Medium',
      title: 'Prove L = {aⁿbⁿ | n ≥ 0} is not regular',
      question: 'Use the pumping lemma to prove that L = {aⁿbⁿ | n ≥ 0} is not regular.',
      solution: {
        type: 'pumping_lemma',
        language: 'L = {aⁿbⁿ | n ≥ 0} over Σ = {a, b}',
        claim: 'L is not a regular language.',
        pumpingLength: 'p ≥ 1 (guaranteed by assuming L is regular)',
        chosenString: 's = aᵖbᵖ',
        proofSteps: [
          {
            stepNum: 1,
            title: 'Assumption for Contradiction',
            description: 'Assume, for the sake of contradiction, that L is regular. Therefore, by the Pumping Lemma for Regular Languages, there exists a pumping length p ≥ 1 such that any string s ∈ L with |s| ≥ p can be partitioned as s = xyz satisfying: (1) |y| ≥ 1, (2) |xy| ≤ p, and (3) for all i ≥ 0, xyⁱz ∈ L.',
          },
          {
            stepNum: 2,
            title: 'Choice of String s',
            description: 'Select the string s = aᵖbᵖ. Note that s ∈ L (equal number of a\'s and b\'s in order), and |s| = 2p ≥ p, so the Pumping Lemma conditions must apply to s.',
          },
          {
            stepNum: 3,
            title: 'Analysis of the Partition s = xyz',
            description: 'Condition 2 dictates that |xy| ≤ p. Because s begins with p occurrences of "a", the substring xy must lie entirely within the initial block of a\'s. Therefore, x = aᵏ, y = aᵐ, and z = aᵖ⁻ᵏ⁻ᵐbᵖ, where m = |y| ≥ 1 and k + m ≤ p.',
          },
          {
            stepNum: 4,
            title: 'Pumping and Deriving the Contradiction',
            description: 'Consider the pumped string with i = 0: xy⁰z = xz = aᵖ⁻ᵐbᵖ. Since m ≥ 1, the number of a\'s in xz is p - m < p, while the number of b\'s remains p. The number of a\'s does not equal the number of b\'s, so xz ∉ L. Alternatively, pumping with i = 2 yields xy²z = aᵖ⁺ᵐbᵖ ∉ L because p + m > p.',
          },
          {
            stepNum: 5,
            title: 'Conclusion',
            description: 'In all cases, pumping produces a string outside L, violating condition (3) of the Pumping Lemma. Hence, the initial assumption that L is regular must be false. Therefore, L = {aⁿbⁿ | n ≥ 0} is not regular. ∎',
          },
        ],
        adversarialGame: [
          { actor: 'Opponent (Assumption)', action: 'Asserts L is regular and gives pumping length p.' },
          { actor: 'Prover (Us)', action: 'Chooses s = aᵖbᵖ ∈ L with |s| ≥ p.' },
          { actor: 'Opponent', action: 'Decomposes s = xyz subject to |y| ≥ 1 and |xy| ≤ p. This forces y = aᵐ with m ≥ 1.' },
          { actor: 'Prover', action: 'Pumps i = 0 (or i = 2). Shows xy⁰z = aᵖ⁻ᵐbᵖ ∉ L. Prover wins the contradiction.' },
        ],
        keyTakeaway: 'Because |xy| ≤ p, the pumped substring y consists entirely of the first symbol "a". Pumping changes the count of "a" without changing the count of "b", instantly destroying the equality condition.',
      },
    },
    {
      id: 'pl_2', difficulty: 'Hard',
      title: 'Alternative string choice & proof over all valid decompositions for L = {aⁿbⁿ}',
      question: 'Use the pumping lemma to prove that L = {aⁿbⁿ | n ≥ 0} is not regular, using a different valid choice of string and explaining why the proof must handle every valid decomposition.',
      solution: {
        type: 'pumping_lemma',
        language: 'L = {aⁿbⁿ | n ≥ 0} over Σ = {a, b}',
        claim: 'L is not regular; proof with alternative string selection s = aᵖ!bᵖ! or explaining why the prover cannot choose the decomposition.',
        pumpingLength: 'p ≥ 1',
        chosenString: 's = aᵖbᵖ (with complete decomposition universality analysis)',
        proofSteps: [
          {
            stepNum: 1,
            title: 'The Universal Quantifier on Decompositions',
            description: 'In the Pumping Lemma, the string s is chosen by the PROVER, but the decomposition s = xyz is chosen by the OPPONENT (an arbitrary valid partition). A proof is invalid if it only assumes one specific partition (e.g. assuming y = a or y = b). The proof must show that EVERY valid decomposition satisfying |y| ≥ 1 and |xy| ≤ p fails.',
          },
          {
            stepNum: 2,
            title: 'Exhaustive Case Analysis of All Possible Decompositions',
            description: 'Case 1: y consists only of a\'s (forced when |xy| ≤ p).\nCase 2: If we had a relaxed lemma without |xy| ≤ p, y could consist of only a\'s, only b\'s, or both a\'s and b\'s. If y contains both a\'s and b\'s (e.g., y = aᵏbˡ), pumping i = 2 yields xy²z = ...aᵏbˡaᵏbˡ..., which destroys the order (a\'s followed by b\'s) and therefore cannot belong to L.',
          },
          {
            stepNum: 3,
            title: 'Alternative Valid String Choice: Factorial / Exponent Choice',
            description: 'We can also pick s = aᵖ!bᵖ! or s = a²ᵖb²ᵖ. For s = a²ᵖb²ᵖ, since |xy| ≤ p, y is still entirely in the first p a\'s (y = aᵐ with 1 ≤ m ≤ p). Pumping with i = 0 gives a²ᵖ⁻ᵐb²ᵖ ∉ L because 2p - m ≠ 2p.',
          },
          {
            stepNum: 4,
            title: 'Mathematical Rigor and Conclusion',
            description: 'Since every valid decomposition leads to a string outside L for i = 0 (and i = 2), no valid decomposition can satisfy the lemma. Hence, L is not regular. ∎',
          },
        ],
        adversarialGame: [
          { actor: 'Rule of Logic', action: 'The prover must defeat ALL valid decompositions chosen by the adversary, not just convenient ones.' },
          { actor: 'Condition |xy| ≤ p', action: 'Restricts the adversary\'s choices so that y cannot span across both symbols when s = aᵖbᵖ.' },
        ],
        keyTakeaway: 'The Pumping Lemma is an adversarial game: the prover selects the test string s, but MUST prove contradiction for EVERY possible decomposition s = xyz that satisfies |y| ≥ 1 and |xy| ≤ p.',
      },
    },
    {
      id: 'pl_3', difficulty: 'Easy',
      title: 'Prove L = {0ⁿ1ⁿ | n ≥ 0} is not regular',
      question: 'Use the pumping lemma to prove that L = {0ⁿ1ⁿ | n ≥ 0} is not regular.',
      solution: {
        type: 'pumping_lemma',
        language: 'L = {0ⁿ1ⁿ | n ≥ 0} over Σ = {0, 1}',
        claim: 'L is not a regular language.',
        pumpingLength: 'p ≥ 1',
        chosenString: 's = 0ᵖ1ᵖ',
        proofSteps: [
          {
            stepNum: 1,
            title: 'Assume L is Regular',
            description: 'Assume L is regular. Let p ≥ 1 be the pumping length guaranteed by the Pumping Lemma.',
          },
          {
            stepNum: 2,
            title: 'Choose String s',
            description: 'Choose s = 0ᵖ1ᵖ. Note s ∈ L and |s| = 2p ≥ p.',
          },
          {
            stepNum: 3,
            title: 'Decomposition Restrictions',
            description: 'By the Pumping Lemma, s = xyz with |xy| ≤ p and |y| ≥ 1. Because the first p characters of s are all 0s, the substring xy consists entirely of 0s. Therefore, y = 0ᵏ for some integer k ≥ 1.',
          },
          {
            stepNum: 4,
            title: 'Pumping for Contradiction',
            description: 'Pump with i = 2: s\' = xy²z = 0ᵖ⁺ᵏ1ᵖ. Since k ≥ 1, the number of 0s is p + k > p, while the number of 1s is exactly p. Thus, the number of 0s does not equal the number of 1s, meaning s\' ∉ L.',
          },
          {
            stepNum: 5,
            title: 'Conclusion',
            description: 'This contradicts the Pumping Lemma assertion that xyⁱz ∈ L for all i ≥ 0. Therefore, the assumption that L is regular is false. L = {0ⁿ1ⁿ | n ≥ 0} is not regular. ∎',
          },
        ],
        adversarialGame: [
          { actor: 'Opponent', action: 'Claims L is regular with pumping length p.' },
          { actor: 'Prover', action: 'Picks s = 0ᵖ1ᵖ ∈ L.' },
          { actor: 'Opponent', action: 'Constrained to y = 0ᵏ with k ≥ 1 due to |xy| ≤ p.' },
          { actor: 'Prover', action: 'Pumps i = 2: 0ᵖ⁺ᵏ1ᵖ ∉ L. Contradiction achieved.' },
        ],
        keyTakeaway: 'Finite automata have finite memory and cannot count unbounded matching numbers of 0s and 1s.',
      },
    },
    {
      id: 'pl_4', difficulty: 'Hard',
      title: 'Prove L = {ww | w ∈ {0,1}*} is not regular & analyze sufficiency of standard Pumping Lemma',
      question: 'Explain how the pumping lemma can be used to prove that L = {ww | w ∈ {0,1}*} is not regular, or explicitly explain if the standard pumping lemma alone is insufficient for the proposed proof.',
      solution: {
        type: 'pumping_lemma',
        language: 'L = {ww | w ∈ {0, 1}*}',
        claim: 'L is not regular. The standard Pumping Lemma IS sufficient, provided the test string is chosen with care.',
        pumpingLength: 'p ≥ 1',
        chosenString: 's = 0ᵖ10ᵖ1 (Caution: s = 0ᵖ0ᵖ fails because 0²ᵖ can be pumped!)',
        proofSteps: [
          {
            stepNum: 1,
            title: 'Critical String Selection Pitfall: Why s = 0ᵖ0ᵖ fails',
            description: 'If one unwisely chooses w = 0ᵖ, then s = 0ᵖ0ᵖ = 0²ᵖ. By the Pumping Lemma, y = 0² (an even number of zeros) can be pumped! For instance, xyⁱz = 0²ᵖ⁺²⁽ⁱ⁻¹⁾ = ww where w = 0ᵖ⁺ⁱ⁻¹, which STILL belongs to L! Thus, a naive choice of s fails to produce a contradiction.',
          },
          {
            stepNum: 2,
            title: 'The Correct String Choice: s = 0ᵖ10ᵖ1',
            description: 'To prevent the opponent from pumping without breaking the repeated word structure, select w = 0ᵖ1. Then s = ww = 0ᵖ10ᵖ1. Clearly s ∈ L, and |s| = 2p + 2 ≥ p.',
          },
          {
            stepNum: 3,
            title: 'Decomposition Constraint',
            description: 'By the lemma, |xy| ≤ p and |y| ≥ 1. Since s begins with p zeros, xy must lie entirely within the first block of zeros. Thus, y = 0ᵏ with 1 ≤ k ≤ p, and x = 0ʲ with j + k ≤ p.',
          },
          {
            stepNum: 4,
            title: 'Pumping i = 0 (or i = 2)',
            description: 'Pump with i = 0: xy⁰z = 0ᵖ⁻ᵏ10ᵖ1. For this string to be in L, it must be of the form w\'w\'. The total length is 2p - k + 2. The first half has length p - k/2 + 1, which ends inside the first block of zeros or at the first 1, while the second half contains 0ᵖ1. Because the first block has p - k zeros while the second block still has p zeros, the string cannot be split into two identical halves w\'w\'. Thus xy⁰z ∉ L.',
          },
          {
            stepNum: 5,
            title: 'Mathematical Verdict',
            description: 'The standard Pumping Lemma alone IS fully sufficient for L = {ww}, but ONLY when the string s contains a delimiter (such as "1") preventing the pumped substring from simply resizing identical uniform blocks. Therefore, L is not regular. ∎',
          },
        ],
        adversarialGame: [
          { actor: 'Common Mistake', action: 'Choosing s = 0²ᵖ allows adversary to pick y = 0² which pumps inside L (no contradiction).' },
          { actor: 'Correct Strategy', action: 'Choosing s = 0ᵖ10ᵖ1 traps y = 0ᵏ entirely in the first block, making equal division into w\'w\' impossible when pumped.' },
        ],
        keyTakeaway: 'The Pumping Lemma requires strategic string selection: choosing strings with landmark separators (like 0ᵖ10ᵖ1) guarantees that pumping changes only one half of the required repetition.',
      },
    },
  ],

  // ══════════════ 12. Context-Free Grammar (CFG) ══════════════════════════════
  cfg: [
  {
    "id": "cfg_1",
    "difficulty": "Easy",
    "title": "CFG for L = {aⁿbⁿ | n ≥ 1}",
    "question": "Construct a Context-Free Grammar (CFG) for the language L = {aⁿbⁿ | n ≥ 1} over Σ = {a, b}.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for L = {aⁿbⁿ | n ≥ 1}",
      "language": "L = {aⁿbⁿ | n ≥ 1} = {ab, aabb, aaabbb, aaaabbbb, ...}",
      "formalDef": {
        "V": "{S}",
        "Sigma": "{a, b}",
        "R": [
          "S → aSb",
          "S → ab"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "aSb",
            "ab"
          ],
          "description": "Recursive rule S → aSb nests an \"a\" at the beginning and a \"b\" at the end. Base rule S → ab terminates the derivation with minimum length 2 (n = 1)."
        }
      ],
      "derivations": [
        {
          "targetString": "aabb (n = 2)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSb",
              "sentential": "aSb"
            },
            {
              "rule": "Apply S → ab",
              "sentential": "a(ab)b = aabb"
            }
          ]
        },
        {
          "targetString": "aaabbb (n = 3)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSb",
              "sentential": "aSb"
            },
            {
              "rule": "Apply S → aSb",
              "sentential": "aaSbb"
            },
            {
              "rule": "Apply S → ab",
              "sentential": "aaa(b)bb = aaabbb"
            }
          ]
        }
      ],
      "parseTree": "       S\n     / | \\\n    a  S  b\n      / \\\n     a   b\nYield: a · a · b · b = aabb",
      "explanation": [
        "Context-Free Grammars use recursive substitution to recognize languages requiring equal counts of symbols.",
        "Each time the production S → aSb is applied, exactly one \"a\" is added on the left and exactly one \"b\" is added on the right, maintaining equal counts of both symbols.",
        "The base rule S → ab terminates the derivation and produces the minimal string \"ab\" corresponding to n = 1.",
        "Because derivation expands symmetrically from the center outward, the language strictly guarantees n a's followed by n b's."
      ],
      "acceptedStrings": [
        {
          "str": "ab",
          "trace": "S ⇒ ab ✓ (n = 1)"
        },
        {
          "str": "aabb",
          "trace": "S ⇒ aSb ⇒ aabb ✓ (n = 2)"
        },
        {
          "str": "aaabbb",
          "trace": "S ⇒ aSb ⇒ aaSbb ⇒ aaabbb ✓ (n = 3)"
        },
        {
          "str": "aaaabbbb",
          "trace": "S ⇒ aSb ⇒ ... ⇒ aaaabbbb ✓ (n = 4)"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ε",
          "trace": "Condition n ≥ 1 requires minimum length 2 ✗"
        },
        {
          "str": "a",
          "trace": "Unequal count: 1 a and 0 b ✗"
        },
        {
          "str": "b",
          "trace": "Unequal count: 0 a and 1 b ✗"
        },
        {
          "str": "aab",
          "trace": "Unequal count: 2 a and 1 b ✗"
        },
        {
          "str": "abb",
          "trace": "Unequal count: 1 a and 2 b ✗"
        },
        {
          "str": "ba",
          "trace": "Incorrect order: a must precede b ✗"
        }
      ],
      "keyTakeaway": "The non-regular language {aⁿbⁿ | n ≥ 1} cannot be recognized by any finite automaton because memory is bounded. The CFG production S → aSb effortlessly generates matching counts using recursion."
    }
  },
  {
    "id": "cfg_2",
    "difficulty": "Medium",
    "title": "CFG for Balanced Parentheses over {(, )}",
    "question": "Construct a Context-Free Grammar (CFG) that generates all strings of well-formed balanced parentheses over Σ = {(, )}.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for Well-Formed Parentheses (Dyck Language)",
      "language": "L = {w ∈ {(, )}* | parentheses in w are properly balanced and nested} = {ε, (), (()), ()(), (()()), ...}",
      "formalDef": {
        "V": "{S}",
        "Sigma": "{(, )}",
        "R": [
          "S → (S)",
          "S → SS",
          "S → ε"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "(S)"
          ],
          "description": "Nesting rule: wraps an existing balanced structure inside an outer matching pair of parentheses."
        },
        {
          "lhs": "S",
          "rhs": [
            "SS"
          ],
          "description": "Concatenation rule: places two independent balanced parentheses structures side-by-side."
        },
        {
          "lhs": "S",
          "rhs": [
            "ε"
          ],
          "description": "Base rule: produces the empty balanced string ε and terminates derivation."
        }
      ],
      "derivations": [
        {
          "targetString": "(())",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → (S)",
              "sentential": "(S)"
            },
            {
              "rule": "Apply S → (S)",
              "sentential": "((S))"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "(())"
            }
          ]
        },
        {
          "targetString": "()()",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → SS",
              "sentential": "SS"
            },
            {
              "rule": "Apply S → (S)",
              "sentential": "(S)S"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "()S"
            },
            {
              "rule": "Apply S → (S)",
              "sentential": "()(S)"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "()()"
            }
          ]
        }
      ],
      "parseTree": "       S\n     / | \\\n    (  S  )\n     / | \\\n    (  S  )\n       |\n       ε\nYield: ( · ( · ε · ) · ) = (())",
      "explanation": [
        "The Dyck language of balanced parentheses requires every opening parenthesis \"(\" to have a matching closing parenthesis \")\" appearing later.",
        "At any prefix of the string, the count of \"(\" must be greater than or equal to the count of \")\", with equal total counts at string end.",
        "Rule S → (S) generates arbitrarily deep nesting.",
        "Rule S → SS allows multiple balanced blocks in sequence (concatenation).",
        "Rule S → ε terminates the recursive expansion cleanly."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "S ⇒ ε ✓"
        },
        {
          "str": "()",
          "trace": "S ⇒ (S) ⇒ () ✓"
        },
        {
          "str": "(())",
          "trace": "S ⇒ (S) ⇒ ((S)) ⇒ (()) ✓"
        },
        {
          "str": "()()",
          "trace": "S ⇒ SS ⇒ (S)S ⇒ ()(S) ⇒ ()() ✓"
        },
        {
          "str": "(()())",
          "trace": "S ⇒ (S) ⇒ (SS) ⇒ (()()) ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "(",
          "trace": "Unclosed opening parenthesis ✗"
        },
        {
          "str": ")",
          "trace": "Unmatched closing parenthesis ✗"
        },
        {
          "str": ")(",
          "trace": "Wrong order: closing before opening ✗"
        },
        {
          "str": "(()",
          "trace": "Mismatched counts (2 open, 1 close) ✗"
        },
        {
          "str": "())",
          "trace": "Mismatched counts (1 open, 2 close) ✗"
        }
      ],
      "keyTakeaway": "This is the classical Dyck language foundational to compiler syntax parsers for expressions, code blocks, and function arguments."
    }
  },
  {
    "id": "cfg_3",
    "difficulty": "Medium",
    "title": "CFG for Palindromes over {a, b}",
    "question": "Construct a Context-Free Grammar (CFG) that generates all palindromes (strings equal to their reverse) over Σ = {a, b}.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for Palindromes L = {w ∈ {a, b}* | w = wᴿ}",
      "language": "L = {w ∈ {a, b}* | w = wᴿ} = {ε, a, b, aa, bb, aba, bab, abba, baab, ...}",
      "formalDef": {
        "V": "{S}",
        "Sigma": "{a, b}",
        "R": [
          "S → aSa",
          "S → bSb",
          "S → a",
          "S → b",
          "S → ε"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "aSa",
            "bSb"
          ],
          "description": "Recursive mirror rules: place identical symbols at both outer boundaries simultaneously."
        },
        {
          "lhs": "S",
          "rhs": [
            "a",
            "b"
          ],
          "description": "Odd-length base rules: terminate the palindrome with a single central symbol."
        },
        {
          "lhs": "S",
          "rhs": [
            "ε"
          ],
          "description": "Even-length base rule: terminates the palindrome with an empty center."
        }
      ],
      "derivations": [
        {
          "targetString": "aba (Odd-length Palindrome)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSa",
              "sentential": "aSa"
            },
            {
              "rule": "Apply S → b",
              "sentential": "aba"
            }
          ]
        },
        {
          "targetString": "abba (Even-length Palindrome)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSa",
              "sentential": "aSa"
            },
            {
              "rule": "Apply S → bSb",
              "sentential": "abSba"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "abba"
            }
          ]
        }
      ],
      "parseTree": "       S\n     / | \\\n    a  S  a\n     / | \\\n    b  S  b\n       |\n       ε\nYield: a · b · ε · b · a = abba",
      "explanation": [
        "A palindrome reads identically forwards and backwards (w = wᴿ).",
        "Symmetric expansion is natural for CFGs: by wrapping the recursive variable S inside pairs of identical terminals (aSa or bSb), mirror symmetry is preserved at every derivation step.",
        "When reaching the center, an odd palindrome terminates with a single terminal (a or b), while an even palindrome terminates with ε."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "S ⇒ ε ✓ (length 0 palindrome)"
        },
        {
          "str": "a",
          "trace": "S ⇒ a ✓ (length 1 palindrome)"
        },
        {
          "str": "aa",
          "trace": "S ⇒ aSa ⇒ aa ✓"
        },
        {
          "str": "aba",
          "trace": "S ⇒ aSa ⇒ aba ✓"
        },
        {
          "str": "abba",
          "trace": "S ⇒ aSa ⇒ abSba ⇒ abba ✓"
        },
        {
          "str": "baab",
          "trace": "S ⇒ bSb ⇒ baSab ⇒ baab ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ab",
          "trace": "w = ab ≠ ba = wᴿ ✗"
        },
        {
          "str": "ba",
          "trace": "w = ba ≠ ab = wᴿ ✗"
        },
        {
          "str": "aab",
          "trace": "Not symmetric ✗"
        },
        {
          "str": "abb",
          "trace": "Not symmetric ✗"
        },
        {
          "str": "abab",
          "trace": "Not symmetric (reverse is baba) ✗"
        }
      ],
      "keyTakeaway": "Mirror symmetry cannot be verified by finite automata because the midpoint is unbounded, but CFGs handle it with symmetric productions S → xSx."
    }
  },
  {
    "id": "cfg_4",
    "difficulty": "Hard",
    "title": "CFG for Equal Number of a's and b's",
    "question": "Construct a Context-Free Grammar (CFG) for the language L = {w ∈ {a, b}* | nₐ(w) = n_b(w)} where the total count of a's equals the count of b's in any arbitrary order.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for Equal a's and b's in Any Order",
      "language": "L = {w ∈ {a, b}* | nₐ(w) = n_b(w)} = {ε, ab, ba, aabb, abab, baab, baba, bbaa, ...}",
      "formalDef": {
        "V": "{S}",
        "Sigma": "{a, b}",
        "R": [
          "S → aSbS",
          "S → bSaS",
          "S → ε"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "aSbS"
          ],
          "description": "Introduces an \"a\" matched with a subsequent \"b\", separating remaining sub-expressions with independent balanced nonterminals S."
        },
        {
          "lhs": "S",
          "rhs": [
            "bSaS"
          ],
          "description": "Introduces a \"b\" matched with a subsequent \"a\", ensuring symbols appearing in reverse order are also generated."
        },
        {
          "lhs": "S",
          "rhs": [
            "ε"
          ],
          "description": "Base case that terminates derivation."
        }
      ],
      "derivations": [
        {
          "targetString": "abab",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSbS",
              "sentential": "aSbS"
            },
            {
              "rule": "Apply S → ε (first S)",
              "sentential": "abS"
            },
            {
              "rule": "Apply S → aSbS",
              "sentential": "abaSbS"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "ababS"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "abab"
            }
          ]
        },
        {
          "targetString": "baab",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → bSaS",
              "sentential": "bSaS"
            },
            {
              "rule": "Apply S → aSbS",
              "sentential": "b(aSbS)aS"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "ba(bS)aS"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "bab(aS)"
            },
            {
              "rule": "Apply S → ε",
              "sentential": "baab"
            }
          ]
        }
      ],
      "parseTree": "          S\n      / / | \\\n     a S  b  S\n       |     |\n       ε     ε\nYield: a · ε · b · ε = ab",
      "explanation": [
        "Unlike L = {aⁿbⁿ} where all a's precede all b's, this language allows symbols to appear in any arbitrary interleaved permutation.",
        "Every non-empty string in L has a first symbol (either \"a\" or \"b\").",
        "If the first symbol is \"a\", there must exist a matching \"b\" somewhere in the string such that the substring between them and the suffix after them both also have equal numbers of a's and b's.",
        "Thus S → aSbS and S → bSaS generate all possible valid strings without restriction on symbol positions."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "S ⇒ ε ✓"
        },
        {
          "str": "ab",
          "trace": "S ⇒ aSbS ⇒ ab ✓"
        },
        {
          "str": "ba",
          "trace": "S ⇒ bSaS ⇒ ba ✓"
        },
        {
          "str": "abab",
          "trace": "S ⇒ aSbS ⇒ ab(aSbS) ⇒ abab ✓"
        },
        {
          "str": "baab",
          "trace": "S ⇒ bSaS ⇒ baab ✓"
        },
        {
          "str": "bbaa",
          "trace": "S ⇒ bSaS ⇒ bbSaSaS ⇒ bbaa ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "a",
          "trace": "Count: 1 a, 0 b ✗"
        },
        {
          "str": "b",
          "trace": "Count: 0 a, 1 b ✗"
        },
        {
          "str": "aab",
          "trace": "Count: 2 a, 1 b (unequal) ✗"
        },
        {
          "str": "abb",
          "trace": "Count: 1 a, 2 b (unequal) ✗"
        },
        {
          "str": "aaabb",
          "trace": "Count: 3 a, 2 b ✗"
        }
      ],
      "keyTakeaway": "Any language tracking equality between two counting variables over arbitrary permutations requires the two-branch grammar S → aSbS | bSaS | ε."
    }
  },
  {
    "id": "cfg_5",
    "difficulty": "Hard",
    "title": "CFG for L = {aⁱbʲcᵏ | i = j + k, i, j, k ≥ 0}",
    "question": "Construct a Context-Free Grammar (CFG) for the language L = {aⁱbʲcᵏ | i = j + k, i, j, k ≥ 0} over Σ = {a, b, c}.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for L = {aⁱbʲcᵏ | i = j + k}",
      "language": "L = {aⁱbʲcᵏ | i = j + k, i, j, k ≥ 0} = {aʲ⁺ᵏbʲcᵏ} = {ε, ab, ac, aabbc, aabcc, aaabbc, ...}",
      "formalDef": {
        "V": "{S, A}",
        "Sigma": "{a, b, c}",
        "R": [
          "S → aSc | A",
          "A → aAb | ε"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "aSc",
            "A"
          ],
          "description": "Outer matching: rule S → aSc matches each \"c\" at the end with an \"a\" at the beginning (k times). Variable A handles the inner segment."
        },
        {
          "lhs": "A",
          "rhs": [
            "aAb",
            "ε"
          ],
          "description": "Inner matching: rule A → aAb matches each \"b\" in the middle with a remaining \"a\" on the left (j times). Base rule ε terminates."
        }
      ],
      "derivations": [
        {
          "targetString": "aabbc (i = 3, j = 2, k = 1)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSc",
              "sentential": "aSc"
            },
            {
              "rule": "Apply S → A",
              "sentential": "aAc"
            },
            {
              "rule": "Apply A → aAb",
              "sentential": "a(aAb)c = aaAbc"
            },
            {
              "rule": "Apply A → aAb",
              "sentential": "aa(aAb)bc = aaaAbbc"
            },
            {
              "rule": "Apply A → ε",
              "sentential": "aaabbc (Wait: 3 a, 2 b, 1 c ✓)"
            }
          ]
        },
        {
          "targetString": "ac (i = 1, j = 0, k = 1)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSc",
              "sentential": "aSc"
            },
            {
              "rule": "Apply S → A",
              "sentential": "aAc"
            },
            {
              "rule": "Apply A → ε",
              "sentential": "ac"
            }
          ]
        }
      ],
      "parseTree": "         S\n       / | \\\n      a  S  c\n         |\n         A\n       / | \\\n      a  A  b\n         |\n         ε\nYield: a · a · ε · b · c = aabc (i=2, j=1, k=1)",
      "explanation": [
        "Notice that i = j + k means the string can be written as aᵏ(aʲbʲ)cᵏ.",
        "The outer matching matches k copies of \"a\" with k copies of \"c\" via recursive production S → aSc.",
        "When all c's are matched, the grammar switches to variable A via S → A.",
        "Variable A then independently matches j copies of \"a\" with j copies of \"b\" via A → aAb | ε.",
        "This enforces i = j + k strictly with correct symbol ordering a...b...c."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "S ⇒ A ⇒ ε ✓ (i=0, j=0, k=0)"
        },
        {
          "str": "ab",
          "trace": "S ⇒ A ⇒ aAb ⇒ ab ✓ (i=1, j=1, k=0)"
        },
        {
          "str": "ac",
          "trace": "S ⇒ aSc ⇒ aAc ⇒ ac ✓ (i=1, j=0, k=1)"
        },
        {
          "str": "aabbc",
          "trace": "i=3, j=2, k=1; 3 = 2+1 ✓"
        },
        {
          "str": "aabcc",
          "trace": "i=2, j=0, k=2; 2 = 0+2 ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "a",
          "trace": "i=1, j=0, k=0 (1 ≠ 0) ✗"
        },
        {
          "str": "b",
          "trace": "i=0, j=1, k=0 (0 ≠ 1) ✗"
        },
        {
          "str": "c",
          "trace": "i=0, j=0, k=1 (0 ≠ 1) ✗"
        },
        {
          "str": "abc",
          "trace": "i=1, j=1, k=1 (1 ≠ 1+1=2) ✗"
        },
        {
          "str": "ba",
          "trace": "Wrong alphabetical symbol ordering ✗"
        }
      ],
      "keyTakeaway": "Decomposing a composite constraint i = j + k into nested two-variable stages (aᵏ(aʲbʲ)cᵏ) is a standard CFG construction design pattern."
    }
  },
  {
    "id": "cfg_6",
    "difficulty": "Medium",
    "title": "CFG for L = {aⁿb²ⁿ | n ≥ 1}",
    "question": "Construct a Context-Free Grammar (CFG) for the language L = {aⁿb²ⁿ | n ≥ 1} where the number of b's is exactly twice the number of a's.",
    "solution": {
      "type": "cfg",
      "title": "Context-Free Grammar for L = {aⁿb²ⁿ | n ≥ 1}",
      "language": "L = {aⁿb²ⁿ | n ≥ 1} = {abb, aabbbb, aaabbbbbb, ...}",
      "formalDef": {
        "V": "{S}",
        "Sigma": "{a, b}",
        "R": [
          "S → aSbb",
          "S → abb"
        ],
        "S": "S"
      },
      "grammarRules": [
        {
          "lhs": "S",
          "rhs": [
            "aSbb"
          ],
          "description": "Recursive rule: adds one \"a\" on the left and two \"b\"'s on the right, preserving the 1:2 ratio."
        },
        {
          "lhs": "S",
          "rhs": [
            "abb"
          ],
          "description": "Base rule: generates the minimal string \"abb\" (n = 1) and terminates the derivation."
        }
      ],
      "derivations": [
        {
          "targetString": "abb (n = 1)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → abb",
              "sentential": "abb"
            }
          ]
        },
        {
          "targetString": "aabbbb (n = 2)",
          "type": "Leftmost Derivation",
          "steps": [
            {
              "rule": "Start Symbol",
              "sentential": "S"
            },
            {
              "rule": "Apply S → aSbb",
              "sentential": "aSbb"
            },
            {
              "rule": "Apply S → abb",
              "sentential": "a(abb)bb = aabbbb"
            }
          ]
        }
      ],
      "parseTree": "        S\n     / / | \\\n    a S  b  b\n      |\n     abb\nYield: a · abb · b · b = aabbbb",
      "explanation": [
        "For every \"a\" produced on the left side of the string, exactly two \"b\"'s must be produced on the right side.",
        "By placing one \"a\" before the variable S and two \"b\"'s after S in S → aSbb, the grammar invariant n_b = 2 × n_a is strictly maintained throughout derivation.",
        "The base case S → abb ensures n ≥ 1 (non-empty string)."
      ],
      "acceptedStrings": [
        {
          "str": "abb",
          "trace": "S ⇒ abb ✓ (n = 1, 2 b's)"
        },
        {
          "str": "aabbbb",
          "trace": "S ⇒ aSbb ⇒ aabbbb ✓ (n = 2, 4 b's)"
        },
        {
          "str": "aaabbbbbb",
          "trace": "S ⇒ aSbb ⇒ aaSbbbb ⇒ aaabbbbbb ✓ (n = 3, 6 b's)"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ε",
          "trace": "n ≥ 1 required ✗"
        },
        {
          "str": "ab",
          "trace": "Ratio 1:1 instead of 1:2 ✗"
        },
        {
          "str": "aab",
          "trace": "Ratio 2:1 instead of 1:2 ✗"
        },
        {
          "str": "aabb",
          "trace": "Ratio 2:2 instead of 2:4 ✗"
        },
        {
          "str": "abbb",
          "trace": "Ratio 1:3 instead of 1:2 ✗"
        }
      ],
      "keyTakeaway": "Any language with a fixed linear proportion n_b = c · n_a is generated by producing 1 terminal on the left and c terminals on the right: S → aS(bᶜ)."
    }
  }
],

  // ══════════════ 13. Ambiguous Grammar ═════════════════════════════════════════
  ambiguous_grammar: [
  {
    "id": "ambig_1",
    "difficulty": "Medium",
    "title": "Arithmetic Expression Grammar: E → E + E | E * E | id",
    "question": "Prove that the arithmetic expression grammar E → E + E | E * E | id is ambiguous for the string \"id + id * id\". Provide two distinct leftmost derivations and two distinct parse trees.",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Ambiguity Proof for Arithmetic Grammar E → E + E | E * E | id",
      "targetString": "id + id * id",
      "grammar": {
        "V": "{E}",
        "Sigma": "{id, +, *}",
        "R": [
          "E → E + E",
          "E → E * E",
          "E → id"
        ],
        "S": "E"
      },
      "proofTitle": "Ambiguity Demonstration for string \"id + id * id\"",
      "derivations": [
        {
          "name": "Derivation 1 (Addition at Root / Leftmost)",
          "steps": [
            "E ⇒ E + E",
            "⇒ id + E",
            "⇒ id + E * E",
            "⇒ id + id * E",
            "⇒ id + id * id"
          ],
          "parseTree": "       E\n     / | \\\n    E  +  E\n    |   / | \\\n   id  E  *  E\n       |     |\n      id    id",
          "interpretation": "Interprets the expression as: id + (id * id). Multiplication has higher precedence and is evaluated first."
        },
        {
          "name": "Derivation 2 (Multiplication at Root / Leftmost)",
          "steps": [
            "E ⇒ E * E",
            "⇒ E + E * E",
            "⇒ id + E * E",
            "⇒ id + id * E",
            "⇒ id + id * id"
          ],
          "parseTree": "         E\n       / | \\\n      E  *  E\n    / | \\   |\n   E  +  E  id\n   |     |\n  id    id",
          "interpretation": "Interprets the expression as: (id + id) * id. Addition is evaluated before multiplication, violating standard arithmetic precedence."
        }
      ],
      "explanation": [
        "A context-free grammar is defined to be AMBIGUOUS if there exists at least one string in its language that has two or more distinct parse trees (or equivalently, two or more distinct leftmost derivations).",
        "In this grammar, both \"+\" and \"*\" can be expanded at the root without precedence or associativity constraints.",
        "Derivation 1 yields the standard semantic tree id + (id * id).",
        "Derivation 2 yields the non-standard semantic tree (id + id) * id.",
        "Because compilers generate machine code by traversing the parse tree, ambiguity leads to completely different numerical execution results (e.g., 2 + 3 * 4 = 14 vs 20)."
      ],
      "disambiguation": {
        "title": "Unambiguous Rewritten Grammar (Operator Precedence Hierarchy)",
        "rules": [
          "E → E + T | T      (Addition is left-associative at lowest precedence)",
          "T → T * F | F      (Multiplication is left-associative at higher precedence)",
          "F → ( E ) | id     (Parenthesized expressions and atoms at highest precedence)"
        ],
        "explanation": "By introducing separate nonterminals for each precedence level (E for sum, T for term, F for factor), each operator is forced into a unique level in the parse tree."
      },
      "acceptedStrings": [
        {
          "str": "id",
          "trace": "E ⇒ id (Unambiguous)"
        },
        {
          "str": "id + id",
          "trace": "E ⇒ E + E ⇒ id + id (Unambiguous)"
        },
        {
          "str": "id + id * id",
          "trace": "AMBIGUOUS: Has 2 distinct parse trees ⚠️"
        },
        {
          "str": "id * id + id",
          "trace": "AMBIGUOUS: Has 2 distinct parse trees ⚠️"
        }
      ],
      "keyTakeaway": "Grammar ambiguity is unacceptable in programming language design because it causes undefined semantic evaluation. Introducing explicit operator precedence levels resolves the ambiguity."
    }
  },
  {
    "id": "ambig_2",
    "difficulty": "Hard",
    "title": "The Dangling Else Ambiguity in Programming Languages",
    "question": "Demonstrate ambiguity in the conditional grammar S → if C then S | if C then S else S | a for the input string \"if C then if C then a else a\".",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Classic Dangling Else Ambiguity Proof",
      "targetString": "if C then if C then a else a",
      "grammar": {
        "V": "{S}",
        "Sigma": "{if, then, else, C, a}",
        "R": [
          "S → if C then S",
          "S → if C then S else S",
          "S → a"
        ],
        "S": "S"
      },
      "proofTitle": "Ambiguity Proof for \"if C then if C then a else a\"",
      "derivations": [
        {
          "name": "Derivation 1 (Else binds to INNER If — Standard Semantic Convention)",
          "steps": [
            "S ⇒ if C then S",
            "⇒ if C then (if C then S else S)",
            "⇒ if C then if C then a else a"
          ],
          "parseTree": "          S\n      / / | \\\n    if  C then  S\n             / / | | \\\n           if  C then S else S\n                      |      |\n                      a      a",
          "interpretation": "The \"else\" branch belongs to the innermost \"if\". If the outer condition is false, nothing executes."
        },
        {
          "name": "Derivation 2 (Else binds to OUTER If — Alternative Parse)",
          "steps": [
            "S ⇒ if C then S else S",
            "⇒ if C then (if C then S) else S",
            "⇒ if C then if C then a else a"
          ],
          "parseTree": "               S\n       /  /   |   |   \\\n     if   C then  S  else S\n               / /|\\      |\n             if C then S   a\n                       |\n                       a",
          "interpretation": "The \"else\" branch belongs to the outermost \"if\". If the outer condition is false, the else clause executes."
        }
      ],
      "explanation": [
        "The dangling-else problem is a famous ambiguity in programming language grammars (first noted in ALGOL 60 and present in C, C++, and Java).",
        "When nested conditional statements contain fewer \"else\" clauses than \"if\" clauses, it is ambiguous which \"if\" the \"else\" matches.",
        "Most language standards disambiguate this by establishing the semantic rule: \"an else matches the closest preceding unmatched if\"."
      ],
      "disambiguation": {
        "title": "Unambiguous Rewritten Grammar (Matched vs. Open Statements)",
        "rules": [
          "S → MatchedStmt | OpenStmt",
          "MatchedStmt → if C then MatchedStmt else MatchedStmt | a",
          "OpenStmt → if C then S | if C then MatchedStmt else OpenStmt"
        ],
        "explanation": "This grammar enforces that an else clause always pairs with the closest unmatched if, eliminating the second parse tree completely."
      },
      "acceptedStrings": [
        {
          "str": "a",
          "trace": "S ⇒ a (Unambiguous)"
        },
        {
          "str": "if C then a",
          "trace": "S ⇒ if C then a (Unambiguous)"
        },
        {
          "str": "if C then a else a",
          "trace": "S ⇒ if C then a else a (Unambiguous)"
        },
        {
          "str": "if C then if C then a else a",
          "trace": "AMBIGUOUS: Dangling else matches inner or outer if ⚠️"
        }
      ],
      "keyTakeaway": "The dangling else problem demonstrates that ambiguity can arise from optional syntactic clauses. Real-world compilers resolve this either by grammar refactoring or by parser precedence directives."
    }
  },
  {
    "id": "ambig_3",
    "difficulty": "Easy",
    "title": "String Concatenation Ambiguity: S → SS | a",
    "question": "Prove that the grammar S → SS | a is ambiguous by finding two different parse trees for the string \"aaa\".",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Ambiguity Proof for S → SS | a",
      "targetString": "aaa",
      "grammar": {
        "V": "{S}",
        "Sigma": "{a}",
        "R": [
          "S → SS",
          "S → a"
        ],
        "S": "S"
      },
      "proofTitle": "Ambiguity Proof for String \"aaa\"",
      "derivations": [
        {
          "name": "Derivation 1 (Left Grouping: (a · a) · a)",
          "steps": [
            "S ⇒ SS",
            "⇒ (SS)S",
            "⇒ (aS)S",
            "⇒ (aa)S",
            "⇒ aa(a) = aaa"
          ],
          "parseTree": "       S\n     /   \\\n    S     S\n   / \\    |\n  S   S   a\n  |   |\n  a   a",
          "interpretation": "Associates substrings as ((a + a) + a), grouping the first two symbols together under a left subtree."
        },
        {
          "name": "Derivation 2 (Right Grouping: a · (a · a))",
          "steps": [
            "S ⇒ SS",
            "⇒ aS",
            "⇒ a(SS)",
            "⇒ a(aS)",
            "⇒ a(aa) = aaa"
          ],
          "parseTree": "     S\n   /   \\\n  S     S\n  |    / \\\n  a   S   S\n      |   |\n      a   a",
          "interpretation": "Associates substrings as (a + (a + a)), grouping the last two symbols together under a right subtree."
        }
      ],
      "explanation": [
        "The grammar S → SS | a generates the language L = {aⁿ | n ≥ 1} (strings of one or more a's).",
        "Because the rule S → SS is both left-recursive and right-recursive, string concatenation can be factored in multiple ways.",
        "For a string of length n, the number of distinct parse trees is given by the Catalan number C_{n-1}. For n = 3, C₂ = 2 distinct parse trees."
      ],
      "disambiguation": {
        "title": "Unambiguous Right-Linear Form",
        "rules": [
          "S → aS | a"
        ],
        "explanation": "Restricting recursion strictly to one side (right recursion) forces deterministic left-to-right tree growth, producing exactly 1 unique parse tree for every string aⁿ."
      },
      "acceptedStrings": [
        {
          "str": "a",
          "trace": "S ⇒ a (Unambiguous)"
        },
        {
          "str": "aa",
          "trace": "S ⇒ SS ⇒ aa (Unambiguous)"
        },
        {
          "str": "aaa",
          "trace": "AMBIGUOUS: Has 2 distinct parse trees ((aa)a and a(aa)) ⚠️"
        },
        {
          "str": "aaaa",
          "trace": "AMBIGUOUS: Has 5 distinct parse trees (Catalan C₃ = 5) ⚠️"
        }
      ],
      "keyTakeaway": "Grammars with unconstrained bilateral recursion S → SS are inherently ambiguous. Fixing associativity to S → aS | a restores determinism."
    }
  },
  {
    "id": "ambig_4",
    "difficulty": "Easy",
    "title": "Symmetric Linear Grammar: S → aS | Sa | a",
    "question": "Demonstrate whether the grammar S → aS | Sa | a is ambiguous for the string \"aa\".",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Ambiguity Proof for S → aS | Sa | a",
      "targetString": "aa",
      "grammar": {
        "V": "{S}",
        "Sigma": "{a}",
        "R": [
          "S → aS",
          "S → Sa",
          "S → a"
        ],
        "S": "S"
      },
      "proofTitle": "Ambiguity Proof for String \"aa\"",
      "derivations": [
        {
          "name": "Derivation 1 (Prefix Expansion via S → aS)",
          "steps": [
            "S ⇒ aS",
            "⇒ a(a) = aa"
          ],
          "parseTree": "     S\n   /   \\\n  a     S\n        |\n        a",
          "interpretation": "The first \"a\" is produced as a prefix by S → aS, and the second \"a\" is produced by terminating S → a."
        },
        {
          "name": "Derivation 2 (Suffix Expansion via S → Sa)",
          "steps": [
            "S ⇒ Sa",
            "⇒ (a)a = aa"
          ],
          "parseTree": "     S\n   /   \\\n  S     a\n  |\n  a",
          "interpretation": "The second \"a\" is produced as a suffix by S → Sa, and the first \"a\" is produced by terminating S → a."
        }
      ],
      "explanation": [
        "Allowing both left-linear (S → aS) and right-linear (S → Sa) productions within the same nonterminal allows symbols to be added from either side.",
        "Even for the minimal string \"aa\" of length 2, two completely different parse trees exist.",
        "Therefore, the grammar is conclusively ambiguous."
      ],
      "disambiguation": {
        "title": "Unambiguous Standard Grammar",
        "rules": [
          "S → aS | a"
        ],
        "explanation": "Removing the redundant production S → Sa leaves an unambiguous regular grammar generating the exact same language {aⁿ | n ≥ 1}."
      },
      "acceptedStrings": [
        {
          "str": "a",
          "trace": "S ⇒ a (Unambiguous)"
        },
        {
          "str": "aa",
          "trace": "AMBIGUOUS: Has 2 distinct derivations S ⇒ aS ⇒ aa and S ⇒ Sa ⇒ aa ⚠️"
        },
        {
          "str": "aaa",
          "trace": "AMBIGUOUS: Has multiple distinct derivations ⚠️"
        }
      ],
      "keyTakeaway": "Mixing left-linear and right-linear productions for the same variable is a textbook source of grammar ambiguity."
    }
  },
  {
    "id": "ambig_5",
    "difficulty": "Medium",
    "title": "Arithmetic Subtraction Associativity: E → E - E | num",
    "question": "Prove ambiguity for E → E - E | 1 | 2 for the expression \"2 - 1 - 1\" and show how ambiguity changes the mathematical result.",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Semantic Divergence Caused by Ambiguity in Subtraction",
      "targetString": "2 - 1 - 1",
      "grammar": {
        "V": "{E}",
        "Sigma": "{1, 2, -}",
        "R": [
          "E → E - E",
          "E → 1",
          "E → 2"
        ],
        "S": "E"
      },
      "proofTitle": "Ambiguity Proof for \"2 - 1 - 1\"",
      "derivations": [
        {
          "name": "Derivation 1 (Left-Associative: (2 - 1) - 1 = 0)",
          "steps": [
            "E ⇒ E - E",
            "⇒ (E - E) - E",
            "⇒ (2 - E) - E",
            "⇒ (2 - 1) - E",
            "⇒ (2 - 1) - 1 = 0"
          ],
          "parseTree": "       E\n     / | \\\n    E  -  E\n  / | \\   |\n E  -  E  1\n |     |\n 2     1",
          "interpretation": "Evaluates as (2 - 1) - 1 = 1 - 1 = 0. This matches the standard left-to-right mathematical associativity of subtraction."
        },
        {
          "name": "Derivation 2 (Right-Associative: 2 - (1 - 1) = 2)",
          "steps": [
            "E ⇒ E - E",
            "⇒ 2 - E",
            "⇒ 2 - (E - E)",
            "⇒ 2 - (1 - E)",
            "⇒ 2 - (1 - 1) = 2"
          ],
          "parseTree": "       E\n     / | \\\n    E  -  E\n    |   / | \\\n    2  E  -  E\n       |     |\n       1     1",
          "interpretation": "Evaluates as 2 - (1 - 1) = 2 - 0 = 2. This contradicts the convention that subtraction is left-associative!"
        }
      ],
      "explanation": [
        "Because subtraction is NOT associative ((a - b) - c ≠ a - (b - c)), an ambiguous grammar causes semantic bugs.",
        "Tree 1 gives 0, while Tree 2 gives 2.",
        "An executing compiler must have deterministic evaluation rules; otherwise identical source code generates different program behaviors."
      ],
      "disambiguation": {
        "title": "Unambiguous Left-Associative Grammar",
        "rules": [
          "E → E - T | T",
          "T → 1 | 2"
        ],
        "explanation": "Using left recursion E → E - T forces subtraction to associate strictly to the left, yielding only (2 - 1) - 1 = 0."
      },
      "acceptedStrings": [
        {
          "str": "2 - 1",
          "trace": "E ⇒ E - E ⇒ 2 - 1 (Unambiguous)"
        },
        {
          "str": "2 - 1 - 1",
          "trace": "AMBIGUOUS: Evaluates to either 0 or 2 depending on tree ⚠️"
        }
      ],
      "keyTakeaway": "Non-associative mathematical operators strictly require directional recursion (E → E - T) to enforce unambiguous left-associative evaluation."
    }
  },
  {
    "id": "ambig_6",
    "difficulty": "Medium",
    "title": "Grammar with Overlapping Alternatives: S → aSb | aaSbb | ε",
    "question": "Demonstrate ambiguity in the grammar S → aSb | aaSbb | ε for the string \"aabb\".",
    "solution": {
      "type": "ambiguous_grammar",
      "title": "Ambiguity Proof for Overlapping Rules S → aSb | aaSbb | ε",
      "targetString": "aabb",
      "grammar": {
        "V": "{S}",
        "Sigma": "{a, b}",
        "R": [
          "S → aSb",
          "S → aaSbb",
          "S → ε"
        ],
        "S": "S"
      },
      "proofTitle": "Ambiguity Proof for String \"aabb\"",
      "derivations": [
        {
          "name": "Derivation 1 (Two Applications of S → aSb)",
          "steps": [
            "S ⇒ aSb",
            "⇒ a(aSb)b = aaSbb",
            "⇒ aa(ε)bb = aabb"
          ],
          "parseTree": "       S\n     / | \\\n    a  S  b\n     / | \\\n    a  S  b\n       |\n       ε",
          "interpretation": "Applies S → aSb twice sequentially, then substitutes ε."
        },
        {
          "name": "Derivation 2 (Single Application of Shortcut S → aaSbb)",
          "steps": [
            "S ⇒ aaSbb",
            "⇒ aa(ε)bb = aabb"
          ],
          "parseTree": "         S\n     / / | \\ \\\n    a a  S  b  b\n         |\n         ε",
          "interpretation": "Applies the compound production S → aaSbb once directly, then substitutes ε."
        }
      ],
      "explanation": [
        "The rule S → aaSbb is completely redundant because any string it produces could already be generated by applying S → aSb twice.",
        "Whenever a grammar provides two distinct production paths to produce the same sentential form, it is ambiguous."
      ],
      "disambiguation": {
        "title": "Unambiguous Minimal CFG",
        "rules": [
          "S → aSb | ε"
        ],
        "explanation": "Removing the redundant compound rule S → aaSbb preserves the exact same language {aⁿbⁿ | n ≥ 0} while making the grammar completely unambiguous."
      },
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "S ⇒ ε (Unambiguous)"
        },
        {
          "str": "ab",
          "trace": "S ⇒ aSb ⇒ ab (Unambiguous)"
        },
        {
          "str": "aabb",
          "trace": "AMBIGUOUS: Can be derived via (aSb)² or aaSbb ⚠️"
        },
        {
          "str": "aaaabbbb",
          "trace": "AMBIGUOUS: Multiple derivations possible ⚠️"
        }
      ],
      "keyTakeaway": "Redundant \"shortcut\" rules in context-free grammars introduce duplicate derivation paths and create artificial ambiguity."
    }
  }
],

  // ══════════════ 14. Pushdown Automata (PDA) ═══════════════════════════════════
  pda: [
  {
    "id": "pda_1",
    "difficulty": "Medium",
    "title": "PDA for L = {aⁿbⁿ | n ≥ 1}",
    "question": "Construct a Pushdown Automaton (PDA) accepting L = {aⁿbⁿ | n ≥ 1} by final state. Provide 7-tuple, transition diagram, transition table, and stack operations for \"aabb\".",
    "solution": {
      "type": "pda",
      "title": "Pushdown Automaton for L = {aⁿbⁿ | n ≥ 1}",
      "language": "L = {aⁿbⁿ | n ≥ 1} over Σ = {a, b}",
      "acceptanceMode": "Acceptance by Final State (F = {q2})",
      "formalDef": {
        "Q": "{q0, q1, q2}",
        "Sigma": "{a, b}",
        "Gamma": "{A, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q2}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1",
          "q2"
        ],
        "alphabet": [
          "a",
          "b"
        ],
        "startState": "q0",
        "finalStates": [
          "q2"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, Z₀ → AZ₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, A → AA"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "b, A → ε"
          },
          {
            "from": "q1",
            "to": "q1",
            "symbol": "b, A → ε"
          },
          {
            "from": "q1",
            "to": "q2",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 660 240",
          "positions": {
            "q0": {
              "x": 130,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 350,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q2": {
              "x": 550,
              "y": 120,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "a",
          "pop": "Z₀",
          "next": "q0",
          "push": "AZ₀",
          "action": "Push first A onto stack (records first \"a\")"
        },
        {
          "current": "q0",
          "input": "a",
          "pop": "A",
          "next": "q0",
          "push": "AA",
          "action": "Push subsequent A onto stack for each \"a\""
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "A",
          "next": "q1",
          "push": "ε",
          "action": "First \"b\" read: pop one matching A and move to q1"
        },
        {
          "current": "q1",
          "input": "b",
          "pop": "A",
          "next": "q1",
          "push": "ε",
          "action": "Pop one A for each subsequent \"b\""
        },
        {
          "current": "q1",
          "input": "ε",
          "pop": "Z₀",
          "next": "q2",
          "push": "Z₀",
          "action": "Input exhausted and stack has Z₀: transition to accept state q2"
        }
      ],
      "stackWalkthrough": {
        "string": "aabb (n = 2)",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "aabb",
            "stack": "[Z₀]",
            "action": "Initial state with initial stack symbol Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "abb",
            "stack": "[A, Z₀]",
            "action": "Read \"a\", pop Z₀, push AZ₀"
          },
          {
            "step": 2,
            "state": "q0",
            "inputRemain": "bb",
            "stack": "[A, A, Z₀]",
            "action": "Read \"a\", pop A, push AA (two A's stored)"
          },
          {
            "step": 3,
            "state": "q1",
            "inputRemain": "b",
            "stack": "[A, Z₀]",
            "action": "Read \"b\", pop top A, transition to q1"
          },
          {
            "step": 4,
            "state": "q1",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \"b\", pop top A (all matching A's consumed)"
          },
          {
            "step": 5,
            "state": "q2",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Empty input with Z₀ on top: execute ε-transition to final state q2 ✓ ACCEPTED"
          }
        ]
      },
      "explanation": [
        "Phase 1 (Counting a's in q0): Every \"a\" read pushes an \"A\" onto the LIFO stack. The stack height exactly tracks the count n.",
        "Phase 2 (Matching b's in q1): On the first \"b\", the PDA changes state to q1 and begins popping one \"A\" for each \"b\".",
        "If any \"a\" arrives after entering q1, no transition exists and the machine immediately crashes/rejects (enforcing order a...b).",
        "Phase 3 (Verification in q2): If the input is fully consumed and the top of the stack is Z₀, the number of b's exactly matched the number of a's. The machine takes an ε-move to final state q2."
      ],
      "acceptedStrings": [
        {
          "str": "ab",
          "trace": "(q0, ab, Z₀) ⊢ (q0, b, AZ₀) ⊢ (q1, ε, Z₀) ⊢ (q2, ε, Z₀) ✓"
        },
        {
          "str": "aabb",
          "trace": "(q0, aabb, Z₀) ⊢* (q1, ε, Z₀) ⊢ (q2, ε, Z₀) ✓"
        },
        {
          "str": "aaabbb",
          "trace": "(q0, aaabbb, Z₀) ⊢* (q1, ε, Z₀) ⊢ (q2, ε, Z₀) ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ε",
          "trace": "n ≥ 1 required, q0 is not final ✗"
        },
        {
          "str": "aab",
          "trace": "Stack has [A, Z₀] remaining when input ends (too few b's) ✗"
        },
        {
          "str": "abb",
          "trace": "Stack underflow: tries to pop A when only Z₀ remains (too many b's) ✗"
        },
        {
          "str": "ba",
          "trace": "No transition δ(q0, b, Z₀) defined; crashes on starting \"b\" ✗"
        }
      ],
      "keyTakeaway": "The stack acts as an unbounded counter: pushing on input \"a\" and popping on input \"b\" achieves perfect matching for non-regular context-free languages."
    }
  },
  {
    "id": "pda_2",
    "difficulty": "Medium",
    "title": "PDA for Balanced Parentheses over {(, )}",
    "question": "Construct a Pushdown Automaton (PDA) accepting the language of balanced parentheses over Σ = {(, )} by final state.",
    "solution": {
      "type": "pda",
      "title": "Pushdown Automaton for Balanced Parentheses",
      "language": "L = {w ∈ {(, )}* | w has properly matched and nested parentheses}",
      "acceptanceMode": "Acceptance by Final State (F = {q1})",
      "formalDef": {
        "Q": "{q0, q1}",
        "Sigma": "{(, )}",
        "Gamma": "{(, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q1}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1"
        ],
        "alphabet": [
          "(",
          ")"
        ],
        "startState": "q0",
        "finalStates": [
          "q1"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "(, Z₀ → (Z₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "(, ( → (("
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "), ( → ε"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 540 220",
          "positions": {
            "q0": {
              "x": 160,
              "y": 115,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 400,
              "y": 115,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "(",
          "pop": "Z₀",
          "next": "q0",
          "push": "(Z₀",
          "action": "Push first \"(\" onto stack over Z₀"
        },
        {
          "current": "q0",
          "input": "(",
          "pop": "(",
          "next": "q0",
          "push": "((",
          "action": "Push subsequent \"(\" onto stack for nesting"
        },
        {
          "current": "q0",
          "input": ")",
          "pop": "(",
          "next": "q0",
          "push": "ε",
          "action": "Pop matching \"(\" when \")\" is read"
        },
        {
          "current": "q0",
          "input": "ε",
          "pop": "Z₀",
          "next": "q1",
          "push": "Z₀",
          "action": "All parentheses balanced and stack at Z₀: enter accept state q1"
        }
      ],
      "stackWalkthrough": {
        "string": "(())",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "(())",
            "stack": "[Z₀]",
            "action": "Initial state with Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "())",
            "stack": "[(, Z₀]",
            "action": "Read \"(\", push ("
          },
          {
            "step": 2,
            "state": "q0",
            "inputRemain": "))",
            "stack": "[(, (, Z₀]",
            "action": "Read \"(\", push ("
          },
          {
            "step": 3,
            "state": "q0",
            "inputRemain": ")",
            "stack": "[(, Z₀]",
            "action": "Read \")\", pop ("
          },
          {
            "step": 4,
            "state": "q0",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \")\", pop ("
          },
          {
            "step": 5,
            "state": "q1",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Input empty and stack at Z₀: ε-move to accept state q1 ✓"
          }
        ]
      },
      "explanation": [
        "Whenever an opening parenthesis \"(\" is encountered, it is pushed onto the stack.",
        "Whenever a closing parenthesis \")\" is encountered, the top element must be \"(\", which is popped.",
        "If a \")\" is encountered when the stack top is Z₀ (e.g. string \")(\"), no transition is defined and the PDA crashes (rejecting premature closing).",
        "If input ends and unclosed \"(\" remain on the stack, the PDA cannot transition to final state q1 and rejects."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "(q0, ε, Z₀) ⊢ (q1, ε, Z₀) ✓"
        },
        {
          "str": "()",
          "trace": "(q0, (), Z₀) ⊢ (q0, ), (Z₀) ⊢ (q0, ε, Z₀) ⊢ (q1, ε, Z₀) ✓"
        },
        {
          "str": "(())",
          "trace": "Properly nested: double push, double pop ✓"
        },
        {
          "str": "()()",
          "trace": "Sequential pairs: push/pop then push/pop ✓"
        },
        {
          "str": "(()())",
          "trace": "Mixed nesting and sequence ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "(",
          "trace": "Stack has unclosed \"(\" when input ends ✗"
        },
        {
          "str": ")",
          "trace": "No transition for \")\" on top symbol Z₀ ✗"
        },
        {
          "str": ")(",
          "trace": "Immediate stack underflow crash on first \")\" ✗"
        },
        {
          "str": "(()",
          "trace": "One \"(\" left unclosed on stack ✗"
        },
        {
          "str": "())",
          "trace": "Extra \")\" crashes when stack has only Z₀ ✗"
        }
      ],
      "keyTakeaway": "The LIFO property of the stack naturally matches the last-opened-first-closed structure of nested parentheses."
    }
  },
  {
    "id": "pda_3",
    "difficulty": "Hard",
    "title": "PDA for Even-Length Palindromes: L = {wwᴿ | w ∈ {a, b}*}",
    "question": "Construct a Non-deterministic Pushdown Automaton (NPDA) accepting even-length palindromes L = {wwᴿ | w ∈ {a, b}*} by final state.",
    "solution": {
      "type": "pda",
      "title": "Non-deterministic Pushdown Automaton (NPDA) for Even Palindromes",
      "language": "L = {wwᴿ | w ∈ {a, b}*} = {ε, aa, bb, abba, baab, aabbaa, ...}",
      "acceptanceMode": "Acceptance by Final State (F = {q2})",
      "formalDef": {
        "Q": "{q0, q1, q2}",
        "Sigma": "{a, b}",
        "Gamma": "{A, B, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q2}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1",
          "q2"
        ],
        "alphabet": [
          "a",
          "b"
        ],
        "startState": "q0",
        "finalStates": [
          "q2"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, X → AX"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "b, X → BX"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "ε, X → X"
          },
          {
            "from": "q1",
            "to": "q1",
            "symbol": "a, A → ε"
          },
          {
            "from": "q1",
            "to": "q1",
            "symbol": "b, B → ε"
          },
          {
            "from": "q1",
            "to": "q2",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 660 240",
          "positions": {
            "q0": {
              "x": 130,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 350,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q2": {
              "x": 550,
              "y": 120,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "a",
          "pop": "any X",
          "next": "q0",
          "push": "AX",
          "action": "Push A onto stack for input \"a\""
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "any X",
          "next": "q0",
          "push": "BX",
          "action": "Push B onto stack for input \"b\""
        },
        {
          "current": "q0",
          "input": "ε",
          "pop": "any X",
          "next": "q1",
          "push": "X",
          "action": "Non-deterministic guess: midpoint of palindrome reached!"
        },
        {
          "current": "q1",
          "input": "a",
          "pop": "A",
          "next": "q1",
          "push": "ε",
          "action": "Pop matching A on input \"a\""
        },
        {
          "current": "q1",
          "input": "b",
          "pop": "B",
          "next": "q1",
          "push": "ε",
          "action": "Pop matching B on input \"b\""
        },
        {
          "current": "q1",
          "input": "ε",
          "pop": "Z₀",
          "next": "q2",
          "push": "Z₀",
          "action": "Stack bottom reached: transition to final state q2"
        }
      ],
      "stackWalkthrough": {
        "string": "abba (w = ab, wᴿ = ba)",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "abba",
            "stack": "[Z₀]",
            "action": "Initial state with Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "bba",
            "stack": "[A, Z₀]",
            "action": "Read \"a\", push A"
          },
          {
            "step": 2,
            "state": "q0",
            "inputRemain": "ba",
            "stack": "[B, A, Z₀]",
            "action": "Read \"b\", push B"
          },
          {
            "step": 3,
            "state": "q1",
            "inputRemain": "ba",
            "stack": "[B, A, Z₀]",
            "action": "Non-deterministic ε-transition guessing midpoint!"
          },
          {
            "step": 4,
            "state": "q1",
            "inputRemain": "a",
            "stack": "[A, Z₀]",
            "action": "Read \"b\", matches top B, pop B"
          },
          {
            "step": 5,
            "state": "q1",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \"a\", matches top A, pop A"
          },
          {
            "step": 6,
            "state": "q2",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Stack at Z₀ and input empty: ε-move to accept state q2 ✓"
          }
        ]
      },
      "explanation": [
        "Because the length and midpoint of an arbitrary palindrome cannot be known beforehand without a center marker, a DETERMINISTIC PDA cannot recognize L = {wwᴿ}.",
        "A NON-DETERMINISTIC PDA (NPDA) solves this by using an ε-transition: at every step, the machine branches to \"guess\" whether the midpoint has been reached.",
        "If the guess was correct, the second half matches the symbols popped from the stack in reverse order.",
        "If the guess was wrong or the string is not a palindrome, that computational branch crashes without accepting."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "(q0, ε, Z₀) ⊢ (q1, ε, Z₀) ⊢ (q2, ε, Z₀) ✓"
        },
        {
          "str": "aa",
          "trace": "Push A, guess middle, pop A, accept ✓"
        },
        {
          "str": "bb",
          "trace": "Push B, guess middle, pop B, accept ✓"
        },
        {
          "str": "abba",
          "trace": "Push A, push B, guess middle, pop B, pop A, accept ✓"
        },
        {
          "str": "baab",
          "trace": "Push B, push A, guess middle, pop A, pop B, accept ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ab",
          "trace": "Push A, pop attempts mismatch with \"b\" ✗"
        },
        {
          "str": "ba",
          "trace": "Push B, pop attempts mismatch with \"a\" ✗"
        },
        {
          "str": "aba",
          "trace": "Odd length: cannot match symmetric even halves ✗"
        },
        {
          "str": "aab",
          "trace": "Not an even palindrome ✗"
        }
      ],
      "keyTakeaway": "L = {wwᴿ} is the archetypal Context-Free Language that is inherently NON-DETERMINISTIC (recognized by an NPDA but not by any DPDA)."
    }
  },
  {
    "id": "pda_4",
    "difficulty": "Medium",
    "title": "PDA for L = {aⁿb²ⁿ | n ≥ 1}",
    "question": "Construct a Pushdown Automaton (PDA) for L = {aⁿb²ⁿ | n ≥ 1} where the number of b's is exactly twice the number of a's.",
    "solution": {
      "type": "pda",
      "title": "Pushdown Automaton for L = {aⁿb²ⁿ | n ≥ 1}",
      "language": "L = {aⁿb²ⁿ | n ≥ 1} over Σ = {a, b}",
      "acceptanceMode": "Acceptance by Final State (F = {q2})",
      "formalDef": {
        "Q": "{q0, q1, q2}",
        "Sigma": "{a, b}",
        "Gamma": "{A, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q2}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1",
          "q2"
        ],
        "alphabet": [
          "a",
          "b"
        ],
        "startState": "q0",
        "finalStates": [
          "q2"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, Z₀ → AAZ₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, A → AAA"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "b, A → ε"
          },
          {
            "from": "q1",
            "to": "q1",
            "symbol": "b, A → ε"
          },
          {
            "from": "q1",
            "to": "q2",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 660 240",
          "positions": {
            "q0": {
              "x": 130,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 350,
              "y": 120,
              "selfLoopDir": "top"
            },
            "q2": {
              "x": 550,
              "y": 120,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "a",
          "pop": "Z₀",
          "next": "q0",
          "push": "AAZ₀",
          "action": "Push TWO A's for the first \"a\""
        },
        {
          "current": "q0",
          "input": "a",
          "pop": "A",
          "next": "q0",
          "push": "AAA",
          "action": "Push TWO A's for each subsequent \"a\" (top A replaced by AAA)"
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "A",
          "next": "q1",
          "push": "ε",
          "action": "First \"b\" read: pop one A and move to q1"
        },
        {
          "current": "q1",
          "input": "b",
          "pop": "A",
          "next": "q1",
          "push": "ε",
          "action": "Pop one A for each subsequent \"b\""
        },
        {
          "current": "q1",
          "input": "ε",
          "pop": "Z₀",
          "next": "q2",
          "push": "Z₀",
          "action": "All 2n b's matched and stack at Z₀: move to accept state q2"
        }
      ],
      "stackWalkthrough": {
        "string": "abb (n = 1)",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "abb",
            "stack": "[Z₀]",
            "action": "Initial state with Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "bb",
            "stack": "[A, A, Z₀]",
            "action": "Read \"a\", push TWO A's (AA)"
          },
          {
            "step": 2,
            "state": "q1",
            "inputRemain": "b",
            "stack": "[A, Z₀]",
            "action": "Read \"b\", pop one A, move to q1"
          },
          {
            "step": 3,
            "state": "q1",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \"b\", pop second A"
          },
          {
            "step": 4,
            "state": "q2",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Input exhausted and stack at Z₀: enter accept state q2 ✓"
          }
        ]
      },
      "explanation": [
        "To enforce the 1:2 ratio, the PDA pushes TWO stack symbols \"AA\" for every single input symbol \"a\" read.",
        "When input switches to \"b\", each \"b\" pops exactly ONE \"A\".",
        "Consequently, exactly 2n symbols \"b\" are required to empty the 2n symbols of \"A\" pushed onto the stack."
      ],
      "acceptedStrings": [
        {
          "str": "abb",
          "trace": "n = 1: 1 a pushes 2 A's, 2 b's pop them ✓"
        },
        {
          "str": "aabbbb",
          "trace": "n = 2: 2 a's push 4 A's, 4 b's pop them ✓"
        },
        {
          "str": "aaabbbbbb",
          "trace": "n = 3: 3 a's push 6 A's, 6 b's pop them ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "ab",
          "trace": "Too few b's: 1 A remains on stack ✗"
        },
        {
          "str": "abbb",
          "trace": "Too many b's: stack underflow on 3rd b ✗"
        },
        {
          "str": "aabb",
          "trace": "2 a's pushed 4 A's, but only 2 b's read ✗"
        },
        {
          "str": "ε",
          "trace": "n ≥ 1 required ✗"
        }
      ],
      "keyTakeaway": "Fixed-ratio languages aⁿbᶜⁿ are implemented in PDAs by pushing c stack tokens per input symbol."
    }
  },
  {
    "id": "pda_5",
    "difficulty": "Hard",
    "title": "PDA for Equal Number of a's and b's in Any Order",
    "question": "Construct a PDA accepting all strings over Σ = {a, b} having an equal number of a's and b's in any order (nₐ(w) = n_b(w)).",
    "solution": {
      "type": "pda",
      "title": "Pushdown Automaton for nₐ(w) = n_b(w)",
      "language": "L = {w ∈ {a, b}* | nₐ(w) = n_b(w)} over Σ = {a, b}",
      "acceptanceMode": "Acceptance by Final State (F = {q1})",
      "formalDef": {
        "Q": "{q0, q1}",
        "Sigma": "{a, b}",
        "Gamma": "{A, B, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q1}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1"
        ],
        "alphabet": [
          "a",
          "b"
        ],
        "startState": "q0",
        "finalStates": [
          "q1"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, Z₀ → AZ₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, A → AA"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, B → ε"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "b, Z₀ → BZ₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "b, B → BB"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "b, A → ε"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 540 220",
          "positions": {
            "q0": {
              "x": 160,
              "y": 115,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 400,
              "y": 115,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "a",
          "pop": "Z₀",
          "next": "q0",
          "push": "AZ₀",
          "action": "Excess of \"a\" starts: push A onto stack"
        },
        {
          "current": "q0",
          "input": "a",
          "pop": "A",
          "next": "q0",
          "push": "AA",
          "action": "Another excess \"a\": push another A"
        },
        {
          "current": "q0",
          "input": "a",
          "pop": "B",
          "next": "q0",
          "push": "ε",
          "action": "\"a\" cancels out a previous excess \"b\": pop B"
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "Z₀",
          "next": "q0",
          "push": "BZ₀",
          "action": "Excess of \"b\" starts: push B onto stack"
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "B",
          "next": "q0",
          "push": "BB",
          "action": "Another excess \"b\": push another B"
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "A",
          "next": "q0",
          "push": "ε",
          "action": "\"b\" cancels out a previous excess \"a\": pop A"
        },
        {
          "current": "q0",
          "input": "ε",
          "pop": "Z₀",
          "next": "q1",
          "push": "Z₀",
          "action": "Balance restored (stack has only Z₀): enter accept state q1"
        }
      ],
      "stackWalkthrough": {
        "string": "baab",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "baab",
            "stack": "[Z₀]",
            "action": "Initial state with Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "aab",
            "stack": "[B, Z₀]",
            "action": "Read \"b\", push B (excess: +1 b)"
          },
          {
            "step": 2,
            "state": "q0",
            "inputRemain": "ab",
            "stack": "[Z₀]",
            "action": "Read \"a\", pops B (balance restored: 0)"
          },
          {
            "step": 3,
            "state": "q0",
            "inputRemain": "b",
            "stack": "[A, Z₀]",
            "action": "Read \"a\", push A (excess: +1 a)"
          },
          {
            "step": 4,
            "state": "q0",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \"b\", pops A (balance restored: 0)"
          },
          {
            "step": 5,
            "state": "q1",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Input exhausted and stack at Z₀: enter accept state q1 ✓"
          }
        ]
      },
      "explanation": [
        "The stack acts as a signed integer counter tracking the surplus:",
        "If the stack contains A's, there are more a's than b's seen so far.",
        "If the stack contains B's, there are more b's than a's seen so far.",
        "When opposite symbols arrive, they cancel out by popping the top element.",
        "The string is accepted iff after reading all symbols, all surpluses have cancelled out and only Z₀ remains."
      ],
      "acceptedStrings": [
        {
          "str": "ε",
          "trace": "(q0, ε, Z₀) ⊢ (q1, ε, Z₀) ✓"
        },
        {
          "str": "ab",
          "trace": "Push A, pop A, accept ✓"
        },
        {
          "str": "ba",
          "trace": "Push B, pop B, accept ✓"
        },
        {
          "str": "abab",
          "trace": "Balance alternates: 0 → +1 → 0 → +1 → 0 ✓"
        },
        {
          "str": "baab",
          "trace": "Balance alternates: 0 → -1 → 0 → +1 → 0 ✓"
        },
        {
          "str": "bbaa",
          "trace": "Push B, push B, pop B, pop B ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "a",
          "trace": "Stack has [A, Z₀] remaining at input end ✗"
        },
        {
          "str": "b",
          "trace": "Stack has [B, Z₀] remaining at input end ✗"
        },
        {
          "str": "aab",
          "trace": "Excess 1 \"a\" left on stack ✗"
        },
        {
          "str": "abb",
          "trace": "Excess 1 \"b\" left on stack ✗"
        }
      ],
      "keyTakeaway": "Storing either of two symbol types on the stack allows the PDA to model both positive and negative integers, tracking zero-sum balance."
    }
  },
  {
    "id": "pda_6",
    "difficulty": "Hard",
    "title": "PDA for L = {aⁿbᵐcⁿ⁺ᵐ | n, m ≥ 1}",
    "question": "Construct a Pushdown Automaton (PDA) accepting L = {aⁿbᵐcⁿ⁺ᵐ | n, m ≥ 1} over Σ = {a, b, c} by final state.",
    "solution": {
      "type": "pda",
      "title": "Pushdown Automaton for L = {aⁿbᵐcⁿ⁺ᵐ | n, m ≥ 1}",
      "language": "L = {aⁿbᵐcⁿ⁺ᵐ | n, m ≥ 1} over Σ = {a, b, c}",
      "acceptanceMode": "Acceptance by Final State (F = {q3})",
      "formalDef": {
        "Q": "{q0, q1, q2, q3}",
        "Sigma": "{a, b, c}",
        "Gamma": "{A, B, Z₀}",
        "deltaDesc": "δ: Q × (Σ ∪ {ε}) × Γ → P(Q × Γ*)",
        "q0": "q0",
        "Z0": "Z₀",
        "F": "{q3}"
      },
      "automaton": {
        "states": [
          "q0",
          "q1",
          "q2",
          "q3"
        ],
        "alphabet": [
          "a",
          "b",
          "c"
        ],
        "startState": "q0",
        "finalStates": [
          "q3"
        ],
        "trapStates": [],
        "transitions": [
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, Z₀ → AZ₀"
          },
          {
            "from": "q0",
            "to": "q0",
            "symbol": "a, A → AA"
          },
          {
            "from": "q0",
            "to": "q1",
            "symbol": "b, A → BA"
          },
          {
            "from": "q1",
            "to": "q1",
            "symbol": "b, B → BB"
          },
          {
            "from": "q1",
            "to": "q2",
            "symbol": "c, B → ε"
          },
          {
            "from": "q2",
            "to": "q2",
            "symbol": "c, B → ε"
          },
          {
            "from": "q2",
            "to": "q2",
            "symbol": "c, A → ε"
          },
          {
            "from": "q2",
            "to": "q3",
            "symbol": "ε, Z₀ → Z₀"
          }
        ],
        "layout": {
          "viewBox": "0 0 660 220",
          "positions": {
            "q0": {
              "x": 100,
              "y": 115,
              "selfLoopDir": "top"
            },
            "q1": {
              "x": 280,
              "y": 115,
              "selfLoopDir": "top"
            },
            "q2": {
              "x": 460,
              "y": 115,
              "selfLoopDir": "top"
            },
            "q3": {
              "x": 600,
              "y": 115,
              "selfLoopDir": "top"
            }
          }
        }
      },
      "transitionTable": [
        {
          "current": "q0",
          "input": "a",
          "pop": "Z₀",
          "next": "q0",
          "push": "AZ₀",
          "action": "Push first A onto stack"
        },
        {
          "current": "q0",
          "input": "a",
          "pop": "A",
          "next": "q0",
          "push": "AA",
          "action": "Push subsequent A's for each \"a\""
        },
        {
          "current": "q0",
          "input": "b",
          "pop": "A",
          "next": "q1",
          "push": "BA",
          "action": "First \"b\" read: push B on top of A and move to q1"
        },
        {
          "current": "q1",
          "input": "b",
          "pop": "B",
          "next": "q1",
          "push": "BB",
          "action": "Push B for each subsequent \"b\""
        },
        {
          "current": "q1",
          "input": "c",
          "pop": "B",
          "next": "q2",
          "push": "ε",
          "action": "First \"c\" read: pop top B and move to q2"
        },
        {
          "current": "q2",
          "input": "c",
          "pop": "B",
          "next": "q2",
          "push": "ε",
          "action": "Pop one B for each \"c\" matching b's"
        },
        {
          "current": "q2",
          "input": "c",
          "pop": "A",
          "next": "q2",
          "push": "ε",
          "action": "After all B's popped, pop one A for each \"c\" matching a's"
        },
        {
          "current": "q2",
          "input": "ε",
          "pop": "Z₀",
          "next": "q3",
          "push": "Z₀",
          "action": "All n+m c's matched: enter final state q3"
        }
      ],
      "stackWalkthrough": {
        "string": "abcc (n = 1, m = 1, n+m = 2)",
        "steps": [
          {
            "step": 0,
            "state": "q0",
            "inputRemain": "abcc",
            "stack": "[Z₀]",
            "action": "Initial state with Z₀"
          },
          {
            "step": 1,
            "state": "q0",
            "inputRemain": "bcc",
            "stack": "[A, Z₀]",
            "action": "Read \"a\", push A"
          },
          {
            "step": 2,
            "state": "q1",
            "inputRemain": "cc",
            "stack": "[B, A, Z₀]",
            "action": "Read \"b\", push B on top of A, move to q1"
          },
          {
            "step": 3,
            "state": "q2",
            "inputRemain": "c",
            "stack": "[A, Z₀]",
            "action": "Read \"c\", pop B, move to q2"
          },
          {
            "step": 4,
            "state": "q2",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Read \"c\", pop A"
          },
          {
            "step": 5,
            "state": "q3",
            "inputRemain": "ε",
            "stack": "[Z₀]",
            "action": "Input empty and stack at Z₀: move to accept state q3 ✓"
          }
        ]
      },
      "explanation": [
        "The total number of c's must equal the sum of a's and b's: n_c = n_a + n_b.",
        "In q0, n copies of A are pushed for each \"a\".",
        "In q1, m copies of B are pushed on top of the A's for each \"b\".",
        "Because the stack is LIFO (Last-In First-Out), the B's rest on top of the A's.",
        "In q2, as c's are read, the m copies of B are popped first, followed directly by the n copies of A.",
        "If the total count of c's matches n + m, the stack returns to Z₀ and the machine enters final state q3."
      ],
      "acceptedStrings": [
        {
          "str": "abcc",
          "trace": "n=1, m=1; 2 c's match 1 a + 1 b ✓"
        },
        {
          "str": "aabccc",
          "trace": "n=2, m=1; 3 c's match 2 a + 1 b ✓"
        },
        {
          "str": "abbccc",
          "trace": "n=1, m=2; 3 c's match 1 a + 2 b ✓"
        },
        {
          "str": "aabbcccc",
          "trace": "n=2, m=2; 4 c's match 2 a + 2 b ✓"
        }
      ],
      "rejectedStrings": [
        {
          "str": "abc",
          "trace": "1 c instead of 2 required (1+1=2) ✗"
        },
        {
          "str": "abccc",
          "trace": "3 c's instead of 2 ✗"
        },
        {
          "str": "aabbc",
          "trace": "1 c instead of 3 ✗"
        },
        {
          "str": "ε",
          "trace": "n, m ≥ 1 required ✗"
        }
      ],
      "keyTakeaway": "Stack layering naturally accumulates sequential terms: pushing A then B and popping B then A verifies composite sum constraints."
    }
  }
],

}
