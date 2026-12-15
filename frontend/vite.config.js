import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.VITE_PORT) || 5173
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:3001'

  return {
    plugins: [react()],
    server: {
      port,
      // Proxy /api requests to the Express backend during development
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
