// Integrasi dengan situs tempat BITSI dipasang:
// 1) bahasa: mengikuti <html lang> secara langsung (situs SPA seperti Inertia/React berganti bahasa tanpa muat ulang)
//    dan memakai pengalih bahasa milik situs bila ada (keluhan "bahasa Inggris tidak mau aktif / situs gagal diterjemahkan");
// 2) widget lain: deteksi widget aksesibilitas lain agar bisa hidup berdampingan (keluhan "jika sudah ada widget lain").
import { cfg } from './config'
import { HOST_TAG } from './pageStyles'
import { ui } from './store'

const LANG_CODES = ['id', 'en']
const LINK_RE = /(?:\/(?:lang|locale|language|bahasa|lng)\/|[?&](?:lang|locale|hl|lng)=)(id|en)(?=$|[/?#&])/i

// ---------- bahasa ----------
function readHtmlLang() { ui.htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase() }

interface SiteLangLink { href: string; el: HTMLAnchorElement | null }
let siteLinks: Record<string, SiteLangLink> = {}

/** bahasa tujuan sebuah tautan, atau '' bila bukan pengalih bahasa.
 *  Tanpa atribut hreflang, pola alamat hanya dipercaya untuk tautan ke situs yang sama: banyak tautan ke situs
 *  lain memakai parameter serupa (mis. profil Google Scholar "?hl=id") dan bukan pengalih bahasa situs ini. */
function linkLang(a: HTMLAnchorElement): string {
  let c = (a.getAttribute('hreflang') || '').toLowerCase().split('-')[0] || ''
  if (!c && a.host === window.location.host) {
    const m = (a.getAttribute('href') || '').match(LINK_RE)
    if (m) c = m[1]!.toLowerCase()
  }
  return LANG_CODES.includes(c) ? c : ''
}

/** cari pengalih bahasa milik situs: konfigurasi, <link hreflang>, <a hreflang>, atau tautan /lang/en, ?lang=en */
export function detectSiteLanguages() {
  const found: Record<string, SiteLangLink> = {}
  const conf = cfg.siteLanguages
  if (conf && typeof conf === 'object') {
    for (const k of Object.keys(conf)) if (typeof conf[k] === 'string') found[k.toLowerCase()] = { href: conf[k]!, el: null }
  }
  document.querySelectorAll<HTMLLinkElement>('link[rel=alternate][hreflang]').forEach((l) => {
    const c = (l.hreflang || '').toLowerCase().split('-')[0]!
    if (LANG_CODES.includes(c) && !found[c]) found[c] = { href: l.href, el: null }
  })
  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    if (a.closest(HOST_TAG)) return
    const c = linkLang(a)
    if (c && (!found[c] || !found[c]!.el)) found[c] = { href: a.href, el: a }
  })
  siteLinks = found
  const map: Record<string, string> = {}
  for (const k of Object.keys(found)) map[k] = found[k]!.href
  ui.siteLangs = map
}

/** situs bisa berganti ke bahasa ini? (harus ada pengalih untuk bahasa tujuan) */
export function siteCanSwitchTo(code: string) { return !!siteLinks[code] }

/** pakai pengalih milik situs: klik tautannya (biar SPA menangani) atau buka alamatnya */
export function switchSiteLanguage(code: string): boolean {
  // situs SPA merender ulang pengalihnya; cari ulang agar yang diklik adalah tautan yang masih ada di halaman
  detectSiteLanguages()
  const l = siteLinks[code]
  if (!l) return false
  ui.langHint = code
  if (l.el && document.contains(l.el)) l.el.click()
  else window.location.assign(l.href)
  return true
}

let langObs: MutationObserver | null = null
export function watchSiteLanguage() {
  readHtmlLang()
  if (window.MutationObserver && !langObs) {
    langObs = new MutationObserver(() => { readHtmlLang(); ui.langHint = '' })
    langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  }
  // Situs yang berganti bahasa lewat SPA tetapi lupa memperbarui <html lang>:
  // klik pada pengalih bahasa situs dicatat sebagai petunjuk bahasa.
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a || a.closest(HOST_TAG)) return
    const c = linkLang(a)
    if (c) ui.langHint = c
  }, true)
  detectSiteLanguages()
  window.addEventListener('load', detectSiteLanguages)
  // SPA: tautan bisa dirender ulang
  window.setTimeout(detectSiteLanguages, 2000)
}

// ---------- widget lain ----------
const KNOWN: [string, string][] = [
  ['UserWay', '#userwayAccessibilityIcon,.uwy,[class*="userway"],script[src*="userway"]'],
  ['accessiBe', '#acsb-trigger,.acsb-trigger,script[src*="acsbapp"],script[src*="accessibe"]'],
  ['Sienna', 'script[src*="sienna"],[class*="sienna"],[id*="sienna"],.asw-menu-btn,.asw-container'],
  ['EqualWeb', '#INDmenu-btn,script[src*="equalweb"],script[src*="nagich"]'],
  ['AudioEye', 'script[src*="audioeye"],#ae_launcher'],
  ['Recite Me', 'script[src*="reciteme"],#reciteme-button'],
  ['UserWay/Level Access', 'script[src*="levelaccess"]'],
]
export function detectOtherWidgets() {
  const names: string[] = []
  for (const [n, sel] of KNOWN) {
    try { if (document.querySelector(sel)) names.push(n) } catch { /* selektor tidak didukung */ }
  }
  // tombol mengambang lain yang mengaku sebagai menu aksesibilitas
  if (document.body) {
    document.body.querySelectorAll<HTMLElement>('button,a,[role=button]').forEach((b) => {
      if (b.closest(HOST_TAG)) return
      const label = (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim()
      if (!/aksesib|accessib|disabilit/i.test(label) || label.length > 80) return
      let p: HTMLElement | null = b, fixed = false
      while (p && p !== document.body) { if (getComputedStyle(p).position === 'fixed') { fixed = true; break } p = p.parentElement }
      if (fixed && !names.length) names.push(label.slice(0, 40))
    })
  }
  ui.otherWidgets = [...new Set(names)]
  // filter warna pada <html> dari pihak lain (mis. mode gelap widget lain)
  const f = getComputedStyle(document.documentElement).filter
  ui.foreignFilter = !document.documentElement.classList.contains('ap-dark') && !!f && f !== 'none'
}
