// customProblemSolver.js — Verified Semantic Parser & Algorithmic Solver for TOC Smart Lab
// Strictly preserves the student's exact question, never substitutes unrelated textbook problems,
// and synthesizes mathematically verified automata via automataEngine.js.

import { SOLVER_PROBLEMS, SOLVER_TOPICS } from '../data/solverProblems.js'
import {
  buildBinaryDivisibleDFA,
  buildEveryFollowedByDFA,
  buildFormalDef,
  buildLengthDFA,
  buildNthFromEndDFA,
  buildNthFromStartDFA,
  buildParityDFA,
  buildPrefixDFA,
  buildSameStartEndDFA,
  buildSubstringDFA,
  buildSuffixDFA,
  buildSymbolCountDFA,
  buildSymbolCountModDFA,
  complementDFA,
  dfaToNFA,
  enfaToNFA,
  finalizeAutomaton,
  minimizeDFA,
  nfaToDFA,
  normalizeTestString,
  productDFA,
  regexToENFA,
  simulateAutomaton,
  validateAutomaton,
} from './automataEngine.js'

// ─── 1. Normalization & Alphabet Detection ────────────────────────────────────

function normalizeQuotesAndWhitespace(str) {
  return (str || '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeForExactMatch(str) {
  return normalizeQuotesAndWhitespace(str)
    .toLowerCase()
    .replace(/[.?!]+$/, '')
    .trim()
}

export function detectAlphabet(text) {
  const clean = normalizeQuotesAndWhitespace(text)

  // 1. Explicit alphabet declaration: Σ = {0, 1}, over {a, b, c}, alphabet {x, y}
  const explicitMatch = clean.match(
    /(?:Σ|sigma|alphabet|over)\s*=?\s*\{([^}]+)\}/i
  )
  if (explicitMatch && !/[|ⁿ\^≥≤]/.test(explicitMatch[1])) {
    const rawSyms = explicitMatch[1]
      .split(/[\s,]+/)
      .map((s) => s.replace(/['"]/g, '').trim())
      .filter((s) => s.length === 1 && /[a-zA-Z0-9]/.test(s))
    if (rawSyms.length >= 1) {
      return [...new Set(rawSyms)]
    }
  }

  // 2. Infer carefully without misreading the English article "a"
  const has01 =
    /[01]{2,}|['"][01]+['"]|\b[01]'?s\b|\b(zero|zeros|one|ones|binary|bit|bits)\b/i.test(clean) ||
    /(?:^|[\s,{])([01])(?:\s*,\s*[01])+(?:[\s,}]|$)/.test(clean)

  const hasAB =
    /['"][ab]+['"]|\b[ab]'?s\b|\b(ab|ba|aa|bb|aba|aab|abb|bab|bba)\b/i.test(clean) ||
    /\{[ab\s,]+\}/i.test(clean)

  if (has01 && !hasAB) return ['0', '1']
  if (hasAB && !has01) return ['a', 'b']
  if (has01) return ['0', '1']
  return ['a', 'b']
}

function normalizeSymbolToken(raw) {
  const t = normalizeQuotesAndWhitespace(raw)
    .toLowerCase()
    .replace(/['"]/g, '')
    .trim()
  if (/^(1|1s|1's|one|ones)$/.test(t)) return '1'
  if (/^(0|0s|0's|zero|zeros)$/.test(t)) return '0'
  if (/^(a|as|a's)$/.test(t)) return 'a'
  if (/^(b|bs|b's)$/.test(t)) return 'b'
  if (/^(c|cs|c's)$/.test(t)) return 'c'
  const singleMatch = t.match(/^([a-z0-9])(?:'?s)?$/)
  if (singleMatch) return singleMatch[1]
  return null
}

function parseCountNumber(raw) {
  const words = {
    zero: 0, one: 1, two: 2, three: 3, four: 4,
    five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  }
  const t = (raw || '').toLowerCase().trim()
  if (/^\d+$/.test(t)) return parseInt(t, 10)
  return words[t] ?? null
}

function ensureSymbolsInAlphabet(alphabet, symbolsOrStr) {
  const extra = [...String(symbolsOrStr || '')].filter((ch) => /[a-zA-Z0-9]/.test(ch))
  return [...new Set([...alphabet, ...extra])]
}

// ─── 2. Strict Exact Bank Matcher (No Fuzzy Substitution) ─────────────────────

export function findExactOrCloseBankProblem(query, activeTopicId = null) {
  if (!query || !query.trim()) return null
  const normQ = normalizeForExactMatch(query)

  const pool =
    activeTopicId && SOLVER_PROBLEMS[activeTopicId]
      ? SOLVER_PROBLEMS[activeTopicId]
      : Object.values(SOLVER_PROBLEMS).flat()

  for (const p of pool) {
    if (
      normalizeForExactMatch(p.question) === normQ ||
      normalizeForExactMatch(p.title) === normQ
    ) {
      return p
    }
  }

  return null
}

// ─── 3. Explicit Automaton Specification Parser ───────────────────────────────
// Parses user-supplied transitions such as:
// "States: {q0,q1,q2}, Start: q0, Final: {q2}, δ: q0-a->q1, q0-b->q0 ..."
function parseExplicitAutomatonSpec(query, defaultAlpha) {
  const clean = normalizeQuotesAndWhitespace(query)
  const transMatches = [
    ...clean.matchAll(
      /\b([a-zA-Z0-9_]+)\s*[-–]\s*([a-zA-Z0-9ε]+)\s*(?:->|→)\s*([a-zA-Z0-9_]+)\b/g
    ),
    ...clean.matchAll(
      /δ\(\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9ε]+)\s*\)\s*=\s*\{?([a-zA-Z0-9_,\s]+)\}?/g
    ),
  ]

  if (transMatches.length < 2) return null

  const transitions = []
  const stateSet = new Set()
  const symSet = new Set()

  for (const m of transMatches) {
    const from = m[1].trim()
    const sym = m[2].trim()
    const targets = m[3].split(',').map((s) => s.trim()).filter(Boolean)
    stateSet.add(from)
    if (sym !== 'ε') symSet.add(sym)
    for (const to of targets) {
      if (to === '∅' || to === '{}') continue
      stateSet.add(to)
      transitions.push({ from, to, symbol: sym })
    }
  }

  const statesMatch = clean.match(/states?\s*:?\s*\{([^}]+)\}/i)
  if (statesMatch) {
    statesMatch[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((s) => stateSet.add(s))
  }

  const startMatch = clean.match(/start(?:\s+state)?\s*:?\s*([a-zA-Z0-9_]+)/i)
  const finalMatch = clean.match(/(?:final|accept(?:ing)?)(?:\s+states?)?\s*:?\s*\{?([a-zA-Z0-9_,\s]+)\}?/i)

  const states = [...stateSet]
  const startState = startMatch && stateSet.has(startMatch[1]) ? startMatch[1] : states[0]
  const finalStates = finalMatch
    ? finalMatch[1].split(/[\s,]+/).map((s) => s.trim()).filter((s) => stateSet.has(s))
    : []

  if (finalStates.length === 0) return null

  const alphabet = symSet.size > 0 ? [...symSet] : defaultAlpha
  const hasEps = transitions.some((t) => t.symbol === 'ε')

  return finalizeAutomaton(
    {
      label: hasEps ? 'ε-NFA' : 'Automaton',
      states,
      alphabet,
      startState,
      finalStates,
      trapStates: [],
      transitions,
    },
    { isNFA: true }
  )
}

// ─── 4. DFA Language Clause Parser & Compound Compiler ────────────────────────

function extractExplicitRegex(query) {
  const clean = normalizeQuotesAndWhitespace(query)
  // Match expressions like "(0+1)*01", "(a|b)*abb", "a*b+", "(01)*|(10)*"
  const m = clean.match(
    /(?:regex|regular\s+expression|expression|language|for)?\s*[:=]?\s*([\(\)a-zA-Z0-9ε\*\+\|]+(?:\s*[\*\+\|]\s*[\(\)a-zA-Z0-9ε\*\+\|]+)*)/
  )
  // Safer extraction: look specifically for a token containing regex operators *, +, |, or parentheses
  const tokens = clean.match(/[\(\)a-zA-Z0-9ε\*\+\|]{2,}/g) || []
  const regexTok = tokens.find((tok) => /[\*\+\|]/.test(tok) && !/^[a-zA-Z]+$/.test(tok))
  if (regexTok) return regexTok
  if (m && /[\*\+\|]/.test(m[1])) return m[1].replace(/\s+/g, '')
  return null
}

function stripAlphabetBoilerplate(clause) {
  return clause
    .replace(/\b(?:over|with\s+alphabet|alphabet)\s*(?:Σ|sigma)?\s*=?\s*\{[^}]+\}/gi, ' ')
    .replace(/\b(?:construct|design|draw|build|create|give|write|find|determine|show|make)\s+(?:a|an|the)?\s*(?:dfa|nfa|automaton|automata|machine)?\s*(?:that\s+|which\s+|to\s+)?(?:accepts?|accepting|recognizes?|recognizing)?\s*(?:all\s+)?(?:the\s+)?(?:binary\s+)?(?:strings?|words?|language)?/gi, ' ')
    .replace(/\b(?:that|which)\s+(?:accepts?|accepting|has|have|having|do\s+not|does\s+not)?/gi, (m) => m)
    .replace(/\s+/g, ' ')
    .trim()
}

function parseSingleDFAClause(rawClause, baseAlphabet) {
  const clause = normalizeQuotesAndWhitespace(rawClause)
  const cLower = clause.toLowerCase()

  const isNegated = /\b(not|no|never|without|neither|nor|don't|doesn't|do\s+not|does\s+not|must\s+not|cannot|avoid|avoiding)\b/i.test(cLower)
  let alphabet = [...baseAlphabet]

  const wrapResult = (dfa, desc, negatable = true) => {
    const finalDFA = negatable && isNegated ? complementDFA(dfa) : dfa
    const finalDesc = negatable && isNegated ? `NOT (${desc})` : desc
    return { dfa: finalDFA, desc: finalDesc, alphabet: finalDFA.alphabet }
  }

  // A. "consecutive <N> <sym>s" or "consecutive <pat>"
  // e.g., "do not contain consecutive 11", "no consecutive 1s", "contains two consecutive 0s"
  const consecWordMatch = cLower.match(
    /(?:(zero|one|two|three|four|five|\d+)\s+)?consecutive\s+(['"]?[a-z0-9]+'?s?['"]?)/i
  )
  if (consecWordMatch) {
    const count = consecWordMatch[1] ? parseCountNumber(consecWordMatch[1]) : null
    const rawTarget = consecWordMatch[2].replace(/['"]/g, '')
    if (/^[a-z0-9]{2,}$/.test(rawTarget) && !/^(zeros|ones|[a-z0-9]'?s)$/i.test(rawTarget)) {
      alphabet = ensureSymbolsInAlphabet(alphabet, rawTarget)
      return wrapResult(buildSubstringDFA(rawTarget, alphabet), `contains consecutive "${rawTarget}"`)
    }
    const sym = normalizeSymbolToken(rawTarget)
    if (sym) {
      const k = count && count >= 2 && count <= 6 ? count : 2
      const pat = sym.repeat(k)
      alphabet = ensureSymbolsInAlphabet(alphabet, pat)
      return wrapResult(buildSubstringDFA(pat, alphabet), `contains consecutive "${pat}"`)
    }
  }

  // B. Prefix: "starts with X", "begins with X", "prefix X"
  const prefixMatch = cLower.match(
    /(?:starts?|starting|begins?|beginning|prefix)\s+(?:with\s+)?['"]?([a-z0-9]+)['"]?/i
  )
  if (prefixMatch && prefixMatch[1]) {
    const pat = prefixMatch[1]
    if (!/^(the|a|an|all|any|string|strings|same|different)$/.test(pat)) {
      alphabet = ensureSymbolsInAlphabet(alphabet, pat)
      return wrapResult(buildPrefixDFA(pat, alphabet), `starts with "${pat}"`)
    }
  }

  // C. Suffix: "ends with X", "ends in X", "last symbols are X", "suffix X"
  const suffixMatch = cLower.match(
    /(?:ends?|ending|suffix)\s+(?:with|in)?\s*['"]?([a-z0-9]+)['"]?/i
  )
  if (suffixMatch && suffixMatch[1]) {
    const pat = suffixMatch[1]
    if (!/^(the|a|an|all|any|string|strings|same|different)$/.test(pat)) {
      alphabet = ensureSymbolsInAlphabet(alphabet, pat)
      return wrapResult(buildSuffixDFA(pat, alphabet), `ends with "${pat}"`)
    }
  }

  // D. Substring: "contains X", "containing the substring X", "with substring X", "has X as a substring"
  const subMatch =
    cLower.match(/(?:contains?|containing|includes?|including)\s+(?:the\s+)?(?:substring\s+|pattern\s+|string\s+)?['"]?([a-z0-9]+)['"]?/i) ||
    cLower.match(/(?:with|has|having)\s+['"]?([a-z0-9]+)['"]?\s+as\s+(?:a\s+)?substring/i) ||
    cLower.match(/substring\s+['"]?([a-z0-9]+)['"]?/i)
  if (subMatch && subMatch[1]) {
    const pat = subMatch[1]
    if (!/^(the|a|an|all|any|string|strings|consecutive|even|odd|at)$/.test(pat)) {
      alphabet = ensureSymbolsInAlphabet(alphabet, pat)
      return wrapResult(buildSubstringDFA(pat, alphabet), `contains substring "${pat}"`)
    }
  }

  // E. Parity: "even/odd number/count of 0s / zeros / 1s / a's"
  const parityMatch = cLower.match(
    /(even|odd)\s+(?:number|no\.?|count)\s+(?:of\s+)?(['"]?[a-z0-9]+'?s?['"]?)/i
  )
  if (parityMatch) {
    const isEven = parityMatch[1].toLowerCase() === 'even'
    const sym = normalizeSymbolToken(parityMatch[2])
    if (sym) {
      alphabet = ensureSymbolsInAlphabet(alphabet, sym)
      return wrapResult(
        buildParityDFA(sym, isEven, alphabet),
        `${isEven ? 'even' : 'odd'} number of "${sym}"s`
      )
    }
  }

  // F. Symbol count divisible by K: "number of 0s is divisible by 3"
  const symDivMatch = cLower.match(
    /(?:number|count)\s+of\s+(['"]?[a-z0-9]+'?s?['"]?)\s+(?:is\s+)?(?:divisible\s+by|a\s+multiple\s+of)\s+(\d+)/i
  )
  if (symDivMatch) {
    const sym = normalizeSymbolToken(symDivMatch[1])
    const mod = parseInt(symDivMatch[2], 10)
    if (sym && mod >= 2 && mod <= 8) {
      alphabet = ensureSymbolsInAlphabet(alphabet, sym)
      return wrapResult(
        buildSymbolCountModDFA(sym, mod, 0, alphabet),
        `count of "${sym}" divisible by ${mod}`
      )
    }
  }

  // G. Symbol counting: "at least 2 ones", "at most 3 0s", "exactly 2 a's", "more than 1 zero"
  const countMatch = cLower.match(
    /(at\s*least|atleast|at\s*most|atmost|exactly|exact|more\s+than|greater\s+than|fewer\s+than|less\s+than)\s+(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+(['"]?[a-z0-9]+'?s?['"]?)/i
  )
  if (countMatch) {
    const rawOp = countMatch[1].replace(/\s+/g, '').toLowerCase()
    let K = parseCountNumber(countMatch[2])
    const sym = normalizeSymbolToken(countMatch[3])
    let mode = null
    if (rawOp === 'atleast') mode = 'atleast'
    else if (rawOp === 'atmost') mode = 'atmost'
    else if (rawOp === 'exactly' || rawOp === 'exact') mode = 'exactly'
    else if (rawOp === 'morethan' || rawOp === 'greaterthan') { mode = 'atleast'; if (K !== null) K += 1 }
    else if (rawOp === 'fewerthan' || rawOp === 'lessthan') { mode = 'atmost'; if (K !== null) K -= 1 }

    if (mode && K !== null && K >= 0 && K <= 8 && sym) {
      alphabet = ensureSymbolsInAlphabet(alphabet, sym)
      return wrapResult(
        buildSymbolCountDFA(sym, mode, K, alphabet),
        `${mode} ${K} "${sym}"(s)`
      )
    }
  }

  // H. Length constraints
  const lenDivMatch = cLower.match(
    /length\s+(?:is\s+)?(?:a\s+)?(?:divisible\s+by|multiple\s+of)\s+(\d+)/i
  )
  if (lenDivMatch) {
    const N = parseInt(lenDivMatch[1], 10)
    if (N >= 2 && N <= 8) {
      return wrapResult(buildLengthDFA('divisible', N, alphabet), `length divisible by ${N}`)
    }
  }

  const lenParityMatch = cLower.match(/(?:(even|odd)\s+length|length\s+is\s+(even|odd))/i)
  if (lenParityMatch) {
    const kind = (lenParityMatch[1] || lenParityMatch[2]).toLowerCase()
    const dfa = buildLengthDFA('divisible', 2, alphabet)
    return wrapResult(
      kind === 'even' ? dfa : complementDFA(dfa),
      `${kind} string length`
    )
  }

  const lenCmpMatch = cLower.match(
    /length\s+(?:of\s+|is\s+)?(?:(at\s*least|atleast|at\s*most|atmost|exactly|>=|<=|=)\s*)?(\d+)/i
  )
  if (lenCmpMatch) {
    const op = (lenCmpMatch[1] || 'exactly').replace(/\s+/g, '').toLowerCase()
    const N = parseInt(lenCmpMatch[2], 10)
    if (N >= 0 && N <= 8) {
      const mode = (op === 'atleast' || op === '>=') ? 'atleast' : (op === 'atmost' || op === '<=') ? 'atmost' : 'exactly'
      return wrapResult(buildLengthDFA(mode, N, alphabet), `length ${mode} ${N}`)
    }
  }

  // I. Binary numbers divisible by K (e.g. "Binary numbers divisible by 3")
  const binDivMatch = cLower.match(
    /(?:binary\s+(?:number|numbers|string|strings|integer|integers|value|values)?\s*(?:that\s+are\s+|which\s+are\s+|is\s+)?)?(?:divisible\s+by|multiple\s+of)\s+(\d+)/i
  )
  if (binDivMatch && !/length|number\s+of|count\s+of/.test(cLower)) {
    const K = parseInt(binDivMatch[1], 10)
    if (K >= 2 && K <= 10) {
      const requireNonEmpty = /\b(non-empty|nonempty|positive|greater\s+than\s+0|>\s*0)\b/i.test(cLower)
      return wrapResult(
        buildBinaryDivisibleDFA(K, ['0', '1'], { requireNonEmpty }),
        `binary numbers divisible by ${K}`
      )
    }
  }

  // J. K-th symbol from left/start or right/end
  const nthMatch = cLower.match(
    /(\d+)(?:st|nd|rd|th)\s+(?:symbol|character|char|bit|letter)\s+(?:from\s+(?:the\s+)?)?(left|start|beginning|right|end)\s+(?:is|=)\s*['"]?([a-z0-9])['"]?/i
  )
  if (nthMatch) {
    const k = parseInt(nthMatch[1], 10)
    const dir = nthMatch[2].toLowerCase()
    const sym = nthMatch[3]
    if (k >= 1 && k <= 4) {
      alphabet = ensureSymbolsInAlphabet(alphabet, sym)
      if (dir === 'left' || dir === 'start' || dir === 'beginning') {
        return wrapResult(buildNthFromStartDFA(k, sym, alphabet), `${k}-th symbol from start is "${sym}"`)
      }
      if (k <= 3 && alphabet.length <= 2) {
        return wrapResult(buildNthFromEndDFA(k, sym, alphabet), `${k}-th symbol from end is "${sym}"`)
      }
    }
  }

  // K. Every <sym> is followed by <str>
  const followMatch = cLower.match(
    /every\s+['"]?([a-z0-9])['"]?\s+(?:is\s+)?(?:immediately\s+)?followed\s+by\s+['"]?([a-z0-9]+)['"]?/i
  )
  if (followMatch) {
    const sym = followMatch[1]
    const followStr = followMatch[2]
    alphabet = ensureSymbolsInAlphabet(alphabet, sym + followStr)
    return wrapResult(buildEveryFollowedByDFA(sym, followStr, alphabet), `every "${sym}" is followed by "${followStr}"`)
  }

  return null
}

function parseDFALanguageQuery(query, baseAlphabet) {
  const clean = normalizeQuotesAndWhitespace(query)
  const qLower = clean.toLowerCase()

  // 1. Whole-query special forms
  if (/(?:starts?|begins?)\s+and\s+ends?\s+with\s+(?:the\s+)?same\s+(?:symbol|character|bit|letter)/i.test(qLower)) {
    const dfa = buildSameStartEndDFA(baseAlphabet, true)
    return {
      dfa: finalizeAutomaton(dfa),
      title: `DFA: Starts and ends with the same symbol over {${baseAlphabet.join(', ')}}`,
      interpretation: `Accepts non-empty strings over Σ = {${baseAlphabet.join(', ')}} whose first and last symbols are identical.`,
    }
  }
  if (/(?:starts?|begins?)\s+and\s+ends?\s+with\s+(?:different|distinct)\s+(?:symbol|character|bit|letter)/i.test(qLower)) {
    const dfa = buildSameStartEndDFA(baseAlphabet, false)
    return {
      dfa: finalizeAutomaton(dfa),
      title: `DFA: Starts and ends with different symbols over {${baseAlphabet.join(', ')}}`,
      interpretation: `Accepts strings over Σ = {${baseAlphabet.join(', ')}} whose first and last symbols differ.`,
    }
  }

  // 2. Explicit regular expression inside DFA query (if no natural-language condition)
  const explicitRe = extractExplicitRegex(clean)
  if (explicitRe && !/\b(starts?|ends?|contains?|even|odd|divisible|length|at\s*least|at\s*most|exactly)\b/i.test(qLower)) {
    try {
      const enfa = regexToENFA(explicitRe, baseAlphabet)
      const { dfa } = nfaToDFA(enfa)
      const { minimized } = minimizeDFA(dfa)
      return {
        dfa: minimized,
        title: `DFA for regular expression ${explicitRe}`,
        interpretation: `Minimal DFA equivalent to the regular expression ${explicitRe} over Σ = {${minimized.alphabet.join(', ')}}.`,
      }
    } catch {
      // fall through to clause parsing
    }
  }

  // 3. Preprocess shorthands like "even number of 0s and 1s" or "contains 00 or 11"
  let expanded = clean
    .replace(
      /\b(even|odd)\s+(number|count|no\.?)\s+of\s+(['"]?[a-z0-9]+'?s?['"]?)\s+and\s+(?!(?:an|the|even|odd)\b)(['"]?[a-z0-9]+'?s?['"]?)(?=\s|[.,;?!]|$)/gi,
      '$1 $2 of $3 and $1 $2 of $4'
    )
    .replace(/\b(starts?|starting|begins?|beginning)\s+and\s+(ends?|ending)\s+with\s+(['"]?[a-z0-9]+['"]?)/gi, '$1 with $3 and $2 with $3')
    .replace(
      /\b(starts?\s+with|starting\s+with|begins?\s+with|ends?\s+with|ending\s+with|contains?|containing)\s+(['"]?[a-z0-9]+['"]?)\s+(and|or)\s+(?!(?:starts?|starting|begins?|ends?|ending|contains?|containing|even|odd|not|do|does|no|never|without|length|at|binary|every|the|a|an)\b)(['"]?[a-z0-9]+['"]?)(?=\s|[.,;?!]|$)/gi,
      '$1 $2 $3 $1 $4'
    )

  // Remove outer alphabet boilerplate before splitting compound clauses
  const stripped = expanded
    .replace(/\b(?:over|with\s+alphabet|alphabet)\s*(?:Σ|sigma)?\s*=?\s*\{[^}]+\}/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  // Split on " and " / " or " / " but " / ","
  const hasOr = /\s+or\s+/i.test(stripped)
  const hasAnd = /\s+(?:and|but|while)\s+/i.test(stripped)

  // Only attempt compound split if both "and" and "or" are not ambiguously mixed
  if (!(hasOr && hasAnd)) {
    const splitter = hasOr ? /\s+or\s+/i : /\s+(?:and|but|while)\s+|,\s*/i
    const rawParts = stripped.split(splitter).map((s) => s.trim()).filter(Boolean)

    if (rawParts.length > 1) {
      const parsedParts = []
      let currentAlpha = [...baseAlphabet]
      for (const part of rawParts) {
        const res = parseSingleDFAClause(part, currentAlpha)
        if (res) {
          parsedParts.push(res)
          currentAlpha = ensureSymbolsInAlphabet(currentAlpha, res.alphabet.join(''))
        }
      }

      // Only combine if at least 2 distinct clauses parsed, AND all non-boilerplate parts parsed
      const meaningfulParts = rawParts.filter((p) => stripAlphabetBoilerplate(p).length > 3)
      if (parsedParts.length >= 2 && parsedParts.length >= meaningfulParts.length) {
        // Align alphabets across all sub-DFAs before product
        const aligned = parsedParts.map((p) =>
          p.dfa.alphabet.length === currentAlpha.length
            ? p.dfa
            : parseSingleDFAClause(rawParts[parsedParts.indexOf(p)], currentAlpha)?.dfa || p.dfa
        )
        const op = hasOr ? 'or' : 'and'
        let combined = aligned[0]
        for (let i = 1; i < aligned.length; i++) {
          combined = productDFA(combined, aligned[i], op)
        }
        const finalDFA = finalizeAutomaton(combined)
        const descJoined = parsedParts.map((p) => p.desc).join(op === 'or' ? ' OR ' : ' AND ')
        return {
          dfa: finalDFA,
          title: `DFA: ${descJoined}`,
          interpretation: `Product DFA recognizing strings over Σ = {${finalDFA.alphabet.join(', ')}} satisfying: ${descJoined}.`,
        }
      }
    }
  }

  // 4. Single clause fallback
  const single = parseSingleDFAClause(stripped, baseAlphabet)
  if (single) {
    const finalDFA = finalizeAutomaton(single.dfa)
    return {
      dfa: finalDFA,
      title: `DFA: ${single.desc}`,
      interpretation: `DFA over Σ = {${finalDFA.alphabet.join(', ')}} accepting strings that satisfy: ${single.desc}.`,
    }
  }

  return null
}

function formatDFASolutionObject(parsedResult) {
  const { dfa, interpretation } = parsedResult
  const stateDescLines = dfa.states.map((s) => {
    const role = s === dfa.startState ? ' [Initial]' : ''
    const acc = dfa.finalStates.includes(s) ? ' [Accepting]' : ''
    const trap = (dfa.trapStates || []).includes(s) ? ' [Trap/Dead]' : ''
    const detail = dfa.stateDescriptions?.[s] || `State ${s}`
    return `${s}${role}${acc}${trap}: ${detail}`
  })

  return {
    ...dfa,
    explanation: [
      `Problem Interpretation: ${interpretation}`,
      ...stateDescLines,
      `Initial state is ${dfa.startState}; Final (accepting) state set F = {${dfa.finalStates.join(', ') || '∅'}}.`,
    ],
    keyTakeaway: `${interpretation} Total states: ${dfa.states.length} (Alphabet Σ = {${dfa.alphabet.join(', ')}}).`,
  }
}

// ─── 5. NFA Synthesizer ───────────────────────────────────────────────────────

function synthesizeNFASolution(query, qLower, alphabet) {
  const clean = normalizeQuotesAndWhitespace(query)

  // Suffix NFA
  const suffixMatch = qLower.match(/(?:ends?|ending)\s+(?:with|in)?\s*['"]?([a-z0-9]+)['"]?/i)
  if (suffixMatch && suffixMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = suffixMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const K = pat.length
    const states = Array.from({ length: K + 1 }, (_, i) => `q${i}`)
    const transitions = [
      ...alpha.map((s) => ({ from: 'q0', to: 'q0', symbol: s })),
      ...pat.split('').map((ch, i) => ({ from: `q${i}`, to: `q${i + 1}`, symbol: ch })),
    ]
    const nfa = finalizeAutomaton(
      {
        type: 'automaton',
        label: 'NFA',
        states,
        alphabet: alpha,
        startState: 'q0',
        finalStates: [`q${K}`],
        trapStates: [],
        transitions,
      },
      { isNFA: true, seedAccepted: [pat, alpha[0] + pat], seedRejected: ['', pat.slice(0, -1)] }
    )
    return {
      ...nfa,
      explanation: [
        `State q0 self-loops on all symbols {${alpha.join(', ')}} while nondeterministically guessing where suffix "${pat}" starts.`,
        ...pat.split('').map((ch, i) => `On "${ch}", advance from q${i} to q${i + 1}.`),
        `State q${K} is the accepting state; branches that guessed early terminate cleanly.`,
      ],
      keyTakeaway: `Suffix NFA requires ${K + 1} states using nondeterministic guessing on q0.`,
    }
  }

  // Substring NFA
  const subMatch = qLower.match(/(?:contains?|containing|substring)\s+(?:the\s+)?(?:substring\s+)?['"]?([a-z0-9]+)['"]?/i)
  if (subMatch && subMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = subMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const K = pat.length
    const states = Array.from({ length: K + 1 }, (_, i) => `q${i}`)
    const transitions = [
      ...alpha.map((s) => ({ from: 'q0', to: 'q0', symbol: s })),
      ...pat.split('').map((ch, i) => ({ from: `q${i}`, to: `q${i + 1}`, symbol: ch })),
      ...alpha.map((s) => ({ from: `q${K}`, to: `q${K}`, symbol: s })),
    ]
    const nfa = finalizeAutomaton(
      {
        type: 'automaton',
        label: 'NFA',
        states,
        alphabet: alpha,
        startState: 'q0',
        finalStates: [`q${K}`],
        trapStates: [],
        transitions,
      },
      { isNFA: true, seedAccepted: [pat, alpha[0] + pat + alpha[0]], seedRejected: [''] }
    )
    return {
      ...nfa,
      explanation: [
        `State q0 loops on all symbols {${alpha.join(', ')}}, nondeterministically branching on "${pat[0]}".`,
        ...pat.split('').map((ch, i) => `Reading "${ch}" advances q${i} → q${i + 1}.`),
        `Accept state q${K} loops on all symbols once "${pat}" has been matched.`,
      ],
      keyTakeaway: `Substring NFA recognizes "${pat}" anywhere in the string with ${K + 1} states.`,
    }
  }

  // Prefix NFA
  const prefixMatch = qLower.match(/(?:starts?|starting|begins?|beginning)\s+(?:with\s+)?['"]?([a-z0-9]+)['"]?/i)
  if (prefixMatch && prefixMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = prefixMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const K = pat.length
    const states = Array.from({ length: K + 1 }, (_, i) => `q${i}`)
    const transitions = [
      ...pat.split('').map((ch, i) => ({ from: `q${i}`, to: `q${i + 1}`, symbol: ch })),
      ...alpha.map((s) => ({ from: `q${K}`, to: `q${K}`, symbol: s })),
    ]
    const nfa = finalizeAutomaton(
      {
        type: 'automaton',
        label: 'NFA',
        states,
        alphabet: alpha,
        startState: 'q0',
        finalStates: [`q${K}`],
        trapStates: [],
        transitions,
      },
      { isNFA: true, seedAccepted: [pat, pat + alpha[0]], seedRejected: [''] }
    )
    return {
      ...nfa,
      explanation: [
        `State q0..q${K} match the exact prefix "${pat}" without needing an explicit trap state.`,
        `Any invalid symbol along the prefix simply has no transition and halts.`,
        `State q${K} is accepting and self-loops on all symbols {${alpha.join(', ')}}.`,
      ],
      keyTakeaway: `Prefix NFA omits dead states because missing transitions automatically reject.`,
    }
  }

  // Explicit regex → ε-free NFA
  const re = extractExplicitRegex(clean)
  if (re) {
    try {
      const enfa = regexToENFA(re, alphabet)
      const { nfa } = enfaToNFA(enfa)
      return {
        ...nfa,
        label: 'NFA',
        explanation: [
          `Compiled regular expression "${re}" via Thompson's construction and ε-elimination.`,
          `Start state: ${nfa.startState}; Final state(s): {${nfa.finalStates.join(', ')}}.`,
        ],
        keyTakeaway: `Equivalent ε-free NFA compiled directly for ${re}.`,
      }
    } catch {
      return null
    }
  }

  return null
}

// ─── 6. ε-NFA & Regex Synthesizers (No Hardcoded Templates!) ───────────────────

function synthesizeENFASolution(query, qLower, alphabet) {
  const clean = normalizeQuotesAndWhitespace(query)
  const re = extractExplicitRegex(clean)
  if (re) {
    try {
      const enfa = regexToENFA(re, alphabet)
      return {
        ...enfa,
        explanation: [
          `Constructed ε-NFA for regular expression "${re}" using Thompson's construction.`,
          `Start state: ${enfa.startState}; Accepting state(s): {${enfa.finalStates.join(', ')}}.`,
          `ε-transitions connect sequential sub-automata, union branches, and Kleene closures.`,
        ],
        keyTakeaway: `Thompson's construction produces a verified ε-NFA directly for "${re}" with ${enfa.states.length} states.`,
      }
    } catch {
      return null
    }
  }
  return null
}

function buildRegexFromLanguageQuery(query, alphabet) {
  const qLower = normalizeQuotesAndWhitespace(query).toLowerCase()
  const unionAlpha = `(${alphabet.join(' + ')})*`

  const prefixMatch = qLower.match(/(?:starts?|starting|begins?)\s+(?:with\s+)?['"]?([a-z0-9]+)['"]?/i)
  if (prefixMatch && prefixMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = prefixMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const star = `(${alpha.join(' + ')})*`
    return {
      expr: `${pat}${star}`,
      langDesc: `Strings over {${alpha.join(', ')}} starting with "${pat}"`,
      breakdown: [
        { part: pat, meaning: `Exact required prefix "${pat}"` },
        { part: star, meaning: `Zero or more trailing symbols from Σ = {${alpha.join(', ')}}` },
      ],
      dfa: finalizeAutomaton(buildPrefixDFA(pat, alpha)),
    }
  }

  const suffixMatch = qLower.match(/(?:ends?|ending)\s+(?:with|in)?\s*['"]?([a-z0-9]+)['"]?/i)
  if (suffixMatch && suffixMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = suffixMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const star = `(${alpha.join(' + ')})*`
    return {
      expr: `${star}${pat}`,
      langDesc: `Strings over {${alpha.join(', ')}} ending with "${pat}"`,
      breakdown: [
        { part: star, meaning: `Any arbitrary prefix from Σ = {${alpha.join(', ')}}` },
        { part: pat, meaning: `Exact required suffix "${pat}"` },
      ],
      dfa: finalizeAutomaton(buildSuffixDFA(pat, alpha)),
    }
  }

  const subMatch = qLower.match(/(?:contains?|containing|substring)\s+(?:the\s+)?(?:substring\s+)?['"]?([a-z0-9]+)['"]?/i)
  if (subMatch && subMatch[1] && !/\band\b|\bor\b|\bnot\b/i.test(qLower)) {
    const pat = subMatch[1]
    const alpha = ensureSymbolsInAlphabet(alphabet, pat)
    const star = `(${alpha.join(' + ')})*`
    return {
      expr: `${star}${pat}${star}`,
      langDesc: `Strings over {${alpha.join(', ')}} containing "${pat}" as a substring`,
      breakdown: [
        { part: star, meaning: `Any leading prefix` },
        { part: pat, meaning: `Mandatory substring "${pat}"` },
        { part: star, meaning: `Any trailing suffix` },
      ],
      dfa: finalizeAutomaton(buildSubstringDFA(pat, alpha)),
    }
  }

  // Literal string or simple union
  if (/even\s+length|length\s+is\s+even/i.test(qLower)) {
    const pair = `(${alphabet.map((x) => alphabet.map((y) => x + y).join(' + ')).join(' + ')})*`
    return {
      expr: pair,
      langDesc: `Strings of even length over {${alphabet.join(', ')}}`,
      breakdown: [
        { part: pair, meaning: `Zero or more pairs of symbols from Σ = {${alphabet.join(', ')}}` },
      ],
      dfa: finalizeAutomaton(buildLengthDFA('divisible', 2, alphabet)),
    }
  }

  void unionAlpha
  return null
}

function synthesizeRegexSolution(query, qLower, alphabet) {
  const clean = normalizeQuotesAndWhitespace(query)
  const re = extractExplicitRegex(clean)

  if (re) {
    try {
      const enfa = regexToENFA(re, alphabet)
      const { dfa } = nfaToDFA(enfa)
      const { minimized } = minimizeDFA(dfa)
      return {
        type: 'regex',
        label: 'Regular Expression',
        expression: re,
        language: `Language L(${re}) over Σ = {${minimized.alphabet.join(', ')}}`,
        breakdown: [
          { part: re, meaning: `Compiled via Thompson's ε-NFA → Subset Construction → Minimal DFA` },
        ],
        acceptedStrings: minimized.acceptedStrings,
        rejectedStrings: minimized.rejectedStrings,
        equivalentDFA: {
          ...minimized,
          label: 'Equivalent Minimal DFA',
        },
        keyTakeaway: `Kleene's Theorem guarantees an equivalent DFA for "${re}" (minimal DFA has ${minimized.states.length} states).`,
      }
    } catch {
      return null
    }
  }

  const fromLang = buildRegexFromLanguageQuery(clean, alphabet)
  if (fromLang) {
    return {
      type: 'regex',
      label: 'Regular Expression',
      expression: fromLang.expr,
      language: fromLang.langDesc,
      breakdown: fromLang.breakdown,
      acceptedStrings: fromLang.dfa.acceptedStrings,
      rejectedStrings: fromLang.dfa.rejectedStrings,
      equivalentDFA: {
        ...fromLang.dfa,
        label: 'Equivalent DFA',
      },
      keyTakeaway: `Regular expression "${fromLang.expr}" corresponds exactly to ${fromLang.langDesc}.`,
    }
  }

  return null
}

// ─── 7. Real Conversion & Minimization Synthesizers ───────────────────────────

function synthesizeMinimizationSolution(query, alphabet) {
  // 1. Explicit DFA transitions in query
  const explicit = parseExplicitAutomatonSpec(query, alphabet)
  if (explicit) {
    const val = validateAutomaton(explicit, { requireCompleteDFA: true })
    if (val.valid) {
      const { minimized, steps } = minimizeDFA(explicit)
      return {
        type: 'minimization',
        label: 'DFA Minimization',
        original: { ...explicit, label: 'Original DFA' },
        steps,
        minimized,
        keyTakeaway: `Myhill–Nerode partition refinement reduced the DFA from ${explicit.states.length} states to ${minimized.states.length} minimal states.`,
      }
    }
  }

  // 2. Language-described DFA minimization
  const dfaParsed = parseDFALanguageQuery(query, alphabet)
  if (dfaParsed) {
    const { minimized, steps } = minimizeDFA(dfaParsed.dfa)
    return {
      type: 'minimization',
      label: 'DFA Minimization',
      original: { ...dfaParsed.dfa, label: 'Constructed DFA' },
      steps,
      minimized,
      keyTakeaway: `Constructed the DFA for "${dfaParsed.title.replace(/^DFA:\s*/, '')}" and verified its minimal ${minimized.states.length}-state quotient DFA.`,
    }
  }

  return null
}

function synthesizeConversionSolution(topicId, query, qLower, alphabet) {
  const explicit = parseExplicitAutomatonSpec(query, alphabet)

  if (topicId === 'dfa2nfa') {
    let source = explicit
    if (!source) {
      const parsed = parseDFALanguageQuery(query, alphabet)
      if (parsed) source = parsed.dfa
    }
    if (!source) return null
    const { nfa, steps } = dfaToNFA(source)
    return {
      type: 'conversion',
      conversionName: 'DFA → NFA Conversion',
      original: { ...source, label: 'Original DFA' },
      steps,
      result: nfa,
      keyTakeaway: `Every DFA is an NFA; dead/trap states can be pruned, yielding a ${nfa.states.length}-state NFA.`,
    }
  }

  if (topicId === 'nfa2dfa') {
    let source = explicit
    if (!source) {
      source = synthesizeNFASolution(query, qLower, alphabet)
    }
    if (!source) return null
    const { dfa, steps } = nfaToDFA(source)
    return {
      type: 'conversion',
      conversionName: 'NFA → DFA (Subset Construction)',
      original: { ...source, label: 'Original NFA' },
      steps,
      result: dfa,
      keyTakeaway: `Subset construction converted the ${source.states.length}-state NFA into an equivalent ${dfa.states.length}-state DFA.`,
    }
  }

  if (topicId === 'enfa2dfa') {
    let source = explicit
    if (!source) {
      const re = extractExplicitRegex(query)
      if (re) {
        try { source = regexToENFA(re, alphabet) } catch { source = null }
      }
    }
    if (!source) return null
    const { dfa, steps } = nfaToDFA(source)
    return {
      type: 'conversion',
      conversionName: 'ε-NFA → DFA (ε-Closure + Subset Construction)',
      original: { ...source, label: 'Original ε-NFA' },
      steps,
      result: dfa,
      keyTakeaway: `ε-closure + subset construction converted the ε-NFA into an equivalent ${dfa.states.length}-state DFA.`,
    }
  }

  if (topicId === 'enfa2nfa') {
    let source = explicit
    if (!source) {
      const re = extractExplicitRegex(query)
      if (re) {
        try { source = regexToENFA(re, alphabet) } catch { source = null }
      }
    }
    if (!source) return null
    const { nfa, steps } = enfaToNFA(source)
    return {
      type: 'conversion',
      conversionName: 'ε-NFA → ε-Free NFA (ε-Elimination)',
      original: { ...source, label: 'Original ε-NFA' },
      steps,
      result: nfa,
      keyTakeaway: `ε-elimination computed direct transitions via ε-closure(δ(ε-closure(q), a)).`,
    }
  }

  if (topicId === 'diag2tt') {
    if (!explicit) return null
    return {
      type: 'diagram2table',
      label: 'Diagram → Tuple & Table',
      automaton: explicit,
      quiz: {
        tuple: `M = ({${explicit.states.join(', ')}}, {${explicit.alphabet.join(', ')}}, δ, ${explicit.startState}, {${explicit.finalStates.join(', ')}})`,
        Q: `{${explicit.states.join(', ')}}`,
        Sigma: `{${explicit.alphabet.join(', ')}}`,
        q0: explicit.startState,
        F: `{${explicit.finalStates.join(', ')}}`,
        language: `Language recognized by the specified ${explicit.states.length}-state automaton.`,
        acceptedExamples: explicit.acceptedStrings,
        rejectedExamples: explicit.rejectedStrings,
      },
      keyTakeaway: 'Extracted formal 5-tuple and verified accepted/rejected strings directly from the specified transition function.',
    }
  }

  return null
}

// ─── 8. Pumping Lemma (Exact Match Only — No Blind Substitution) ───────────────

function synthesizePumpingLemmaSolution(query) {
  const clean = normalizeQuotesAndWhitespace(query)
  // Only handle the exact L = {a^n b^n} or {0^n 1^n} family when exponents match 1:1
  const match = clean.match(/\{\s*([a-z0-9])\s*(?:\^n|ⁿ)\s*([a-z0-9])\s*(?:\^n|ⁿ)\s*(?:\||$|\})/i)
  if (!match) return null
  if (/2n|3n|\b[mkij]\b|\+|≠|!=|<=|>=|<|>/.test(clean.replace(/n\s*(?:≥|>=)\s*[01]/gi, ''))) {
    return null
  }
  const c1 = match[1]
  const c2 = match[2]
  if (c1 === c2) return null

  return {
    type: 'pumping_lemma',
    label: 'Pumping Lemma Non-Regularity Proof',
    claim: `Theorem: The language L = { ${c1}ⁿ${c2}ⁿ | n ≥ 0 } over Σ = {${c1}, ${c2}} is not regular.`,
    language: `L = { ${c1}ⁿ${c2}ⁿ | n ≥ 0 }`,
    pumpingLength: 'p ≥ 1 (guaranteed by Pumping Lemma if L were regular)',
    chosenString: `s = ${c1}ᵖ${c2}ᵖ ∈ L (|s| = 2p ≥ p)`,
    adversarialGame: [
      { actor: '1. Adversary Claims Regularity', action: `Asserts L is regular with pumping length p ≥ 1.` },
      { actor: '2. Prover Selects String', action: `Chooses s = ${c1}ᵖ${c2}ᵖ ∈ L (|s| = 2p ≥ p).` },
      { actor: '3. Adversary Decomposes String', action: `Decomposes s = xyz with |y| ≥ 1 and |xy| ≤ p.` },
      { actor: '4. Prover Pumps & Contradicts', action: `Since |xy| ≤ p, y = ${c1}ᵏ (k ≥ 1). Pumping i = 0 gives ${c1}ᵖ⁻ᵏ${c2}ᵖ ∉ L.` },
    ],
    proofSteps: [
      {
        stepNum: 1,
        title: 'Assume L is regular for contradiction',
        description: 'Suppose L is regular. By the Pumping Lemma, there exists p ≥ 1 such that any s ∈ L with |s| ≥ p splits as s = xyz with |y| ≥ 1, |xy| ≤ p, and xyⁱz ∈ L for all i ≥ 0.',
      },
      {
        stepNum: 2,
        title: `Choose s = ${c1}ᵖ${c2}ᵖ`,
        description: `Clearly s ∈ L and |s| = 2p ≥ p.`,
      },
      {
        stepNum: 3,
        title: 'Constrain y using |xy| ≤ p',
        description: `The first p symbols of s are all "${c1}". Hence x = ${c1}ʲ, y = ${c1}ᵏ (k ≥ 1), and z = ${c1}ᵖ⁻ʲ⁻ᵏ${c2}ᵖ.`,
      },
      {
        stepNum: 4,
        title: 'Pump with i = 0 (or i = 2) for contradiction',
        description: `xy⁰z = ${c1}ᵖ⁻ᵏ${c2}ᵖ has p - k < p occurrences of "${c1}" and p occurrences of "${c2}". Thus xy⁰z ∉ L, contradicting the Pumping Lemma. ∎`,
      },
    ],
    keyTakeaway: `Finite automata cannot track unbounded equal counts of "${c1}" and "${c2}".`,
  }
}

// ─── 9. Solution Validator ────────────────────────────────────────────────────

export function validateSolvedProblem(problem, originalQuery) {
  if (!problem || !problem.solution) {
    return { valid: false, reason: 'Empty solution object.' }
  }
  const cleanOrig = (originalQuery || '').trim()
  if (cleanOrig && problem.question !== cleanOrig) {
    return { valid: false, reason: 'Original question mismatch.' }
  }

  const sol = problem.solution
  const targets = []
  if (sol.equivalentDFA) targets.push({ auto: sol.equivalentDFA, requireDFA: true })
  if (sol.result) targets.push({ auto: sol.result, requireDFA: sol.result.label?.includes('DFA') })
  if (sol.minimized) targets.push({ auto: sol.minimized, requireDFA: true })
  if (sol.original) targets.push({ auto: sol.original, requireDFA: sol.type === 'minimization' || sol.original.label === 'DFA' })
  if (sol.automaton && sol.type !== 'pda') targets.push({ auto: sol.automaton, requireDFA: false })
  if (sol.states) targets.push({ auto: sol, requireDFA: sol.type === 'automaton' && sol.label === 'DFA' })

  for (const { auto, requireDFA } of targets) {
    if (!Array.isArray(auto.states)) continue
    const structural = validateAutomaton(auto, { requireCompleteDFA: !!requireDFA })
    if (!structural.valid) {
      return { valid: false, reason: structural.errors.join(' ') }
    }

    const acc = (auto === sol ? sol.acceptedStrings : auto.acceptedStrings) || sol.acceptedStrings || []
    const rej = (auto === sol ? sol.rejectedStrings : auto.rejectedStrings) || sol.rejectedStrings || []

    if (auto !== sol.original) {
      for (const item of acc) {
        const s = typeof item === 'string' ? item : item.str
        const sim = simulateAutomaton(auto, s)
        if (!sim.accepted) {
          return { valid: false, reason: `Example string "${normalizeTestString(s) || 'ε'}" listed as accepted was rejected by the automaton.` }
        }
      }
      for (const item of rej) {
        const s = typeof item === 'string' ? item : item.str
        const sim = simulateAutomaton(auto, s)
        if (sim.accepted) {
          return { valid: false, reason: `Example string "${normalizeTestString(s) || 'ε'}" listed as rejected was accepted by the automaton.` }
        }
      }
    }
  }

  return { valid: true }
}

// ─── 10. Topic Guidance & Main Dispatcher ─────────────────────────────────────

const TOPIC_SUPPORTED_PATTERNS = {
  dfa: [
    'Prefix: "Construct a DFA over Σ = {0,1} that accepts all strings starting with 00"',
    'Suffix: "Construct a DFA over Σ = {0,1} that accepts all strings ending with 11"',
    'Substring: "Construct a DFA accepting strings containing 001"',
    'Negated substring: "Construct a DFA for strings that do not contain consecutive 11"',
    'Compound parity: "Construct a DFA for strings with an even number of 0s and an even number of 1s"',
    'Divisibility: "Construct a DFA for binary numbers divisible by 3"',
  ],
  nfa: [
    'Suffix: "Construct NFA for strings ending with 01"',
    'Substring: "NFA accepting strings containing 101"',
    'Prefix: "NFA for strings starting with 00"',
  ],
  enfa: [
    'Regex: "ε-NFA for (0+1)*01"',
    'Concatenation/Union: "ε-NFA for a*b*"',
  ],
  dfamin: [
    'Language: "Minimize DFA for strings ending with 11"',
    'Explicit transitions: "Minimize DFA States: {q0,q1,q2}, Start: q0, Final: {q2}, δ: q0-a->q1..."',
  ],
  dfa2nfa: [
    'Language: "Convert DFA for strings starting with 00 to NFA"',
  ],
  nfa2dfa: [
    'Language: "Convert NFA for strings ending with 01 to DFA"',
  ],
  enfa2dfa: [
    'Regex: "Convert ε-NFA for (0+1)*01 to DFA"',
  ],
  regex: [
    'Expression: "(a + b)*abb"',
    'Expression: "(0 + 1)*01(0 + 1)*"',
    'Natural language: "Regex for strings starting with 00"',
  ],
  enfa2nfa: [
    'Regex: "Convert ε-NFA for a*b* to NFA"',
  ],
  diag2tt: [
    'Explicit automaton: "States: {q0,q1}, Start: q0, Final: {q1}, δ: q0-a->q0, q0-b->q1, q1-a->q0, q1-b->q1"',
  ],
  pumping_lemma: [
    'Non-regular proof: "Prove L = {aⁿbⁿ | n ≥ 0} is not regular"',
    'Non-regular proof: "Prove L = {0ⁿ1ⁿ | n ≥ 0} is not regular"',
  ],
}

export function solveCustomOrBankQuestion(query, activeTopicId = 'dfa') {
  if (!query || !query.trim()) {
    return {
      status: 'empty',
      message: 'Please enter a problem description.',
    }
  }

  const cleanQuery = query.trim()
  const qLower = normalizeQuotesAndWhitespace(cleanQuery).toLowerCase()
  const alphabet = detectAlphabet(cleanQuery)
  const topicMeta = SOLVER_TOPICS.find((t) => t.id === activeTopicId) || SOLVER_TOPICS[0]

  // 1. Strict Exact Bank Match (never fuzzily substitutes a different question)
  const bankMatch = findExactOrCloseBankProblem(cleanQuery, activeTopicId)
  if (bankMatch) {
    return {
      status: 'bank_match',
      problem: { ...bankMatch, question: cleanQuery },
      topicId: activeTopicId,
    }
  }

  // 2. Topic-Specific Algorithmic Synthesizers (no hardcoded textbook fallbacks!)
  let synthesizedSolution = null
  let synthesizedTitle = ''

  switch (activeTopicId) {
    case 'dfa': {
      const parsed = parseDFALanguageQuery(cleanQuery, alphabet)
      if (parsed) {
        synthesizedSolution = formatDFASolutionObject(parsed)
        synthesizedTitle = parsed.title
      }
      break
    }

    case 'nfa': {
      const nfaSol = synthesizeNFASolution(cleanQuery, qLower, alphabet)
      if (nfaSol) {
        synthesizedSolution = nfaSol
        synthesizedTitle = `NFA: ${cleanQuery}`
      }
      break
    }

    case 'enfa': {
      const enfaSol = synthesizeENFASolution(cleanQuery, qLower, alphabet)
      if (enfaSol) {
        synthesizedSolution = enfaSol
        synthesizedTitle = `ε-NFA: ${cleanQuery}`
      }
      break
    }

    case 'dfamin': {
      const minSol = synthesizeMinimizationSolution(cleanQuery, alphabet)
      if (minSol) {
        synthesizedSolution = minSol
        synthesizedTitle = `DFA Minimization: ${cleanQuery}`
      }
      break
    }

    case 'dfa2nfa':
    case 'nfa2dfa':
    case 'enfa2dfa':
    case 'enfa2nfa':
    case 'diag2tt': {
      const convSol = synthesizeConversionSolution(activeTopicId, cleanQuery, qLower, alphabet)
      if (convSol) {
        synthesizedSolution = convSol
        synthesizedTitle = `${topicMeta.label}: ${cleanQuery}`
      }
      break
    }

    case 'regex': {
      const reSol = synthesizeRegexSolution(cleanQuery, qLower, alphabet)
      if (reSol) {
        synthesizedSolution = reSol
        synthesizedTitle = `Regular Expression: ${reSol.expression}`
      }
      break
    }

    case 'pumping_lemma': {
      const plSol = synthesizePumpingLemmaSolution(cleanQuery)
      if (plSol) {
        synthesizedSolution = plSol
        synthesizedTitle = `Pumping Lemma: ${plSol.language}`
      }
      break
    }
  }

  if (synthesizedSolution) {
    const problem = {
      id: `custom_${activeTopicId}_${Date.now()}`,
      difficulty: 'Custom',
      title: synthesizedTitle,
      question: cleanQuery,
      solution: synthesizedSolution,
    }
    const validation = validateSolvedProblem(problem, cleanQuery)
    if (validation.valid) {
      return {
        status: 'synthesized',
        problem,
        topicId: activeTopicId,
      }
    }
  }

  // 3. Cannot deterministically synthesize — allow AI solver (/api/ai-solve) or request clarification
  const supported = TOPIC_SUPPORTED_PATTERNS[activeTopicId] || TOPIC_SUPPORTED_PATTERNS.dfa
  return {
    status: 'unsupported',
    isClarificationNeeded: true,
    query: cleanQuery,
    topicId: activeTopicId,
    topicName: topicMeta.label,
    reason: `Your question "${cleanQuery}" requires AI problem-solving or additional specification (e.g., transition table or explicit constraints) for ${topicMeta.label}.`,
    clarificationPrompt: `An unrelated predefined problem was NOT substituted. If the Gemini AI backend is configured, it will solve your exact question; otherwise, refine your query using one of the verified formats below:`,
    supportedPatterns: supported,
  }
}
