// Titik masuk BITSI: dipakai oleh berkas sematan bitsi.js (IIFE).
// Menu dirender di dalam Shadow DOM sehingga CSS situs tidak merusak menu, dan CSS menu tidak bocor ke situs.
import { createApp, type App } from 'vue'
import { captureScriptSrc, cfg } from '@/engine/config'
import { apply, applyFontScale, placeFab, setDarkMethod, setHost, teardownPage } from '@/engine/effects'
import { set as setKey, applyProfile, resetAll, setLang } from '@/engine/actions'
import { tr, trf } from '@/engine/i18n'
import { HOST_TAG, removeAllPageStyles, type DarkMethod } from '@/engine/pageStyles'
import { detectOtherWidgets, watchSiteLanguage } from '@/engine/site'
import { initTranslation, restorePage } from '@/engine/translate'
import { DEFAULTS, snapshot, state, type State } from '@/engine/store'
import widgetCss from './widget.css?inline'
import BitsiWidget from './BitsiWidget.vue'

// Semantic Versioning (x.y.z). Harus sama dengan "version" di package.json plugin; build gagal bila berbeda.
export const VERSION = '1.0.3'

// harus dibaca saat skrip sedang dievaluasi (untuk mencari folder fonts/ di samping berkas skrip)
captureScriptSrc((document.currentScript as HTMLScriptElement | null)?.src || '')

/** Tailwind v4 memakai @property yang tidak berlaku di dalam Shadow DOM; nilainya dipasang sebagai cadangan.
 *  Satuan rem diubah ke px agar pembesaran teks halaman (font-size pada <html>) tidak ikut memperbesar menu. */
export function shadowCss(css: string): string {
  const props: string[] = []
  css = css.replace(/@property\s+(--[\w-]+)\s*\{([^}]*)\}/g, (_m, name: string, body: string) => {
    const iv = body.match(/initial-value\s*:\s*([^;]+);?/)
    if (iv) props.push(`${name}:${iv[1]!.trim()}`)
    return ''
  })
  css = css.replace(/(-?\d*\.?\d+)rem\b/g, (_m, n: string) => `${+(parseFloat(n) * 16).toFixed(4)}px`)
  if (props.length) css += `\n@layer base{:host,*,::before,::after,::backdrop{${props.join(';')}}}`
  return css
}

export interface BitsiApi {
  getState(): State
  set(k: string, v: unknown): void
  applyProfile(id: string): void
  reset(): void
  destroy(): void
  version: string
  __bitsi: true
}

let app: App | null = null
let hostEl: HTMLElement | null = null

// Penanda klaim: dipasang saat skrip dievaluasi agar skrip BITSI lain (termasuk a11y-plus.js lama, yang
// berhenti bila window.A11yPlus sudah ada) yang dimuat sesudahnya tidak ikut membuat menu kedua.
const CLAIM = { __bitsiClaim: true }
export function claimBitsi(): boolean {
  if (window.__BITSI_LOADED__ || (window.A11yPlus && window.A11yPlus !== CLAIM)) return false
  window.A11yPlus = CLAIM
  return true
}

export function mountBitsi(): BitsiApi | null {
  // cegah dimuat dua kali (mis. situs memasang skrip BITSI dua kali, atau masih ada a11y-plus.js lama)
  if (window.__BITSI_LOADED__ || (window.A11yPlus && window.A11yPlus !== CLAIM)) {
    console.warn('[BITSI] widget sudah dimuat di halaman ini; muatan kedua diabaikan.')
    return null
  }
  window.__BITSI_LOADED__ = true

  const method: DarkMethod | undefined = cfg.darkMethod
  // Mode gelap bawaan: lapisan backdrop-filter (tidak memfilter <html>, sehingga elemen fixed dan menu tidak ikut terbalik;
  // pada uji Safari frame terburuknya 18 ms vs 28 ms). Peramban tanpa dukungan backdrop-filter memakai filter <html>.
  const supportsBackdrop = typeof CSS !== 'undefined' && (CSS.supports('backdrop-filter', 'invert(1)') || CSS.supports('-webkit-backdrop-filter', 'invert(1)'))
  setDarkMethod(method === 'filter' || method === 'backdrop' ? method : supportsBackdrop ? 'backdrop' : 'filter')

  const host = document.createElement(HOST_TAG)
  host.setAttribute('translate', 'no')
  host.className = 'notranslate'
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = shadowCss(widgetCss)
  shadow.appendChild(style)
  const mountPoint = document.createElement('div')
  shadow.appendChild(mountPoint)

  // Menu ditaruh sebagai elemen pertama <body> (tab-stop pertama), tetapi SETELAH tautan lompat milik situs bila ada.
  // Tautan lompat sering dibungkus elemen kecil (mis. Drupal: <div id="skip-link"><a href="#main-content">),
  // jadi pembungkus yang hanya berisi tautan lompat juga dikenali (temuan uji 3 Des 2026, P7).
  const isSkip = (a: Element) => a.tagName === 'A' && /^#/.test(a.getAttribute('href') || '') &&
    /(lompat|loncat|lewati|skip|jump)/i.test((a.textContent || '') + ' ' + a.className + ' ' + (a.getAttribute('aria-label') || ''))
  const kids = document.body.children
  let after: Element | null = null
  for (let i = 0; i < kids.length && i < 6; i++) {
    const k = kids[i]!
    if (isSkip(k)) after = k
    else if (k.querySelectorAll('a,button,input,select,textarea,[tabindex]').length <= 3 && [...k.querySelectorAll('a[href^="#"]')].some(isSkip)) after = k
  }
  document.body.insertBefore(host, after ? after.nextSibling : document.body.firstChild)
  hostEl = host
  setHost(host)

  app = createApp(BitsiWidget, { host })
  app.config.globalProperties.$t = tr
  app.config.globalProperties.$tf = trf
  app.mount(mountPoint)

  apply()
  watchSiteLanguage()
  initTranslation()
  detectOtherWidgets()
  const onResize = () => { if (state.fontScale > 100) applyFontScale(); placeFab() }
  window.addEventListener('resize', onResize)
  window.addEventListener('load', () => { placeFab(); detectOtherWidgets() })
  // tombol obrolan/widget milik situs sering muncul belakangan
  for (const t of [1500, 4500, 9000]) window.setTimeout(() => { placeFab(); detectOtherWidgets() }, t)

  const api: BitsiApi = {
    getState: () => snapshot(),
    set: (k, v) => {
      if (!(k in DEFAULTS)) return
      if (k === 'lang') setLang(String(v))
      else setKey(k as keyof State, v as never)
    },
    applyProfile: (id) => applyProfile(id),
    reset: () => resetAll(),
    // cabut BITSI sepenuhnya: menu, semua CSS halaman, dan semua penanda (pengaturan tersimpan tidak dihapus)
    destroy: () => {
      window.removeEventListener('resize', onResize)
      restorePage()
      app?.unmount(); app = null
      hostEl?.remove(); hostEl = null; setHost(null)
      teardownPage()
      removeAllPageStyles()
      window.__BITSI_LOADED__ = false
      delete window.BITSI; delete window.A11yPlus
    },
    version: VERSION,
    __bitsi: true,
  }
  window.BITSI = window.A11yPlus = api
  return api
}
