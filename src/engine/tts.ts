// Teks ke suara (Web Speech API). Sama dengan versi lama, ditambah: gambar di dalam pilihan teks
// dibacakan lewat teks alternatifnya ("Gambar: ...") (keluhan "gambar apakah bisa dibaca").
import { curLang, speechLang, tr } from './i18n'
import { HOST_TAG } from './pageStyles'
import { state, ui } from './store'

type Announce = (msg: string) => void
let announce: Announce = () => {}
export function setTtsAnnouncer(fn: Announce) { announce = fn }

const synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
export const ttsSupported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined'
let ttsQueue: string[] = [], ttsRun = 0

function pickVoice(): SpeechSynthesisVoice | null {
  if (!synth) return null
  const vs = synth.getVoices() || []
  const re = new RegExp('^' + curLang.value + '([-_]|$)', 'i')
  return vs.find(v => re.test(v.lang)) || null
}

/** teks dari sebuah fragmen; <img alt> diganti "Gambar: alt" agar isi gambar ikut dibacakan */
function textWithAlt(node: Node): string {
  const holder = document.createElement('div')
  holder.appendChild(node)
  holder.querySelectorAll(`script,style,noscript,[aria-hidden='true'],${HOST_TAG},.ap-guide,.ap-tip`).forEach(n => n.remove())
  holder.querySelectorAll('img,[role=img]').forEach((img) => {
    const alt = (img.getAttribute('alt') || img.getAttribute('aria-label') || '').trim()
    img.replaceWith(document.createTextNode(alt ? ` ${tr('Gambar')}: ${alt}. ` : ' '))
  })
  return (holder.textContent || '').replace(/\s+/g, ' ').trim()
}

function ttsText(): string {
  const sel = window.getSelection ? window.getSelection() : null
  if (sel && sel.rangeCount && String(sel).trim()) {
    const frag = document.createDocumentFragment()
    for (let i = 0; i < sel.rangeCount; i++) frag.appendChild(sel.getRangeAt(i).cloneContents())
    const t = textWithAlt(frag)
    return t || String(sel).trim()
  }
  const src = document.querySelector('main') || document.body
  return textWithAlt(src.cloneNode(true))
}
function ttsChunks(text: string) {
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text], out: string[] = []
  let cur = ''
  parts.forEach((p) => { if ((cur + p).length > 180 && cur) { out.push(cur.trim()); cur = p } else cur += p })
  if (cur.trim()) out.push(cur.trim())
  return out
}
function ttsNext(run: number) {
  if (run !== ttsRun || !synth) return
  if (!ttsQueue.length) { announce('Selesai membaca'); ui.ttsActive = false; ui.ttsPaused = false; return }
  const u = new SpeechSynthesisUtterance(ttsQueue.shift()!)
  const v = pickVoice()
  if (v) { u.voice = v; u.lang = v.lang } else u.lang = speechLang()
  u.rate = state.ttsRate
  let started = false
  u.onstart = () => { started = true }
  u.onend = () => { started = true; ttsNext(run) }
  u.onerror = (e) => {
    if (e && (e.error === 'canceled' || e.error === 'interrupted')) return
    announce('Teks ke suara gagal'); ui.ttsActive = false
    if (e && e.error === 'not-allowed') ui.voiceNote = NO_VOICE
  }
  synth.speak(u)
  // penjaga: status "membaca" tanpa suara yang benar-benar dimulai (UAT T01, Firefox tanpa suara terpasang)
  window.setTimeout(() => {
    if (run !== ttsRun || started || ui.ttsPaused || !ui.ttsActive) return
    synth.cancel(); ttsRun++; ttsQueue = []
    ui.ttsActive = false
    ui.voiceNote = NO_VOICE
    announce('Suara tidak dapat diputar')
  }, 5000)
}
const NO_VOICE = 'Peramban tidak menyediakan suara untuk dibacakan. Pasang suara bahasa di pengaturan Ucapan sistem operasi; di Firefox pastikan media.webspeech.synth.enabled bernilai true (about:config), lalu muat ulang halaman.'
/** daftar suara sering kosong sesaat setelah halaman dimuat (Firefox, Chrome): tunggu voiceschanged sebentar */
function waitVoices(ms = 1500): Promise<number> {
  if (!synth) return Promise.resolve(0)
  const n = (synth.getVoices() || []).length
  if (n) return Promise.resolve(n)
  return new Promise((res) => {
    const done = () => { synth.removeEventListener?.('voiceschanged', done); window.clearTimeout(t); res((synth.getVoices() || []).length) }
    const t = window.setTimeout(done, ms)
    synth.addEventListener?.('voiceschanged', done)
  })
}
export async function ttsStart() {
  if (!ttsSupported) { announce('Peramban ini tidak mendukung teks ke suara'); return }
  ttsStop(true)
  const text = ttsText()
  if (!text) { announce('Tidak ada teks untuk dibaca'); return }
  const run = ++ttsRun
  const nVoices = await waitVoices()
  if (run !== ttsRun) return
  ttsQueue = ttsChunks(text)
  ui.ttsPaused = false
  ui.voiceNote = !nVoices ? NO_VOICE : pickVoice() ? '' : 'Suara Bahasa Indonesia tidak ditemukan di perangkat ini; memakai suara bawaan.'
  announce('Mulai membaca')
  ui.ttsActive = true
  ttsNext(run)
}
export function ttsStop(silent = false) {
  ttsRun++; ttsQueue = []; ui.ttsPaused = false
  synth?.cancel()
  ui.ttsActive = false
  if (!silent) announce('Berhenti membaca')
}
export function ttsPauseToggle() {
  if (!synth) return
  if (ui.ttsPaused) { synth.resume(); ui.ttsPaused = false; announce('Lanjut membaca') }
  else { synth.pause(); ui.ttsPaused = true; announce('Dijeda') }
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => synth?.cancel())
