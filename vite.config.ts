// Membangun berkas sematan tunggal: dist/bitsi.js (+ salinan nama lama a11y-plus.js dan folder fonts/)
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, cpSync, mkdirSync, readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

const out = fileURLToPath(new URL('./dist', import.meta.url))
// Keluaran dibuat ASCII murni: karakter non-ASCII ditulis sebagai \uXXXX. Tanpa ini, situs/server yang tidak
// menyatakan charset=utf-8 membaca skrip sebagai Latin-1 dan tabel internal pustaka rusak ("is not iterable").
const asciiOnly: Plugin = {
  name: 'bitsi-ascii-only',
  generateBundle(_o, bundle) {
    for (const f of Object.values(bundle)) {
      if (f.type === 'chunk') f.code = f.code.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
    }
  },
}
const copyExtras: Plugin = {
  name: 'bitsi-copy-extras',
  closeBundle() {
    mkdirSync(out + '/fonts', { recursive: true })
    cpSync(fileURLToPath(new URL('./public/fonts', import.meta.url)), out + '/fonts', { recursive: true })
    copyFileSync(out + '/bitsi.js', out + '/a11y-plus.js')
  },
}

// Nomor versi ada di dua tempat; build digagalkan bila keduanya tidak sama atau bukan x.y.z.
const read = (p: string) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8')
const pkgVersion = JSON.parse(read('./package.json')).version as string
const widgetVersion = read('./src/widget/embed.ts').match(/VERSION = '([^']+)'/)?.[1]
if (widgetVersion !== pkgVersion || !/^\d+\.\d+\.\d+$/.test(pkgVersion)) {
  throw new Error(`Versi tidak valid: package.json=${pkgVersion}, embed.ts=${widgetVersion}. Keduanya harus sama dan berformat x.y.z.`)
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), asciiOnly, copyExtras],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  publicDir: false,
  build: {
    outDir: out,
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    lib: { entry: fileURLToPath(new URL('./src/widget/standalone.ts', import.meta.url)), name: 'BITSIBundle', formats: ['iife'], fileName: () => 'bitsi.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
