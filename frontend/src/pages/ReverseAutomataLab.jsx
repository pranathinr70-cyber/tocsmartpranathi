import { useState } from 'react'
import DiagramSVG from '../components/DiagramSVG'
import { REVERSE_PUZZLES } from '../data/tocData'
import { useProgress } from '../hooks/useProgress'


export default function ReverseAutomataLab({ navigate }) {
  const { addReverseAttempt, visitTopic } = useProgress()

  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const [selected, setSelected]   = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const puzzle = REVERSE_PUZZLES[puzzleIdx]

  const handleSubmit = () => {
    if (selected === null || submitted) return
    const correct = selected === puzzle.correctOption
    setSubmitted(true)
    addReverseAttempt(correct)
    visitTopic('dfa')
  }

  const handleNext = () => {
    const next = (puzzleIdx + 1) % REVERSE_PUZZLES.length
    setPuzzleIdx(next)
    setSelected(null)
    setSubmitted(false)
  }

  const handlePrev = () => {
    const prev = (puzzleIdx - 1 + REVERSE_PUZZLES.length) % REVERSE_PUZZLES.length
    setPuzzleIdx(prev)
    setSelected(null)
    setSubmitted(false)
  }

  const isCorrect = submitted && selected === puzzle.correctOption
  const isWrong   = submitted && selected !== puzzle.correctOption

  return (
    <div className="page-container">
      <h2 className="section-heading">🔬 Reverse Automata Lab</h2>
      <p className="section-subheading">
        Given a language description, identify the correct automaton from the options below
      </p>

      {/* Navigation */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
        <button className="btn btn-secondary btn-sm" onClick={handlePrev}>← Prev</button>
        <span style={{ fontWeight:600, color:'var(--navy)' }}>
          Puzzle {puzzleIdx + 1} / {REVERSE_PUZZLES.length}
        </span>
        <button className="btn btn-secondary btn-sm" onClick={handleNext}>Next →</button>
      </div>

      {/* Language Description Card */}
      <div className="card" style={{
        marginBottom:28,
        background:'linear-gradient(135deg, var(--navy) 0%, #1a3a8a 100%)',
        color:'var(--white)',
        padding:'28px 32px',
      }}>
        <div style={{ fontSize:'0.82rem', color:'#93c5fd', fontWeight:600, marginBottom:8, letterSpacing:'0.06em' }}>
          LANGUAGE DESCRIPTION
        </div>
        <div style={{ fontSize:'1.2rem', fontWeight:700, lineHeight:1.5 }}>
          🗂 {puzzle.language}
        </div>
        <div style={{ marginTop:12, fontSize:'0.88rem', color:'#cbd5e1' }}>
          Select the automaton below that correctly accepts exactly this language.
        </div>
      </div>

      {/* Result Feedback */}
      {submitted && (
        <div className={`alert ${isCorrect ? 'alert-success' : 'alert-error'}`} style={{ marginBottom:20 }}>
          {isCorrect
            ? '🎉 Correct! Well done!'
            : `❌ Incorrect. The correct option was: ${puzzle.automataOptions[puzzle.correctOption].label}`}
          <div style={{ marginTop:8, fontSize:'0.88rem', opacity:0.9 }}>
            💡 {puzzle.explanation}
          </div>
        </div>
      )}

      {/* Automata Options */}
      <div className="grid-2" style={{ gap:24, marginBottom:24 }}>
        {puzzle.automataOptions.map((opt, i) => {
          const isSelected  = selected === i
          const isAnswer    = i === puzzle.correctOption

          let borderColor = 'var(--border-light)'
          let headerBg    = 'var(--off-white)'
          let badge       = null

          if (submitted && isAnswer) {
            borderColor = 'var(--accent-green)'
            headerBg    = 'var(--light-green)'
            badge = <span className="badge badge-green">✅ Correct</span>
          } else if (submitted && isSelected && !isAnswer) {
            borderColor = 'var(--accent-red)'
            headerBg    = 'var(--light-red)'
            badge = <span className="badge badge-red">❌ Wrong</span>
          } else if (isSelected) {
            borderColor = 'var(--royal)'
            headerBg    = 'var(--light-blue)'
          }

          return (
            <div
              key={i}
              className="card"
              onClick={() => { if (!submitted) setSelected(i) }}
              style={{
                border: `2px solid ${borderColor}`,
                cursor: submitted ? 'default' : 'pointer',
                transition: 'all 0.2s',
                padding:0,
                overflow:'hidden',
              }}
            >
              {/* Header */}
              <div style={{
                background: headerBg,
                padding:'12px 18px',
                display:'flex', justifyContent:'space-between', alignItems:'center',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{
                    width:22, height:22, borderRadius:'50%',
                    border: `2px solid ${isSelected ? 'var(--royal)' : 'var(--border)'}`,
                    background: isSelected ? 'var(--royal)' : 'transparent',
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    {isSelected && <div style={{ width:8, height:8, borderRadius:'50%', background:'white' }} />}
                  </div>
                  <span style={{ fontWeight:700, color:'var(--navy)' }}>{opt.label}</span>
                </div>
                {badge}
              </div>

              {/* SVG Diagram */}
              <div style={{ padding:'16px' }}>
                <DiagramSVG
                  automaton={{
                    states: opt.states,
                    alphabet: opt.alphabet,
                    startState: opt.startState,
                    finalStates: opt.finalStates,
                    transitions: opt.transitions.map(t => ({ from: t.from, to: t.to, symbol: t.label })),
                  }}
                />
              </div>

              {/* Transition Table */}
              <div style={{ padding:'0 16px 16px', overflowX:'auto' }}>
                <table className="data-table" style={{ fontSize:'0.8rem' }}>
                  <thead>
                    <tr>
                      <th>State</th>
                      {opt.alphabet.map(sym => <th key={sym}>{sym}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {opt.states.map(s => {
                      const isFinal = opt.finalStates.includes(s)
                      const isStart = s === opt.startState
                      return (
                        <tr key={s} className={isFinal ? 'accept-state' : ''}>
                          <td style={{ fontWeight:700 }}>
                            {isStart ? '→ ' : ''}{s}{isFinal ? ' *' : ''}
                          </td>
                          {opt.alphabet.map(sym => {
                            const tgt = opt.transitions
                              .filter(t => t.from === s && t.label.split(',').includes(sym))
                              .map(t => t.to)
                            return <td key={sym}>{tgt.join(', ') || '—'}</td>
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })}
      </div>

      {/* Action buttons */}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        {!submitted ? (
          <button
            className="btn btn-primary btn-lg"
            onClick={handleSubmit}
            disabled={selected === null}
          >
            ✅ Submit Answer
          </button>
        ) : (
          <button className="btn btn-primary btn-lg" onClick={handleNext}>
            Next Puzzle →
          </button>
        )}
        <button className="btn btn-secondary" onClick={handlePrev}>← Previous</button>
      </div>
    </div>
  )
}
