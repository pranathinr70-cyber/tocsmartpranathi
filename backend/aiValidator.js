// aiValidator.js — Prompt construction & strict answer validation for /api/ai-solve
// Ensures the student's exact question is preserved, alphabets/constraints match,
// and generated automata/DFA transitions and example strings are mathematically consistent.

export const REQUIRED_SYSTEM_PROMPT =
  'You are an accurate academic problem-solving assistant. Solve the exact question provided by the student. ' +
  'Do not change, replace, reinterpret or substitute it with a predefined example. ' +
  'Preserve all given symbols, alphabets, numbers, conditions and constraints. ' +
  'If information is missing or ambiguous, explicitly explain the ambiguity instead of inventing a different problem. ' +
  'Provide a logically correct, step-by-step answer.'

export function buildAISystemInstruction(topicId, topicLabel) {
  return `${REQUIRED_SYSTEM_PROMPT}

You are solving a Theory of Computation problem in the "${topicLabel}" (topicId: "${topicId}") module.
Return ONLY valid JSON (no markdown fences, no commentary outside JSON).

Follow the exact JSON schema for the requested topic:
- Always include top-level fields:
  "title": short descriptive title matching the student's exact question,
  "ambiguous": boolean (set true ONLY if critical information like a transition table or grammar is missing and cannot be solved without guessing),
  "ambiguityNote": string (non-empty explanation if ambiguous is true; otherwise ""),
  "solution": object

Schema for solution.type:
1. For "dfa", "nfa", "enfa" (solution.type = "automaton"):
{
  "type": "automaton",
  "label": "DFA" | "NFA" | "ε-NFA",
  "states": ["q0", "q1", ...],
  "alphabet": ["0", "1"],
  "startState": "q0",
  "finalStates": ["q1"],
  "trapStates": [],
  "transitions": [{"from": "q0", "to": "q1", "symbol": "0"}],
  "explanation": ["Interpretation of the question...", "State definitions...", "Transition logic..."],
  "formalDef": { "Q": "{...}", "Sigma": "{...}", "q0": "q0", "F": "{...}", "delta": [["q0","0","q1"]] },
  "acceptedStrings": [{"str": "00", "trace": "q0 -> q1 -> q2"}],
  "rejectedStrings": [{"str": "1", "trace": "q0 -> trap"}],
  "keyTakeaway": "concise summary"
}
CRITICAL FOR DFA: Every (state, symbol) pair MUST have EXACTLY ONE transition in "transitions", and every example in acceptedStrings / rejectedStrings MUST actually be accepted / rejected when traced through those exact transitions.

2. For "regex" (solution.type = "regex"):
{
  "type": "regex",
  "expression": "regex string",
  "language": "exact description of the language",
  "breakdown": [{"part": "...", "meaning": "..."}],
  "acceptedStrings": [{"str": "...", "trace": "..."}],
  "rejectedStrings": [{"str": "...", "trace": "..."}],
  "equivalentDFA": { "states": [...], "alphabet": [...], "startState": "...", "finalStates": [...], "trapStates": [], "transitions": [...] },
  "keyTakeaway": "..."
}

3. For "pumping_lemma" (solution.type = "pumping_lemma"):
{
  "type": "pumping_lemma",
  "claim": "...",
  "language": "...",
  "pumpingLength": "p >= 1",
  "chosenString": "...",
  "adversarialGame": [{"actor": "...", "action": "..."}],
  "proofSteps": [{"stepNum": 1, "title": "...", "description": "..."}],
  "keyTakeaway": "..."
}

4. For "dfa2nfa", "nfa2dfa", "enfa2dfa", "enfa2nfa" (solution.type = "conversion"):
{
  "type": "conversion",
  "conversionName": "...",
  "original": { "label": "...", "states": [...], "alphabet": [...], "startState": "...", "finalStates": [...], "trapStates": [], "transitions": [...] },
  "steps": [{"stepNum": 1, "title": "...", "description": "..."}],
  "result": { "label": "...", "states": [...], "alphabet": [...], "startState": "...", "finalStates": [...], "trapStates": [], "transitions": [...], "formalDef": {...}, "acceptedStrings": [...], "rejectedStrings": [...] },
  "keyTakeaway": "..."
}

5. For "dfamin" (solution.type = "minimization"):
{
  "type": "minimization",
  "original": { "states": [...], "alphabet": [...], "startState": "...", "finalStates": [...], "trapStates": [], "transitions": [...] },
  "steps": [{"stepNum": 1, "title": "...", "description": "..."}],
  "minimized": { "states": [...], "alphabet": [...], "startState": "...", "finalStates": [...], "trapStates": [], "transitions": [...], "formalDef": {...} },
  "keyTakeaway": "..."
}`
}

export function buildAIUserPrompt(query, topicId, topicLabel) {
  return `Topic: ${topicLabel} (ID: ${topicId})

Student Question (solve this EXACT question without altering symbols, alphabet, numbers, or constraints):
"""
${query.trim()}
"""`
}

// ─── Gemini Error Classification & Exponential Backoff Retry ─────────────────

export function classifyGeminiHttpError(status, rawBody = '') {
  let parsedMsg = ''
  let parsedStatus = ''
  try {
    const obj = JSON.parse(rawBody)
    parsedMsg = obj?.error?.message || obj?.message || ''
    parsedStatus = obj?.error?.status || ''
  } catch {
    parsedMsg = String(rawBody || '')
  }

  const combined = `${parsedStatus} ${parsedMsg}`.toLowerCase()

  if (
    status === 503 ||
    /unavailable|overloaded|no capacity|capacity|try again later|high demand/.test(combined)
  ) {
    return {
      httpStatus: 503,
      code: 'AI_MODEL_CAPACITY',
      retryable: true,
      userMessage:
        'The AI model is temporarily at capacity (HTTP 503). Please try again shortly, or rephrase using a standard TOC format for instant offline solving.',
      detail: parsedMsg || `HTTP ${status}`,
    }
  }

  if (
    status === 429 ||
    /resource_exhausted|quota|rate limit|too many requests/.test(combined)
  ) {
    const isHardQuota = /quota|billing|exceeded your current quota/.test(combined)
    return {
      httpStatus: 429,
      code: 'AI_QUOTA_EXCEEDED',
      retryable: !isHardQuota,
      userMessage:
        'The AI service rate limit or quota has been reached (HTTP 429). Please wait before retrying.',
      detail: parsedMsg || `HTTP ${status}`,
    }
  }

  if (
    status === 401 ||
    status === 403 ||
    (status === 400 && /api_key_invalid|api key not valid|invalid api key|permission_denied|unauthenticated/.test(combined))
  ) {
    return {
      httpStatus: 502,
      code: 'AI_INVALID_KEY',
      retryable: false,
      userMessage:
        'Server Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY on the backend.',
      detail: parsedMsg || `HTTP ${status}`,
    }
  }

  if (status >= 400 && status < 500) {
    return {
      httpStatus: 502,
      code: 'AI_BAD_REQUEST',
      retryable: false,
      userMessage: `AI request rejected by upstream provider (HTTP ${status}).`,
      detail: parsedMsg || `HTTP ${status}`,
    }
  }

  return {
    httpStatus: 502,
    code: 'AI_UPSTREAM_ERROR',
    retryable: status >= 500,
    userMessage: `AI service returned an upstream error (HTTP ${status}).`,
    detail: parsedMsg || `HTTP ${status}`,
  }
}

export async function callGeminiWithRetry(
  fetchFn,
  url,
  fetchOptions,
  { maxRetries = 2, baseDelayMs = 800, sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}
) {
  let lastErrorInfo = null
  const totalAttempts = maxRetries + 1

  for (let attempt = 0; attempt < totalAttempts; attempt++) {
    try {
      const apiRes = await fetchFn(url, fetchOptions)
      if (apiRes.ok) {
        const data = await apiRes.json()
        return { ok: true, attempts: attempt + 1, data }
      }

      const errText = await apiRes.text().catch(() => '')
      lastErrorInfo = classifyGeminiHttpError(apiRes.status, errText)

      if (!lastErrorInfo.retryable || attempt === maxRetries) {
        return { ok: false, attempts: attempt + 1, errorInfo: lastErrorInfo }
      }
    } catch (err) {
      const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError'
      lastErrorInfo = {
        httpStatus: isTimeout ? 504 : 502,
        code: isTimeout ? 'AI_TIMEOUT' : 'AI_NETWORK_ERROR',
        retryable: !isTimeout,
        userMessage: isTimeout
          ? 'AI solver request timed out. Please try again.'
          : 'Network error while contacting the AI provider.',
        detail: err?.message || 'Unknown network error',
      }
      if (!lastErrorInfo.retryable || attempt === maxRetries) {
        return { ok: false, attempts: attempt + 1, errorInfo: lastErrorInfo }
      }
    }

    if (baseDelayMs > 0) {
      const delay = baseDelayMs * Math.pow(2, attempt)
      await sleepFn(delay)
    }
  }

  return { ok: false, attempts: totalAttempts, errorInfo: lastErrorInfo }
}

// ─── Alphabet & Constraint Fidelity Helpers ───────────────────────────────────

function extractExpectedAlphabetFromQuery(query) {
  const clean = (query || '').replace(/[“”]/g, '"').replace(/[‘’`]/g, "'")
  const explicit = clean.match(/(?:Σ|sigma|alphabet|over)\s*=?\s*\{([^}]+)\}/i)
  if (explicit && !/[|ⁿ\^≥≤]/.test(explicit[1])) {
    const syms = explicit[1]
      .split(/[\s,]+/)
      .map((s) => s.replace(/['"]/g, '').trim())
      .filter((s) => s.length === 1 && /[a-zA-Z0-9]/.test(s))
    if (syms.length >= 1) return [...new Set(syms)]
  }
  if (/[01]{2,}|['"][01]+['"]|\b[01]'?s\b|\b(zero|zeros|one|ones|binary|bit|bits)\b/i.test(clean)) {
    return ['0', '1']
  }
  return null
}

function normalizeStr(s) {
  if (s == null) return ''
  const t = String(s).trim()
  return (t === 'ε' || t === 'epsilon' || t === 'λ') ? '' : t
}

export function simulateAutomatonBackend(auto, rawStr) {
  if (!auto || !Array.isArray(auto.states) || !auto.startState) {
    return { accepted: false, trace: 'Invalid automaton', valid: false }
  }
  const str = normalizeStr(rawStr)
  const statesSet = new Set(auto.states)
  const finalSet = new Set(auto.finalStates || [])
  const transitions = auto.transitions || []

  if (!statesSet.has(auto.startState)) {
    return { accepted: false, trace: 'Invalid startState', valid: false }
  }

  const hasEpsilon =
    auto.label?.includes('ε') || transitions.some((t) => t.symbol === 'ε')

  const counts = new Map()
  let isNFA = hasEpsilon
  for (const t of transitions) {
    const k = `${t.from}__${t.symbol}`
    const c = (counts.get(k) || 0) + 1
    counts.set(k, c)
    if (c > 1) isNFA = true
  }

  const epsClosure = (list) => {
    const set = new Set(list)
    if (!hasEpsilon) return set
    const q = [...set]
    while (q.length) {
      const cur = q.shift()
      for (const t of transitions) {
        if (t.from === cur && t.symbol === 'ε' && statesSet.has(t.to) && !set.has(t.to)) {
          set.add(t.to)
          q.push(t.to)
        }
      }
    }
    return set
  }

  if (!isNFA) {
    let curr = auto.startState
    const traceParts = [curr]
    for (let i = 0; i < str.length; i++) {
      const ch = str[i]
      const tr = transitions.find((t) => t.from === curr && t.symbol === ch)
      if (!tr || !statesSet.has(tr.to)) {
        return { accepted: false, trace: `${traceParts.join(' ')} (stuck on "${ch}") ✗`, valid: true, stuck: true }
      }
      curr = tr.to
      traceParts.push(`—${ch}→ ${curr}`)
    }
    const accepted = finalSet.has(curr)
    return { accepted, trace: `${traceParts.join(' ')} ${accepted ? '✓' : '✗'}`, valid: true }
  }

  let cur = epsClosure([auto.startState])
  const steps = [`{${[...cur].join(',')}}`]
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    const next = new Set()
    for (const s of cur) {
      for (const t of transitions) {
        if (t.from === s && t.symbol === ch && statesSet.has(t.to)) next.add(t.to)
      }
    }
    cur = epsClosure(next)
    steps.push(`—${ch}→ ${cur.size ? `{${[...cur].join(',')}}` : '∅'}`)
    if (cur.size === 0) break
  }
  const accepted = [...cur].some((s) => finalSet.has(s))
  return { accepted, trace: `${steps.join(' ')} ${accepted ? '✓' : '✗'}`, valid: true }
}

function computeLayout(states, trapStates = []) {
  const trapSet = new Set(trapStates || [])
  const main = states.filter((s) => !trapSet.has(s))
  const traps = states.filter((s) => trapSet.has(s))
  const positions = {}
  const n = main.length || 1
  const W = Math.max(560, n * 150 + 80)
  const padL = 115
  const padR = 95
  const gap = n > 1 ? (W - padL - padR) / (n - 1) : 0
  const mainY = traps.length > 0 ? 130 : 145

  main.forEach((s, i) => {
    positions[s] = { x: Math.round(n === 1 ? W / 2 : padL + i * gap), y: mainY, selfLoopDir: 'top' }
  })
  traps.forEach((t, ti) => {
    positions[t] = { x: Math.round(W / 2 + ti * 130), y: 285, selfLoopDir: 'bottom' }
  })
  return { viewBox: `0 0 ${W} ${traps.length > 0 ? 400 : 270}`, positions }
}

function validateAutomatonNode(auto, { requireDFA = false, expectedAlpha = null } = {}) {
  const errors = []
  if (!auto || !Array.isArray(auto.states) || auto.states.length === 0) {
    return { valid: false, errors: ['Automaton has no states.'] }
  }
  const statesSet = new Set(auto.states)
  if (!auto.startState || !statesSet.has(auto.startState)) {
    errors.push('Invalid or missing startState.')
  }
  const finals = Array.isArray(auto.finalStates) ? auto.finalStates : []
  if (finals.some((f) => !statesSet.has(f))) {
    errors.push('Final state list contains unknown state.')
  }

  const alpha = Array.isArray(auto.alphabet) ? auto.alphabet : []
  if (expectedAlpha) {
    const missing = expectedAlpha.filter((sym) => !alpha.includes(sym))
    if (missing.length > 0) {
      errors.push(`Alphabet mismatch: expected symbol(s) {${expectedAlpha.join(', ')}} from the student's question, got {${alpha.join(', ')}}.`)
    }
  }

  const transitions = Array.isArray(auto.transitions) ? auto.transitions : []
  const seen = new Map()
  for (const t of transitions) {
    if (!statesSet.has(t.from) || !statesSet.has(t.to)) {
      errors.push(`Transition references unknown state (${t.from} -> ${t.to}).`)
    }
    const key = `${t.from}__${t.symbol}`
    seen.set(key, (seen.get(key) || 0) + 1)
  }

  if (requireDFA) {
    if (transitions.some((t) => t.symbol === 'ε')) {
      errors.push('DFA cannot contain ε-transitions.')
    }
    const nonEps = alpha.filter((s) => s !== 'ε')
    for (const s of auto.states) {
      for (const sym of nonEps) {
        const cnt = seen.get(`${s}__${sym}`) || 0
        if (cnt === 0) errors.push(`DFA missing transition δ(${s}, ${sym}).`)
        if (cnt > 1) errors.push(`DFA has duplicate transitions for δ(${s}, ${sym}).`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

function normalizeAndVerifyExamples(auto, acceptedRaw = [], rejectedRaw = []) {
  const verifiedAcc = []
  const verifiedRej = []
  let mismatches = 0

  for (const item of acceptedRaw) {
    const s = typeof item === 'string' ? item : item?.str
    if (s == null) continue
    const sim = simulateAutomatonBackend(auto, s)
    if (sim.accepted) {
      verifiedAcc.push({ str: normalizeStr(s) || 'ε', trace: sim.trace })
    } else {
      mismatches++
    }
  }
  for (const item of rejectedRaw) {
    const s = typeof item === 'string' ? item : item?.str
    if (s == null) continue
    const sim = simulateAutomatonBackend(auto, s)
    if (!sim.accepted) {
      verifiedRej.push({ str: normalizeStr(s) || 'ε', trace: sim.trace })
    } else {
      mismatches++
    }
  }

  return { verifiedAcc, verifiedRej, mismatches, totalChecked: acceptedRaw.length + rejectedRaw.length }
}

export function validateAndNormalizeAISolution(parsed, originalQuery, topicId, topicLabel) {
  const cleanQuery = (originalQuery || '').trim()
  if (!parsed || typeof parsed !== 'object' || !parsed.solution) {
    return { valid: false, reason: 'AI response did not contain a structured solution.' }
  }

  if (parsed.ambiguous === true) {
    return {
      valid: false,
      ambiguous: true,
      reason: parsed.ambiguityNote || 'The question appears ambiguous or missing required details.',
    }
  }

  const sol = parsed.solution
  const expectedAlpha = extractExpectedAlphabetFromQuery(cleanQuery)

  const normalizeAuto = (auto, requireDFA) => {
    if (!auto) return null
    const states = Array.isArray(auto.states) ? auto.states : []
    const alphabet = Array.isArray(auto.alphabet) && auto.alphabet.length ? auto.alphabet : (expectedAlpha || ['0', '1'])
    const trapStates = Array.isArray(auto.trapStates) ? auto.trapStates : []
    const finalStates = Array.isArray(auto.finalStates) ? auto.finalStates : []
    const transitions = Array.isArray(auto.transitions) ? auto.transitions : []
    const startState = auto.startState || states[0] || 'q0'
    const normalized = {
      ...auto,
      states,
      alphabet,
      startState,
      finalStates,
      trapStates,
      transitions,
      layout: auto.layout?.positions ? auto.layout : computeLayout(states, trapStates),
      formalDef: auto.formalDef || {
        Q: `{${states.join(', ')}}`,
        Sigma: `{${alphabet.join(', ')}}`,
        q0: startState,
        F: `{${finalStates.join(', ')}}`,
        delta: transitions.map((t) => [t.from, t.symbol, t.to]),
      },
    }
    const check = validateAutomatonNode(normalized, { requireDFA, expectedAlpha })
    return { normalized, check }
  }

  // Validate by solution type
  const solType = sol.type || 'automaton'

  if (solType === 'automaton') {
    const isDFA = topicId === 'dfa' || String(sol.label).toUpperCase() === 'DFA'
    const { normalized, check } = normalizeAuto(sol, isDFA)
    if (!check.valid) {
      return { valid: false, reason: check.errors.join(' ') }
    }
    const ex = normalizeAndVerifyExamples(normalized, sol.acceptedStrings || [], sol.rejectedStrings || [])
    if (ex.totalChecked > 0 && ex.mismatches > ex.totalChecked / 2) {
      return { valid: false, reason: 'Generated automaton failed verification against its own example strings.' }
    }
    return {
      valid: true,
      problem: {
        id: `ai_${topicId}_${Date.now()}`,
        difficulty: 'Custom',
        title: parsed.title || `${topicLabel}: ${cleanQuery}`,
        question: cleanQuery,
        solution: {
          ...normalized,
          type: 'automaton',
          label: sol.label || topicLabel,
          explanation: Array.isArray(sol.explanation) ? sol.explanation : [],
          acceptedStrings: ex.verifiedAcc.length ? ex.verifiedAcc : (sol.acceptedStrings || []),
          rejectedStrings: ex.verifiedRej.length ? ex.verifiedRej : (sol.rejectedStrings || []),
          keyTakeaway: sol.keyTakeaway || '',
        },
      },
    }
  }

  if (solType === 'regex') {
    if (!sol.expression || !sol.language) {
      return { valid: false, reason: 'Regex solution missing expression or language description.' }
    }
    let eqDFA = sol.equivalentDFA
    if (eqDFA && Array.isArray(eqDFA.states) && eqDFA.states.length > 0) {
      const { normalized, check } = normalizeAuto(eqDFA, true)
      if (!check.valid) {
        return { valid: false, reason: `Equivalent DFA invalid: ${check.errors.join(' ')}` }
      }
      eqDFA = normalized
    }
    return {
      valid: true,
      problem: {
        id: `ai_${topicId}_${Date.now()}`,
        difficulty: 'Custom',
        title: parsed.title || `Regular Expression: ${cleanQuery}`,
        question: cleanQuery,
        solution: {
          ...sol,
          type: 'regex',
          equivalentDFA: eqDFA || null,
          acceptedStrings: Array.isArray(sol.acceptedStrings) ? sol.acceptedStrings : [],
          rejectedStrings: Array.isArray(sol.rejectedStrings) ? sol.rejectedStrings : [],
          keyTakeaway: sol.keyTakeaway || '',
        },
      },
    }
  }

  if (solType === 'conversion') {
    const origRes = normalizeAuto(sol.original, topicId === 'dfa2nfa')
    const targetRes = normalizeAuto(sol.result, topicId === 'nfa2dfa' || topicId === 'enfa2dfa')
    if (!origRes?.check?.valid || !targetRes?.check?.valid) {
      const errs = [...(origRes?.check?.errors || []), ...(targetRes?.check?.errors || [])]
      return { valid: false, reason: `Conversion automaton validation failed: ${errs.join(' ')}` }
    }
    return {
      valid: true,
      problem: {
        id: `ai_${topicId}_${Date.now()}`,
        difficulty: 'Custom',
        title: parsed.title || `${topicLabel}: ${cleanQuery}`,
        question: cleanQuery,
        solution: {
          ...sol,
          type: 'conversion',
          original: origRes.normalized,
          result: targetRes.normalized,
          steps: Array.isArray(sol.steps) ? sol.steps : [],
          keyTakeaway: sol.keyTakeaway || '',
        },
      },
    }
  }

  if (solType === 'minimization') {
    const origRes = normalizeAuto(sol.original, true)
    const minRes = normalizeAuto(sol.minimized, true)
    if (!origRes?.check?.valid || !minRes?.check?.valid) {
      const errs = [...(origRes?.check?.errors || []), ...(minRes?.check?.errors || [])]
      return { valid: false, reason: `Minimization DFA validation failed: ${errs.join(' ')}` }
    }
    return {
      valid: true,
      problem: {
        id: `ai_${topicId}_${Date.now()}`,
        difficulty: 'Custom',
        title: parsed.title || `${topicLabel}: ${cleanQuery}`,
        question: cleanQuery,
        solution: {
          ...sol,
          type: 'minimization',
          original: origRes.normalized,
          minimized: minRes.normalized,
          steps: Array.isArray(sol.steps) ? sol.steps : [],
          keyTakeaway: sol.keyTakeaway || '',
        },
      },
    }
  }

  // pumping_lemma / diagram2table / other structured response
  return {
    valid: true,
    problem: {
      id: `ai_${topicId}_${Date.now()}`,
      difficulty: 'Custom',
      title: parsed.title || `${topicLabel}: ${cleanQuery}`,
      question: cleanQuery,
      solution: sol,
    },
  }
}
