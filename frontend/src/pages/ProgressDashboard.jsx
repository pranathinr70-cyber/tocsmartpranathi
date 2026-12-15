import { useProgress } from '../hooks/useProgress'
import { QUIZ_TOPICS } from '../data/quizBank'
import { TOPICS } from '../data/tocData'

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
  purple:    '#6d28d9',
  purpleL:   '#ede9fe',
  purpleB:   '#c4b5fd',
  gray:      '#475569',
  grayL:     '#f8fafc',
  border:    '#e2e8f0',
  white:     '#ffffff',
}

function StatCard({ label, value, icon, color = C.royal, sub }) {
  return (
    <div style={{
      background: C.white, borderRadius: 14, border: `1.5px solid ${C.border}`,
      padding: '22px 20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,.04)',
    }}>
      <div style={{ fontSize: '1.9rem', marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: '1.9rem', fontWeight: 900, color, marginBottom: 4 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: C.navy }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: '0.74rem', color: C.gray, marginTop: 4 }}>
          {sub}
        </div>
      )}
    </div>
  )
}

export default function ProgressDashboard({ navigate }) {
  const { progress, stats, clearProgress } = useProgress()

  const {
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
  } = stats

  const recentActivity = (progress.solverHistory || []).slice(0, 4)
  const recentQuizzes = [...progress.quizScores].reverse().slice(0, 8)
  const recentQuizCards = [...progress.quizScores].reverse().slice(0, 3)

  const handleClear = () => {
    if (window.confirm('Clear all your stored learning progress? This cannot be undone.')) {
      clearProgress()
    }
  }

  // Helper to format topic label
  const getTopicLabel = (topicId) => {
    const found = QUIZ_TOPICS.find(t => t.id === topicId)
    return found ? `${found.icon} ${found.label}` : topicId.toUpperCase()
  }

  return (
    <div className="page-container" style={{ maxWidth: 1100 }}>
      {/* ── Top Header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 24, flexWrap: 'wrap', gap: 14,
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: C.navy }}>
            📊 Progress & Performance Dashboard
          </h1>
          <p style={{ margin: '4px 0 0', color: C.gray, fontSize: '0.92rem' }}>
            Comprehensive analytics of your quizzes, accuracy, and topic-wise mastery
          </p>
        </div>

        <button
          onClick={handleClear}
          className="btn btn-danger btn-sm"
          style={{ fontWeight: 700 }}
        >
          🗑️ Clear Progress Data
        </button>
      </div>

      {/* ── AIML SMART RECOMMENDATION CARD ── */}
      {smartRecommendation && (
        <div style={{
          background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
          border: '2px solid #93c5fd',
          borderRadius: 16,
          padding: '22px 26px',
          marginBottom: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: '0 4px 14px rgba(26,86,219,.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, maxWidth: 720 }}>
            <span style={{ fontSize: '2.4rem', marginTop: 2 }}>🤖</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{
                  fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase',
                  letterSpacing: '0.08em', color: C.royal, background: C.royalL,
                  padding: '3px 8px', borderRadius: 6,
                }}>
                  Smart Practice Recommendation
                </span>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 700, color: C.green,
                  background: C.greenL, padding: '2px 8px', borderRadius: 6,
                }}>
                  {smartRecommendation.confidence}
                </span>
              </div>
              <div style={{ fontWeight: 900, color: C.navy, fontSize: '1.1rem', marginBottom: 4 }}>
                {smartRecommendation.title}
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.5 }}>
                {smartRecommendation.message}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('quiz')}
            className="btn btn-primary"
            style={{ fontWeight: 800, padding: '12px 24px', whiteSpace: 'nowrap' }}
          >
            🎯 Practice Now in Arena
          </button>
        </div>
      )}

      {/* ── Overview Stat Cards (Moved from Home) ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: 16, marginBottom: 20,
      }}>
        <StatCard
          label="Quizzes Taken"
          value={totalQuizzes}
          icon="🎯"
          color={C.royal}
          sub="total quiz sessions"
        />
        <StatCard
          label="Avg Quiz Score"
          value={`${avgQuizScore}%`}
          icon="📈"
          color={C.green}
          sub="average marks across attempts"
        />
        <StatCard
          label="Problems Solved"
          value={totalSolves}
          icon="⚙️"
          color={C.purple}
          sub="solver runs completed"
        />
        <StatCard
          label="Topics Covered"
          value={`${topicsCount}/${TOPICS.length}`}
          icon="📚"
          color={C.red}
          sub="TOC modules explored"
        />
      </div>

      {/* ── Key Statistics Row (4 Stat Cards) ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16, marginBottom: 28,
      }}>
        <StatCard
          label="Total Questions Attempted"
          value={totalQuestionsAttempted}
          icon="📝"
          color={C.royal}
          sub={`${totalQuizzes} quizzes completed`}
        />
        <StatCard
          label="Correct Answers"
          value={totalCorrectAnswers}
          icon="✅"
          color={C.green}
          sub={`${totalQuestionsAttempted - totalCorrectAnswers} mistakes recorded`}
        />
        <StatCard
          label="Overall Accuracy"
          value={`${overallAccuracy}%`}
          icon="🎯"
          color={overallAccuracy >= 75 ? C.green : C.amber}
          sub="cumulative success rate"
        />
        <StatCard
          label="Average Quiz Score"
          value={`${avgQuizScore}%`}
          icon="📈"
          color={avgQuizScore >= 70 ? C.green : C.royal}
          sub="average marks across attempts"
        />
      </div>

      {/* ── Strongest & Weakest Topic Cards ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: 16, marginBottom: 28,
      }}>
        {/* Strongest */}
        <div style={{
          background: C.white, borderRadius: 14, border: `1.5px solid ${C.greenB}`,
          padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,.03)',
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, background: C.greenL,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', flexShrink: 0,
          }}>
            🌟
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: C.green, letterSpacing: '0.06em' }}>
              STRONGEST TOPIC
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: C.navy, marginTop: 2 }}>
              {strongestTopic ? getTopicLabel(strongestTopic.topicId) : 'No data yet'}
            </div>
            <div style={{ fontSize: '0.8rem', color: C.gray, marginTop: 2 }}>
              {strongestTopic ? `${strongestTopic.avgScore}% avg score · ${strongestTopic.accuracy}% accuracy` : 'Complete quizzes to establish baseline'}
            </div>
          </div>
        </div>

        {/* Needs Practice */}
        <div style={{
          background: C.white, borderRadius: 14, border: `1.5px solid ${C.amberB}`,
          padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,.03)',
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, background: C.amberL,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', flexShrink: 0,
          }}>
            ⚠️
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: C.amber, letterSpacing: '0.06em' }}>
              TOPIC NEEDING PRACTICE
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: C.navy, marginTop: 2 }}>
              {weakestTopic ? getTopicLabel(weakestTopic.topicId) : 'None identified'}
            </div>
            <div style={{ fontSize: '0.8rem', color: C.gray, marginTop: 2 }}>
              {weakestTopic ? `${weakestTopic.avgScore}% avg score · recommended for reinforcement` : 'Great job! Maintain consistent practice'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Activity & Progress Summary (Moved from Home) ── */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        {/* Recent Activity */}
        <div style={{
          background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
          padding: '24px 26px', boxShadow: '0 2px 10px rgba(0,0,0,.04)',
        }}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 800, color: C.navy }}>
            🕐 Recent Activity
          </h2>
          {recentActivity.length === 0 && recentQuizCards.length === 0 ? (
            <div style={{ color: C.gray, fontSize: '0.9rem', textAlign: 'center', padding: '24px 0' }}>
              No activity yet — start solving or take a quiz!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentQuizCards.map((q, i) => (
                <div key={`q-${i}`} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                  background: C.grayL, borderRadius: 10, border: `1px solid ${C.border}`,
                }}>
                  <span style={{ fontSize: '1.1rem' }}>🎯</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: C.navy }}>Quiz: {getTopicLabel(q.topic)}</div>
                    <div style={{ fontSize: '0.78rem', color: C.gray }}>
                      Score: {q.score}/{q.total} · {new Date(q.date).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge ${q.score / q.total >= 0.7 ? 'badge-green' : 'badge-red'}`}>
                    {Math.round((q.score / q.total) * 100)}%
                  </span>
                </div>
              ))}
              {recentActivity.map((a, i) => (
                <div key={`s-${i}`} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                  background: C.grayL, borderRadius: 10, border: `1px solid ${C.border}`,
                }}>
                  <span style={{ fontSize: '1.1rem' }}>⚙️</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: C.navy }}>Solver: {a.type}</div>
                    <div style={{ fontSize: '0.78rem', color: C.gray, fontFamily: 'var(--font-mono)' }}>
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
        <div style={{
          background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
          padding: '24px 26px', boxShadow: '0 2px 10px rgba(0,0,0,.04)',
        }}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 800, color: C.navy }}>
            📊 Progress Summary
          </h2>
          {[
            { label: 'Quiz Performance', value: avgQuizScore, color: C.royal },
            { label: 'Diagram Accuracy', value: diagramAccuracy, color: C.green },
            { label: 'Topics Explored', value: Math.round((topicsCount / TOPICS.length) * 100), color: C.purple },
          ].map(p => (
            <div key={p.label} style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: C.navy }}>{p.label}</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: p.color }}>{p.value}%</span>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${p.value}%`, background: p.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Topic-wise Performance Table & Mastery Bars ── */}
      <div style={{
        background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
        padding: '24px 28px', marginBottom: 28, boxShadow: '0 2px 10px rgba(0,0,0,.04)',
      }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 800, color: C.navy }}>
          📈 Topic-Wise Performance & Mastery
        </h2>

        {topicPerformance.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: C.gray }}>
            No topic performance data recorded yet. Take your first quiz in the Arena to populate mastery metrics!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {topicPerformance.map(tp => (
              <div key={tp.topicId} style={{
                padding: '12px 16px', background: C.grayL, borderRadius: 10,
                border: `1px solid ${C.border}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.92rem', color: C.navy }}>
                    {getTopicLabel(tp.topicId)}
                  </span>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: C.gray }}>
                      {tp.attempts} quiz{tp.attempts > 1 ? 'zes' : ''} ({tp.correctQuestions}/{tp.totalQuestions} correct)
                    </span>
                    <span style={{
                      fontWeight: 800, fontSize: '0.88rem',
                      color: tp.avgScore >= 70 ? C.green : C.amber,
                    }}>
                      {tp.avgScore}% avg
                    </span>
                  </div>
                </div>

                {/* Accuracy progress bar */}
                <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    width: `${tp.avgScore}%`, height: '100%',
                    background: tp.avgScore >= 75 ? C.green : tp.avgScore >= 50 ? C.royal : C.amber,
                    borderRadius: 4, transition: 'width 0.4s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Recent Quiz History ── */}
      <div style={{
        background: C.white, borderRadius: 16, border: `1.5px solid ${C.border}`,
        padding: '24px 28px', boxShadow: '0 2px 10px rgba(0,0,0,.04)',
      }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 800, color: C.navy }}>
          🕒 Recent Quiz History
        </h2>

        {recentQuizzes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: C.gray }}>
            No recent quizzes found. Start a quiz to track your history.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: C.royalL, color: C.royal }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left', border: `1px solid ${C.royalB}` }}>Topic</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', border: `1px solid ${C.royalB}` }}>Score</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', border: `1px solid ${C.royalB}` }}>Accuracy</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', border: `1px solid ${C.royalB}` }}>Mode</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', border: `1px solid ${C.royalB}` }}>Time Taken</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right', border: `1px solid ${C.royalB}` }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentQuizzes.map((qz, idx) => {
                  const acc = qz.total > 0 ? Math.round((qz.score / qz.total) * 100) : 0
                  return (
                    <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f8fafc' }}>
                      <td style={{ padding: '10px 14px', border: `1px solid ${C.border}`, fontWeight: 700, color: C.navy }}>
                        {getTopicLabel(qz.topic)}
                      </td>
                      <td style={{ padding: '10px 14px', border: `1px solid ${C.border}`, textAlign: 'center', fontWeight: 800, color: C.royal }}>
                        {qz.score} / {qz.total}
                      </td>
                      <td style={{
                        padding: '10px 14px', border: `1px solid ${C.border}`, textAlign: 'center',
                        fontWeight: 800, color: acc >= 70 ? C.green : C.amber,
                      }}>
                        {acc}%
                      </td>
                      <td style={{ padding: '10px 14px', border: `1px solid ${C.border}`, textAlign: 'center' }}>
                        <span style={{
                          fontSize: '0.74rem', fontWeight: 800, padding: '2px 8px', borderRadius: 6,
                          background: qz.mode === 'exam' ? '#eff6ff' : C.greenL,
                          color: qz.mode === 'exam' ? C.royal : C.green,
                        }}>
                          {qz.mode === 'exam' ? '⏱️ Exam' : '📖 Practice'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', border: `1px solid ${C.border}`, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>
                        {qz.timeTaken ? `${qz.timeTaken}s` : '—'}
                      </td>
                      <td style={{ padding: '10px 14px', border: `1px solid ${C.border}`, textAlign: 'right', color: C.gray, fontSize: '0.8rem' }}>
                        {new Date(qz.date).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
