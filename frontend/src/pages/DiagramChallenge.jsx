import { useState, useEffect } from 'react'
import InteractiveDiagramEditor from '../components/InteractiveDiagramEditor'
import DiagramSVG from '../components/DiagramSVG'
import { CHALLENGE_PROBLEMS, CHALLENGE_TOPICS } from '../data/challengeProblems'
import { evaluateStudentAutomaton } from '../utils/automataChecker'
import { useProgress } from '../hooks/useProgress'

const C = {
  navy:      '#0d2b5e',
  royal:     '#1a56db',
  royalL:    '#dbeafe',
  green:     '#15803d',
  greenL:    '#dcfce7',
  greenB:    '#86efac',
  red:       '#b91c1c',
  redL:      '#fee2e2',
  redB:      '#fca5a5',
  amber:     '#b45309',
  amberL:    '#fef3c7',
  gray:      '#475569',
  grayL:     '#f8fafc',
  border:    '#e2e8f0',
  white:     '#ffffff',
}

export default function DiagramChallenge() {
  const { addDiagramAttempt, visitTopic } = useProgress()

  const [activeTopic, setActiveTopic] = useState('dfa')
  const filteredProblems = CHALLENGE_PROBLEMS.filter(p => !p.topic || p.topic === activeTopic)
  const [problemIndex, setProblemIndex] = useState(0)
  const challenge = filteredProblems[problemIndex] || filteredProblems[0] || CHALLENGE_PROBLEMS[0]

  // Diagram state
  const [states, setStates] = useState([])
  const [startState, setStartState] = useState(null)
  const [finalStates, setFinalStates] = useState([])
  const [trapStates, setTrapStates] = useState([])
  const [transitions, setTransitions] = useState([])

  // Evaluation & modal state
  const [evaluation, setEvaluation] = useState(null)
  const [showSolutionModal, setShowSolutionModal] = useState(false)
  const [showHint, setShowHint] = useState(false)

  // Initialize or reset diagram for current challenge
  const resetDiagram = () => {
    // Provide 2 starter states to help student get going
    const initialStates = [
      { id: 'q0', x: 180, y: 220 },
      { id: 'q1', x: 380, y: 220 },
    ]
    setStates(initialStates)
    setStartState('q0')
    setFinalStates([])
    setTrapStates([])
    setTransitions([])
    setEvaluation(null)
    setShowSolutionModal(false)
  }

  // Load problem
  useEffect(() => {
    resetDiagram()
    visitTopic(activeTopic)
  }, [problemIndex, activeTopic])

  // Check Answer Handler
  const handleCheckAnswer = () => {
    const studentAutomaton = {
      states: states.map(s => s.id),
      startState,
      finalStates,
      trapStates,
      transitions,
    }

    const result = evaluateStudentAutomaton(studentAutomaton, challenge)
    setEvaluation(result)

    // Save progress to localStorage hook
    addDiagramAttempt(challenge.id, result.passed)
  }

  // Clear evaluation / Try Again
  const handleTryAgain = () => {
    setEvaluation(null)
  }

  return (
    <div className="page-container" style={{ maxWidth: 1140 }}>
      {/* ── Page Header ── */}
      <div style={{
        background: `linear-gradient(135deg, ${C.navy} 0%, #153268 50%, #1a56db 100%)`,
        borderRadius: 18,
        padding: '32px 36px',
        color: C.white,
        marginBottom: 24,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(13,43,94,.16)',
      }}>
        <div style={{
          position: 'absolute', top: -50, right: -50, width: 220, height: 220,
          borderRadius: '50%', background: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              background: 'rgba(255,255,255,0.16)', borderRadius: 14,
              padding: '10px 16px', fontSize: '1.7rem',
            }}>
              📐
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
                Automata Diagram Challenge
              </h1>
              <p style={{ margin: 0, color: '#93c5fd', fontSize: '0.92rem', fontWeight: 500, marginTop: 4 }}>
                Interactive SVG Automata Construction & Assessment Studio
              </p>
            </div>
          </div>

          {/* Problem pagination */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => setProblemIndex((i) => (i - 1 + filteredProblems.length) % filteredProblems.length)}
              className="btn btn-secondary btn-sm"
              style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: 'none', fontWeight: 700 }}
            >
              ← Prev
            </button>
            <span style={{ fontSize: '0.86rem', fontWeight: 800, padding: '0 6px' }}>
              {problemIndex + 1} / {filteredProblems.length}
            </span>
            <button
              onClick={() => setProblemIndex((i) => (i + 1) % filteredProblems.length)}
              className="btn btn-secondary btn-sm"
              style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: 'none', fontWeight: 700 }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* ── Topic Selection Tabs ── */}
      <div style={{
        display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap',
      }}>
        {CHALLENGE_TOPICS.map(topic => {
          const isActive = activeTopic === topic.id
          const topicCount = CHALLENGE_PROBLEMS.filter(p => !p.topic || p.topic === topic.id).length
          return (
            <button
              key={topic.id}
              onClick={() => {
                setActiveTopic(topic.id)
                setProblemIndex(0)
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 18px', borderRadius: 12,
                border: `2px solid ${isActive ? C.royal : '#cbd5e1'}`,
                background: isActive ? '#eff6ff' : '#ffffff',
                color: isActive ? C.royal : '#475569',
                fontWeight: 800, fontSize: '0.92rem',
                cursor: 'pointer', transition: 'all 0.15s ease',
                boxShadow: isActive ? '0 2px 8px rgba(26,86,219,0.12)' : 'none',
              }}
            >
              <span>{topic.icon}</span>
              <span>{topic.label}</span>
              <span style={{
                background: isActive ? C.royal : '#e2e8f0',
                color: isActive ? '#ffffff' : '#64748b',
                padding: '2px 7px', borderRadius: 10, fontSize: '0.74rem',
              }}>
                {topicCount}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Problem Statement Card ── */}
      <div style={{
        background: '#ffffff', borderRadius: 14, border: '1.5px solid #cbd5e1',
        padding: '22px 26px', marginBottom: 20, boxShadow: '0 2px 10px rgba(0,0,0,.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              background: '#e0eaff', color: '#1a56db', fontWeight: 800,
              fontSize: '0.74rem', padding: '3px 10px', borderRadius: 6,
            }}>
              CHALLENGE {problemIndex + 1} of {filteredProblems.length}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: C.navy }}>
              {challenge.title}
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              onClick={() => setShowHint(h => !h)}
              style={{
                background: showHint ? C.amberL : '#f1f5f9',
                color: showHint ? C.amber : C.gray,
                border: `1px solid ${showHint ? C.amber : '#cbd5e1'}`,
                borderRadius: 8, padding: '6px 14px', fontSize: '0.82rem',
                fontWeight: 700, cursor: 'pointer',
              }}
            >
              💡 {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            <button
              onClick={() => setShowSolutionModal(true)}
              style={{
                background: C.royalL, color: C.royal, border: `1px solid ${C.royal}`,
                borderRadius: 8, padding: '6px 14px', fontSize: '0.82rem',
                fontWeight: 700, cursor: 'pointer',
              }}
            >
              👁️ View Correct Solution
            </button>
          </div>
        </div>

        <p style={{ fontSize: '1.05rem', color: '#1e293b', fontWeight: 600, margin: '10px 0 0', lineHeight: 1.55 }}>
          {challenge.description}
        </p>

        {showHint && challenge.hint && (
          <div style={{
            marginTop: 14, padding: '12px 16px', background: '#fffbeb',
            borderRadius: 8, border: '1px solid #fde68a', fontSize: '0.86rem', color: '#92400e',
          }}>
            <strong>💡 Hint:</strong> {challenge.hint}
          </div>
        )}
      </div>

      {/* ── Interactive SVG Diagram Editor ── */}
      <InteractiveDiagramEditor
        challengeKey={challenge.id}
        states={states}
        setStates={setStates}
        startState={startState}
        setStartState={setStartState}
        finalStates={finalStates}
        setFinalStates={setFinalStates}
        trapStates={trapStates}
        setTrapStates={setTrapStates}
        transitions={transitions}
        setTransitions={setTransitions}
        alphabet={challenge.alphabet}
        evaluation={evaluation}
        onCheckAnswer={handleCheckAnswer}
        onReset={resetDiagram}
      />

      {/* ── Evaluation Results Panel (When Checked) ── */}
      {evaluation && (
        <div style={{
          marginTop: 24, background: '#ffffff', borderRadius: 14,
          border: `2px solid ${evaluation.passed ? C.greenB : C.redB}`,
          overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,.08)',
        }}>
          {/* Header Bar */}
          <div style={{
            padding: '16px 22px',
            background: evaluation.passed ? C.greenL : C.redL,
            borderBottom: `2px solid ${evaluation.passed ? C.greenB : C.redB}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.8rem' }}>{evaluation.passed ? '🎉' : '⚠️'}</span>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: evaluation.passed ? C.green : C.red }}>
                  {evaluation.passed ? 'Excellent! Automaton Solved Correctly!' : 'Assessment Results & Feedback'}
                </h3>
                <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: 2 }}>
                  {evaluation.passed
                    ? 'Your automaton satisfies all state transitions and string acceptance criteria.'
                    : `${evaluation.errors.length} issue${evaluation.errors.length > 1 ? 's' : ''} detected. See breakdown below.`}
                </div>
              </div>
            </div>

            {/* Score Badge */}
            <div style={{
              background: '#ffffff', borderRadius: 12, padding: '8px 18px',
              border: `2px solid ${evaluation.passed ? C.green : C.red}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.06em' }}>
                MARKS SCORED
              </div>
              <div style={{
                fontSize: '1.6rem', fontWeight: 900,
                color: evaluation.passed ? C.green : evaluation.score >= 7 ? C.amber : C.red,
              }}>
                {evaluation.score} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>/ 10</span>
              </div>
            </div>
          </div>

          {/* Details Body */}
          <div style={{ padding: '22px 24px' }}>
            {/* Errors List */}
            {evaluation.errors.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '0.94rem', fontWeight: 800, color: C.red }}>
                  ❌ Detected Mistakes ({evaluation.errors.length}):
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {evaluation.errors.map((err, i) => (
                    <div key={i} style={{
                      padding: '10px 14px', borderRadius: 8, background: '#fff1f2',
                      border: '1px solid #fecdd3', color: '#991b1b', fontSize: '0.88rem',
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                    }}>
                      <span style={{ fontWeight: 800, color: '#dc2626' }}>•</span>
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 8, fontStyle: 'italic' }}>
                  * Faulty states and transitions are highlighted in <strong>RED</strong> on your diagram canvas above.
                </div>
              </div>
            )}

            {/* Success Notes */}
            {evaluation.correctNotes.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '0.94rem', fontWeight: 800, color: C.green }}>
                  ✅ Correct Design Elements:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {evaluation.correctNotes.map((note, i) => (
                    <div key={i} style={{
                      padding: '8px 12px', borderRadius: 8, background: '#f0fdf4',
                      border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.86rem',
                    }}>
                      ✓ {note}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Explanation */}
            <div style={{
              background: '#f8fafc', borderRadius: 10, padding: '16px 18px',
              border: '1px solid #e2e8f0', marginBottom: 20,
            }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '0.9rem', fontWeight: 800, color: C.navy }}>
                📖 Theoretical Solution Explanation:
              </h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                {challenge.explanation}
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={handleTryAgain}
                className="btn btn-secondary"
                style={{ fontWeight: 700 }}
              >
                🔄 Try Again / Keep Editing
              </button>
              <button
                onClick={() => setShowSolutionModal(true)}
                className="btn btn-primary"
                style={{ fontWeight: 700 }}
              >
                👁️ View Complete Correct Solution
              </button>
              {evaluation.passed && (
                <button
                  onClick={() => setProblemIndex((i) => (i + 1) % filteredProblems.length)}
                  className="btn btn-primary"
                  style={{ background: '#16a34a', borderColor: '#16a34a', fontWeight: 800 }}
                >
                  Next Challenge 🚀
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: VIEW CORRECT SOLUTION ── */}
      {showSolutionModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.65)', zIndex: 1300,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: '#ffffff', borderRadius: 16, maxWidth: 760, width: '100%',
            maxHeight: '90vh', overflowY: 'auto', padding: '26px 28px',
            boxShadow: '0 12px 40px rgba(0,0,0,0.3)', border: '2px solid #cbd5e1',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: C.navy }}>
                  Expected Solution: {challenge.title}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: C.gray }}>
                  Canonical minimal DFA diagram and transition table
                </p>
              </div>
              <button
                onClick={() => setShowSolutionModal(false)}
                style={{
                  background: '#f1f5f9', border: 'none', borderRadius: '50%',
                  width: 32, height: 32, cursor: 'pointer', fontWeight: 800, fontSize: '1rem',
                }}
              >
                ✕
              </button>
            </div>

            {/* Expected SVG Diagram */}
            <div style={{
              background: '#f8fafc', borderRadius: 12, padding: 12,
              border: '1.5px solid #e2e8f0', marginBottom: 20,
            }}>
              <DiagramSVG
                states={challenge.expected.states}
                positions={challenge.expected.layout.positions}
                startState={challenge.expected.startState}
                finalStates={challenge.expected.finalStates}
                trapStates={challenge.expected.trapStates}
                transitions={challenge.expected.transitions}
                viewBox="0 0 680 420"
              />
            </div>

            {/* Expected Transition Table */}
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '0.94rem', fontWeight: 800, color: C.navy }}>
                Transition Table δ:
              </h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ background: C.royalL, color: C.royal }}>
                    <th style={{ padding: '8px 12px', textAlign: 'left', border: '1px solid #cbd5e1' }}>State</th>
                    {challenge.alphabet.map(sym => (
                      <th key={sym} style={{ padding: '8px 12px', textAlign: 'center', border: '1px solid #cbd5e1' }}>
                        {sym}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {challenge.expected.states.map(s => {
                    const isStart = s === challenge.expected.startState
                    const isFinal = challenge.expected.finalStates.includes(s)
                    const label = (isStart ? '→ ' : '   ') + s + (isFinal ? ' *' : '')
                    return (
                      <tr key={s} style={{ background: isFinal ? '#f0fdf4' : '#fff' }}>
                        <td style={{
                          padding: '8px 12px', border: '1px solid #cbd5e1',
                          fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
                          color: isFinal ? C.green : C.navy,
                        }}>
                          {label}
                        </td>
                        {challenge.alphabet.map(sym => {
                          const tr = challenge.expected.transitions.find(t => t.from === s && t.symbol === sym)
                          return (
                            <td key={sym} style={{
                              padding: '8px 12px', textAlign: 'center', border: '1px solid #cbd5e1',
                              fontFamily: 'JetBrains Mono, monospace', fontWeight: 600,
                            }}>
                              {tr?.to || '—'}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Explanation */}
            <div style={{
              background: '#f0f7ff', padding: '14px 16px', borderRadius: 8,
              border: '1px solid #bae6fd', fontSize: '0.86rem', color: '#0369a1', lineHeight: 1.6,
            }}>
              <strong>Solution Notes:</strong> {challenge.explanation}
            </div>

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowSolutionModal(false)}
                className="btn btn-primary"
              >
                Close Solution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
