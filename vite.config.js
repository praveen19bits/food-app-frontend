import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const frontendRoot = fileURLToPath(new URL('.', import.meta.url))
  const env = loadEnv(mode, frontendRoot, '')
  const vitePort = Number(env.VITE_PORT ?? 5173)
  // Only used by the dev server proxy below; the production build talks to
  // the backend via VITE_API_BASE_URL instead (see src/services/api.js).
  const springBootPort = Number(env.SPRING_BOOT_PORT ?? 8080)

  return {
    plugins: [react()],

    resolve: {
      alias: {
        '@': path.resolve(frontendRoot, './src')
      }
    },

    server: {
      port: vitePort,
      strictPort: true,
      // Keeps local dev same-origin (browser sees only :vitePort), so no CORS
      // or cross-site cookie handling is needed when running against a
      // locally-running backend.
      proxy: {
        '/api': {
          target: `http://localhost:${springBootPort}`,
          changeOrigin: true,
          secure: false
        }
      }
    },

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      assetsDir: 'assets',
      sourcemap: false
    }
  }
})
