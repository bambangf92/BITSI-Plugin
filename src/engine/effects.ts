// Penerapan state ke HALAMAN situs (dipindah dari a11y-plus.js dengan perilaku sama).
import { GLOSSARY, LONG_WORDS, PAGE_EFFECTS, type GlossaryEntry } from './config'
import { curLang, trn } from './i18n'
import { HOST_TAG, syncPageStyles, type DarkMethod } from './pageStyles'
import { state, ui } from './store'

const root = document.documentElement
let hostEl: HTMLElement | null = null
export function setHost(h: HTMLElement | null) { hostEl = h }
function inWidget(n: Node | null | undefined) { return !!(hostEl && n && (hostEl === n || hostEl.contains(n))) }

export let darkMethod: DarkMethod = 'filter'
export function setDarkMethod(m: DarkMethod) { darkMethod = m }

// ---------- kontras tinggi: tandai lapisan dekoratif & gradien ----------
let contrastSig: boolean | null = null
function markDecorative(on: boolean) {
  document.querySelectorAll('[data-ap-skip],[data-ap-ng]').forEach((n) => { n.removeAttribute('data-ap-skip'); n.removeAttribute('data-ap-ng') })
  if (!on || !document.body) return
  document.body.querySelectorAll('*').forEach((e) => {
    if (inWidget(e) || e.tagName.toLowerCase() === HOST_TAG) return
    const cs = getComputedStyle(e)
    // hanya elemen yang SENDIRI menyetel pointer-events:none (lapisan hiasan). Nilai warisan diabaikan:
    // daftar pilihan menu memasang pointer-events:none pada <body> selama terbuka, dan kalau ikut dihitung
    // seluruh halaman ditandai hiasan sehingga kontras tinggi lepas (teks putih di atas latar putih).
    const parentPE = e.parentElement ? getComputedStyle(e.parentElement).pointerEvents : 'auto'
    if (cs.pointerEvents === 'none' && parentPE !== 'none') e.setAttribute('data-ap-skip', '')
    const ng: string[] = []
    const clip = (cs as unknown as Record<string, string>).webkitBackgroundClip || cs.backgroundClip
    if (cs.backgroundImage.includes('gradient(') && clip !== 'text' && (e.textContent || '').trim()) ng.push('self')
    for (const p of ['before', 'after']) {
      const ps = getComputedStyle(e, '::' + p)
      if (ps.content !== 'none' && ps.backgroundImage.includes('gradient(')) ng.push(p)
    }
    if (ng.length) e.setAttribute('data-ap-ng', ng.join(' '))
  })
}
function applyContrastMarks() {
  if (!document.body || contrastSig === !!state.highContrast) return
  contrastSig = !!state.highContrast
  markDecorative(contrastSig)
  if (contrastSig) window.setTimeout(() => { if (state.highContrast) markDecorative(true) }, 1500)
}

// ---------- mode gelap: gambar latar CSS ikut dibalik ulang (keluhan "gambar berubah") ----------
let darkSig: boolean | null = null, darkLayer: HTMLDivElement | null = null
function markBgImages(on: boolean) {
  document.querySelectorAll('[data-bitsi-bg]').forEach(n => n.removeAttribute('data-bitsi-bg'))
  if (!on || !document.body) return
  document.body.querySelectorAll('*').forEach((e) => {
    if (inWidget(e) || e.closest('[data-bitsi-bg],.ap-guide,.ap-tip')) return
    const bi = getComputedStyle(e).backgroundImage
    if (bi && bi.includes('url(')) e.setAttribute('data-bitsi-bg', '')
  })
}
function applyDark() {
  const on = !!state.dark && !state.highContrast
  root.classList.toggle('ap-dark', on)
  if (darkMethod === 'backdrop') {
    if (on && !darkLayer && document.body) {
      darkLayer = document.createElement('div')
      darkLayer.className = 'ap-dark-layer'; darkLayer.setAttribute('aria-hidden', 'true')
      document.body.appendChild(darkLayer)
    } else if (!on && darkLayer) { darkLayer.remove(); darkLayer = null }
  }
  if (darkSig !== on) {
    darkSig = on
    markBgImages(on)
    if (on) window.setTimeout(() => { if (root.classList.contains('ap-dark')) markBgImages(true) }, 1500)
  }
}

// ---------- posisi tombol menu (hindari tabrakan dengan elemen fixed situs) ----------
function fabObstacles() {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight, out: DOMRect[] = []
  if (!document.body) return out
  document.body.querySelectorAll('*').forEach((e) => {
    if (inWidget(e) || e.closest(`${HOST_TAG},.ap-guide,.ap-tip,.ap-dark-layer`)) return
    const st = getComputedStyle(e)
    if (st.position !== 'fixed' && st.position !== 'sticky') return
    if (st.pointerEvents === 'none' || st.visibility === 'hidden' || st.display === 'none' || parseFloat(st.opacity) < 0.05) return
    const r = e.getBoundingClientRect()
    if (!r.width || !r.height) return
    if (r.width >= vw * 0.9 && r.height >= vh * 0.5) return
    out.push(r)
  })
  return out
}
function fabRect(pos: string, off = 0) {
  const m = 16, sz = 56, vw = document.documentElement.clientWidth, vh = window.innerHeight
  const l = (pos === 'bl' || pos === 'tl') ? m : vw - m - sz, t = (pos === 'tr' || pos === 'tl') ? m : vh - m - sz - off
  return { l, t, r: l + sz, b: t + sz }
}
function fabHits(rc: { l: number; t: number; r: number; b: number }, obs: DOMRect[]) {
  for (const o of obs) if (o.left < rc.r && o.right > rc.l && o.top < rc.b && o.bottom > rc.t) return o
  return null
}
/** jarak geser ke atas agar tombol di pojok bawah berada di atas elemen fixed situs di pojok yang sama; 0 bila tidak perlu */
function stackAbove(pos: string, obs: DOMRect[]) {
  let off = 0, tries = 0, hit = fabHits(fabRect(pos, 0), obs)
  while (hit && tries++ < 4) {
    if (hit.top < window.innerHeight / 2) return 0
    off = Math.max(off, window.innerHeight - hit.top + 12 - 16)
    hit = fabHits(fabRect(pos, off), obs)
  }
  return hit ? 0 : Math.round(off)
}
const FAB_INTERACTIVE ='a[href],button,input,select,textarea,summary,label,[role=button],[role=link],[tabindex]:not([tabindex="-1"])'
/** jarak geser ke bawah agar tombol di posisi atas tidak menutupi elemen yang dapat diklik milik situs */
function topClearance(pos: string) {
  const rc = fabRect(pos), limit = window.innerHeight / 3
  let off = 0
  for (let i = 0; i < 4; i++) {
    const t = rc.t + off, hits = new Set<Element>()
    for (const x of [rc.l + 4, (rc.l + rc.r) / 2, rc.r - 4]) for (const y of [t + 4, t + 28, t + 52]) {
      for (const e of document.elementsFromPoint(x, y)) {
        if (inWidget(e) || e.closest(`${HOST_TAG},.ap-guide,.ap-tip,.ap-dark-layer,.ap-cf-layer,[data-ap]`)) continue
        const it = e.closest(FAB_INTERACTIVE)
        if (it) hits.add(it)
      }
    }
    if (!hits.size) break
    const next = Math.max(...[...hits].map(h => h.getBoundingClientRect().bottom)) + 8 - rc.t
    if (next <= off || next > limit) break
    off = next
  }
  return Math.round(off)
}
let fabScrollBound = false, fabRaf = 0
function onFabScroll() {
  if (fabRaf) return
  fabRaf = window.requestAnimationFrame(() => { fabRaf = 0; placeFab() })
}
function bindFabScroll(on: boolean) {
  if (on === fabScrollBound) return
  fabScrollBound = on
  if (on) window.addEventListener('scroll', onFabScroll, { passive: true })
  else window.removeEventListener('scroll', onFabScroll)
}
export function placeFab() {
  let pos = state.fabPos as string, off = 0
  if (pos !== 'br' && pos !== 'bl' && pos !== 'tr' && pos !== 'tl') {
    const obs = fabObstacles(), order = ['br', 'bl', 'tr', 'tl']
    let pick: string | null = null
    for (const o of order) if (!fabHits(fabRect(o), obs)) { pick = o; break }
    if (!pick) { pick = 'br'; off = stackAbove('br', obs) }
    pos = pick
  } else if (pos === 'bl' || pos === 'br') {
    // posisi bawah yang dipilih (termasuk bawaan kiri bawah): bila pojok itu sudah dipakai tombol mengambang situs,
    // mis. widget aksesibilitas lain, tombol BITSI naik tepat di atasnya agar keduanya dapat diklik (temuan uji 3 Des 2026, P1)
    off = stackAbove(pos, fabObstacles())
  }
  // posisi atas yang dipilih pengguna: jangan menutupi logo/tautan situs di bawah tombol (temuan UAT F02,
  // 2026-11-30: di layar 320 px tombol kiri atas menutupi logo beranda). Dihitung ulang saat menggulir,
  // sehingga tombol kembali ke pojok begitu logo tergulir ke luar layar.
  const topPick = (pos === 'tl' || pos === 'tr') && state.fabPos === pos
  if (topPick) off = topClearance(pos)
  bindFabScroll(topPick)
  ui.pos = pos as typeof ui.pos
  ui.off = off
  root.classList.toggle('ap-pos-bl', pos === 'bl')
  root.classList.toggle('ap-pos-tl', pos === 'tl')
}

// ---------- kursor besar ----------
let cursorStyleEl: HTMLStyleElement | null = null
function cursorSvg(size: number, color: string) {
  const fill = color === 'white' ? '#fff' : color === 'yellow' ? '#ffe600' : '#000'
  const stroke = color === 'black' ? '#fff' : '#000'
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 24 24'><path d='M3 2 L3 19 L7.5 14.8 L10.4 21.4 L13 20.2 L10.2 13.7 L16.5 13.7 Z' fill='${fill}' stroke='${stroke}' stroke-width='1.6' stroke-linejoin='round'/></svg>`
  return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")'
}
function applyCursor() {
  const size = PAGE_EFFECTS ? state.cursorSize : 0
  root.classList.toggle('ap-cursor', size > 0)
  if (!size) { if (cursorStyleEl) { cursorStyleEl.remove(); cursorStyleEl = null } return }
  if (!cursorStyleEl) {
    cursorStyleEl = document.createElement('style')
    cursorStyleEl.setAttribute('data-bitsi', 'cursor')
    document.head.appendChild(cursorStyleEl)
  }
  const hotX = Math.round(size * 3 / 24), hotY = Math.round(size * 2 / 24)
  const arrow = cursorSvg(size, state.cursorColor)
  const link = cursorSvg(size, state.cursorColor === 'yellow' ? 'white' : 'yellow')
  cursorStyleEl.textContent =
    `html.ap-cursor,html.ap-cursor *{cursor:${arrow} ${hotX} ${hotY},auto !important}\n` +
    `html.ap-cursor :is(a,button,[role=button],select,summary,label,input[type=checkbox],input[type=radio]){cursor:${link} ${hotX} ${hotY},pointer !important}\n` +
    'html.ap-cursor :is(input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,[contenteditable=true]){cursor:text !important}'
}

// ---------- skala teks dengan penjaga gulir mendatar ----------
// Pembesaran dilakukan dua lapis:
//  1) font-size % pada <html>: membesarkan teks ber-rem/em (cepat, tanpa menyentuh elemen);
//  2) teks berukuran tetap (px, mis. tabel `font-size:15px`) tidak ikut membesar oleh langkah 1, jadi
//     elemen yang ukurannya tidak berubah diberi font-size (dan line-height px) inline yang diperbesar.
//     Nilai inline asli disimpan agar bisa dikembalikan persis saat skala kembali 100% atau Reset.
const FS_SKIP = 'script,style,noscript,template,svg *,br,iframe,img,video,canvas,.ap-guide,.ap-guide *,.ap-tip,[data-bitsi-ignore],[data-bitsi-ignore] *'
const fsOrig = new Map<HTMLElement, { fs: string; fsP: string; lh: string; lhP: string }>()
function restorePxScale() {
  fsOrig.forEach((o, e) => {
    if (o.fs) e.style.setProperty('font-size', o.fs, o.fsP); else e.style.removeProperty('font-size')
    if (o.lh) e.style.setProperty('line-height', o.lh, o.lhP); else e.style.removeProperty('line-height')
    e.removeAttribute('data-ap-fs')
  })
  fsOrig.clear()
}
function pxTargets(): HTMLElement[] {
  if (!document.body) return []
  return [...document.body.querySelectorAll<HTMLElement>('*')].filter(e => !inWidget(e) && e.tagName.toLowerCase() !== HOST_TAG && !e.matches(FS_SKIP))
}
function scalePx(eff: number, base: Map<HTMLElement, [number, number]>) {
  if (eff <= 100) return
  const k = eff / 100, todo: [HTMLElement, number, number][] = []
  // ukur dulu semuanya (tanpa menulis), baru tulis sekaligus: hindari layout berulang
  base.forEach(([fs0, lh0], e) => {
    if (!e.isConnected || fs0 < 1) return
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize)
    if (fs < fs0 * k * 0.97) todo.push([e, fs0, lh0 > 0 && Math.abs(parseFloat(cs.lineHeight) - lh0) < 0.5 ? lh0 : 0])
  })
  for (const [e, fs0, lh0] of todo) {
    fsOrig.set(e, { fs: e.style.getPropertyValue('font-size'), fsP: e.style.getPropertyPriority('font-size'), lh: e.style.getPropertyValue('line-height'), lhP: e.style.getPropertyPriority('line-height') })
    e.style.setProperty('font-size', (fs0 * k).toFixed(2) + 'px', 'important')
    // line-height px yang tidak ikut membesar membuat baris bertumpuk
    // tanpa !important: gaya inline tetap mengalahkan CSS situs biasa, tetapi pengguna, ekstensi peramban,
    // dan Spasi teks BITSI masih dapat menimpanya (WCAG 1.4.12, axe avoid-inline-spacing; temuan uji 3 Des 2026, P2)
    if (lh0) e.style.setProperty('line-height', (lh0 * k).toFixed(2) + 'px')
    e.setAttribute('data-ap-fs', '')
  }
}
// Transisi situs (mis. `transition: all` pada tombol dan menu) membuat ukuran terhitung masih "bergerak"
// saat diukur: ukuran lama ikut dianggap ukuran 100% lalu dikalikan lagi, sehingga huruf membesar berlipat
// dan penjaga gulir mendatar menjatuhkan skala ke 100% (temuan UAT 29/11, U01). Selama mengukur dan menulis
// ukuran, transisi halaman dimatikan sementara; tag ini dicabut lagi di akhir applyFontScale.
let fsFreeze: HTMLStyleElement | null = null
function freezeTransitions() {
  if (fsFreeze) return
  fsFreeze = document.createElement('style')
  fsFreeze.setAttribute('data-bitsi-tmp', 'font-scale')
  fsFreeze.textContent = '*,*::before,*::after{transition:none !important}'
  ;(document.head || root).appendChild(fsFreeze)
  void root.offsetWidth
}
function unfreezeTransitions() {
  if (!fsFreeze) return
  // hitung ulang gaya dulu dengan transisi mati, agar mencabut tag ini tidak memicu animasi ukuran
  void root.scrollWidth
  fsFreeze.remove()
  fsFreeze = null
}
let fsObs: MutationObserver | null = null, fsTimer = 0, fsBusy = false
export function applyFontScale() {
  const want = PAGE_EFFECTS ? state.fontScale : 100
  let eff = want
  fsBusy = true
  freezeTransitions()
  restorePxScale()
  root.style.fontSize = ''
  if (want > 100) {
    const base = Math.max(window.innerWidth || 0, root.scrollWidth)
    // ukuran asli setiap elemen pada 100%
    const orig = new Map<HTMLElement, [number, number]>()
    for (const e of pxTargets()) { const cs = getComputedStyle(e); orig.set(e, [parseFloat(cs.fontSize), cs.lineHeight.endsWith('px') ? parseFloat(cs.lineHeight) : 0]) }
    const scaleTo = (v: number) => { restorePxScale(); root.style.fontSize = v === 100 ? '' : v + '%'; scalePx(v, orig) }
    scaleTo(eff)
    // penjaga: jangan sampai halaman bergulir mendatar
    while (eff > 100 && root.scrollWidth > base + 2) { eff -= 10; scaleTo(eff) }
  }
  unfreezeTransitions()
  ui.effScale = eff
  // konten yang muncul belakangan (SPA, muat lambat) ikut diperbesar
  if (want > 100 && !fsObs && window.MutationObserver && document.body) {
    fsObs = new MutationObserver((muts) => {
      if (fsBusy || !muts.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !inWidget(n)))) return
      window.clearTimeout(fsTimer); fsTimer = window.setTimeout(applyFontScale, 300)
    })
    fsObs.observe(document.body, { childList: true, subtree: true })
  } else if (want <= 100 && fsObs) { fsObs.disconnect(); fsObs = null }
  // mutasi akibat tulisan kita sendiri diabaikan (dikirim sebagai microtask)
  queueMicrotask(() => { fsBusy = false })
}

// ---------- penggaris / masker baca ----------
let guide: { wrap: HTMLDivElement; top: HTMLDivElement; bot: HTMLDivElement; band: HTMLDivElement } | null = null
let guideY = Math.round((window.innerHeight || 600) / 2), guideRaf = 0, guideBound = false
function ensureGuide() {
  if (guide || !document.body) return
  const mk = (c: string) => { const d = document.createElement('div'); d.className = c; return d }
  guide = { wrap: mk('ap-guide'), top: mk('ap-g-top'), bot: mk('ap-g-bot'), band: mk('ap-g-band') }
  guide.wrap.setAttribute('aria-hidden', 'true')
  guide.wrap.append(guide.top, guide.bot, guide.band)
  document.body.appendChild(guide.wrap)
}
function drawGuide() {
  guideRaf = 0
  if (!guide) return
  const h = state.guideHeight, vh = window.innerHeight || 600
  const y = Math.max(h / 2, Math.min(vh - h / 2, guideY))
  guide.band.style.top = (y - h / 2) + 'px'
  guide.band.style.height = h + 'px'
  guide.top.style.height = (y - h / 2) + 'px'
  guide.bot.style.top = (y + h / 2) + 'px'
}
export function scheduleGuide() { if (!guideRaf) guideRaf = window.requestAnimationFrame(drawGuide) }
function onGuidePointer(e: PointerEvent) { guideY = e.clientY; scheduleGuide() }
function onGuideFocus(e: FocusEvent) {
  const t = e.target as HTMLElement | null
  if (!t || !t.getBoundingClientRect || inWidget(t)) return
  const r = t.getBoundingClientRect()
  if (r.height && r.bottom > 0 && r.top < window.innerHeight) { guideY = r.top + r.height / 2; scheduleGuide() }
}
function onGuideKey(e: KeyboardEvent) {
  if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
  const t = e.target as HTMLElement | null
  if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return
  e.preventDefault()
  guideY += (e.key === 'ArrowDown' ? 1 : -1) * Math.max(24, state.guideHeight / 2)
  scheduleGuide()
}
function applyGuide() {
  const mode = PAGE_EFFECTS ? state.readingGuide : 'off'
  if (mode !== 'ruler' && mode !== 'mask') {
    if (guide) guide.wrap.hidden = true
    if (guideBound) {
      document.removeEventListener('pointermove', onGuidePointer)
      document.removeEventListener('pointerdown', onGuidePointer)
      document.removeEventListener('focusin', onGuideFocus)
      document.removeEventListener('keydown', onGuideKey)
      window.removeEventListener('resize', scheduleGuide)
      guideBound = false
    }
    return
  }
  ensureGuide()
  if (!guide) return
  guide.wrap.hidden = false
  guide.wrap.setAttribute('data-mode', mode)
  if (!guideBound) {
    document.addEventListener('pointermove', onGuidePointer, { passive: true })
    document.addEventListener('pointerdown', onGuidePointer, { passive: true })
    document.addEventListener('focusin', onGuideFocus)
    document.addEventListener('keydown', onGuideKey)
    window.addEventListener('resize', scheduleGuide)
    guideBound = true
  }
  drawGuide()
}

// ---------- bahasa sederhana: kalimat panjang & glosarium ----------
let longCount = 0, termCount = 0, simpleSig = '', termTip: HTMLDivElement | null = null, termActive: HTMLElement | null = null
function contentRoot(): HTMLElement { return (document.querySelector('main') as HTMLElement) || document.body }
function clearLong() {
  document.querySelectorAll('.ap-long').forEach((n) => {
    n.classList.remove('ap-long'); n.removeAttribute('data-ap-words')
    if (!n.getAttribute('class')) n.removeAttribute('class')
  })
  longCount = 0
}
function scanLong() {
  clearLong()
  contentRoot().querySelectorAll('p,li,td,dd,blockquote').forEach((b) => {
    if (inWidget(b) || b.closest('.ap-tip') || b.querySelector('p,li,td,dd,blockquote')) return
    const text = (b.textContent || '').replace(/\s+/g, ' ').trim()
    if (!text) return
    const sents = text.match(/[^.!?]+[.!?]*/g) || [text]
    let max = 0
    sents.forEach((s) => { const n = s.trim().split(/\s+/).filter(Boolean).length; if (n > max) max = n })
    if (max > LONG_WORDS) { b.classList.add('ap-long'); b.setAttribute('data-ap-words', String(max)); longCount++ }
  })
}
function ensureTip() {
  if (termTip || !document.body) return
  termTip = document.createElement('div')
  termTip.id = 'ap-tip'; termTip.className = 'ap-tip'; termTip.setAttribute('role', 'status')
  termTip.setAttribute('lang', curLang.value); termTip.setAttribute('translate', 'no'); termTip.hidden = true
  document.body.appendChild(termTip)
}
export function hideTip() {
  if (termTip) termTip.hidden = true
  if (termActive) { termActive.setAttribute('aria-expanded', 'false'); termActive = null }
}
function toggleTip(b: HTMLElement) {
  ensureTip()
  if (!termTip) return
  if (termActive === b) { hideTip(); return }
  hideTip()
  termActive = b; b.setAttribute('aria-expanded', 'true')
  const r = b.getBoundingClientRect(), vw = window.innerWidth || 800, vh = window.innerHeight || 600
  const tip = termTip
  tip.style.left = Math.max(8, Math.min(r.left, vw - 340)) + 'px'
  tip.style.top = Math.max(8, Math.min(r.bottom + 6, vh - 120)) + 'px'
  tip.hidden = false
  const msg = b.textContent + ': ' + b.getAttribute('data-ap-def')
  window.setTimeout(() => {
    tip.textContent = msg
    const tw = tip.offsetWidth, th = tip.offsetHeight
    tip.style.left = Math.max(8, Math.min(r.left, vw - tw - 8)) + 'px'
    tip.style.top = Math.max(8, Math.min(r.bottom + 6, vh - th - 8)) + 'px'
  }, 30)
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && termActive) hideTip() })
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement | null
  if (termActive && t && t.closest && !t.closest('.ap-term,.ap-tip')) hideTip()
})
function mkTerm(text: string, entry: GlossaryEntry) {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'ap-term'; b.setAttribute('tabindex', '0'); b.textContent = text
  b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ap-tip')
  b.setAttribute('data-ap-def', entry.def)
  b.addEventListener('click', (e) => { e.preventDefault(); toggleTip(b) })
  return b
}
function unmarkTerms() {
  const parents: Node[] = []
  document.querySelectorAll('.ap-term').forEach((b) => {
    const p = b.parentNode
    if (!p) return
    p.replaceChild(document.createTextNode(b.textContent || ''), b)
    if (!parents.includes(p)) parents.push(p)
  })
  parents.forEach(p => p.normalize())
  termCount = 0
}
function markTerms() {
  unmarkTerms()
  const G = GLOSSARY
  if (!G) return
  const terms = Object.keys(G).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  let re: RegExp
  try { re = new RegExp('(^|[^\\p{L}\\p{N}])(' + terms.join('|') + ')(?![\\p{L}\\p{N}])', 'giu') } catch { return }
  const used: Record<string, boolean> = {}, nodes: Text[] = []
  const walker = document.createTreeWalker(contentRoot(), NodeFilter.SHOW_TEXT, {
    acceptNode(t) {
      const p = t.parentNode as HTMLElement | null
      if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|BUTTON|SELECT|OPTION|CODE|PRE|A|H1|H2|H3|H4|H5|H6)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT
      if (inWidget(p) || (p.closest && p.closest('.ap-term,.ap-tip,a,button,[contenteditable],table,aside,nav,figure,[role=note],[role=navigation],[role=complementary],[data-bitsi-ignore]'))) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  let n: Node | null
  while ((n = walker.nextNode())) nodes.push(n as Text)
  nodes.forEach((tn) => {
    const text = tn.nodeValue || ''
    let m: RegExpExecArray | null, last = 0, frag: DocumentFragment | null = null
    re.lastIndex = 0
    while ((m = re.exec(text))) {
      const key = m[2]!.toLowerCase()
      if (used[key] || !G[key]) continue
      used[key] = true
      const start = m.index + m[1]!.length
      frag = frag || document.createDocumentFragment()
      frag.appendChild(document.createTextNode(text.slice(last, start)))
      frag.appendChild(mkTerm(text.substr(start, m[2]!.length), G[key]!))
      last = start + m[2]!.length; termCount++
    }
    if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); tn.parentNode!.replaceChild(frag, tn) }
  })
}
export function simpleSummary() {
  const p: string[] = []
  if (state.longSentences) p.push(trn('{n} paragraf berisi kalimat lebih dari {m} kata', longCount, { n: longCount, m: LONG_WORDS }))
  if (state.glossary && GLOSSARY) p.push(trn('{n} istilah diberi penjelasan', termCount, { n: termCount }))
  return p.join('; ')
}
let simpleObs: MutationObserver | null = null, rescanTimer = 0, lastRescan = 0
function pauseSimpleObs() { simpleObs?.disconnect() }
function resumeSimpleObs() { if (simpleObs && document.body) simpleObs.observe(document.body, { childList: true, subtree: true }) }
function runSimpleScan() {
  pauseSimpleObs()
  if (state.longSentences && PAGE_EFFECTS) scanLong(); else clearLong()
  if (state.glossary && GLOSSARY && PAGE_EFFECTS) markTerms(); else { unmarkTerms(); hideTip() }
  ui.simpleSummary = simpleSummary()
  resumeSimpleObs()
}
function scheduleRescan() {
  if (rescanTimer) return
  const wait = Math.max(500, 1000 - (Date.now() - lastRescan))
  rescanTimer = window.setTimeout(() => { rescanTimer = 0; lastRescan = Date.now(); hideTip(); runSimpleScan() }, wait)
}
function simpleMutationRelevant(muts: MutationRecord[]) {
  return muts.some((m) => {
    const t = m.target as HTMLElement
    if (inWidget(t) || (t.closest && t.closest('.ap-tip,.ap-guide'))) return false
    return Array.prototype.some.call(m.addedNodes, (n: Node) => {
      if (n.nodeType !== 1) return false
      if ((n as HTMLElement).classList?.contains('ap-term')) return false
      return (n.textContent || '').length > 40
    })
  })
}
function applySimple() {
  root.classList.toggle('ap-simple', !!state.simpleView && PAGE_EFFECTS)
  if (!document.body) return
  const want = !!(state.longSentences || (state.glossary && GLOSSARY))
  if (want && !simpleObs && window.MutationObserver) simpleObs = new MutationObserver((muts) => { if (simpleMutationRelevant(muts)) scheduleRescan() })
  const sig = [state.longSentences, state.glossary].join()
  if (sig !== simpleSig) { simpleSig = sig; runSimpleScan() } else ui.simpleSummary = simpleSummary()
  if (!want && simpleObs) { simpleObs.disconnect(); simpleObs = null }
}
/** setelah bahasa menu berganti, ringkasan ikut diterjemahkan */
export function refreshSimpleSummary() { ui.simpleSummary = simpleSummary() }

// ---------- koreksi buta warna & saturasi (pada anak <body> selain widget) ----------
const CVD_SIM: Record<string, number[][]> = {
  protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
  deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
  tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
}
const CVD_SHIFT: Record<string, number[][]> = {
  protanopia: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]],
  deuteranopia: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]],
  tritanopia: [[1, 0, 0.7], [0, 1, 0.7], [0, 0, 0]],
}
function correctionMatrix(type: string) {
  const S = CVD_SIM[type]!, H = CVD_SHIFT[type]!, m: number[][] = []
  for (let i = 0; i < 3; i++) {
    m[i] = []
    for (let j = 0; j < 3; j++) {
      let e = 0
      for (let k = 0; k < 3; k++) e += H[i]![k]! * ((k === j ? 1 : 0) - S[k]![j]!)
      m[i]![j] = (i === j ? 1 : 0) + e
    }
  }
  return m
}
let svgReady = false
function invert3(m: number[][]): number[][] {
  const [a, b, c] = m[0]!, [d, e, f] = m[1]!, [g, h, i] = m[2]!
  const A = e! * i! - f! * h!, B = -(d! * i! - f! * g!), C = d! * h! - e! * g!
  const det = a! * A + b! * B + c! * C
  if (Math.abs(det) < 1e-9) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  return [
    [A / det, -(b! * i! - c! * h!) / det, (b! * f! - c! * e!) / det],
    [B / det, (a! * i! - c! * g!) / det, -(a! * f! - c! * d!) / det],
    [C / det, -(a! * h! - b! * g!) / det, (a! * e! - b! * d!) / det],
  ]
}
function ensureFilters() {
  if (svgReady || !document.body) return
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0')
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false')
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
  const add = (id: string, m: number[][]) => {
    const vals: (string | number)[] = []
    for (let r = 0; r < 3; r++) vals.push(m[r]![0]!.toFixed(4), m[r]![1]!.toFixed(4), m[r]![2]!.toFixed(4), 0, 0)
    vals.push(0, 0, 0, 1, 0)
    const f = document.createElementNS(NS, 'filter')
    f.setAttribute('id', id)
    f.setAttribute('color-interpolation-filters', 'sRGB')
    const fm = document.createElementNS(NS, 'feColorMatrix')
    fm.setAttribute('type', 'matrix'); fm.setAttribute('values', vals.join(' '))
    f.appendChild(fm); svg.appendChild(f)
  }
  Object.keys(CVD_SIM).forEach((type) => {
    const m = correctionMatrix(type)
    add('ap-cvd-' + type, m)
    // kebalikannya: dipakai pada menu BITSI saat filter dipasang di <html> (Safari/Firefox), agar warna menu tetap asli
    add('ap-cvd-inv-' + type, invert3(m))
  })
  svg.setAttribute('data-ap', '')
  document.body.appendChild(svg)
  // url(#...) dari dalam Shadow DOM dicari di dalam shadow root; filter kebalikan untuk menu disalin ke sana
  // (rujukan yang tidak ditemukan membuat elemen tidak digambar sama sekali di Firefox)
  const sr = hostEl?.shadowRoot
  if (sr) {
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.querySelectorAll('filter:not([id^="ap-cvd-inv-"])').forEach(n => n.remove())
    sr.appendChild(copy)
  }
  svgReady = true
}
const SATURATION: Record<string, string> = { low: 'saturate(0.4)', gray: 'grayscale(1)', high: 'saturate(2)' }
// Filter warna dipasang sebagai LAPISAN backdrop-filter (seperti mode gelap), bukan `filter` pada anak <body>:
// `filter` pada kontainer menjadikannya blok acuan, sehingga navbar/tombol position:fixed milik situs ikut tergulir.
// Filter SVG (koreksi buta warna) di backdrop-filter hanya terbukti di Chromium; peramban lain memakai cara lama.
const BACKDROP_OK = typeof CSS !== 'undefined' && (CSS.supports('backdrop-filter', 'grayscale(1)') || CSS.supports('-webkit-backdrop-filter', 'grayscale(1)'))
const CHROMIUM = typeof navigator !== 'undefined' && (!!(navigator as Navigator & { userAgentData?: unknown }).userAgentData || /Chrome\//.test(navigator.userAgent))
let cfLayer: HTMLDivElement | null = null, cfCounter = ''
const INV = 'invert(1) hue-rotate(180deg)'
// kebalikan saturasi (saturate(a) lalu saturate(1/a) = identitas sebelum pemotongan gamut; tanpa warna tidak dapat dibalik)
const SAT_INV: Record<string, string> = { low: 'saturate(2.5)', high: 'saturate(0.5)' }
// Tiga tempat filter warna, dipilih per bagian:
//  - lapisan backdrop-filter: saturasi di semua peramban yang mendukung backdrop-filter, dan koreksi buta warna
//    (filter SVG) di Chromium. Tidak menyentuh kontainer situs dan tidak mengenai menu.
//  - filter pada <html>: koreksi buta warna di Safari/Firefox (backdrop-filter SVG tidak digambar di sana).
//    Elemen akar tidak menjadi blok acuan, jadi elemen fixed situs tetap menempel. Menu BITSI diberi filter
//    kebalikan (matriks invers). Bila mode gelap metode filter aktif, pembalik warnanya digabung di filter yang sama.
//  - saturasi di peramban tanpa backdrop-filter ikut filter <html> (kebalikannya hanya mendekati).
// Firefox tidak menggambar filter SVG url(#...) pada elemen <html> (juga tidak di backdrop-filter), padahal
// menggambarnya pada elemen biasa (temuan UAT F01, 2026-11-30: bagan identik dengan Normal). Di Firefox koreksi
// dipasang pada kontainer teratas situs. Kontainer yang memuat elemen position:fixed tidak difilter (filter
// menjadikannya blok acuan sehingga navbar fixed ikut tergulir); anak-anaknya yang difilter satu per satu.
const GECKO = typeof navigator !== 'undefined' && /Firefox\//.test(navigator.userAgent)
const CF_SKIP = `${HOST_TAG},[data-ap],.ap-guide,.ap-tip,.ap-dark-layer,script,style,link,meta,template,noscript`
let cfRootsOn = false, cfMo: MutationObserver | null = null, cfTimer = 0
function markCfRoots() {
  document.querySelectorAll('[data-ap-cf]').forEach(n => n.removeAttribute('data-ap-cf'))
  if (!cfRootsOn || !document.body) return
  const fixed = [...document.body.querySelectorAll<HTMLElement>('*')].filter(e => !e.matches(CF_SKIP) && getComputedStyle(e).position === 'fixed')
  const walk = (el: Element) => {
    for (const c of Array.from(el.children)) {
      if (c.matches(CF_SKIP)) continue
      if (fixed.some(f => f !== c && c.contains(f))) walk(c)
      else c.setAttribute('data-ap-cf', '')
    }
  }
  walk(document.body)
}
function syncCfRoots(on: boolean) {
  cfRootsOn = on
  markCfRoots()
  if (on && !cfMo && document.body) {
    // halaman SPA mengganti isi: pilih ulang kontainer (perubahan atribut kita sendiri tidak memicu childList)
    cfMo = new MutationObserver(() => { window.clearTimeout(cfTimer); cfTimer = window.setTimeout(markCfRoots, 250) })
    cfMo.observe(document.body, { childList: true, subtree: true })
  } else if (!on && cfMo) { cfMo.disconnect(); cfMo = null; window.clearTimeout(cfTimer) }
}

function applyColorFilter(): boolean {
  cfCounter = ''
  if (!document.body) return false
  const svg = PAGE_EFFECTS && state.colorFilter && state.colorFilter !== 'none' && !!CVD_SIM[state.colorFilter]
  const sat = PAGE_EFFECTS ? SATURATION[state.saturation] : undefined
  if (svg) ensureFilters()
  const url = svg ? `url(#ap-cvd-${state.colorFilter})` : ''
  const svgLayer = svg && BACKDROP_OK && CHROMIUM
  const svgRoots = !!svg && !svgLayer && GECKO
  if (svgRoots) root.style.setProperty('--ap-cvd-filter', url)
  else root.style.removeProperty('--ap-cvd-filter')
  syncCfRoots(svgRoots)
  const satLayer = !!sat && BACKDROP_OK
  const layerParts = [svgLayer ? url : '', satLayer ? sat! : ''].filter(Boolean)
  const htmlParts: { f: string; inv: string }[] = []
  if (svg && !svgLayer && !svgRoots) htmlParts.push({ f: url, inv: `url(#ap-cvd-inv-${state.colorFilter})` })
  if (sat && !satLayer) htmlParts.push({ f: sat, inv: SAT_INV[state.saturation] || '' })
  const darkHtml = PAGE_EFFECTS && darkMethod === 'filter' && !!state.dark && !state.highContrast
  // urutan sama dengan Chromium (lapisan warna di bawah lapisan gelap): koreksi warna dulu, lalu pembalik gelap
  if (htmlParts.length && darkHtml) htmlParts.push({ f: INV, inv: INV })
  const on = !!(svg || sat)
  if (on) root.style.setProperty('--ap-body-filter', [url, sat].filter(Boolean).join(' '))
  else root.style.removeProperty('--ap-body-filter')
  root.classList.remove('ap-cf')
  if (htmlParts.length) {
    root.style.filter = htmlParts.map(x => x.f).join(' ')
    // menu: kebalikan setiap bagian dalam urutan terbalik
    cfCounter = htmlParts.map(x => x.inv).filter(Boolean).reverse().join(' ')
  } else root.style.removeProperty('filter')
  if (layerParts.length) {
    if (!cfLayer) {
      cfLayer = document.createElement('div')
      cfLayer.className = 'ap-cf-layer'; cfLayer.setAttribute('aria-hidden', 'true'); cfLayer.setAttribute('data-ap', '')
      document.body.appendChild(cfLayer)
    }
    const f = layerParts.join(' ')
    cfLayer.style.setProperty('backdrop-filter', f); cfLayer.style.setProperty('-webkit-backdrop-filter', f)
  } else if (cfLayer) { cfLayer.remove(); cfLayer = null }
  return on
}

/** filter kebalikan untuk menu BITSI (tombol, panel, daftar pilihan, tooltip) saat <html> diberi filter */
function applyCounter() {
  if (!hostEl) return
  const darkHtml = PAGE_EFFECTS && darkMethod === 'filter' && !!state.dark && !state.highContrast
  const v = cfCounter || (darkHtml ? INV : '')
  if (v) hostEl.style.setProperty('--bitsi-counter', v)
  else hostEl.style.removeProperty('--bitsi-counter')
}

// ---------- terapkan semua ----------
export function apply() {
  const fx = PAGE_EFFECTS
  const darkOn = fx && !!state.dark && !state.highContrast
  root.classList.toggle('ap-text-spacing', fx && !!state.textSpacing)
  root.classList.toggle('ap-dys', fx && !!state.dyslexiaFont)
  root.classList.toggle('ap-scaled', fx && state.fontScale > 100)
  root.classList.toggle('ap-contrast', fx && !!state.highContrast)
  root.classList.toggle('ap-motion', fx && !!state.reduceMotion)
  root.classList.toggle('ap-targets', fx && !!state.bigTargets)
  root.classList.toggle('ap-hl-links', fx && !!state.hlLinks)
  root.classList.toggle('ap-hl-heads', fx && !!state.hlHeadings)
  const cfOn = applyColorFilter()
  syncPageStyles({
    spacing: fx && state.textSpacing,
    wrap: fx && (state.textSpacing || state.dyslexiaFont || state.fontScale > 100),
    dys: fx && state.dyslexiaFont,
    contrast: fx && state.highContrast,
    dark: darkOn,
    motion: fx && state.reduceMotion,
    targets: fx && state.bigTargets,
    hlLinks: fx && state.hlLinks,
    hlHeads: fx && state.hlHeadings,
    guide: fx && (state.readingGuide === 'ruler' || state.readingGuide === 'mask'),
    cf: cfOn,
    simple: fx && state.simpleView,
    long: fx && state.longSentences,
    term: fx && state.glossary && !!GLOSSARY,
  }, darkMethod)
  if (fx) applyDark(); else root.classList.remove('ap-dark')
  applyCounter()
  applyCursor()
  if (fx) applyContrastMarks()
  placeFab()
  applyGuide()
  applySimple()
  applyFontScale()
}

/** cabut semua jejak BITSI dari halaman (BITSI.destroy) */
export function teardownPage() {
  ;['ap-text-spacing', 'ap-dys', 'ap-scaled', 'ap-contrast', 'ap-dark', 'ap-motion', 'ap-targets', 'ap-hl-links', 'ap-hl-heads', 'ap-cf', 'ap-simple', 'ap-cursor', 'ap-pos-bl', 'ap-pos-tl'].forEach(c => root.classList.remove(c))
  root.style.removeProperty('--ap-body-filter'); root.style.removeProperty('filter'); root.style.fontSize = ''
  hostEl?.style.removeProperty('--bitsi-counter')
  clearLong(); unmarkTerms(); hideTip(); termTip?.remove(); termTip = null
  simpleObs?.disconnect(); simpleObs = null
  fsObs?.disconnect(); fsObs = null; restorePxScale()
  if (guideBound) {
    document.removeEventListener('pointermove', onGuidePointer)
    document.removeEventListener('pointerdown', onGuidePointer)
    document.removeEventListener('focusin', onGuideFocus)
    document.removeEventListener('keydown', onGuideKey)
    window.removeEventListener('resize', scheduleGuide)
    guideBound = false
  }
  guide?.wrap.remove(); guide = null
  darkLayer?.remove(); darkLayer = null
  cfLayer?.remove(); cfLayer = null
  syncCfRoots(false); root.style.removeProperty('--ap-cvd-filter')
  bindFabScroll(false)
  cursorStyleEl?.remove(); cursorStyleEl = null
  document.querySelectorAll('[data-ap-skip],[data-ap-ng],[data-bitsi-bg]').forEach((n) => { n.removeAttribute('data-ap-skip'); n.removeAttribute('data-ap-ng'); n.removeAttribute('data-bitsi-bg') })
  document.querySelectorAll('svg[data-ap]').forEach(n => n.remove()); svgReady = false
}
