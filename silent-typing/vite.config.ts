import { cpSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Serve MediaPipe's runtime from our own site instead of a third-party CDN.
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/wasm', { recursive: true })

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ''),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? '',
    ),
  },
})
