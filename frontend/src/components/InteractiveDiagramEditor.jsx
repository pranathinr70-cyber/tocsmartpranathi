import { useState, useRef, useEffect } from 'react'

const STATE_RADIUS = 28
const FINAL_INNER_RADIUS = 22

export default function InteractiveDiagramEditor({
  challengeKey,
  states,
  setStates,
  startState,
  setStartState,
  finalStates,
  setFinalStates,
  trapStates,
  setTrapStates,
  transitions,
  setTransitions,
  alphabet = ['a', 'b'],
  evaluation = null,
  onCheckAnswer,
  onReset,
}) {
  const [selectedState, setSelectedState] = useState(null)
  const [selectedTransition, setSelectedTransition] = useState(null)
  const [transitionSource, setTransitionSource] = useState(null)
  const [isAddingTransition, setIsAddingTransition] = useState(false)
  const [isAddingBackLoop, setIsAddingBackLoop] = useState(false)
  const [symbolModal, setSymbolModal] = useState(null) // { from, to, currentSymbol, isEdit, transId, isBackLoop }
  const [renameModal, setRenameModal] = useState(null) // { oldName, newName }
  const [draggingState, setDraggingState] = useState(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [history, setHistory] = useState([])

  const svgRef = useRef(null)
  const dragSnapshotRef = useRef(null)

  // Clear undo history when switching challenges
  useEffect(() => {
    setHistory([])
    setSelectedState(null)
    setSelectedTransition(null)
  }, [challengeKey])

  const createSnapshot = () => ({
    states: states.map(s => ({ ...s })),
    startState,
    finalStates: [...finalStates],
    trapStates: [...trapStates],
    transitions: transitions.map(t => ({ ...t })),
  })

  const pushHistory = (snapshot = createSnapshot()) => {
    setHistory(prev => [...prev.slice(-49), snapshot])
  }

  const handleUndo = () => {
    if (history.length === 0) return
    const previous = history[history.length - 1]
    setHistory(prev => prev.slice(0, -1))
    setStates(previous.states)
    setStartState(previous.startState)
    setFinalStates(previous.finalStates)
    setTrapStates(previous.trapStates)
    setTransitions(previous.transitions)
    setSelectedState(null)
    setSelectedTransition(null)
  }

  const handleReset = () => {
    setHistory([])
    setSelectedState(null)
    setSelectedTransition(null)
    if (onReset) onReset()
  }

  // Map of state positions
  // State object: { id: string, x: number, y: number }
  const statePosMap = {}
  states.forEach(s => {
    statePosMap[s.id] = { x: s.x, y: s.y }
  })

  // Get SVG coordinate from mouse or touch event
  const getSVGCoordinates = (e) => {
    if (!svgRef.current) return { x: 0, y: 0 }
    const svg = svgRef.current
    const rect = svg.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const scaleX = 760 / rect.width
    const scaleY = 440 / rect.height
    return {
      x: Math.round((clientX - rect.left) * scaleX),
      y: Math.round((clientY - rect.top) * scaleY),
    }
  }

  // 1. ADD STATE
  const handleAddState = () => {
    pushHistory()
    // Generate next state name q0, q1, q2...
    let idx = 0
    while (states.some(s => s.id === `q${idx}`)) {
      idx++
    }
    const newId = `q${idx}`
    // Arrange in friendly grid or staggered position
    const count = states.length
    const x = 120 + (count % 4) * 160 + (Math.floor(count / 4) % 2) * 30
    const y = 140 + Math.floor(count / 4) * 140

    const newState = { id: newId, x: Math.min(x, 680), y: Math.min(y, 380) }
    setStates([...states, newState])
    setSelectedState(newId)
    setSelectedTransition(null)

    // If first state added, make it start state automatically
    if (!startState) {
      setStartState(newId)
    }
  }

  // 2. DELETE (state or transition)
  const handleDelete = () => {
    if (selectedState) {
      pushHistory()
      const stateId = selectedState
      setStates(states.filter(s => s.id !== stateId))
      setTransitions(transitions.filter(t => t.from !== stateId && t.to !== stateId))
      if (startState === stateId) setStartState(null)
      setFinalStates(finalStates.filter(s => s !== stateId))
      setTrapStates(trapStates.filter(s => s !== stateId))
      setSelectedState(null)
    } else if (selectedTransition) {
      pushHistory()
      setTransitions(transitions.filter(t => t.id !== selectedTransition))
      setSelectedTransition(null)
    }
  }

  // 3. SET START
  const handleSetStart = () => {
    if (!selectedState) return
    pushHistory()
    if (startState === selectedState) {
      setStartState(null)
    } else {
      setStartState(selectedState)
    }
  }

  // 4. SET FINAL
  const handleSetFinal = () => {
    if (!selectedState) return
    pushHistory()
    if (finalStates.includes(selectedState)) {
      setFinalStates(finalStates.filter(s => s !== selectedState))
    } else {
      setFinalStates([...finalStates, selectedState])
    }
  }

  // 5. SET TRAP
  const handleSetTrap = () => {
    if (!selectedState) return
    pushHistory()
    if (trapStates.includes(selectedState)) {
      setTrapStates(trapStates.filter(s => s !== selectedState))
    } else {
      setTrapStates([...trapStates, selectedState])
    }
  }

  // 6. ADD SELF LOOP
  const handleAddLoop = () => {
    if (!selectedState) return
    const defaultSym = alphabet[0] || 'a'
    // Open symbol modal for self-loop
    setSymbolModal({
      from: selectedState,
      to: selectedState,
      currentSymbol: defaultSym,
      isEdit: false,
      transId: null,
    })
  }

  // 7. START TRANSITION MODE
  const handleStartTransition = () => {
    if (!selectedState) {
      alert('Please select a source state first, then click "Add Transition".')
      return
    }
    setIsAddingBackLoop(false)
    setIsAddingTransition(true)
    setTransitionSource(selectedState)
  }

  // 7b. START BACK-LOOP / RETURN TRANSITION MODE
  const handleStartBackLoop = () => {
    if (!selectedState) {
      alert('Please select a source state first, then click "Add Back-Loop".')
      return
    }
    setIsAddingTransition(false)
    setIsAddingBackLoop(true)
    setTransitionSource(selectedState)
  }

  // State click handler
  const handleStateClick = (stateId, e) => {
    e.stopPropagation()
    if ((isAddingTransition || isAddingBackLoop) && transitionSource) {
      // Connect transitionSource -> stateId
      const defaultSym = alphabet[0] || 'a'
      setSymbolModal({
        from: transitionSource,
        to: stateId,
        currentSymbol: defaultSym,
        isEdit: false,
        transId: null,
        isBackLoop: isAddingBackLoop,
      })
      setIsAddingTransition(false)
      setIsAddingBackLoop(false)
      setTransitionSource(null)
      return
    }

    setSelectedState(stateId)
    setSelectedTransition(null)
  }

  // Confirm adding / editing transition symbol
  const handleSaveTransitionSymbol = (symbol) => {
    if (!symbolModal) return
    const { from, to, isEdit, transId, isBackLoop } = symbolModal

    if (isEdit && transId) {
      pushHistory()
      setTransitions(transitions.map(t => (t.id === transId ? { ...t, symbol } : t)))
    } else {
      // Check if existing transition from -> to exists
      const existing = transitions.find(t => t.from === from && t.to === to)
      if (existing) {
        // Merge symbol if not already present
        const curSyms = existing.symbol.split(',').map(s => s.trim())
        if (!curSyms.includes(symbol)) {
          pushHistory()
          const merged = [...curSyms, symbol].join(',')
          setTransitions(transitions.map(t => (t.id === existing.id ? { ...t, symbol: merged, curve: isBackLoop || t.curve } : t)))
        }
      } else {
        pushHistory()
        const newTrans = {
          id: `t_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          from,
          to,
          symbol,
          curve: isBackLoop ? true : undefined,
        }
        setTransitions([...transitions, newTrans])
      }
    }
    setSymbolModal(null)
  }

  // Save rename state
  const handleSaveRename = (newName) => {
    const trimmed = (newName || '').trim()
    if (!trimmed || !renameModal) return
    const { oldName } = renameModal
    if (oldName === trimmed) {
      setRenameModal(null)
      return
    }
    if (states.some(s => s.id === trimmed && s.id !== oldName)) {
      alert(`State with name '${trimmed}' already exists!`)
      return
    }

    pushHistory()
    setStates(states.map(s => (s.id === oldName ? { ...s, id: trimmed } : s)))
    setTransitions(transitions.map(t => {
      let from = t.from === oldName ? trimmed : t.from
      let to = t.to === oldName ? trimmed : t.to
      return { ...t, from, to }
    }))
    if (startState === oldName) setStartState(trimmed)
    setFinalStates(finalStates.map(s => (s === oldName ? trimmed : s)))
    setTrapStates(trapStates.map(s => (s === oldName ? trimmed : s)))
    setSelectedState(trimmed)
    setRenameModal(null)
  }

  // Drag and drop handlers
  const handlePointerDown = (stateId, e) => {
    e.stopPropagation()
    const coords = getSVGCoordinates(e)
    const st = states.find(s => s.id === stateId)
    if (st) {
      dragSnapshotRef.current = { id: stateId, x: st.x, y: st.y, snapshot: createSnapshot() }
      setDraggingState(stateId)
      setDragOffset({ x: coords.x - st.x, y: coords.y - st.y })
    }
  }

  const handlePointerMove = (e) => {
    if (!draggingState) return
    const coords = getSVGCoordinates(e)
    const newX = Math.max(STATE_RADIUS + 10, Math.min(740 - STATE_RADIUS, coords.x - dragOffset.x))
    const newY = Math.max(STATE_RADIUS + 10, Math.min(420 - STATE_RADIUS, coords.y - dragOffset.y))

    setStates(states.map(s => (s.id === draggingState ? { ...s, x: newX, y: newY } : s)))
  }

  const handlePointerUp = () => {
    if (draggingState && dragSnapshotRef.current) {
      const moved = states.find(s => s.id === dragSnapshotRef.current.id)
      if (moved && (moved.x !== dragSnapshotRef.current.x || moved.y !== dragSnapshotRef.current.y)) {
        pushHistory(dragSnapshotRef.current.snapshot)
      }
    }
    dragSnapshotRef.current = null
    setDraggingState(null)
  }

  // Deselect on canvas click
  const handleCanvasClick = () => {
    if (isAddingTransition || isAddingBackLoop) {
      setIsAddingTransition(false)
      setIsAddingBackLoop(false)
      setTransitionSource(null)
    }
    setSelectedState(null)
    setSelectedTransition(null)
  }

  // Arrow calculations
  const renderTransition = (t) => {
    const fromPos = statePosMap[t.from]
    const toPos = statePosMap[t.to]
    if (!fromPos || !toPos) return null

    const isSelected = selectedTransition === t.id
    const isSelf = t.from === t.to

    // Evaluation status
    const isError = evaluation?.errorTransitions?.includes(t.id)
    const isCorrect = evaluation?.correctTransitions?.includes(t.id)

    let strokeColor = '#0d2b5e'
    let strokeWidth = 2
    if (isSelected) {
      strokeColor = '#1a56db'
      strokeWidth = 3
    }
    if (isError) {
      strokeColor = '#dc2626'
      strokeWidth = 3.5
    } else if (isCorrect) {
      strokeColor = '#16a34a'
      strokeWidth = 2.8
    }

    if (isSelf) {
      // Self-loop on top
      const r = STATE_RADIUS
      const x = fromPos.x
      const y = fromPos.y
      const path = `M ${x - r * 0.5} ${y - r * 0.86} C ${x - r * 1.8} ${y - r * 2.7} ${x + r * 1.8} ${y - r * 2.7} ${x + r * 0.5} ${y - r * 0.86}`
      const lx = x
      const ly = y - r * 2.85

      return (
        <g key={t.id} onClick={(e) => { e.stopPropagation(); setSelectedTransition(t.id); setSelectedState(null); }}>
          <path
            d={path}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            markerEnd={isError ? 'url(#ah-err)' : isCorrect ? 'url(#ah-succ)' : isSelected ? 'url(#ah-sel)' : 'url(#ah-norm)'}
            style={{ cursor: 'pointer' }}
          />
          {/* Label box */}
          <rect
            x={lx - 12}
            y={ly - 10}
            width={24}
            height={18}
            rx={4}
            fill="#ffffff"
            stroke={strokeColor}
            strokeWidth={1}
            style={{ cursor: 'pointer' }}
            onDoubleClick={(e) => {
              e.stopPropagation()
              setSymbolModal({ from: t.from, to: t.to, currentSymbol: t.symbol, isEdit: true, transId: t.id })
            }}
          />
          <text
            x={lx}
            y={ly + 3}
            textAnchor="middle"
            fontSize={12}
            fontWeight="700"
            fill={isError ? '#dc2626' : isCorrect ? '#16a34a' : '#c2250d'}
            fontFamily="Inter, sans-serif"
            style={{ cursor: 'pointer', userSelect: 'none' }}
            onDoubleClick={(e) => {
              e.stopPropagation()
              setSymbolModal({ from: t.from, to: t.to, currentSymbol: t.symbol, isEdit: true, transId: t.id })
            }}
          >
            {t.symbol}
          </text>
        </g>
      )
    }

    // Straight or curved arrow
    const hasReverse = transitions.some(tr => tr.from === t.to && tr.to === t.from && tr.id !== t.id)
    const isCurvedBack = Boolean(t.curve) || hasReverse
    const dx = toPos.x - fromPos.x
    const dy = toPos.y - fromPos.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    const nx = dx / dist
    const ny = dy / dist

    // Normal perpendicular
    const px = -ny
    const py = nx

    let path = ''
    let lx = 0
    let ly = 0

    if (isCurvedBack) {
      // Curve upwards or downwards to form a clean back-loop arch
      const curvature = t.curve ? 46 : 32
      const mx = (fromPos.x + toPos.x) / 2 + px * curvature
      const my = (fromPos.y + toPos.y) / 2 + py * curvature

      // Intersect with circles
      const sx = fromPos.x + nx * STATE_RADIUS
      const sy = fromPos.y + ny * STATE_RADIUS
      const ex = toPos.x - nx * (STATE_RADIUS + 4)
      const ey = toPos.y - ny * (STATE_RADIUS + 4)

      path = `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`
      lx = 0.25 * sx + 0.5 * mx + 0.25 * ex + px * 10
      ly = 0.25 * sy + 0.5 * my + 0.25 * ey + py * 10
    } else {
      const sx = fromPos.x + nx * STATE_RADIUS
      const sy = fromPos.y + ny * STATE_RADIUS
      const ex = toPos.x - nx * (STATE_RADIUS + 4)
      const ey = toPos.y - ny * (STATE_RADIUS + 4)
      path = `M ${sx} ${sy} L ${ex} ${ey}`
      lx = (sx + ex) / 2 + px * 14
      ly = (sy + ey) / 2 + py * 14
    }

    return (
      <g key={t.id} onClick={(e) => { e.stopPropagation(); setSelectedTransition(t.id); setSelectedState(null); }}>
        <path
          d={path}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          markerEnd={isError ? 'url(#ah-err)' : isCorrect ? 'url(#ah-succ)' : isSelected ? 'url(#ah-sel)' : 'url(#ah-norm)'}
          style={{ cursor: 'pointer' }}
        />
        {/* Clickable label */}
        <rect
          x={lx - 12}
          y={ly - 10}
          width={24}
          height={18}
          rx={4}
          fill="#ffffff"
          stroke={strokeColor}
          strokeWidth={1}
          style={{ cursor: 'pointer' }}
          onDoubleClick={(e) => {
            e.stopPropagation()
            setSymbolModal({ from: t.from, to: t.to, currentSymbol: t.symbol, isEdit: true, transId: t.id })
          }}
        />
        <text
          x={lx}
          y={ly + 3}
          textAnchor="middle"
          fontSize={12}
          fontWeight="700"
          fill={isError ? '#dc2626' : isCorrect ? '#16a34a' : '#c2250d'}
          fontFamily="Inter, sans-serif"
          style={{ cursor: 'pointer', userSelect: 'none' }}
          onDoubleClick={(e) => {
            e.stopPropagation()
            setSymbolModal({ from: t.from, to: t.to, currentSymbol: t.symbol, isEdit: true, transId: t.id })
          }}
        >
          {t.symbol}
        </text>
      </g>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* ── TOP ACTION TOOLBAR ── */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center',
        padding: '12px 16px', background: '#ffffff', borderRadius: 12,
        border: '1.5px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,.04)',
      }}>
        <button
          onClick={handleAddState}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Add a new state circle"
        >
          <span>➕</span> Add State
        </button>

        <button
          onClick={handleStartTransition}
          className={`btn btn-sm ${isAddingTransition ? 'btn-primary' : 'btn-secondary'}`}
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Click to start adding a straight transition from selected state"
        >
          <span>➡️</span> {isAddingTransition ? 'Click Target State...' : 'Add Transition'}
        </button>

        <button
          onClick={handleStartBackLoop}
          className={`btn btn-sm ${isAddingBackLoop ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700,
            background: isAddingBackLoop ? '#7c3aed' : undefined,
            color: isAddingBackLoop ? '#ffffff' : undefined,
          }}
          title="Add a curved return/back-transition arrow from a state back to an earlier or another state"
        >
          <span>↩️</span> {isAddingBackLoop ? 'Click Target for Back-Loop...' : 'Add Back-Loop'}
        </button>

        <button
          onClick={handleSetStart}
          disabled={!selectedState}
          className="btn btn-secondary btn-sm"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: startState === selectedState ? '#dbeafe' : undefined,
            color: startState === selectedState ? '#1a56db' : undefined,
            fontWeight: 700,
          }}
          title="Designate selected state as initial start state"
        >
          <span>🚩</span> Set Start
        </button>

        <button
          onClick={handleSetFinal}
          disabled={!selectedState}
          className="btn btn-secondary btn-sm"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: finalStates.includes(selectedState) ? '#dcfce7' : undefined,
            color: finalStates.includes(selectedState) ? '#16a34a' : undefined,
            fontWeight: 700,
          }}
          title="Designate selected state as final accepting state"
        >
          <span>🎯</span> Set Final
        </button>

        <button
          onClick={handleAddLoop}
          disabled={!selectedState}
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Add a self-loop transition on selected state"
        >
          <span>🔄</span> Add Loop
        </button>

        <button
          onClick={handleSetTrap}
          disabled={!selectedState}
          className="btn btn-secondary btn-sm"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: trapStates.includes(selectedState) ? '#fee2e2' : undefined,
            color: trapStates.includes(selectedState) ? '#dc2626' : undefined,
            fontWeight: 700,
          }}
          title="Mark selected state as a trap / dead state"
        >
          <span>🚫</span> Trap State
        </button>

        <button
          onClick={() => {
            if (selectedState) setRenameModal({ oldName: selectedState, newName: selectedState })
          }}
          disabled={!selectedState}
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Rename selected state"
        >
          <span>✏️</span> Rename
        </button>

        <button
          onClick={handleUndo}
          disabled={history.length === 0}
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Undo last diagram action"
        >
          <span>↩️</span> Undo
        </button>

        <button
          onClick={handleDelete}
          disabled={!selectedState && !selectedTransition}
          className="btn btn-danger btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
          title="Delete selected state or transition"
        >
          <span>🗑️</span> Delete
        </button>

        <button
          onClick={handleReset}
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', fontWeight: 700 }}
          title="Reset canvas"
        >
          <span>↺</span> Reset
        </button>

        <button
          onClick={onCheckAnswer}
          className="btn btn-primary btn-sm"
          style={{
            background: '#16a34a', borderColor: '#16a34a', color: '#fff',
            display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, padding: '8px 18px',
          }}
          title="Evaluate your automaton against expected solution"
        >
          <span>✅</span> Check Answer
        </button>
      </div>

      {/* Helper Notification Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 14px', background: (isAddingTransition || isAddingBackLoop) ? '#eff6ff' : '#f8fafc',
        borderRadius: 8, border: `1px solid ${(isAddingTransition || isAddingBackLoop) ? '#93c5fd' : '#e2e8f0'}`,
        fontSize: '0.82rem', color: (isAddingTransition || isAddingBackLoop) ? '#1e40af' : '#64748b',
      }}>
        <div>
          {isAddingBackLoop ? (
            <span>↩️ <strong>Back-Loop Mode:</strong> Click the target state to create a curved return-transition from <strong>{transitionSource}</strong>, or click empty canvas to cancel.</span>
          ) : isAddingTransition ? (
            <span>👉 Click any state to complete the transition from <strong>{transitionSource}</strong>, or click the canvas to cancel.</span>
          ) : selectedState ? (
            <span>Selected state: <strong>{selectedState}</strong> {startState === selectedState ? '(Initial)' : ''} {finalStates.includes(selectedState) ? '(Final)' : ''} {trapStates.includes(selectedState) ? '(Trap)' : ''} · Drag to reposition, or use buttons above.</span>
          ) : selectedTransition ? (
            <span>Selected transition · Double-click its symbol to edit, or click Delete to remove.</span>
          ) : (
            <span>💡 <em>Tip: Click "Add State" to create states, drag them to arrange, select and click "Add Transition" to connect them.</em></span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontWeight: 700, color: '#0d2b5e' }}>Alphabet:</span>
          {alphabet.map(sym => (
            <span key={sym} style={{
              background: '#e0eaff', color: '#1a56db', padding: '1px 8px',
              borderRadius: 6, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace',
            }}>
              {sym}
            </span>
          ))}
        </div>
      </div>

      {/* ── SVG CANVAS ── */}
      <div style={{
        position: 'relative', width: '100%', background: '#ffffff',
        borderRadius: 14, border: '2px solid #cbd5e1', overflow: 'hidden',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,.03)',
      }}>
        <svg
          ref={svgRef}
          viewBox="0 0 760 440"
          style={{ width: '100%', height: 'auto', display: 'block', minHeight: 380, touchAction: 'none' }}
          onClick={handleCanvasClick}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          {/* Subtle Grid Pattern */}
          <defs>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#e2e8f0" />
            </pattern>
            {/* Arrowheads */}
            <marker id="ah-norm" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
              <polygon points="0,0 9,3.5 0,7" fill="#0d2b5e" />
            </marker>
            <marker id="ah-sel" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
              <polygon points="0,0 9,3.5 0,7" fill="#1a56db" />
            </marker>
            <marker id="ah-err" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
              <polygon points="0,0 9,3.5 0,7" fill="#dc2626" />
            </marker>
            <marker id="ah-succ" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
              <polygon points="0,0 9,3.5 0,7" fill="#16a34a" />
            </marker>
          </defs>

          {/* Grid Background */}
          <rect width="760" height="440" fill="url(#grid)" />

          {/* Render Transitions */}
          {transitions.map(t => renderTransition(t))}

          {/* Render States */}
          {states.map(s => {
            const isStart = startState === s.id
            const isFinal = finalStates.includes(s.id)
            const isTrap = trapStates.includes(s.id)
            const isSelected = selectedState === s.id
            const isSource = transitionSource === s.id

            // Evaluation highlight
            const isError = evaluation?.errorStates?.includes(s.id)
            const isCorrect = evaluation?.correctStates?.includes(s.id)

            let fillColor = '#ffffff'
            if (isStart) fillColor = '#e0eaff'
            if (isSelected) fillColor = '#dbeafe'
            if (isSource) fillColor = '#fef08a'

            let strokeColor = '#0d2b5e'
            let strokeWidth = 2
            if (isSelected) {
              strokeColor = '#1a56db'
              strokeWidth = 3.5
            }
            if (isError) {
              strokeColor = '#dc2626'
              strokeWidth = 3.5
              fillColor = '#fee2e2'
            } else if (isCorrect) {
              strokeColor = '#16a34a'
              strokeWidth = 2.8
            }

            return (
              <g
                key={s.id}
                style={{ cursor: isAddingTransition ? 'crosshair' : 'grab' }}
                onClick={(e) => handleStateClick(s.id, e)}
                onMouseDown={(e) => handlePointerDown(s.id, e)}
                onTouchStart={(e) => handlePointerDown(s.id, e)}
              >
                {/* Start Arrow */}
                {isStart && (
                  <g>
                    <line
                      x1={s.x - STATE_RADIUS - 36}
                      y1={s.y}
                      x2={s.x - STATE_RADIUS - 3}
                      y2={s.y}
                      stroke="#0d2b5e"
                      strokeWidth={2.2}
                      markerEnd="url(#ah-norm)"
                    />
                    <text
                      x={s.x - STATE_RADIUS - 38}
                      y={s.y - 7}
                      fontSize={11}
                      fontWeight="700"
                      fill="#475569"
                      textAnchor="middle"
                      fontFamily="Inter, sans-serif"
                    >
                      start
                    </text>
                  </g>
                )}

                {/* Outer state circle */}
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={STATE_RADIUS}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={isTrap ? '5 3' : 'none'}
                />

                {/* Final state inner circle */}
                {isFinal && (
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={FINAL_INNER_RADIUS}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={1.8}
                  />
                )}

                {/* State Label */}
                <text
                  x={s.x}
                  y={s.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={s.id.length > 3 ? 10 : 13}
                  fontWeight="700"
                  fill={isError ? '#b91c1c' : '#0d2b5e'}
                  fontFamily="Inter, sans-serif"
                  style={{ userSelect: 'none' }}
                >
                  {s.id}
                </text>

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={STATE_RADIUS + 4}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* ── MODAL: EDIT / ADD TRANSITION SYMBOL ── */}
      {symbolModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 1200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: '#ffffff', borderRadius: 14, padding: 24, maxWidth: 360, width: '100%',
            boxShadow: '0 8px 30px rgba(0,0,0,0.25)', border: '1.5px solid #cbd5e1',
          }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 800, color: '#0d2b5e' }}>
              {symbolModal.isEdit ? 'Edit Transition Symbol' : 'Choose Transition Symbol'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: '#475569' }}>
              Transition from <strong>{symbolModal.from}</strong> to <strong>{symbolModal.to}</strong>.
            </p>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              {alphabet.map(sym => (
                <button
                  key={sym}
                  onClick={() => handleSaveTransitionSymbol(sym)}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '12px 16px', fontSize: '1.1rem', fontWeight: 800 }}
                >
                  {sym}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                onClick={() => setSymbolModal(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: RENAME STATE ── */}
      {renameModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 1200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: '#ffffff', borderRadius: 14, padding: 24, maxWidth: 340, width: '100%',
            boxShadow: '0 8px 30px rgba(0,0,0,0.25)', border: '1.5px solid #cbd5e1',
          }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 800, color: '#0d2b5e' }}>
              Rename State
            </h3>
            <input
              type="text"
              defaultValue={renameModal.newName}
              id="rename-input"
              autoFocus
              className="form-input"
              style={{ width: '100%', marginBottom: 16, boxSizing: 'border-box' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveRename(e.target.value)
                }
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                onClick={() => setRenameModal(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const input = document.getElementById('rename-input')
                  if (input) handleSaveRename(input.value)
                }}
                className="btn btn-primary btn-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
