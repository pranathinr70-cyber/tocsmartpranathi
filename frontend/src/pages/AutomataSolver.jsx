import { useState, useRef, useEffect } from 'react'
import DiagramSVG from '../components/DiagramSVG'
import {
  SOLVER_TOPICS,
  SOLVER_PROBLEMS,
  findSolverProblem,
  searchSolverProblems,
} from '../data/solverProblems'
import { solveCustomOrBankQuestion, validateSolvedProblem } from '../utils/customProblemSolver'
import { solveWithAIAPI } from '../api'

// ─── Design Tokens & Theme ───────────────────────────────────────────────────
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
  purple:    '#6d28d9',
  purpleL:   '#ede9fe',
  purpleB:   '#c4b5fd',
  amber:     '#b45309',
  amberL:    '#fef3c7',
  amberB:    '#fcd34d',
  gray:      '#475569',
  grayL:     '#f8fafc',
  border:    '#e2e8f0',
  white:     '#ffffff',
}

// ─── Reusable Section Shell with Thin Blue Border & Rounded Header ─────────────
function SectionCard({ icon, title, color = C.royal, bg, children, style = {}, badge }) {
  return (
    <div style={{
      background: C.white,
      border: '1.5px solid #bfdbfe',
      borderRadius: 14,
      overflow: 'hidden',
      boxShadow: '0 2px 10px rgba(13,43,94,.06)',
      ...style,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px',
        background: bg || '#f0f7ff',
        borderBottom: '1.5px solid #bfdbfe',
        borderRadius: '12px 12px 0 0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.15rem' }}>{icon}</span>
          <span style={{
            fontSize: '0.84rem', fontWeight: 800, letterSpacing: '0.08em',
            color: C.navy, textTransform: 'uppercase',
          }}>{title}</span>
        </div>
        {badge && (
          <span style={{
            fontSize: '0.72rem', fontWeight: 700, padding: '3px 9px',
            borderRadius: 6, background: color, color: C.white,
          }}>{badge}</span>
        )}
      </div>
      <div style={{ padding: '20px 22px', background: '#fafcff' }}>{children}</div>
    </div>
  )
}

// ─── Question Banner ──────────────────────────────────────────────────────────
function QuestionSection({ problem, topicMeta }) {
  const sol = problem.solution
  const auto = sol.original || sol.automaton || sol.equivalentDFA || (sol.states ? sol : null)

  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.navy} 0%, #1a3a8a 55%, #1a56db 100%)`,
      borderRadius: 14,
      padding: '28px 32px',
      color: C.white,
      position: 'relative',
      overflow: 'hidden',
      marginBottom: 24,
      boxShadow: '0 4px 20px rgba(13,43,94,.18)',
    }}>
      <div style={{
        position: 'absolute', top: -30, right: -30, width: 160, height: 160,
        borderRadius: '50%', background: 'rgba(255,255,255,0.05)',
      }} />
      <div style={{
        position: 'absolute', bottom: -40, right: 120, width: 110, height: 110,
        borderRadius: '50%', background: 'rgba(255,255,255,0.04)',
      }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{
          background: 'rgba(255,255,255,0.18)', borderRadius: 8, padding: '5px 12px',
          fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', color: '#93c5fd',
        }}>
          {topicMeta?.icon || '📋'} {topicMeta?.label || 'TOC PROBLEM'}
        </div>
        <span style={{
          background: 'rgba(255,255,255,0.12)', borderRadius: 6, padding: '4px 10px',
          fontSize: '0.75rem', fontWeight: 700, color: '#a5f3fc',
        }}>
          {problem.title}
        </span>
        {problem.difficulty && (
          <span style={{
            background: problem.difficulty === 'Easy' ? '#16a34a' : problem.difficulty === 'Medium' ? '#d97706' : '#dc2626',
            color: C.white, borderRadius: 6, padding: '3px 8px', fontSize: '0.7rem', fontWeight: 700,
          }}>
            {problem.difficulty}
          </span>
        )}
      </div>

      <p style={{
        fontSize: '1.18rem', fontWeight: 600, lineHeight: 1.6, margin: 0,
        color: C.white, maxWidth: 840,
      }}>
        {problem.question}
      </p>

      {auto?.states && (
        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          {[
            { label: 'States Q', val: `{${auto.states.join(', ')}}` },
            { label: 'Alphabet Σ', val: `{${auto.alphabet?.join(', ') || 'a, b'}}` },
            { label: 'Start q₀', val: auto.startState || 'q0' },
            { label: 'Accept F', val: `{${(auto.finalStates || []).join(', ')}}` },
          ].map(item => (
            <div key={item.label} style={{
              background: 'rgba(255,255,255,0.1)', borderRadius: 8,
              padding: '6px 14px', border: '1px solid rgba(255,255,255,0.15)',
            }}>
              <div style={{ fontSize: '0.66rem', color: '#93c5fd', fontWeight: 800, letterSpacing: '0.06em' }}>
                {item.label}
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                {item.val}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Standard Automaton Diagram Box ───────────────────────────────────────────
function AutomatonDiagramBox({ automaton, title = 'Transition Diagram', subtitle }) {
  if (!automaton) return null
  return (
    <SectionCard icon="🔷" title={title} color={C.royal}>
      {subtitle && (
        <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: C.gray }}>
          {subtitle}
        </p>
      )}
      <div style={{
        background: '#f8fafc', borderRadius: 10, padding: '14px 10px',
        border: `1px solid ${C.border}`, overflowX: 'auto',
      }}>
        <DiagramSVG
          states={automaton.states || []}
          positions={automaton.layout?.positions || {}}
          startState={automaton.startState}
          finalStates={automaton.finalStates || []}
          trapStates={automaton.trapStates || []}
          transitions={automaton.transitions || []}
          viewBox={automaton.layout?.viewBox || '0 0 600 240'}
        />
      </div>
    </SectionCard>
  )
}

// ─── Transition Table Component ───────────────────────────────────────────────
function TransitionTableCard({ automaton, title = 'Transition Table' }) {
  if (!automaton || !automaton.states) return null
  const { states, alphabet, startState, finalStates = [], trapStates = [], transitions = [] } = automaton

  // Build lookup
  const lookup = {}
  transitions.forEach(t => {
    const key = `${t.from}__${t.symbol}`
    if (!lookup[key]) lookup[key] = []
    if (!lookup[key].includes(t.to)) lookup[key].push(t.to)
  })

  // Check if epsilon is in transitions
  const hasEpsilon = transitions.some(t => t.symbol === 'ε' || t.symbol === 'e')
  const symbols = [...alphabet]
  if (hasEpsilon && !symbols.includes('ε')) symbols.push('ε')

  return (
    <SectionCard icon="📊" title={title} color={C.green}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr>
              <th style={{
                background: C.greenL, color: C.green, fontWeight: 800,
                padding: '10px 14px', textAlign: 'left',
                border: `1px solid ${C.greenB}`,
              }}>
                Current State
              </th>
              {symbols.map(sym => (
                <th key={sym} style={{
                  background: C.greenL, color: C.green, fontWeight: 800,
                  padding: '10px 14px', textAlign: 'center',
                  border: `1px solid ${C.greenB}`,
                  fontFamily: 'JetBrains Mono, monospace',
                }}>
                  Input: {sym}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {states.map((s, ri) => {
              const isFinal = finalStates.includes(s)
              const isStart = s === startState
              const isTrap  = trapStates.includes(s)
              const prefix = isStart ? '→ ' : '   '
              const suffix = isFinal ? ' *' : ''
              const rowBg  = isFinal ? '#f0fdf4' : isTrap ? '#f8fafc' : (ri % 2 === 0 ? '#fff' : '#f9fafb')

              return (
                <tr key={s}>
                  <td style={{
                    padding: '9px 14px', background: rowBg, border: `1px solid ${C.border}`,
                    fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
                    color: isFinal ? C.green : isTrap ? '#94a3b8' : C.navy,
                    whiteSpace: 'nowrap',
                  }}>
                    {prefix}{s}{suffix}
                  </td>
                  {symbols.map(sym => {
                    const tgts = lookup[`${s}__${sym}`] || []
                    const cellText = tgts.length === 0 ? '—' : tgts.length === 1 ? tgts[0] : `{${tgts.join(', ')}}`
                    const targetIsFinal = tgts.some(t => finalStates.includes(t))

                    return (
                      <td key={sym} style={{
                        padding: '9px 14px', textAlign: 'center', background: rowBg,
                        border: `1px solid ${C.border}`,
                        fontFamily: 'JetBrains Mono, monospace', fontWeight: 600,
                        color: targetIsFinal ? C.green : cellText === '—' ? '#94a3b8' : '#334155',
                      }}>
                        {cellText}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap', fontSize: '0.78rem', color: C.gray }}>
        <span><strong style={{ color: C.green }}>→</strong> Initial State</span>
        <span><strong style={{ color: C.green }}>*</strong> Final / Accepting State</span>
        <span><strong style={{ color: '#94a3b8' }}>—</strong> Trap / Undefined Transition</span>
      </div>
    </SectionCard>
  )
}

// ─── Formal 5-Tuple Definition ────────────────────────────────────────────────
function FormalDefinitionCard({ formalDef }) {
  if (!formalDef) return null
  return (
    <SectionCard icon="🔢" title="Formal Definition" color={C.amber}>
      <div style={{
        background: '#0f172a', color: '#e2e8f0', borderRadius: 10,
        padding: '16px 20px', fontFamily: 'JetBrains Mono, monospace',
        fontSize: '0.86rem', lineHeight: 1.8, marginBottom: 14,
      }}>
        <div style={{ color: '#60a5fa', fontWeight: 800, fontSize: '0.94rem', marginBottom: 8 }}>
          M = (Q, Σ, δ, q₀, F)
        </div>
        <div><span style={{ color: '#f59e0b', fontWeight: 700 }}>Q </span> = {formalDef.Q}</div>
        <div><span style={{ color: '#34d399', fontWeight: 700 }}>Σ </span> = {formalDef.Sigma}</div>
        <div><span style={{ color: '#f87171', fontWeight: 700 }}>q₀</span> = {formalDef.q0}</div>
        <div><span style={{ color: '#4ade80', fontWeight: 700 }}>F </span> = {formalDef.F}</div>
      </div>

      {formalDef.delta && formalDef.delta.length > 0 && (
        <>
          <div style={{ fontWeight: 800, fontSize: '0.8rem', color: C.amber, marginBottom: 8, letterSpacing: '0.04em' }}>
            δ — TRANSITION FUNCTION MAPPING
          </div>
          <div style={{ maxHeight: 200, overflowY: 'auto', border: `1px solid ${C.border}`, borderRadius: 8 }}>
            <table style={{
              width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem',
              fontFamily: 'JetBrains Mono, monospace',
            }}>
              <thead>
                <tr style={{ background: C.amberL, color: C.amber }}>
                  <th style={{ padding: '6px 12px', textAlign: 'left', borderBottom: `1px solid ${C.border}` }}>Transition</th>
                  <th style={{ padding: '6px 12px', textAlign: 'left', borderBottom: `1px solid ${C.border}` }}>Current State</th>
                  <th style={{ padding: '6px 12px', textAlign: 'left', borderBottom: `1px solid ${C.border}` }}>Symbol</th>
                  <th style={{ padding: '6px 12px', textAlign: 'left', borderBottom: `1px solid ${C.border}` }}>Next State</th>
                </tr>
              </thead>
              <tbody>
                {formalDef.delta.map(([from, sym, to], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#fffbeb' }}>
                    <td style={{ padding: '6px 12px', borderBottom: `1px solid ${C.border}`, color: '#78350f', fontWeight: 700 }}>
                      δ({from}, {sym})
                    </td>
                    <td style={{ padding: '6px 12px', borderBottom: `1px solid ${C.border}`, color: C.navy }}>{from}</td>
                    <td style={{ padding: '6px 12px', borderBottom: `1px solid ${C.border}`, color: C.red, fontWeight: 700 }}>{sym}</td>
                    <td style={{ padding: '6px 12px', borderBottom: `1px solid ${C.border}`, color: C.green, fontWeight: 700 }}>{to}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  )
}

// ─── Accepted & Rejected Strings ──────────────────────────────────────────────
function StringsExamplesCard({ accepted = [], rejected = [] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
      {/* Accepted */}
      <SectionCard icon="✅" title="Accepted Strings" color={C.green} bg="#f0fdf4">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {accepted.map((item, i) => {
            const strVal = typeof item === 'string' ? item : item.str
            const traceVal = typeof item === 'string' ? null : item.trace
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '9px 12px', background: C.greenL,
                borderRadius: 8, border: `1px solid ${C.greenB}`,
              }}>
                <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: 1 }}>✅</span>
                <div>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, color: C.green, fontSize: '0.94rem' }}>
                    "{strVal || 'ε'}"
                  </span>
                  {traceVal && (
                    <div style={{ fontSize: '0.78rem', color: '#166534', marginTop: 2, fontFamily: 'JetBrains Mono, monospace' }}>
                      {traceVal}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </SectionCard>

      {/* Rejected */}
      <SectionCard icon="❌" title="Rejected Strings" color={C.red} bg="#fff1f2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rejected.map((item, i) => {
            const strVal = typeof item === 'string' ? item : item.str
            const traceVal = typeof item === 'string' ? null : item.trace
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '9px 12px', background: C.redL,
                borderRadius: 8, border: `1px solid ${C.redB}`,
              }}>
                <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: 1 }}>❌</span>
                <div>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, color: C.red, fontSize: '0.94rem' }}>
                    "{strVal || 'ε'}"
                  </span>
                  {traceVal && (
                    <div style={{ fontSize: '0.78rem', color: '#991b1b', marginTop: 2, fontFamily: 'JetBrains Mono, monospace' }}>
                      {traceVal}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </SectionCard>
    </div>
  )
}

// ─── Visual Diagram Legend ────────────────────────────────────────────────────
function LegendSection({ hasTrap = false }) {
  const items = [
    {
      svg: (
        <svg viewBox="0 0 50 50" width={44} height={44}>
          <circle cx={25} cy={25} r={18} fill="#fff" stroke="#0d2b5e" strokeWidth={2} />
          <text x={25} y={25} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700} fill="#0d2b5e">q</text>
        </svg>
      ),
      label: 'Normal State',
      desc: 'Regular non-final state',
    },
    {
      svg: (
        <svg viewBox="0 0 60 50" width={52} height={44}>
          <line x1={4} y1={25} x2={16} y2={25} stroke="#1e40af" strokeWidth={2.2} markerEnd="url(#ah-l1)" />
          <defs><marker id="ah-l1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0,0 6,3 0,6" fill="#1e40af" /></marker></defs>
          <circle cx={34} cy={25} r={18} fill="#dbeafe" stroke="#0d2b5e" strokeWidth={2} />
          <text x={34} y={25} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill="#0d2b5e">q₀</text>
        </svg>
      ),
      label: 'Initial State',
      desc: 'Start state with incoming arrow',
    },
    {
      svg: (
        <svg viewBox="0 0 50 50" width={44} height={44}>
          <circle cx={25} cy={25} r={18} fill="#f0fdf4" stroke="#15803d" strokeWidth={2.5} />
          <circle cx={25} cy={25} r={13} fill="none" stroke="#15803d" strokeWidth={1.5} />
          <text x={25} y={25} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700} fill="#0d2b5e">q</text>
        </svg>
      ),
      label: 'Final State',
      desc: 'Double circle — string accepted',
    },
    ...(hasTrap ? [{
      svg: (
        <svg viewBox="0 0 50 50" width={44} height={44}>
          <circle cx={25} cy={25} r={18} fill="#f8fafc" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 2" />
          <text x={25} y={25} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill="#94a3b8">qd</text>
        </svg>
      ),
      label: 'Trap / Dead State',
      desc: 'Cannot lead to accept state',
    }] : []),
    {
      svg: (
        <svg viewBox="0 0 65 40" width={56} height={36}>
          <defs><marker id="ah-l2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0,0 6,3 0,6" fill="#1e40af" /></marker></defs>
          <line x1={4} y1={20} x2={52} y2={20} stroke="#1e40af" strokeWidth={2} markerEnd="url(#ah-l2)" />
          <text x={28} y={13} textAnchor="middle" fontSize={11} fontWeight={700} fill="#c2250d">a</text>
        </svg>
      ),
      label: 'Transition Arrow',
      desc: 'Input symbol transition',
    },
    {
      svg: (
        <svg viewBox="0 0 60 50" width={52} height={44}>
          <defs><marker id="ah-l3" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0,0 6,3 0,6" fill="#1e40af" /></marker></defs>
          <path d="M 18 16 C 6 2 54 2 42 16" stroke="#1e40af" strokeWidth={2} fill="none" markerEnd="url(#ah-l3)" />
          <text x={30} y={8} textAnchor="middle" fontSize={11} fontWeight={700} fill="#c2250d">a</text>
          <circle cx={30} cy={32} r={16} fill="#fff" stroke="#0d2b5e" strokeWidth={1.8} />
          <text x={30} y={32} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill="#0d2b5e">q</text>
        </svg>
      ),
      label: 'Self-Loop',
      desc: 'Transition back to same state',
    },
  ]

  return (
    <SectionCard icon="🔑" title="Legend & Visual Guide" color={C.purple}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
        {items.map((item, i) => (
          <div key={i} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '12px 10px', background: C.purpleL,
            borderRadius: 10, border: `1px solid ${C.purpleB}`, textAlign: 'center', gap: 6,
          }}>
            <div style={{ height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {item.svg}
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.8rem', color: C.purple }}>{item.label}</div>
            <div style={{ fontSize: '0.72rem', color: '#6d28d9cc', lineHeight: 1.35 }}>{item.desc}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

// ─── Key Takeaway Banner ──────────────────────────────────────────────────────
function KeyTakeawayCard({ takeaway }) {
  if (!takeaway) return null
  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.amberL} 0%, #fffbeb 100%)`,
      border: `2px solid ${C.amberB}`, borderRadius: 12,
      padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start',
      boxShadow: '0 2px 8px rgba(180,83,9,.08)',
    }}>
      <div style={{ fontSize: '1.8rem', flexShrink: 0, marginTop: 2 }}>💡</div>
      <div>
        <div style={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.08em', color: C.amber, marginBottom: 6 }}>
          KEY TAKEAWAY & ENGINEERING INSIGHT
        </div>
        <p style={{ margin: 0, color: '#78350f', fontSize: '0.92rem', lineHeight: 1.7 }}>
          {takeaway}
        </p>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// SPECIALIZED SOLUTION VIEWS ACCORDING TO USER REQUIREMENTS
// ══════════════════════════════════════════════════════════════════════════════

// ─── 1. DFA / NFA / ε-NFA View ────────────────────────────────────────────────
// Visual Hierarchy:
// QUESTION -> TRANSITION DIAGRAM -> EXPLANATION + TRANSITION TABLE -> FORMAL DEFINITION -> ACCEPTED + REJECTED STRINGS -> LEGEND -> KEY TAKEAWAY
function AutomatonSolutionView({ problem, topicMeta }) {
  const sol = problem.solution
  const hasTrap = (sol.trapStates || []).length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* 1. QUESTION */}
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* 2. TRANSITION DIAGRAM (Large & Centered) */}
      <AutomatonDiagramBox automaton={sol} title="Transition Diagram" />

      {/* 3. EXPLANATION + TRANSITION TABLE (Side-by-side on desktop, stacking on mobile) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
        <SectionCard icon="📝" title="Step-by-Step Explanation" color={C.purple}>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sol.explanation?.map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{
                  minWidth: 26, height: 26, borderRadius: '50%', background: C.purpleL, color: C.purple,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.8rem', flexShrink: 0, marginTop: 2,
                }}>
                  {i + 1}
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: 1.65 }}>
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </SectionCard>

        <TransitionTableCard automaton={sol} />
      </div>

      {/* 4. FORMAL DEFINITION */}
      <FormalDefinitionCard formalDef={sol.formalDef} />

      {/* 5. ACCEPTED STRINGS + REJECTED STRINGS */}
      <StringsExamplesCard accepted={sol.acceptedStrings} rejected={sol.rejectedStrings} />

      {/* 6. LEGEND */}
      <LegendSection hasTrap={hasTrap} />

      {/* 7. KEY TAKEAWAY */}
      <KeyTakeawayCard takeaway={sol.keyTakeaway} />
    </div>
  )
}

// ─── 2. Conversion View (DFA→NFA, NFA→DFA, ε-NFA→DFA, ε-NFA→NFA) ─────────────
function ConversionSolutionView({ problem, topicMeta }) {
  const sol = problem.solution

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* 1. QUESTION */}
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* 2. ORIGINAL AUTOMATON DIAGRAM (Full Width) */}
      <AutomatonDiagramBox
        automaton={sol.original}
        title={`Original Source Automaton (${sol.original?.label || 'Source'})`}
        subtitle="Starting automaton before conversion algorithm is applied"
      />

      {/* 3. ORIGINAL TRANSITION TABLE (Full Width) */}
      <TransitionTableCard
        automaton={sol.original}
        title="Original Transition Table"
      />

      {/* 4. STEP-BY-STEP CONVERSION */}
      <SectionCard icon="🔄" title={`Step-by-Step ${sol.conversionName || 'Conversion'}`} color={C.purple}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {sol.steps?.map((st, i) => (
            <div key={i} style={{
              background: C.grayL, borderRadius: 10, padding: '16px 18px',
              border: `1.5px solid ${C.border}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{
                  background: C.royal, color: C.white, borderRadius: '50%',
                  width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.78rem', fontWeight: 800,
                }}>
                  {st.stepNum || i + 1}
                </span>
                <span style={{ fontWeight: 800, color: C.navy, fontSize: '0.94rem' }}>
                  {st.title}
                </span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: '#334155', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {st.description}
              </p>

              {/* Optional step table */}
              {st.content?.type === 'table' && (
                <div style={{ overflowX: 'auto', marginTop: 10 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                    <thead>
                      <tr style={{ background: C.royalL, color: C.royal }}>
                        {st.content.headers.map(h => (
                          <th key={h} style={{ padding: '7px 12px', textAlign: 'left', border: `1px solid ${C.royalB}` }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {st.content.rows.map((row, ri) => (
                        <tr key={ri} style={{ background: ri % 2 === 0 ? '#fff' : '#f8fafc' }}>
                          {row.map((c, ci) => (
                            <td key={ci} style={{
                              padding: '7px 12px', border: `1px solid ${C.border}`,
                              fontFamily: 'JetBrains Mono, monospace',
                            }}>
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {st.content?.type === 'note' && (
                <div style={{
                  background: '#f0f9ff', padding: '10px 14px', borderRadius: 8,
                  border: '1px solid #bae6fd', fontSize: '0.84rem', color: '#0369a1',
                }}>
                  ℹ️ {st.content.text}
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. FINAL AUTOMATON DIAGRAM (Full Width) */}
      <AutomatonDiagramBox
        automaton={sol.result}
        title={`Final Converted Automaton (${sol.result?.label || 'Target'})`}
        subtitle="Resulting equivalent automaton generated after conversion"
      />

      {/* 6. FINAL TRANSITION TABLE (Full Width) */}
      <TransitionTableCard
        automaton={sol.result}
        title="Final Transition Table"
      />

      {/* 7. FINAL FORMAL DEFINITION */}
      <FormalDefinitionCard formalDef={sol.result?.formalDef} />

      {/* 8. ACCEPTED + REJECTED STRINGS (if available) */}
      {(sol.result?.acceptedStrings || sol.result?.rejectedStrings) && (
        <StringsExamplesCard accepted={sol.result.acceptedStrings} rejected={sol.result.rejectedStrings} />
      )}

      {/* 9. LEGEND */}
      <LegendSection hasTrap={(sol.result?.trapStates || []).length > 0} />

      {/* 10. KEY TAKEAWAY */}
      <KeyTakeawayCard takeaway={sol.keyTakeaway} />
    </div>
  )
}

// ─── 3. DFA Minimization View ─────────────────────────────────────────────────
function MinimizationSolutionView({ problem, topicMeta }) {
  const sol = problem.solution

  // Extract equivalent states info from steps if available
  const equivalentStates = sol.steps?.reduce((acc, st) => {
    if (st.content?.classes) {
      return st.content.classes.filter(cls => cls.length > 1)
    }
    return acc
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* 1. QUESTION */}
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* 2. ORIGINAL DFA DIAGRAM (Full Width) */}
      <AutomatonDiagramBox
        automaton={sol.original}
        title="Original Unminimized DFA"
        subtitle="Contains redundant or indistinguishable states"
      />

      {/* 3. ORIGINAL TRANSITION TABLE (Full Width) */}
      <TransitionTableCard
        automaton={sol.original}
        title="Original DFA Transition Table"
      />

      {/* 4. MINIMIZATION STEPS */}
      <SectionCard icon="🔬" title="Minimization & Table-Filling Steps (Myhill–Nerode)" color={C.purple}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sol.steps?.map((st, i) => (
            <div key={i} style={{
              background: C.grayL, borderRadius: 10, padding: '14px 18px',
              border: `1.5px solid ${C.border}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{
                  background: C.purple, color: C.white, borderRadius: '50%',
                  width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 800,
                }}>
                  {st.stepNum || i + 1}
                </span>
                <span style={{ fontWeight: 800, color: C.navy, fontSize: '0.92rem' }}>
                  {st.title}
                </span>
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: '#334155', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {st.description}
              </p>

              {st.content?.partitions && (
                <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                  {st.content.partitions.map((pt, pi) => (
                    <div key={pi} style={{
                      padding: '8px 14px', borderRadius: 8,
                      background: pt.color === 'green' ? C.greenL : C.royalL,
                      border: `1px solid ${pt.color === 'green' ? C.greenB : C.royalB}`,
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: pt.color === 'green' ? C.green : C.royal }}>
                        {pt.label}
                      </div>
                      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                        {`{${pt.states.join(', ')}}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {st.content?.classes && (
                <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                  {st.content.classes.map((cls, ci) => (
                    <div key={ci} style={{
                      padding: '8px 14px', borderRadius: 8, background: C.purpleL,
                      border: `1px solid ${C.purpleB}`,
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: C.purple }}>
                        {st.content.labels?.[ci] || `Class ${ci + 1}`}
                      </div>
                      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                        {`{${cls.join(', ')}}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. EQUIVALENT STATES SUMMARY */}
      {equivalentStates && equivalentStates.length > 0 && (
        <SectionCard icon="🔗" title="Equivalent States (Merged)" color={C.green} bg={C.greenL}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {equivalentStates.map((group, gi) => (
              <div key={gi} style={{
                padding: '10px 16px', borderRadius: 10,
                background: C.white, border: `2px solid ${C.greenB}`,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span style={{ fontSize: '1.1rem' }}>🔗</span>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: C.green, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Merged Group {gi + 1}
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, fontSize: '1rem', color: C.navy }}>
                    {`{${group.join(', ')}}`}
                  </div>
                </div>
              </div>
            ))}
            <div style={{
              padding: '10px 16px', borderRadius: 10,
              background: '#f0fdf4', border: `1px dashed ${C.greenB}`,
              fontSize: '0.84rem', color: '#166534', lineHeight: 1.5,
            }}>
              These states are indistinguishable — they respond identically to all input strings and can be safely combined into single representative states.
            </div>
          </div>
        </SectionCard>
      )}

      {/* 6. MINIMIZED DFA DIAGRAM (Full Width) */}
      <AutomatonDiagramBox
        automaton={sol.minimized}
        title="Minimized DFA (Equivalence Classes Merged)"
        subtitle="Minimal state count for the recognized regular language"
      />

      {/* 7. MINIMIZED TRANSITION TABLE (Full Width) */}
      <TransitionTableCard
        automaton={sol.minimized}
        title="Minimized DFA Transition Table"
      />

      {/* 8. FORMAL DEFINITION */}
      <FormalDefinitionCard formalDef={sol.minimized?.formalDef} />

      {/* 9. LEGEND */}
      <LegendSection hasTrap={(sol.minimized?.trapStates || []).length > 0} />

      {/* 10. KEY TAKEAWAY */}
      <KeyTakeawayCard takeaway={sol.keyTakeaway} />
    </div>
  )
}

// ─── 4. Diagram to Transition Table and Tuple View ────────────────────────────
function DiagramToTableSolutionView({ problem, topicMeta }) {
  const sol = problem.solution
  const auto = sol.automaton
  const quiz = sol.quiz
  const [revealed, setRevealed] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* Challenge Diagram */}
      <AutomatonDiagramBox
        automaton={auto}
        title="Given Automaton Diagram"
        subtitle="Analyze the diagram carefully to extract states, alphabet, transitions, and the 5-tuple."
      />

      {/* Interactive Reveal Control */}
      <div style={{
        background: C.white, border: `2px dashed ${C.royalB}`, borderRadius: 12,
        padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 14,
      }}>
        <div>
          <div style={{ fontWeight: 800, color: C.navy, fontSize: '0.98rem' }}>
            🎯 Self-Assessment Challenge
          </div>
          <div style={{ fontSize: '0.84rem', color: C.gray, marginTop: 2 }}>
            Try writing down Q, Σ, q₀, F and the transition table before viewing the solution.
          </div>
        </div>
        <button
          onClick={() => setRevealed(r => !r)}
          style={{
            background: revealed ? C.grayL : C.royal,
            color: revealed ? C.royal : C.white,
            border: `1.5px solid ${C.royal}`,
            borderRadius: 8, padding: '10px 20px',
            fontSize: '0.86rem', fontWeight: 800, cursor: 'pointer',
          }}
        >
          {revealed ? '🔒 Hide Solution' : '👁️ Reveal Full Tuple & Table'}
        </button>
      </div>

      {revealed && (
        <>
          {/* Extracted 5-Tuple components */}
          <SectionCard icon="🔢" title="1. Extracted 5-Tuple Definition" color={C.amber}>
            <div style={{
              background: '#0f172a', color: '#e2e8f0', borderRadius: 10,
              padding: '16px 20px', fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.9rem', lineHeight: 1.8, marginBottom: 14,
            }}>
              <div style={{ color: '#60a5fa', fontWeight: 800, marginBottom: 6 }}>{quiz.tuple}</div>
              <div><span style={{ color: '#f59e0b', fontWeight: 700 }}>Q (States): </span>{quiz.Q}</div>
              <div><span style={{ color: '#34d399', fontWeight: 700 }}>Σ (Alphabet): </span>{quiz.Sigma}</div>
              <div><span style={{ color: '#f87171', fontWeight: 700 }}>q₀ (Start State): </span>{quiz.q0}</div>
              <div><span style={{ color: '#4ade80', fontWeight: 700 }}>F (Final States): </span>{quiz.F}</div>
            </div>
            {quiz.language && (
              <div style={{
                background: C.amberL, padding: '10px 14px', borderRadius: 8,
                border: `1px solid ${C.amberB}`, fontSize: '0.86rem', color: '#78350f',
              }}>
                <strong>Language Recognized:</strong> {quiz.language}
              </div>
            )}
          </SectionCard>

          {/* Transition Table */}
          <TransitionTableCard automaton={auto} title="2. Extracted Transition Table" />

          {/* Sample Strings */}
          <StringsExamplesCard accepted={quiz.acceptedExamples} rejected={quiz.rejectedExamples} />
        </>
      )}

      <LegendSection hasTrap={(auto.trapStates || []).length > 0} />
    </div>
  )
}

// ─── 5. Regular Expression Solution View ──────────────────────────────────────
function RegexSolutionView({ problem, topicMeta }) {
  const sol = problem.solution

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* Regex Expression Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${C.purpleL} 0%, #fff 100%)`,
        border: `2px solid ${C.purpleB}`, borderRadius: 12, padding: '20px 24px',
      }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', color: C.purple, marginBottom: 6 }}>
          REGULAR EXPRESSION
        </div>
        <div style={{ fontSize: '1.8rem', fontWeight: 900, color: C.navy, fontFamily: 'JetBrains Mono, monospace' }}>
          {sol.expression}
        </div>
        <div style={{ fontSize: '0.94rem', color: '#475569', marginTop: 8, fontWeight: 500 }}>
          <strong>Language:</strong> {sol.language}
        </div>
      </div>

      {/* Operator Breakdown */}
      <SectionCard icon="📝" title="Regular Expression Structural Breakdown" color={C.purple}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sol.breakdown?.map((b, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '10px 14px', background: C.grayL, borderRadius: 8,
              border: `1px solid ${C.border}`,
            }}>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace', fontWeight: 800,
                color: C.purple, minWidth: 90, fontSize: '0.95rem',
              }}>
                {b.part}
              </span>
              <span style={{ fontSize: '0.88rem', color: '#334155' }}>
                {b.meaning}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Accepted & Rejected Strings */}
      <StringsExamplesCard accepted={sol.acceptedStrings} rejected={sol.rejectedStrings} />

      {/* Equivalent DFA Diagram */}
      {sol.equivalentDFA && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
          <AutomatonDiagramBox
            automaton={sol.equivalentDFA}
            title="Equivalent Deterministic Finite Automaton (DFA)"
            subtitle="Minimal DFA constructed for this regular expression"
          />
          <TransitionTableCard
            automaton={sol.equivalentDFA}
            title="DFA Transition Table"
          />
        </div>
      )}

      <KeyTakeawayCard takeaway={sol.keyTakeaway} />
    </div>
  )
}

// ─── 6. Pumping Lemma Solution View ───────────────────────────────────────────
function PumpingLemmaSolutionView({ problem, topicMeta }) {
  const sol = problem.solution

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <QuestionSection problem={problem} topicMeta={topicMeta} />

      {/* Formal Claim Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${C.amberL} 0%, #fff 100%)`,
        border: `2px solid ${C.amberB}`, borderRadius: 12, padding: '22px 26px',
      }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', color: C.amber, marginBottom: 6 }}>
          ⚡ PUMPING LEMMA NON-REGULARITY PROOF
        </div>
        <div style={{ fontSize: '1.35rem', fontWeight: 900, color: C.navy, lineHeight: 1.4 }}>
          {sol.claim}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 14, fontSize: '0.92rem', color: '#334155' }}>
          <div><strong>Language:</strong> <code style={{ color: C.navy, fontWeight: 700, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{sol.language}</code></div>
          <div><strong>Pumping Length:</strong> <code style={{ color: C.amber, fontWeight: 700, background: '#fef3c7', padding: '2px 6px', borderRadius: 4 }}>{sol.pumpingLength}</code></div>
          <div><strong>Test String Chosen:</strong> <code style={{ color: C.royal, fontWeight: 700, background: '#dbeafe', padding: '2px 6px', borderRadius: 4 }}>{sol.chosenString}</code></div>
        </div>
      </div>

      {/* Adversarial Game Breakdown */}
      {sol.adversarialGame && (
        <SectionCard icon="⚔️" title="Game Theoretical Proof Structure (Prover vs. Adversary)" color={C.royal}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sol.adversarialGame.map((g, i) => (
              <div key={i} style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                padding: '12px 16px', background: C.grayL, borderRadius: 8,
                border: `1px solid ${C.border}`,
              }}>
                <span style={{
                  fontWeight: 800, fontSize: '0.86rem', color: C.royal, minWidth: 160,
                }}>
                  {g.actor}:
                </span>
                <span style={{ fontSize: '0.9rem', color: '#1e293b', lineHeight: 1.5 }}>
                  {g.action}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Step-by-Step Formal Mathematical Proof */}
      <SectionCard icon="📜" title="Formal Step-by-Step Mathematical Proof" color={C.navy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sol.proofSteps?.map((s) => (
            <div key={s.stepNum} style={{
              padding: '16px 20px', background: '#ffffff', borderRadius: 10,
              border: `1.5px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{
                  background: C.royal, color: '#fff', fontSize: '0.74rem',
                  fontWeight: 800, padding: '3px 10px', borderRadius: 12,
                }}>
                  Step {s.stepNum}
                </span>
                <strong style={{ color: C.navy, fontSize: '1rem' }}>{s.title}</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.65, whiteSpace: 'pre-line' }}>
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Theoretical Grounding Note */}
      <div style={{
        padding: '16px 20px', background: '#eff6ff', borderRadius: 10,
        border: `1px solid ${C.royalB}`, fontSize: '0.88rem', color: '#1e40af', lineHeight: 1.55,
      }}>
        <strong>📌 Pumping Lemma for Regular Languages Theorem:</strong> If a language <em>L</em> is regular, then there exists a constant <em>p ≥ 1</em> such that any string <em>s ∈ L</em> with <em>|s| ≥ p</em> can be written as <em>s = xyz</em> satisfying: (1) <em>|y| ≥ 1</em>, (2) <em>|xy| ≤ p</em>, and (3) for all integers <em>i ≥ 0</em>, <em>xyⁱz ∈ L</em>. Demonstrating even one pumped value <em>i</em> such that <em>xyⁱz ∉ L</em> mathematically proves that <em>L</em> cannot be regular.
      </div>

      <KeyTakeawayCard takeaway={sol.keyTakeaway} />
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN AUTOMATA SOLVER PAGE
// ══════════════════════════════════════════════════════════════════════════════
export default function AutomataSolver() {
  const [activeTopic, setActiveTopic] = useState('dfa')
  const [problemQuery, setProblemQuery] = useState('')
  const [selectedProblem, setSelectedProblem] = useState(() => SOLVER_PROBLEMS['dfa'][0])
  const [unsupportedInfo, setUnsupportedInfo] = useState(null)
  const [notification, setNotification] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const solutionRef = useRef(null)
  const noticeTimerRef = useRef(null)

  // Current topic problems list
  const currentTopicProblems = SOLVER_PROBLEMS[activeTopic] || []
  const activeTopicMeta = SOLVER_TOPICS.find(t => t.id === activeTopic)

  // Show a temporary alert banner
  const triggerNotice = (msg) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    setNotification(msg)
    noticeTimerRef.current = setTimeout(() => setNotification(null), 4000)
  }

  // 1. Topic change
  const handleTopicChange = (topicId) => {
    setActiveTopic(topicId)
    setUnsupportedInfo(null)
    const topicProbs = SOLVER_PROBLEMS[topicId] || []
    if (topicProbs.length > 0) {
      setSelectedProblem(topicProbs[0])
      setProblemQuery(topicProbs[0].question)
    } else {
      setSelectedProblem(null)
      setProblemQuery('')
    }
  }

  // 2. Select specific problem card
  const handleSelectProblem = (problem) => {
    setUnsupportedInfo(null)
    setSelectedProblem(problem)
    setProblemQuery(problem.question)
    setTimeout(() => {
      solutionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  // 3. Generate Solution Button / Enter Key / Pattern Click
  const solveQueryText = async (rawQuery) => {
    if (isGenerating) return
    const trimmed = (rawQuery || '').trim()
    if (!trimmed) {
      triggerNotice('Please enter a problem description or choose an example.')
      return
    }

    const res = solveCustomOrBankQuestion(trimmed, activeTopic)

    if (res.status === 'bank_match' || res.status === 'synthesized') {
      const candidateProblem = { ...res.problem, question: trimmed }
      const check = validateSolvedProblem(candidateProblem, trimmed)
      if (!check.valid) {
        setSelectedProblem(null)
        setUnsupportedInfo({
          status: 'unsupported',
          isClarificationNeeded: true,
          query: trimmed,
          topicId: activeTopic,
          topicName: activeTopicMeta?.label || activeTopic,
          reason: `Generated solution failed internal consistency validation: ${check.reason}`,
          clarificationPrompt: 'An unverified answer was blocked. Please rephrase or simplify your question.',
          supportedPatterns: res.supportedPatterns || [],
        })
        triggerNotice('Generated solution failed validation and was blocked.')
        return
      }

      setUnsupportedInfo(null)
      setSelectedProblem(candidateProblem)
      triggerNotice(
        res.status === 'synthesized'
          ? 'Generated verified algorithmic solution for your exact question.'
          : `Loaded verified problem: "${res.problem.title}"`
      )
      setTimeout(() => {
        solutionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      return
    }

    if (res.status === 'unsupported') {
      // Try optional Gemini AI backend fallback if configured
      setIsGenerating(true)
      try {
        const aiRes = await solveWithAIAPI(trimmed, activeTopic, activeTopicMeta?.label || activeTopic)
        if (aiRes?.ok && aiRes.problem) {
          const aiProblem = { ...aiRes.problem, question: trimmed }
          const check = validateSolvedProblem(aiProblem, trimmed)
          if (check.valid) {
            setUnsupportedInfo(null)
            setSelectedProblem(aiProblem)
            triggerNotice('Generated and verified AI solution for your exact question.')
            setTimeout(() => {
              solutionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }, 100)
            return
          }
          // AI output failed client-side consistency check
          setSelectedProblem(null)
          setUnsupportedInfo({
            ...res,
            aiError: `AI response failed consistency check: ${check.reason}`,
            aiCode: 'AI_VALIDATION_FAILED',
          })
          triggerNotice('AI response failed verification and was not displayed.')
          return
        }

        // Never substitute an unrelated problem!
        setSelectedProblem(null)
        setUnsupportedInfo({
          ...res,
          aiError: aiRes?.error || null,
          aiCode: aiRes?.code || null,
          isAmbiguous: !!aiRes?.ambiguous,
        })
        triggerNotice(
          aiRes?.ambiguous
            ? 'Clarification needed: your question is ambiguous or missing details.'
            : aiRes?.code === 'AI_NOT_CONFIGURED'
              ? 'This custom question requires the Gemini AI backend (GEMINI_API_KEY not set).'
              : aiRes?.code === 'AI_MODEL_CAPACITY'
                ? 'AI model is temporarily at capacity (HTTP 503). Please try again shortly.'
                : aiRes?.code === 'AI_QUOTA_EXCEEDED'
                  ? 'AI service quota or rate limit reached (HTTP 429). Please wait before retrying.'
                  : (aiRes?.error || 'This custom question is outside the automated solver scope.')
        )
        setTimeout(() => {
          solutionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 100)
      } finally {
        setIsGenerating(false)
      }
    } else {
      triggerNotice('Please enter a problem description or choose an example.')
    }
  }

  const handleGenerateSolution = async () => {
    await solveQueryText(problemQuery)
  }

  // 4. Example Problem Button
  const handleExampleProblem = () => {
    setUnsupportedInfo(null)
    if (currentTopicProblems.length > 0) {
      const p = currentTopicProblems[0]
      setSelectedProblem(p)
      setProblemQuery(p.question)
      triggerNotice(`Loaded example problem: "${p.title}"`)
    }
  }

  // 5. Random Problem Button
  const handleRandomProblem = () => {
    setUnsupportedInfo(null)
    if (currentTopicProblems.length > 0) {
      const randomIdx = Math.floor(Math.random() * currentTopicProblems.length)
      const p = currentTopicProblems[randomIdx]
      setSelectedProblem(p)
      setProblemQuery(p.question)
      triggerNotice(`Selected random problem: "${p.title}"`)
    }
  }

  // 6. Clear Button
  const handleClear = () => {
    setProblemQuery('')
    setSelectedProblem(null)
    setUnsupportedInfo(null)
    triggerNotice('Cleared input and solution view.')
  }

  // Render the appropriate solution view component
  const renderSolutionView = () => {
    if (!selectedProblem) return null
    const type = selectedProblem.solution?.type

    switch (type) {
      case 'conversion':
        return <ConversionSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
      case 'minimization':
        return <MinimizationSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
      case 'diagram2table':
        return <DiagramToTableSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
      case 'regex':
        return <RegexSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
      case 'pumping_lemma':
        return <PumpingLemmaSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
      case 'automaton':
      default:
        return <AutomatonSolutionView problem={selectedProblem} topicMeta={activeTopicMeta} />
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: 1160 }}>

      {/* ── Main Hero Title ── */}
      <div style={{
        background: `linear-gradient(135deg, ${C.navy} 0%, #153268 50%, #1a56db 100%)`,
        borderRadius: 18,
        padding: '36px 40px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
          <div style={{
            background: 'rgba(255,255,255,0.16)', borderRadius: 14,
            padding: '10px 16px', fontSize: '1.8rem',
          }}>
            ⚙️
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
              TOC Automata Solver & Visualizer
            </h1>
            <p style={{ margin: 0, color: '#93c5fd', fontSize: '0.94rem', fontWeight: 500, marginTop: 4 }}>
              Interactive Theory of Computation Learning & Practice Platform
            </p>
          </div>
        </div>
        <p style={{ maxWidth: 660, color: '#cbd5e1', lineHeight: 1.6, margin: '14px 0 0', fontSize: '0.94rem' }}>
          Select any of the 10 core TOC topics, enter your question, and explore fully structured visual study notes
          including SVG diagrams, transition tables, formal 5-tuples, and step-by-step algorithms.
        </p>
      </div>

      {/* ── 1. TOPIC SELECTOR ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.2rem' }}>📚</span>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: C.navy, margin: 0 }}>
              Select Topic
            </h2>
          </div>
          <span style={{ fontSize: '0.8rem', color: C.gray, fontWeight: 600 }}>
            {SOLVER_TOPICS.length} Topics Available
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 10,
        }}>
          {SOLVER_TOPICS.map((t, idx) => {
            const isSelected = activeTopic === t.id
            return (
              <button
                key={t.id}
                onClick={() => handleTopicChange(t.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 14px', borderRadius: 10,
                  background: isSelected ? C.royal : C.white,
                  color: isSelected ? C.white : C.navy,
                  border: `1.5px solid ${isSelected ? C.royal : C.border}`,
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.18s ease',
                  boxShadow: isSelected ? '0 4px 14px rgba(26,86,219,.25)' : '0 1px 3px rgba(0,0,0,.04)',
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{t.icon}</span>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{
                    fontSize: '0.84rem', fontWeight: isSelected ? 800 : 600,
                    whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden',
                  }}>
                    {idx + 1}. {t.label}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── 2. PROBLEM INPUT BOX & CONTROLS ── */}
      <div style={{
        background: C.white, border: `1.5px solid ${C.border}`, borderRadius: 14,
        padding: '22px 24px', marginBottom: 28, boxShadow: '0 2px 12px rgba(13,43,94,.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <label style={{ fontWeight: 800, color: C.navy, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>✏️</span> Problem Input & Description
          </label>
          <span style={{ fontSize: '0.78rem', color: C.royal, fontWeight: 700, background: C.royalL, padding: '3px 10px', borderRadius: 20 }}>
            Active: {activeTopicMeta?.label}
          </span>
        </div>

        {/* Input box */}
        <div style={{ position: 'relative', marginBottom: 14 }}>
          <textarea
            value={problemQuery}
            onChange={e => setProblemQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleGenerateSolution()
              }
            }}
            placeholder={`Enter a ${activeTopicMeta?.label} question (e.g., "${currentTopicProblems[0]?.question || 'Construct a DFA...'}")`}
            rows={2}
            style={{
              width: '100%', padding: '12px 16px',
              borderRadius: 10, border: `1.5px solid ${C.border}`,
              fontSize: '0.94rem', fontFamily: 'Inter, sans-serif',
              outline: 'none', resize: 'vertical', boxSizing: 'border-box',
              lineHeight: 1.5,
            }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={handleGenerateSolution}
            disabled={isGenerating}
            className="btn btn-primary"
            style={{
              padding: '10px 22px',
              fontSize: '0.9rem',
              fontWeight: 800,
              opacity: isGenerating ? 0.75 : 1,
              cursor: isGenerating ? 'wait' : 'pointer',
            }}
          >
            {isGenerating ? '⏳ Generating Solution...' : '⚡ Generate Solution'}
          </button>
          <button
            onClick={handleExampleProblem}
            className="btn btn-secondary"
            style={{ padding: '10px 18px', fontSize: '0.88rem' }}
          >
            💡 Example Problem
          </button>
          <button
            onClick={handleRandomProblem}
            className="btn btn-secondary"
            style={{ padding: '10px 18px', fontSize: '0.88rem' }}
          >
            🎲 Random Problem
          </button>
          <button
            onClick={handleClear}
            style={{
              background: C.grayL, color: C.gray, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: '10px 16px', fontSize: '0.88rem',
              fontWeight: 600, cursor: 'pointer', marginLeft: 'auto',
            }}
          >
            ✕ Clear
          </button>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div style={{
            marginTop: 14, padding: '10px 14px', borderRadius: 8,
            background: C.royalL, color: C.royal, border: `1px solid ${C.royalB}`,
            fontSize: '0.86rem', fontWeight: 600,
          }}>
            ℹ️ {notification}
          </div>
        )}
      </div>

      {/* ── 3. TOPIC QUESTION CARDS ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: C.navy, margin: 0 }}>
            {activeTopicMeta?.icon} {activeTopicMeta?.label} — Available Problem Sets
          </h3>
          <span style={{ fontSize: '0.78rem', color: C.gray }}>
            Click any question to view its solution
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 12,
        }}>
          {currentTopicProblems.map((prob) => {
            const isSelected = selectedProblem?.id === prob.id
            return (
              <div
                key={prob.id}
                onClick={() => handleSelectProblem(prob)}
                style={{
                  background: isSelected ? '#f0f7ff' : C.white,
                  border: `2px solid ${isSelected ? C.royal : C.border}`,
                  borderRadius: 12, padding: '14px 16px',
                  cursor: 'pointer', transition: 'all 0.18s ease',
                  boxShadow: isSelected ? '0 3px 12px rgba(26,86,219,.15)' : '0 1px 3px rgba(0,0,0,.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: 6,
                    background: prob.difficulty === 'Easy' ? C.greenL : C.amberL,
                    color: prob.difficulty === 'Easy' ? C.green : C.amber,
                  }}>
                    {prob.difficulty}
                  </span>
                  {isSelected && (
                    <span style={{ color: C.royal, fontWeight: 800, fontSize: '0.82rem' }}>
                      ✓ Active
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: C.navy, marginBottom: 4 }}>
                  {prob.title}
                </div>
                <div style={{
                  fontSize: '0.8rem', color: C.gray, lineHeight: 1.4,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {prob.question}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 4. STRUCTURED SOLUTION DISPLAY ── */}
      <div ref={solutionRef}>
        {selectedProblem ? (
          <div>
            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 1.5, background: 'linear-gradient(90deg, #1a56db, transparent)' }} />
              <div style={{
                background: C.royal, color: C.white, padding: '6px 22px', borderRadius: 20,
                fontSize: '0.82rem', fontWeight: 800, letterSpacing: '0.08em',
              }}>
                ⚡ STRUCTURED STUDY NOTE & SOLUTION
              </div>
              <div style={{ flex: 1, height: 1.5, background: 'linear-gradient(90deg, transparent, #1a56db)' }} />
            </div>

            {/* Specialized View */}
            {renderSolutionView()}

            {/* Bottom Navigation */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginTop: 32, padding: '16px 20px', background: C.grayL,
              borderRadius: 12, border: `1px solid ${C.border}`, flexWrap: 'wrap', gap: 10,
            }}>
              <div>
                <span style={{ fontWeight: 800, color: C.navy, fontSize: '0.88rem' }}>
                  {selectedProblem.title}
                </span>
                <span style={{ color: C.gray, fontSize: '0.8rem', marginLeft: 8 }}>
                  ({activeTopicMeta?.label})
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {currentTopicProblems.length > 0 && (() => {
                  const idx = currentTopicProblems.findIndex(p => p.id === selectedProblem.id)
                  const safeIdx = idx >= 0 ? idx : 0
                  const prev = currentTopicProblems[(safeIdx - 1 + currentTopicProblems.length) % currentTopicProblems.length]
                  const next = currentTopicProblems[(safeIdx + 1) % currentTopicProblems.length]
                  return (
                    <>
                      <button
                        onClick={() => handleSelectProblem(prev)}
                        style={{
                          background: C.white, border: `1px solid ${C.border}`,
                          borderRadius: 8, padding: '6px 14px', fontSize: '0.82rem',
                          fontWeight: 700, color: C.navy, cursor: 'pointer',
                        }}
                      >
                        ← Prev Problem
                      </button>
                      <button
                        onClick={() => handleSelectProblem(next)}
                        style={{
                          background: C.royal, border: 'none',
                          borderRadius: 8, padding: '6px 14px', fontSize: '0.82rem',
                          fontWeight: 700, color: C.white, cursor: 'pointer',
                        }}
                      >
                        Next Problem →
                      </button>
                    </>
                  )
                })()}
              </div>
            </div>
          </div>
        ) : unsupportedInfo ? (
          /* Explicit unsupported question panel */
          <div style={{
            background: C.white, borderRadius: 16, border: `2px solid ${C.amberB}`,
            padding: '36px 32px', boxShadow: '0 4px 20px rgba(180,83,9,0.08)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                background: C.amberL, color: C.amber, width: 44, height: 44,
                borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem', fontWeight: 800,
              }}>
                {unsupportedInfo.isClarificationNeeded ? '❓' : '⚠️'}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: C.navy }}>
                  {unsupportedInfo.isClarificationNeeded
                    ? `Clarification Requested for ${unsupportedInfo.topicName || activeTopicMeta?.label}`
                    : 'Custom Question Outside Automated Solver Scope'}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: C.amber, fontWeight: 700 }}>
                  No unrelated pre-stored answer was substituted.
                </p>
              </div>
            </div>

            <div style={{
              background: '#f8fafc', borderRadius: 10, padding: '16px 20px',
              border: `1px solid ${C.border}`, marginBottom: 20,
            }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                ENTERED QUESTION:
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 600, color: '#1e293b', fontStyle: 'italic' }}>
                "{unsupportedInfo.query}"
              </div>
            </div>

            <p style={{ color: '#334155', fontSize: '0.94rem', lineHeight: 1.6, marginBottom: 16 }}>
              <strong>Notice:</strong> {unsupportedInfo.reason} {unsupportedInfo.clarificationPrompt || 'To maintain 100% mathematical accuracy, the system only generates solutions for verified question classes and does not fabricate hypothetical answers.'}
            </p>

            {unsupportedInfo.aiError && (
              <div style={{
                background: unsupportedInfo.isAmbiguous ? C.amberL : C.redL,
                border: `1px solid ${unsupportedInfo.isAmbiguous ? C.amberB : C.redB}`,
                color: unsupportedInfo.isAmbiguous ? '#78350f' : C.red,
                borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: '0.88rem', lineHeight: 1.5,
              }}>
                <strong>{unsupportedInfo.isAmbiguous ? 'Clarification Needed:' : 'AI Solver Status:'}</strong> {unsupportedInfo.aiError}
              </div>
            )}

            <div style={{
              background: '#eff6ff', borderRadius: 10, padding: '18px 22px',
              border: `1px solid ${C.royalB}`, marginBottom: 24,
            }}>
              <div style={{ fontWeight: 800, color: C.navy, fontSize: '0.92rem', marginBottom: 10 }}>
                💡 Click Any Verified Question Pattern for {unsupportedInfo.topicName || activeTopicMeta?.label} to Solve:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unsupportedInfo.supportedPatterns?.map((pat, idx) => {
                  const cleanedText = pat.includes(':') ? pat.slice(pat.indexOf(':') + 1).replace(/^[\s"']+|[\s"']+$/g, '').trim() : pat
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setProblemQuery(cleanedText)
                        solveQueryText(cleanedText)
                      }}
                      style={{
                        padding: '8px 12px', background: '#ffffff', borderRadius: 8,
                        border: '1px solid #bfdbfe', fontSize: '0.88rem', color: '#1e40af',
                        cursor: 'pointer', transition: 'all 0.15s ease', display: 'flex', alignItems: 'center', gap: 8,
                      }}
                      title="Click to load and solve this pattern"
                    >
                      <span style={{ fontSize: '0.85rem' }}>👉</span>
                      <span style={{ fontWeight: 600 }}>{pat}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={handleExampleProblem}
                className="btn btn-primary"
                style={{ padding: '10px 20px', fontWeight: 700 }}
              >
                💡 Load Predefined {activeTopicMeta?.label} Example
              </button>
              <button
                onClick={handleClear}
                style={{
                  background: 'transparent', border: `1px solid ${C.border}`,
                  borderRadius: 8, padding: '10px 18px', color: C.gray,
                  fontWeight: 600, cursor: 'pointer',
                }}
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          /* Empty placeholder */
          <div style={{
            textAlign: 'center', padding: '56px 24px', background: C.white,
            borderRadius: 14, border: `2px dashed ${C.border}`,
          }}>
            <div style={{ fontSize: '3.2rem', marginBottom: 12 }}>⚙️</div>
            <h3 style={{ fontWeight: 800, color: C.navy, marginBottom: 8, fontSize: '1.2rem' }}>
              Select a Topic or Generate a Solution
            </h3>
            <p style={{ color: C.gray, fontSize: '0.92rem', maxWidth: 460, margin: '0 auto 20px' }}>
              Choose one of the {SOLVER_TOPICS.length} topics above, pick an example problem, or enter custom search terms to generate a complete visual study note.
            </p>
            <button
              onClick={handleExampleProblem}
              className="btn btn-primary"
              style={{ padding: '10px 22px' }}
            >
              💡 Load {activeTopicMeta?.label} Example
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
