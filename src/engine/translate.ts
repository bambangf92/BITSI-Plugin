// Terjemahan ISI halaman.
// 1) Utama: penerjemah bawaan peramban (Translator API, Chrome/Edge desktop). Diproses DI PERANGKAT; teks tidak dikirim ke mana pun.
// 2) Cadangan: Google Translate, hanya setelah pengguna menyetujui (teks halaman dikirim ke server Google).
// Semua perubahan dapat dikembalikan ("Tampilkan teks asli"). Menu BITSI sendiri tidak ikut diterjemahkan mesin.
import { reactive } from 'vue'
import { cfg } from './config'
import { HOST_TAG } from './pageStyles'
import { siteCanSwitchTo } from './site'
import { state } from './store'

type Engine = '' | 'builtin' | 'google'
export const tx = reactive({
  active: '' as string,          // bahasa tujuan yang sedang tampil ('' = teks asli)
  engine: '' as Engine,
  busy: false,
  done: 0,
  total: 0,
  download: -1,                  // persen unduhan paket bahasa bawaan (-1 = tidak mengunduh)
  needGesture: false,            // paket bahasa perlu diunduh: butuh klik pengguna
  needConsent: false,            // peramban tanpa penerjemah bawaan: minta izin memakai Google
  googleFailed: false,           // skrip Google diblokir/gagal (pemblokir iklan, jaringan, atau CSP situs)
  error: '',
})

const CONSENT_KEY = 'a11yplus:gt-consent'
function googleConsent() { try { return localStorage.getItem(CONSENT_KEY) === '1' } catch { return false } }
function setGoogleConsent(v: boolean) { try { v ? localStorage.setItem(CONSENT_KEY, '1') : localStorage.removeItem(CONSENT_KEY) } catch { /* diblokir */ } }

// bahasa asli halaman (dibaca sekali saat BITSI dimuat, sebelum BITSI mengubah <html lang>)
let sourceLang = 'id'
export function captureSourceLang() {
  sourceLang = (document.documentElement.getAttribute('lang') || cfg.lang || 'id').toLowerCase().split('-')[0] || 'id'
}
export function pageSourceLang() { return sourceLang }

// ---------- penerjemah bawaan ----------
interface BuiltinTranslator { translate(s: string): Promise<string>; destroy?(): void }
interface TranslatorStatic {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<string>
  create(o: { sourceLanguage: string; targetLanguage: string; monitor?: (m: EventTarget) => void }): Promise<BuiltinTranslator>
}
function withTimeout<V>(p: Promise<V>, ms: number, fallback: V): Promise<V> {
  return Promise.race([p, new Promise<V>(r => setTimeout(() => r(fallback), ms))])
}
const T = (): TranslatorStatic | null => (typeof self !== 'undefined' && 'Translator' in self ? (self as unknown as { Translator: TranslatorStatic }).Translator : null)
export const builtinSupported = () => !!T()

const SKIP = `script,style,noscript,code,pre,textarea,svg,math,select,option,[translate=no],.notranslate,${HOST_TAG},.ap-guide,.ap-tip,[contenteditable=""],[contenteditable=true],[data-bitsi-ignore]`
const ATTRS = ['alt', 'title', 'placeholder', 'aria-label']
const origText = new Map<Text, { orig: string; set: string }>()
const origAttr = new Map<Element, Record<string, { orig: string; set: string }>>()
const cache = new Map<string, string>()   // kunci: tujuan + teks
let translator: BuiltinTranslator | null = null, translatorPair = ''
let obs: MutationObserver | null = null, obsTimer = 0, runId = 0
let htmlLangBefore: string | null = null

function hasLetters(s: string) { return /\p{L}/u.test(s) }
function collect(root: Node) {
  const texts: Text[] = [], els: Element[] = []
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(n) {
      if (n.nodeType === 1) {
        const e = n as Element
        if (e.matches(SKIP)) return NodeFilter.FILTER_REJECT
        if (ATTRS.some(a => e.hasAttribute(a))) els.push(e)
        return NodeFilter.FILTER_SKIP
      }
      const t = n as Text
      if (origText.has(t)) return NodeFilter.FILTER_SKIP
      return t.nodeValue && t.nodeValue.trim().length > 1 && hasLetters(t.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    },
  })
  let n: Node | null
  while ((n = w.nextNode())) texts.push(n as Text)
  return { texts, els }
}

async function translateUnits(units: string[], target: string, apply: (src: string, out: string) => void, my: number) {
  const todo = [...new Set(units)]
  tx.total += todo.length
  let i = 0
  const worker = async () => {
    while (i < todo.length && my === runId) {
      const s = todo[i++]!
      const key = target + '\u0000' + s
      let out = cache.get(key)
      if (out === undefined) {
        try { out = await translator!.translate(s) } catch { out = s }
        cache.set(key, out)
      }
      if (my === runId) apply(s, out)
      tx.done++
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()])
}

async function translateRoot(root: Node, target: string, my: number) {
  const { texts, els } = collect(root)
  const byText = new Map<string, Text[]>()
  for (const t of texts) {
    const core = t.nodeValue!.trim()
    if (!byText.has(core)) byText.set(core, [])
    byText.get(core)!.push(t)
  }
  const attrUnits: string[] = []
  for (const e of els) for (const a of ATTRS) { const v = e.getAttribute(a); if (v && hasLetters(v)) attrUnits.push(v) }
  await translateUnits([...byText.keys(), ...attrUnits], target, (src, out) => {
    for (const t of byText.get(src) || []) {
      if (!t.isConnected) continue
      const v = t.nodeValue || ''
      const next = v.replace(src, out)  // pertahankan spasi di awal/akhir
      origText.set(t, { orig: origText.get(t)?.orig ?? v, set: next })
      t.nodeValue = next
    }
    for (const e of els) for (const a of ATTRS) {
      if (e.getAttribute(a) !== src) continue
      const rec = origAttr.get(e) || {}
      rec[a] = { orig: rec[a]?.orig ?? src, set: out }
      origAttr.set(e, rec)
      e.setAttribute(a, out)
    }
  }, my)
}

function watchNewContent(target: string) {
  obs?.disconnect()
  obs = new MutationObserver((muts) => {
    if (!muts.some(m => [...m.addedNodes].some(n => !(n as Element).closest?.(HOST_TAG)))) return
    window.clearTimeout(obsTimer)
    obsTimer = window.setTimeout(() => { if (tx.active === target && tx.engine === 'builtin') void translateRoot(document.body, target, runId) }, 500)
  })
  obs.observe(document.body, { childList: true, subtree: true })
}

async function startBuiltin(target: string, fromGesture: boolean) {
  const Tr = T()!
  const pair = sourceLang + '>' + target
  if (!translator || translatorPair !== pair) {
    const av = await withTimeout(Tr.availability({ sourceLanguage: sourceLang, targetLanguage: target }), 6000, 'unavailable')
    if (av === 'unavailable') return false
    if ((av === 'downloadable' || av === 'downloading') && !fromGesture) { tx.needGesture = true; return true }
    tx.needGesture = false
    tx.error = ''
    translator?.destroy?.()
    translator = await Tr.create({
      sourceLanguage: sourceLang, targetLanguage: target,
      monitor(m) { m.addEventListener('downloadprogress', (e) => { tx.download = Math.round(((e as ProgressEvent).loaded || 0) * 100) }) },
    })
    tx.download = -1
    translatorPair = pair
  }
  const my = ++runId
  tx.busy = true; tx.done = 0; tx.total = 0; tx.engine = 'builtin'; tx.active = target; tx.error = ''
  if (htmlLangBefore === null) htmlLangBefore = document.documentElement.getAttribute('lang')
  document.documentElement.setAttribute('lang', target)
  await translateRoot(document.body, target, my)
  if (my === runId) { tx.busy = false; watchNewContent(target) }
  return true
}

// ---------- Google Translate (cadangan, dengan izin) ----------
function setGoogCookie(v: string | null) {
  const host = location.hostname, parts = host.split('.')
  const domains = ['', host, parts.length > 2 ? '.' + parts.slice(-2).join('.') : '.' + host]
  for (const d of domains) {
    const dom = d ? `;domain=${d}` : ''
    document.cookie = v ? `googtrans=${v};path=/${dom}` : `googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT${dom}`
  }
}
function hasGoogCookie() { return /(?:^|;\s*)googtrans=\/\w+\/\w+/.test(document.cookie) }
let googleLoaded = false
function loadGoogle() {
  if (googleLoaded) return
  googleLoaded = true
  const st = document.createElement('style')
  st.setAttribute('data-bitsi', 'google')
  st.textContent = '.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame{display:none !important}body{top:0 !important}.goog-text-highlight{background:none !important;box-shadow:none !important}'
  document.head.appendChild(st)
  const box = document.createElement('div'); box.id = 'bitsi-gt'; box.style.display = 'none'; box.setAttribute('aria-hidden', 'true')
  document.body.appendChild(box)
  ;(window as unknown as Record<string, unknown>).__bitsiGtInit = () => {
    const g = (window as unknown as { google?: { translate?: { TranslateElement: new (o: object, id: string) => unknown } } }).google
    if (g?.translate) new g.translate.TranslateElement({ pageLanguage: sourceLang, autoDisplay: false }, 'bitsi-gt')
  }
  const s = document.createElement('script')
  s.src = 'https://translate.google.com/translate_a/element.js?cb=__bitsiGtInit'
  s.onerror = () => googleFail()
  document.head.appendChild(s)
  // skrip termuat tetapi tidak bekerja (mis. iframe/permintaan lanjutan diblokir): anggap gagal setelah 12 detik
  const t0 = Date.now()
  const check = () => {
    if (!googleLoaded || tx.engine !== 'google') return
    const working = document.documentElement.classList.contains('translated-ltr') || document.documentElement.classList.contains('translated-rtl') || !!document.querySelector('.goog-te-combo')
    if (working) return
    if (Date.now() - t0 > 12000) googleFail(); else window.setTimeout(check, 1000)
  }
  window.setTimeout(check, 1000)
}
function googleFail() {
  googleLoaded = false
  document.querySelectorAll('script[src*="translate.google"],style[data-bitsi="google"],#bitsi-gt').forEach(n => n.remove())
  setGoogCookie(null)
  tx.engine = ''; tx.active = ''; tx.busy = false
  tx.googleFailed = true
  tx.error = 'Google Translate tidak dapat dimuat. Kemungkinan diblokir oleh pemblokir iklan/pelacak (mis. Brave Shields, uBlock), jaringan, atau kebijakan keamanan situs.'
}
/** buka halaman ini lewat layanan web Google Translate di tab baru (hanya untuk alamat publik) */
export function googleTabUrl(target: string): string {
  const h = location.hostname
  if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(h) || h.endsWith('.local') || location.protocol === 'file:') return ''
  return `https://translate.google.com/translate?sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(target)}&u=${encodeURIComponent(location.href)}`
}
export function retryGoogle() { tx.googleFailed = false; tx.error = ''; const t = wantedTarget(); if (t) startGoogle(t) }
function startGoogle(target: string) {
  setGoogCookie(`/${sourceLang}/${target}`)
  tx.engine = 'google'; tx.active = target; tx.error = ''; tx.googleFailed = false
  if (googleLoaded) { location.reload(); return }   // ganti bahasa tujuan: Google membaca ulang kuki
  loadGoogle()
}

// ---------- kendali ----------
/** kembalikan teks asli */
export function restorePage() {
  runId++
  obs?.disconnect(); obs = null
  for (const [t, r] of origText) if (t.isConnected && t.nodeValue === r.set) t.nodeValue = r.orig
  for (const [e, rec] of origAttr) for (const a of Object.keys(rec)) if (e.getAttribute(a) === rec[a]!.set) e.setAttribute(a, rec[a]!.orig)
  origText.clear(); origAttr.clear()
  if (htmlLangBefore !== null) { htmlLangBefore ? document.documentElement.setAttribute('lang', htmlLangBefore) : document.documentElement.removeAttribute('lang'); htmlLangBefore = null }
  const wasGoogle = tx.engine === 'google' && (googleLoaded || hasGoogCookie())
  tx.active = ''; tx.engine = ''; tx.busy = false; tx.done = 0; tx.total = 0; tx.needGesture = false; tx.needConsent = false; tx.googleFailed = false; tx.error = ''
  if (wasGoogle) { setGoogCookie(null); location.reload() }
}

/** tujuan terjemahan saat ini menurut pengaturan ('' = tidak menerjemahkan) */
export function wantedTarget(): string {
  const l = state.lang
  if (!state.translatePage || !l || l === 'auto' || l === sourceLang) return ''
  // situs punya versi bahasa sendiri: pakai pengalih milik situs, bukan terjemahan mesin
  if (state.syncSiteLang && siteCanSwitchTo(l)) return ''
  return l
}

/** selaraskan halaman dengan pengaturan. fromGesture=true bila dipicu klik pengguna (boleh mengunduh paket bahasa). */
export async function syncTranslation(fromGesture = false) {
  const target = wantedTarget()
  if (!target) { if (tx.active || tx.needGesture || tx.needConsent) restorePage(); return }
  if (tx.active === target && !tx.needGesture) return
  if (tx.active && tx.active !== target && tx.engine === 'builtin') restorePageKeepGoogle()
  if (builtinSupported()) {
    try {
      if (await startBuiltin(target, fromGesture)) return
    } catch (e) {
      tx.busy = false; tx.download = -1
      // Paket bahasa belum siap (mis. layanan unduh peramban baru berjalan): coba lagi dengan klik, jangan langsung ke Google
      const av = await withTimeout(T()!.availability({ sourceLanguage: sourceLang, targetLanguage: target }).catch(() => 'unavailable'), 6000, 'unavailable')
      if (av !== 'unavailable') {
        tx.needGesture = true
        tx.error = 'Paket bahasa belum siap di perangkat ini. Tekan "Terjemahkan halaman" untuk mencoba lagi.'
        return
      }
      tx.error = 'Penerjemah bawaan tidak mendukung pasangan bahasa ini.'
      void e
    }
  }
  if (googleConsent()) startGoogle(target)
  else tx.needConsent = true
}
function restorePageKeepGoogle() {
  runId++
  for (const [t, r] of origText) if (t.isConnected && t.nodeValue === r.set) t.nodeValue = r.orig
  for (const [e, rec] of origAttr) for (const a of Object.keys(rec)) if (e.getAttribute(a) === rec[a]!.set) e.setAttribute(a, rec[a]!.orig)
  origText.clear(); origAttr.clear()
}

export function acceptGoogle() { setGoogleConsent(true); tx.needConsent = false; const t = wantedTarget(); if (t) startGoogle(t) }
export function declineGoogle() { tx.needConsent = false; state.translatePage = false }
export function revokeGoogle() { setGoogleConsent(false) }

/** dipanggil sekali saat BITSI dimuat: lanjutkan terjemahan dari halaman sebelumnya */
export function initTranslation() {
  captureSourceLang()
  const target = wantedTarget()
  if (!target) { if (hasGoogCookie()) setGoogCookie(null); return }
  if (hasGoogCookie() && googleConsent()) { tx.engine = 'google'; tx.active = target; loadGoogle(); return }
  void syncTranslation(false)
}
