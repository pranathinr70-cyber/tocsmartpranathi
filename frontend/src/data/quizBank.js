// quizBank.js – Comprehensive Question Bank for TOC Quiz Arena
// Covering all 14 TOC topics with Easy, Medium, and Hard difficulties (100 questions/topic = 1,400 total)

import { EXTRA_QUESTIONS } from './quizBankExtra.js'
import { generateTopicQuestions } from './quizGenerator.js'

export const QUIZ_TOPICS = [
  { id: 'all',           label: 'All Topics (Comprehensive)', icon: '🌐' },
  { id: 'dfa',           label: 'DFA',                       icon: '⚙️' },
  { id: 'nfa',           label: 'NFA',                       icon: '🔀' },
  { id: 'enfa',          label: 'Epsilon-NFA',               icon: '✨' },
  { id: 'trans_table',   label: 'Transition Table',          icon: '📊' },
  { id: 'formal_def',    label: 'Formal Definition',         icon: '📐' },
  { id: 'alphabet',      label: 'Alphabet',                  icon: '🔤' },
  { id: 'string',        label: 'String',                    icon: '🧵' },
  { id: 'language',      label: 'Language',                  icon: '📖' },
  { id: 'dfa_min',       label: 'DFA Minimization',          icon: '🔬' },
  { id: 'dfa_to_nfa',    label: 'DFA to NFA',                icon: '↔️' },
  { id: 'nfa_to_dfa',    label: 'NFA to DFA',                icon: '🔄' },
  { id: 'enfa_to_dfa',   label: 'Epsilon-NFA to DFA',        icon: '🔁' },
  { id: 'regex',         label: 'Regular Expression',        icon: '📝' },
  { id: 'enfa_to_nfa',   label: 'Epsilon-NFA to NFA',        icon: '🌀' },
]

export const STATIC_QUESTION_BANK = [
  // ── 1. DFA ──
  {
    id: 'dfa_1',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'In a DFA M = (Q, Σ, δ, q₀, F), how many transitions must be defined for each state q ∈ Q on a symbol a ∈ Σ?',
    options: [
      'Exactly one',
      'Zero or more',
      'At least one',
      'At most two'
    ],
    answer: 0,
    explanation: 'A Deterministic Finite Automaton (DFA) strictly requires δ to be a total function δ: Q × Σ → Q, meaning exactly one transition must exist for every (state, symbol) pair.'
  },
  {
    id: 'dfa_2',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'What is the minimum number of states in a DFA that accepts all strings over {0, 1} ending with "01"?',
    options: [
      '3 states',
      '2 states',
      '4 states',
      '1 state'
    ],
    answer: 0,
    explanation: 'A DFA for strings ending with "01" requires 3 states: q0 (no match / ending in 1), q1 (last char was 0), and q2 (matched 01, final state).'
  },
  {
    id: 'dfa_3',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'How many states are required in a minimal DFA accepting binary strings where the number of 0s is divisible by 3 and the number of 1s is even?',
    options: [
      '6 states',
      '5 states',
      '3 states',
      '8 states'
    ],
    answer: 0,
    explanation: 'By the product automaton construction, (0s mod 3 has 3 states) × (1s mod 2 has 2 states) = 3 × 2 = 6 states.'
  },
  {
    id: 'dfa_4',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'If L is a regular language recognized by an n-state DFA, what is the maximum number of states in a minimal DFA for the complement of L?',
    options: [
      'Exactly n states',
      '2ⁿ states',
      'n² states',
      'n - 1 states'
    ],
    answer: 0,
    explanation: 'The complement of a DFA is obtained simply by swapping accepting and non-accepting states (F\' = Q \\ F). The state set and transition structure remain identical, so it has exactly n states.'
  },

  // ── 2. NFA ──
  {
    id: 'nfa_1',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'What is the codomain of the transition function δ in a standard NFA without ε-transitions?',
    options: [
      '2^Q (The power set of Q)',
      'Q (The state set)',
      'Q × Σ',
      'Q ∪ {∅}'
    ],
    answer: 0,
    explanation: 'In an NFA, δ: Q × Σ → 2^Q. The automaton can transition to any subset of states, including the empty set ∅.'
  },
  {
    id: 'nfa_2',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'An NFA accepts an input string w if and only if:',
    options: [
      'At least one computation path ends in an accepting state',
      'All computation paths end in an accepting state',
      'The majority of computation paths accept',
      'The shortest path reaches a final state'
    ],
    answer: 0,
    explanation: 'By definition of nondeterministic acceptance, a string w is accepted if there exists at least one sequence of transitions from the start state on w that terminates in a final state.'
  },
  {
    id: 'nfa_3',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'For the language of binary strings where the 10th symbol from the end is "1", what is the number of states in a minimal NFA vs a minimal DFA?',
    options: [
      'NFA: 11 states, DFA: 2¹⁰ (1024) states',
      'NFA: 10 states, DFA: 20 states',
      'NFA: 2¹⁰ states, DFA: 10 states',
      'NFA: 10 states, DFA: 10 states'
    ],
    answer: 0,
    explanation: 'An NFA simply guesses the 10th symbol from the end and counts 10 steps to the end (11 states). A DFA must remember all possible combinations of the last 10 symbols, requiring 2¹⁰ = 1024 states.'
  },

  // ── 3. Epsilon-NFA ──
  {
    id: 'enfa_1',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'What is an ε-transition in an ε-NFA?',
    options: [
      'A state transition that occurs without consuming any input symbol',
      'A transition that only consumes an empty space character',
      'A transition that halts the machine',
      'A self-loop on every input symbol'
    ],
    answer: 0,
    explanation: 'An ε-transition allows the automaton to change state spontaneously without reading any symbol from the input tape.'
  },
  {
    id: 'enfa_2',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'What is the ε-closure of a state q?',
    options: [
      'The set of all states reachable from q by following zero or more ε-transitions',
      'The set of all states that have transitions to q on ε',
      'Only the states that directly point to q',
      'The set of final states reachable in one step'
    ],
    answer: 0,
    explanation: 'ε-closure(q) always includes q itself (path of length 0) plus any states reachable via one or more consecutive ε-transitions.'
  },
  {
    id: 'enfa_3',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'Does adding ε-transitions to an NFA increase the class of languages it can recognize?',
    options: [
      'No, ε-NFAs recognize exactly the regular languages',
      'Yes, they can recognize context-free languages',
      'Yes, they can recognize non-deterministic context-sensitive languages',
      'No, but they recognize fewer languages than DFAs'
    ],
    answer: 0,
    explanation: 'DFAs, NFAs, and ε-NFAs all have identical expressive power and all recognize precisely the class of regular languages.'
  },

  // ── 4. Transition Table ──
  {
    id: 'tt_1',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a transition table of a finite automaton, what does a "→" symbol preceding a state row indicate?',
    options: [
      'The initial (start) state',
      'A final (accepting) state',
      'A trap state',
      'An unreachable state'
    ],
    answer: 0,
    explanation: 'Standard TOC notation uses "→" to denote the initial state and "*" to denote accepting/final states.'
  },
  {
    id: 'tt_2',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'In the transition table of an NFA, an entry with the symbol "∅" or "—" means:',
    options: [
      'There is no transition defined for that state and input symbol',
      'The automaton transitions to the start state',
      'The automaton accepts immediately',
      'The automaton loops on itself'
    ],
    answer: 0,
    explanation: 'In an NFA transition table, δ(q, a) = ∅ indicates that no next state exists for that input symbol (the computation path dies).'
  },
  {
    id: 'tt_3',
    topic: 'trans_table',
    difficulty: 'Hard',
    question: 'A DFA has |Q| = 5 states and |Σ| = 3 alphabet symbols. How many non-empty entries exist in its transition table?',
    options: [
      'Exactly 15 entries',
      'At most 5 entries',
      'Between 5 and 15 entries',
      '2¹⁵ entries'
    ],
    answer: 0,
    explanation: 'Since a DFA transition function δ: Q × Σ → Q is total, every cell must have exactly one target state. Therefore, there are exactly 5 × 3 = 15 entries.'
  },

  // ── 5. Formal Definition ──
  {
    id: 'fd_1',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'A Deterministic Finite Automaton is formally defined as a 5-tuple M = (Q, Σ, δ, q₀, F). What does F represent?',
    options: [
      'The set of final or accepting states (F ⊆ Q)',
      'The first state in the automaton',
      'The function mapping inputs to outputs',
      'The finite alphabet'
    ],
    answer: 0,
    explanation: 'F is the set of accept/final states, which must be a subset of the state set Q (F ⊆ Q).'
  },
  {
    id: 'fd_2',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'Can the set of final states F in a DFA be the empty set (F = ∅)?',
    options: [
      'Yes, the DFA simply accepts the empty language ∅',
      'No, every DFA must have at least one accepting state',
      'No, a DFA without final states is undefined',
      'Yes, but it accepts all possible strings Σ*'
    ],
    answer: 0,
    explanation: 'Yes, F = ∅ is completely valid. A DFA with F = ∅ rejects every string, recognizing the empty language L = ∅.'
  },
  {
    id: 'fd_3',
    topic: 'formal_def',
    difficulty: 'Hard',
    question: 'Which of the following components of the 5-tuple M = (Q, Σ, δ, q₀, F) is allowed to be an infinite set?',
    options: [
      'None of them (all Q, Σ, and F are strictly finite)',
      'Σ (the alphabet)',
      'Q (the set of states)',
      'F (the set of final states)'
    ],
    answer: 0,
    explanation: 'In a FINITE automaton, both Q and Σ are by definition non-empty finite sets. Consequently, F ⊆ Q must also be finite.'
  },

  // ── 6. Alphabet ──
  {
    id: 'alpha_1',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'What is an alphabet Σ in formal language theory?',
    options: [
      'A non-empty finite set of symbols',
      'Any infinite set of characters',
      'A sequence of bits',
      'A set containing the empty string ε'
    ],
    answer: 0,
    explanation: 'An alphabet Σ is formally defined as a non-empty, finite set of symbols (e.g. Σ = {0, 1} or Σ = {a, b}).'
  },
  {
    id: 'alpha_2',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'If Σ = {0, 1}, what does Σ² denote?',
    options: [
      '{00, 01, 10, 11}',
      '{0, 1, 00, 11}',
      '{ε, 0, 1}',
      '{00, 11}'
    ],
    answer: 0,
    explanation: 'Σ² is the set of all strings of length exactly 2 over Σ. For {0, 1}, Σ² = {00, 01, 10, 11}.'
  },
  {
    id: 'alpha_3',
    topic: 'alphabet',
    difficulty: 'Hard',
    question: 'What is the relationship between Σ* and Σ⁺?',
    options: [
      'Σ* = Σ⁺ ∪ {ε}',
      'Σ⁺ = Σ* ∪ {ε}',
      'Σ* = Σ⁺ \\ {ε}',
      'Σ* ∩ Σ⁺ = ∅'
    ],
    answer: 0,
    explanation: 'The Kleene star Σ* includes all strings of length ≥ 0 (including ε), while the positive closure Σ⁺ includes strings of length ≥ 1. Thus, Σ* = Σ⁺ ∪ {ε}.'
  },

  // ── 7. String ──
  {
    id: 'str_1',
    topic: 'string',
    difficulty: 'Easy',
    question: 'What is the length of the empty string denoted by ε?',
    options: [
      '0',
      '1',
      'Undefined',
      '-1'
    ],
    answer: 0,
    explanation: 'The empty string ε contains zero symbols; hence its length is |ε| = 0.'
  },
  {
    id: 'str_2',
    topic: 'string',
    difficulty: 'Medium',
    question: 'If string w = "aba", how many distinct prefixes does w have?',
    options: [
      '4 (ε, "a", "ab", "aba")',
      '3 ("a", "ab", "aba")',
      '5',
      '2'
    ],
    answer: 0,
    explanation: 'The prefixes of "aba" are: length 0: ε; length 1: "a"; length 2: "ab"; length 3: "aba". Total = 4 distinct prefixes.'
  },
  {
    id: 'str_3',
    topic: 'string',
    difficulty: 'Hard',
    question: 'For any strings x and y, what is the reversal of their concatenation (xy)ᴿ?',
    options: [
      'yᴿxᴿ',
      'xᴿyᴿ',
      '(xy)⁻¹',
      'yx'
    ],
    answer: 0,
    explanation: 'Reversing a concatenation reverses the order of the constituent strings: (xy)ᴿ = yᴿxᴿ.'
  },

  // ── 8. Language ──
  {
    id: 'lang_1',
    topic: 'language',
    difficulty: 'Easy',
    question: 'How is a formal language L over an alphabet Σ defined?',
    options: [
      'Any subset of Σ* (L ⊆ Σ*)',
      'Any infinite sequence of strings',
      'A set of alphabets',
      'A machine specification'
    ],
    answer: 0,
    explanation: 'A language L over an alphabet Σ is simply any subset of Σ*, meaning L ⊆ Σ*.'
  },
  {
    id: 'lang_2',
    topic: 'language',
    difficulty: 'Medium',
    question: 'What is the difference between L = ∅ and L = {ε}?',
    options: [
      'L = ∅ has 0 strings, while L = {ε} has 1 string of length 0',
      'They are identical',
      'L = ∅ contains the empty string',
      'L = {ε} is not a valid language'
    ],
    answer: 0,
    explanation: 'L = ∅ is the empty language containing no strings (|L| = 0). L = {ε} is a language containing one string, the empty string (|L| = 1).'
  },
  {
    id: 'lang_3',
    topic: 'language',
    difficulty: 'Hard',
    question: 'If L₁ and L₂ are regular languages, which of the following operations is NOT closed under regular languages?',
    options: [
      'None of the above (Regular languages are closed under union, intersection, concatenation, and complement)',
      'Union',
      'Intersection',
      'Kleene star'
    ],
    answer: 0,
    explanation: 'Regular languages form a Boolean algebra and are closed under union, intersection, complement, concatenation, reversal, and Kleene star.'
  },

  // ── 9. DFA Minimization ──
  {
    id: 'min_1',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'What is the first step in the Myhill–Nerode DFA minimization algorithm?',
    options: [
      'Remove all unreachable states from the start state',
      'Merge all final states',
      'Delete dead states',
      'Remove self-loops'
    ],
    answer: 0,
    explanation: 'Before finding indistinguishable state pairs, all unreachable states must be eliminated because they have no effect on accepted language.'
  },
  {
    id: 'min_2',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'Two states p and q in a DFA are equivalent (indistinguishable, p ≡ q) if and only if:',
    options: [
      'For every string w ∈ Σ*, δ*(p, w) ∈ F ⟺ δ*(q, w) ∈ F',
      'δ(p, a) = δ(q, a) for all a ∈ Σ in one step',
      'Both states are final states',
      'They have identical self-loops'
    ],
    answer: 0,
    explanation: 'States p and q are equivalent if for any input string w, tracing w from p and q produces the same acceptance outcome (both accept or both reject).'
  },
  {
    id: 'min_3',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'Is the minimal DFA for a given regular language unique?',
    options: [
      'Yes, it is unique up to state renaming (isomorphism)',
      'No, there can be multiple minimal DFAs with different state counts',
      'Only if the language is finite',
      'Only if the alphabet contains 1 symbol'
    ],
    answer: 0,
    explanation: 'By the Myhill–Nerode theorem, every regular language has a unique minimal DFA up to state isomorphism.'
  },

  // ── 10. DFA to NFA ──
  {
    id: 'd2n_1',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'How is a DFA converted into an equivalent NFA?',
    options: [
      'Trivially: every DFA transition δ(q, a) = p is rewritten as δ_NFA(q, a) = {p}',
      'By adding ε-transitions between all states',
      'By reversing all arrow directions',
      'By merging final states'
    ],
    answer: 0,
    explanation: 'Every DFA is already an NFA where each transition target is a singleton set {p}. No structural change is required.'
  },
  {
    id: 'd2n_2',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'Does converting a DFA to an NFA change the number of states?',
    options: [
      'No, the number of states remains exactly the same',
      'Yes, it always doubles',
      'Yes, it always reduces by 1',
      'It increases exponentially'
    ],
    answer: 0,
    explanation: 'Since the state set Q, start state q₀, and final states F remain unchanged, the state count is identical.'
  },

  // ── 11. NFA to DFA ──
  {
    id: 'n2d_1',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'Which standard algorithm is used to convert an NFA into an equivalent DFA?',
    options: [
      'Subset Construction (Powerset Construction)',
      'Myhill–Nerode Table Filling',
      'CYK Algorithm',
      'Dijkstra\'s Algorithm'
    ],
    answer: 0,
    explanation: 'Subset Construction (or Powerset Construction) creates DFA states corresponding to subsets of the NFA states.'
  },
  {
    id: 'n2d_2',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'If an NFA has n states, what is the maximum number of states in the equivalent DFA?',
    options: [
      '2ⁿ states',
      'n² states',
      '2n states',
      'n! states'
    ],
    answer: 0,
    explanation: 'The power set of an n-element state set has 2ⁿ subsets, so the converted DFA has at most 2ⁿ states.'
  },
  {
    id: 'n2d_3',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'When is a subset state S in the converted DFA marked as an accepting/final state?',
    options: [
      'If S contains AT LEAST ONE final state of the original NFA (S ∩ F_NFA ≠ ∅)',
      'If ALL states in S are final states of the NFA',
      'Only if S contains the start state',
      'If S contains exactly one state'
    ],
    answer: 0,
    explanation: 'Since an NFA accepts if ANY branch reaches a final state, a DFA subset state S is accepting whenever S contains at least one NFA final state.'
  },

  // ── 12. Epsilon-NFA to DFA ──
  {
    id: 'e2d_1',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'What is the start state of the DFA constructed from an ε-NFA with start state q₀?',
    options: [
      'ε-closure(q₀)',
      '{q₀}',
      'The set of all final states',
      'The empty set ∅'
    ],
    answer: 0,
    explanation: 'Before reading any input symbols, the machine can freely traverse ε-transitions, so the DFA initial state is ε-closure(q₀).'
  },
  {
    id: 'e2d_2',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'In ε-NFA to DFA conversion, how is the transition δ_DFA(S, a) calculated for subset S and symbol a?',
    options: [
      'ε-closure( ⋃_{p ∈ S} δ(p, a) )',
      '⋃_{p ∈ S} δ(p, a)',
      'ε-closure(S) ∪ {a}',
      'δ(p, a) without ε'
    ],
    answer: 0,
    explanation: 'You first transition on symbol a from every state in S, then compute the full ε-closure of all resulting states.'
  },
  {
    id: 'e2d_3',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'If q₀ is NOT an accepting state in an ε-NFA, can the start state of the resulting DFA be an accepting state?',
    options: [
      'Yes, if ε-closure(q₀) contains at least one final state of the ε-NFA',
      'No, the start state can never be final if q₀ was not final',
      'Only if the language is empty',
      'Only if the automaton has 1 state'
    ],
    answer: 0,
    explanation: 'If ε-closure(q₀) contains a final state, the machine accepts the empty string ε, which means the DFA start state must be final.'
  },

  // ── 13. Regular Expression ──
  {
    id: 're_1',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'What does the regular expression (a + b)* represent over Σ = {a, b}?',
    options: [
      'All possible strings of any length over {a, b}, including ε',
      'Only strings of even length',
      'Only strings containing both a and b',
      'Only single characters "a" or "b"'
    ],
    answer: 0,
    explanation: '(a + b)* represents the set of all combinations of a\'s and b\'s of any finite length, including the empty string ε.'
  },
  {
    id: 're_2',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'Which of the following strings is NOT accepted by the regular expression a(ba)*b?',
    options: [
      'ab',
      'abab',
      'ababb',
      'ababab'
    ],
    answer: 2,
    explanation: 'a(ba)*b accepts: when k=0: "ab"; when k=1: "a" + "ba" + "b" = "abab"; when k=2: "ababab". "ababb" has an extra b at the end and is NOT in the language.'
  },
  {
    id: 're_3',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'According to Arden\'s Theorem, if P and Q are regular expressions over Σ, and P does not contain ε, the equation R = Q + RP has the unique solution:',
    options: [
      'R = QP*',
      'R = P*Q',
      'R = (P + Q)*',
      'R = Q*P'
    ],
    answer: 0,
    explanation: 'Arden\'s Theorem states that if P does not contain ε, the equation R = Q + RP has the unique solution R = QP*.'
  },

  // ── 14. Epsilon-NFA to NFA ──
  {
    id: 'e2n_1',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'What is the primary goal of converting an ε-NFA to a standard NFA?',
    options: [
      'Eliminate all ε-transitions while preserving language equivalence',
      'Convert all nondeterministic paths into deterministic ones',
      'Reduce the number of states to 1',
      'Remove the alphabet'
    ],
    answer: 0,
    explanation: 'The conversion removes all ε-transitions, producing an equivalent NFA that only transitions on actual alphabet symbols.'
  },
  {
    id: 'e2n_2',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'In ε-NFA to NFA conversion, when does an existing state q become a final state in the new NFA?',
    options: [
      'When ε-closure(q) contains at least one final state of the original ε-NFA',
      'Only if q was already a final state',
      'Only if q is the start state',
      'When q has no outgoing transitions'
    ],
    answer: 0,
    explanation: 'A state q can reach an accept state via ε-transitions alone if ε-closure(q) ∩ F ≠ ∅, so q must become an accepting state.'
  },
  {
    id: 'e2n_3',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'What is the formula for the new transition function δ\'(q, a) when eliminating ε-transitions?',
    options: [
      'δ\'(q, a) = ε-closure( δ( ε-closure(q), a ) )',
      'δ\'(q, a) = δ(q, a) ∪ {ε}',
      'δ\'(q, a) = ε-closure(q) ∪ {a}',
      'δ\'(q, a) = δ(q, a)'
    ],
    answer: 0,
    explanation: 'To eliminate ε, for any symbol a, the new transition takes all states in ε-closure(q), transitions on a, and then takes the ε-closure of all reached states.'
  },
]

// ─── Dynamic Variation Generator ──────────────────────────────────────────────
// Generates fresh questions with randomized parameters to ensure infinite variety!
export function generateDynamicVariation(topicId, difficulty = 'Medium') {
  const randNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  const letters = ['a', 'b']
  const digits = ['0', '1']

  if (topicId === 'dfa' || topicId === 'all') {
    const k = randNum(2, 5)
    return {
      id: `dyn_dfa_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      topic: 'dfa',
      difficulty,
      question: `What is the minimum number of states in a DFA over {0, 1} accepting binary strings representing integers divisible by ${k}?`,
      options: [
        `${k} states`,
        `${k + 1} states`,
        `${2 * k} states`,
        `${k - 1} states`,
      ],
      answer: 0,
      explanation: `Modulo arithmetic for remainder mod ${k} requires exactly ${k} remainder states: {0, 1, ..., ${k - 1}}.`,
    }
  }

  if (topicId === 'regex' || topicId === 'all') {
    const sym = letters[randNum(0, 1)]
    const other = sym === 'a' ? 'b' : 'a'
    return {
      id: `dyn_re_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      topic: 'regex',
      difficulty,
      question: `Which regular expression denotes all strings over {${sym}, ${other}} that end with "${sym}${other}"?`,
      options: [
        `(${sym}+${other})*${sym}${other}`,
        `(${sym}${other})*`,
        `${sym}*${other}*`,
        `(${sym}+${other})*${other}${sym}`,
      ],
      answer: 0,
      explanation: `(${sym}+${other})* accepts any prefix string over {${sym},${other}}, followed by literal "${sym}${other}".`,
    }
  }

  if (topicId === 'nfa_to_dfa' || topicId === 'all') {
    const n = randNum(3, 6)
    const maxStates = Math.pow(2, n)
    return {
      id: `dyn_n2d_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      topic: 'nfa_to_dfa',
      difficulty,
      question: `If an NFA has ${n} states, what is the theoretical upper bound on the number of states in its equivalent DFA?`,
      options: [
        `${maxStates} states (2^${n})`,
        `${n * n} states`,
        `${2 * n} states`,
        `${n + 2} states`,
      ],
      answer: 0,
      explanation: `Subset construction builds states from the powerset 2^Q. For |Q| = ${n}, 2^${n} = ${maxStates} states.`,
    }
  }

  // Fallback pick from static bank
  const pool = STATIC_QUESTION_BANK.filter(q => topicId === 'all' || q.topic === topicId)
  return pool[randNum(0, pool.length - 1)]
}

// ─── Combined 1,400-Question Bank (100 per topic × 14 topics) ─────────────────
const MANUAL_QUESTIONS = [...STATIC_QUESTION_BANK, ...EXTRA_QUESTIONS]

export const FULL_QUESTION_BANK = QUIZ_TOPICS
  .filter(t => t.id !== 'all')
  .flatMap(t => {
    const manual = MANUAL_QUESTIONS.filter(q => q.topic === t.id).slice(0, 100)
    const needed = Math.max(0, 100 - manual.length)
    const generated = generateTopicQuestions(t.id, needed)
    return [...manual, ...generated]
  })

// ─── Quiz Generator ───────────────────────────────────────────────────────────
// Randomizes questions and option orders without repeating until all questions
// in the topic are completed, then recycles from the beginning.
export function buildQuizSet({ topic = 'all', difficulty = 'all', count = 10, usedIds = [] }) {
  const pool = FULL_QUESTION_BANK.filter(q => {
    const matchTopic = topic === 'all' || q.topic === topic
    const matchDiff = difficulty === 'all' || q.difficulty.toLowerCase() === difficulty.toLowerCase()
    return matchTopic && matchDiff
  })

  // ── Smart deduplication: prefer questions not attempted yet ──
  let unusedPool = pool.filter(q => !usedIds.includes(q.id))
  const usedPool = pool.filter(q => usedIds.includes(q.id))
  let didReset = false

  if (unusedPool.length === 0 && pool.length > 0) {
    // All questions exhausted — reset history and recycle from the full pool
    unusedPool = [...pool]
    didReset = true
  }

  // Shuffle unused pool (Fisher-Yates)
  const shuffledUnused = [...unusedPool]
  for (let i = shuffledUnused.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffledUnused[i], shuffledUnused[j]] = [shuffledUnused[j], shuffledUnused[i]]
  }

  let selected = shuffledUnused.slice(0, count)
  let recycledIds = []

  // If fewer than `count` unused questions remain, finish the quiz by recycling from usedPool
  if (selected.length < count && usedPool.length > 0) {
    const shuffledUsed = [...usedPool]
    for (let i = shuffledUsed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffledUsed[i], shuffledUsed[j]] = [shuffledUsed[j], shuffledUsed[i]]
    }
    const extra = shuffledUsed.slice(0, count - selected.length)
    recycledIds = extra.map(q => q.id)
    selected = [...selected, ...extra]
    didReset = true
  }

  // Compute updated used IDs for history tracking
  const newlySelectedIds = selected.map(q => q.id).filter(Boolean)
  const updatedUsedIds = didReset
    ? (recycledIds.length > 0 ? recycledIds : newlySelectedIds)
    : [...new Set([...usedIds, ...newlySelectedIds])]

  // For each question, randomize option order while tracking correct answer!
  const finalQuestions = selected.map((q, qIndex) => {
    const originalAnswerText = q.options[q.answer]
    const shuffledOptions = [...q.options]
    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]]
    }
    const newAnswerIndex = shuffledOptions.indexOf(originalAnswerText)

    return {
      ...q,
      orderIndex: qIndex,
      options: shuffledOptions,
      answer: newAnswerIndex,
      originalAnswer: q.answer,
    }
  })

  return { questions: finalQuestions, updatedUsedIds }
}

// ─── Quiz History Tracking ─────────────────────────────────────────────────────
// Key format: toc_quiz_history_{mode}_{topic}
// mode is 'exam' or 'practice'; topic is the topic id or 'all'
export function getUsedIds(topic, mode) {
  try {
    const key = `toc_quiz_history_${mode}_${topic}`
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function saveUsedIds(topic, mode, ids) {
  try {
    const key = `toc_quiz_history_${mode}_${topic}`
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {/* storage full */}
}
