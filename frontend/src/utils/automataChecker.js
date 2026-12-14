// automataChecker.js – Evaluates student automaton against expected problem solution

export function evaluateStudentAutomaton(student, challenge) {
  const errors = []
  const correctNotes = []
  const errorStates = new Set()
  const correctStates = new Set()
  const errorTransitions = new Set()
  const correctTransitions = new Set()

  const { alphabet, expected, testStrings = [] } = challenge
  const { states = [], startState, finalStates = [], trapStates = [], transitions = [] } = student

  const isENFA = challenge.automatonType === 'enfa' || challenge.topic === 'enfa'
  const isNFA = challenge.automatonType === 'nfa' || challenge.topic === 'nfa' || challenge.topic === 'dfa2nfa' || challenge.topic === 'enfa2nfa' || isENFA

  // 1. Basic structural checks
  if (states.length === 0) {
    errors.push('Diagram is empty. Add states and transitions to construct your automaton.')
    return {
      score: 0,
      errors,
      correctNotes,
      errorStates: [],
      correctTransitions: [],
      errorTransitions: [],
      correctStates: [],
      passed: false,
    }
  }

  if (!startState) {
    errors.push('Missing initial state: Select a state and click "Set Start".')
  } else if (!states.includes(startState)) {
    errors.push(`Initial state '${startState}' does not exist in the state list.`)
    errorStates.add(startState)
  }

  if (!finalStates || finalStates.length === 0) {
    errors.push('Missing final state: No accepting state was designated. Select a state and click "Set Final".')
  }

  // 2. Build lookup table: state -> symbol -> array of { to, id }
  const stateTransMap = {}
  states.forEach(s => {
    stateTransMap[s] = {}
    alphabet.forEach(sym => {
      stateTransMap[s][sym] = []
    })
    if (isENFA) {
      stateTransMap[s]['ε'] = []
    }
  })

  transitions.forEach(t => {
    if (!stateTransMap[t.from]) {
      errors.push(`Transition references unknown source state '${t.from}'.`)
      errorTransitions.add(t.id)
      return
    }
    if (!states.includes(t.to)) {
      errors.push(`Transition from '${t.from}' on '${t.symbol}' leads to unknown target state '${t.to}'.`)
      errorTransitions.add(t.id)
      return
    }

    // Split multiple symbols if any (e.g. "a,b")
    const syms = (t.symbol || '').split(',').map(s => s.trim()).filter(Boolean)
    syms.forEach(sym => {
      if (!alphabet.includes(sym) && !(isENFA && sym === 'ε')) {
        errors.push(`Invalid symbol '${sym}' in transition from '${t.from}' to '${t.to}'. Alphabet is {${alphabet.join(', ')}}.`)
        errorTransitions.add(t.id)
      } else {
        if (!stateTransMap[t.from][sym]) stateTransMap[t.from][sym] = []
        stateTransMap[t.from][sym].push({ to: t.to, id: t.id })
      }
    })
  })

  // Check missing or duplicate transitions for DFA problems
  if (!isNFA) {
    states.forEach(s => {
      alphabet.forEach(sym => {
        const list = stateTransMap[s][sym] || []
        if (list.length === 0) {
          errors.push(`Missing transition from state '${s}' on symbol '${sym}'.`)
          errorStates.add(s)
        } else if (list.length > 1) {
          errors.push(`Multiple transitions from '${s}' on symbol '${sym}' (Expected exactly 1 for a DFA).`)
          list.forEach(item => errorTransitions.add(item.id))
          errorStates.add(s)
        }
      })
    })
  }

  // 3. String simulation test (Deterministic vs Nondeterministic)
  const getEpsilonClosure = (stateSet) => {
    const closure = new Set(stateSet)
    if (!isENFA) return closure
    const queue = Array.from(stateSet)
    while (queue.length > 0) {
      const q = queue.shift()
      const epsList = stateTransMap[q]?.['ε'] || []
      epsList.forEach(item => {
        if (!closure.has(item.to)) {
          closure.add(item.to)
          queue.push(item.to)
        }
      })
    }
    return closure
  }

  const simulateDFAString = (inputStr) => {
    if (!startState) return { accepted: false, finalState: null, stuck: true }
    let curr = startState
    for (let i = 0; i < inputStr.length; i++) {
      const sym = inputStr[i]
      const nextList = stateTransMap[curr]?.[sym]
      if (!nextList || nextList.length !== 1) {
        return { accepted: false, finalState: curr, stuck: true }
      }
      curr = nextList[0].to
    }
    return { accepted: finalStates.includes(curr), finalState: curr, stuck: false }
  }

  const simulateNFAString = (inputStr) => {
    if (!startState) return { accepted: false }
    let current = getEpsilonClosure(new Set([startState]))
    for (let i = 0; i < inputStr.length; i++) {
      const sym = inputStr[i]
      const next = new Set()
      for (const st of current) {
        const list = stateTransMap[st]?.[sym] || []
        list.forEach(item => next.add(item.to))
      }
      current = getEpsilonClosure(next)
      if (current.size === 0) break
    }
    const isAccepted = Array.from(current).some(st => finalStates.includes(st))
    return { accepted: isAccepted }
  }

  // Run test strings
  testStrings.forEach(t => {
    const res = isNFA ? simulateNFAString(t.str) : simulateDFAString(t.str)
    const displayStr = t.str === '' ? 'ε (empty string)' : `"${t.str}"`
    const typeLabel = isNFA ? 'NFA' : 'DFA'
    if (t.expected && !res.accepted) {
      errors.push(`String ${displayStr} should be accepted, but was rejected by your ${typeLabel}.`)
    } else if (!t.expected && res.accepted) {
      errors.push(`String ${displayStr} should be rejected, but was accepted by your ${typeLabel}.`)
    }
  })

  // 4. Structural comparison with expected solution
  if (!isNFA && expected && startState) {
    // Map reachable student states from start
    // We trace prefixes to map student states to expected states
    const expectedPrefixMap = {} // expected state -> shortest reaching prefix
    const queue = [{ state: expected.startState, prefix: '' }]
    expectedPrefixMap[expected.startState] = ''

    while (queue.length > 0) {
      const { state, prefix } = queue.shift()
      alphabet.forEach(sym => {
        const trans = expected.transitions.find(tr => tr.from === state && tr.symbol === sym)
        if (trans && expectedPrefixMap[trans.to] === undefined) {
          expectedPrefixMap[trans.to] = prefix + sym
          queue.push({ state: trans.to, prefix: prefix + sym })
        }
      })
    }

    // Now find the student state reached by each prefix
    const expectedToStudent = {}
    const studentToExpected = {}
    Object.entries(expectedPrefixMap).forEach(([expState, prefix]) => {
      const sim = simulateDFAString(prefix)
      if (!sim.stuck && sim.finalState) {
        expectedToStudent[expState] = sim.finalState
        studentToExpected[sim.finalState] = expState
      }
    })

    // Verify expected transitions mapped onto student states
    expected.transitions.forEach(expTr => {
      const mappedFrom = expectedToStudent[expTr.from]
      const mappedExpectedTo = expectedToStudent[expTr.to]

      if (mappedFrom) {
        const actualList = stateTransMap[mappedFrom]?.[expTr.symbol] || []
        if (actualList.length === 1) {
          const actualTo = actualList[0].to
          const actualTransId = actualList[0].id

          if (mappedExpectedTo && actualTo !== mappedExpectedTo) {
            errors.push(`Incorrect transition from '${mappedFrom}' on symbol '${expTr.symbol}': expected '${mappedExpectedTo}' but received '${actualTo}'.`)
            errorTransitions.add(actualTransId)
            errorStates.add(mappedFrom)
          } else {
            correctTransitions.add(actualTransId)
          }
        }
      }
    })

    // Check final states
    expected.finalStates.forEach(expFinal => {
      const studentFinal = expectedToStudent[expFinal]
      if (studentFinal && !finalStates.includes(studentFinal)) {
        errors.push(`State '${studentFinal}' should be marked as a final/accepting state.`)
        errorStates.add(studentFinal)
      } else if (studentFinal) {
        correctStates.add(studentFinal)
      }
    })

    finalStates.forEach(sf => {
      const expEquivalent = studentToExpected[sf]
      if (expEquivalent && !expected.finalStates.includes(expEquivalent)) {
        errors.push(`State '${sf}' is marked as final, but it should be a non-final state.`)
        errorStates.add(sf)
      }
    })

    // Check trap state requirement
    if (expected.trapStates && expected.trapStates.length > 0) {
      const hasTrapInStudent = expected.trapStates.some(expTrap => {
        const studentTrap = expectedToStudent[expTrap]
        if (!studentTrap) return false
        // A trap state in student must self-loop on all alphabet symbols and NOT be final
        const isSelfLooping = alphabet.every(sym => {
          const list = stateTransMap[studentTrap]?.[sym]
          return list && list.length === 1 && list[0].to === studentTrap
        })
        const isNonFinal = !finalStates.includes(studentTrap)
        return isSelfLooping && isNonFinal
      })

      if (!hasTrapInStudent) {
        errors.push('Missing trap state: A dead/trap state is required to permanently reject invalid strings.')
      } else {
        correctNotes.push('Trap state correctly identified and loops on all alphabet symbols.')
      }
    }
  }

  // Mark states that had no errors as correct
  states.forEach(s => {
    if (!errorStates.has(s)) {
      correctStates.add(s)
    }
  })

  // Deduplicate errors while maintaining order
  const uniqueErrors = [...new Set(errors)]

  // Calculate score out of 10:
  // 0 errors = 10/10
  // 1 error = 9/10
  // 2 errors = 8/10
  // 3 errors = 7/10
  // ...
  const errorCount = uniqueErrors.length
  const score = Math.max(0, 10 - errorCount)
  const passed = errorCount === 0

  if (passed) {
    correctNotes.push('All state transitions and acceptance criteria perfectly matched the problem specification!')
  }

  return {
    score,
    errors: uniqueErrors,
    correctNotes,
    errorStates: Array.from(errorStates),
    correctStates: Array.from(correctStates),
    errorTransitions: Array.from(errorTransitions),
    correctTransitions: Array.from(correctTransitions),
    passed,
  }
}
