// routes.js – Express API routes for all CRUD operations
// All routes prefixed with /api in the main server

import { Router } from 'express'
import { getDb } from './db.js'
import {
  buildAISystemInstruction,
  buildAIUserPrompt,
  callGeminiWithRetry,
  validateAndNormalizeAISolution,
} from './aiValidator.js'

const router = Router()

// ══════════════════════════════════════════════════════════════════════════════
// QUIZ SCORES
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/quiz-scores — Record a new quiz result
router.post('/quiz-scores', (req, res) => {
  try {
    const { topic, score, total, timeTaken = 0, mode = 'practice' } = req.body
    if (!topic || score == null || !total) {
      return res.status(400).json({ error: 'Missing required fields: topic, score, total' })
    }
    const db = getDb()
    const stmt = db.prepare(
      'INSERT INTO quiz_scores (topic, score, total, time_taken, mode) VALUES (?, ?, ?, ?, ?)'
    )
    const result = stmt.run(topic, score, total, timeTaken, mode)
    res.json({
      id: result.lastInsertRowid,
      topic, score, total, timeTaken, mode,
      date: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[API] Error creating quiz score:', err)
    res.status(500).json({ error: 'Failed to save quiz score' })
  }
})

// GET /api/quiz-scores — Get all quiz scores (newest first, max 100)
router.get('/quiz-scores', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare(
      'SELECT id, topic, score, total, time_taken as timeTaken, mode, created_at as date FROM quiz_scores ORDER BY created_at DESC LIMIT 100'
    ).all()
    res.json(rows)
  } catch (err) {
    console.error('[API] Error fetching quiz scores:', err)
    res.status(500).json({ error: 'Failed to fetch quiz scores' })
  }
})

// DELETE /api/quiz-scores/:id — Delete a specific quiz score
router.delete('/quiz-scores/:id', (req, res) => {
  try {
    const db = getDb()
    const result = db.prepare('DELETE FROM quiz_scores WHERE id = ?').run(req.params.id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Quiz score not found' })
    }
    res.json({ deleted: true })
  } catch (err) {
    console.error('[API] Error deleting quiz score:', err)
    res.status(500).json({ error: 'Failed to delete quiz score' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// SOLVER HISTORY
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/solver-history — Record a solver usage
router.post('/solver-history', (req, res) => {
  try {
    const { type, input = '', result = '' } = req.body
    if (!type) {
      return res.status(400).json({ error: 'Missing required field: type' })
    }
    const db = getDb()
    const stmt = db.prepare(
      'INSERT INTO solver_history (type, input, result) VALUES (?, ?, ?)'
    )
    const insertResult = stmt.run(type, input, result)
    res.json({
      id: insertResult.lastInsertRowid,
      type, input, result,
      date: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[API] Error creating solver entry:', err)
    res.status(500).json({ error: 'Failed to save solver entry' })
  }
})

// GET /api/solver-history — Get solver history (newest first, max 30)
router.get('/solver-history', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare(
      'SELECT id, type, input, result, created_at as date FROM solver_history ORDER BY created_at DESC LIMIT 30'
    ).all()
    res.json(rows)
  } catch (err) {
    console.error('[API] Error fetching solver history:', err)
    res.status(500).json({ error: 'Failed to fetch solver history' })
  }
})

// DELETE /api/solver-history/:id — Delete a specific solver entry
router.delete('/solver-history/:id', (req, res) => {
  try {
    const db = getDb()
    const result = db.prepare('DELETE FROM solver_history WHERE id = ?').run(req.params.id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Solver entry not found' })
    }
    res.json({ deleted: true })
  } catch (err) {
    console.error('[API] Error deleting solver entry:', err)
    res.status(500).json({ error: 'Failed to delete solver entry' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// DIAGRAM ATTEMPTS
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/diagram-attempts — Record a diagram challenge attempt
router.post('/diagram-attempts', (req, res) => {
  try {
    const { topic = 'dfa', correct } = req.body
    if (correct == null) {
      return res.status(400).json({ error: 'Missing required field: correct' })
    }
    const db = getDb()
    const stmt = db.prepare(
      'INSERT INTO diagram_attempts (topic, correct) VALUES (?, ?)'
    )
    const result = stmt.run(topic, correct ? 1 : 0)
    res.json({
      id: result.lastInsertRowid,
      topic, correct: !!correct,
      date: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[API] Error creating diagram attempt:', err)
    res.status(500).json({ error: 'Failed to save diagram attempt' })
  }
})

// GET /api/diagram-attempts — Get diagram attempts (newest first, max 50)
router.get('/diagram-attempts', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare(
      'SELECT id, topic, correct, created_at as date FROM diagram_attempts ORDER BY created_at DESC LIMIT 50'
    ).all()
    // Convert SQLite integer to boolean
    res.json(rows.map(r => ({ ...r, correct: !!r.correct })))
  } catch (err) {
    console.error('[API] Error fetching diagram attempts:', err)
    res.status(500).json({ error: 'Failed to fetch diagram attempts' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// REVERSE AUTOMATA LAB ATTEMPTS
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/reverse-attempts — Record a reverse lab attempt
router.post('/reverse-attempts', (req, res) => {
  try {
    const { correct } = req.body
    if (correct == null) {
      return res.status(400).json({ error: 'Missing required field: correct' })
    }
    const db = getDb()
    const stmt = db.prepare(
      'INSERT INTO reverse_attempts (correct) VALUES (?)'
    )
    const result = stmt.run(correct ? 1 : 0)
    res.json({
      id: result.lastInsertRowid,
      correct: !!correct,
      date: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[API] Error creating reverse attempt:', err)
    res.status(500).json({ error: 'Failed to save reverse attempt' })
  }
})

// GET /api/reverse-attempts — Get reverse attempts (newest first, max 50)
router.get('/reverse-attempts', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare(
      'SELECT id, correct, created_at as date FROM reverse_attempts ORDER BY created_at DESC LIMIT 50'
    ).all()
    res.json(rows.map(r => ({ ...r, correct: !!r.correct })))
  } catch (err) {
    console.error('[API] Error fetching reverse attempts:', err)
    res.status(500).json({ error: 'Failed to fetch reverse attempts' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// TOPICS VISITED
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/topics-visited — Mark a topic as visited
router.post('/topics-visited', (req, res) => {
  try {
    const { topic } = req.body
    if (!topic) {
      return res.status(400).json({ error: 'Missing required field: topic' })
    }
    const db = getDb()
    const stmt = db.prepare(
      'INSERT OR IGNORE INTO topics_visited (topic) VALUES (?)'
    )
    stmt.run(topic)
    res.json({ topic, visited: true })
  } catch (err) {
    console.error('[API] Error recording topic visit:', err)
    res.status(500).json({ error: 'Failed to record topic visit' })
  }
})

// GET /api/topics-visited — Get all visited topics
router.get('/topics-visited', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare('SELECT topic FROM topics_visited ORDER BY first_visit').all()
    res.json(rows.map(r => r.topic))
  } catch (err) {
    console.error('[API] Error fetching topics visited:', err)
    res.status(500).json({ error: 'Failed to fetch topics visited' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// SESSION METADATA (streak, last visit)
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/session — Get full session metadata
router.get('/session', (req, res) => {
  try {
    const db = getDb()
    const rows = db.prepare('SELECT key, value FROM session_meta').all()
    const meta = {}
    rows.forEach(r => { meta[r.key] = r.value })
    res.json({
      streakDays: parseInt(meta.streak_days) || 0,
      lastVisit: meta.last_visit || null,
    })
  } catch (err) {
    console.error('[API] Error fetching session:', err)
    res.status(500).json({ error: 'Failed to fetch session' })
  }
})

// PUT /api/session — Update session metadata
router.put('/session', (req, res) => {
  try {
    const { streakDays, lastVisit } = req.body
    const db = getDb()
    const stmt = db.prepare(
      'INSERT OR REPLACE INTO session_meta (key, value) VALUES (?, ?)'
    )
    if (streakDays != null) stmt.run('streak_days', String(streakDays))
    if (lastVisit != null) stmt.run('last_visit', lastVisit)
    res.json({ updated: true })
  } catch (err) {
    console.error('[API] Error updating session:', err)
    res.status(500).json({ error: 'Failed to update session' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// FULL PROGRESS (Aggregate endpoint — replaces localStorage read)
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/progress — Get ALL progress data in a single call (for initial load)
router.get('/progress', (req, res) => {
  try {
    const db = getDb()

    const quizScores = db.prepare(
      'SELECT id, topic, score, total, time_taken as timeTaken, mode, created_at as date FROM quiz_scores ORDER BY created_at DESC LIMIT 100'
    ).all()

    const solverHistory = db.prepare(
      'SELECT id, type, input, result, created_at as date FROM solver_history ORDER BY created_at DESC LIMIT 30'
    ).all()

    const diagramAttempts = db.prepare(
      'SELECT id, topic, correct, created_at as date FROM diagram_attempts ORDER BY created_at DESC LIMIT 50'
    ).all().map(r => ({ ...r, correct: !!r.correct }))

    const reverseAttempts = db.prepare(
      'SELECT id, correct, created_at as date FROM reverse_attempts ORDER BY created_at DESC LIMIT 50'
    ).all().map(r => ({ ...r, correct: !!r.correct }))

    const topicsVisited = db.prepare(
      'SELECT topic FROM topics_visited ORDER BY first_visit'
    ).all().map(r => r.topic)

    const metaRows = db.prepare('SELECT key, value FROM session_meta').all()
    const meta = {}
    metaRows.forEach(r => { meta[r.key] = r.value })

    res.json({
      quizScores: quizScores.reverse(),  // Return in chronological order
      solverHistory,
      diagramAttempts,
      reverseAttempts,
      topicsVisited,
      streakDays: parseInt(meta.streak_days) || 0,
      lastVisit: meta.last_visit || null,
    })
  } catch (err) {
    console.error('[API] Error fetching full progress:', err)
    res.status(500).json({ error: 'Failed to fetch progress' })
  }
})

// DELETE /api/progress — Clear ALL progress data
router.delete('/progress', (req, res) => {
  try {
    const db = getDb()
    db.exec(`
      DELETE FROM quiz_scores;
      DELETE FROM solver_history;
      DELETE FROM diagram_attempts;
      DELETE FROM reverse_attempts;
      DELETE FROM topics_visited;
      UPDATE session_meta SET value = '0' WHERE key = 'streak_days';
      UPDATE session_meta SET value = '' WHERE key = 'last_visit';
    `)
    res.json({ cleared: true })
  } catch (err) {
    console.error('[API] Error clearing progress:', err)
    res.status(500).json({ error: 'Failed to clear progress' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// IMPORT — Migrate existing localStorage data into the database
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/progress/import — Import data from localStorage format
router.post('/progress/import', (req, res) => {
  try {
    const { quizScores, solverHistory, diagramAttempts, reverseAttempts, topicsVisited, streakDays, lastVisit } = req.body
    const db = getDb()

    const importTx = db.transaction(() => {
      // Import quiz scores
      if (quizScores?.length) {
        const stmt = db.prepare(
          'INSERT INTO quiz_scores (topic, score, total, time_taken, mode, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        for (const q of quizScores) {
          stmt.run(q.topic, q.score, q.total, q.timeTaken || 0, q.mode || 'practice', q.date || new Date().toISOString())
        }
      }

      // Import solver history
      if (solverHistory?.length) {
        const stmt = db.prepare(
          'INSERT INTO solver_history (type, input, result, created_at) VALUES (?, ?, ?, ?)'
        )
        for (const s of solverHistory) {
          stmt.run(s.type, s.input || '', s.result || '', s.date || new Date().toISOString())
        }
      }

      // Import diagram attempts
      if (diagramAttempts?.length) {
        const stmt = db.prepare(
          'INSERT INTO diagram_attempts (topic, correct, created_at) VALUES (?, ?, ?)'
        )
        for (const d of diagramAttempts) {
          stmt.run(d.topic || 'dfa', d.correct ? 1 : 0, d.date || new Date().toISOString())
        }
      }

      // Import reverse attempts
      if (reverseAttempts?.length) {
        const stmt = db.prepare(
          'INSERT INTO reverse_attempts (correct, created_at) VALUES (?, ?)'
        )
        for (const r of reverseAttempts) {
          stmt.run(r.correct ? 1 : 0, r.date || new Date().toISOString())
        }
      }

      // Import topics visited
      if (topicsVisited?.length) {
        const stmt = db.prepare('INSERT OR IGNORE INTO topics_visited (topic) VALUES (?)')
        for (const t of topicsVisited) {
          stmt.run(t)
        }
      }

      // Import session meta
      const metaStmt = db.prepare('INSERT OR REPLACE INTO session_meta (key, value) VALUES (?, ?)')
      if (streakDays != null) metaStmt.run('streak_days', String(streakDays))
      if (lastVisit) metaStmt.run('last_visit', lastVisit)
    })

    importTx()
    res.json({ imported: true })
  } catch (err) {
    console.error('[API] Error importing progress:', err)
    res.status(500).json({ error: 'Failed to import progress' })
  }
})

// ══════════════════════════════════════════════════════════════════════════════
// STATISTICS DASHBOARD (computed from DB)
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/stats — Get aggregated statistics
router.get('/stats', (req, res) => {
  try {
    const db = getDb()

    const quizAgg = db.prepare(`
      SELECT
        COUNT(*) as totalQuizzes,
        COALESCE(SUM(total), 0) as totalQuestionsAttempted,
        COALESCE(SUM(score), 0) as totalCorrectAnswers
      FROM quiz_scores
    `).get()

    const topicBreakdown = db.prepare(`
      SELECT
        topic,
        COUNT(*) as attempts,
        SUM(total) as totalQuestions,
        SUM(score) as correctQuestions,
        ROUND(AVG(CAST(score AS REAL) / CASE WHEN total = 0 THEN 1 ELSE total END * 100)) as avgScore
      FROM quiz_scores
      GROUP BY topic
    `).all()

    const diagramStats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(correct) as correct
      FROM diagram_attempts
    `).get()

    const solverCount = db.prepare('SELECT COUNT(*) as count FROM solver_history').get()
    const topicCount = db.prepare('SELECT COUNT(*) as count FROM topics_visited').get()

    res.json({
      totalQuizzes: quizAgg.totalQuizzes,
      totalQuestionsAttempted: quizAgg.totalQuestionsAttempted,
      totalCorrectAnswers: quizAgg.totalCorrectAnswers,
      overallAccuracy: quizAgg.totalQuestionsAttempted > 0
        ? Math.round((quizAgg.totalCorrectAnswers / quizAgg.totalQuestionsAttempted) * 100)
        : 0,
      avgQuizScore: quizAgg.totalQuizzes > 0
        ? Math.round(topicBreakdown.reduce((s, t) => s + t.avgScore * t.attempts, 0) / quizAgg.totalQuizzes)
        : 0,
      totalSolves: solverCount.count,
      topicsCount: topicCount.count,
      diagramAccuracy: diagramStats.total > 0
        ? Math.round((diagramStats.correct / diagramStats.total) * 100)
        : 0,
      topicPerformance: topicBreakdown.map(t => ({
        topicId: t.topic,
        attempts: t.attempts,
        avgScore: Math.round(t.avgScore),
        accuracy: t.totalQuestions > 0
          ? Math.round((t.correctQuestions / t.totalQuestions) * 100)
          : 0,
        totalQuestions: t.totalQuestions,
        correctQuestions: t.correctQuestions,
      })),
    })
  } catch (err) {
    console.error('[API] Error computing stats:', err)
    res.status(500).json({ error: 'Failed to compute statistics' })
  }
})

// ── AI Solver (Optional Gemini API Fallback) ────────────────────────────────

// Short-lived failure cache to avoid wasting upstream API calls on identical failing queries
const recentAIFailures = new Map()
const FAILURE_COOLDOWN_MS = 15000

router.post('/ai-solve', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server',
      code: 'AI_NOT_CONFIGURED',
    })
  }

  const { query, topicId = 'dfa', topicLabel = 'DFA Problems' } = req.body || {}
  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Missing required field: query', code: 'EMPTY_QUERY' })
  }

  const cleanQuery = query.trim()
  const cacheKey = `${topicId}::${cleanQuery}`
  const cachedFail = recentAIFailures.get(cacheKey)
  if (cachedFail && Date.now() - cachedFail.ts < FAILURE_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((FAILURE_COOLDOWN_MS - (Date.now() - cachedFail.ts)) / 1000)
    return res.status(cachedFail.httpStatus).json({
      error: cachedFail.userMessage,
      code: cachedFail.code,
      retryAfterSeconds,
      cachedCooldown: true,
    })
  }

  const systemInstruction = buildAISystemInstruction(topicId, topicLabel)
  const userPrompt = buildAIUserPrompt(cleanQuery, topicId, topicLabel)

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
    const result = await callGeminiWithRetry(
      fetch,
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      },
      { maxRetries: 2, baseDelayMs: 800 }
    )

    if (!result.ok) {
      const info = result.errorInfo
      console.error(`[AI-Solve] Gemini failed after ${result.attempts} attempt(s):`, info.code, info.detail)
      if (info.code === 'AI_MODEL_CAPACITY' || info.code === 'AI_QUOTA_EXCEEDED') {
        recentAIFailures.set(cacheKey, {
          ts: Date.now(),
          httpStatus: info.httpStatus,
          code: info.code,
          userMessage: info.userMessage,
        })
      }
      return res.status(info.httpStatus).json({
        error: info.userMessage,
        code: info.code,
      })
    }

    recentAIFailures.delete(cacheKey)
    const data = result.data
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    if (!rawText.trim()) {
      return res.status(502).json({
        error: 'Gemini API returned an empty response.',
        code: 'AI_EMPTY_RESPONSE',
      })
    }

    const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '').trim()
    let parsed
    try {
      parsed = JSON.parse(cleaned)
    } catch (parseErr) {
      console.error('[AI-Solve] Invalid JSON from Gemini:', parseErr.message)
      return res.status(502).json({
        error: 'Gemini API returned malformed JSON.',
        code: 'AI_MALFORMED_JSON',
      })
    }

    const validation = validateAndNormalizeAISolution(parsed, cleanQuery, topicId, topicLabel)
    if (!validation.valid) {
      return res.status(422).json({
        error: validation.reason,
        code: validation.ambiguous ? 'AI_AMBIGUOUS_QUESTION' : 'AI_VALIDATION_FAILED',
        ambiguous: !!validation.ambiguous,
      })
    }

    return res.json({
      status: 'ai_generated',
      topicId,
      problem: validation.problem,
    })
  } catch (err) {
    console.error('[AI-Solve] Failed:', err)
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError'
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout ? 'AI solver request timed out.' : 'Failed to generate AI solution.',
      code: isTimeout ? 'AI_TIMEOUT' : 'AI_INTERNAL_ERROR',
    })
  }
})

// ── Health Check ────────────────────────────────────────────────────────────

router.get('/health', (req, res) => {
  try {
    const db = getDb()
    const row = db.prepare('SELECT COUNT(*) as count FROM quiz_scores').get()
    res.json({
      status: 'ok',
      database: 'sqlite',
      quizRecords: row.count,
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message })
  }
})

export default router
