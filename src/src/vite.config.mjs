import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Empty module stub for Node.js built-ins that get pulled into the renderer
// bundle by libraries like @xenova/transformers. These modules are not available
// in Electron's renderer process (contextIsolation: true), so we replace them
// with empty objects. The libraries have browser fallbacks for when these fail.
const nodeEmptyPath = path.resolve(__dirname, 'shims/node-empty.mjs')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './', // Use relative paths for file:// protocol in Electron
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      // Stub Node.js built-ins for the renderer process
      "fs": nodeEmptyPath,
      "path": nodeEmptyPath,
      "child_process": nodeEmptyPath,
      "https": nodeEmptyPath,
      "http": nodeEmptyPath,
      "crypto": nodeEmptyPath,
      "os": nodeEmptyPath,
      "stream": nodeEmptyPath,
      "util": nodeEmptyPath,
      "zlib": nodeEmptyPath,
    },
  },
  server: {
    port: 5174,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      external: [
        'electron',
        'tar',
        'unzipper',
        '@aws-sdk/client-s3'
      ]
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
  }
})
