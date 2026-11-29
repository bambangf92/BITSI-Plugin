// Konfigurasi dari pemilik situs: window.A11yPlusConfig (nama lama dipertahankan agar situs lama tetap jalan).
export interface BitsiConfig {
  lang?: string
  glossary?: Record<string, string>
  longSentenceWords?: number
  messages?: Record<string, Record<string, string>>
  dyslexiaFontBase?: string
  fontUrl?: string
  /** false = BITSI tidak menyuntikkan CSS apa pun ke halaman (hanya menu yang tampil) */
  pageEffects?: boolean
  /** alamat pengalih bahasa milik situs, mis. { id: "/lang/id", en: "/lang/en" } */
  siteLanguages?: Record<string, string>
  /** cara membalik warna mode gelap: 'filter' (filter pada <html>) atau 'backdrop' (lapisan backdrop-filter) */
  darkMethod?: 'filter' | 'backdrop'
}

declare global {
  interface Window {
    A11yPlusConfig?: BitsiConfig
    BITSI?: unknown
    A11yPlus?: unknown
    __BITSI_LOADED__?: boolean
  }
}

export const cfg: BitsiConfig = (typeof window !== 'undefined' && window.A11yPlusConfig) || {}

const SAFE_URL = /^[\w\-./:%~]+$/

// Folder font: dari konfigurasi, atau folder "fonts/" di samping berkas skrip widget.
let scriptSrc = ''
export function captureScriptSrc(src: string) { scriptSrc = src || '' }
export function fontBase(): string {
  if (typeof cfg.dyslexiaFontBase === 'string' && SAFE_URL.test(cfg.dyslexiaFontBase)) return cfg.dyslexiaFontBase
  if (scriptSrc) return scriptSrc.replace(/[^/]*$/, '') + 'fonts/'
  return '/fonts/'
}
export function extraFontUrl(): string {
  return typeof cfg.fontUrl === 'string' && SAFE_URL.test(cfg.fontUrl) ? cfg.fontUrl : ''
}

export interface GlossaryEntry { term: string; def: string }
export const GLOSSARY: Record<string, GlossaryEntry> | null = (() => {
  const g = cfg.glossary
  if (!g || typeof g !== 'object') return null
  const keys = Object.keys(g).filter(t => typeof g[t] === 'string' && t.length >= 2 && t.length <= 60 && g[t]!.length > 0 && g[t]!.length <= 300).slice(0, 200)
  if (!keys.length) return null
  const out: Record<string, GlossaryEntry> = {}
  keys.forEach(t => { out[t.toLowerCase()] = { term: t, def: g[t]! } })
  return out
})()

export const LONG_WORDS: number = (() => {
  const lw = parseInt(String(cfg.longSentenceWords), 10)
  return lw >= 8 && lw <= 60 ? lw : 20
})()

export const PAGE_EFFECTS = cfg.pageEffects !== false
