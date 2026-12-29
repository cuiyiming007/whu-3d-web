import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Keep the static data and the Wasm interface in sync with cached Pages assets.
const versions=Object.fromEntries(['campus.json','relief.bin','raster.wasm'].map(file=>[
  file,createHash('sha256').update(readFileSync('public/data/'+file)).digest('hex').slice(0,12),
]))

export default defineConfig({
  base: './',
  define: { 'import.meta.env.CAMPUS_VERSIONS': JSON.stringify(versions) },
  build: {
    target: 'es2022',
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
  },
})
