// quizBankExtra.js – Extended Question Bank
export const EXTRA_QUESTIONS = [

  // ─────────────────────────────────────────────
  // TOPIC 1: dfa – Deterministic Finite Automaton
  // ─────────────────────────────────────────────
  {
    id: 'dfa_e1',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'In a DFA, how many transitions are defined for each state on each input symbol?',
    options: ['Exactly one', 'At most one', 'At least one', 'Zero or more'],
    answer: 0,
    explanation: 'A DFA is deterministic: for every state q and every input symbol a ∈ Σ, there is exactly one transition δ(q, a). This distinguishes it from an NFA.'
  },
  {
    id: 'dfa_e2',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'A DFA over Σ = {0, 1} has 3 states. How many total transitions must be defined?',
    options: ['6', '3', '9', '4'],
    answer: 0,
    explanation: 'Each of the 3 states needs exactly one transition per input symbol. With |Σ| = 2 symbols and 3 states, total transitions = 3 × 2 = 6.'
  },
  {
    id: 'dfa_e3',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'Which of the following strings is accepted by a DFA that recognizes the language of all strings over {a, b} that start with "a"?',
    options: ['ab', 'ba', 'bab', 'b'],
    answer: 0,
    explanation: '"ab" starts with "a", so it is accepted. "ba", "bab", and "b" all start with "b" and are rejected.'
  },
  {
    id: 'dfa_e4',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'What is a "dead state" (or "trap state") in a DFA?',
    options: [
      'A non-accepting state from which no accepting state is reachable',
      'A state with no outgoing transitions',
      'The start state before any input is read',
      'An accepting state with no incoming transitions'
    ],
    answer: 0,
    explanation: 'A dead/trap state is a non-accepting state from which no accepting state can ever be reached regardless of future input. All transitions on a dead state loop back to itself.'
  },
  {
    id: 'dfa_e5',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'The language accepted by a DFA is the set of all strings that cause the DFA to end in:',
    options: ['An accepting (final) state', 'The start state', 'Any state', 'A dead state'],
    answer: 0,
    explanation: 'A string w is accepted by a DFA if, after reading all characters of w starting from the start state, the DFA is in an accepting (final) state.'
  },
  {
    id: 'dfa_e6',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'A DFA recognizes language L₁ and another DFA recognizes L₂. The class of regular languages is closed under intersection. How can a DFA for L₁ ∩ L₂ be constructed?',
    options: [
      'Product construction: states are pairs (q₁, q₂); accept if both q₁ ∈ F₁ and q₂ ∈ F₂',
      'Union construction: states are pairs (q₁, q₂); accept if q₁ ∈ F₁ or q₂ ∈ F₂',
      'Concatenate the two DFAs in sequence',
      'Take the Kleene star of the union DFA'
    ],
    answer: 0,
    explanation: 'The product (cross-product) construction creates states (q₁, q₂) ∈ Q₁ × Q₂. For intersection, the accepting states are those where BOTH components are accepting: F = F₁ × F₂.'
  },
  {
    id: 'dfa_e7',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'Which property of regular languages follows directly from complementing the set of accepting states in a DFA?',
    options: [
      'Regular languages are closed under complement',
      'Regular languages are closed under concatenation',
      'Regular languages are closed under Kleene star',
      'Regular languages are closed under homomorphism'
    ],
    answer: 0,
    explanation: 'Given a DFA M for L, swap accepting and non-accepting states to get a DFA for the complement of L. This proves regular languages are closed under complement.'
  },
  {
    id: 'dfa_e8',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'Consider a DFA over Σ = {a, b} that accepts all strings containing the substring "ab". What is the minimum number of states needed?',
    options: ['3', '2', '4', '5'],
    answer: 0,
    explanation: 'Three states suffice: q0 (start, no progress), q1 (last char was "a"), q2 (accepting, "ab" seen). From q2 all inputs loop back to q2.'
  },
  {
    id: 'dfa_e9',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'The Myhill-Nerode theorem states that a language L is regular if and only if the relation ≡_L has:',
    options: [
      'A finite number of equivalence classes',
      'An infinite number of equivalence classes',
      'Exactly one equivalence class',
      'At least two equivalence classes'
    ],
    answer: 0,
    explanation: 'By the Myhill-Nerode theorem, L is regular iff the right-invariant equivalence relation x ≡_L y (∀z: xz ∈ L ↔ yz ∈ L) has finitely many classes. The number of classes equals the minimum DFA state count.'
  },
  {
    id: 'dfa_e10',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'A DFA over {0,1} accepts strings whose decimal value is divisible by 3. The minimum number of states required is:',
    options: ['3', '2', '4', '6'],
    answer: 0,
    explanation: 'The remainders modulo 3 are 0, 1, 2. Each state tracks the current remainder. State 0 is both the start and sole accepting state. So 3 states are sufficient and necessary.'
  },
  {
    id: 'dfa_e11',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'Using the Myhill-Nerode theorem, what is the minimum number of states in a DFA for the language L = {aⁿbⁿ | n ≥ 0}?',
    options: [
      'L is not regular, so no finite DFA exists',
      '2',
      'n+1 for each n',
      'Infinitely many but bounded'
    ],
    answer: 0,
    explanation: 'L = {aⁿbⁿ} is not regular (proven by the Pumping Lemma or Myhill-Nerode: strings aⁿ for each n are pairwise inequivalent, giving infinitely many classes). No DFA can recognize it.'
  },
  {
    id: 'dfa_e12',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'In the product construction for DFA union, the accepting states of the resulting DFA are:',
    options: [
      'All pairs (q₁, q₂) where q₁ ∈ F₁ OR q₂ ∈ F₂',
      'All pairs (q₁, q₂) where q₁ ∈ F₁ AND q₂ ∈ F₂',
      'Only pairs where q₁ = q₂ and both are accepting',
      'The Cartesian product of the two non-accepting state sets'
    ],
    answer: 0,
    explanation: 'For union, a string is accepted if either DFA accepts it. So (q₁, q₂) is accepting if q₁ ∈ F₁ OR q₂ ∈ F₂. This is the key difference from intersection (which uses AND).'
  },
  {
    id: 'dfa_e13',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'A DFA has n states. What is the maximum number of strings of length exactly k it can accept?',
    options: ['2^k', 'n^k', 'k^n', 'n×k'],
    answer: 0,
    explanation: 'Over a binary alphabet {0,1}, there are 2^k strings of length k. The DFA can accept any subset of them, so the maximum is 2^k (when all states reached after k steps are accepting).'
  },
  {
    id: 'dfa_e14',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'Which theorem gives the exact minimum number of states for a DFA recognizing a regular language?',
    options: [
      'Myhill-Nerode theorem',
      'Pumping Lemma',
      'Rice\'s theorem',
      'Church-Turing thesis'
    ],
    answer: 0,
    explanation: 'The Myhill-Nerode theorem not only characterizes regularity but also shows that the number of equivalence classes of ≡_L equals the number of states in the unique (up to isomorphism) minimal DFA.'
  },
  {
    id: 'dfa_e15',
    topic: 'dfa',
    difficulty: 'Easy',
    question: 'If the start state of a DFA is also an accepting state, then the DFA accepts:',
    options: ['The empty string ε', 'All strings', 'No strings', 'Only single-character strings'],
    answer: 0,
    explanation: 'When the start state is accepting, the DFA reads ε (zero characters) and is already in an accepting state, so it accepts the empty string ε.'
  },
  {
    id: 'dfa_e16',
    topic: 'dfa',
    difficulty: 'Medium',
    question: 'A DFA recognizing L has n states. A DFA for the complement of L can be constructed with:',
    options: ['n states', 'n+1 states', '2n states', '2^n states'],
    answer: 0,
    explanation: 'Complementing a DFA only requires swapping accepting and non-accepting states. The state set, alphabet, transitions, and start state remain unchanged, so n states suffice.'
  },
  {
    id: 'dfa_e17',
    topic: 'dfa',
    difficulty: 'Hard',
    question: 'What does it mean for two states p and q in a DFA to be "distinguishable"?',
    options: [
      'There exists a string w such that δ*(p,w) ∈ F and δ*(q,w) ∉ F, or vice versa',
      'p and q have different numbers of outgoing transitions',
      'p is accepting and q is not',
      'p and q are in different strongly connected components'
    ],
    answer: 0,
    explanation: 'States p and q are distinguishable if there exists a string w that takes one to an accepting state and the other to a non-accepting state. This is the basis of the table-filling DFA minimization algorithm.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 2: nfa – Nondeterministic Finite Automaton
  // ─────────────────────────────────────────────
  {
    id: 'nfa_e1',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'In an NFA, the transition function δ maps (state, symbol) to:',
    options: [
      'A set of states (possibly empty)',
      'Exactly one state',
      'A single state or ∅',
      'An ordered pair of states'
    ],
    answer: 0,
    explanation: 'In an NFA, δ: Q × Σ → 2^Q (the power set of Q). Each (state, symbol) pair maps to a set of zero or more next states, enabling nondeterminism.'
  },
  {
    id: 'nfa_e2',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'An NFA accepts a string w if:',
    options: [
      'At least one computation path on w ends in an accepting state',
      'All computation paths on w end in an accepting state',
      'No computation path on w leads to a dead state',
      'The longest computation path on w ends in an accepting state'
    ],
    answer: 0,
    explanation: 'NFA acceptance is existential: a string is accepted if SOME (at least one) sequence of nondeterministic choices leads to an accepting state after reading the entire input.'
  },
  {
    id: 'nfa_e3',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'An NFA with n states can be converted to an equivalent DFA with at most how many states?',
    options: ['2^n', 'n²', 'n+1', '2n'],
    answer: 0,
    explanation: 'The subset construction converts an NFA with n states to a DFA whose states are subsets of the NFA\'s state set. There are 2^n possible subsets, so the DFA has at most 2^n states.'
  },
  {
    id: 'nfa_e4',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'Which of the following is true about the expressive power of NFAs vs. DFAs?',
    options: [
      'NFAs and DFAs recognize exactly the same class of languages (regular languages)',
      'NFAs are strictly more powerful than DFAs',
      'DFAs are strictly more powerful than NFAs',
      'NFAs can recognize some context-free languages'
    ],
    answer: 0,
    explanation: 'By the subset construction theorem, every NFA has an equivalent DFA. Thus NFAs and DFAs have equal expressive power: both recognize exactly the regular languages.'
  },
  {
    id: 'nfa_e5',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'In an NFA over Σ = {a, b}, if δ(q0, a) = {q1, q2} and δ(q0, b) = ∅, then reading "b" from q0:',
    options: [
      'The computation dies (no next state)',
      'Transitions to a dead state q_dead',
      'Loops back to q0',
      'Causes an error'
    ],
    answer: 0,
    explanation: 'In an NFA, δ(q0, b) = ∅ means there are no next states for input b from q0. That computation branch simply dies. If all branches die, the string is rejected.'
  },
  {
    id: 'nfa_e6',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'An NFA for the language {w ∈ {a,b}* | w ends in "ab"} requires a minimum of how many states?',
    options: ['3', '2', '4', '5'],
    answer: 0,
    explanation: 'Three states suffice: q0 (start, loop on a and b), q1 (last char was "a", reached on a from q0), q2 (accepting, reached on b from q1). From q0, both a and b loop back or progress.'
  },
  {
    id: 'nfa_e7',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'The NFA subset construction may produce "dead states" (∅ states). In the resulting DFA, the ∅ state is:',
    options: [
      'A non-accepting trap state that loops on all input symbols back to ∅',
      'An accepting state if the NFA has accepting states',
      'The start state of the DFA',
      'Eliminated entirely from the DFA'
    ],
    answer: 0,
    explanation: 'The empty set ∅ as a DFA state means no NFA states are active. It is non-accepting and all transitions from ∅ on any symbol lead back to ∅, making it a trap/dead state.'
  },
  {
    id: 'nfa_e8',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'If an NFA has 4 states, what is the ACTUAL minimum number of DFA states that might be needed in the worst case after subset construction?',
    options: ['16', '4', '8', '5'],
    answer: 0,
    explanation: 'With 4 NFA states, there are 2^4 = 16 subsets. In the worst case (exponential blowup), all 16 subsets may be reachable and needed in the equivalent DFA.'
  },
  {
    id: 'nfa_e9',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'Which property does nondeterminism NOT give to NFAs over DFAs?',
    options: [
      'Greater language recognition power',
      'Potentially smaller state representation for some languages',
      'More concise description of certain patterns',
      'The ability to guess the right computation path'
    ],
    answer: 0,
    explanation: 'Nondeterminism does NOT give NFAs greater language recognition power — both recognize exactly the regular languages. NFAs can be more concise but are not more powerful.'
  },
  {
    id: 'nfa_e10',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'In a nondeterministic computation tree for string w, if one leaf is an accepting state, the string is:',
    options: ['Accepted', 'Rejected', 'Accepted only if all leaves are accepting', 'Undecided'],
    answer: 0,
    explanation: 'NFA acceptance is existential — if even ONE branch of the nondeterministic computation tree ends in an accepting state after consuming all input, the string is accepted.'
  },
  {
    id: 'nfa_e11',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'The language {w | w contains the substring 0^n 1^n for some fixed n} — an NFA for specific fixed n can be built. For n=2, what is the minimum NFA state count to accept strings containing "0011"?',
    options: ['5', '4', '6', '3'],
    answer: 0,
    explanation: 'To detect substring "0011": states q0 (start, no progress), q1 (saw "0"), q2 (saw "00"), q3 (saw "001"), q4 (accepting, saw "0011"). q0 self-loops on 0 and 1. Total: 5 states.'
  },
  {
    id: 'nfa_e12',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'An NFA with n states for the language {w ∈ {0,1}* | the nth symbol from the end is 1} requires Θ(n) NFA states but Θ(2^n) DFA states. This is an example of:',
    options: [
      'Exponential blowup in the subset construction',
      'Polynomial blowup in the subset construction',
      'Linear blowup in the subset construction',
      'No blowup since NFA and DFA are equivalent'
    ],
    answer: 0,
    explanation: 'This is a classic example of exponential blowup. The NFA uses n+1 states, but any equivalent DFA needs at least 2^n states. All 2^n subsets are reachable in the subset construction.'
  },
  {
    id: 'nfa_e13',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'If L is recognized by an NFA, then which of the following is also recognized by some NFA?',
    options: ['All of the above: L*, L^R, complement of L', 'Only L*', 'Only L^R', 'Only complement of L'],
    answer: 0,
    explanation: 'Regular languages (= NFA-recognized languages) are closed under Kleene star, reversal, and complement. Hence all three are also NFA-recognizable.'
  },
  {
    id: 'nfa_e14',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'How many states does the subset-construction DFA have for an NFA where every subset of states IS reachable from the start state?',
    options: ['2^n where n is the number of NFA states', 'n', 'n!', 'n^2'],
    answer: 0,
    explanation: 'If all 2^n subsets of the n NFA states are reachable, then all 2^n DFA states are needed in the subset-construction DFA.'
  },
  {
    id: 'nfa_e15',
    topic: 'nfa',
    difficulty: 'Easy',
    question: 'In an NFA, is it possible to have multiple start states?',
    options: [
      'No, an NFA has exactly one start state (but can have multiple transitions)',
      'Yes, any state can be a start state',
      'Yes, but only if the alphabet has more than one symbol',
      'Yes, NFAs always have multiple start states'
    ],
    answer: 0,
    explanation: 'By the standard formal definition, an NFA has exactly one designated start state q0 ∈ Q. The nondeterminism comes from multiple transitions per (state, symbol), not multiple starts.'
  },
  {
    id: 'nfa_e16',
    topic: 'nfa',
    difficulty: 'Medium',
    question: 'An NFA for L₁ ∪ L₂ can be constructed using which technique?',
    options: [
      'Add a new start state with ε-transitions to the start states of both NFAs',
      'Concatenate the two NFAs',
      'Take the cross product of the two NFAs',
      'Reverse both NFAs and intersect them'
    ],
    answer: 0,
    explanation: 'To build an NFA for L₁ ∪ L₂, create a new start state q_new with ε-transitions to the start states of both NFA₁ and NFA₂. This is the standard Thompson construction for union.'
  },
  {
    id: 'nfa_e17',
    topic: 'nfa',
    difficulty: 'Hard',
    question: 'The extended transition function δ* for an NFA is defined such that δ*(q, ε) = ?',
    options: ['{q}', '∅', 'F', 'Q'],
    answer: 0,
    explanation: 'For an NFA (without ε-moves), δ*(q, ε) = {q}. Reading the empty string from state q leaves the automaton in exactly the set {q}.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 3: enfa – Epsilon-NFA
  // ─────────────────────────────────────────────
  {
    id: 'enfa_e1',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'The ε-closure of a state q in an ε-NFA is defined as:',
    options: [
      'The set of all states reachable from q by zero or more ε-transitions',
      'The set of states reachable from q by exactly one ε-transition',
      'The set of all states that can reach q by ε-transitions',
      'The set of states reachable from q by one input symbol'
    ],
    answer: 0,
    explanation: 'ε-closure(q) is the set of all states reachable from q by following zero or more ε-transitions (including q itself). It is computed by a reachability search over ε-edges.'
  },
  {
    id: 'enfa_e2',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'Which of the following always belongs to ε-closure(q)?',
    options: ['q itself', 'All states in Q', 'The start state', 'All accepting states'],
    answer: 0,
    explanation: 'By definition, ε-closure(q) always includes q itself because zero ε-transitions are allowed (the state q is reachable from itself in 0 steps).'
  },
  {
    id: 'enfa_e3',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'An ε-NFA differs from an NFA in that it allows transitions on:',
    options: ['The empty string ε (without consuming input)', 'Multiple characters at once', 'Characters not in Σ', 'Only a single fixed alphabet symbol'],
    answer: 0,
    explanation: 'An ε-NFA extends an NFA by adding ε-transitions: transitions that the automaton can take without reading any input symbol, consuming no characters.'
  },
  {
    id: 'enfa_e4',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'If ε-closure(q0) = {q0, q1, q2} and q2 is an accepting state, then:',
    options: [
      'The ε-NFA accepts the empty string ε',
      'The ε-NFA rejects the empty string ε',
      'The start state must also be accepting',
      'The ε-NFA has a loop on ε'
    ],
    answer: 0,
    explanation: 'An ε-NFA accepts ε if the ε-closure of the start state contains at least one accepting state. Since q2 ∈ ε-closure(q0) and q2 ∈ F, the ε-NFA accepts ε.'
  },
  {
    id: 'enfa_e5',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'The transition function of an ε-NFA has the signature:',
    options: [
      'δ: Q × (Σ ∪ {ε}) → 2^Q',
      'δ: Q × Σ → Q',
      'δ: Q × Σ → 2^Q',
      'δ: Q × (Σ ∪ {ε}) → Q'
    ],
    answer: 0,
    explanation: 'The ε-NFA transition function maps (state, symbol or ε) to a SET of next states. The domain is Q × (Σ ∪ {ε}) and the codomain is 2^Q.'
  },
  {
    id: 'enfa_e6',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'To compute δ̂(q, aσ) for an ε-NFA (where a ∈ Σ and σ is a string), which steps are taken?',
    options: [
      'Compute ε-closure(δ(r, a)) for each r in δ̂(q, σ), then union them',
      'Compute δ(q, a) first, then apply σ',
      'Take ε-closure(q), apply a, ignore σ',
      'Apply σ to q, then apply a, then take ε-closure'
    ],
    answer: 0,
    explanation: 'The extended transition δ̂(q, aσ): first find δ̂(q, σ) = set S, then for each state r ∈ S compute ε-closure(δ(r, a)), and union all results. Actually the standard is δ̂(q, wa) = ε-closure(⋃_{r∈δ̂(q,w)} δ(r,a)).'
  },
  {
    id: 'enfa_e7',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'In an ε-NFA, the new start state of the equivalent NFA (after removing ε-transitions) is:',
    options: [
      'The same start state q0 (but with updated transitions incorporating ε-closures)',
      'The ε-closure of q0 as a single super-state',
      'Any accepting state reachable by ε from q0',
      'A newly added state'
    ],
    answer: 0,
    explanation: 'When converting an ε-NFA to an NFA, the start state remains q0. The transitions are recomputed to incorporate ε-closure steps, but no new start state is added.'
  },
  {
    id: 'enfa_e8',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'When converting an ε-NFA to a DFA using subset construction, the initial DFA state is:',
    options: [
      'ε-closure of the ε-NFA start state',
      'The ε-NFA start state alone',
      'The set of all ε-NFA accepting states',
      'The empty set ∅'
    ],
    answer: 0,
    explanation: 'The initial DFA state in the ε-NFA-to-DFA conversion is ε-closure(q0), because before reading any input the automaton can freely follow all ε-transitions from q0.'
  },
  {
    id: 'enfa_e9',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'A DFA state S (a set of ε-NFA states) is an accepting state if:',
    options: [
      'At least one state in S is an accepting state of the ε-NFA',
      'All states in S are accepting states of the ε-NFA',
      'S equals the set of all ε-NFA accepting states',
      'S contains the ε-NFA start state'
    ],
    answer: 0,
    explanation: 'In the subset/powerset construction, a DFA state (set of NFA states) is accepting if it contains at least one accepting NFA state. This corresponds to the existential acceptance condition.'
  },
  {
    id: 'enfa_e10',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'ε-NFA, NFA, and DFA all recognize the same class of languages. This class is:',
    options: ['Regular languages', 'Context-free languages', 'Recursive languages', 'Context-sensitive languages'],
    answer: 0,
    explanation: 'All three models (DFA, NFA, ε-NFA) are equivalent in expressive power. They all recognize exactly the class of regular languages.'
  },
  {
    id: 'enfa_e11',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'In the Thompson construction for regular expressions, ε-transitions are used to combine automata. The construction for R* (Kleene star) of an NFA N adds:',
    options: [
      'A new start and new accepting state, with ε-transitions creating a loop through N',
      'Only a loop from the accepting state back to the start state',
      'A new state before N with ε-transitions only to N\'s start',
      'A copy of N concatenated with itself infinitely'
    ],
    answer: 0,
    explanation: 'Thompson\'s construction for R* adds new start state q_s and new accept state q_a. ε-transitions: q_s→q_a (for ε ∈ R*), q_s→N\'s start, N\'s accept→q_a, N\'s accept→N\'s start (for repetition).'
  },
  {
    id: 'enfa_e12',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'If ε-closure(q) = {q, p} and ε-closure(p) = {p, r}, what is ε-closure(q)?',
    options: ['{q, p, r}', '{q, p}', '{p, r}', '{q, r}'],
    answer: 0,
    explanation: 'ε-closure is transitive. Since p ∈ ε-closure(q) and r ∈ ε-closure(p), r is also reachable from q by ε-transitions. Therefore ε-closure(q) = {q, p, r}.'
  },
  {
    id: 'enfa_e13',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'The main advantage of ε-NFAs over plain NFAs in automata theory is:',
    options: [
      'They make Thompson\'s construction (regex to automaton) more elegant and modular',
      'They recognize more languages than plain NFAs',
      'They can be simulated more efficiently than NFAs',
      'They require fewer states than equivalent DFAs'
    ],
    answer: 0,
    explanation: 'ε-transitions do not add computational power (same languages recognized), but they greatly simplify the Thompson construction for regular expressions, allowing modular composition of sub-automata.'
  },
  {
    id: 'enfa_e14',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'An ε-NFA has states Q = {q0, q1, q2}, start state q0, accepting states {q2}, and ε-transitions q0→q1 and q1→q2. The ε-closure of q0 is:',
    options: ['{q0, q1, q2}', '{q0}', '{q0, q1}', '{q1, q2}'],
    answer: 0,
    explanation: 'From q0, follow ε to q1, then ε to q2. So ε-closure(q0) = {q0, q1, q2}. Since q2 ∈ F, the ε-NFA accepts ε.'
  },
  {
    id: 'enfa_e15',
    topic: 'enfa',
    difficulty: 'Medium',
    question: 'In an ε-NFA conversion to DFA, the transition from DFA state S on input symbol a is:',
    options: [
      'ε-closure(⋃_{q∈S} δ(q, a))',
      '⋃_{q∈S} δ(q, a)',
      'ε-closure(S)',
      'δ(S, a) without ε-closure'
    ],
    answer: 0,
    explanation: 'From DFA state S on input a: first apply δ(q, a) for each q ∈ S and union the results, then take the ε-closure of the result. This gives the new DFA state.'
  },
  {
    id: 'enfa_e16',
    topic: 'enfa',
    difficulty: 'Easy',
    question: 'How is the ε-closure of a SET of states T defined?',
    options: [
      'The union of ε-closure(q) for all q ∈ T',
      'The intersection of ε-closure(q) for all q ∈ T',
      'The ε-closure of the last state in T',
      'The same as T'
    ],
    answer: 0,
    explanation: 'ε-closure(T) = ⋃_{q∈T} ε-closure(q). We compute the ε-closure of each individual state and take the union of all results.'
  },
  {
    id: 'enfa_e17',
    topic: 'enfa',
    difficulty: 'Hard',
    question: 'After removing all ε-transitions from an ε-NFA, which states may become new accepting states in the resulting NFA?',
    options: [
      'Any state q whose ε-closure contains an original accepting state',
      'Only the original accepting states',
      'Only the start state if it reaches an accepting state via ε',
      'All states that have an outgoing ε-transition'
    ],
    answer: 0,
    explanation: 'When eliminating ε-transitions, a state q becomes accepting if ε-closure(q) ∩ F ≠ ∅ — i.e., if q can reach an original accepting state via ε-transitions alone.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 4: trans_table – Transition Table
  // ─────────────────────────────────────────────
  {
    id: 'tt_e1',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a DFA transition table, each cell at row (state q) and column (symbol a) contains:',
    options: [
      'Exactly one next state',
      'A set of next states',
      'A boolean (accepted/rejected)',
      'The transition label'
    ],
    answer: 0,
    explanation: 'A DFA transition table has exactly one next state per (state, symbol) pair, reflecting the deterministic nature of the DFA.'
  },
  {
    id: 'tt_e2',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a transition table for an NFA, each cell contains:',
    options: [
      'A set of next states (possibly empty)',
      'Exactly one next state',
      'A single state or a dash for undefined',
      'A regular expression'
    ],
    answer: 0,
    explanation: 'NFA transition tables allow multiple next states per (state, symbol) pair. Each cell contains a set of states (which may be ∅ if no transition exists).'
  },
  {
    id: 'tt_e3',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a DFA transition table, the start state is typically marked with:',
    options: ['An arrow (→)', 'An asterisk (*)', 'A double circle', 'Bold font only'],
    answer: 0,
    explanation: 'By convention, in a transition table the start state is marked with an arrow (→) to the left of the state name. Accepting states are marked with * or →*.'
  },
  {
    id: 'tt_e4',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'A DFA transition table over Σ = {0, 1} with 4 states has how many cells (excluding row/column headers)?',
    options: ['8', '4', '16', '12'],
    answer: 0,
    explanation: 'The table has 4 rows (one per state) and 2 columns (one per symbol). Total cells = 4 × 2 = 8.'
  },
  {
    id: 'tt_e5',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a transition table for an ε-NFA, which additional column is included compared to a plain NFA table?',
    options: ['A column for ε (epsilon)', 'A column for the empty set ∅', 'A column for dead states', 'A column for accepting states'],
    answer: 0,
    explanation: 'An ε-NFA transition table includes a column for ε in addition to columns for each symbol in Σ, since ε-transitions are part of the automaton\'s definition.'
  },
  {
    id: 'tt_e6',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'Reading a transition table: DFA states A, B, C; Σ = {0,1}; δ(A,0)=B, δ(A,1)=A, δ(B,0)=C, δ(B,1)=A, δ(C,0)=C, δ(C,1)=C. If C is the only accepting state, which string is accepted?',
    options: ['00', '01', '10', '11'],
    answer: 0,
    explanation: 'Trace "00": start A →[0]→ B →[0]→ C (accepting). "01": A→B→A (not accepting). "10": A→A→B (not accepting). "11": A→A→A (not accepting). So "00" is accepted.'
  },
  {
    id: 'tt_e7',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'In a DFA transition table, an entry that sends a state to itself on all input symbols indicates:',
    options: [
      'A potential trap/dead state (if non-accepting) or accepting sink',
      'The start state',
      'A state with no transitions',
      'An unreachable state'
    ],
    answer: 0,
    explanation: 'If all transitions from state q lead back to q, then q is a sink state. If q is non-accepting, it is a dead/trap state. If q is accepting, it is an accepting sink (every string reaching it is accepted).'
  },
  {
    id: 'tt_e8',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'In a DFA transition table, how can you identify unreachable states?',
    options: [
      'By performing a BFS/DFS from the start state and noting which states are never visited',
      'By checking which states have no outgoing transitions',
      'By checking which states are non-accepting',
      'By looking for states whose row has all identical entries'
    ],
    answer: 0,
    explanation: 'Unreachable states are those never visited when simulating all possible inputs starting from the start state. A BFS/DFS on the transition graph starting from q0 identifies them.'
  },
  {
    id: 'tt_e9',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'A transition table for a DFA has columns for 0 and 1. The start state → q0 has entries δ(q0,0) = q0, δ(q0,1) = q1. Accepting state *q1 has δ(q1,0) = q0, δ(q1,1) = q1. Which language does this DFA recognize?',
    options: [
      'Strings over {0,1} ending in 1',
      'Strings over {0,1} with an even number of 1s',
      'Strings over {0,1} starting with 1',
      'Strings over {0,1} with no two consecutive 1s'
    ],
    answer: 0,
    explanation: 'q1 is reached (and stays) by reading 1; reading 0 from q1 goes back to q0. The DFA accepts iff it ends in q1, which happens iff the last character read was 1. So it accepts all strings ending in 1.'
  },
  {
    id: 'tt_e10',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'In an NFA transition table, when a cell is empty (or contains ∅), it means:',
    options: [
      'There is no transition from that state on that symbol',
      'The state is a dead state',
      'The transition goes to the start state',
      'The NFA accepts from that state on that symbol'
    ],
    answer: 0,
    explanation: 'An empty cell (∅) in an NFA transition table means no next states for that (state, symbol) pair. That computation branch simply ends (the NFA cannot proceed).'
  },
  {
    id: 'tt_e11',
    topic: 'trans_table',
    difficulty: 'Hard',
    question: 'Using the transition table of a DFA, the extended transition function δ*(q, w) for w = a₁a₂…aₙ is computed as:',
    options: [
      'δ(δ(…δ(δ(q, a₁), a₂)…), aₙ) — applying transitions left to right',
      'δ(δ(…δ(δ(q, aₙ), aₙ₋₁)…), a₁) — applying transitions right to left',
      'The union of δ(q, aᵢ) for all i',
      'δ(q, a₁) ∩ δ(q, aₙ)'
    ],
    answer: 0,
    explanation: 'δ*(q, a₁a₂…aₙ) = δ(δ*(q, a₁…aₙ₋₁), aₙ), which unfolds to sequentially applying each transition left to right: start at q, apply a₁, then a₂, …, then aₙ.'
  },
  {
    id: 'tt_e12',
    topic: 'trans_table',
    difficulty: 'Hard',
    question: 'A transition table for the subset-construction DFA from an NFA shows the DFA start state as {q0, q1}. The DFA accepts string "a" if:',
    options: [
      'The DFA state reached after reading "a" contains at least one NFA accepting state',
      'All NFA states in the start set are accepting',
      'The DFA start state contains an accepting state',
      'The string "a" is in the alphabet Σ'
    ],
    answer: 0,
    explanation: 'A DFA state (subset of NFA states) is accepting if it contains at least one NFA accepting state. So the DFA accepts "a" if the state δ({q0,q1}, a) contains any NFA accepting state.'
  },
  {
    id: 'tt_e13',
    topic: 'trans_table',
    difficulty: 'Hard',
    question: 'In a DFA transition table, to simulate input string "baa" starting from state q0, which sequence of table lookups is performed?',
    options: [
      'Look up δ(q0,b), then δ(result,a), then δ(result,a)',
      'Look up δ(q0,a), then δ(result,a), then δ(result,b)',
      'Look up δ(q0,b), δ(q0,a), δ(q0,a) independently',
      'Look up all entries in the row for q0'
    ],
    answer: 0,
    explanation: 'Simulation reads left-to-right: start at q0, look up δ(q0, b) = q1, then δ(q1, a) = q2, then δ(q2, a) = q3. The final state q3 determines acceptance.'
  },
  {
    id: 'tt_e14',
    topic: 'trans_table',
    difficulty: 'Easy',
    question: 'In a transition table, accepting states are typically marked with:',
    options: ['An asterisk (*)', 'An arrow (→)', 'A plus sign (+)', 'The letter F'],
    answer: 0,
    explanation: 'By standard convention, accepting (final) states in a transition table are marked with an asterisk (*). The start state uses →, and a combined start+accepting state uses →*.'
  },
  {
    id: 'tt_e15',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'A DFA transition table for the language of strings over {a,b} with even length has 2 states. What are the transitions?',
    options: [
      'δ(q0,a)=q1, δ(q0,b)=q1, δ(q1,a)=q0, δ(q1,b)=q0; q0 is start and accepting',
      'δ(q0,a)=q0, δ(q0,b)=q1, δ(q1,a)=q1, δ(q1,b)=q0; q0 is accepting',
      'δ(q0,a)=q1, δ(q0,b)=q0, δ(q1,a)=q0, δ(q1,b)=q1; q0 is accepting',
      'δ(q0,a)=q0, δ(q0,b)=q0, δ(q1,a)=q1, δ(q1,b)=q1; q0 is accepting'
    ],
    answer: 0,
    explanation: 'q0 tracks even-length prefix (start: 0 chars read, even). Reading any symbol toggles between q0 and q1. So any input symbol from q0 goes to q1 and from q1 goes to q0. q0 is the accepting state (even length).'
  },
  {
    id: 'tt_e16',
    topic: 'trans_table',
    difficulty: 'Hard',
    question: 'In an ε-NFA transition table with ε-column, the ε-closure of q is computed by:',
    options: [
      'Starting at q and following all ε-entries transitively until no new states are found',
      'Taking only the direct ε-transitions from q',
      'Taking the union of all non-ε transitions from q',
      'Reading the ε column for all states simultaneously'
    ],
    answer: 0,
    explanation: 'ε-closure requires a reachability computation: start with {q}, repeatedly add all states reachable via the ε column from any state currently in the set, until a fixed point is reached.'
  },
  {
    id: 'tt_e17',
    topic: 'trans_table',
    difficulty: 'Medium',
    question: 'A DFA transition table has a state row where all entries point to a non-accepting state X, and X\'s row points only to X. State X is:',
    options: ['A dead (trap) state', 'The start state', 'An accepting sink', 'An unreachable state'],
    answer: 0,
    explanation: 'X is a non-accepting state from which all transitions loop back to X. No string can ever lead from X to an accepting state, so X is a dead/trap state.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 5: formal_def – Formal Definition
  // ─────────────────────────────────────────────
  {
    id: 'fd_e1',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'A DFA is formally defined as a 5-tuple (Q, Σ, δ, q0, F). What does q0 represent?',
    options: ['The initial (start) state', 'The set of accepting states', 'The transition function', 'The input alphabet'],
    answer: 0,
    explanation: 'In the 5-tuple (Q, Σ, δ, q0, F), q0 ∈ Q is the designated start state from which the DFA begins processing input.'
  },
  {
    id: 'fd_e2',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'In the 5-tuple (Q, Σ, δ, q0, F) for a DFA, what is F?',
    options: ['The set of accepting (final) states, F ⊆ Q', 'The input alphabet', 'The transition function', 'The start state'],
    answer: 0,
    explanation: 'F is the set of accepting or final states, and it must be a subset of Q (F ⊆ Q). A string is accepted if the DFA ends in a state ∈ F.'
  },
  {
    id: 'fd_e3',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'The language L(M) of a DFA M = (Q, Σ, δ, q0, F) is formally defined as:',
    options: [
      'L(M) = {w ∈ Σ* | δ*(q0, w) ∈ F}',
      'L(M) = {w ∈ Σ* | δ(q0, w) = q0}',
      'L(M) = {w ∈ Σ* | w ∈ F}',
      'L(M) = {q ∈ Q | δ(q0, q) ∈ F}'
    ],
    answer: 0,
    explanation: 'The language of M is all strings w that, when processed from q0, end in an accepting state: L(M) = {w ∈ Σ* | δ*(q0, w) ∈ F}, where δ* is the extended transition function.'
  },
  {
    id: 'fd_e4',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'The extended transition function δ* of a DFA satisfies δ*(q, ε) = ?',
    options: ['q', '∅', 'F', 'q0'],
    answer: 0,
    explanation: 'δ*(q, ε) = q for any state q. Reading the empty string does not cause any transition; the DFA stays in its current state.'
  },
  {
    id: 'fd_e5',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'In the formal definition of an NFA, the transition function δ has type:',
    options: ['Q × Σ → 2^Q', 'Q × Σ → Q', 'Q × Σ* → Q', 'Q × 2^Σ → Q'],
    answer: 0,
    explanation: 'An NFA\'s transition function maps each (state, symbol) pair to a set of possible next states: δ: Q × Σ → 2^Q (the power set of Q).'
  },
  {
    id: 'fd_e6',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'The extended transition function δ* for a DFA satisfies: δ*(q, wa) = ?',
    options: [
      'δ(δ*(q, w), a)',
      'δ*(δ(q, a), w)',
      'δ*(q, w) ∪ δ(q, a)',
      'δ(q, a) ∘ δ*(q, w)'
    ],
    answer: 0,
    explanation: 'By the recursive definition: δ*(q, wa) = δ(δ*(q, w), a). First process the string w from q to reach some state p = δ*(q, w), then apply the transition on symbol a.'
  },
  {
    id: 'fd_e7',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'A DFA M has F = ∅ (no accepting states). The language L(M) is:',
    options: ['∅ (the empty language)', 'Σ* (all strings)', '{ε}', 'Undefined'],
    answer: 0,
    explanation: 'If F = ∅, no state is accepting, so no string (not even ε) can be accepted. L(M) = ∅, the empty language.'
  },
  {
    id: 'fd_e8',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'A DFA M has F = Q (all states are accepting). The language L(M) is:',
    options: ['Σ* (all strings over Σ)', '∅', 'The set of all finite strings', 'Only the empty string ε'],
    answer: 0,
    explanation: 'If every state is accepting, then every string (regardless of what transitions are taken) ends in an accepting state. So L(M) = Σ*.'
  },
  {
    id: 'fd_e9',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'In a formal DFA definition, the condition q0 ∈ Q ensures:',
    options: [
      'The start state is one of the DFA\'s states',
      'The start state is also an accepting state',
      'The start state is unique across all DFAs',
      'The DFA has at least two states'
    ],
    answer: 0,
    explanation: 'The requirement q0 ∈ Q ensures that the start state is a valid member of the DFA\'s state set Q. Without this, the DFA would be ill-defined.'
  },
  {
    id: 'fd_e10',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'Two DFAs M₁ and M₂ are equivalent if:',
    options: ['L(M₁) = L(M₂)', 'They have the same number of states', 'They have the same transition function', 'They share the same start state'],
    answer: 0,
    explanation: 'Two automata are equivalent if and only if they accept exactly the same language: L(M₁) = L(M₂). The state structure may differ completely.'
  },
  {
    id: 'fd_e11',
    topic: 'formal_def',
    difficulty: 'Hard',
    question: 'The formal definition of δ* for an NFA extends δ: Q × Σ → 2^Q. What is δ*(q, wa) for an NFA?',
    options: [
      '⋃_{p ∈ δ*(q,w)} δ(p, a)',
      'δ(δ*(q,w), a)',
      'δ*(q, w) ∩ δ(q, a)',
      'δ*(δ(q, a), w)'
    ],
    answer: 0,
    explanation: 'For an NFA, δ*(q, wa) = ⋃_{p ∈ δ*(q,w)} δ(p, a). After processing w we have a set of states; we then apply δ(p, a) for each p in that set and union the results.'
  },
  {
    id: 'fd_e12',
    topic: 'formal_def',
    difficulty: 'Hard',
    question: 'An NFA N = (Q, Σ, δ, q0, F) accepts string w if:',
    options: [
      'δ*(q0, w) ∩ F ≠ ∅',
      'δ*(q0, w) = F',
      'δ*(q0, w) ⊆ F',
      'δ*(q0, w) = Q'
    ],
    answer: 0,
    explanation: 'An NFA accepts w if at least one state in the set δ*(q0, w) is an accepting state, i.e., δ*(q0, w) ∩ F ≠ ∅.'
  },
  {
    id: 'fd_e13',
    topic: 'formal_def',
    difficulty: 'Hard',
    question: 'The formal definition of a DFA requires δ: Q × Σ → Q to be a TOTAL function. What happens if a transition is "missing"?',
    options: [
      'A dead/trap state is added to make δ total, with all missing transitions going to it',
      'The DFA becomes an NFA',
      'The DFA is considered invalid',
      'The DFA accepts any string with that missing transition'
    ],
    answer: 0,
    explanation: 'DFA requires a total transition function. When transitions are "missing" (as in an incomplete DFA), a dead state q_dead is added and all missing transitions are redirected to q_dead.'
  },
  {
    id: 'fd_e14',
    topic: 'formal_def',
    difficulty: 'Hard',
    question: 'In the formal definition, a DFA configuration is a pair (q, w) where q ∈ Q and w ∈ Σ*. A step (q, aw) ⊢ (p, w) requires:',
    options: ['δ(q, a) = p', 'δ(q, w) = p', 'δ(p, a) = q', 'δ(q, a) ∈ F'],
    answer: 0,
    explanation: 'A DFA configuration step (q, aw) ⊢ (p, w) means: in state q, read symbol a, and transition to state p = δ(q, a). The remaining unread input is w.'
  },
  {
    id: 'fd_e15',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'If M = (Q, Σ, δ, q0, F) is a DFA and Q = {q0, q1}, Σ = {a}, δ(q0,a) = q1, δ(q1,a) = q0, F = {q1}, what is L(M)?',
    options: [
      '{aⁿ | n is odd and n ≥ 1}',
      '{aⁿ | n is even}',
      '{a}',
      'Σ*'
    ],
    answer: 0,
    explanation: 'Starting at q0, after reading n a\'s we are at q0 if n is even, q1 if n is odd. Since F = {q1}, the DFA accepts exactly strings with an odd number of a\'s: {a, aaa, aaaaa, …}.'
  },
  {
    id: 'fd_e16',
    topic: 'formal_def',
    difficulty: 'Easy',
    question: 'In a DFA\'s formal definition, Σ represents:',
    options: ['The finite input alphabet', 'The set of states', 'The transition function', 'The set of accepting states'],
    answer: 0,
    explanation: 'Σ is the finite input alphabet — the set of symbols that the DFA can read. All input strings are elements of Σ*.'
  },
  {
    id: 'fd_e17',
    topic: 'formal_def',
    difficulty: 'Medium',
    question: 'A DFA has Q = {q0, q1, q2}, Σ = {0,1}, start state q0, F = {q0}. This DFA necessarily accepts:',
    options: [
      'The empty string ε (since q0 ∈ F)',
      'Only non-empty strings',
      'All strings',
      'No strings'
    ],
    answer: 0,
    explanation: 'Since the start state q0 is also an accepting state (q0 ∈ F), the DFA accepts ε — it starts in q0, reads zero characters, and is already in an accepting state.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 6: alphabet – Alphabet
  // ─────────────────────────────────────────────
  {
    id: 'alpha_e1',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'An alphabet Σ in formal language theory is defined as:',
    options: [
      'A finite, non-empty set of symbols',
      'An infinite set of characters',
      'The set of all strings over some symbol set',
      'A set of words in a language'
    ],
    answer: 0,
    explanation: 'An alphabet Σ is a finite, non-empty set of symbols (characters). Examples: Σ = {0,1}, Σ = {a,b,c}, Σ = {0,1,…,9}.'
  },
  {
    id: 'alpha_e2',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'Σ* (Sigma star) over alphabet Σ = {a} is:',
    options: [
      '{ε, a, aa, aaa, …} — all strings over {a} including ε',
      '{a, aa, aaa, …} — all non-empty strings over {a}',
      '{a} — only the alphabet itself',
      '∅ — the empty set'
    ],
    answer: 0,
    explanation: 'Σ* is the Kleene closure: the set of ALL strings over Σ, including the empty string ε. For Σ = {a}: Σ* = {ε, a, aa, aaa, …}.'
  },
  {
    id: 'alpha_e3',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'Σ⁺ (Sigma plus) differs from Σ* in that:',
    options: [
      'Σ⁺ = Σ* \\ {ε} — it excludes the empty string',
      'Σ⁺ = Σ* ∪ {ε} — it includes extra symbols',
      'Σ⁺ contains only strings of even length',
      'Σ⁺ is defined only for binary alphabets'
    ],
    answer: 0,
    explanation: 'Σ⁺ is the positive closure: all non-empty strings over Σ. It equals Σ* minus the empty string ε: Σ⁺ = Σ* \\ {ε}.'
  },
  {
    id: 'alpha_e4',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'If |Σ| = 2 (binary alphabet), how many strings of length exactly 3 are in Σ*?',
    options: ['8', '6', '4', '16'],
    answer: 0,
    explanation: 'The number of strings of length k over an alphabet of size n is n^k. For n=2, k=3: 2³ = 8.'
  },
  {
    id: 'alpha_e5',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'The power Σ^n denotes:',
    options: [
      'The set of all strings of length exactly n over Σ',
      'The set of all strings of length at most n',
      'The n-fold Cartesian product of Σ with itself',
      'The set of all strings of length at least n'
    ],
    answer: 0,
    explanation: 'Σ^n (or Σⁿ) is the set of all strings of length exactly n over Σ. |Σ^n| = |Σ|^n.'
  },
  {
    id: 'alpha_e6',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'Which of the following correctly expresses Σ* in terms of powers of Σ?',
    options: [
      'Σ* = Σ⁰ ∪ Σ¹ ∪ Σ² ∪ … = ⋃_{n≥0} Σⁿ',
      'Σ* = Σ¹ ∪ Σ² ∪ … = ⋃_{n≥1} Σⁿ',
      'Σ* = Σ⁰ ∩ Σ¹ ∩ Σ² ∩ …',
      'Σ* = ⋃_{n≥0} Σⁿ only for finite alphabets'
    ],
    answer: 0,
    explanation: 'Σ* is the union of all string powers: Σ⁰ = {ε}, Σ¹ = Σ, Σ² = all length-2 strings, etc. So Σ* = ⋃_{n≥0} Σⁿ. The same formula holds for all alphabets (Σ* is always countably infinite for |Σ|≥1).'
  },
  {
    id: 'alpha_e7',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'The concatenation of two alphabets Σ₁ and Σ₂ (as sets of strings of length 1) gives:',
    options: [
      'All length-2 strings with the first symbol from Σ₁ and second from Σ₂',
      'The union Σ₁ ∪ Σ₂',
      'The intersection Σ₁ ∩ Σ₂',
      'All permutations of elements from Σ₁ and Σ₂'
    ],
    answer: 0,
    explanation: 'Concatenation of languages L₁ and L₂: L₁L₂ = {xy | x ∈ L₁, y ∈ L₂}. For alphabets viewed as sets of length-1 strings, Σ₁·Σ₂ = {ab | a ∈ Σ₁, b ∈ Σ₂} — all length-2 combinations.'
  },
  {
    id: 'alpha_e8',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'If Σ = {0,1}, then |Σ^4| (number of strings of length 4) is:',
    options: ['16', '8', '4', '32'],
    answer: 0,
    explanation: '|Σ^4| = |Σ|^4 = 2^4 = 16. There are 16 binary strings of length 4: 0000, 0001, …, 1111.'
  },
  {
    id: 'alpha_e9',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'Is Σ* countably infinite or uncountably infinite for a finite non-empty alphabet Σ?',
    options: [
      'Countably infinite (can be enumerated by length)',
      'Uncountably infinite like the real numbers',
      'Finite if Σ is finite',
      'Neither — it depends on the specific alphabet'
    ],
    answer: 0,
    explanation: 'Σ* is countably infinite for any finite non-empty Σ. We can enumerate strings by length (all length-0 strings, then length-1, etc.), establishing a bijection with ℕ.'
  },
  {
    id: 'alpha_e10',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'The alphabet of the English language (lowercase letters) has size:',
    options: ['26', '52', '28', '24'],
    answer: 0,
    explanation: 'The English lowercase alphabet has 26 symbols: a, b, c, …, z.'
  },
  {
    id: 'alpha_e11',
    topic: 'alphabet',
    difficulty: 'Hard',
    question: 'The number of strings of length ≤ n over a binary alphabet Σ = {0,1} is:',
    options: ['2^(n+1) − 1', '2^n', '2^n − 1', 'n×2^n'],
    answer: 0,
    explanation: 'Sum from k=0 to n of 2^k = 2^(n+1) − 1. (geometric series: 1 + 2 + 4 + … + 2^n = 2^(n+1) − 1).'
  },
  {
    id: 'alpha_e12',
    topic: 'alphabet',
    difficulty: 'Hard',
    question: 'If Σ = {a}, then Σ* corresponds (by bijection) to:',
    options: [
      'The natural numbers ℕ (with ε ↔ 0, a ↔ 1, aa ↔ 2, …)',
      'The integers ℤ',
      'The rational numbers ℚ',
      'The real numbers ℝ'
    ],
    answer: 0,
    explanation: 'For a unary alphabet {a}, Σ* = {ε, a, aa, aaa, …} has a natural bijection with ℕ: ε↔0, a↔1, aa↔2, etc. This is why strings over {a} can encode natural numbers.'
  },
  {
    id: 'alpha_e13',
    topic: 'alphabet',
    difficulty: 'Hard',
    question: 'The set of ALL languages over a fixed alphabet Σ is:',
    options: [
      'The power set 2^(Σ*), which is uncountably infinite',
      'Countably infinite',
      'Finite if Σ is finite',
      'Equal to Σ*'
    ],
    answer: 0,
    explanation: 'Languages are subsets of Σ*. Since Σ* is countably infinite, 2^(Σ*) is uncountably infinite by Cantor\'s theorem. This means most languages are not recognizable by any algorithm.'
  },
  {
    id: 'alpha_e14',
    topic: 'alphabet',
    difficulty: 'Easy',
    question: 'Σ⁰ (Sigma to the power zero) is defined as:',
    options: ['{ε}', '∅', 'Σ', '{0}'],
    answer: 0,
    explanation: 'Σ⁰ is the set of all strings of length 0. There is exactly one string of length 0: the empty string ε. So Σ⁰ = {ε}.'
  },
  {
    id: 'alpha_e15',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'Which statement about Σ* is always true for any finite non-empty alphabet Σ?',
    options: [
      'ε ∈ Σ*',
      'ε ∉ Σ*',
      'Σ* is finite',
      'Σ* = Σ'
    ],
    answer: 0,
    explanation: 'The empty string ε is always in Σ* (it has length 0 and belongs to Σ⁰ ⊆ Σ*). Σ* is infinite (not finite) and strictly larger than Σ for any non-trivial Σ.'
  },
  {
    id: 'alpha_e16',
    topic: 'alphabet',
    difficulty: 'Hard',
    question: 'The concatenation of Σ* with itself (Σ* · Σ*) equals:',
    options: ['Σ*', 'Σ⁺', 'Σ* × Σ*', '∅'],
    answer: 0,
    explanation: 'Σ* · Σ* = {xy | x,y ∈ Σ*}. Since x and y are both arbitrary strings over Σ, their concatenation xy is also in Σ*. Moreover every string w ∈ Σ* = w·ε. So Σ* · Σ* = Σ*.'
  },
  {
    id: 'alpha_e17',
    topic: 'alphabet',
    difficulty: 'Medium',
    question: 'If Σ = {a, b, c}, the total number of strings of length 2 over Σ is:',
    options: ['9', '6', '8', '3'],
    answer: 0,
    explanation: '|Σ|² = 3² = 9 strings of length 2: aa, ab, ac, ba, bb, bc, ca, cb, cc.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 7: string – String
  // ─────────────────────────────────────────────
  {
    id: 'str_e1',
    topic: 'string',
    difficulty: 'Easy',
    question: 'The length of the string "abba" is:',
    options: ['4', '3', '2', '5'],
    answer: 0,
    explanation: 'The length |w| of a string w is the number of symbols in it. "abba" has 4 symbols: a, b, b, a. So |"abba"| = 4.'
  },
  {
    id: 'str_e2',
    topic: 'string',
    difficulty: 'Easy',
    question: 'The length of the empty string ε is:',
    options: ['0', '1', 'Undefined', '∞'],
    answer: 0,
    explanation: 'The empty string ε contains no symbols, so its length |ε| = 0.'
  },
  {
    id: 'str_e3',
    topic: 'string',
    difficulty: 'Easy',
    question: 'The concatenation of strings "abc" and "de" is:',
    options: ['"abcde"', '"deabc"', '"abcde" and "deabc"', '"abc" ∪ "de"'],
    answer: 0,
    explanation: 'String concatenation w₁·w₂ appends w₂ to the end of w₁. "abc" · "de" = "abcde".'
  },
  {
    id: 'str_e4',
    topic: 'string',
    difficulty: 'Easy',
    question: 'The reverse of string "hello" is:',
    options: ['"olleh"', '"hello"', '"hlelo"', '"olelh"'],
    answer: 0,
    explanation: 'The reverse w^R of a string w = a₁a₂…aₙ is aₙ…a₂a₁. For "hello": "olleh".'
  },
  {
    id: 'str_e5',
    topic: 'string',
    difficulty: 'Easy',
    question: 'Which of the following is a PREFIX of the string "automata"?',
    options: ['"auto"', '"mata"', '"oma"', '"tom"'],
    answer: 0,
    explanation: 'A prefix of w is any string x such that w = xy for some string y. "auto" is a prefix of "automata" (with y = "mata"). "mata" is a suffix, not a prefix.'
  },
  {
    id: 'str_e6',
    topic: 'string',
    difficulty: 'Medium',
    question: 'The number of distinct substrings of the string "aab" is:',
    options: ['6', '5', '7', '4'],
    answer: 0,
    explanation: 'Substrings of "aab" (including ε): ε, "a", "b", "aa", "ab", "aab". That is 6 distinct substrings.'
  },
  {
    id: 'str_e7',
    topic: 'string',
    difficulty: 'Medium',
    question: 'If w = "abc", how many prefixes (including ε and w itself) does w have?',
    options: ['4', '3', '5', '7'],
    answer: 0,
    explanation: 'Prefixes of "abc": ε, "a", "ab", "abc". There are |w| + 1 = 4 prefixes.'
  },
  {
    id: 'str_e8',
    topic: 'string',
    difficulty: 'Medium',
    question: 'The concatenation of a string w with ε satisfies:',
    options: ['w · ε = ε · w = w', 'w · ε = ε', 'w · ε = wε', 'w · ε is undefined'],
    answer: 0,
    explanation: 'ε is the identity element for string concatenation. w · ε = w and ε · w = w for any string w.'
  },
  {
    id: 'str_e9',
    topic: 'string',
    difficulty: 'Medium',
    question: 'If |w| = n, what is |w^R| (length of the reverse of w)?',
    options: ['n', '2n', 'n-1', 'n+1'],
    answer: 0,
    explanation: 'Reversing a string does not change its length. If |w| = n, then |w^R| = n.'
  },
  {
    id: 'str_e10',
    topic: 'string',
    difficulty: 'Medium',
    question: 'A string w is a palindrome if:',
    options: ['w = w^R', 'w = ε', 'w is in Σ*', 'w has even length'],
    answer: 0,
    explanation: 'A string w is a palindrome if it reads the same forwards and backwards, i.e., w = w^R (w equals its own reverse). Examples: "aba", "abba", ε, "a".'
  },
  {
    id: 'str_e11',
    topic: 'string',
    difficulty: 'Hard',
    question: 'If w = xy for strings x and y, then |w| = ?',
    options: ['|x| + |y|', '|x| × |y|', 'max(|x|, |y|)', 'min(|x|, |y|)'],
    answer: 0,
    explanation: 'String concatenation is additive in length: |xy| = |x| + |y|. This is a fundamental property of string length.'
  },
  {
    id: 'str_e12',
    topic: 'string',
    difficulty: 'Hard',
    question: 'The string wⁿ (w raised to the nth power) is defined as:',
    options: [
      'w concatenated with itself n times; w⁰ = ε',
      'w repeated n+1 times',
      'The string of length n formed from the first n characters of w',
      'All strings of length n over the alphabet of w'
    ],
    answer: 0,
    explanation: 'wⁿ is defined recursively: w⁰ = ε, wⁿ = wⁿ⁻¹ · w. It is the string w concatenated with itself n times. E.g., "ab"³ = "ababab".'
  },
  {
    id: 'str_e13',
    topic: 'string',
    difficulty: 'Hard',
    question: 'The number of suffixes of a string w of length n (including ε) is:',
    options: ['n+1', 'n', '2n', '2^n'],
    answer: 0,
    explanation: 'A string of length n has n+1 suffixes: the empty string ε (suffix of length 0), and suffixes of length 1, 2, …, n. Total: n+1.'
  },
  {
    id: 'str_e14',
    topic: 'string',
    difficulty: 'Hard',
    question: 'Is string concatenation commutative in general?',
    options: [
      'No; "ab" ≠ "ba" in general',
      'Yes; xy = yx for all strings x, y',
      'Yes; but only if x = y',
      'Yes; but only over unary alphabets'
    ],
    answer: 0,
    explanation: 'String concatenation is NOT commutative in general. For example, "ab" ≠ "ba". Commutativity holds only in the trivial case where x = ε or y = ε, or over a unary alphabet when both are powers of the same symbol.'
  },
  {
    id: 'str_e15',
    topic: 'string',
    difficulty: 'Easy',
    question: 'Which of the following is a SUFFIX of the string "computer"?',
    options: ['"ter"', '"com"', '"put"', '"omp"'],
    answer: 0,
    explanation: 'A suffix of w is a string y such that w = xy. "ter" is a suffix of "computer" (with x = "compu"). "com" is a prefix. "put" and "omp" are substrings but not suffixes.'
  },
  {
    id: 'str_e16',
    topic: 'string',
    difficulty: 'Medium',
    question: 'The number of occurrences of substring "ab" in "ababab" is:',
    options: ['3', '2', '4', '6'],
    answer: 0,
    explanation: '"ab" appears at positions 1, 3, and 5 (1-indexed) in "ababab": [ab]abab, ab[ab]ab, abab[ab]. Count = 3.'
  },
  {
    id: 'str_e17',
    topic: 'string',
    difficulty: 'Hard',
    question: 'The string "ab"^R (reverse of the concatenation "ab") equals:',
    options: ['"ba"', '"ab"', '"a"+"b" reversed', '"b"+"a" reversed'],
    answer: 0,
    explanation: 'The reverse of "ab" is "ba" — just reverse the order of characters. For concatenation reversal: (xy)^R = y^R · x^R, so "ab"^R = "b"^R · "a"^R = "b" · "a" = "ba".'
  },

  // ─────────────────────────────────────────────
  // TOPIC 8: language – Language
  // ─────────────────────────────────────────────
  {
    id: 'lang_e1',
    topic: 'language',
    difficulty: 'Easy',
    question: 'A formal language L over alphabet Σ is defined as:',
    options: ['Any subset of Σ*', 'The set Σ* itself', 'A finite set of strings', 'The set of all alphabets'],
    answer: 0,
    explanation: 'A formal language L is any subset of Σ*: L ⊆ Σ*. It may be finite or infinite. Σ* itself is a language (the universal language over Σ).'
  },
  {
    id: 'lang_e2',
    topic: 'language',
    difficulty: 'Easy',
    question: 'Which of the following is an example of a regular language?',
    options: [
      '{w ∈ {a,b}* | w contains an even number of a\'s}',
      '{aⁿbⁿ | n ≥ 0}',
      '{aⁿbⁿcⁿ | n ≥ 0}',
      '{w | w is a valid C program}'
    ],
    answer: 0,
    explanation: 'The language of strings with an even number of a\'s is regular (a DFA with 2 states can track parity). {aⁿbⁿ} is context-free but not regular. {aⁿbⁿcⁿ} is context-sensitive. Valid programs are not even context-free.'
  },
  {
    id: 'lang_e3',
    topic: 'language',
    difficulty: 'Easy',
    question: 'The union of languages L₁ and L₂ is:',
    options: [
      'L₁ ∪ L₂ = {w | w ∈ L₁ or w ∈ L₂}',
      'L₁ ∩ L₂ = {w | w ∈ L₁ and w ∈ L₂}',
      'L₁ · L₂ = {xy | x ∈ L₁, y ∈ L₂}',
      'L₁* = {w₁w₂…wₖ | wᵢ ∈ L₁}'
    ],
    answer: 0,
    explanation: 'L₁ ∪ L₂ is the union: all strings that belong to L₁ or L₂ (or both). This is the standard set union applied to languages.'
  },
  {
    id: 'lang_e4',
    topic: 'language',
    difficulty: 'Easy',
    question: 'The Kleene star L* of a language L is:',
    options: [
      'L* = {ε} ∪ L ∪ LL ∪ LLL ∪ … (zero or more concatenations of strings from L)',
      'L* = L ∪ LL ∪ LLL ∪ … (one or more concatenations)',
      'L* = {w^R | w ∈ L}',
      'L* = Σ* \\ L'
    ],
    answer: 0,
    explanation: 'L* is the Kleene closure: all strings formed by concatenating zero or more strings from L. It always includes ε (the zero-concatenation case).'
  },
  {
    id: 'lang_e5',
    topic: 'language',
    difficulty: 'Easy',
    question: 'The complement of a regular language L over Σ is:',
    options: ['Σ* \\ L (also regular)', 'L* (the Kleene star of L)', 'L ∪ L (not meaningful)', 'The reverse of L'],
    answer: 0,
    explanation: 'The complement of L is Σ* \\ L — all strings over Σ not in L. Since regular languages are closed under complement, Σ* \\ L is also regular.'
  },
  {
    id: 'lang_e6',
    topic: 'language',
    difficulty: 'Medium',
    question: 'The Pumping Lemma for regular languages states: for any regular language L, there exists p ≥ 1 such that for all w ∈ L with |w| ≥ p, w can be split into xyz where:',
    options: [
      '|xy| ≤ p, |y| ≥ 1, and xy^i z ∈ L for all i ≥ 0',
      '|xy| ≤ p, |y| ≥ 1, and xy^i z ∈ L for all i ≥ 1',
      '|xyz| ≤ p, |y| ≥ 0, and xy^i z ∈ L for all i ≥ 0',
      '|y| ≥ p, and xy^i z ∈ L for some i ≥ 0'
    ],
    answer: 0,
    explanation: 'The Pumping Lemma: ∃p≥1 such that every w ∈ L with |w|≥p has a split w=xyz where (1) |xy|≤p, (2) |y|≥1, and (3) ∀i≥0: xy^i z ∈ L. The "i≥0" (not i≥1) allows shrinking y to ε.'
  },
  {
    id: 'lang_e7',
    topic: 'language',
    difficulty: 'Medium',
    question: 'The concatenation of languages L₁ = {a, aa} and L₂ = {b, bb} is:',
    options: [
      '{ab, abb, aab, aabb}',
      '{a, aa, b, bb}',
      '{ab, aab}',
      '{a, b, aa, bb}'
    ],
    answer: 0,
    explanation: 'L₁ · L₂ = {xy | x ∈ L₁, y ∈ L₂} = {a·b, a·bb, aa·b, aa·bb} = {ab, abb, aab, aabb}.'
  },
  {
    id: 'lang_e8',
    topic: 'language',
    difficulty: 'Medium',
    question: 'Is the language {aⁿbⁿ | n ≥ 0} regular?',
    options: [
      'No; the Pumping Lemma proves it is not regular',
      'Yes; it can be recognized by a DFA',
      'Yes; it is the concatenation of a* and b*',
      'Yes; it is a finite language'
    ],
    answer: 0,
    explanation: 'The Pumping Lemma proves {aⁿbⁿ} is not regular: choosing w = aᵖbᵖ forces the pumped part y within the first p a\'s, and pumping produces strings like aᵖ⁺ᵏbᵖ ∉ {aⁿbⁿ}.'
  },
  {
    id: 'lang_e9',
    topic: 'language',
    difficulty: 'Medium',
    question: 'Which of the following operations does NOT preserve regularity?',
    options: [
      'None of the below — all standard operations preserve regularity',
      'Union',
      'Intersection',
      'Complement'
    ],
    answer: 0,
    explanation: 'Regular languages are closed under union, intersection, complement, concatenation, and Kleene star. All standard operations preserve regularity. Answer: ALL of union, intersection, complement preserve it, so "none of the below" is correct.'
  },
  {
    id: 'lang_e10',
    topic: 'language',
    difficulty: 'Medium',
    question: 'The language {ε} (containing only the empty string) is:',
    options: ['Regular', 'Context-free but not regular', 'Not recognizable', 'The same as ∅'],
    answer: 0,
    explanation: '{ε} is regular: the DFA has start state q0 (accepting) with all transitions on alphabet symbols going to a dead state. It accepts only ε.'
  },
  {
    id: 'lang_e11',
    topic: 'language',
    difficulty: 'Hard',
    question: 'Using the Pumping Lemma, to prove L = {ww | w ∈ {a,b}*} is NOT regular, we choose s = ?',
    options: [
      's = aᵖbᵖaᵖbᵖ (which is in L since w = aᵖbᵖ)',
      's = aᵖbᵖ',
      's = (ab)ᵖ',
      's = aᵖ'
    ],
    answer: 0,
    explanation: 'Choose s = aᵖbᵖaᵖbᵖ ∈ L (taking w = aᵖbᵖ). The pumped string must have |s|≥p. After pumping the substring within the first p characters, the balance between the two halves is broken.'
  },
  {
    id: 'lang_e12',
    topic: 'language',
    difficulty: 'Hard',
    question: 'The class of regular languages is NOT closed under which operation?',
    options: [
      'Regular languages are closed under all of: union, intersection, complement, concatenation, star, reversal',
      'Complement',
      'Intersection',
      'Reversal'
    ],
    answer: 0,
    explanation: 'Regular languages are closed under ALL standard operations including union, intersection, complement, concatenation, Kleene star, and reversal. There is no standard operation from the list that breaks regularity.'
  },
  {
    id: 'lang_e13',
    topic: 'language',
    difficulty: 'Hard',
    question: 'If L is regular, is L^R (the reversal of L, containing all w^R for w ∈ L) regular?',
    options: ['Yes, L^R is always regular', 'No, L^R may not be regular', 'Only if L is finite', 'Only if L = L^R'],
    answer: 0,
    explanation: 'Regular languages are closed under reversal. Proof: given a DFA for L, reverse all transitions and swap start/accept states to get an NFA for L^R, then convert to DFA. So L^R is always regular.'
  },
  {
    id: 'lang_e14',
    topic: 'language',
    difficulty: 'Hard',
    question: 'The intersection L₁ ∩ L₂ of two regular languages is computed using:',
    options: [
      'The product construction DFA (accept only when BOTH component DFAs accept)',
      'The union NFA construction',
      'Kleene star applied to L₁ ∪ L₂',
      'Complement of (complement(L₁) ∪ complement(L₂))'
    ],
    answer: 0,
    explanation: 'Two equivalent methods: (1) direct product construction where accept states are pairs of accepting states, or (2) De Morgan: L₁ ∩ L₂ = complement(complement(L₁) ∪ complement(L₂)). Both give regular results.'
  },
  {
    id: 'lang_e15',
    topic: 'language',
    difficulty: 'Easy',
    question: 'The empty language ∅ is:',
    options: ['Regular (recognized by a DFA with no accepting states)', 'Not regular', 'The same as {ε}', 'Only recognized by a Turing machine'],
    answer: 0,
    explanation: '∅ is regular: a DFA with no accepting states recognizes it. No string is ever accepted. ∅ ≠ {ε} (which contains the empty string).'
  },
  {
    id: 'lang_e16',
    topic: 'language',
    difficulty: 'Medium',
    question: 'Which of the following is the correct description of L₁ · L₂ (language concatenation)?',
    options: [
      '{xy | x ∈ L₁ and y ∈ L₂}',
      '{x ∪ y | x ∈ L₁ and y ∈ L₂}',
      '{x ∩ y | x ∈ L₁ and y ∈ L₂}',
      '{x | x ∈ L₁ and x ∈ L₂}'
    ],
    answer: 0,
    explanation: 'Language concatenation L₁·L₂ = {xy | x ∈ L₁, y ∈ L₂}: form all strings by concatenating a string from L₁ with a string from L₂.'
  },
  {
    id: 'lang_e17',
    topic: 'language',
    difficulty: 'Hard',
    question: 'What does the Pumping Lemma tell us when a language L FAILS the pumping condition?',
    options: [
      'L is definitely not regular',
      'L is definitely regular',
      'L may or may not be regular',
      'L is context-free'
    ],
    answer: 0,
    explanation: 'The Pumping Lemma is a necessary condition for regularity. If L fails the pumping condition (we find a string that cannot be pumped to stay in L), L is definitely NOT regular.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 9: dfa_min – DFA Minimization
  // ─────────────────────────────────────────────
  {
    id: 'min_e1',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'The goal of DFA minimization is to find the DFA with:',
    options: [
      'The minimum number of states that recognizes the same language',
      'The minimum number of transitions',
      'The minimum alphabet size',
      'The smallest number of accepting states'
    ],
    answer: 0,
    explanation: 'DFA minimization produces the unique (up to isomorphism) DFA with the fewest states that accepts exactly the same language as the original DFA.'
  },
  {
    id: 'min_e2',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'Before applying the table-filling algorithm for DFA minimization, which states should be removed first?',
    options: ['Unreachable states', 'Accepting states', 'Dead states', 'States with self-loops'],
    answer: 0,
    explanation: 'Before minimization, remove all unreachable states (states not reachable from the start state by any input). These cannot affect the language and are discarded.'
  },
  {
    id: 'min_e3',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'In the table-filling algorithm, which pairs of states are initially marked as distinguishable?',
    options: [
      'Pairs (p, q) where exactly one of p, q is an accepting state',
      'Pairs (p, q) where both p and q are accepting states',
      'All pairs of states',
      'Pairs (p, q) where δ(p, a) = δ(q, a) for some a'
    ],
    answer: 0,
    explanation: 'Base case: a state in F and a state not in F are trivially distinguishable by the empty string ε. So all (p, q) pairs with exactly one accepting state are marked initially.'
  },
  {
    id: 'min_e4',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'In the table-filling (Myhill-Nerode) algorithm, states p and q are marked as distinguishable if:',
    options: [
      'For some symbol a, the pair (δ(p,a), δ(q,a)) is already marked as distinguishable',
      'p and q have different numbers of outgoing transitions',
      'p ∈ F and q ∈ F',
      'δ(p,a) = δ(q,a) for all symbols a'
    ],
    answer: 0,
    explanation: 'Inductive step: (p, q) is distinguishable if there exists a ∈ Σ such that (δ(p,a), δ(q,a)) is already marked distinguishable. This propagates distinguishability backwards.'
  },
  {
    id: 'min_e5',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'After applying the table-filling algorithm, states that remain UNMARKED (indistinguishable) should be:',
    options: [
      'Merged into a single state in the minimized DFA',
      'Removed from the DFA',
      'Made into additional accepting states',
      'Converted to dead states'
    ],
    answer: 0,
    explanation: 'If states p and q are indistinguishable (unmarked after the algorithm completes), they can be merged — they behave identically on all inputs and can be represented as one state.'
  },
  {
    id: 'min_e6',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'The minimized DFA is unique up to:',
    options: ['Isomorphism (renaming of states)', 'The choice of start state', 'The order of transitions', 'The labeling of accepting states'],
    answer: 0,
    explanation: 'The minimum DFA for a regular language is unique up to isomorphism — there is essentially one minimum DFA, but states can be named differently. This uniqueness follows from the Myhill-Nerode theorem.'
  },
  {
    id: 'min_e7',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'A DFA has 5 states; after removing 2 unreachable states and merging 1 pair of equivalent states, the minimized DFA has:',
    options: ['2 states', '3 states', '4 states', '5 states'],
    answer: 0,
    explanation: 'Start: 5 states. Remove 2 unreachable: 3 states left. Merge 1 pair: 3 - 1 = 2 states. The minimized DFA has 2 states.'
  },
  {
    id: 'min_e8',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'Which of the following DFAs is already minimal?',
    options: [
      'A DFA where all states are reachable and no two states are indistinguishable',
      'A DFA with a single state',
      'A DFA where all states are accepting',
      'A DFA with no dead states'
    ],
    answer: 0,
    explanation: 'A DFA is minimal if and only if: (1) all states are reachable from q0, and (2) no two distinct states are indistinguishable. If both conditions hold, no states can be removed or merged.'
  },
  {
    id: 'min_e9',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'The Myhill-Nerode theorem equates the minimum DFA state count with:',
    options: [
      'The number of equivalence classes of the right-congruence relation ≡_L',
      'The length of the longest string in L',
      'The number of accepting states',
      'The size of the alphabet Σ'
    ],
    answer: 0,
    explanation: 'The minimum DFA for L has exactly as many states as the number of equivalence classes of x ≡_L y (∀z: xz∈L ↔ yz∈L). This is the core statement of the Myhill-Nerode theorem.'
  },
  {
    id: 'min_e10',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'DFA minimization using the table-filling algorithm has time complexity:',
    options: ['O(n² × |Σ|)', 'O(n log n)', 'O(n)', 'O(2^n)'],
    answer: 0,
    explanation: 'The basic table-filling algorithm checks O(n²) pairs and for each pair may check |Σ| transitions. Total: O(n² × |Σ|). More efficient versions using worklists achieve O(n log n).'
  },
  {
    id: 'min_e11',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'If two DFAs M₁ and M₂ have the same minimized DFA, then:',
    options: ['L(M₁) = L(M₂)', 'M₁ and M₂ have the same number of states', 'M₁ and M₂ are identical', 'M₁ is a subset of M₂'],
    answer: 0,
    explanation: 'If M₁ and M₂ minimize to the same DFA (up to isomorphism), they accept the same language L(M₁) = L(M₂). This provides a decision procedure for DFA equivalence.'
  },
  {
    id: 'min_e12',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'In DFA minimization, two accepting states p and q are distinguishable if:',
    options: [
      'There exists a string w such that δ*(p,w) ∈ F and δ*(q,w) ∉ F, or vice versa',
      'They are both accepting states, so they are always distinguishable',
      'They are both accepting states, so they are always indistinguishable',
      'δ(p,a) ≠ δ(q,a) for some a'
    ],
    answer: 0,
    explanation: 'Two accepting states can still be distinguishable! They are distinguishable if there exists a future input w that separates them (one goes to accepting, the other does not). Two accepting states with identical future behavior are indistinguishable.'
  },
  {
    id: 'min_e13',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'DFA minimization is applicable to:',
    options: ['Complete DFAs (with a total transition function)', 'Only NFAs', 'Only ε-NFAs', 'All types of automata equally'],
    answer: 0,
    explanation: 'The standard minimization algorithms apply to complete DFAs (where every state has a transition on every alphabet symbol). Incomplete DFAs must first be completed (adding a dead state) before minimization.'
  },
  {
    id: 'min_e14',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'The minimum DFA for the language ∅ (empty language) has:',
    options: ['1 state (non-accepting, with self-loops)', '0 states', '2 states', 'Infinitely many states'],
    answer: 0,
    explanation: 'The minimum DFA for ∅ has one state q0 (the start state) which is non-accepting, with all transitions looping back to q0. No string is ever accepted.'
  },
  {
    id: 'min_e15',
    topic: 'dfa_min',
    difficulty: 'Easy',
    question: 'The minimum DFA for the language Σ* (all strings) has:',
    options: ['1 state (accepting, with self-loops)', '2 states', '0 states', '|Σ| states'],
    answer: 0,
    explanation: 'The minimum DFA for Σ* has one accepting state q0 (the start state), with all input transitions looping back to q0. Every string is accepted.'
  },
  {
    id: 'min_e16',
    topic: 'dfa_min',
    difficulty: 'Hard',
    question: 'If the table-filling algorithm terminates with NO pairs marked, what does this imply?',
    options: [
      'All states are indistinguishable, so the DFA can be collapsed to 1 state',
      'The DFA is already minimal',
      'All states are distinguishable',
      'The DFA recognizes Σ*'
    ],
    answer: 0,
    explanation: 'If no pair is ever marked, every state is indistinguishable from every other. All states can be merged into a single state. This means either all are accepting (language = Σ*) or none are (language = ∅).'
  },
  {
    id: 'min_e17',
    topic: 'dfa_min',
    difficulty: 'Medium',
    question: 'Which algorithm is commonly used for DFA minimization?',
    options: [
      'Table-filling algorithm (also called the Myhill-Nerode algorithm or marking algorithm)',
      'Dijkstra\'s shortest path algorithm',
      'Floyd-Warshall algorithm',
      'Rabin-Scott subset construction'
    ],
    answer: 0,
    explanation: 'The standard DFA minimization algorithms include the table-filling (marking) algorithm, which systematically marks distinguishable state pairs, and Hopcroft\'s algorithm (O(n log n) variant).'
  },

  // ─────────────────────────────────────────────
  // TOPIC 10: dfa_to_nfa – DFA to NFA Conversion
  // ─────────────────────────────────────────────
  {
    id: 'd2n_e1',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'Converting a DFA to an NFA is:',
    options: [
      'Trivial — every DFA is already a special case of an NFA',
      'Requires the subset construction',
      'Requires exponential blowup in state count',
      'Not always possible'
    ],
    answer: 0,
    explanation: 'Every DFA is a special case of an NFA where δ(q, a) is a singleton set {p} for every (q, a). The DFA can be directly interpreted as an NFA without any modification.'
  },
  {
    id: 'd2n_e2',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'If a DFA has n states, the equivalent NFA produced by direct conversion has:',
    options: ['n states', '2^n states', 'n+1 states', 'n² states'],
    answer: 0,
    explanation: 'The direct DFA-to-NFA conversion preserves all states exactly. The NFA has the same n states, the same transitions (now viewed as singleton sets), and the same accepting states.'
  },
  {
    id: 'd2n_e3',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'In the DFA-to-NFA conversion, each DFA transition δ(q, a) = p becomes the NFA transition:',
    options: ['δ_NFA(q, a) = {p}', 'δ_NFA(q, a) = ∅', 'δ_NFA(q, a) = p (unchanged)', 'δ_NFA(q, a) = {p, q}'],
    answer: 0,
    explanation: 'DFA transition δ(q,a) = p becomes NFA transition δ_NFA(q,a) = {p} — a singleton set. The transition structure is identical; we just change the codomain from Q to 2^Q.'
  },
  {
    id: 'd2n_e4',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'Does the language accepted by a DFA change when it is directly converted to an NFA?',
    options: ['No, the language remains identical', 'Yes, the NFA may accept more strings', 'Yes, the NFA may reject some strings the DFA accepted', 'It depends on the DFA'],
    answer: 0,
    explanation: 'The direct DFA-to-NFA conversion produces an NFA that accepts exactly the same language. No strings are added or removed; the conversion is lossless.'
  },
  {
    id: 'd2n_e5',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'Which component of the DFA 5-tuple changes (conceptually) when converting to an NFA?',
    options: [
      'The transition function codomain changes from Q to 2^Q',
      'The alphabet Σ changes',
      'The set of accepting states F changes',
      'The start state q0 changes'
    ],
    answer: 0,
    explanation: 'When viewing a DFA as an NFA, only the type of the transition function changes: from δ: Q×Σ→Q (DFA) to δ: Q×Σ→2^Q (NFA), with each DFA transition p becoming the singleton {p}.'
  },
  {
    id: 'd2n_e6',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'Why is DFA-to-NFA conversion considered "trivial" in automata theory?',
    options: [
      'Because every DFA is a restricted NFA where all transition sets are singletons — no structural change is needed',
      'Because NFAs are simpler than DFAs',
      'Because the conversion algorithm runs in O(1) time',
      'Because DFAs and NFAs are defined identically'
    ],
    answer: 0,
    explanation: 'The conversion is trivial because the DFA structure directly satisfies the NFA definition — singletons {p} are valid sets. No new states, transitions, or states need to be added.'
  },
  {
    id: 'd2n_e7',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'A DFA with n states and |Σ| symbols has n×|Σ| transitions. After converting to an NFA, the number of transitions is:',
    options: ['n×|Σ| (unchanged)', '2^n × |Σ|', 'n (one per state)', 'n² × |Σ|'],
    answer: 0,
    explanation: 'DFA-to-NFA conversion doesn\'t add or remove transitions. The n×|Σ| DFA transitions become n×|Σ| NFA transitions (each now mapping to a singleton set).'
  },
  {
    id: 'd2n_e8',
    topic: 'dfa_to_nfa',
    difficulty: 'Hard',
    question: 'After converting a DFA to an NFA, if we then apply the subset construction to convert the NFA back to a DFA, the result:',
    options: [
      'Is equivalent to (and may be isomorphic to) the original DFA after minimization',
      'Always produces a DFA with more states than the original',
      'Produces a DFA recognizing a different language',
      'Is always identical to the original DFA without minimization'
    ],
    answer: 0,
    explanation: 'DFA → NFA → DFA (via subset construction) may not give the original DFA exactly, but after minimization, it yields the unique minimal DFA for the same language, which is equivalent to the original.'
  },
  {
    id: 'd2n_e9',
    topic: 'dfa_to_nfa',
    difficulty: 'Hard',
    question: 'The DFA-to-NFA conversion proves:',
    options: [
      'Every DFA-recognizable language is also NFA-recognizable (DFA ⊆ NFA in expressive power)',
      'Every NFA-recognizable language is DFA-recognizable',
      'DFAs are strictly less powerful than NFAs',
      'NFAs are strictly more powerful than DFAs'
    ],
    answer: 0,
    explanation: 'The trivial DFA→NFA conversion shows DFA languages ⊆ NFA languages. The subset construction NFA→DFA shows NFA languages ⊆ DFA languages. Together: DFA = NFA in expressive power.'
  },
  {
    id: 'd2n_e10',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'In converting a DFA to an NFA, the accepting states of the resulting NFA are:',
    options: ['The same accepting states as the DFA', 'All states', 'No states', 'Only the start state if it was accepting'],
    answer: 0,
    explanation: 'The accepting states of the NFA are identical to those of the DFA. The conversion changes only the type of the transition function, not which states are accepting.'
  },
  {
    id: 'd2n_e11',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'A DFA-converted-to-NFA has ε-transitions?',
    options: [
      'No; the direct conversion adds no ε-transitions',
      'Yes; each state gets an ε self-loop',
      'Yes; ε-transitions replace all original transitions',
      'Only if the original DFA had a dead state'
    ],
    answer: 0,
    explanation: 'Direct DFA-to-NFA conversion adds no ε-transitions. The result is a plain NFA (not an ε-NFA). ε-transitions would need to be explicitly added for a different purpose.'
  },
  {
    id: 'd2n_e12',
    topic: 'dfa_to_nfa',
    difficulty: 'Hard',
    question: 'From a formal perspective, a DFA M = (Q, Σ, δ, q0, F) is converted to NFA M\' = (Q, Σ, δ\', q0, F) where δ\'(q,a) = ?',
    options: ['{δ(q,a)}', 'δ(q,a)', '∅', 'Q'],
    answer: 0,
    explanation: 'The only change is δ\'(q,a) = {δ(q,a)} — the single next state becomes a singleton set. All other components (Q, Σ, q0, F) remain exactly the same.'
  },
  {
    id: 'd2n_e13',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'A student claims: "Converting a DFA to an NFA increases the number of states." This claim is:',
    options: ['False; the number of states stays the same', 'True; the NFA always has more states', 'True; exponential blowup occurs', 'True; one extra start state is added'],
    answer: 0,
    explanation: 'The claim is FALSE. DFA→NFA conversion is trivial and preserves the exact number of states. It is the REVERSE direction (NFA→DFA) that can cause exponential blowup.'
  },
  {
    id: 'd2n_e14',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'Which direction of conversion can cause an exponential increase in states?',
    options: ['NFA to DFA (via subset construction)', 'DFA to NFA', 'DFA to ε-NFA', 'NFA to ε-NFA'],
    answer: 0,
    explanation: 'The NFA→DFA subset construction can produce up to 2^n DFA states from an n-state NFA. DFA→NFA conversion is linear (preserves state count).'
  },
  {
    id: 'd2n_e15',
    topic: 'dfa_to_nfa',
    difficulty: 'Easy',
    question: 'The start state of the NFA produced from a DFA by direct conversion is:',
    options: ['The same start state as the DFA', 'A new state added during conversion', 'The first accepting state', 'The dead state'],
    answer: 0,
    explanation: 'DFA→NFA conversion preserves the start state. q0 of the NFA is the same as q0 of the DFA.'
  },
  {
    id: 'd2n_e16',
    topic: 'dfa_to_nfa',
    difficulty: 'Hard',
    question: 'If we convert a minimal DFA M (n states) to NFA M\', and then convert M\' back to DFA using subset construction (without minimization), how many states might the resulting DFA have?',
    options: [
      'Up to 2^n, but only n reachable states (the same n states of the original DFA)',
      'Exactly n states always',
      'Always 2^n states',
      'At most n+1 states'
    ],
    answer: 0,
    explanation: 'When converting a DFA to NFA then back via subset construction, all singleton subsets {q} for each DFA state q are reachable. The result has exactly n states (the singletons), isomorphic to the original DFA.'
  },
  {
    id: 'd2n_e17',
    topic: 'dfa_to_nfa',
    difficulty: 'Medium',
    question: 'Which of the following properties is preserved in DFA-to-NFA conversion?',
    options: [
      'All of: state count, language recognized, alphabet, accepting states, start state',
      'Only the language recognized',
      'Only the state count and language',
      'Only the transition structure'
    ],
    answer: 0,
    explanation: 'The direct DFA→NFA conversion preserves everything: the exact states Q, alphabet Σ, start state q0, accepting states F, and all transitions (now as singleton sets). The language L(M) = L(M\').'
  },

  // ─────────────────────────────────────────────
  // TOPIC 11: nfa_to_dfa – NFA to DFA (Subset Construction)
  // ─────────────────────────────────────────────
  {
    id: 'n2d_e1',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'The algorithm used to convert an NFA to a DFA is called:',
    options: ['Subset construction (Rabin-Scott construction)', 'Table-filling algorithm', 'Thompson\'s construction', 'Myhill-Nerode algorithm'],
    answer: 0,
    explanation: 'The subset construction (also called the Rabin-Scott powerset construction) converts an NFA to an equivalent DFA by making each DFA state correspond to a set of NFA states.'
  },
  {
    id: 'n2d_e2',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'In the subset construction, the start state of the resulting DFA is:',
    options: ['{q0} (the singleton set containing the NFA\'s start state)', 'q0 (same as NFA)', 'The set of all NFA accepting states', '∅'],
    answer: 0,
    explanation: 'The DFA\'s start state is {q0}, the singleton set containing the NFA\'s start state q0. This is because we begin in exactly that one NFA state before reading any input.'
  },
  {
    id: 'n2d_e3',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'In the subset construction DFA, a state S (a subset of NFA states) is an accepting state if:',
    options: [
      'S ∩ F ≠ ∅ (S contains at least one NFA accepting state)',
      'S = F (S equals the set of all NFA accepting states)',
      'S ⊇ F (S contains all NFA accepting states)',
      'S is a singleton set containing an accepting state'
    ],
    answer: 0,
    explanation: 'DFA state S is accepting if it contains ANY NFA accepting state: S ∩ F ≠ ∅. This reflects the NFA acceptance condition (at least one computation path accepts).'
  },
  {
    id: 'n2d_e4',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'In the subset construction, the transition from DFA state S on symbol a is:',
    options: [
      '⋃_{q∈S} δ_NFA(q, a)',
      '⋂_{q∈S} δ_NFA(q, a)',
      'δ_NFA(S, a) for some chosen q ∈ S',
      'δ_NFA(q0, a) regardless of S'
    ],
    answer: 0,
    explanation: 'From DFA state S on input a: apply the NFA transition to each state in S and union the results: δ_DFA(S, a) = ⋃_{q∈S} δ_NFA(q, a).'
  },
  {
    id: 'n2d_e5',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'An NFA has 3 states. The resulting DFA from subset construction has at most how many states?',
    options: ['8', '6', '9', '3'],
    answer: 0,
    explanation: '2^3 = 8 possible subsets of a 3-state NFA. The DFA from subset construction has at most 2^n = 8 states.'
  },
  {
    id: 'n2d_e6',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'The DFA state ∅ (empty set) in the subset construction represents:',
    options: [
      'The dead state — no NFA states are active, so the string is rejected',
      'The start state of the DFA',
      'An accepting state if the NFA has no accepting states',
      'All NFA states simultaneously active'
    ],
    answer: 0,
    explanation: 'The ∅ DFA state means no NFA states are currently active — no computation path survived. It is non-accepting, and all transitions from ∅ lead back to ∅. It is the DFA\'s dead state.'
  },
  {
    id: 'n2d_e7',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'In the subset construction, only REACHABLE subsets need to be computed. This means:',
    options: [
      'The DFA may have fewer than 2^n states in practice',
      'The DFA always has exactly 2^n states',
      'The DFA has fewer states than the NFA',
      'No DFA states are computed at all'
    ],
    answer: 0,
    explanation: 'Only subsets reachable from the start state {q0} matter. In practice, many of the 2^n subsets may be unreachable, resulting in a DFA with potentially far fewer than 2^n states.'
  },
  {
    id: 'n2d_e8',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'An NFA for the language {w ∈ {0,1}* | w ends in "1"} has 2 states. The subset construction DFA has:',
    options: [
      '3 states: {q0}, {q0,q1}, ∅ (but ∅ may be omitted if unreachable or treated as dead)',
      '4 states',
      '2 states',
      '2^2 = 4 states always'
    ],
    answer: 0,
    explanation: 'NFA: q0 (start, loop on 0,1 from q0; on 1 also go to q1), q1 (accept). Subset construction: start {q0}; on 0: {q0}; on 1: {q0,q1} (accept). From {q0,q1}: on 0: {q0}; on 1: {q0,q1}. Only 2 reachable DFA states: {q0} and {q0,q1}.'
  },
  {
    id: 'n2d_e9',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'Which NFA property leads to exponential blowup in the subset construction?',
    options: [
      'Many nondeterministic choices creating exponentially many distinct reachable subsets',
      'Having too many accepting states',
      'Having a large alphabet',
      'Having ε-transitions'
    ],
    answer: 0,
    explanation: 'Exponential blowup occurs when the NFA has many states that can be reached in exponentially many distinct combinations, requiring all 2^n subsets. This happens for specific NFA families designed to cause worst-case blowup.'
  },
  {
    id: 'n2d_e10',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'The subset construction produces a DFA where the number of states is at most 2^n. This bound is:',
    options: ['Tight — there exist NFA families achieving exactly 2^n reachable subsets', 'Never achieved in practice', 'Only achieved for unary alphabets', 'Achievable only for NFAs with no accepting states'],
    answer: 0,
    explanation: 'The 2^n bound is tight. Classic example: NFA for {w ∈ {0,1}* | the nth symbol from the end is 1} has n+1 states but the minimal DFA needs exactly 2^n states.'
  },
  {
    id: 'n2d_e11',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'The subset construction is also known as the:',
    options: ['Powerset construction', 'Thompson construction', 'Kleene construction', 'Turing construction'],
    answer: 0,
    explanation: 'The subset construction is also called the powerset construction because DFA states are elements of the powerset (set of all subsets) of the NFA\'s state set.'
  },
  {
    id: 'n2d_e12',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'During subset construction, when is a new DFA state added to the worklist?',
    options: [
      'When a transition leads to a subset not yet seen',
      'When an accepting NFA state is encountered',
      'After processing every input symbol',
      'Only at the beginning (start state only)'
    ],
    answer: 0,
    explanation: 'A new DFA state (subset) is added to the worklist whenever we compute a transition to a subset that hasn\'t been created as a DFA state yet. This ensures all reachable subsets are explored.'
  },
  {
    id: 'n2d_e13',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'If NFA N has n states and the resulting DFA D has 2^n states, what can be said about the minimum DFA for L(N)?',
    options: [
      'The minimum DFA may have fewer than 2^n states if some DFA states are equivalent',
      'The minimum DFA always has exactly 2^n states',
      'The minimum DFA has n states',
      'The minimum DFA has at least 2^n states'
    ],
    answer: 0,
    explanation: 'The subset construction DFA may not be minimal. After minimization, some equivalent states can be merged, potentially reducing the count below 2^n.'
  },
  {
    id: 'n2d_e14',
    topic: 'nfa_to_dfa',
    difficulty: 'Easy',
    question: 'In the subset construction, what is the DFA\'s alphabet?',
    options: ['The same alphabet Σ as the NFA', 'The power set of Σ', 'The set of all subsets of Q', 'Σ ∪ {ε}'],
    answer: 0,
    explanation: 'The DFA from subset construction uses the same alphabet Σ as the original NFA. Only the states change (from individual states to subsets of states).'
  },
  {
    id: 'n2d_e15',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'An NFA has states {q0, q1, q2} with δ(q0,a)={q0,q1}, δ(q0,b)={q0}, δ(q1,b)={q2}, F={q2}. The DFA start state is:',
    options: ['{q0}', '{q0, q1, q2}', '{q2}', 'q0'],
    answer: 0,
    explanation: 'The DFA start state in the subset construction is always the singleton {q0} — the set containing only the NFA\'s start state.'
  },
  {
    id: 'n2d_e16',
    topic: 'nfa_to_dfa',
    difficulty: 'Hard',
    question: 'From the NFA in the previous question (δ(q0,a)={q0,q1}, δ(q0,b)={q0}, δ(q1,b)={q2}, F={q2}), what is the DFA transition δ_DFA({q0,q1}, b)?',
    options: ['{q0, q2}', '{q0}', '{q2}', '{q0, q1}'],
    answer: 0,
    explanation: 'δ_DFA({q0,q1}, b) = δ_NFA(q0,b) ∪ δ_NFA(q1,b) = {q0} ∪ {q2} = {q0, q2}. Since q2 ∈ F, the DFA state {q0,q2} is accepting.'
  },
  {
    id: 'n2d_e17',
    topic: 'nfa_to_dfa',
    difficulty: 'Medium',
    question: 'The subset construction DFA transition function δ_DFA has domain and codomain:',
    options: ['2^Q × Σ → 2^Q', 'Q × Σ → Q', 'Q × 2^Σ → 2^Q', '2^Q × 2^Σ → 2^Q'],
    answer: 0,
    explanation: 'DFA states are subsets of Q (elements of 2^Q). Input symbols are still from Σ. Next states are also subsets of Q. So δ_DFA: 2^Q × Σ → 2^Q.'
  },

  // ─────────────────────────────────────────────
  // TOPIC 12: enfa_to_dfa – ε-NFA to DFA
  // ─────────────────────────────────────────────
  {
    id: 'e2d_e1',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'In the ε-NFA to DFA conversion, the DFA\'s start state is:',
    options: [
      'ε-closure(q0)',
      '{q0}',
      'q0 itself',
      'The union of all ε-closures'
    ],
    answer: 0,
    explanation: 'The DFA\'s start state is ε-closure(q0) — all states reachable from the start state q0 by zero or more ε-transitions.'
  },
  {
    id: 'e2d_e2',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'The DFA transition from state S on symbol a (in ε-NFA to DFA conversion) is computed as:',
    options: [
      'ε-closure(⋃_{q∈S} δ(q, a))',
      '⋃_{q∈S} δ(q, a) (without ε-closure)',
      'ε-closure(S)',
      'δ(q0, a) for start state q0'
    ],
    answer: 0,
    explanation: 'From DFA state S on input a: apply δ(q,a) to each q ∈ S, union the results, then take the ε-closure. Formula: δ_DFA(S, a) = ε-closure(⋃_{q∈S} δ(q, a)).'
  },
  {
    id: 'e2d_e3',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'A DFA state S (from ε-NFA conversion) is accepting if:',
    options: [
      'S contains at least one ε-NFA accepting state',
      'All states in S are accepting',
      'S = F (the ε-NFA accepting set)',
      'ε-closure(S) contains the ε-NFA start state'
    ],
    answer: 0,
    explanation: 'A DFA state S is accepting if S ∩ F ≠ ∅ — if it contains at least one ε-NFA accepting state. This matches the existential acceptance semantics.'
  },
  {
    id: 'e2d_e4',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'An ε-NFA has states {q0, q1, q2}. ε-closure(q0) = {q0, q1}. What is the DFA start state?',
    options: ['{q0, q1}', '{q0}', '{q1}', '{q0, q1, q2}'],
    answer: 0,
    explanation: 'DFA start state = ε-closure(q0) = {q0, q1}. All states reachable from q0 by ε-transitions are included in the initial DFA state.'
  },
  {
    id: 'e2d_e5',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'If ε-closure(q0) = {q0, q2} and q2 is an accepting state, then the DFA\'s start state is:',
    options: ['Accepting (since it contains q2)', 'Non-accepting', 'The same as the original start state q0', 'Undefined'],
    answer: 0,
    explanation: 'DFA start state = {q0, q2}. Since q2 ∈ F, the set {q0, q2} contains an accepting state, making the DFA start state accepting. This means the DFA accepts ε.'
  },
  {
    id: 'e2d_e6',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'The key difference between ε-NFA-to-DFA and NFA-to-DFA conversions is:',
    options: [
      'ε-closure steps are added before reading input (start state) and after each transition',
      'ε-NFA-to-DFA produces fewer states',
      'ε-NFA-to-DFA uses a different alphabet',
      'ε-NFA-to-DFA doesn\'t use the subset construction'
    ],
    answer: 0,
    explanation: 'The ε-NFA-to-DFA conversion is a subset construction with ε-closure added: the initial state is ε-closure(q0), and each transition result has ε-closure applied. NFA-to-DFA has no ε-closure step.'
  },
  {
    id: 'e2d_e7',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'ε-NFA has transitions: ε-closure(q0)={q0,q1}, δ(q0,a)={q2}, δ(q1,a)=∅, ε-closure(q2)={q2}. The DFA transition from {q0,q1} on "a" is:',
    options: ['{q2}', '{q0, q2}', '∅', '{q0, q1, q2}'],
    answer: 0,
    explanation: 'δ_DFA({q0,q1}, a) = ε-closure(δ(q0,a) ∪ δ(q1,a)) = ε-closure({q2} ∪ ∅) = ε-closure({q2}) = {q2}.'
  },
  {
    id: 'e2d_e8',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'In ε-NFA-to-DFA conversion, ε-transitions in the ε-NFA appear in the DFA as:',
    options: [
      'They are absorbed into the DFA transitions (implicit in ε-closure computations)',
      'Explicit ε-transitions in the DFA',
      'Self-loops on each DFA state',
      'Additional alphabet symbols'
    ],
    answer: 0,
    explanation: 'ε-transitions are eliminated in the DFA. They are "absorbed" through the ε-closure computation: transitions in the DFA already account for all reachable ε-paths.'
  },
  {
    id: 'e2d_e9',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'The ε-NFA-to-DFA conversion algorithm\'s time complexity (for n states, |Σ| symbols) is:',
    options: ['O(2^n × n × |Σ|)', 'O(n × |Σ|)', 'O(n² × |Σ|)', 'O(n!)'],
    answer: 0,
    explanation: 'In the worst case, 2^n DFA states are created. For each state (a subset of size up to n) and each symbol, we compute the ε-closure of the union of sets (O(n) each). Total: O(2^n × n × |Σ|).'
  },
  {
    id: 'e2d_e10',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'The language recognized by the DFA produced from an ε-NFA via ε-closure-based subset construction is:',
    options: [
      'Exactly the same language as the ε-NFA',
      'A superset of the ε-NFA language',
      'A subset of the ε-NFA language',
      'Depends on the ε-closure computation order'
    ],
    answer: 0,
    explanation: 'The ε-NFA-to-DFA conversion is proven to preserve the language exactly. L(DFA) = L(ε-NFA). The ε-closure-based subset construction is equivalent.'
  },
  {
    id: 'e2d_e11',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'In ε-NFA to DFA conversion, which step is performed FIRST when computing δ_DFA(S, a)?',
    options: [
      'Apply δ(q, a) for each q ∈ S and union the results (then take ε-closure)',
      'Take ε-closure(S) first',
      'Apply ε-closure to S before reading symbol a',
      'Find all q ∈ S that are accepting'
    ],
    answer: 0,
    explanation: 'Formula: δ_DFA(S, a) = ε-closure(⋃_{q∈S} δ(q, a)). First apply non-ε transitions on a from each q ∈ S, union the results, THEN apply ε-closure. (Note: S itself already incorporates ε-closure since it was computed that way.)'
  },
  {
    id: 'e2d_e12',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'If the ε-NFA has no ε-transitions at all, the ε-NFA-to-DFA conversion reduces to:',
    options: [
      'The standard NFA-to-DFA subset construction',
      'Direct DFA-to-NFA conversion',
      'Myhill-Nerode minimization',
      'Thompson\'s construction'
    ],
    answer: 0,
    explanation: 'Without ε-transitions, ε-closure(q) = {q} for all q. The ε-NFA is just a plain NFA, and the ε-closure-based subset construction reduces to the standard NFA-to-DFA subset construction.'
  },
  {
    id: 'e2d_e13',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'ε-NFA has 4 states. What is the MAXIMUM number of states the equivalent DFA can have?',
    options: ['16', '8', '4', '5'],
    answer: 0,
    explanation: '2^4 = 16 possible subsets of 4 states. In the worst case, all 16 subsets are reachable in the DFA from the ε-NFA conversion.'
  },
  {
    id: 'e2d_e14',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'During ε-NFA-to-DFA conversion, we process each newly discovered DFA state by computing transitions on:',
    options: [
      'Each symbol a ∈ Σ (not ε — ε-transitions are handled via ε-closure)',
      'Each symbol a ∈ Σ ∪ {ε}',
      'Only the symbols that caused the DFA state to be discovered',
      'All subsets of Σ'
    ],
    answer: 0,
    explanation: 'For each newly discovered DFA state S, we compute δ_DFA(S, a) for each a ∈ Σ only. ε-transitions are incorporated automatically through the ε-closure operation and do not appear as explicit DFA transitions.'
  },
  {
    id: 'e2d_e15',
    topic: 'enfa_to_dfa',
    difficulty: 'Easy',
    question: 'The ε-NFA has start state q0 with ε-closure(q0) = {q0}. This means:',
    options: [
      'q0 has no outgoing ε-transitions',
      'q0 is an accepting state',
      'q0 is unreachable',
      'All states are reachable from q0 by ε'
    ],
    answer: 0,
    explanation: 'If ε-closure(q0) = {q0}, then q0 can only reach itself via ε-transitions (zero ε-transitions). q0 has no outgoing ε-transitions to other states.'
  },
  {
    id: 'e2d_e16',
    topic: 'enfa_to_dfa',
    difficulty: 'Hard',
    question: 'An ε-NFA has states {q0,q1,q2,q3}, ε-closure(q0)={q0,q1,q2}, F={q3}. The DFA start state is accepting if:',
    options: [
      'q3 ∈ {q0,q1,q2}, which it is not — so the start state is non-accepting',
      'The start state is always accepting',
      'q0 ∈ F',
      'q1 or q2 ∈ F'
    ],
    answer: 0,
    explanation: 'DFA start = {q0,q1,q2}. This is accepting iff it contains some f ∈ F = {q3}. Since q3 ∉ {q0,q1,q2}, the start state is non-accepting, meaning the ε-NFA does not accept ε.'
  },
  {
    id: 'e2d_e17',
    topic: 'enfa_to_dfa',
    difficulty: 'Medium',
    question: 'ε-closure is computed using which graph algorithm?',
    options: [
      'Depth-first search (DFS) or breadth-first search (BFS) on the ε-transition graph',
      'Dijkstra\'s algorithm',
      'Bellman-Ford algorithm',
      'Floyd-Warshall algorithm'
    ],
    answer: 0,
    explanation: 'ε-closure(q) is computed by graph reachability: perform DFS or BFS starting from q, following only ε-labeled edges. All visited states form ε-closure(q).'
  },

  // ─────────────────────────────────────────────
  // TOPIC 13: regex – Regular Expression
  // ─────────────────────────────────────────────
  {
    id: 're_e1',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The regular expression (a|b)* denotes:',
    options: [
      'All strings over {a, b} including ε',
      'All strings over {a, b} with at least one character',
      'Only the string "ab"',
      'Strings that alternate between a and b'
    ],
    answer: 0,
    explanation: '(a|b)* = Kleene star of (a union b) = all strings over {a,b}, including ε. This is the universal language over {a,b}.'
  },
  {
    id: 're_e2',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The regular expression a* matches:',
    options: ['ε, a, aa, aaa, … (zero or more a\'s)', 'a, aa, aaa, … (one or more a\'s)', 'Only "a"', 'Any string over {a,b}'],
    answer: 0,
    explanation: 'a* is the Kleene star of a: it matches the empty string and any number of a\'s concatenated: {ε, a, aa, aaa, …}.'
  },
  {
    id: 're_e3',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The regular expression a+ is equivalent to:',
    options: ['aa*', 'a*', 'a?', 'a|ε'],
    answer: 0,
    explanation: 'a+ = one or more a\'s = a concatenated with a* = aa*. This is equivalent to a* but excludes ε.'
  },
  {
    id: 're_e4',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The operator precedence in regular expressions (highest to lowest) is:',
    options: [
      'Kleene star (*), then concatenation, then union (|)',
      'Union (|), then concatenation, then Kleene star (*)',
      'Concatenation, then Kleene star, then union',
      'All operators have equal precedence'
    ],
    answer: 0,
    explanation: 'Standard regular expression precedence: * (highest/tightest binding), then concatenation (juxtaposition), then | (union, lowest/loosest). So ab* means a(b*), not (ab)*.'
  },
  {
    id: 're_e5',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The regular expression ∅ (empty set) denotes:',
    options: ['The empty language (no strings)', 'The empty string ε', 'All strings', 'The alphabet Σ'],
    answer: 0,
    explanation: 'The regex ∅ denotes the empty language — it matches no strings at all. This is different from ε (the empty string).'
  },
  {
    id: 're_e6',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'The regular expression (0|1)*1(0|1)* describes:',
    options: [
      'All binary strings containing at least one 1',
      'All binary strings',
      'Binary strings ending in 1',
      'Binary strings starting with 1'
    ],
    answer: 0,
    explanation: '(0|1)* matches any binary prefix, then 1 requires at least one "1", then (0|1)* matches any suffix. Combined: all binary strings with at least one 1.'
  },
  {
    id: 're_e7',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'The regular expression (ab)* denotes:',
    options: [
      '{ε, ab, abab, ababab, …} — even-length strings where a and b alternate starting with a',
      '{a, b, ab, ba, aba, bab, …}',
      '{ε, a, b, ab, ba, aa, bb, …}',
      'Strings over {a,b} of even length'
    ],
    answer: 0,
    explanation: '(ab)* = zero or more repetitions of "ab": ε, ab, abab, ababab, … These are strings of the form (ab)^n for n ≥ 0.'
  },
  {
    id: 're_e8',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'Which regular expression describes binary strings that end in "00"?',
    options: ['(0|1)*00', '00(0|1)*', '(0|1)*00(0|1)*', '0*10*'],
    answer: 0,
    explanation: '(0|1)* matches any binary prefix (including ε), and "00" at the end enforces the suffix. So (0|1)*00 is correct.'
  },
  {
    id: 're_e9',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'The regular expression identity R* = (R*)* is:',
    options: ['True — Kleene star is idempotent', 'False — (R*)* has more strings', 'False — (R*)* has fewer strings', 'True only for finite R'],
    answer: 0,
    explanation: 'Kleene star is idempotent: (R*)* = R*. Taking the star of a star-closed language (which R* always is) gives the same language. This is a standard regex algebraic identity.'
  },
  {
    id: 're_e10',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'The regular expression R? is shorthand for:',
    options: ['R|ε (zero or one occurrence of R)', 'R* (zero or more)', 'R+ (one or more)', 'ε (the empty string)'],
    answer: 0,
    explanation: 'R? means "optional R" — zero or one occurrence. It is equivalent to R|ε (or ε|R). It matches either ε (R absent) or one copy of R.'
  },
  {
    id: 're_e11',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'Which regular expression describes strings over {a,b} with an even number of a\'s?',
    options: [
      'b*(ab*ab*)* — zero or more b\'s then pairs of (a then any b\'s a then any b\'s)',
      'a*b*a*',
      '(a|b)*aa(a|b)*',
      '(ba*b)*'
    ],
    answer: 0,
    explanation: 'b*(ab*ab*)* : start with any b\'s, then repeatedly add pairs of a\'s (each a surrounded by b\'s). This ensures the total count of a\'s is even (0, 2, 4, …).'
  },
  {
    id: 're_e12',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'The regular expression ∅* equals:',
    options: ['{ε}', '∅', 'Σ*', 'The empty set'],
    answer: 0,
    explanation: '∅* = Kleene star of the empty set = {ε}. Zero concatenations of strings from ∅ gives ε. Any positive number of concatenations from ∅ is impossible (∅^n = ∅ for n≥1). So ∅* = {ε}.'
  },
  {
    id: 're_e13',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'Which of the following regular expression identities is INCORRECT?',
    options: [
      'R · ∅ = R (concatenation with empty set)',
      'R | ∅ = R (union with empty language)',
      'R · ε = R (concatenation with empty string)',
      'ε* = ε (star of empty string)'
    ],
    answer: 0,
    explanation: 'R · ∅ = ∅ (not R). Concatenating any language with the empty language gives the empty language. The other three identities are correct: R|∅=R, R·ε=R, ε*=ε.'
  },
  {
    id: 're_e14',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'The language described by (a*b)* includes:',
    options: [
      'All strings over {a,b} that do not end in a (all strings ending in b, or ε)',
      'Only strings of the form a^n b for n ≥ 0',
      'All strings over {a,b}',
      'Only strings with equal numbers of a\'s and b\'s'
    ],
    answer: 0,
    explanation: '(a*b)* = zero or more repetitions of (any number of a\'s followed by b). This generates ε, b, ab, aab, bb, abb, bab, … — all strings that either are ε or end in b. (Strings ending in a cannot be generated.)'
  },
  {
    id: 're_e15',
    topic: 'regex',
    difficulty: 'Medium',
    question: 'The Kleene-theorem states that for every regular expression R, there exists:',
    options: [
      'An equivalent finite automaton (DFA or NFA) recognizing the same language',
      'A context-free grammar generating the same language',
      'A Turing machine recognizing the same language',
      'A regular grammar that is structurally identical to R'
    ],
    answer: 0,
    explanation: 'Kleene\'s theorem (or the equivalence of regular expressions and finite automata): every regular expression has an equivalent finite automaton, and vice versa. This is proven via Thompson\'s construction (regex→NFA) and state elimination (DFA→regex).'
  },
  {
    id: 're_e16',
    topic: 'regex',
    difficulty: 'Easy',
    question: 'The regular expression [0-9]+ matches:',
    options: [
      'One or more digit characters',
      'Exactly one digit',
      'Zero or more digit characters',
      'A range of digits from 0 to 9'
    ],
    answer: 0,
    explanation: '[0-9]+ in extended regex notation means one or more digits (0,1,…,9). The [0-9] character class is shorthand for (0|1|2|3|4|5|6|7|8|9), and + means one or more.'
  },
  {
    id: 're_e17',
    topic: 'regex',
    difficulty: 'Hard',
    question: 'The language L = {w ∈ {a,b}* | |w| is divisible by 3} can be described by which regular expression?',
    options: [
      '((a|b)(a|b)(a|b))*',
      '(a|b)*',
      '(a|b)³',
      '(a|b)(a|b)(a|b)+'
    ],
    answer: 0,
    explanation: '((a|b)(a|b)(a|b))* = Kleene star of blocks of exactly 3 characters. This generates ε, all 3-char strings, all 6-char strings, etc. — exactly the strings whose length is divisible by 3 (including 0).'
  },

  // ─────────────────────────────────────────────
  // TOPIC 14: enfa_to_nfa – ε-NFA to NFA
  // ─────────────────────────────────────────────
  {
    id: 'e2n_e1',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'The main goal of converting an ε-NFA to an NFA is to:',
    options: [
      'Eliminate all ε-transitions while preserving the accepted language',
      'Add more states to the automaton',
      'Convert the automaton to a DFA',
      'Reduce the alphabet size'
    ],
    answer: 0,
    explanation: 'Converting ε-NFA to NFA removes all ε-transitions by folding them into the regular transitions. The resulting NFA accepts the same language but has no ε-edges.'
  },
  {
    id: 'e2n_e2',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'In the ε-NFA to NFA conversion, the new transition δ\'(q, a) for a ∈ Σ is computed as:',
    options: [
      'ε-closure(⋃_{p ∈ ε-closure(q)} δ(p, a))',
      'δ(q, a) (unchanged)',
      'ε-closure(q)',
      '⋃_{p ∈ Q} δ(p, a)'
    ],
    answer: 0,
    explanation: 'The new NFA transition: from q, follow all ε-paths (ε-closure(q)), then read symbol a (applying δ), then follow ε-paths again (ε-closure). Result: δ\'(q,a) = ε-closure(⋃_{p ∈ ε-closure(q)} δ(p, a)).'
  },
  {
    id: 'e2n_e3',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'In ε-NFA to NFA conversion, state q in the resulting NFA becomes accepting if:',
    options: [
      'ε-closure(q) contains an ε-NFA accepting state',
      'q was already accepting in the ε-NFA',
      'q has an ε-transition to an accepting state directly (depth 1)',
      'q is the start state'
    ],
    answer: 0,
    explanation: 'q becomes accepting in the NFA if ε-closure(q) ∩ F ≠ ∅ — if any accepting state is reachable from q by ε-transitions. This may create new accepting states beyond the original set F.'
  },
  {
    id: 'e2n_e4',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'The number of states in the NFA after converting from an ε-NFA is:',
    options: [
      'The same as the ε-NFA (states are not added or removed)',
      'More, because new states are created for each ε-closure',
      'Fewer, because ε-transitions are removed',
      'At most 2^n where n is the ε-NFA state count'
    ],
    answer: 0,
    explanation: 'The ε-NFA-to-NFA conversion keeps exactly the same set of states. No states are added or removed. Only transitions are modified and some states may gain/lose accepting status.'
  },
  {
    id: 'e2n_e5',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'ε-NFA has ε-closure(q0) = {q0, q1}, δ(q1, a) = {q2}. The NFA transition δ\'(q0, a) is:',
    options: [
      'ε-closure({q2}) (which includes at least q2)',
      '{q2}',
      '{q1, q2}',
      '{q0, q1, q2}'
    ],
    answer: 0,
    explanation: 'δ\'(q0,a) = ε-closure(⋃_{p ∈ ε-closure(q0)} δ(p,a)) = ε-closure(δ(q0,a) ∪ δ(q1,a)) = ε-closure(∅ ∪ {q2}) = ε-closure({q2}). If q2 has no outgoing ε-transitions, ε-closure({q2}) = {q2}.'
  },
  {
    id: 'e2n_e6',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'If an ε-NFA\'s start state q0 is NOT originally accepting, but ε-closure(q0) contains an accepting state f, then in the resulting NFA:',
    options: [
      'q0 becomes accepting (and the NFA accepts ε)',
      'q0 remains non-accepting',
      'f is removed from the accepting set',
      'The start state is changed to f'
    ],
    answer: 0,
    explanation: 'Since ε-closure(q0) contains f ∈ F, q0 becomes accepting in the NFA. This means the NFA now accepts ε (the empty string).'
  },
  {
    id: 'e2n_e7',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'Which of the following is NOT preserved in ε-NFA to NFA conversion?',
    options: [
      'The set of transitions (ε-transitions are eliminated, so the transition relation changes)',
      'The set of states Q',
      'The alphabet Σ',
      'The language accepted'
    ],
    answer: 0,
    explanation: 'The transition function changes: ε-transitions are removed and regular transitions are updated to absorb them. States Q, alphabet Σ, and the accepted language are all preserved.'
  },
  {
    id: 'e2n_e8',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'ε-NFA has ε-closure(q) = {q, r} and r ∈ F. After conversion to NFA, state q is:',
    options: ['Accepting', 'Non-accepting', 'Removed', 'The start state'],
    answer: 0,
    explanation: 'q becomes accepting in the NFA because ε-closure(q) contains r which is in F. Any state that can "see" an accepting state via ε-paths becomes accepting.'
  },
  {
    id: 'e2n_e9',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'The ε-NFA to NFA conversion adds new transitions. Specifically, if ε-closure(q) contains state p and δ(p, a) = {r}, then in the resulting NFA:',
    options: [
      'q gains a transition to ε-closure({r}) on symbol a (unless it already had one)',
      'p gains a transition to q on symbol a',
      'r gains a transition to q on ε',
      'q loses its transition on a'
    ],
    answer: 0,
    explanation: 'The new transition for q on a includes states reachable via ε from q (which includes p), then reading a, then following ε again. So q gets transitions to states in ε-closure(δ(p, a)).'
  },
  {
    id: 'e2n_e10',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'The resulting NFA from ε-NFA to NFA conversion is a plain NFA with:',
    options: [
      'No ε-transitions, same state set, possibly more accepting states',
      'Fewer states and no ε-transitions',
      'More states and no ε-transitions',
      'Same transitions as the ε-NFA but with ε-edges removed'
    ],
    answer: 0,
    explanation: 'The resulting NFA has: (1) exactly the same states as the ε-NFA, (2) no ε-transitions, (3) updated regular transitions incorporating ε-closure, and (4) potentially additional accepting states (those whose ε-closure reached an original accepting state).'
  },
  {
    id: 'e2n_e11',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'If in the ε-NFA, δ(q, ε) = {r} (q has only an ε-transition to r), and δ(r, a) = {s}, then in the NFA after conversion, δ\'(q, a) includes:',
    options: [
      'ε-closure({s}) (since r ∈ ε-closure(q) and δ(r,a) = {s})',
      'Only ∅ (since q had no non-ε transition on a originally)',
      '{r}',
      '{q, r, s}'
    ],
    answer: 0,
    explanation: 'Since r ∈ ε-closure(q) and δ(r,a) = {s}, the NFA gets δ\'(q,a) ∋ ε-closure({s}). The ε-transition from q to r is absorbed into the new transition on a.'
  },
  {
    id: 'e2n_e12',
    topic: 'enfa_to_nfa',
    difficulty: 'Easy',
    question: 'Does converting an ε-NFA to an NFA change the language recognized?',
    options: ['No, the language remains the same', 'Yes, some strings may be dropped', 'Yes, some strings may be added', 'Only if ε-closures overlap'],
    answer: 0,
    explanation: 'ε-NFA to NFA conversion is language-preserving. The same strings are accepted and rejected. Only the transition structure changes (ε-edges are eliminated).'
  },
  {
    id: 'e2n_e13',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'In converting ε-NFA to NFA, the ε-transitions in the ε-NFA\'s transition table are:',
    options: [
      'Removed — the resulting NFA\'s transition table has no ε column',
      'Kept as is',
      'Converted to self-loops',
      'Converted to transitions on a new symbol λ'
    ],
    answer: 0,
    explanation: 'The resulting NFA has no ε-transitions. The ε-column in the transition table is eliminated. The effects of ε-transitions are absorbed into the updated regular transitions.'
  },
  {
    id: 'e2n_e14',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'In an ε-NFA with no ε-transitions at all, converting to NFA results in:',
    options: [
      'The same NFA unchanged (since ε-closures are singletons and no new transitions are added)',
      'An NFA with extra self-loops',
      'A DFA',
      'An NFA with no accepting states'
    ],
    answer: 0,
    explanation: 'If the ε-NFA has no ε-transitions, then ε-closure(q) = {q} for all q. The conversion formula gives δ\'(q,a) = ε-closure(δ(q,a)) = δ(q,a). No changes occur — the NFA is identical.'
  },
  {
    id: 'e2n_e15',
    topic: 'enfa_to_nfa',
    difficulty: 'Medium',
    question: 'ε-NFA has states {A, B, C}, ε-transitions: A→B, B→C, and F = {C}. After conversion to NFA, which states are accepting?',
    options: ['{A, B, C}', '{C}', '{B, C}', '{A}'],
    answer: 0,
    explanation: 'ε-closure(A) = {A,B,C} ∋ C ∈ F → A is accepting. ε-closure(B) = {B,C} ∋ C ∈ F → B is accepting. ε-closure(C) = {C} ∋ C ∈ F → C is accepting. All three states become accepting.'
  },
  {
    id: 'e2n_e16',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'In ε-NFA to NFA conversion, the start state of the resulting NFA is:',
    options: [
      'The same start state q0 (unchanged)',
      'ε-closure(q0)',
      'The first accepting state in ε-closure(q0)',
      'A new state representing ε-closure(q0)'
    ],
    answer: 0,
    explanation: 'Unlike ε-NFA to DFA conversion (where the DFA start state is ε-closure(q0) as a subset), the NFA start state remains q0 — the same individual state. The ε-closure is used to compute transitions, not to replace q0.'
  },
  {
    id: 'e2n_e17',
    topic: 'enfa_to_nfa',
    difficulty: 'Hard',
    question: 'An ε-NFA has ε-closure(q) = {q, p, r}, δ(p, b) = {s}, δ(r, b) = {t}, δ(q, b) = ∅. After conversion, δ\'(q, b) = ?',
    options: [
      'ε-closure({s, t})',
      '{s, t}',
      'ε-closure({s}) ∪ {t}',
      '∅'
    ],
    answer: 0,
    explanation: 'δ\'(q,b) = ε-closure(⋃_{x ∈ ε-closure(q)} δ(x,b)) = ε-closure(δ(q,b) ∪ δ(p,b) ∪ δ(r,b)) = ε-closure(∅ ∪ {s} ∪ {t}) = ε-closure({s,t}).'
  }

];
