// test-api.js – Quick API test script for TOC Smart Lab database
// Run with: node server/test-api.js

const BASE = 'http://localhost:3001/api'

async function test(label, url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const data = await res.json()
    const status = res.ok ? '✅' : '❌'
    console.log(`${status} ${label}: ${JSON.stringify(data).slice(0, 200)}`)
    return data
  } catch (err) {
    console.log(`❌ ${label}: ${err.message}`)
    return null
  }
}

async function run() {
  console.log('\n══════════════════════════════════════════════')
  console.log('  TOC Smart Lab — Database API Tests')
  console.log('══════════════════════════════════════════════\n')

  // 1. Health check
  await test('Health Check', `${BASE}/health`)

  // 2. Create quiz scores
  console.log('\n── Quiz Scores CRUD ──')
  const q1 = await test('Create Quiz Score (DFA, 8/10)',
    `${BASE}/quiz-scores`,
    { method: 'POST', body: JSON.stringify({ topic: 'dfa', score: 8, total: 10, timeTaken: 120, mode: 'exam' }) }
  )
  const q2 = await test('Create Quiz Score (NFA, 6/10)',
    `${BASE}/quiz-scores`,
    { method: 'POST', body: JSON.stringify({ topic: 'nfa', score: 6, total: 10, timeTaken: 95, mode: 'practice' }) }
  )
  const q3 = await test('Create Quiz Score (DFA, 9/10)',
    `${BASE}/quiz-scores`,
    { method: 'POST', body: JSON.stringify({ topic: 'dfa', score: 9, total: 10, timeTaken: 85, mode: 'exam' }) }
  )
  await test('Read All Quiz Scores', `${BASE}/quiz-scores`)

  // 3. Solver history
  console.log('\n── Solver History CRUD ──')
  await test('Create Solver Entry',
    `${BASE}/solver-history`,
    { method: 'POST', body: JSON.stringify({ type: 'dfa', input: 'DFA accepting strings ending with ab', result: 'solved' }) }
  )
  await test('Read Solver History', `${BASE}/solver-history`)

  // 4. Diagram attempts
  console.log('\n── Diagram Attempts CRUD ──')
  await test('Create Diagram Attempt (correct)',
    `${BASE}/diagram-attempts`,
    { method: 'POST', body: JSON.stringify({ topic: 'dfa', correct: true }) }
  )
  await test('Create Diagram Attempt (incorrect)',
    `${BASE}/diagram-attempts`,
    { method: 'POST', body: JSON.stringify({ topic: 'nfa', correct: false }) }
  )
  await test('Read Diagram Attempts', `${BASE}/diagram-attempts`)

  // 5. Reverse attempts
  console.log('\n── Reverse Attempts CRUD ──')
  await test('Create Reverse Attempt (correct)',
    `${BASE}/reverse-attempts`,
    { method: 'POST', body: JSON.stringify({ correct: true }) }
  )
  await test('Read Reverse Attempts', `${BASE}/reverse-attempts`)

  // 6. Topics visited
  console.log('\n── Topics Visited ──')
  await test('Visit Topic: dfa',
    `${BASE}/topics-visited`,
    { method: 'POST', body: JSON.stringify({ topic: 'dfa' }) }
  )
  await test('Visit Topic: nfa',
    `${BASE}/topics-visited`,
    { method: 'POST', body: JSON.stringify({ topic: 'nfa' }) }
  )
  await test('Visit Topic: dfa (duplicate)',
    `${BASE}/topics-visited`,
    { method: 'POST', body: JSON.stringify({ topic: 'dfa' }) }
  )
  await test('Read Topics Visited', `${BASE}/topics-visited`)

  // 7. Session meta
  console.log('\n── Session Metadata ──')
  await test('Update Session',
    `${BASE}/session`,
    { method: 'PUT', body: JSON.stringify({ streakDays: 3, lastVisit: new Date().toISOString() }) }
  )
  await test('Read Session', `${BASE}/session`)

  // 8. Full progress aggregate
  console.log('\n── Full Progress (Aggregate) ──')
  await test('Get Full Progress', `${BASE}/progress`)

  // 9. Stats aggregate
  console.log('\n── Statistics Dashboard ──')
  await test('Get Aggregated Stats', `${BASE}/stats`)

  // 10. Delete test
  console.log('\n── Delete Operations ──')
  if (q1?.id) {
    await test(`Delete Quiz Score #${q1.id}`,
      `${BASE}/quiz-scores/${q1.id}`,
      { method: 'DELETE' }
    )
  }
  await test('Quiz Scores After Delete', `${BASE}/quiz-scores`)

  // 11. Verify health after all operations
  console.log('\n── Final Health Check ──')
  await test('Health Check (Post-Tests)', `${BASE}/health`)

  console.log('\n══════════════════════════════════════════════')
  console.log('  All tests completed!')
  console.log('══════════════════════════════════════════════\n')
}

run()
