// useProgress.js – Enhanced progress tracking with SQLite database backend
// Uses the API for persistent storage, localStorage as a fast cache/fallback
// Automatically migrates existing localStorage data to the database on first load

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  fetchProgress,
  addQuizScoreAPI,
  addSolverEntryAPI,
  addDiagramAttemptAPI,
  addReverseAttemptAPI,
  visitTopicAPI,
  updateSessionAPI,
  clearAllProgress,
  importProgress,
} from '../api'

const STORAGE_KEY = 'toc_smart_lab_progress'
const MIGRATION_KEY = 'toc_smart_lab_db_migrated'

const defaultProgress = {
  quizScores: [],           // { topic, score, total, timeTaken, mode, date }
  solverHistory: [],        // { type, input, result, date }
  diagramAttempts: [],      // { topic, correct, date }
  reverseAttempts: [],      // { correct, date }
  topicsVisited: [],        // string[]
  streakDays: 0,
  lastVisit: null,
}

export function useProgress() {
  const [progress, setProgress] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? { ...defaultProgress, ...JSON.parse(stored) } : defaultProgress
    } catch {
      return defaultProgress
    }
  })

  const [dbConnected, setDbConnected] = useState(false)
  const migrationDone = useRef(false)

  // ── Sync localStorage cache on every state change ─────────────────────────
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {/* storage full */}
  }, [progress])

  // ── Load data from database on mount & migrate localStorage data ──────────
  useEffect(() => {
    let cancelled = false

    async function initFromDb() {
      try {
        // Step 1: Check if we need to migrate localStorage data to the DB
        const alreadyMigrated = localStorage.getItem(MIGRATION_KEY)

        if (!alreadyMigrated && progress.quizScores.length > 0) {
          // There's existing localStorage data — import it into the database
          console.log('[useProgress] Migrating localStorage data to database...')
          const importResult = await importProgress({
            quizScores: progress.quizScores,
            solverHistory: progress.solverHistory,
            diagramAttempts: progress.diagramAttempts,
            reverseAttempts: progress.reverseAttempts,
            topicsVisited: progress.topicsVisited,
            streakDays: progress.streakDays,
            lastVisit: progress.lastVisit,
          })
          if (importResult) {
            localStorage.setItem(MIGRATION_KEY, 'true')
            console.log('[useProgress] Migration complete!')
          }
        } else if (!alreadyMigrated) {
          // No data to migrate, mark as done
          localStorage.setItem(MIGRATION_KEY, 'true')
        }

        // Step 2: Load the latest data from the database
        const dbData = await fetchProgress()
        if (dbData && !cancelled) {
          setProgress({
            quizScores: dbData.quizScores || [],
            solverHistory: dbData.solverHistory || [],
            diagramAttempts: dbData.diagramAttempts || [],
            reverseAttempts: dbData.reverseAttempts || [],
            topicsVisited: dbData.topicsVisited || [],
            streakDays: dbData.streakDays || 0,
            lastVisit: dbData.lastVisit || null,
          })
          setDbConnected(true)
          migrationDone.current = true
          console.log('[useProgress] Loaded from SQLite database')
        }
      } catch (err) {
        console.warn('[useProgress] Database unavailable, using localStorage fallback:', err.message)
        setDbConnected(false)
      }
    }

    initFromDb()
    return () => { cancelled = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── CRUD Operations ─────────────────────────────────────────────────────────
  // Each operation updates local state immediately (optimistic update) and
  // then fires the API call in the background

  const addQuizScore = useCallback((topic, score, total, timeTaken = 0, mode = 'practice') => {
    const entry = {
      topic,
      score,
      total,
      timeTaken,
      mode,
      date: new Date().toISOString(),
    }

    // Optimistic local update
    setProgress(p => ({
      ...p,
      quizScores: [...p.quizScores, entry].slice(-100),
      lastVisit: entry.date,
    }))

    // Persist to database
    addQuizScoreAPI(topic, score, total, timeTaken, mode).catch(err => {
      console.warn('[useProgress] Failed to save quiz score to DB:', err.message)
    })
    updateSessionAPI({ lastVisit: entry.date }).catch(() => {})
  }, [])

  const addSolverEntry = useCallback((type, input, result) => {
    const entry = { type, input, result, date: new Date().toISOString() }

    setProgress(p => ({
      ...p,
      solverHistory: [entry, ...p.solverHistory].slice(0, 30),
      lastVisit: entry.date,
    }))

    addSolverEntryAPI(type, input, result).catch(err => {
      console.warn('[useProgress] Failed to save solver entry to DB:', err.message)
    })
    updateSessionAPI({ lastVisit: entry.date }).catch(() => {})
  }, [])

  const addDiagramAttempt = useCallback((topic, correct) => {
    const entry = { topic, correct, date: new Date().toISOString() }

    setProgress(p => ({
      ...p,
      diagramAttempts: [...p.diagramAttempts, entry].slice(-50),
      lastVisit: entry.date,
    }))

    addDiagramAttemptAPI(topic, correct).catch(err => {
      console.warn('[useProgress] Failed to save diagram attempt to DB:', err.message)
    })
    updateSessionAPI({ lastVisit: entry.date }).catch(() => {})
  }, [])

  const addReverseAttempt = useCallback((correct) => {
    const entry = { correct, date: new Date().toISOString() }

    setProgress(p => ({
      ...p,
      reverseAttempts: [...p.reverseAttempts, entry].slice(-50),
      lastVisit: entry.date,
    }))

    addReverseAttemptAPI(correct).catch(err => {
      console.warn('[useProgress] Failed to save reverse attempt to DB:', err.message)
    })
    updateSessionAPI({ lastVisit: entry.date }).catch(() => {})
  }, [])

  const visitTopic = useCallback((topic) => {
    setProgress(p => ({
      ...p,
      topicsVisited: [...new Set([...p.topicsVisited, topic])],
      lastVisit: new Date().toISOString(),
    }))

    visitTopicAPI(topic).catch(err => {
      console.warn('[useProgress] Failed to record topic visit to DB:', err.message)
    })
  }, [])

  const clearProgress = useCallback(() => {
    setProgress(defaultProgress)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(MIGRATION_KEY)

    clearAllProgress().catch(err => {
      console.warn('[useProgress] Failed to clear DB progress:', err.message)
    })
  }, [])

  // ── Derived Statistics (computed from current state) ──────────────────────
  const totalQuizzes = progress.quizScores.length

  const totalQuestionsAttempted = progress.quizScores.reduce((sum, q) => sum + (q.total || 0), 0)
  const totalCorrectAnswers = progress.quizScores.reduce((sum, q) => sum + (q.score || 0), 0)

  const overallAccuracy = totalQuestionsAttempted > 0
    ? Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100)
    : 0

  const avgQuizScore = totalQuizzes > 0
    ? Math.round(progress.quizScores.reduce((sum, q) => sum + (q.score / (q.total || 1)) * 100, 0) / totalQuizzes)
    : 0

  const totalSolves = progress.solverHistory.length
  const topicsCount = progress.topicsVisited.length

  const diagramAccuracy = progress.diagramAttempts.length
    ? Math.round((progress.diagramAttempts.filter(a => a.correct).length / progress.diagramAttempts.length) * 100)
    : 0

  // ── Topic-wise Performance breakdown ──
  const topicStats = {}
  progress.quizScores.forEach(q => {
    const t = q.topic || 'all'
    if (!topicStats[t]) {
      topicStats[t] = { attempts: 0, scoreSum: 0, totalQuestions: 0, correctQuestions: 0 }
    }
    topicStats[t].attempts += 1
    topicStats[t].totalQuestions += q.total || 0
    topicStats[t].correctQuestions += q.score || 0
    topicStats[t].scoreSum += (q.score / (q.total || 1)) * 100
  })

  const topicPerformance = Object.entries(topicStats).map(([topicId, st]) => {
    const avg = Math.round(st.scoreSum / st.attempts)
    const acc = st.totalQuestions > 0 ? Math.round((st.correctQuestions / st.totalQuestions) * 100) : 0
    return {
      topicId,
      attempts: st.attempts,
      avgScore: avg,
      accuracy: acc,
      totalQuestions: st.totalQuestions,
      correctQuestions: st.correctQuestions,
    }
  })

  // ── Strongest & Weakest Topic Identification ──
  let strongestTopic = null
  let weakestTopic = null

  if (topicPerformance.length > 0) {
    const sorted = [...topicPerformance].sort((a, b) => b.avgScore - a.avgScore)
    strongestTopic = sorted[0]
    weakestTopic = sorted[sorted.length - 1]
  }

  // ── AIML-Style "Smart Practice Recommendation" ──
  let smartRecommendation = {
    topicId: 'dfa',
    title: 'Foundations of Automata',
    message: 'Start with DFA Fundamentals to build core regular language intuition.',
    confidence: 'Initial Diagnostic',
    type: 'starter',
  }

  if (totalQuizzes >= 1) {
    if (weakestTopic && weakestTopic.avgScore < 70) {
      smartRecommendation = {
        topicId: weakestTopic.topicId,
        title: `Reinforce ${weakestTopic.topicId.toUpperCase()}`,
        message: `You may need more practice with ${weakestTopic.topicId.toUpperCase()} (current average: ${weakestTopic.avgScore}%). Focus on transition functions and closure properties.`,
        confidence: 'High Priority',
        type: 'improvement',
      }
    } else if (strongestTopic && strongestTopic.avgScore >= 80) {
      const unpracticed = ['nfa_to_dfa', 'enfa_to_dfa', 'dfa_min', 'regex', 'enfa_to_nfa'].find(t => !topicStats[t])
      if (unpracticed) {
        smartRecommendation = {
          topicId: unpracticed,
          title: `Advance to ${unpracticed.toUpperCase().replace(/_/g, ' ')}`,
          message: `Your ${strongestTopic.topicId.toUpperCase()} performance is strong (${strongestTopic.avgScore}%). Ready for conversion and equivalence challenges!`,
          confidence: 'Advancement',
          type: 'advance',
        }
      } else {
        smartRecommendation = {
          topicId: strongestTopic.topicId,
          title: `Mastery Level: ${strongestTopic.topicId.toUpperCase()}`,
          message: `Your ${strongestTopic.topicId.toUpperCase()} performance is improving consistently. Try Hard difficulty Exam Mode!`,
          confidence: 'Mastery',
          type: 'mastery',
        }
      }
    }
  }

  const stats = {
    totalQuizzes,
    totalQuestionsAttempted,
    totalCorrectAnswers,
    overallAccuracy,
    avgQuizScore,
    totalSolves,
    topicsCount,
    diagramAccuracy,
    topicPerformance,
    strongestTopic,
    weakestTopic,
    smartRecommendation,
    dbConnected,
  }

  return {
    progress,
    addQuizScore,
    addSolverEntry,
    addDiagramAttempt,
    addReverseAttempt,
    visitTopic,
    clearProgress,
    stats,
  }
}
