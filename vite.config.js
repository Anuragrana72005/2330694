import { defineConfig, searchForWorkspaceRoot } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'logging_middleware': path.resolve(__dirname, '../logging_middleware')
    }
  },
  server: {
    port: 3000,
    fs: {
      allow: [
        // Allow Vite to serve files from the workspace root (one level up)
        searchForWorkspaceRoot(process.cwd()),
        '..'
      ]
    }
  }
})
