// api.js – Frontend API client for TOC Smart Lab database
// All database operations go through these functions
// Falls back gracefully if the backend is unreachable

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

// ── Generic fetch wrapper with error handling ─────────────────────────────

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }))
      throw new Error(err.error || `HTTP ${res.status}`)
    }
    return await res.json()
  } catch (err) {
    // Network error — backend might be down
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      console.warn('[API] Backend unreachable, using localStorage fallback')
      return null
    }
    throw err
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// PROGRESS — Full state load & clear
// ══════════════════════════════════════════════════════════════════════════════

export async function fetchProgress() {
  return apiFetch('/progress')
}

export async function clearAllProgress() {
  return apiFetch('/progress', { method: 'DELETE' })
}

export async function importProgress(data) {
  return apiFetch('/progress/import', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ══════════════════════════════════════════════════════════════════════════════
// QUIZ SCORES
// ══════════════════════════════════════════════════════════════════════════════

export async function addQuizScoreAPI(topic, score, total, timeTaken = 0, mode = 'practice') {
  return apiFetch('/quiz-scores', {
    method: 'POST',
    body: JSON.stringify({ topic, score, total, timeTaken, mode }),
  })
}

export async function fetchQuizScores() {
  return apiFetch('/quiz-scores')
}

export async function deleteQuizScore(id) {
  return apiFetch(`/quiz-scores/${id}`, { method: 'DELETE' })
}

// ══════════════════════════════════════════════════════════════════════════════
// SOLVER HISTORY
// ══════════════════════════════════════════════════════════════════════════════

export async function addSolverEntryAPI(type, input, result) {
  return apiFetch('/solver-history', {
    method: 'POST',
    body: JSON.stringify({ type, input, result }),
  })
}

export async function fetchSolverHistory() {
  return apiFetch('/solver-history')
}

export async function deleteSolverEntry(id) {
  return apiFetch(`/solver-history/${id}`, { method: 'DELETE' })
}

// ══════════════════════════════════════════════════════════════════════════════
// DIAGRAM ATTEMPTS
// ══════════════════════════════════════════════════════════════════════════════

export async function addDiagramAttemptAPI(topic, correct) {
  return apiFetch('/diagram-attempts', {
    method: 'POST',
    body: JSON.stringify({ topic, correct }),
  })
}

export async function fetchDiagramAttempts() {
  return apiFetch('/diagram-attempts')
}

// ══════════════════════════════════════════════════════════════════════════════
// REVERSE ATTEMPTS
// ══════════════════════════════════════════════════════════════════════════════

export async function addReverseAttemptAPI(correct) {
  return apiFetch('/reverse-attempts', {
    method: 'POST',
    body: JSON.stringify({ correct }),
  })
}

export async function fetchReverseAttempts() {
  return apiFetch('/reverse-attempts')
}

// ══════════════════════════════════════════════════════════════════════════════
// TOPICS VISITED
// ══════════════════════════════════════════════════════════════════════════════

export async function visitTopicAPI(topic) {
  return apiFetch('/topics-visited', {
    method: 'POST',
    body: JSON.stringify({ topic }),
  })
}

export async function fetchTopicsVisited() {
  return apiFetch('/topics-visited')
}

// ══════════════════════════════════════════════════════════════════════════════
// SESSION METADATA
// ══════════════════════════════════════════════════════════════════════════════

export async function updateSessionAPI(data) {
  return apiFetch('/session', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function fetchSession() {
  return apiFetch('/session')
}

// ══════════════════════════════════════════════════════════════════════════════
// AI SOLVER (OPTIONAL GEMINI FALLBACK)
// ══════════════════════════════════════════════════════════════════════════════

export async function solveWithAIAPI(query, topicId, topicLabel) {
  try {
    const res = await fetch(`${API_BASE}/ai-solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, topicId, topicLabel }),
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// HEALTH CHECK
// ══════════════════════════════════════════════════════════════════════════════

export async function checkHealth() {
  return apiFetch('/health')
}
