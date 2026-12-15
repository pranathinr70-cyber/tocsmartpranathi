import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import AutomataSolver from './pages/AutomataSolver'
import DiagramChallenge from './pages/DiagramChallenge'
import QuizArena from './pages/QuizArena'
import ReverseAutomataLab from './pages/ReverseAutomataLab'
import ProgressDashboard from './pages/ProgressDashboard'
import { ROUTES, getRoutePath, getPageIdFromPath } from './routes'

export default function App() {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const currentPage = getPageIdFromPath(location.pathname)

  const navigate = (page) => {
    routerNavigate(getRoutePath(page))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app-root">
      <Navbar currentPage={currentPage} navigate={navigate} />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home navigate={navigate} />} />
          <Route path="/solver" element={<AutomataSolver navigate={navigate} />} />
          <Route path="/challenge" element={<DiagramChallenge navigate={navigate} />} />
          <Route path="/quiz" element={<QuizArena navigate={navigate} />} />
          <Route path="/reverse-lab" element={<ReverseAutomataLab navigate={navigate} />} />
          <Route path="/progress" element={<ProgressDashboard navigate={navigate} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Consistent Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">TOC</span>
            <div className="footer-brand-text">
              <span className="footer-title">TOC Smart Lab</span>
              <p className="footer-subtitle">Interactive Theory of Computation Learning Platform</p>
            </div>
          </div>

          <div className="footer-nav">
            {ROUTES.map((item, idx) => (
              <span key={item.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}>
                <button onClick={() => navigate(item.id)} className="footer-link">
                  {item.label}
                </button>
                {idx < ROUTES.length - 1 && <span className="footer-sep">|</span>}
              </span>
            ))}
          </div>

          <div className="footer-copy">
            Designed for Computer Science & Engineering Students · Interactive SVG & Pure Web Standards
          </div>
        </div>
      </footer>
    </div>
  )
}
