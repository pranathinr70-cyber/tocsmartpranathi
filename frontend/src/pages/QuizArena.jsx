import { useState, useEffect, useRef } from 'react'
import { QUIZ_TOPICS, buildQuizSet, getUsedIds, saveUsedIds } from '../data/quizBank'
import { useProgress } from '../hooks/useProgress'

const C = {
  navy:      '#0d2b5e',
  royal:     '#1a56db',
  royalL:    '#dbeafe',
  royalB:    '#93c5fd',
  green:     '#15803d',
  greenL:    '#dcfce7',
  greenB:    '#86efac',
  red:       '#b91c1c',
  redL:      '#fee2e2',
  redB:      '#fca5a5',
  amber:     '#b45309',
  amberL:    '#fef3c7',
  amberB:    '#fcd34d',
  gray:      '#475569',
  grayL:     '#f8fafc',
  border:    '#e2e8f0',
  white:     '#ffffff',
}

export default function QuizArena({ navigate }) {
  const { addQuizScore, visitTopic, stats } = useProgress()

  // Setup options
  const [selectedTopic, setSelectedTopic] = useState('all')
  const [difficulty, setDifficulty] = useState('all') // all | Easy | Medium | Hard
  const [questionCount, setQuestionCount] = useState(10)
  const [mode, setMode] = useState('exam') // 'exam' (timer) | 'practice' (no timer)

  // Quiz state: 'setup' | 'active' | 'result' | 'review'
  const [phase, setPhase] = useState('setup')
  const [questions, setQuestions] = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [userAnswers, setUserAnswers] = useState({}) // { [qIdx]: selectedOptionIndex }
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [timeTaken, setTimeTaken] = useState(0)

  const timerRef = useRef(null)
  const startTimeRef = useRef(null)

  // Start the quiz
  const handleStartQuiz = (overrideTopic = null) => {
    const topicToUse = overrideTopic || selectedTopic
    // Load previously used question IDs for this topic+mode combination
    const usedIds = getUsedIds(topicToUse, mode)
    const { questions: quizSet, updatedUsedIds } = buildQuizSet({
      topic: topicToUse,
      difficulty,
      count: questionCount,
      usedIds,
    })
    // Persist the updated history so next attempt selects different questions
    saveUsedIds(topicToUse, mode, updatedUsedIds)

    setQuestions(quizSet)
    setCurrentIdx(0)
    setUserAnswers({})
    setPhase('active')

    const totalSeconds = mode === 'exam' ? quizSet.length * 45 : 0 // 45 seconds per question in Exam Mode
    setTimeRemaining(totalSeconds)
    startTimeRef.current = Date.now()

    visitTopic(topicToUse)
  }

  // Timer effect for Exam Mode
  useEffect(() => {
    if (phase !== 'active' || mode !== 'exam') return

    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          handleSubmitQuiz()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [phase, mode])

  // Select an option
  const handleOptionSelect = (optionIdx) => {
    if (phase !== 'active') return
    setUserAnswers(prev => ({
      ...prev,
      [currentIdx]: optionIdx,
    }))
  }

  // Navigation between questions
  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1)
    }
  }

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1)
    }
  }

  // Submit quiz
  const handleSubmitQuiz = () => {
    clearInterval(timerRef.current)
    const elapsed = Math.round((Date.now() - (startTimeRef.current || Date.now())) / 1000)
    setTimeTaken(elapsed)

    // Calculate score
    let correctCount = 0
    questions.forEach((q, i) => {
      if (userAnswers[i] === q.answer) {
        correctCount++
      }
    })

    addQuizScore(selectedTopic, correctCount, questions.length, elapsed, mode)
    setPhase('result')
  }

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  // Results calculation
  const totalQuestions = questions.length
  const correctCount = questions.filter((q, i) => userAnswers[i] === q.answer).length
  const wrongCount = totalQuestions - correctCount
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0

  // ════════════════════════════════════════════════════════════════════════════
  // 1. SETUP SCREEN
  // ════════════════════════════════════════════════════════════════════════════
  if (phase === 'setup') {
    const rec = stats?.smartRecommendation

    return (
      <div className="page-container" style={{ maxWidth: 1040 }}>
        {/* Banner */}
        <div style={{
          background: `linear-gradient(135deg, ${C.navy} 0%, #153268 55%, #1a56db 100%)`,
          borderRadius: 18,
          padding: '34px 38px',
          color: C.white,
          marginBottom: 28,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(13,43,94,.16)',
        }}>
          <div style={{
            position: 'absolute', top: -50, right: -50, width: 220, height: 220,
            borderRadius: '50%', background: 'rgba(255,255,255,0.04)',
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <div style={{
              background: 'rgba(255,255,255,0.16)', borderRadius: 14,
              padding: '10px 16px', fontSize: '1.8rem',
            }}>
              🎯
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
                TOC Quiz Arena
              </h1>
              <p style={{ margin: 0, color: '#93c5fd', fontSize: '0.94rem', fontWeight: 500, marginTop: 4 }}>
                Timed Exam & Practice Arena covering all 14 Theory of Computation Topics
              </p>
            </div>
          </div>
          <p style={{ maxWidth: 680, color: '#cbd5e1', lineHeight: 1.6, margin: '14px 0 0', fontSize: '0.92rem' }}>
            Choose from Practice Mode (untimed study) or Exam Mode (fixed countdown timer).
            Each quiz randomizes questions and options with zero repetition.
          </p>
        </div>

        {/* ── AIML-Style Smart Recommendation Banner ── */}
        {rec && (
          <div style={{
            background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
            border: '2px solid #93c5fd',
            borderRadius: 14,
            padding: '18px 24px',
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            boxShadow: '0 2px 10px rgba(26,86,219,.08)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, maxWidth: 680 }}>
              <span style={{ fontSize: '2rem', marginTop: 2 }}>🤖</span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{
                    fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase',
                    letterSpacing: '0.08em', color: C.royal, background: C.royalL,
                    padding: '2px 8px', borderRadius: 6,
                  }}>
                    Smart Practice Recommendation
                  </span>
                  <span style={{ fontSize: '0.76rem', color: C.green, fontWeight: 700 }}>
                    {rec.confidence}
                  </span>
                </div>
                <div style={{ fontWeight: 800, color: C.navy, fontSize: '1rem', marginBottom: 2 }}>
                  {rec.title}
                </div>
                <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>
                  {rec.message}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleStartQuiz(rec.topicId)}
              className="btn btn-primary"
              style={{ fontWeight: 800, padding: '10px 20px', whiteSpace: 'nowrap' }}
            >
              🚀 Start Recommended Quiz
            </button>
          </div>
        )}

        {/* ── Quiz Configuration Card ── */}
        <div style={{
          background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
          padding: '26px 30px', boxShadow: '0 2px 12px rgba(0,0,0,.04)',
        }}>
          {/* Mode Selector */}
          <div style={{ marginBottom: 26 }}>
            <label style={{ display: 'block', fontWeight: 800, color: C.navy, fontSize: '0.94rem', marginBottom: 10 }}>
              1. Choose Quiz Mode
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              <div
                onClick={() => setMode('exam')}
                style={{
                  padding: '16px 18px', borderRadius: 12, cursor: 'pointer',
                  border: `2px solid ${mode === 'exam' ? C.royal : C.border}`,
                  background: mode === 'exam' ? '#eff6ff' : C.white,
                  transition: 'all 0.18s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '1rem', color: C.navy }}>⏱️ Exam Mode</span>
                  {mode === 'exam' && <span style={{ color: C.royal, fontWeight: 800 }}>✓ Selected</span>}
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: C.gray, lineHeight: 1.4 }}>
                  Fixed countdown timer (45s per question). Mimics realistic engineering examinations.
                </p>
              </div>

              <div
                onClick={() => setMode('practice')}
                style={{
                  padding: '16px 18px', borderRadius: 12, cursor: 'pointer',
                  border: `2px solid ${mode === 'practice' ? C.green : C.border}`,
                  background: mode === 'practice' ? '#f0fdf4' : C.white,
                  transition: 'all 0.18s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '1rem', color: C.navy }}>📖 Practice Mode</span>
                  {mode === 'practice' && <span style={{ color: C.green, fontWeight: 800 }}>✓ Selected</span>}
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: C.gray, lineHeight: 1.4 }}>
                  No timer. Study at your own pace with deep focus on concept understanding.
                </p>
              </div>
            </div>
          </div>

          {/* Difficulty & Count */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 26 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 800, color: C.navy, fontSize: '0.94rem', marginBottom: 10 }}>
                2. Select Difficulty
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['all', 'Easy', 'Medium', 'Hard'].map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    style={{
                      flex: 1, padding: '9px 12px', borderRadius: 8,
                      border: `1.5px solid ${difficulty === d ? C.royal : C.border}`,
                      background: difficulty === d ? C.royal : C.white,
                      color: difficulty === d ? C.white : C.navy,
                      fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
                    }}
                  >
                    {d === 'all' ? 'All' : d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 800, color: C.navy, fontSize: '0.94rem', marginBottom: 10 }}>
                3. Number of Questions
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[5, 10, 15, 20].map(cnt => (
                  <button
                    key={cnt}
                    onClick={() => setQuestionCount(cnt)}
                    style={{
                      flex: 1, padding: '9px 12px', borderRadius: 8,
                      border: `1.5px solid ${questionCount === cnt ? C.royal : C.border}`,
                      background: questionCount === cnt ? C.royal : C.white,
                      color: questionCount === cnt ? C.white : C.navy,
                      fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer',
                    }}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 14 Topics Selector */}
          <div style={{ marginBottom: 30 }}>
            <label style={{ display: 'block', fontWeight: 800, color: C.navy, fontSize: '0.94rem', marginBottom: 10 }}>
              4. Select Topic ({QUIZ_TOPICS.length} Options)
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 8,
              maxHeight: 280,
              overflowY: 'auto',
              padding: '6px',
              border: `1px solid ${C.border}`,
              borderRadius: 10,
            }}>
              {QUIZ_TOPICS.map(t => {
                const isSelected = selectedTopic === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopic(t.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 12px', borderRadius: 8,
                      border: `1.5px solid ${isSelected ? C.royal : '#f1f5f9'}`,
                      background: isSelected ? '#eff6ff' : '#f8fafc',
                      color: isSelected ? C.royal : C.navy,
                      fontWeight: isSelected ? 800 : 600,
                      fontSize: '0.82rem', textAlign: 'left', cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '1rem' }}>{t.icon}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Launch Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={() => handleStartQuiz()}
              className="btn btn-primary"
              style={{
                padding: '12px 32px', fontSize: '1.05rem', fontWeight: 800,
                boxShadow: '0 4px 14px rgba(26,86,219,.28)',
              }}
            >
              Start Arena Quiz ({mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}) 🚀
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // 2. ACTIVE QUIZ ARENA
  // ════════════════════════════════════════════════════════════════════════════
  if (phase === 'active') {
    const q = questions[currentIdx]
    const chosenAnswer = userAnswers[currentIdx]
    const answeredCount = Object.keys(userAnswers).length

    return (
      <div className="page-container" style={{ maxWidth: 880 }}>
        {/* Top Header Bar */}
        <div style={{
          background: C.white, borderRadius: 14, border: `1.5px solid ${C.border}`,
          padding: '16px 22px', marginBottom: 20, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              background: C.royalL, color: C.royal, fontWeight: 800,
              fontSize: '0.75rem', padding: '4px 10px', borderRadius: 6,
            }}>
              QUESTION {currentIdx + 1} OF {questions.length}
            </span>
            <span style={{
              background: q.difficulty === 'Easy' ? C.greenL : q.difficulty === 'Medium' ? C.amberL : C.redL,
              color: q.difficulty === 'Easy' ? C.green : q.difficulty === 'Medium' ? C.amber : C.red,
              fontWeight: 800, fontSize: '0.72rem', padding: '3px 8px', borderRadius: 6,
            }}>
              {q.difficulty}
            </span>
          </div>

          {/* Mode & Timer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {mode === 'exam' ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: timeRemaining <= 60 ? C.redL : '#eff6ff',
                color: timeRemaining <= 60 ? C.red : C.royal,
                padding: '6px 14px', borderRadius: 20, fontWeight: 800,
                fontSize: '0.94rem', fontFamily: 'JetBrains Mono, monospace',
                border: `1.5px solid ${timeRemaining <= 60 ? C.redB : '#93c5fd'}`,
              }}>
                <span>⏱️</span>
                <span>{formatTime(timeRemaining)}</span>
              </div>
            ) : (
              <span style={{ fontSize: '0.84rem', color: C.green, fontWeight: 700, background: C.greenL, padding: '4px 10px', borderRadius: 12 }}>
                📖 Practice (Untimed)
              </span>
            )}

            <button
              onClick={handleSubmitQuiz}
              className="btn btn-sm btn-primary"
              style={{ background: '#16a34a', borderColor: '#16a34a', fontWeight: 800 }}
            >
              Submit Quiz ({answeredCount}/{questions.length})
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 3, marginBottom: 20, overflow: 'hidden' }}>
          <div style={{
            width: `${((currentIdx + 1) / questions.length) * 100}%`,
            height: '100%', background: C.royal, transition: 'width 0.25s ease',
          }} />
        </div>

        {/* Question Card */}
        <div style={{
          background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
          padding: '28px 32px', marginBottom: 22, boxShadow: '0 2px 12px rgba(0,0,0,.04)',
        }}>
          <h2 style={{
            fontSize: '1.2rem', fontWeight: 700, color: C.navy,
            lineHeight: 1.6, margin: '0 0 24px',
          }}>
            {q.question}
          </h2>

          {/* 4 Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {q.options.map((opt, optIdx) => {
              const isSelected = chosenAnswer === optIdx
              const optionLetters = ['A', 'B', 'C', 'D']

              return (
                <div
                  key={optIdx}
                  onClick={() => handleOptionSelect(optIdx)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 18px', borderRadius: 10,
                    border: `2px solid ${isSelected ? C.royal : C.border}`,
                    background: isSelected ? '#eff6ff' : C.white,
                    cursor: 'pointer', transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: isSelected ? C.royal : '#f1f5f9',
                    color: isSelected ? C.white : C.navy,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '0.84rem', flexShrink: 0,
                  }}>
                    {optionLetters[optIdx]}
                  </div>
                  <span style={{ fontSize: '0.94rem', fontWeight: isSelected ? 700 : 500, color: '#1e293b' }}>
                    {opt}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Navigation Controls & Palette */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 12,
        }}>
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="btn btn-secondary"
            style={{ fontWeight: 700 }}
          >
            ← Previous Question
          </button>

          {/* Question Dots / Palette */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {questions.map((_, idx) => {
              const isAnswered = userAnswers[idx] !== undefined
              const isCurrent = currentIdx === idx

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  style={{
                    width: 32, height: 32, borderRadius: 8,
                    border: `1.5px solid ${isCurrent ? C.royal : C.border}`,
                    background: isCurrent ? C.royal : isAnswered ? '#dcfce7' : C.white,
                    color: isCurrent ? C.white : isAnswered ? C.green : C.navy,
                    fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer',
                  }}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>

          {currentIdx === questions.length - 1 ? (
            <button
              onClick={handleSubmitQuiz}
              className="btn btn-primary"
              style={{ background: '#16a34a', borderColor: '#16a34a', fontWeight: 800 }}
            >
              Submit Quiz ✓
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="btn btn-primary"
              style={{ fontWeight: 700 }}
            >
              Next Question →
            </button>
          )}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // 3. RESULTS & PERFORMANCE BREAKDOWN
  // ════════════════════════════════════════════════════════════════════════════
  if (phase === 'result') {
    return (
      <div className="page-container" style={{ maxWidth: 840 }}>
        {/* Result Summary Card */}
        <div style={{
          background: C.white, borderRadius: 16, border: `2px solid ${accuracy >= 70 ? C.greenB : C.amberB}`,
          overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,.06)', marginBottom: 24,
        }}>
          <div style={{
            background: accuracy >= 70 ? C.greenL : C.amberL,
            padding: '24px 30px', textAlign: 'center',
            borderBottom: `2px solid ${accuracy >= 70 ? C.greenB : C.amberB}`,
          }}>
            <div style={{ fontSize: '3rem', marginBottom: 8 }}>
              {accuracy >= 80 ? '🏆' : accuracy >= 60 ? '🎯' : '📚'}
            </div>
            <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 900, color: accuracy >= 70 ? C.green : C.amber }}>
              {accuracy >= 80 ? 'Outstanding Performance!' : accuracy >= 60 ? 'Good Effort!' : 'Review Recommended'}
            </h2>
            <p style={{ margin: '6px 0 0', color: '#475569', fontSize: '0.92rem' }}>
              Quiz completed in {mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
            </p>
          </div>

          {/* Stats Grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            padding: '24px 28px', gap: 16, background: '#fafafa',
          }}>
            <div style={{ textAlign: 'center', padding: 12, background: C.white, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '0.74rem', color: C.gray, fontWeight: 700 }}>FINAL SCORE</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: C.royal, marginTop: 4 }}>
                {correctCount} / {totalQuestions}
              </div>
            </div>

            <div style={{ textAlign: 'center', padding: 12, background: C.white, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '0.74rem', color: C.gray, fontWeight: 700 }}>ACCURACY</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: accuracy >= 70 ? C.green : C.red, marginTop: 4 }}>
                {accuracy}%
              </div>
            </div>

            <div style={{ textAlign: 'center', padding: 12, background: C.white, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '0.74rem', color: C.gray, fontWeight: 700 }}>TIME TAKEN</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: C.navy, marginTop: 4 }}>
                {formatTime(timeTaken)}
              </div>
            </div>

            <div style={{ textAlign: 'center', padding: 12, background: C.white, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '0.74rem', color: C.gray, fontWeight: 700 }}>MISTAKES</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: wrongCount > 0 ? C.red : C.green, marginTop: 4 }}>
                {wrongCount}
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div style={{
            display: 'flex', gap: 12, padding: '20px 28px',
            borderTop: `1px solid ${C.border}`, justifyContent: 'center', flexWrap: 'wrap',
          }}>
            <button
              onClick={() => setPhase('review')}
              className="btn btn-primary"
              style={{ fontWeight: 800, padding: '10px 24px' }}
            >
              📝 Review Answers (Green/Red Explanations)
            </button>
            <button
              onClick={() => handleStartQuiz()}
              className="btn btn-secondary"
              style={{ fontWeight: 700, padding: '10px 20px' }}
            >
              🔄 Retake Quiz
            </button>
            <button
              onClick={() => setPhase('setup')}
              style={{
                background: '#f1f5f9', color: C.navy, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: '10px 20px', fontWeight: 700, cursor: 'pointer',
              }}
            >
              ⚙️ Change Topic / Settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // 4. DETAILED ANSWER REVIEW (GREEN FOR CORRECT, RED FOR WRONG)
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div className="page-container" style={{ maxWidth: 880 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: C.navy }}>
            📖 Quiz Answer Key & Explanations
          </h2>
          <p style={{ margin: '4px 0 0', color: C.gray, fontSize: '0.88rem' }}>
            Score: {correctCount}/{totalQuestions} ({accuracy}%) · Correct answers highlighted in green, wrong selections in red
          </p>
        </div>
        <button
          onClick={() => setPhase('result')}
          className="btn btn-secondary btn-sm"
        >
          ← Back to Summary
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {questions.map((q, idx) => {
          const userChoice = userAnswers[idx]
          const isCorrect = userChoice === q.answer
          const wasAnswered = userChoice !== undefined
          const optionLetters = ['A', 'B', 'C', 'D']

          return (
            <div
              key={idx}
              style={{
                background: C.white, borderRadius: 14,
                border: `2px solid ${isCorrect ? C.greenB : C.redB}`,
                padding: '22px 26px', boxShadow: '0 2px 8px rgba(0,0,0,.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{
                  background: isCorrect ? C.greenL : C.redL,
                  color: isCorrect ? C.green : C.red,
                  fontWeight: 800, fontSize: '0.76rem', padding: '3px 10px', borderRadius: 6,
                }}>
                  QUESTION {idx + 1} · {isCorrect ? 'CORRECT ✓' : wasAnswered ? 'INCORRECT ✗' : 'UNANSWERED'}
                </span>
                <span style={{ fontSize: '0.76rem', color: C.gray, fontWeight: 600 }}>
                  Topic: {q.topic.toUpperCase()}
                </span>
              </div>

              <h3 style={{ margin: '0 0 16px', fontSize: '1.05rem', fontWeight: 700, color: C.navy, lineHeight: 1.5 }}>
                {q.question}
              </h3>

              {/* Options Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {q.options.map((opt, optIdx) => {
                  const isUserSelection = userChoice === optIdx
                  const isOfficialCorrect = optIdx === q.answer

                  let bg = '#ffffff'
                  let border = C.border
                  let color = '#334155'
                  let badge = null

                  if (isOfficialCorrect) {
                    bg = C.greenL
                    border = C.green
                    color = '#14532d'
                    badge = '✓ Correct Answer'
                  } else if (isUserSelection && !isCorrect) {
                    bg = C.redL
                    border = C.red
                    color = '#7f1d1d'
                    badge = '✗ Your Choice'
                  }

                  return (
                    <div
                      key={optIdx}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px', borderRadius: 8,
                        background: bg, border: `1.5px solid ${border}`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                          fontWeight: 800, fontSize: '0.82rem', width: 22, height: 22,
                          borderRadius: '50%', background: isOfficialCorrect ? C.green : isUserSelection ? C.red : '#f1f5f9',
                          color: isOfficialCorrect || isUserSelection ? C.white : C.navy,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {optionLetters[optIdx]}
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: isOfficialCorrect || isUserSelection ? 700 : 500, color }}>
                          {opt}
                        </span>
                      </div>
                      {badge && (
                        <span style={{
                          fontSize: '0.74rem', fontWeight: 800,
                          color: isOfficialCorrect ? C.green : C.red,
                        }}>
                          {badge}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Explanation Box */}
              <div style={{
                background: '#f8fafc', padding: '12px 16px', borderRadius: 8,
                border: '1px solid #e2e8f0', fontSize: '0.86rem', color: '#334155', lineHeight: 1.55,
              }}>
                <strong style={{ color: C.royal }}>Explanation:</strong> {q.explanation}
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <button
          onClick={() => setPhase('setup')}
          className="btn btn-primary"
          style={{ padding: '10px 24px', fontWeight: 800 }}
        >
          Take Another Quiz 🚀
        </button>
      </div>
    </div>
  )
}
