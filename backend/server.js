// server.js – Express backend for TOC Smart Lab
// Serves API routes and the production frontend build

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import apiRouter from './routes.js'
import { getDb, closeDb } from './db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const PORT = Number(process.env.PORT) || 3001
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*'
const app = express()
app.set('trust proxy', 1)

// ── Middleware ──────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? '*' : CORS_ORIGIN.split(',').map((s) => s.trim()),
  })
)
app.use(express.json({ limit: '2mb' }))

// Request logging (development)
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`)
  }
  next()
})

// ── API Routes ─────────────────────────────────────────────────────────────

app.use('/api', apiRouter)

// 404 handler for unknown /api routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found', path: req.originalUrl })
})

// ── Serve production frontend build ────────────────────────────────────────

const distPath = join(__dirname, '..', 'frontend', 'dist')
const indexHtmlPath = join(distPath, 'index.html')

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
}

// SPA fallback — serve index.html for any non-API route when built
app.get('*', (req, res) => {
  if (fs.existsSync(indexHtmlPath)) {
    return res.sendFile(indexHtmlPath)
  }
  return res.status(200).json({
    service: 'TOC Smart Lab Backend API',
    status: 'running',
    health: '/api/health',
    note: 'Frontend build not found at frontend/dist. Run the frontend dev server or build frontend first.',
  })
})

// ── Initialize database and start server ───────────────────────────────────

getDb() // Initialize database and create tables

const server = app.listen(PORT, () => {
  console.log('')
  console.log('  ┌─────────────────────────────────────────────┐')
  console.log('  │                                             │')
  console.log('  │   🧪 TOC Smart Lab — Backend Server         │')
  console.log('  │                                             │')
  console.log(`  │   Local:  http://localhost:${PORT}/             │`)
  console.log(`  │   DB:     SQLite (${process.env.DB_PATH || './toc_smartlab.db'})   │`)
  console.log('  │   API:    /api/health                       │')
  console.log('  │                                             │')
  console.log('  └─────────────────────────────────────────────┘')
  console.log('')
})

// ── Graceful shutdown ──────────────────────────────────────────────────────

const shutdown = () => {
  console.log('\n[Server] Shutting down...')
  closeDb()
  server.close(() => {
    console.log('[Server] Closed.')
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
