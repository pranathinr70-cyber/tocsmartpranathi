// automataEngine.js — General mathematical automata engine for TOC Smart Lab
// Supports: DFA/NFA/ε-NFA simulation, validation, DFA algebra (complement, product, minimize),
// Thompson regex → ε-NFA compiler, ε-elimination, subset construction, and SVG auto-layout.

// ─── 1. Layout Helpers ────────────────────────────────────────────────────────

export function computeDiagramLayout(states, startState = null, trapStates = []) {
  const trapSet = new Set(trapStates || [])
  const mainStates = states.filter((s) => !trapSet.has(s))
  const traps = states.filter((s) => trapSet.has(s))

  if (mainStates.length === 0 && traps.length > 0) {
    mainStates.push(...traps)
    traps.length = 0
  }

  const positions = {}
  const n = mainStates.length

  if (n <= 5) {
    const W = Math.max(560, n * 155 + 80)
    const padL = 115
    const padR = 95
    const gap = n > 1 ? (W - padL - padR) / (n - 1) : 0
    const mainY = traps.length > 0 ? 130 : 145

    mainStates.forEach((s, i) => {
      positions[s] = {
        x: Math.round(n === 1 ? W / 2 : padL + i * gap),
        y: mainY,
        selfLoopDir: 'top',
      }
    })

    if (traps.length > 0) {
      const trapY = 285
      traps.forEach((t, ti) => {
        const tx = traps.length === 1
          ? Math.round(W / 2)
          : Math.round(padL + ti * ((W - padL - padR) / Math.max(1, traps.length - 1)))
        positions[t] = { x: tx, y: trapY, selfLoopDir: 'bottom' }
      })
      return { viewBox: `0 0 ${W} 400`, positions }
    }

    return { viewBox: `0 0 ${W} 270`, positions }
  }

  // 2-row grid for 6+ main states (e.g. 6..12 states)
  const cols = Math.ceil(n / 2)
  const W = Math.max(660, cols * 160 + 100)
  const padL = 120
  const padR = 100
  const gapX = cols > 1 ? (W - padL - padR) / (cols - 1) : 0
  const row1Y = 125
  const row2Y = 290

  mainStates.forEach((s, i) => {
    const row = i < cols ? 0 : 1
    const col = row === 0 ? i : i - cols
    positions[s] = {
      x: Math.round(padL + col * gapX),
      y: row === 0 ? row1Y : row2Y,
      selfLoopDir: row === 0 ? 'top' : 'bottom',
    }
  })

  if (traps.length > 0) {
    const trapY = 430
    traps.forEach((t, ti) => {
      positions[t] = {
        x: Math.round(W / 2 + ti * 130 - ((traps.length - 1) * 65)),
        y: trapY,
        selfLoopDir: 'bottom',
      }
    })
    return { viewBox: `0 0 ${W} 540`, positions }
  }

  return { viewBox: `0 0 ${W} 415`, positions }
}

// ─── 2. Automaton Simulator & Structural Validator ────────────────────────────

export function normalizeTestString(s) {
  if (s == null) return ''
  const t = String(s).trim()
  return (t === 'ε' || t === 'epsilon' || t === 'λ') ? '' : t
}

export function simulateAutomaton(automaton, rawStr) {
  if (!automaton || !Array.isArray(automaton.states) || !automaton.startState) {
    return { accepted: false, trace: 'Invalid automaton', statesReached: [], valid: false }
  }

  const str = normalizeTestString(rawStr)
  const statesSet = new Set(automaton.states)
  const finalSet = new Set(automaton.finalStates || [])
  const transitions = automaton.transitions || []

  if (!statesSet.has(automaton.startState)) {
    return { accepted: false, trace: 'Missing start state', statesReached: [], valid: false }
  }

  const hasEpsilon =
    automaton.label?.includes('ε') ||
    transitions.some((t) => t.symbol === 'ε' || t.symbol === 'e_eps')

  // Detect whether transitions have nondeterminism
  const transCount = new Map()
  let isNFA = hasEpsilon
  for (const t of transitions) {
    const key = `${t.from}__${t.symbol}`
    const prev = transCount.get(key) || 0
    transCount.set(key, prev + 1)
    if (prev >= 1) isNFA = true
  }

  const epsClosure = (stateList) => {
    const closure = new Set(stateList)
    if (!hasEpsilon) return closure
    const queue = [...closure]
    while (queue.length > 0) {
      const cur = queue.shift()
      for (const t of transitions) {
        if (t.from === cur && t.symbol === 'ε' && statesSet.has(t.to) && !closure.has(t.to)) {
          closure.add(t.to)
          queue.push(t.to)
        }
      }
    }
    return closure
  }

  if (!isNFA) {
    let curr = automaton.startState
    const path = [curr]
    for (let i = 0; i < str.length; i++) {
      const ch = str[i]
      const tr = transitions.find((t) => t.from === curr && t.symbol === ch)
      if (!tr || !statesSet.has(tr.to)) {
        return {
          accepted: false,
          trace: `${path.join(' → ')} (no transition on '${ch}') ✗`,
          statesReached: [],
          valid: true,
          stuck: true,
        }
      }
      curr = tr.to
      path.push(`(${ch})→ ${curr}`)
    }
    const accepted = finalSet.has(curr)
    // Format compact trace: q0 →⁰ q1 →¹ q2 ✓
    const compactParts = [automaton.startState]
    let stepCurr = automaton.startState
    for (let i = 0; i < str.length; i++) {
      const ch = str[i]
      const tr = transitions.find((t) => t.from === stepCurr && t.symbol === ch)
      stepCurr = tr.to
      compactParts.push(`—${ch}→ ${stepCurr}`)
    }
    return {
      accepted,
      trace: `${compactParts.join(' ')} ${accepted ? '✓' : '✗'}`,
      statesReached: [curr],
      finalState: curr,
      valid: true,
      stuck: false,
    }
  }

  // NFA / ε-NFA simulation
  let current = epsClosure([automaton.startState])
  const steps = [`{${[...current].join(',')}}`]
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    const next = new Set()
    for (const st of current) {
      for (const t of transitions) {
        if (t.from === st && t.symbol === ch && statesSet.has(t.to)) {
          next.add(t.to)
        }
      }
    }
    current = epsClosure(next)
    steps.push(`—${ch}→ ${current.size ? `{${[...current].join(',')}}` : '∅'}`)
    if (current.size === 0) break
  }

  const reached = [...current]
  const accepted = reached.some((s) => finalSet.has(s))
  return {
    accepted,
    trace: `${steps.join(' ')} ${accepted ? '✓' : '✗'}`,
    statesReached: reached,
    valid: true,
    stuck: reached.length === 0,
  }
}

export function validateAutomaton(automaton, { requireCompleteDFA = false } = {}) {
  const errors = []
  if (!automaton || typeof automaton !== 'object') {
    return { valid: false, errors: ['Automaton object is missing.'] }
  }

  const { states = [], alphabet = [], startState, finalStates = [], transitions = [] } = automaton
  if (!Array.isArray(states) || states.length === 0) {
    errors.push('Automaton has no states.')
  }
  const stateSet = new Set(states)

  if (!startState || !stateSet.has(startState)) {
    errors.push(`Start state "${startState}" is missing or not in Q.`)
  }
  for (const f of finalStates) {
    if (!stateSet.has(f)) {
      errors.push(`Final state "${f}" is not in Q.`)
    }
  }

  const baseAlpha = alphabet.filter((s) => s !== 'ε')
  const alphaSet = new Set([...baseAlpha, 'ε'])
  const seenPairs = new Map()

  for (const t of transitions) {
    if (!stateSet.has(t.from)) errors.push(`Transition source "${t.from}" is not in Q.`)
    if (!stateSet.has(t.to)) errors.push(`Transition target "${t.to}" is not in Q.`)
    if (!alphaSet.has(t.symbol)) {
      errors.push(`Transition symbol "${t.symbol}" is not in Σ.`)
    }
    const key = `${t.from}__${t.symbol}`
    seenPairs.set(key, (seenPairs.get(key) || 0) + 1)
  }

  if (requireCompleteDFA) {
    if (transitions.some((t) => t.symbol === 'ε')) {
      errors.push('DFA must not contain ε-transitions.')
    }
    for (const s of states) {
      for (const sym of baseAlpha) {
        const cnt = seenPairs.get(`${s}__${sym}`) || 0
        if (cnt === 0) errors.push(`DFA missing transition δ(${s}, ${sym}).`)
        if (cnt > 1) errors.push(`DFA has nondeterministic (${cnt}) transitions for δ(${s}, ${sym}).`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

export function generateVerifiedExamples(automaton, seedAccepted = [], seedRejected = [], limit = 4) {
  const alpha = (automaton.alphabet || []).filter((s) => s !== 'ε')
  const candidates = []
  const seen = new Set()

  const addCand = (raw) => {
    const norm = normalizeTestString(raw)
    if (!seen.has(norm)) {
      seen.add(norm)
      candidates.push(norm)
    }
  }

  seedAccepted.forEach(addCand)
  seedRejected.forEach(addCand)
  addCand('')

  // BFS strings up to length 5 (capped at 180 candidates for speed)
  if (alpha.length > 0) {
    const queue = ['']
    while (queue.length > 0 && candidates.length < 180) {
      const cur = queue.shift()
      if (cur.length >= 5) continue
      for (const sym of alpha) {
        const next = cur + sym
        addCand(next)
        queue.push(next)
        if (candidates.length >= 180) break
      }
    }
  }

  const acceptedStrings = []
  const rejectedStrings = []

  for (const cand of candidates) {
    const sim = simulateAutomaton(automaton, cand)
    if (!sim.valid) continue
    const entry = { str: cand === '' ? 'ε' : cand, trace: sim.trace }
    if (sim.accepted && acceptedStrings.length < limit) {
      acceptedStrings.push(entry)
    } else if (!sim.accepted && rejectedStrings.length < limit) {
      rejectedStrings.push(entry)
    }
    if (acceptedStrings.length >= limit && rejectedStrings.length >= limit) break
  }

  return { acceptedStrings, rejectedStrings }
}

export function buildFormalDef(automaton, isNFA = false) {
  const alpha = automaton.alphabet || []
  const nonEpsAlpha = alpha.filter((s) => s !== 'ε')
  let delta = []

  if (!isNFA) {
    delta = (automaton.transitions || []).map((t) => [t.from, t.symbol, t.to])
  } else {
    const symbols = automaton.transitions?.some((t) => t.symbol === 'ε')
      ? [...nonEpsAlpha, 'ε']
      : nonEpsAlpha
    for (const s of automaton.states || []) {
      for (const sym of symbols) {
        const targets = [...new Set(
          (automaton.transitions || [])
            .filter((t) => t.from === s && t.symbol === sym)
            .map((t) => t.to)
        )]
        delta.push([s, sym, targets.length ? `{${targets.join(', ')}}` : '∅'])
      }
    }
  }

  return {
    Q: `{${(automaton.states || []).join(', ')}}`,
    Sigma: automaton.transitions?.some((t) => t.symbol === 'ε') && !alpha.includes('ε')
      ? `{${alpha.join(', ')}} ∪ {ε}`
      : `{${alpha.join(', ')}}`,
    q0: automaton.startState || 'q0',
    F: `{${(automaton.finalStates || []).join(', ')}}`,
    delta,
  }
}

export function finalizeAutomaton(automaton, { seedAccepted = [], seedRejected = [], isNFA = false } = {}) {
  const states = automaton.states || []
  const finalSet = new Set(automaton.finalStates || [])

  // Detect trap states automatically if not explicitly supplied:
  // a non-final state whose all outgoing transitions go only to itself
  let trapStates = Array.isArray(automaton.trapStates) ? [...automaton.trapStates] : []
  if (!isNFA && trapStates.length === 0) {
    const alpha = (automaton.alphabet || []).filter((s) => s !== 'ε')
    trapStates = states.filter((s) => {
      if (finalSet.has(s) || s === automaton.startState) return false
      const out = (automaton.transitions || []).filter((t) => t.from === s)
      return alpha.length > 0 && out.length >= alpha.length && out.every((t) => t.to === s)
    })
  }

  const layout = automaton.layout || computeDiagramLayout(states, automaton.startState, trapStates)
  const formalDef = automaton.formalDef || buildFormalDef(automaton, isNFA)
  const { acceptedStrings, rejectedStrings } = generateVerifiedExamples(
    automaton,
    seedAccepted,
    seedRejected
  )

  return {
    ...automaton,
    trapStates,
    layout,
    formalDef,
    acceptedStrings: automaton.acceptedStrings?.length ? automaton.acceptedStrings : acceptedStrings,
    rejectedStrings: automaton.rejectedStrings?.length ? automaton.rejectedStrings : rejectedStrings,
  }
}

// ─── 3. DFA Construction Primitives & Algebra ─────────────────────────────────

export function completeDFA(dfa) {
  const alpha = (dfa.alphabet || []).filter((s) => s !== 'ε')
  const states = [...dfa.states]
  const transitions = [...dfa.transitions]
  let needTrap = false

  for (const s of dfa.states) {
    for (const sym of alpha) {
      if (!transitions.some((t) => t.from === s && t.symbol === sym)) {
        needTrap = true
      }
    }
  }

  if (!needTrap) return dfa

  const trapName = states.includes('trap') ? 'q_trap' : 'trap'
  states.push(trapName)
  for (const s of dfa.states) {
    for (const sym of alpha) {
      if (!transitions.some((t) => t.from === s && t.symbol === sym)) {
        transitions.push({ from: s, to: trapName, symbol: sym })
      }
    }
  }
  for (const sym of alpha) {
    transitions.push({ from: trapName, to: trapName, symbol: sym })
  }

  return {
    ...dfa,
    states,
    transitions,
    trapStates: [...new Set([...(dfa.trapStates || []), trapName])],
  }
}

export function complementDFA(dfa) {
  const complete = completeDFA(dfa)
  const oldFinals = new Set(complete.finalStates || [])
  const newFinals = complete.states.filter((s) => !oldFinals.has(s))

  // Recompute trap states: non-final states that self-loop on all symbols
  const alpha = (complete.alphabet || []).filter((s) => s !== 'ε')
  const newTraps = complete.states.filter((s) => {
    if (newFinals.includes(s) || s === complete.startState) return false
    return alpha.every((sym) => {
      const tr = complete.transitions.find((t) => t.from === s && t.symbol === sym)
      return tr && tr.to === s
    })
  })

  return {
    ...complete,
    finalStates: newFinals,
    trapStates: newTraps,
    stateDescriptions: complete.stateDescriptions,
  }
}

export function productDFA(dfa1Raw, dfa2Raw, mode = 'and') {
  const dfa1 = completeDFA(dfa1Raw)
  const dfa2 = completeDFA(dfa2Raw)
  const alpha = [...new Set([...(dfa1.alphabet || []), ...(dfa2.alphabet || [])])].filter((s) => s !== 'ε')

  const lookup1 = new Map(dfa1.transitions.map((t) => [`${t.from}__${t.symbol}`, t.to]))
  const lookup2 = new Map(dfa2.transitions.map((t) => [`${t.from}__${t.symbol}`, t.to]))
  const f1 = new Set(dfa1.finalStates || [])
  const f2 = new Set(dfa2.finalStates || [])

  const startKey = `${dfa1.startState}::${dfa2.startState}`
  const nameMap = new Map([[startKey, 'q0']])
  const pairMap = new Map([[startKey, [dfa1.startState, dfa2.startState]]])
  const queue = [startKey]
  const transitions = []
  let idx = 1

  while (queue.length > 0) {
    const key = queue.shift()
    const [s1, s2] = pairMap.get(key)
    const fromName = nameMap.get(key)

    for (const sym of alpha) {
      const n1 = lookup1.get(`${s1}__${sym}`) ?? s1
      const n2 = lookup2.get(`${s2}__${sym}`) ?? s2
      const nextKey = `${n1}::${n2}`
      if (!nameMap.has(nextKey)) {
        nameMap.set(nextKey, `q${idx++}`)
        pairMap.set(nextKey, [n1, n2])
        queue.push(nextKey)
      }
      transitions.push({ from: fromName, to: nameMap.get(nextKey), symbol: sym })
    }
  }

  const states = []
  const finalStates = []
  const stateDescriptions = {}

  for (const [key, name] of nameMap.entries()) {
    states.push(name)
    const [s1, s2] = pairMap.get(key)
    const in1 = f1.has(s1)
    const in2 = f2.has(s2)
    const isFinal = mode === 'or' ? (in1 || in2) : (in1 && in2)
    if (isFinal) finalStates.push(name)

    const d1 = dfa1.stateDescriptions?.[s1] || s1
    const d2 = dfa2.stateDescriptions?.[s2] || s2
    stateDescriptions[name] = `(${s1}, ${s2}): [${d1}] ${mode === 'or' ? 'OR' : 'AND'} [${d2}]`
  }

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet: alpha,
    startState: 'q0',
    finalStates,
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function minimizeDFA(dfaRaw) {
  const dfa = completeDFA(dfaRaw)
  const alpha = (dfa.alphabet || []).filter((s) => s !== 'ε')
  const lookup = new Map(dfa.transitions.map((t) => [`${t.from}__${t.symbol}`, t.to]))

  // Step 1: Reachable states via BFS
  const reachable = []
  const visited = new Set([dfa.startState])
  const queue = [dfa.startState]
  while (queue.length > 0) {
    const cur = queue.shift()
    reachable.push(cur)
    for (const sym of alpha) {
      const nxt = lookup.get(`${cur}__${sym}`)
      if (nxt && !visited.has(nxt)) {
        visited.add(nxt)
        queue.push(nxt)
      }
    }
  }

  const unreachable = dfa.states.filter((s) => !visited.has(s))
  const finalSet = new Set(dfa.finalStates || [])

  // Step 2: Initial partition P0
  const finals = reachable.filter((s) => finalSet.has(s))
  const nonFinals = reachable.filter((s) => !finalSet.has(s))
  let partitions = []
  if (nonFinals.length > 0) partitions.push(nonFinals)
  if (finals.length > 0) partitions.push(finals)

  const steps = [
    {
      stepNum: 1,
      title: 'Identify & Remove Unreachable States',
      description: unreachable.length === 0
        ? `All ${reachable.length} states {${reachable.join(', ')}} are reachable from start state ${dfa.startState}.`
        : `Reachable states from ${dfa.startState}: {${reachable.join(', ')}}. Removed unreachable states: {${unreachable.join(', ')}}.`,
    },
    {
      stepNum: 2,
      title: 'Initial 0-Equivalence Partition (Π₀: Non-Final vs Final)',
      description: 'Separate accepting states F from non-accepting states Q \\ F.',
      content: {
        partitions: [
          ...(nonFinals.length ? [{ label: 'Non-Final (Q \\ F)', states: nonFinals, color: 'royal' }] : []),
          ...(finals.length ? [{ label: 'Final (F)', states: finals, color: 'green' }] : []),
        ],
      },
    },
  ]

  // Step 3: Partition refinement
  const getGroupIdx = (parts, st) => parts.findIndex((g) => g.includes(st))
  let round = 1
  while (true) {
    const nextPartitions = []
    for (const group of partitions) {
      const buckets = new Map()
      for (const st of group) {
        const sig = alpha.map((sym) => getGroupIdx(partitions, lookup.get(`${st}__${sym}`))).join(',')
        if (!buckets.has(sig)) buckets.set(sig, [])
        buckets.get(sig).push(st)
      }
      for (const sub of buckets.values()) nextPartitions.push(sub)
    }

    if (nextPartitions.length === partitions.length) break
    steps.push({
      stepNum: steps.length + 1,
      title: `${round}-Equivalence Partition (Π${round})`,
      description: `Refined groups by checking transition targets on {${alpha.join(', ')}}: ${nextPartitions.map((g) => `{${g.join(', ')}}`).join(' | ')}`,
    })
    partitions = nextPartitions
    round++
  }

  // Build minimized DFA
  const classNames = partitions.map((g, i) => (g.length > 1 ? `[${g.join(',')}]` : g[0]))
  // Ensure start state group comes first or keep readable names
  const startGroupIdx = getGroupIdx(partitions, dfa.startState)
  const minStates = [...classNames]
  const minTransitions = []
  const minFinals = []

  partitions.forEach((group, gi) => {
    const rep = group[0]
    const fromName = classNames[gi]
    if (finalSet.has(rep)) minFinals.push(fromName)
    for (const sym of alpha) {
      const tgt = lookup.get(`${rep}__${sym}`)
      const tgtIdx = getGroupIdx(partitions, tgt)
      minTransitions.push({ from: fromName, to: classNames[tgtIdx], symbol: sym })
    }
  })

  steps.push({
    stepNum: steps.length + 1,
    title: 'Converged Equivalence Classes & Quotient DFA',
    description: `Partition stabilized with ${minStates.length} minimal equivalence classes (reduced from ${dfa.states.length} original states).`,
    content: {
      classes: partitions,
      labels: partitions.map((g, i) => `${classNames[i]}${finalSet.has(g[0]) ? ' (Final)' : ''}${i === startGroupIdx ? ' (Start)' : ''}`),
    },
  })

  const minTrap = minStates.filter((s) => {
    if (minFinals.includes(s) || s === classNames[startGroupIdx]) return false
    return alpha.every((sym) => minTransitions.find((t) => t.from === s && t.symbol === sym)?.to === s)
  })

  const minimized = finalizeAutomaton({
    label: 'Minimal DFA',
    states: minStates,
    alphabet: alpha,
    startState: classNames[startGroupIdx],
    finalStates: minFinals,
    trapStates: minTrap,
    transitions: minTransitions,
  })

  return { minimized, steps, originalReachable: reachable, unreachable }
}

// ─── 4. Specific DFA Language Builders ────────────────────────────────────────

export function buildPrefixDFA(prefix, alphabet) {
  const K = prefix.length
  const states = []
  for (let i = 0; i <= K; i++) states.push(`q${i}`)
  states.push('trap')

  const transitions = []
  const stateDescriptions = {
    q0: `Initial state (0 symbols of prefix "${prefix}" matched)`,
    trap: `Dead/trap state (prefix "${prefix}" violated)`,
  }

  for (let i = 0; i < K; i++) {
    const expected = prefix[i]
    transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: expected })
    alphabet.filter((s) => s !== expected).forEach((s) => {
      transitions.push({ from: `q${i}`, to: 'trap', symbol: s })
    })
    stateDescriptions[`q${i + 1}`] = i + 1 === K
      ? `Accept state: prefix "${prefix}" matched`
      : `Matched prefix "${prefix.slice(0, i + 1)}" (${i + 1}/${K} chars)`
  }

  alphabet.forEach((s) => {
    transitions.push({ from: `q${K}`, to: `q${K}`, symbol: s })
    transitions.push({ from: 'trap', to: 'trap', symbol: s })
  })

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: [`q${K}`],
    trapStates: ['trap'],
    transitions,
    stateDescriptions,
  }
}

export function buildSuffixDFA(suffix, alphabet) {
  const K = suffix.length
  const states = Array.from({ length: K + 1 }, (_, i) => `q${i}`)
  const transitions = []
  const stateDescriptions = {
    q0: `Initial state (0-character overlap with suffix "${suffix}")`,
  }

  for (let i = 0; i <= K; i++) {
    if (i > 0) {
      stateDescriptions[`q${i}`] = i === K
        ? `Accept state: recent characters match suffix "${suffix}"`
        : `Recent characters match "${suffix.slice(0, i)}"`
    }
    const currentPrefix = suffix.slice(0, i)
    alphabet.forEach((sym) => {
      const candidate = currentPrefix + sym
      let nextIdx = 0
      for (let j = Math.min(K, candidate.length); j >= 1; j--) {
        if (candidate.endsWith(suffix.slice(0, j))) {
          nextIdx = j
          break
        }
      }
      transitions.push({ from: `q${i}`, to: `q${nextIdx}`, symbol: sym })
    })
  }

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: [`q${K}`],
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function buildSubstringDFA(pattern, alphabet) {
  const K = pattern.length
  const states = Array.from({ length: K + 1 }, (_, i) => `q${i}`)
  const transitions = []
  const stateDescriptions = {
    q0: `Initial state (0 characters of "${pattern}" matched)`,
  }

  for (let i = 0; i < K; i++) {
    if (i > 0) {
      stateDescriptions[`q${i}`] = `Matched prefix "${pattern.slice(0, i)}" of target "${pattern}"`
    }
    const currentPrefix = pattern.slice(0, i)
    alphabet.forEach((sym) => {
      const candidate = currentPrefix + sym
      let nextIdx = 0
      for (let j = Math.min(K, candidate.length); j >= 1; j--) {
        if (candidate.endsWith(pattern.slice(0, j))) {
          nextIdx = j
          break
        }
      }
      transitions.push({ from: `q${i}`, to: `q${nextIdx}`, symbol: sym })
    })
  }

  stateDescriptions[`q${K}`] = `Absorbing accept state: substring "${pattern}" found`
  alphabet.forEach((sym) => {
    transitions.push({ from: `q${K}`, to: `q${K}`, symbol: sym })
  })

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: [`q${K}`],
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function buildParityDFA(sym, isEven, alphabet) {
  const states = ['q0', 'q1']
  const finalState = isEven ? 'q0' : 'q1'
  const otherSyms = alphabet.filter((s) => s !== sym)
  const transitions = [
    { from: 'q0', to: 'q1', symbol: sym },
    { from: 'q1', to: 'q0', symbol: sym },
  ]
  otherSyms.forEach((s) => {
    transitions.push({ from: 'q0', to: 'q0', symbol: s })
    transitions.push({ from: 'q1', to: 'q1', symbol: s })
  })

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: [finalState],
    trapStates: [],
    transitions,
    stateDescriptions: {
      q0: `Even count of "${sym}"${isEven ? ' (Accept)' : ''}`,
      q1: `Odd count of "${sym}"${!isEven ? ' (Accept)' : ''}`,
    },
  }
}

export function buildSymbolCountDFA(sym, mode, K, alphabet) {
  const states = []
  const transitions = []
  const others = alphabet.filter((s) => s !== sym)
  const stateDescriptions = {}

  if (mode === 'atleast') {
    for (let i = 0; i <= K; i++) {
      states.push(`q${i}`)
      stateDescriptions[`q${i}`] = i === K
        ? `At least ${K} "${sym}"s seen (Accept)`
        : `Exactly ${i} "${sym}"${i === 1 ? '' : 's'} seen`
    }
    for (let i = 0; i < K; i++) {
      transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: sym })
      others.forEach((s) => transitions.push({ from: `q${i}`, to: `q${i}`, symbol: s }))
    }
    alphabet.forEach((s) => transitions.push({ from: `q${K}`, to: `q${K}`, symbol: s }))

    return {
      type: 'automaton',
      label: 'DFA',
      states,
      alphabet,
      startState: 'q0',
      finalStates: [`q${K}`],
      trapStates: [],
      transitions,
      stateDescriptions,
    }
  }

  for (let i = 0; i <= K; i++) {
    states.push(`q${i}`)
    stateDescriptions[`q${i}`] = `Exactly ${i} "${sym}"${i === 1 ? '' : 's'} seen`
  }
  states.push('trap')
  stateDescriptions.trap = `More than ${K} "${sym}"s seen (Trap)`

  for (let i = 0; i < K; i++) {
    transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: sym })
    others.forEach((s) => transitions.push({ from: `q${i}`, to: `q${i}`, symbol: s }))
  }
  transitions.push({ from: `q${K}`, to: 'trap', symbol: sym })
  others.forEach((s) => transitions.push({ from: `q${K}`, to: `q${K}`, symbol: s }))
  alphabet.forEach((s) => transitions.push({ from: 'trap', to: 'trap', symbol: s }))

  const finalStates = mode === 'atmost' ? states.slice(0, K + 1) : [`q${K}`]
  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates,
    trapStates: ['trap'],
    transitions,
    stateDescriptions,
  }
}

export function buildSymbolCountModDFA(sym, mod, rem, alphabet) {
  const states = Array.from({ length: mod }, (_, i) => `q${i}`)
  const others = alphabet.filter((s) => s !== sym)
  const transitions = []
  const stateDescriptions = {}

  for (let i = 0; i < mod; i++) {
    stateDescriptions[`q${i}`] = `Count of "${sym}" ≡ ${i} (mod ${mod})${i === rem ? ' (Accept)' : ''}`
    transitions.push({ from: `q${i}`, to: `q${(i + 1) % mod}`, symbol: sym })
    others.forEach((s) => transitions.push({ from: `q${i}`, to: `q${i}`, symbol: s }))
  }

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: [`q${rem}`],
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function buildLengthDFA(mode, N, alphabet) {
  if (mode === 'divisible') {
    const states = Array.from({ length: N }, (_, i) => `q${i}`)
    const transitions = []
    const stateDescriptions = {}
    states.forEach((s, i) => {
      stateDescriptions[s] = `|w| mod ${N} = ${i}${i === 0 ? ' (Accept)' : ''}`
      const next = `q${(i + 1) % N}`
      alphabet.forEach((sym) => transitions.push({ from: s, to: next, symbol: sym }))
    })
    return {
      type: 'automaton',
      label: 'DFA',
      states,
      alphabet,
      startState: 'q0',
      finalStates: ['q0'],
      trapStates: [],
      transitions,
      stateDescriptions,
    }
  }

  if (mode === 'atleast') {
    const states = Array.from({ length: N + 1 }, (_, i) => `q${i}`)
    const transitions = []
    const stateDescriptions = {}
    for (let i = 0; i < N; i++) {
      stateDescriptions[`q${i}`] = `Length = ${i} (< ${N})`
      alphabet.forEach((sym) => transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: sym }))
    }
    stateDescriptions[`q${N}`] = `Length ≥ ${N} (Accept)`
    alphabet.forEach((sym) => transitions.push({ from: `q${N}`, to: `q${N}`, symbol: sym }))
    return {
      type: 'automaton',
      label: 'DFA',
      states,
      alphabet,
      startState: 'q0',
      finalStates: [`q${N}`],
      trapStates: [],
      transitions,
      stateDescriptions,
    }
  }

  // 'atmost' or 'exactly'
  const states = Array.from({ length: N + 1 }, (_, i) => `q${i}`)
  states.push('trap')
  const transitions = []
  const stateDescriptions = {}
  for (let i = 0; i < N; i++) {
    stateDescriptions[`q${i}`] = `Length = ${i}`
    alphabet.forEach((sym) => transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: sym }))
  }
  stateDescriptions[`q${N}`] = `Length = ${N}`
  stateDescriptions.trap = `Length > ${N} (Trap)`
  alphabet.forEach((sym) => {
    transitions.push({ from: `q${N}`, to: 'trap', symbol: sym })
    transitions.push({ from: 'trap', to: 'trap', symbol: sym })
  })
  const finalStates = mode === 'atmost' ? states.slice(0, N + 1) : [`q${N}`]
  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates,
    trapStates: ['trap'],
    transitions,
    stateDescriptions,
  }
}

export function buildBinaryDivisibleDFA(K, alphabet = ['0', '1'], { requireNonEmpty = false, remainder = 0 } = {}) {
  const states = requireNonEmpty ? ['q_start'] : []
  for (let r = 0; r < K; r++) states.push(`q${r}`)

  const transitions = []
  const stateDescriptions = {}

  if (requireNonEmpty) {
    stateDescriptions.q_start = 'Initial state (empty string ε; at least 1 bit required)'
    transitions.push({ from: 'q_start', to: 'q0', symbol: '0' })
    transitions.push({ from: 'q_start', to: `q${1 % K}`, symbol: '1' })
  }

  for (let r = 0; r < K; r++) {
    stateDescriptions[`q${r}`] = `Binary value mod ${K} = ${r}${r === remainder ? ' (Accept)' : ''}`
    transitions.push({ from: `q${r}`, to: `q${(2 * r) % K}`, symbol: '0' })
    transitions.push({ from: `q${r}`, to: `q${(2 * r + 1) % K}`, symbol: '1' })
  }

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet: ['0', '1'],
    startState: requireNonEmpty ? 'q_start' : 'q0',
    finalStates: [`q${remainder}`],
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function buildSameStartEndDFA(alphabet, same = true) {
  // For each start symbol s in alphabet, track last symbol seen (in alphabet).
  // States: q0, and for each firstSym in alphabet & lastSym in alphabet -> state `q_${firstSym}_${lastSym}`
  // Compactly: when alphabet has 2 symbols (e.g. a,b), 5 states: q0, q_a_same, q_a_diff, q_b_same, q_b_diff
  const states = ['q0']
  const transitions = []
  const finalStates = []
  const stateDescriptions = { q0: 'Initial state (empty string)' }

  for (const first of alphabet) {
    const sSame = `q_${first}_match`
    const sDiff = `q_${first}_other`
    states.push(sSame)
    if (alphabet.length > 1) states.push(sDiff)

    stateDescriptions[sSame] = `Started with "${first}" and currently ends with "${first}"`
    if (alphabet.length > 1) {
      stateDescriptions[sDiff] = `Started with "${first}" and currently ends with another symbol`
    }

    transitions.push({ from: 'q0', to: sSame, symbol: first })
    alphabet.forEach((sym) => {
      transitions.push({ from: sSame, to: sym === first ? sSame : sDiff, symbol: sym })
      if (alphabet.length > 1) {
        transitions.push({ from: sDiff, to: sym === first ? sSame : sDiff, symbol: sym })
      }
    })

    if (same) {
      finalStates.push(sSame)
    } else if (alphabet.length > 1) {
      finalStates.push(sDiff)
    }
  }

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates,
    trapStates: [],
    transitions,
    stateDescriptions,
  }
}

export function buildNthFromStartDFA(k, sym, alphabet) {
  // 1-based k: k-th symbol from start is sym
  const states = Array.from({ length: k }, (_, i) => `q${i}`)
  states.push('q_acc', 'trap')
  const transitions = []
  const stateDescriptions = {}

  for (let i = 0; i < k - 1; i++) {
    stateDescriptions[`q${i}`] = `Read ${i} symbol(s), awaiting position ${k}`
    alphabet.forEach((s) => transitions.push({ from: `q${i}`, to: `q${i + 1}`, symbol: s }))
  }
  stateDescriptions[`q${k - 1}`] = `Read ${k - 1} symbol(s); next symbol decides acceptance`
  transitions.push({ from: `q${k - 1}`, to: 'q_acc', symbol: sym })
  alphabet.filter((s) => s !== sym).forEach((s) => {
    transitions.push({ from: `q${k - 1}`, to: 'trap', symbol: s })
  })
  stateDescriptions.q_acc = `Position ${k} was "${sym}" (Accept)`
  stateDescriptions.trap = `Position ${k} was not "${sym}" (Trap)`
  alphabet.forEach((s) => {
    transitions.push({ from: 'q_acc', to: 'q_acc', symbol: s })
    transitions.push({ from: 'trap', to: 'trap', symbol: s })
  })

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: ['q_acc'],
    trapStates: ['trap'],
    transitions,
    stateDescriptions,
  }
}

export function buildNthFromEndDFA(k, sym, alphabet) {
  // For k <= 3 and |alphabet| <= 2, build NFA for "k-th symbol from end is sym" and convert via subset construction
  const states = Array.from({ length: k + 1 }, (_, i) => `n${i}`)
  const transitions = [
    ...alphabet.map((s) => ({ from: 'n0', to: 'n0', symbol: s })),
    { from: 'n0', to: 'n1', symbol: sym },
  ]
  for (let i = 1; i < k; i++) {
    alphabet.forEach((s) => transitions.push({ from: `n${i}`, to: `n${i + 1}`, symbol: s }))
  }
  const nfa = {
    label: 'NFA',
    states,
    alphabet,
    startState: 'n0',
    finalStates: [`n${k}`],
    transitions,
  }
  const { dfa } = nfaToDFA(nfa)
  return {
    ...dfa,
    stateDescriptions: Object.fromEntries(
      dfa.states.map((s) => [s, `DFA state ${s} tracking last ${k} symbols`])
    ),
  }
}

export function buildEveryFollowedByDFA(sym, followStr, alphabet) {
  // Every occurrence of `sym` must be immediately followed by `followStr`
  // e.g. every '0' followed by '1' (followStr = '1'), or followed by 'bb'
  // States: q0 (no pending obligation), p1..pK (must match followStr[i] next), trap
  const K = followStr.length
  const states = ['q0']
  for (let i = 0; i < K; i++) states.push(`p${i}`)
  states.push('trap')

  const transitions = []
  const stateDescriptions = {
    q0: `Satisfied state: no pending "${followStr}" required (Accept)`,
    trap: `Violation: "${sym}" was not followed by "${followStr}" (Trap)`,
  }

  // From q0: reading sym -> p0 (or if followStr starts with sym? Wait: the NEXT char must start followStr!)
  transitions.push({ from: 'q0', to: 'p0', symbol: sym })
  alphabet.filter((s) => s !== sym).forEach((s) => {
    transitions.push({ from: 'q0', to: 'q0', symbol: s })
  })

  for (let i = 0; i < K; i++) {
    const needed = followStr[i]
    const nextState = i + 1 === K ? 'q0' : `p${i + 1}`
    stateDescriptions[`p${i}`] = `Expecting "${needed}" (${i + 1}/${K} of "${followStr}" after "${sym}")`
    transitions.push({ from: `p${i}`, to: nextState, symbol: needed })
    alphabet.filter((s) => s !== needed).forEach((s) => {
      transitions.push({ from: `p${i}`, to: 'trap', symbol: s })
    })
  }

  alphabet.forEach((s) => transitions.push({ from: 'trap', to: 'trap', symbol: s }))

  return {
    type: 'automaton',
    label: 'DFA',
    states,
    alphabet,
    startState: 'q0',
    finalStates: ['q0'],
    trapStates: ['trap'],
    transitions,
    stateDescriptions,
  }
}

// ─── 5. Regex Parser & Thompson's Construction (Regex → ε-NFA → NFA → DFA) ────

function tokenizeRegex(expr) {
  const clean = (expr || '')
    .replace(/\s+/g, '')
    .replace(/ε|epsilon/g, 'ε')
    .replace(/\|/g, '|')
  const tokens = []
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (ch === '(' || ch === ')' || ch === '*' || ch === '|') {
      tokens.push({ type: ch, val: ch })
    } else if (ch === '+') {
      // Disambiguate '+' as unary one-or-more vs binary union:
      // Unary postfix if at end, or next char is ')', '|', '*', '+'
      const next = clean[i + 1]
      const prev = tokens[tokens.length - 1]
      const hasLeftAtom = prev && (prev.type === 'SYM' || prev.type === ')' || prev.type === '*' || prev.type === 'PLUS_UNARY')
      const isUnary = hasLeftAtom && (!next || next === ')' || next === '|' || next === '*' || next === '+')
      tokens.push({ type: isUnary ? 'PLUS_UNARY' : '|', val: '+' })
    } else if (ch === 'ε') {
      tokens.push({ type: 'SYM', val: 'ε' })
    } else if (/[a-zA-Z0-9]/.test(ch)) {
      tokens.push({ type: 'SYM', val: ch })
    } else {
      throw new Error(`Unsupported regex character "${ch}"`)
    }
  }
  return tokens
}

function parseRegexAST(expr) {
  const tokens = tokenizeRegex(expr)
  if (tokens.length === 0) throw new Error('Empty regular expression')
  let pos = 0

  const peek = () => tokens[pos]
  const consume = () => tokens[pos++]

  function parseUnion() {
    let left = parseConcat()
    while (peek() && peek().type === '|') {
      consume()
      const right = parseConcat()
      left = { op: 'union', left, right }
    }
    return left
  }

  function parseConcat() {
    const parts = []
    while (peek() && peek().type !== '|' && peek().type !== ')') {
      parts.push(parsePostfix())
    }
    if (parts.length === 0) return { op: 'sym', val: 'ε' }
    return parts.reduce((acc, cur) => ({ op: 'concat', left: acc, right: cur }))
  }

  function parsePostfix() {
    let node = parseAtom()
    while (peek() && (peek().type === '*' || peek().type === 'PLUS_UNARY')) {
      const tok = consume()
      node = { op: tok.type === '*' ? 'star' : 'plus', child: node }
    }
    return node
  }

  function parseAtom() {
    const tok = peek()
    if (!tok) throw new Error('Unexpected end of regular expression')
    if (tok.type === '(') {
      consume()
      const inner = parseUnion()
      if (!peek() || peek().type !== ')') throw new Error('Unmatched "(" in regular expression')
      consume()
      return inner
    }
    if (tok.type === 'SYM') {
      consume()
      return { op: 'sym', val: tok.val }
    }
    throw new Error(`Unexpected token "${tok.val}" in regular expression`)
  }

  const ast = parseUnion()
  if (pos < tokens.length) throw new Error(`Unexpected token "${tokens[pos].val}"`)
  return ast
}

export function regexToENFA(expr, explicitAlphabet = null) {
  const ast = parseRegexAST(expr)
  let stateCounter = 0
  const newState = () => `q${stateCounter++}`
  const transitions = []
  const symbolsFound = new Set()

  function compile(node) {
    if (node.op === 'sym') {
      const s = newState()
      const e = newState()
      if (node.val !== 'ε') symbolsFound.add(node.val)
      transitions.push({ from: s, to: e, symbol: node.val })
      return { start: s, end: e }
    }
    if (node.op === 'concat') {
      const a = compile(node.left)
      const b = compile(node.right)
      transitions.push({ from: a.end, to: b.start, symbol: 'ε' })
      return { start: a.start, end: b.end }
    }
    if (node.op === 'union') {
      const s = newState()
      const a = compile(node.left)
      const b = compile(node.right)
      const e = newState()
      transitions.push({ from: s, to: a.start, symbol: 'ε' })
      transitions.push({ from: s, to: b.start, symbol: 'ε' })
      transitions.push({ from: a.end, to: e, symbol: 'ε' })
      transitions.push({ from: b.end, to: e, symbol: 'ε' })
      return { start: s, end: e }
    }
    if (node.op === 'star') {
      const s = newState()
      const a = compile(node.child)
      const e = newState()
      transitions.push({ from: s, to: a.start, symbol: 'ε' })
      transitions.push({ from: s, to: e, symbol: 'ε' })
      transitions.push({ from: a.end, to: a.start, symbol: 'ε' })
      transitions.push({ from: a.end, to: e, symbol: 'ε' })
      return { start: s, end: e }
    }
    if (node.op === 'plus') {
      const s = newState()
      const a = compile(node.child)
      const e = newState()
      transitions.push({ from: s, to: a.start, symbol: 'ε' })
      transitions.push({ from: a.end, to: a.start, symbol: 'ε' })
      transitions.push({ from: a.end, to: e, symbol: 'ε' })
      return { start: s, end: e }
    }
    throw new Error('Unknown AST node')
  }

  const { start, end } = compile(ast)
  const states = Array.from({ length: stateCounter }, (_, i) => `q${i}`)
  const baseAlpha = explicitAlphabet?.length
    ? [...new Set([...explicitAlphabet, ...symbolsFound])]
    : [...symbolsFound]
  if (baseAlpha.length === 0) baseAlpha.push('a', 'b')

  return finalizeAutomaton(
    {
      type: 'automaton',
      label: 'ε-NFA',
      states,
      alphabet: baseAlpha,
      startState: start,
      finalStates: [end],
      trapStates: [],
      transitions,
    },
    { isNFA: true }
  )
}

// ─── 6. Real Conversion Algorithms (ε-NFA → NFA, NFA/ε-NFA → DFA, DFA → NFA) ─

function computeEpsilonClosureMap(states, transitions) {
  const closures = {}
  for (const s of states) {
    const visited = new Set([s])
    const queue = [s]
    while (queue.length > 0) {
      const cur = queue.shift()
      for (const t of transitions) {
        if (t.from === cur && t.symbol === 'ε' && !visited.has(t.to)) {
          visited.add(t.to)
          queue.push(t.to)
        }
      }
    }
    closures[s] = [...visited].sort()
  }
  return closures
}

export function enfaToNFA(enfa) {
  const states = enfa.states || []
  const alpha = (enfa.alphabet || []).filter((s) => s !== 'ε')
  const transitions = enfa.transitions || []
  const closures = computeEpsilonClosureMap(states, transitions)
  const origFinals = new Set(enfa.finalStates || [])

  const newTransitions = []
  const tableRows = []
  const newFinals = states.filter((s) => closures[s].some((c) => origFinals.has(c)))

  for (const s of states) {
    const row = [s]
    for (const sym of alpha) {
      const moveSet = new Set()
      for (const c of closures[s]) {
        for (const t of transitions) {
          if (t.from === c && t.symbol === sym) moveSet.add(t.to)
        }
      }
      const targetSet = new Set()
      for (const m of moveSet) {
        (closures[m] || [m]).forEach((x) => targetSet.add(x))
      }
      const sorted = [...targetSet].sort()
      sorted.forEach((to) => newTransitions.push({ from: s, to, symbol: sym }))
      row.push(sorted.length ? `{${sorted.join(', ')}}` : '∅')
    }
    tableRows.push(row)
  }

  const steps = [
    {
      stepNum: 1,
      title: 'Compute ε-Closures',
      description: states.map((s) => `ε-closure(${s}) = {${closures[s].join(', ')}}`).join('\n'),
      content: {
        type: 'table',
        headers: ['State', 'ε-closure(q)'],
        rows: states.map((s) => [s, `{${closures[s].join(', ')}}`]),
      },
    },
    {
      stepNum: 2,
      title: 'Compute ε-Free Transitions δ\'(q, a) = ε-closure(δ(ε-closure(q), a))',
      description: 'Precompute all states reachable via ε-moves before and after each input symbol.',
      content: {
        type: 'table',
        headers: ['State', ...alpha.map((a) => `On "${a}"`)],
        rows: tableRows,
      },
    },
    {
      stepNum: 3,
      title: 'Update Accepting States',
      description: `State q ∈ F' iff ε-closure(q) ∩ F ≠ ∅. Original F = {${[...origFinals].join(', ')}}. Updated F' = {${newFinals.join(', ')}}.`,
    },
  ]

  const result = finalizeAutomaton(
    {
      label: 'ε-Free NFA',
      states,
      alphabet: alpha,
      startState: enfa.startState,
      finalStates: newFinals,
      trapStates: [],
      transitions: newTransitions,
    },
    { isNFA: true }
  )

  return { nfa: result, steps }
}

export function nfaToDFA(nfa) {
  const states = nfa.states || []
  const alpha = (nfa.alphabet || []).filter((s) => s !== 'ε')
  const transitions = nfa.transitions || []
  const hasEps = transitions.some((t) => t.symbol === 'ε')
  const closures = hasEps ? computeEpsilonClosureMap(states, transitions) : null
  const origFinals = new Set(nfa.finalStates || [])

  const closureOfSet = (setArr) => {
    if (!hasEps) return [...new Set(setArr)].sort()
    const res = new Set()
    for (const s of setArr) {
      (closures[s] || [s]).forEach((x) => res.add(x))
    }
    return [...res].sort()
  }

  const startSubset = closureOfSet([nfa.startState])
  const subsetKey = (arr) => (arr.length === 0 ? '∅' : `{${arr.join(',')}}`)
  const labelForIdx = (idx, arr) => (arr.length === 0 ? 'DEAD' : `D${idx}`)

  const subsetToName = new Map()
  const nameToSubset = new Map()
  const queue = []
  let idx = 0

  const getOrCreate = (arr) => {
    const key = subsetKey(arr)
    if (!subsetToName.has(key)) {
      const name = arr.length === 0 ? 'DEAD' : labelForIdx(idx++, arr)
      subsetToName.set(key, name)
      nameToSubset.set(name, arr)
      queue.push({ key, name, arr })
    }
    return subsetToName.get(key)
  }

  const startName = getOrCreate(startSubset)
  const dfaTransitions = []
  const tableRows = []

  while (queue.length > 0) {
    const { name, arr } = queue.shift()
    const row = [`${name} = ${subsetKey(arr)}`]
    for (const sym of alpha) {
      const move = new Set()
      for (const st of arr) {
        for (const t of transitions) {
          if (t.from === st && t.symbol === sym) move.add(t.to)
        }
      }
      const nextSubset = closureOfSet([...move])
      const nextName = getOrCreate(nextSubset)
      dfaTransitions.push({ from: name, to: nextName, symbol: sym })
      row.push(`${nextName} (${subsetKey(nextSubset)})`)
    }
    const isFinal = arr.some((s) => origFinals.has(s))
    row.push(isFinal ? 'Yes ★' : 'No')
    tableRows.push(row)
  }

  const dfaStates = [...nameToSubset.keys()]
  const dfaFinals = dfaStates.filter((name) =>
    nameToSubset.get(name).some((s) => origFinals.has(s))
  )
  const dfaTraps = dfaStates.filter((n) => n === 'DEAD')

  const steps = []
  if (hasEps && closures) {
    steps.push({
      stepNum: 1,
      title: 'Compute ε-Closures',
      description: states.map((s) => `ε-closure(${s}) = {${closures[s].join(', ')}}`).join('\n'),
    })
  }
  steps.push({
    stepNum: steps.length + 1,
    title: 'Initial DFA State',
    description: `DFA start state ${startName} = ${hasEps ? `ε-closure(${nfa.startState})` : `{${nfa.startState}}`} = ${subsetKey(startSubset)}.`,
  })
  steps.push({
    stepNum: steps.length + 1,
    title: 'Subset Construction Transition Table',
    description: 'Compute reachable NFA subsets for each input symbol:',
    content: {
      type: 'table',
      headers: ['DFA State (Subset)', ...alpha.map((a) => `On "${a}"`), 'Final?'],
      rows: tableRows,
    },
  })
  steps.push({
    stepNum: steps.length + 1,
    title: 'Accepting States',
    description: `Any DFA subset containing at least one NFA final state in {${[...origFinals].join(', ')}} is final: F_DFA = {${dfaFinals.join(', ') || '∅'}}.`,
  })

  const dfa = finalizeAutomaton({
    label: 'Equivalent DFA',
    states: dfaStates,
    alphabet: alpha,
    startState: startName,
    finalStates: dfaFinals,
    trapStates: dfaTraps,
    transitions: dfaTransitions,
  })

  return { dfa, steps }
}

export function dfaToNFA(dfa) {
  const alpha = (dfa.alphabet || []).filter((s) => s !== 'ε')
  const trapSet = new Set(dfa.trapStates || [])
  const nfaStates = dfa.states.filter((s) => !trapSet.has(s))
  const nfaTransitions = dfa.transitions.filter(
    (t) => !trapSet.has(t.from) && !trapSet.has(t.to)
  )

  const tableRows = []
  for (const s of nfaStates) {
    for (const sym of alpha) {
      const dfaTr = dfa.transitions.find((t) => t.from === s && t.symbol === sym)
      const dfaTarget = dfaTr ? dfaTr.to : '—'
      const nfaTarget = dfaTr && !trapSet.has(dfaTr.to) ? `{${dfaTr.to}}` : '∅ (omitted)'
      tableRows.push([s, sym, dfaTarget, nfaTarget])
    }
  }

  const steps = [
    {
      stepNum: 1,
      title: 'Embed DFA Transition Function into NFA',
      description: 'Every DFA is formally an NFA with singleton transition sets δ_NFA(q, a) = {δ_DFA(q, a)}.',
    },
    ...(trapSet.size > 0 ? [{
      stepNum: 2,
      title: 'Prune Dead / Trap States',
      description: `Removed trap state(s) {${[...trapSet].join(', ')}}; NFAs implicitly reject missing transitions without explicit dead states.`,
    }] : []),
    {
      stepNum: trapSet.size > 0 ? 3 : 2,
      title: 'NFA Transition Mapping',
      description: 'Rewritten transition table with set-valued outputs:',
      content: {
        type: 'table',
        headers: ['State', 'Symbol', 'DFA δ(q,σ)', 'NFA δ(q,σ)'],
        rows: tableRows,
      },
    },
  ]

  const nfa = finalizeAutomaton(
    {
      label: 'Converted NFA',
      states: nfaStates,
      alphabet: alpha,
      startState: dfa.startState,
      finalStates: (dfa.finalStates || []).filter((s) => !trapSet.has(s)),
      trapStates: [],
      transitions: nfaTransitions,
    },
    { isNFA: true }
  )

  return { nfa, steps }
}
