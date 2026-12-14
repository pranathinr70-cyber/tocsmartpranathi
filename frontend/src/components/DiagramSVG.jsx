// DiagramSVG.jsx – Professional SVG automata diagram renderer
// Supports: custom positions, self-loops (4 directions), bidirectional curved arrows,
// trap/dead state styling (dashed border), double-circle final states, and crisp mathematical subscripts

const R = 32          // state radius (larger for readability)
const R_IN = 25       // inner circle radius for final states
const f = n => Number(n).toFixed(2)  // format number

// Helper to render proper mathematical state notation q₀, q₁, q₂
function formatMathSubscript(name) {
  if (!name) return ''
  const subMap = { '0':'₀', '1':'₁', '2':'₂', '3':'₃', '4':'₄', '5':'₅', '6':'₆', '7':'₇', '8':'₈', '9':'₉', 'd':'d' }
  return name.replace(/^q(\d+)$/, (_, digits) => 'q' + digits.split('').map(d => subMap[d] || d).join(''))
}

// ─── Arrow math helpers ──────────────────────────────────────────────────────

function norm(dx, dy) {
  const d = Math.sqrt(dx * dx + dy * dy) || 1
  return { nx: dx / d, ny: dy / d, d }
}

/** Straight arrow path and label position between two state centers */
function straightArrow(fx, fy, tx, ty) {
  const { nx, ny } = norm(tx - fx, ty - fy)
  const sx = fx + nx * R,       sy = fy + ny * R
  const ex = tx - nx * (R + 4), ey = ty - ny * (R + 4)
  // Label: midpoint, offset perpendicular
  const mx = (sx + ex) / 2, my = (sy + ey) / 2
  const lx = mx + ny * 20
  const ly = my - nx * 20
  return { path: `M ${f(sx)} ${f(sy)} L ${f(ex)} ${f(ey)}`, lx, ly }
}

/** Curved (quadratic bezier) arrow — used for bidirectional pairs. */
function curvedArrow(fx, fy, tx, ty, curvature) {
  const dx = tx - fx, dy = ty - fy
  const { nx, ny } = norm(dx, dy)
  const px = -ny, py = nx
  const mx = (fx + tx) / 2, my = (fy + ty) / 2
  const cpx = mx + px * curvature, cpy = my + py * curvature

  const { nx: snx, ny: sny } = norm(cpx - fx, cpy - fy)
  const sx = fx + snx * R, sy = fy + sny * R

  const { nx: enx, ny: eny } = norm(tx - cpx, ty - cpy)
  const ex = tx - enx * (R + 4), ey = ty - eny * (R + 4)

  const bx = 0.25 * sx + 0.5 * cpx + 0.25 * ex
  const by = 0.25 * sy + 0.5 * cpy + 0.25 * ey
  const lx = bx + px * 20
  const ly = by + py * 20

  return { path: `M ${f(sx)} ${f(sy)} Q ${f(cpx)} ${f(cpy)} ${f(ex)} ${f(ey)}`, lx, ly }
}

/** Self-loop cubic bezier path for a given direction */
function selfLoop(cx, cy, dir = 'top') {
  cx = +cx; cy = +cy
  switch (dir) {
    case 'top': {
      const sx = cx - R * 0.5,  sy = cy - R * 0.87
      const ex = cx + R * 0.5,  ey = cy - R * 0.87
      const c1x = cx - R * 2.0, c1y = cy - R * 2.8
      const c2x = cx + R * 2.0, c2y = cy - R * 2.8
      return {
        path: `M ${f(sx)} ${f(sy)} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
        lx: cx, ly: cy - R * 3.4,
      }
    }
    case 'bottom': {
      const sx = cx + R * 0.5,  sy = cy + R * 0.87
      const ex = cx - R * 0.5,  ey = cy + R * 0.87
      const c1x = cx + R * 2.0, c1y = cy + R * 2.8
      const c2x = cx - R * 2.0, c2y = cy + R * 2.8
      return {
        path: `M ${f(sx)} ${f(sy)} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
        lx: cx, ly: cy + R * 3.6,
      }
    }
    case 'left': {
      const sx = cx - R * 0.87, sy = cy - R * 0.5
      const ex = cx - R * 0.87, ey = cy + R * 0.5
      const c1x = cx - R * 2.8, c1y = cy - R * 2.0
      const c2x = cx - R * 2.8, c2y = cy + R * 2.0
      return {
        path: `M ${f(sx)} ${f(sy)} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
        lx: cx - R * 3.7, ly: cy,
      }
    }
    case 'right':
    default: {
      const sx = cx + R * 0.87, sy = cy + R * 0.5
      const ex = cx + R * 0.87, ey = cy - R * 0.5
      const c1x = cx + R * 2.8, c1y = cy + R * 2.0
      const c2x = cx + R * 2.8, c2y = cy - R * 2.0
      return {
        path: `M ${f(sx)} ${f(sy)} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
        lx: cx + R * 3.7, ly: cy,
      }
    }
  }
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function DiagramSVG({
  states = [],
  positions = {},
  startState,
  finalStates = [],
  trapStates = [],
  transitions = [],
  viewBox = '0 0 680 320',
}) {
  // Ensure all states have coordinates
  const computedPositions = { ...positions }
  states.forEach((s, idx) => {
    if (!computedPositions[s]) {
      const pad = 100
      const W = 680
      const gap = states.length > 1 ? (W - 2 * pad) / (states.length - 1) : 0
      computedPositions[s] = { x: Math.round(pad + idx * gap), y: 160, selfLoopDir: 'top' }
    }
  })

  // Group transitions
  const arrowMap = {}
  const loopMap  = {}

  transitions.forEach(t => {
    if (t.from === t.to) {
      if (!loopMap[t.from]) loopMap[t.from] = { state: t.from, symbols: [] }
      if (!loopMap[t.from].symbols.includes(t.symbol))
        loopMap[t.from].symbols.push(t.symbol)
    } else {
      const key = `${t.from}__${t.to}`
      if (!arrowMap[key]) arrowMap[key] = { from: t.from, to: t.to, symbols: [] }
      if (!arrowMap[key].symbols.includes(t.symbol))
        arrowMap[key].symbols.push(t.symbol)
    }
  })

  const arrows = Object.values(arrowMap)

  const ARROW_BLUE  = '#1a56db'
  const ARROW_GRAY  = '#94a3b8'
  const LABEL_COLOR = '#b91c1c'

  function arrowColor(toState) {
    return trapStates.includes(toState) ? ARROW_GRAY : ARROW_BLUE
  }

  function arrowMarker(toState) {
    return trapStates.includes(toState) ? 'url(#ah-gray)' : 'url(#ah-blue)'
  }

  return (
    <svg
      viewBox={viewBox}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        background: 'transparent',
        maxHeight: 480,
      }}
      aria-label="Automaton transition diagram"
    >
      <defs>
        <marker id="ah-blue" markerWidth="11" markerHeight="8"
          refX="10" refY="4" orient="auto">
          <polygon points="0,0 11,4 0,8" fill={ARROW_BLUE} />
        </marker>
        <marker id="ah-gray" markerWidth="11" markerHeight="8"
          refX="10" refY="4" orient="auto">
          <polygon points="0,0 11,4 0,8" fill={ARROW_GRAY} />
        </marker>
        {/* Soft shadow for states */}
        <filter id="state-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0d2b5e" floodOpacity="0.08" />
        </filter>
      </defs>

      {/* ── Start arrow ── */}
      {startState && computedPositions[startState] && (() => {
        const p = computedPositions[startState]
        const x1 = p.x - R - 46, y1 = p.y
        const x2 = p.x - R - 4,  y2 = p.y
        return (
          <g>
            <line x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={ARROW_BLUE} strokeWidth={2.4}
              markerEnd="url(#ah-blue)" />
            <rect
              x={(x1 + x2) / 2 - 18} y={y1 - 22}
              width={36} height={16} rx={4}
              fill="#ffffff" stroke="#93c5fd" strokeWidth={1}
            />
            <text x={(x1 + x2) / 2} y={y1 - 10}
              textAnchor="middle" fontSize={11} fontWeight="800"
              fill="#1e40af" fontFamily="Inter, sans-serif">
              start
            </text>
          </g>
        )
      })()}

      {/* ── Transition arrows ── */}
      {arrows.map((a, i) => {
        const fp = computedPositions[a.from], tp = computedPositions[a.to]
        if (!fp || !tp) return null

        const reverseKey = `${a.to}__${a.from}`
        const isBi  = !!arrowMap[reverseKey]
        const label = a.symbols.join(', ')

        const ad = isBi
          ? curvedArrow(fp.x, fp.y, tp.x, tp.y, 48)
          : straightArrow(fp.x, fp.y, tp.x, tp.y)

        const col = arrowColor(a.to)

        return (
          <g key={`arrow-${i}`}>
            <path d={ad.path} stroke={col} strokeWidth={2.2}
              fill="none" markerEnd={arrowMarker(a.to)} />
            {/* Symbol badge */}
            <rect
              x={ad.lx - (label.length > 2 ? 16 : 12)}
              y={ad.ly - 10}
              width={label.length > 2 ? 32 : 24}
              height={20}
              rx={5}
              fill="#ffffff"
              stroke="#bfdbfe"
              strokeWidth={1}
            />
            <text
              x={ad.lx} y={ad.ly + 4}
              textAnchor="middle"
              fontSize={13} fontWeight="800"
              fill={LABEL_COLOR}
              fontFamily="JetBrains Mono, monospace"
            >{label}</text>
          </g>
        )
      })}

      {/* ── Self-loops ── */}
      {Object.values(loopMap).map((sl, i) => {
        const p = computedPositions[sl.state]
        if (!p) return null
        const dir   = p.selfLoopDir || 'top'
        const { path, lx, ly } = selfLoop(p.x, p.y, dir)
        const label = sl.symbols.join(', ')
        const col   = arrowColor(sl.state)

        return (
          <g key={`loop-${i}`}>
            <path d={path} stroke={col} strokeWidth={2.2}
              fill="none" markerEnd={trapStates.includes(sl.state) ? 'url(#ah-gray)' : 'url(#ah-blue)'} />
            <rect
              x={lx - (label.length > 2 ? 16 : 12)}
              y={ly - 10}
              width={label.length > 2 ? 32 : 24}
              height={20}
              rx={5}
              fill="#ffffff"
              stroke="#bfdbfe"
              strokeWidth={1}
            />
            <text
              x={lx} y={ly + 4}
              textAnchor="middle"
              fontSize={13} fontWeight="800"
              fill={LABEL_COLOR}
              fontFamily="JetBrains Mono, monospace"
            >{label}</text>
          </g>
        )
      })}

      {/* ── State circles ── */}
      {states.map(s => {
        const p = computedPositions[s]
        if (!p) return null

        const isFinal = finalStates.includes(s)
        const isStart = s === startState
        const isTrap  = trapStates.includes(s)

        // Fill color
        const fill = isStart && !isFinal
          ? '#e0eaff'
          : isTrap
          ? '#f8fafc'
          : '#ffffff'

        // Stroke
        const stroke    = isFinal ? '#15803d' : isTrap ? '#94a3b8' : '#0d2b5e'
        const strokeW   = isFinal ? 3.2 : 2.4
        const dashArray = isTrap ? '6 3' : 'none'

        // Text color
        const textFill = isTrap ? '#94a3b8' : '#0d2b5e'
        const displayLabel = formatMathSubscript(s)

        return (
          <g key={`state-${s}`} filter="url(#state-shadow)">
            {/* Outer circle */}
            <circle cx={p.x} cy={p.y} r={R}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeDasharray={dashArray}
            />
            {/* Inner circle for final state (double circle) */}
            {isFinal && (
              <circle cx={p.x} cy={p.y} r={R_IN}
                fill="none"
                stroke="#15803d"
                strokeWidth={1.8}
              />
            )}
            {/* Mathematical state label with subscripts */}
            <text x={p.x} y={p.y + 1}
              textAnchor="middle" dominantBaseline="central"
              fontSize={displayLabel.length > 4 ? 11 : 14}
              fontWeight="800"
              fill={textFill}
              fontFamily="Inter, sans-serif"
            >{displayLabel}</text>
          </g>
        )
      })}
    </svg>
  )
}
