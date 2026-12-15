import { useProgress } from '../hooks/useProgress'
import { TOPICS } from '../data/tocData'

const MODULE_CARDS = [
  {
    id: 'automata',
    title: 'TOC Automata Solver & Visualizer',
    icon: '⚙️',
    desc: 'Interactive solver with SVG diagrams, transition tables, 5-tuples, step-by-step algorithms, conversions & minimization.',
    color: 'blue',
    tags: ['DFA', 'NFA', 'ε-NFA', 'Minimization', 'Conversions'],
  },
  {
    id: 'diagram',
    title: 'Automata Diagram Challenge',
    icon: '📐',
    desc: 'Construct the automaton yourself in an interactive SVG editor. Automated grading out of 10 with exact mistake feedback.',
    color: 'purple',
    tags: ['Interactive SVG', 'Construct Automaton', 'Automated Grading'],
  },
  {
    id: 'quiz',
    title: 'Quiz Arena',
    icon: '🎯',
    desc: 'Topic-wise MCQ quizzes covering all major TOC concepts. Track your score.',
    color: 'green',
    tags: ['MCQ', 'Timed', 'All Topics'],
  },
  {
    id: 'reverse',
    title: 'Reverse Automata Lab',
    icon: '🔬',
    desc: 'Given a language description, pick the correct automaton from multiple options.',
    color: 'red',
    tags: ['Language → Automaton', 'Analysis'],
  },
  {
    id: 'progress',
    title: 'Progress Dashboard',
    icon: '📊',
    desc: 'View your quiz scores, solved problems, and topic mastery over time.',
    color: 'purple',
    tags: ['Analytics', 'History', 'Stats'],
  },
]

const COLOR_MAP = {
  blue:   { bg: 'var(--light-blue)',   accent: 'var(--royal)',          border: '#93c5fd' },
  purple: { bg: 'var(--light-purple)', accent: 'var(--accent-purple)',  border: '#c4b5fd' },
  green:  { bg: 'var(--light-green)',  accent: 'var(--accent-green)',   border: '#86efac' },
  red:    { bg: 'var(--light-red)',    accent: 'var(--accent-red)',     border: '#fca5a5' },
}

export default function Home({ navigate }) {
  const { progress } = useProgress()

  return (
    <div className="page-container">
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--navy) 0%, #1a3a8a 60%, #1a56db 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '48px 40px',
        color: 'var(--white)',
        marginBottom: 36,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
        <div style={{ position:'absolute', bottom:-60, right:80, width:150, height:150, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />

        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
          <div style={{ background:'rgba(255,255,255,0.15)', borderRadius:14, padding:'10px 16px', fontSize:'1.5rem' }}>⚙️</div>
          <div>
            <h1 style={{ fontSize:'2rem', fontWeight:800, margin:0, letterSpacing:'-0.02em' }}>
              TOC Smart Lab
            </h1>
            <p style={{ margin:0, color:'#93c5fd', fontSize:'1rem', fontWeight:500 }}>
              Theory of Computation · Interactive Learning Platform
            </p>
          </div>
        </div>
        <p style={{ maxWidth:560, color:'#cbd5e1', lineHeight:1.7, marginBottom:24 }}>
          Master DFA, NFA, ε-NFA, DFA Minimization, Conversions, Regular Expressions and more —
          through interactive simulators, visual diagrams, challenges and quizzes.
        </p>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('automata')}>
            🚀 Start Solving
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('quiz')}
            style={{ background:'rgba(255,255,255,0.12)', color:'var(--white)' }}>
            🎯 Take a Quiz
          </button>
        </div>
      </div>

      {/* Module Cards */}
      <h2 className="section-heading">📦 Modules</h2>
      <p className="section-subheading">Choose a module to start learning and practising</p>
      <div className="grid-3" style={{ marginBottom: 36 }}>
        {MODULE_CARDS.map(m => {
          const c = COLOR_MAP[m.color]
          return (
            <div
              key={m.id}
              className="card clickable"
              onClick={() => navigate(m.id)}
              style={{
                borderLeft: `4px solid ${c.border}`,
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize:'1.8rem', marginBottom:10 }}>{m.icon}</div>
              <h3 style={{ fontWeight:700, color:'var(--navy)', marginBottom:8 }}>{m.title}</h3>
              <p style={{ fontSize:'0.88rem', color:'var(--text-secondary)', lineHeight:1.6, marginBottom:12 }}>
                {m.desc}
              </p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                {m.tags.map(t => (
                  <span key={t} className="tag" style={{ background: c.bg, color: c.accent }}>{t}</span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Topic Cards */}
      <h2 className="section-heading">📚 Topics Covered</h2>
      <p className="section-subheading">All Theory of Computation topics in one place</p>
      <div className="grid-4">
        {TOPICS.map(t => {
          const visited = progress.topicsVisited.includes(t.id)
          const c = COLOR_MAP[t.color] || COLOR_MAP.blue
          return (
            <div key={t.id} className="card" style={{
              padding:'16px 18px',
              borderTop: `3px solid ${c.border}`,
              opacity: visited ? 1 : 0.85,
            }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:'1.3rem' }}>{t.icon}</span>
                {visited && <span className="badge badge-green">✓ Visited</span>}
              </div>
              <div style={{ fontWeight:700, fontSize:'0.92rem', color:'var(--navy)', marginBottom:4 }}>{t.label}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{t.description}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
