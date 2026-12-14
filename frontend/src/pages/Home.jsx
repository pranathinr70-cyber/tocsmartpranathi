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
  const { stats, progress } = useProgress()

  const recentActivity = progress.solverHistory.slice(0, 3)
  const recentQuizzes  = progress.quizScores.slice(-3).reverse()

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

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 36 }}>
        {[
          { label: 'Quizzes Taken',    value: stats.totalQuizzes,    icon: '🎯', color: 'blue' },
          { label: 'Avg Quiz Score',   value: `${stats.avgQuizScore}%`, icon: '📈', color: 'green' },
          { label: 'Problems Solved',  value: stats.totalSolves,     icon: '⚙️', color: 'purple' },
          { label: 'Topics Explored',  value: `${stats.topicsCount}/${TOPICS.length}`, icon: '📚', color: 'red' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign:'center', padding:'20px 16px' }}>
            <div style={{ fontSize:'1.8rem', marginBottom:6 }}>{s.icon}</div>
            <div style={{
              fontSize:'1.75rem', fontWeight:800, color: COLOR_MAP[s.color].accent,
            }}>{s.value}</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', fontWeight:500 }}>{s.label}</div>
          </div>
        ))}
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
      <div className="grid-4" style={{ marginBottom: 36 }}>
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

      {/* Recent Activity + Quick Links */}
      <div className="grid-2">
        {/* Recent Activity */}
        <div className="card">
          <h3 style={{ fontWeight:700, color:'var(--navy)', marginBottom:16 }}>🕐 Recent Activity</h3>
          {recentActivity.length === 0 && recentQuizzes.length === 0 ? (
            <div style={{ color:'var(--text-muted)', fontSize:'0.9rem', textAlign:'center', padding:'20px 0' }}>
              No activity yet — start solving or take a quiz!
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {recentQuizzes.map((q, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px',
                  background:'var(--off-white)', borderRadius:'var(--radius-sm)' }}>
                  <span style={{ fontSize:'1.1rem' }}>🎯</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:'0.88rem', fontWeight:600 }}>Quiz: {q.topic}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>
                      Score: {q.score}/{q.total} · {new Date(q.date).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge ${q.score / q.total >= 0.7 ? 'badge-green' : 'badge-red'}`}>
                    {Math.round((q.score / q.total) * 100)}%
                  </span>
                </div>
              ))}
              {recentActivity.map((a, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px',
                  background:'var(--off-white)', borderRadius:'var(--radius-sm)' }}>
                  <span style={{ fontSize:'1.1rem' }}>⚙️</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:'0.88rem', fontWeight:600 }}>Solver: {a.type}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
                      Input: "{a.input}" · {new Date(a.date).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge ${a.result === 'Accepted' ? 'badge-green' : 'badge-red'}`}>
                    {a.result}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Summary */}
        <div className="card">
          <h3 style={{ fontWeight:700, color:'var(--navy)', marginBottom:16 }}>📊 Progress Summary</h3>
          {[
            { label: 'Quiz Performance',    value: stats.avgQuizScore,      color: 'var(--royal)' },
            { label: 'Diagram Accuracy',    value: stats.diagramAccuracy,   color: 'var(--accent-green)' },
            { label: 'Topics Explored',     value: Math.round((stats.topicsCount / TOPICS.length) * 100), color: 'var(--accent-purple)' },
          ].map(p => (
            <div key={p.label} style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:'0.88rem', fontWeight:600, color:'var(--text-secondary)' }}>{p.label}</span>
                <span style={{ fontSize:'0.88rem', fontWeight:700, color: p.color }}>{p.value}%</span>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width:`${p.value}%`, background: p.color }} />
              </div>
            </div>
          ))}
          <button
            className="btn btn-primary w-full"
            style={{ marginTop:8 }}
            onClick={() => navigate('progress')}
          >
            View Full Dashboard →
          </button>
        </div>
      </div>
    </div>
  )
}
