// AutomataSVG.jsx – reusable SVG renderer for automata diagrams

/**
 * Layout engine: positions states in a circle or line, draws arrows with labels.
 * Props:
 *   states      – string[]
 *   alphabet    – string[]
 *   startState  – string
 *   finalStates – string[]
 *   transitions – { from, to, label }[]
 *   activeStates – string[] (highlighted during simulation)
 *   width, height – optional
 */

const STATE_RADIUS = 28
const ARROW_HEAD_SIZE = 10

// Position states in a circle layout
function layoutStates(states, cx, cy, radius) {
  if (states.length === 1) return { [states[0]]: { x: cx, y: cy } }
  return Object.fromEntries(
    states.map((s, i) => {
      const angle = (2 * Math.PI * i) / states.length - Math.PI / 2
      return [s, { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) }]
    })
  )
}

// Compute arrow path between two states (straight or curved for self-loops)
function arrowPath(fromPos, toPos, isSelf, curvature = 0) {
  if (isSelf) {
    const { x, y } = fromPos
    const r = STATE_RADIUS
    return `M ${x - r * 0.5} ${y - r} 
            C ${x - r * 1.8} ${y - r * 2.8} ${x + r * 1.8} ${y - r * 2.8} 
              ${x + r * 0.5} ${y - r}`
  }
  const dx = toPos.x - fromPos.x
  const dy = toPos.y - fromPos.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  const nx = dx / dist
  const ny = dy / dist
  const sx = fromPos.x + nx * STATE_RADIUS
  const sy = fromPos.y + ny * STATE_RADIUS
  const ex = toPos.x - nx * STATE_RADIUS
  const ey = toPos.y - ny * STATE_RADIUS

  if (curvature === 0) {
    return `M ${sx} ${sy} L ${ex} ${ey}`
  }
  const mx = (sx + ex) / 2 - curvature * ny
  const my = (sy + ey) / 2 + curvature * nx
  return `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`
}

// Midpoint label position
function labelPos(fromPos, toPos, isSelf, curvature = 0) {
  if (isSelf) {
    return { x: fromPos.x, y: fromPos.y - STATE_RADIUS * 3.2 }
  }
  const dx = toPos.x - fromPos.x
  const dy = toPos.y - fromPos.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  const nx = dx / dist
  const ny = dy / dist
  const mx = (fromPos.x + toPos.x) / 2 - curvature * ny
  const my = (fromPos.y + toPos.y) / 2 + curvature * nx
  return { x: mx - ny * 14, y: my + nx * 14 }
}

export default function AutomataSVG({
  states = [],
  alphabet = [],
  startState,
  finalStates = [],
  transitions = [],
  activeStates = [],
  width = 600,
  height = 340,
}) {
  if (!states.length) return null

  const cx = width / 2
  const cy = height / 2
  const layoutRadius = Math.min(cx, cy) - STATE_RADIUS - 24
  const positions = layoutStates(states, cx, cy, layoutRadius)

  // Group transitions by (from,to) pair to detect bidirectional arrows
  const pairCount = {}
  transitions.forEach(t => {
    const key = [t.from, t.to].sort().join('|')
    pairCount[key] = (pairCount[key] || 0) + 1
  })
  // Track which pairs already drawn
  const pairDrawn = {}

  return (
    <svg
      className="automata-svg"
      viewBox={`0 0 ${width} ${height}`}
      style={{ minHeight: Math.min(height, 300) }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth={ARROW_HEAD_SIZE}
          markerHeight={ARROW_HEAD_SIZE}
          refX={ARROW_HEAD_SIZE - 2}
          refY={ARROW_HEAD_SIZE / 2}
          orient="auto"
        >
          <polygon
            points={`0 0, ${ARROW_HEAD_SIZE} ${ARROW_HEAD_SIZE / 2}, 0 ${ARROW_HEAD_SIZE}`}
            fill="#0d2b5e"
          />
        </marker>
        <marker
          id="arrowhead-active"
          markerWidth={ARROW_HEAD_SIZE}
          markerHeight={ARROW_HEAD_SIZE}
          refX={ARROW_HEAD_SIZE - 2}
          refY={ARROW_HEAD_SIZE / 2}
          orient="auto"
        >
          <polygon
            points={`0 0, ${ARROW_HEAD_SIZE} ${ARROW_HEAD_SIZE / 2}, 0 ${ARROW_HEAD_SIZE}`}
            fill="#1a56db"
          />
        </marker>
      </defs>

      {/* Start arrow */}
      {startState && positions[startState] && (
        <g>
          <line
            x1={positions[startState].x - STATE_RADIUS - 36}
            y1={positions[startState].y}
            x2={positions[startState].x - STATE_RADIUS - 2}
            y2={positions[startState].y}
            stroke="#0d2b5e"
            strokeWidth={2}
            markerEnd="url(#arrowhead)"
          />
          <text
            x={positions[startState].x - STATE_RADIUS - 38}
            y={positions[startState].y - 6}
            fontSize={10}
            fill="#475569"
            textAnchor="middle"
          >start</text>
        </g>
      )}

      {/* Transitions */}
      {transitions.map((t, i) => {
        const fromPos = positions[t.from]
        const toPos   = positions[t.to]
        if (!fromPos || !toPos) return null

        const isSelf = t.from === t.to
        const pairKey = [t.from, t.to].sort().join('|')
        const pairIdx = pairDrawn[pairKey] || 0
        pairDrawn[pairKey] = pairIdx + 1

        // Check if there's a reverse transition for curvature
        const hasReverse = transitions.some(
          tr => tr.from === t.to && tr.to === t.from
        )
        let curvature = 0
        if (!isSelf && hasReverse) curvature = pairIdx === 0 ? 30 : -30

        const path = arrowPath(fromPos, toPos, isSelf, curvature)
        const lp   = labelPos(fromPos, toPos, isSelf, curvature)
        const isActive = activeStates.includes(t.from) && activeStates.includes(t.to)

        return (
          <g key={i}>
            <path
              d={path}
              className="transition-arrow"
              stroke={isActive ? '#1a56db' : '#0d2b5e'}
              strokeWidth={isActive ? 2.5 : 1.8}
              fill="none"
              markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
            />
            <text
              x={lp.x}
              y={lp.y}
              className="transition-label"
              fontSize={12}
              fill="#dc2626"
              fontWeight="600"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {t.label}
            </text>
          </g>
        )
      })}

      {/* States */}
      {states.map(s => {
        const pos = positions[s]
        if (!pos) return null
        const isFinal  = finalStates.includes(s)
        const isStart  = s === startState
        const isActive = activeStates.includes(s)

        return (
          <g key={s}>
            {/* Outer circle */}
            <circle
              cx={pos.x}
              cy={pos.y}
              r={STATE_RADIUS}
              fill={isActive ? '#dbeafe' : isStart ? '#e0eaff' : '#ffffff'}
              stroke={isActive ? '#1a56db' : isFinal ? '#16a34a' : '#0d2b5e'}
              strokeWidth={isFinal || isActive ? 3 : 2}
            />
            {/* Inner circle for final state */}
            {isFinal && (
              <circle
                cx={pos.x}
                cy={pos.y}
                r={STATE_RADIUS - 5}
                fill="none"
                stroke={isActive ? '#1a56db' : '#16a34a'}
                strokeWidth={1.5}
              />
            )}
            {/* State label */}
            <text
              x={pos.x}
              y={pos.y}
              className="state-label"
              fontSize={s.length > 4 ? 9 : s.length > 3 ? 10 : 12}
              fill={isActive ? '#1a56db' : '#0d2b5e'}
              textAnchor="middle"
              dominantBaseline="central"
              fontWeight="600"
            >
              {s}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
