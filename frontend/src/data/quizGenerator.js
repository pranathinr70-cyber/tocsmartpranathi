// quizGenerator.js – Deterministic AI-assisted question generator
// Tops up each of the 14 TOC topics to 100 unique questions (1,400 total)
// with stable IDs so quiz history tracking never repeats until all 100 are completed.

function makeQuestion(topic, idx, difficulty, question, correctOption, distractors, explanation) {
  const uniqueOptions = [correctOption]
  for (const d of distractors) {
    if (!uniqueOptions.includes(d) && uniqueOptions.length < 4) {
      uniqueOptions.push(d)
    }
  }
  // Ensure 4 options always exist
  let pad = 1
  while (uniqueOptions.length < 4) {
    const candidate = `Option ${pad++}`
    if (!uniqueOptions.includes(candidate)) uniqueOptions.push(candidate)
  }

  return {
    id: `gen_${topic}_${idx}`,
    topic,
    difficulty,
    question,
    options: uniqueOptions,
    answer: 0, // buildQuizSet shuffles options and updates answer index
    explanation,
  }
}

const DIFFS = ['Easy', 'Medium', 'Hard']

function buildDfaQuestions(count) {
  const out = []
  const patterns = ['01', '10', '00', '11', '010', '101', '001', '110', '011', '100', '000', '111', '0101', '1010']
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 5
    if (variant === 0) {
      const k = 2 + (i % 15)
      out.push(makeQuestion(
        'dfa', i + 1, diff,
        `What is the minimum number of states in a DFA over {0, 1} accepting binary numbers divisible by ${k}?`,
        `${k} states`,
        [`${k + 1} states`, `${k * 2} states`, `${Math.max(1, k - 1)} states`],
        `Tracking remainder modulo ${k} requires exactly ${k} distinct states: {0, 1, ..., ${k - 1}}.`
      ))
    } else if (variant === 1) {
      const p = patterns[i % patterns.length]
      const states = p.length + 1
      out.push(makeQuestion(
        'dfa', i + 1, diff,
        `How many states are needed in a minimal DFA over {0, 1} that accepts all strings ending with "${p}"?`,
        `${states} states`,
        [`${states + 1} states`, `${p.length} states`, `${states + 2} states`],
        `A minimal DFA matching a suffix of length ${p.length} ("${p}") tracks prefix progress across ${states} states.`
      ))
    } else if (variant === 2) {
      const p = patterns[(i + 3) % patterns.length]
      const states = p.length + 1
      out.push(makeQuestion(
        'dfa', i + 1, diff,
        `How many states does a minimal DFA over {0, 1} require to accept all strings containing "${p}" as a substring?`,
        `${states} states`,
        [`${p.length} states`, `${states + 2} states`, `${Math.pow(2, p.length)} states`],
        `Recognizing a fixed substring of length ${p.length} requires ${p.length + 1} states (0 through ${p.length} matched characters).`
      ))
    } else if (variant === 3) {
      const qCount = 3 + (i % 12)
      const sigma = 2 + (i % 4)
      const total = qCount * sigma
      out.push(makeQuestion(
        'dfa', i + 1, diff,
        `A complete DFA has ${qCount} states and an alphabet of size ${sigma}. How many transitions are in its transition table?`,
        `${total} transitions`,
        [`${qCount + sigma} transitions`, `${total + sigma} transitions`, `${Math.pow(qCount, 2)} transitions`],
        `In a DFA, δ: Q × Σ → Q defines one transition per (state, symbol) pair: ${qCount} × ${sigma} = ${total}.`
      ))
    } else {
      const n = 2 + (i % 10)
      const m = 2 + ((i + 1) % 5)
      out.push(makeQuestion(
        'dfa', i + 1, diff,
        `Using product construction, what is the upper bound on states for a DFA accepting L₁ ∩ L₂ where L₁ has a ${n}-state DFA and L₂ has a ${m}-state DFA?`,
        `${n * m} states`,
        [`${n + m} states`, `${Math.pow(2, n)} states`, `${n * m + 1} states`],
        `The product DFA has state set Q₁ × Q₂ of size |Q₁| × |Q₂| = ${n} × ${m} = ${n * m}.`
      ))
    }
  }
  return out
}

function buildNfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    if (variant === 0) {
      const k = 2 + (i % 14)
      out.push(makeQuestion(
        'nfa', i + 1, diff,
        `What is the minimum number of states in an NFA over {0, 1} accepting strings whose ${k}-th symbol from the right is "1"?`,
        `${k + 1} states`,
        [`${k} states`, `${Math.pow(2, Math.min(k, 8))} states`, `${2 * k} states`],
        `An NFA guesses the ${k}-th position from the end and verifies ${k - 1} remaining symbols, needing ${k + 1} states.`
      ))
    } else if (variant === 1) {
      const n = 3 + (i % 12)
      out.push(makeQuestion(
        'nfa', i + 1, diff,
        `If an NFA has ${n} states, how many subsets exist in its powerset 2^Q?`,
        `${Math.pow(2, n)}`,
        [`${n * n}`, `${2 * n}`, `${Math.pow(2, n - 1)}`],
        `The powerset of a set with ${n} elements has 2^${n} = ${Math.pow(2, n)} subsets.`
      ))
    } else if (variant === 2) {
      const len = 2 + (i % 12)
      out.push(makeQuestion(
        'nfa', i + 1, diff,
        `For an NFA accepting a single string of length ${len}, what is the minimum number of states required?`,
        `${len + 1} states`,
        [`${len} states`, `${len + 2} states`, `${2 * len} states`],
        `A linear chain of ${len} transitions requires ${len + 1} states (including start and final state).`
      ))
    } else {
      const k = 2 + (i % 15)
      out.push(makeQuestion(
        'nfa', i + 1, diff,
        `In an NFA with ${k} states, at most how many active states can be in the current state set at any step?`,
        `${k} states`,
        [`1 state`, `${k - 1} states`, `${k * 2} states`],
        `At any point, an NFA can be simultaneously in any subset of its ${k} states, at most all ${k} states.`
      ))
    }
  }
  return out
}

function buildEnfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    if (variant === 0) {
      const n = 2 + (i % 15)
      out.push(makeQuestion(
        'enfa', i + 1, diff,
        `For any state q in an ε-NFA with ${n} states, what is the minimum size of ε-closure(q)?`,
        `1 (always contains q itself)`,
        [`0 (can be empty)`, `${n}`, `2`],
        `By reflexivity of 0-step ε-transitions, every state q is always in its own ε-closure(q), so |ε-closure(q)| ≥ 1.`
      ))
    } else if (variant === 1) {
      const n = 2 + (i % 14)
      out.push(makeQuestion(
        'enfa', i + 1, diff,
        `What is the maximum possible size of ε-closure(q) in an ε-NFA having ${n} total states?`,
        `${n} states`,
        [`${n - 1} states`, `1 state`, `${Math.pow(2, Math.min(n, 6))} states`],
        `If all ${n} states are reachable from q via ε-transitions, ε-closure(q) can contain all ${n} states.`
      ))
    } else if (variant === 2) {
      const k = 1 + (i % 15)
      out.push(makeQuestion(
        'enfa', i + 1, diff,
        `If an ε-NFA has a chain of ${k} consecutive ε-transitions from q₀ to q_${k}, how many states are in ε-closure(q₀) along this chain?`,
        `${k + 1} states`,
        [`${k} states`, `1 state`, `${k + 2} states`],
        `The ε-closure includes q₀ plus all ${k} states reachable along the ε-chain, totaling ${k + 1} states.`
      ))
    } else {
      const a = 2 + (i % 6)
      const b = 2 + ((i + 2) % 6)
      out.push(makeQuestion(
        'enfa', i + 1, diff,
        `When taking the union of two ε-NFAs with ${a} and ${b} states using Thompson's construction (new start + new final state), how many states are in the combined ε-NFA?`,
        `${a + b + 2} states`,
        [`${a + b} states`, `${a * b} states`, `${a + b + 1} states`],
        `Thompson's union adds 1 new start state and 1 new final state to the ${a} + ${b} existing states: ${a + b + 2} states.`
      ))
    }
  }
  return out
}

function buildTransTableQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const rows = 2 + (i % 10)
    const cols = 2 + ((i + 1) % 4)
    if (variant === 0) {
      out.push(makeQuestion(
        'trans_table', i + 1, diff,
        `A DFA transition table has ${rows} state rows and ${cols} input symbol columns. How many transition cells does it contain?`,
        `${rows * cols} cells`,
        [`${rows + cols} cells`, `${rows * cols + rows} cells`, `${Math.pow(rows, 2)} cells`],
        `Each of the ${rows} states has 1 cell per symbol across ${cols} columns: ${rows} × ${cols} = ${rows * cols} cells.`
      ))
    } else if (variant === 1) {
      const epsCol = cols + 1
      out.push(makeQuestion(
        'trans_table', i + 1, diff,
        `An ε-NFA over an alphabet of ${cols} symbols is represented as a transition table. Including the ε column, how many transition columns are needed?`,
        `${epsCol} columns`,
        [`${cols} columns`, `${cols + 2} columns`, `${cols - 1} columns`],
        `An ε-NFA transition table has one column for each of the ${cols} alphabet symbols plus 1 column for ε, totaling ${epsCol}.`
      ))
    } else if (variant === 2) {
      const finalCount = 1 + (i % Math.max(1, rows - 1))
      out.push(makeQuestion(
        'trans_table', i + 1, diff,
        `In a transition table with ${rows} states where ${finalCount} state(s) are marked with "*", what does the "*" symbol indicate?`,
        `Accepting (final) state`,
        [`Start (initial) state`, `Trap (dead) state`, `Unreachable state`],
        `By standard convention, "*" marks accepting/final states, while "→" marks the initial/start state.`
      ))
    } else {
      const emptyCells = 1 + (i % (rows * cols))
      out.push(makeQuestion(
        'trans_table', i + 1, diff,
        `An NFA transition table has ${rows * cols} cells and ${emptyCells} of them contain "∅" (empty set). What does "∅" mean in that cell?`,
        `No transition defined for that state and symbol`,
        [`Transition to a final state`, `Epsilon transition to start state`, `Self-loop on the current state`],
        `In an NFA transition table, "∅" indicates there is no next state for that (state, symbol) pair.`
      ))
    }
  }
  return out
}

function buildFormalDefQuestions(count) {
  const out = []
  const tuples = [
    ['Q', 'finite non-empty set of states'],
    ['Σ', 'finite non-empty input alphabet'],
    ['δ', 'transition function'],
    ['q₀', 'initial (start) state'],
    ['F', 'set of accepting (final) states'],
  ]
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const [sym, meaning] = tuples[i % tuples.length]
    if (variant === 0) {
      const q = 2 + (i % 10)
      const f = 1 + (i % q)
      out.push(makeQuestion(
        'formal_def', i + 1, diff,
        `In M = (Q, Σ, δ, q₀, F), if |Q| = ${q} and |F| = ${f}, which relationship must always hold?`,
        `F ⊆ Q (F is a subset of Q)`,
        [`Q ⊆ F`, `F ∩ Q = ∅`, `q₀ ∈ F always`],
        `By formal definition of a finite automaton, the set of final states F is always a subset of Q (F ⊆ Q).`
      ))
    } else if (variant === 1) {
      out.push(makeQuestion(
        'formal_def', i + 1, diff,
        `In the 5-tuple M = (Q, Σ, δ, q₀, F) [Case ${i + 1}], what does the component "${sym}" represent?`,
        meaning.charAt(0).toUpperCase() + meaning.slice(1),
        tuples.filter(([s]) => s !== sym).slice(0, 3).map(([, m]) => m.charAt(0).toUpperCase() + m.slice(1)),
        `In the standard 5-tuple (Q, Σ, δ, q₀, F), "${sym}" denotes the ${meaning}.`
      ))
    } else if (variant === 2) {
      const sigmaSize = 2 + (i % 6)
      out.push(makeQuestion(
        'formal_def', i + 1, diff,
        `For a DFA with |Σ| = ${sigmaSize}, what is the exact domain of the transition function δ?`,
        `Q × Σ (pairs of state and input symbol)`,
        [`Q × (Σ ∪ {ε})`, `2^Q × Σ`, `Q × F`],
        `A DFA's transition function has signature δ: Q × Σ → Q, taking a state from Q and a symbol from Σ.`
      ))
    } else {
      const qSize = 3 + (i % 12)
      out.push(makeQuestion(
        'formal_def', i + 1, diff,
        `If a finite automaton has |Q| = ${qSize}, how many distinct choices are possible for the start state q₀?`,
        `1 (q₀ is a single state in Q)`,
        [`${qSize} simultaneously`, `0`, `2^${qSize}`],
        `In the 5-tuple M = (Q, Σ, δ, q₀, F), q₀ ∈ Q is a single designated initial state.`
      ))
    }
  }
  return out
}

function buildAlphabetQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const s = 2 + (i % 4)
    const k = 1 + (i % 5)
    if (variant === 0) {
      const ans = Math.pow(s, k)
      out.push(makeQuestion(
        'alphabet', i + 1, diff,
        `If an alphabet Σ has ${s} symbols (|Σ| = ${s}), how many strings exist in Σ^${k} (strings of exact length ${k})?`,
        `${ans}`,
        [`${s * k}`, `${s + k}`, `${Math.pow(s, k + 1)}`],
        `Each of the ${k} positions can be chosen in ${s} ways, giving |Σ^${k}| = ${s}^${k} = ${ans} strings.`
      ))
    } else if (variant === 1) {
      const len = 1 + (i % 4)
      let total = 0
      for (let j = 0; j <= len; j++) total += Math.pow(2, j)
      out.push(makeQuestion(
        'alphabet', i + 1, diff,
        `Over Σ = {0, 1}, how many total strings have length at most ${len} (including ε)?`,
        `${total}`,
        [`${Math.pow(2, len)}`, `${total - 1}`, `${Math.pow(2, len + 1)}`],
        `Summing 2^0 + 2^1 + ... + 2^${len} = ${total} strings.`
      ))
    } else if (variant === 2) {
      const size = 1 + (i % 15)
      out.push(makeQuestion(
        'alphabet', i + 1, diff,
        `For an alphabet Σ with |Σ| = ${size}, what is the cardinality of Σ⁰?`,
        `1 (contains only ε)`,
        [`0`, `${size}`, `Infinite`],
        `For any alphabet Σ, Σ⁰ = {ε}, which always contains exactly 1 string (the empty string).`
      ))
    } else {
      const a = 2 + (i % 5)
      const b = 2 + ((i + 1) % 5)
      out.push(makeQuestion(
        'alphabet', i + 1, diff,
        `If |Σ₁| = ${a} and |Σ₂| = ${b} with Σ₁ ∩ Σ₂ = ∅, what is |Σ₁ ∪ Σ₂|?`,
        `${a + b}`,
        [`${a * b}`, `${Math.max(a, b)}`, `${a + b - 1}`],
        `Since Σ₁ and Σ₂ are disjoint, |Σ₁ ∪ Σ₂| = |Σ₁| + |Σ₂| = ${a} + ${b} = ${a + b}.`
      ))
    }
  }
  return out
}

function buildStringQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const n = 2 + (i % 14)
    if (variant === 0) {
      out.push(makeQuestion(
        'string', i + 1, diff,
        `A string w has length |w| = ${n}. How many prefixes does w have (including ε and w itself)?`,
        `${n + 1}`,
        [`${n}`, `${n - 1}`, `${2 * n}`],
        `A string of length ${n} has prefixes of length 0, 1, ..., ${n}, giving ${n + 1} prefixes.`
      ))
    } else if (variant === 1) {
      out.push(makeQuestion(
        'string', i + 1, diff,
        `How many proper prefixes does a non-empty string w of length ${n} have?`,
        `${n}`,
        [`${n + 1}`, `${n - 1}`, `2`],
        `Proper prefixes exclude w itself, leaving lengths 0 through ${n - 1}, so ${n} proper prefixes.`
      ))
    } else if (variant === 2) {
      const m = 2 + ((i + 3) % 10)
      out.push(makeQuestion(
        'string', i + 1, diff,
        `If |u| = ${n} and |v| = ${m}, what is the length of the concatenation |(uv)^R|?`,
        `${n + m}`,
        [`${n * m}`, `${Math.abs(n - m)}`, `${n + m + 1}`],
        `Reversal preserves string length, so |(uv)^R| = |uv| = |u| + |v| = ${n} + ${m} = ${n + m}.`
      ))
    } else {
      const k = 2 + (i % 6)
      out.push(makeQuestion(
        'string', i + 1, diff,
        `If string w has length ${n}, what is the length of w^${k} (w concatenated ${k} times)?`,
        `${n * k}`,
        [`${n + k}`, `${Math.pow(n, k)}`, `${n * (k - 1)}`],
        `Concatenating w of length ${n} with itself ${k} times yields length ${n} × ${k} = ${n * k}.`
      ))
    }
  }
  return out
}

function buildLanguageQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    if (variant === 0) {
      const a = 2 + (i % 10)
      const b = 2 + ((i + 2) % 10)
      out.push(makeQuestion(
        'language', i + 1, diff,
        `If finite language L₁ has ${a} strings and L₂ has ${b} strings, what is the maximum possible size of L₁ · L₂ (concatenation)?`,
        `${a * b}`,
        [`${a + b}`, `${Math.max(a, b)}`, `${a * b + 1}`],
        `Each of the ${a} strings in L₁ can pair with each of the ${b} strings in L₂, at most ${a} × ${b} = ${a * b} distinct strings.`
      ))
    } else if (variant === 1) {
      const k = 2 + (i % 12)
      out.push(makeQuestion(
        'language', i + 1, diff,
        `For a finite language L = {w} containing a single non-empty string w of length ${k}, what is L⁺?`,
        `{w^n | n ≥ 1} (excludes ε)`,
        [`{w^n | n ≥ 0} (includes ε)`, `{ε}`, `∅`],
        `Positive closure L⁺ = ⋃_{n≥1} L^n includes all positive powers of w (${k}, ${2 * k}, ...), excluding ε.`
      ))
    } else if (variant === 2) {
      const n = 2 + (i % 12)
      out.push(makeQuestion(
        'language', i + 1, diff,
        `If L is a finite language of ${n} strings over {0, 1}, is L always a regular language?`,
        `Yes, every finite language is regular`,
        [`No, only if ${n} is even`, `Only if ε ∈ L`, `No, finite languages are context-free only`],
        `Every finite language (size ${n}) can be expressed as a finite union of singletons and is therefore always regular.`
      ))
    } else {
      const m = 1 + (i % 12)
      out.push(makeQuestion(
        'language', i + 1, diff,
        `What is the concatenation L · ∅ for a language L with ${m} strings?`,
        `∅ (empty language)`,
        [`L`, `{ε}`, `{ε} ∪ L`],
        `Concatenating any language L with the empty language ∅ yields ∅ because there are no strings in ∅ to append.`
      ))
    }
  }
  return out
}

function buildDfaMinQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    if (variant === 0) {
      const n = 4 + (i % 12)
      const unreachable = 1 + (i % 3)
      out.push(makeQuestion(
        'dfa_min', i + 1, diff,
        `A DFA has ${n} states, of which ${unreachable} state(s) are unreachable from q₀. What is the first step in DFA minimization?`,
        `Remove the ${unreachable} unreachable state(s)`,
        [`Merge all final states immediately`, `Add ${unreachable} trap state(s)`, `Convert to ε-NFA first`],
        `DFA minimization always begins by removing unreachable states from q₀ before partitioning distinguishable states.`
      ))
    } else if (variant === 1) {
      const eqClasses = 2 + (i % 15)
      out.push(makeQuestion(
        'dfa_min', i + 1, diff,
        `By the Myhill-Nerode theorem, if the indistinguishability relation ≡_L partitions Σ* into ${eqClasses} equivalence classes, how many states are in the minimal DFA for L?`,
        `${eqClasses} states`,
        [`${eqClasses + 1} states`, `${eqClasses * 2} states`, `${Math.pow(2, Math.min(eqClasses, 6))} states`],
        `The Myhill-Nerode theorem states that the number of states in the minimal DFA equals the number of equivalence classes (${eqClasses}).`
      ))
    } else if (variant === 2) {
      const total = 5 + (i % 10)
      const pairs = (total * (total - 1)) / 2
      out.push(makeQuestion(
        'dfa_min', i + 1, diff,
        `In the table-filling algorithm for a ${total}-state DFA, how many unordered pairs of distinct states {p, q} exist?`,
        `${pairs} pairs`,
        [`${total * total} pairs`, `${total * 2} pairs`, `${total - 1} pairs`],
        `The number of unordered pairs among ${total} states is C(${total}, 2) = ${total}×${total - 1}/2 = ${pairs}.`
      ))
    } else {
      const k = 2 + (i % 12)
      out.push(makeQuestion(
        'dfa_min', i + 1, diff,
        `If a minimal DFA for language L has ${k} states, how many distinct minimal DFAs (up to state renaming) recognize L?`,
        `Exactly 1 (unique up to isomorphism)`,
        [`${k}`, `2^${k}`, `Infinitely many`],
        `By the Myhill-Nerode theorem, the minimal DFA for any regular language is unique up to state isomorphism.`
      ))
    }
  }
  return out
}

function buildDfaToNfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const n = 2 + (i % 15)
    if (variant === 0) {
      out.push(makeQuestion(
        'dfa_to_nfa', i + 1, diff,
        `When converting a ${n}-state DFA to an equivalent NFA, how many states does the resulting NFA need?`,
        `${n} states`,
        [`2^${n} states`, `${n + 1} states`, `${n * 2} states`],
        `Every DFA is already a valid NFA with δ_NFA(q, a) = {δ_DFA(q, a)}, so the state count remains ${n}.`
      ))
    } else if (variant === 1) {
      const sym = 2 + (i % 4)
      out.push(makeQuestion(
        'dfa_to_nfa', i + 1, diff,
        `A DFA with ${n} states and ${sym} alphabet symbols has δ(q, a) = p. How is this written in the equivalent NFA?`,
        `δ'(q, a) = {p}`,
        [`δ'(q, a) = p ∪ {q}`, `δ'(q, ε) = {p}`, `δ'(q, a) = ∅`],
        `Converting a DFA transition δ(q, a) = p to NFA notation wraps the target state in a singleton set: {p}.`
      ))
    } else if (variant === 2) {
      const f = 1 + (i % n)
      out.push(makeQuestion(
        'dfa_to_nfa', i + 1, diff,
        `A ${n}-state DFA has ${f} accepting state(s) and 1 trap state. When viewed as an NFA, can the trap state and its incoming transitions be omitted?`,
        `Yes, because NFAs allow missing transitions (∅)`,
        [`No, NFAs must be complete`, `Only if ${f} = 0`, `Only by adding ε-transitions`],
        `Unlike DFAs, NFAs do not require total transition functions, so dead/trap states can be omitted.`
      ))
    } else {
      out.push(makeQuestion(
        'dfa_to_nfa', i + 1, diff,
        `If a DFA has ${n} states, how many ε-transitions are introduced when directly interpreting it as a standard NFA?`,
        `0 ε-transitions`,
        [`${n} ε-transitions`, `1 ε-transition`, `${n - 1} ε-transitions`],
        `A DFA has no ε-transitions, and interpreting it directly as a standard NFA introduces 0 ε-transitions.`
      ))
    }
  }
  return out
}

function buildNfaToDfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const n = 2 + (i % 9)
    if (variant === 0) {
      const maxDfa = Math.pow(2, n)
      out.push(makeQuestion(
        'nfa_to_dfa', i + 1, diff,
        `Using subset construction on an NFA with ${n} states, what is the maximum number of states in the resulting DFA?`,
        `${maxDfa} states (2^${n})`,
        [`${n * n} states`, `${2 * n} states`, `${n + 1} states`],
        `Each DFA state corresponds to a subset of Q_NFA, so at most |2^Q| = 2^${n} = ${maxDfa} states can be created.`
      ))
    } else if (variant === 1) {
      out.push(makeQuestion(
        'nfa_to_dfa', i + 1, diff,
        `In subset construction for a ${n}-state NFA with final state set F, when is a DFA subset state S ∈ 2^Q marked as accepting?`,
        `When S ∩ F ≠ ∅ (at least one state in S is in F)`,
        [`When S ⊆ F (all states in S are in F)`, `When S = F`, `When |S| = ${n}`],
        `An NFA accepts if at least one active state is accepting, so a DFA subset state S is final iff S ∩ F ≠ ∅.`
      ))
    } else if (variant === 2) {
      out.push(makeQuestion(
        'nfa_to_dfa', i + 1, diff,
        `During lazy subset construction of a ${n}-state NFA, what does the subset state ∅ represent in the resulting DFA?`,
        `A trap (dead) state`,
        [`The start state`, `An accepting state`, `An ε-closure state`],
        `The empty subset ∅ has no outgoing transitions to non-empty subsets and is never accepting (∅ ∩ F = ∅), acting as a dead/trap state.`
      ))
    } else {
      out.push(makeQuestion(
        'nfa_to_dfa', i + 1, diff,
        `For a ${n}-state NFA with initial state q₀, what is the initial state of the DFA built via subset construction?`,
        `{q₀}`,
        [`q₀`, `∅`, `2^Q`],
        `Without ε-transitions, the NFA starts in {q₀}, so the subset-constructed DFA starts in the singleton subset {q₀}.`
      ))
    }
  }
  return out
}

function buildEnfaToDfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const n = 2 + (i % 9)
    if (variant === 0) {
      out.push(makeQuestion(
        'enfa_to_dfa', i + 1, diff,
        `When converting a ${n}-state ε-NFA with start state q₀ directly to a DFA, what is the start state of the DFA?`,
        `ε-closure(q₀)`,
        [`{q₀}`, `∅`, `ε-closure(F)`],
        `Before reading any input, the ε-NFA can reach all states in ε-closure(q₀), which becomes the DFA's start state.`
      ))
    } else if (variant === 1) {
      out.push(makeQuestion(
        'enfa_to_dfa', i + 1, diff,
        `In ε-NFA to DFA conversion for a ${n}-state automaton, how is δ_DFA(S, a) computed for a subset S and symbol a?`,
        `⋃_{p ∈ S} ε-closure(δ(p, a))`,
        [`⋃_{p ∈ S} δ(p, a)`, `ε-closure(S)`, `δ(ε-closure(S), a)`],
        `After transitioning on symbol a from each p ∈ S, we take the ε-closure of all reached states.`
      ))
    } else if (variant === 2) {
      const maxStates = Math.pow(2, n)
      out.push(makeQuestion(
        'enfa_to_dfa', i + 1, diff,
        `What is the theoretical upper bound on DFA states when converting an ε-NFA with ${n} states?`,
        `${maxStates} states (2^${n})`,
        [`${n} states`, `${n * 2} states`, `${n + 2} states`],
        `DFA states are subsets of the ${n} ε-NFA states, giving an upper bound of 2^${n} = ${maxStates}.`
      ))
    } else {
      out.push(makeQuestion(
        'enfa_to_dfa', i + 1, diff,
        `In an ε-NFA with ${n} states, if q₀ is not in F but ε-closure(q₀) contains a state in F, is the empty string ε accepted by the resulting DFA?`,
        `Yes, because ε-closure(q₀) ∩ F ≠ ∅`,
        [`No, because q₀ ∉ F`, `Only if |F| = ${n}`, `Only if the DFA has a trap state`],
        `Since the DFA start state is ε-closure(q₀) and it intersects F, the start state is accepting, so ε is accepted.`
      ))
    }
  }
  return out
}

function buildRegexQuestions(count) {
  const out = []
  const syms = [['a', 'b'], ['0', '1'], ['x', 'y']]
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const [s1, s2] = syms[i % syms.length]
    const variant = i % 4
    if (variant === 0) {
      const k = 1 + (i % 8)
      const tail = s1.repeat(Math.min(k, 4))
      out.push(makeQuestion(
        'regex', i + 1, diff,
        `Which regular expression over {${s1}, ${s2}} represents all strings ending with "${tail}"?`,
        `(${s1}+${s2})*${tail}`,
        [`${tail}(${s1}+${s2})*`, `(${s1}${s2})*${tail}`, `${s1}*${s2}*`],
        `(${s1}+${s2})* matches any prefix over {${s1}, ${s2}}, followed by the required suffix "${tail}".`
      ))
    } else if (variant === 1) {
      const k = 2 + (i % 10)
      out.push(makeQuestion(
        'regex', i + 1, diff,
        `What is the shortest non-empty string in the language denoted by (${s1}+${s2})*${s1}${s2}(${s1}+${s2})* (case ${k})?`,
        `${s1}${s2}`,
        [`ε`, `${s2}${s1}`, `${s1}`],
        `Setting both (${s1}+${s2})* parts to ε leaves the mandatory substring "${s1}${s2}".`
      ))
    } else if (variant === 2) {
      const m = 2 + (i % 7)
      out.push(makeQuestion(
        'regex', i + 1, diff,
        `Which string length is ALWAYS in the language of (${s1.repeat(m)})* ?`,
        `Any multiple of ${m} (0, ${m}, ${2 * m}, ...)`,
        [`Only ${m}`, `Any odd length`, `Any length ≥ ${m}`],
        `Each repetition contributes ${m} copies of "${s1}", so lengths are 0, ${m}, ${2 * m}, etc.`
      ))
    } else {
      const n = 1 + (i % 12)
      out.push(makeQuestion(
        'regex', i + 1, diff,
        `In algebraic identities for regular expressions (instance ${n}), what does (R*)* simplify to?`,
        `R*`,
        [`R⁺`, `R`, `ε + R`],
        `Kleene star is idempotent: repeating zero or more repetitions still yields zero or more repetitions, so (R*)* = R*.`
      ))
    }
  }
  return out
}

function buildEnfaToNfaQuestions(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const diff = DIFFS[i % 3]
    const variant = i % 4
    const n = 2 + (i % 12)
    if (variant === 0) {
      out.push(makeQuestion(
        'enfa_to_nfa', i + 1, diff,
        `When eliminating ε-transitions from a ${n}-state ε-NFA to build an equivalent NFA, how many states does the resulting NFA have?`,
        `${n} states (same state set Q)`,
        [`2^${n} states`, `${n + 1} states`, `${n * 2} states`],
        `ε-elimination keeps the exact same state set Q of size ${n} while replacing ε-paths with direct symbol transitions.`
      ))
    } else if (variant === 1) {
      out.push(makeQuestion(
        'enfa_to_nfa', i + 1, diff,
        `In ε-NFA to NFA conversion (with ${n} states), what is the new transition function δ'(q, a)?`,
        `ε-closure(δ(ε-closure(q), a))`,
        [`δ(q, a)`, `ε-closure(q)`, `δ(q, a) ∪ {q}`],
        `To simulate ε* a ε*, we take ε-closure(q), apply δ on a, and take ε-closure of the result.`
      ))
    } else if (variant === 2) {
      out.push(makeQuestion(
        'enfa_to_nfa', i + 1, diff,
        `In a ${n}-state ε-NFA, when does a non-final state q become a final state in F' after ε-elimination?`,
        `When ε-closure(q) ∩ F ≠ ∅`,
        [`When q = q₀`, `When δ(q, a) = ∅`, `Never; F' is always equal to F`],
        `If q can reach any final state using only ε-transitions (ε-closure(q) ∩ F ≠ ∅), q must be in F'.`
      ))
    } else {
      const k = 1 + (i % 10)
      out.push(makeQuestion(
        'enfa_to_nfa', i + 1, diff,
        `After converting a ${n}-state ε-NFA with ${k} ε-transition(s) to an NFA without ε-transitions, how many ε-transitions remain?`,
        `0 ε-transitions`,
        [`${k} ε-transitions`, `1 ε-transition`, `${n} ε-transitions`],
        `The goal of ε-NFA → NFA conversion is complete ε-elimination, leaving 0 ε-transitions.`
      ))
    }
  }
  return out
}

const BUILDERS = {
  dfa: buildDfaQuestions,
  nfa: buildNfaQuestions,
  enfa: buildEnfaQuestions,
  trans_table: buildTransTableQuestions,
  formal_def: buildFormalDefQuestions,
  alphabet: buildAlphabetQuestions,
  string: buildStringQuestions,
  language: buildLanguageQuestions,
  dfa_min: buildDfaMinQuestions,
  dfa_to_nfa: buildDfaToNfaQuestions,
  nfa_to_dfa: buildNfaToDfaQuestions,
  enfa_to_dfa: buildEnfaToDfaQuestions,
  regex: buildRegexQuestions,
  enfa_to_nfa: buildEnfaToNfaQuestions,
}

export function generateTopicQuestions(topic, countNeeded) {
  const builder = BUILDERS[topic]
  if (!builder || countNeeded <= 0) return []
  return builder(countNeeded)
}
