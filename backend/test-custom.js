// test-custom.js — Comprehensive automated test suite for TOC Smart Lab question-processing pipeline
import assert from 'node:assert/strict'
import {
  solveCustomOrBankQuestion,
  validateSolvedProblem,
} from '../frontend/src/utils/customProblemSolver.js'
import {
  simulateAutomaton,
  validateAutomaton,
} from '../frontend/src/utils/automataEngine.js'
import { SOLVER_PROBLEMS } from '../frontend/src/data/solverProblems.js'
import {
  REQUIRED_SYSTEM_PROMPT,
  buildAISystemInstruction,
  buildAIUserPrompt,
  callGeminiWithRetry,
  classifyGeminiHttpError,
  validateAndNormalizeAISolution,
} from './aiValidator.js'

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed++
    console.log(`✅ PASS: ${name}`)
  } catch (err) {
    failed++
    console.error(`❌ FAIL: ${name}\n   ${err.message}`)
  }
}

function generateBinaryStrings(maxLen = 5, alpha = ['0', '1']) {
  const res = ['']
  const queue = ['']
  while (queue.length) {
    const cur = queue.shift()
    if (cur.length >= maxLen) continue
    for (const sym of alpha) {
      const nxt = cur + sym
      res.push(nxt)
      queue.push(nxt)
    }
  }
  return res
}

function assertDFAMatchesPredicate(query, predicate, alpha = ['0', '1'], topic = 'dfa') {
  const res = solveCustomOrBankQuestion(query, topic)
  assert.ok(
    res.status === 'synthesized' || res.status === 'bank_match',
    `Expected solved status for "${query}", got ${res.status}: ${res.reason || ''}`
  )
  assert.equal(res.problem.question, query.trim(), 'Original question must be preserved verbatim')

  const sol = res.problem.solution
  const dfa = sol.equivalentDFA || sol.result || sol.minimized || sol
  const structural = validateAutomaton(dfa, { requireCompleteDFA: true })
  assert.ok(structural.valid, `DFA invalid for "${query}": ${structural.errors.join('; ')}`)

  const val = validateSolvedProblem(res.problem, query)
  assert.ok(val.valid, `validateSolvedProblem failed: ${val.reason}`)

  for (const sym of alpha) {
    assert.ok(dfa.alphabet.includes(sym), `Expected "${sym}" in alphabet [${dfa.alphabet.join(',')}]`)
  }

  const strings = generateBinaryStrings(5, dfa.alphabet)
  for (const w of strings) {
    const sim = simulateAutomaton(dfa, w)
    const expected = predicate(w)
    assert.equal(
      sim.accepted,
      expected,
      `DFA for "${query}" gave accepted=${sim.accepted} on "${w || 'ε'}", expected ${expected}`
    )
  }
  return res
}

console.log('════════════════════════════════════════════════════════════')
console.log('  TOC Smart Lab — Automated Solver & Pipeline Test Suite')
console.log('════════════════════════════════════════════════════════════')

// ── 1. Required 10 DFA Test Cases ────────────────────────────────────────────
test('DFA 1: Strings starting with 00 over Σ={0,1} (must NOT swap to {a,b} starting with a)', () => {
  const res = assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts all strings starting with 00.',
    (w) => w.startsWith('00')
  )
  assert.deepEqual(res.problem.solution.alphabet, ['0', '1'])
})

test('DFA 2: Strings starting with 101', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts all strings starting with 101.',
    (w) => w.startsWith('101')
  )
})

test('DFA 3: Strings ending with 11', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts all strings ending with 11.',
    (w) => w.endsWith('11')
  )
})

test('DFA 4: Strings containing 001', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts all strings containing 001.',
    (w) => w.includes('001')
  )
})

test('DFA 5: Strings containing 101', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts all strings containing 101.',
    (w) => w.includes('101')
  )
})

test('DFA 6: Strings having an even number of 0s', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} having an even number of 0s.',
    (w) => ([...w].filter((c) => c === '0').length % 2) === 0
  )
})

test('DFA 7: Strings having an odd number of 1s', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} having an odd number of 1s.',
    (w) => ([...w].filter((c) => c === '1').length % 2) === 1
  )
})

test('DFA 8: Even number of 0s and even number of 1s', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} for strings with an even number of 0s and an even number of 1s.',
    (w) =>
      ([...w].filter((c) => c === '0').length % 2) === 0 &&
      ([...w].filter((c) => c === '1').length % 2) === 0
  )
})

test('DFA 9: Binary numbers divisible by 3', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA for binary numbers divisible by 3.',
    (w) => {
      if (w === '') return true
      let rem = 0
      for (const ch of w) rem = (rem * 2 + Number(ch)) % 3
      return rem === 0
    }
  )
})

test('DFA 10: Strings that do not contain consecutive 11', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} for strings that do not contain consecutive 11.',
    (w) => !w.includes('11')
  )
})

// ── 2. Variations & Generalization ───────────────────────────────────────────
test('Variation: Strings starting with 0 and ending with 1 (must NOT match {a,b} bank problem)', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} that accepts strings starting with 0 and ending with 1.',
    (w) => w.startsWith('0') && w.endsWith('1')
  )
})

test('Variation: Custom 3-symbol alphabet Σ={a,b,c} starting with ab', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {a, b, c} accepting strings starting with "ab".',
    (w) => w.startsWith('ab'),
    ['a', 'b', 'c']
  )
})

test('Variation: Even number of zeros (word form)', () => {
  assertDFAMatchesPredicate(
    'DFA with an even number of zeros',
    (w) => ([...w].filter((c) => c === '0').length % 2) === 0
  )
})

test('Variation: Binary numbers divisible by 5', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA for binary numbers divisible by 5',
    (w) => {
      if (w === '') return true
      let rem = 0
      for (const ch of w) rem = (rem * 2 + Number(ch)) % 5
      return rem === 0
    }
  )
})

test('Variation: Every 0 is followed by 1', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over {0,1} where every 0 is immediately followed by 1',
    (w) => {
      for (let i = 0; i < w.length; i++) {
        if (w[i] === '0' && w[i + 1] !== '1') return false
      }
      return true
    }
  )
})

test('Variation: Regex to DFA via regex topic ((0+1)*01)', () => {
  assertDFAMatchesPredicate(
    'Construct equivalent DFA for (0+1)*01',
    (w) => w.endsWith('01'),
    ['0', '1'],
    'regex'
  )
})

test('Variation: Compound OR shorthand ("containing 00 or 11")', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {0,1} accepting strings containing 00 or 11.',
    (w) => w.includes('00') || w.includes('11')
  )
})

test('Variation: Negated prefix ("does not start with ab")', () => {
  assertDFAMatchesPredicate(
    'Construct a DFA over Σ = {a,b} that does not start with ab.',
    (w) => !w.startsWith('ab'),
    ['a', 'b']
  )
})

// ── 3. All Other Implemented TOC Topics ──────────────────────────────────────
test('NFA: Solves custom suffix NFA over {0,1}', () => {
  const q = 'Construct an NFA over {0,1} ending with 11'
  const res = solveCustomOrBankQuestion(q, 'nfa')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
  assert.equal(simulateAutomaton(res.problem.solution, '011').accepted, true)
  assert.equal(simulateAutomaton(res.problem.solution, '10').accepted, false)
})

test('DFA→NFA: Converts custom DFA starting with 00 to NFA', () => {
  const q = 'Convert DFA for strings starting with 00 to NFA'
  const res = solveCustomOrBankQuestion(q, 'dfa2nfa')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, '001').accepted, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, '100').accepted, false)
})

test('ε-NFA→DFA: Converts (0+1)*01 ε-NFA to DFA', () => {
  const q = 'Convert ε-NFA for (0+1)*01 to DFA'
  const res = solveCustomOrBankQuestion(q, 'enfa2dfa')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, '101').accepted, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, '10').accepted, false)
})

test('ε-NFA→NFA: Eliminates ε-transitions for a*b*', () => {
  const q = 'Convert ε-NFA for a*b* to NFA'
  const res = solveCustomOrBankQuestion(q, 'enfa2nfa')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, 'aab').accepted, true)
  assert.equal(simulateAutomaton(res.problem.solution.result, 'ba').accepted, false)
})

test('DFA Minimization: Minimizes explicit 4-state DFA', () => {
  const q = 'Minimize DFA States: {q0,q1,q2,q3}, Start: q0, Final: {q0,q3}, δ: q0-a->q1, q0-b->q3, q1-a->q2, q1-b->q3, q2-a->q2, q2-b->q2, q3-a->q1, q3-b->q3'
  const res = solveCustomOrBankQuestion(q, 'dfamin')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
  assert.equal(res.problem.solution.minimized.states.length, 3)
})

test('Diagram→Tuple: Extracts 5-tuple from explicit transition spec', () => {
  const q = 'States: {q0,q1}, Start: q0, Final: {q1}, δ: q0-a->q0, q0-b->q1, q1-a->q0, q1-b->q1'
  const res = solveCustomOrBankQuestion(q, 'diag2tt')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.equal(validateSolvedProblem(res.problem, q).valid, true)
})

test('Pumping Lemma: Solves L = {0^n 1^n | n >= 0} with ASCII exponents', () => {
  const q = 'Prove L = {0^n 1^n | n >= 0} is not regular'
  const res = solveCustomOrBankQuestion(q, 'pumping_lemma')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  assert.ok(res.problem.solution.chosenString.includes('0ᵖ1ᵖ'))
})

// ── 3. Other Topics Must Never Substitute Unrelated Hardcoded Templates ────────
test('ε-NFA: Solves actual regex (0+1)*01 instead of hardcoded a*b*', () => {
  const q = 'Construct an ε-NFA for (0+1)*01'
  const res = solveCustomOrBankQuestion(q, 'enfa')
  assert.equal(res.status, 'synthesized')
  assert.equal(res.problem.question, q)
  const auto = res.problem.solution
  assert.deepEqual(auto.alphabet, ['0', '1'])
  assert.equal(simulateAutomaton(auto, '01').accepted, true)
  assert.equal(simulateAutomaton(auto, '1101').accepted, true)
  assert.equal(simulateAutomaton(auto, '10').accepted, false)
  assert.equal(simulateAutomaton(auto, '').accepted, false)
})

test('ε-NFA: Unspecified generic prompt returns unsupported (never fakes a*b*)', () => {
  const res = solveCustomOrBankQuestion('Construct an ε-NFA for strings with prime length', 'enfa')
  assert.equal(res.status, 'unsupported')
})

test('NFA→DFA: Converts actual "ending with 01" NFA, not hardcoded "ab"', () => {
  const q = 'Convert NFA for strings ending with 01 to DFA'
  const res = solveCustomOrBankQuestion(q, 'nfa2dfa')
  assert.equal(res.status, 'synthesized')
  const dfa = res.problem.solution.result
  assert.deepEqual(dfa.alphabet, ['0', '1'])
  assert.equal(simulateAutomaton(dfa, '01').accepted, true)
  assert.equal(simulateAutomaton(dfa, '101').accepted, true)
  assert.equal(simulateAutomaton(dfa, '10').accepted, false)
})

test('DFA Minimization: Unspecified question returns unsupported (never fakes hardcoded 4-state DFA)', () => {
  const res = solveCustomOrBankQuestion('Minimize my custom DFA with 6 states', 'dfamin')
  assert.equal(res.status, 'unsupported')
})

test('Pumping Lemma: L={a^n b^2n} is NOT silently replaced with {a^n b^n}', () => {
  const res = solveCustomOrBankQuestion('Prove L = {a^n b^2n | n >= 0} is not regular', 'pumping_lemma')
  assert.equal(res.status, 'unsupported')
})

test('Empty and unusual inputs handled safely', () => {
  const empty = solveCustomOrBankQuestion('   ', 'dfa')
  assert.equal(empty.status, 'empty')
  const gibberish = solveCustomOrBankQuestion('??? !!! 12345 xyzzy', 'dfa')
  assert.equal(gibberish.status, 'unsupported')
})

// ── 4. Problem Bank Integrity Audit ──────────────────────────────────────────
test('All predefined automaton problems in SOLVER_PROBLEMS pass mathematical validation', () => {
  for (const [topic, list] of Object.entries(SOLVER_PROBLEMS)) {
    for (const p of list) {
      const val = validateSolvedProblem(p, p.question)
      assert.ok(val.valid, `Bank problem ${topic}/${p.id} failed validation: ${val.reason}`)
    }
  }
})

// ── 5. Backend AI Prompting & Hallucination Validator ────────────────────────
test('AI System Prompt contains required preservation instructions and separates user question', () => {
  const sys = buildAISystemInstruction('dfa', 'DFA Problems')
  assert.ok(sys.includes(REQUIRED_SYSTEM_PROMPT))
  const usr = buildAIUserPrompt('Construct a DFA over Σ = {0,1} starting with 00', 'dfa', 'DFA Problems')
  assert.ok(usr.includes('Construct a DFA over Σ = {0,1} starting with 00'))
})

test('AI Validator rejects response when AI swaps {0,1} to {a,b}', () => {
  const fakeAI = {
    title: 'DFA starting with a',
    ambiguous: false,
    solution: {
      type: 'automaton',
      label: 'DFA',
      states: ['q0', 'q1', 'q2'],
      alphabet: ['a', 'b'],
      startState: 'q0',
      finalStates: ['q1'],
      transitions: [
        { from: 'q0', to: 'q1', symbol: 'a' }, { from: 'q0', to: 'q2', symbol: 'b' },
        { from: 'q1', to: 'q1', symbol: 'a' }, { from: 'q1', to: 'q1', symbol: 'b' },
        { from: 'q2', to: 'q2', symbol: 'a' }, { from: 'q2', to: 'q2', symbol: 'b' },
      ],
      acceptedStrings: [{ str: 'a' }],
      rejectedStrings: [{ str: 'b' }],
    },
  }
  const check = validateAndNormalizeAISolution(
    fakeAI,
    'Construct a DFA over Σ = {0,1} that accepts all strings starting with 00.',
    'dfa',
    'DFA Problems'
  )
  assert.equal(check.valid, false)
  assert.match(check.reason, /Alphabet mismatch/i)
})

test('AI Validator rejects incomplete DFA and preserves exact question on valid DFA', () => {
  const incompleteAI = {
    title: 'Partial DFA',
    ambiguous: false,
    solution: {
      type: 'automaton',
      label: 'DFA',
      states: ['q0', 'q1'],
      alphabet: ['0', '1'],
      startState: 'q0',
      finalStates: ['q1'],
      transitions: [{ from: 'q0', to: 'q1', symbol: '0' }],
    },
  }
  const badCheck = validateAndNormalizeAISolution(incompleteAI, 'DFA over {0,1}', 'dfa', 'DFA Problems')
  assert.equal(badCheck.valid, false)
  assert.match(badCheck.reason, /missing transition/i)

  const validAI = {
    title: 'DFA starting with 0',
    ambiguous: false,
    solution: {
      type: 'automaton',
      label: 'DFA',
      states: ['q0', 'q1', 'trap'],
      alphabet: ['0', '1'],
      startState: 'q0',
      finalStates: ['q1'],
      trapStates: ['trap'],
      transitions: [
        { from: 'q0', to: 'q1', symbol: '0' }, { from: 'q0', to: 'trap', symbol: '1' },
        { from: 'q1', to: 'q1', symbol: '0' }, { from: 'q1', to: 'q1', symbol: '1' },
        { from: 'trap', to: 'trap', symbol: '0' }, { from: 'trap', to: 'trap', symbol: '1' },
      ],
      acceptedStrings: [{ str: '0' }, { str: '01' }],
      rejectedStrings: [{ str: '1' }, { str: 'ε' }],
    },
  }
  const origQ = 'Construct a DFA over Σ = {0,1} starting with 0'
  const okCheck = validateAndNormalizeAISolution(validAI, origQ, 'dfa', 'DFA Problems')
  assert.equal(okCheck.valid, true)
  assert.equal(okCheck.problem.question, origQ)
})

test('Gemini error classification distinguishes 503 capacity, 429 quota, and invalid API key', () => {
  const cap = classifyGeminiHttpError(503, JSON.stringify({ error: { message: 'No capacity available for model', status: 'UNAVAILABLE' } }))
  assert.equal(cap.code, 'AI_MODEL_CAPACITY')
  assert.equal(cap.httpStatus, 503)
  assert.equal(cap.retryable, true)

  const quota = classifyGeminiHttpError(429, JSON.stringify({ error: { message: 'You exceeded your current quota', status: 'RESOURCE_EXHAUSTED' } }))
  assert.equal(quota.code, 'AI_QUOTA_EXCEEDED')
  assert.equal(quota.httpStatus, 429)
  assert.equal(quota.retryable, false)

  const keyErr = classifyGeminiHttpError(400, JSON.stringify({ error: { message: 'API key not valid. Please pass a valid API key.' } }))
  assert.equal(keyErr.code, 'AI_INVALID_KEY')
  assert.equal(keyErr.retryable, false)
})

test('Gemini retry helper uses bounded exponential backoff on 503 and does not retry invalid key', async () => {
  const delays = []
  let calls = 0
  const mockFetch503 = async () => {
    calls++
    return {
      ok: false,
      status: 503,
      text: async () => JSON.stringify({ error: { message: 'No capacity available', status: 'UNAVAILABLE' } }),
    }
  }
  const failRes = await callGeminiWithRetry(mockFetch503, 'https://example.invalid', {}, {
    maxRetries: 2,
    baseDelayMs: 100,
    sleepFn: async (ms) => { delays.push(ms) },
  })
  assert.equal(failRes.ok, false)
  assert.equal(calls, 3)
  assert.deepEqual(delays, [100, 200])
  assert.equal(failRes.errorInfo.code, 'AI_MODEL_CAPACITY')

  let keyCalls = 0
  const mockFetchKey = async () => {
    keyCalls++
    return {
      ok: false,
      status: 403,
      text: async () => JSON.stringify({ error: { message: 'PERMISSION_DENIED' } }),
    }
  }
  const keyRes = await callGeminiWithRetry(mockFetchKey, 'https://example.invalid', {}, {
    maxRetries: 2,
    baseDelayMs: 100,
    sleepFn: async () => {},
  })
  assert.equal(keyRes.ok, false)
  assert.equal(keyCalls, 1)
  assert.equal(keyRes.errorInfo.code, 'AI_INVALID_KEY')
})

console.log('════════════════════════════════════════════════════════════')
console.log(`  Results: ${passed} passed, ${failed} failed`)
console.log('════════════════════════════════════════════════════════════')
if (failed > 0) process.exit(1)
