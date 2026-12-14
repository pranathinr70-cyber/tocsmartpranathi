import { useState } from 'react'
import { ROUTES as NAV_ITEMS } from '../routes'

export default function Navbar({ currentPage, navigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleNav = (id) => {
    navigate(id)
    setMenuOpen(false)
  }

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand" onClick={() => handleNav('home')}>
          <div className="navbar-logo">TOC</div>
          <div className="navbar-title-wrap">
            <span className="navbar-title">TOC Smart <span>Lab</span></span>
            <span className="navbar-badge">v2.0</span>
          </div>
        </div>

        {/* Desktop Top Navigation: Home | Solver | Challenge | Quiz | Reverse Lab | Progress */}
        <div className="navbar-nav">
          {NAV_ITEMS.map((item, idx) => (
            <div key={item.id} className="nav-item-wrap">
              <button
                className={`nav-link${currentPage === item.id ? ' active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                {item.label}
              </button>
              {idx < NAV_ITEMS.length - 1 && <span className="nav-divider">|</span>}
            </div>
          ))}
        </div>

        <button
          className="navbar-hamburger"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle navigation menu"
        >
          <span style={menuOpen ? { transform: 'rotate(45deg) translate(5px,5px)' } : {}} />
          <span style={menuOpen ? { opacity: 0 } : {}} />
          <span style={menuOpen ? { transform: 'rotate(-45deg) translate(5px,-5px)' } : {}} />
        </button>
      </nav>

      {/* Mobile Drawer */}
      <div className={`mobile-nav${menuOpen ? ' open' : ''}`}>
        <div className="mobile-nav-header">
          <span>Navigation Menu</span>
          <button className="mobile-nav-close" onClick={() => setMenuOpen(false)}>✕</button>
        </div>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`mobile-nav-link${currentPage === item.id ? ' active' : ''}`}
            onClick={() => handleNav(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  )
}
