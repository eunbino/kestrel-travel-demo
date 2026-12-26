import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Deployed to GitHub Pages at https://eunbino.github.io/kestrel-travel-demo/
// Change `base` to '/' when serving from a custom domain or web root.
const base = '/kestrel-travel-demo/'

// The production enquiry backend (php/) and its docs are copied into dist/ so that
// the build output is a complete upload package for a PHP host.
function shipPhpBackend() {
  return {
    name: 'ship-php-backend',
    apply: 'build',
    closeBundle() {
      const root = process.cwd()
      const dist = resolve(root, 'dist')
      mkdirSync(resolve(dist, 'php'), { recursive: true })
      for (const f of ['send-inquiry.php']) {
        const src = resolve(root, 'php', f)
        if (existsSync(src)) cpSync(src, resolve(dist, 'php', f))
      }
      for (const f of ['.env.example', 'SETUP.md']) {
        const src = resolve(root, f)
        if (existsSync(src)) cpSync(src, resolve(dist, f))
      }
    }
  }
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), shipPhpBackend()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0
  }
})
