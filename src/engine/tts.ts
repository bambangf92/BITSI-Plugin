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
  u.onend = () => ttsNext(run)
  u.onerror = (e) => {
    if (e && (e.error === 'canceled' || e.error === 'interrupted')) return
    announce('Teks ke suara gagal'); ui.ttsActive = false
  }
  synth.speak(u)
}
export function ttsStart() {
  if (!ttsSupported) { announce('Peramban ini tidak mendukung teks ke suara'); return }
  ttsStop(true)
  const text = ttsText()
  if (!text) { announce('Tidak ada teks untuk dibaca'); return }
  ttsQueue = ttsChunks(text)
  ui.ttsPaused = false
  ui.voiceNote = pickVoice() ? '' : 'Suara Bahasa Indonesia tidak ditemukan di perangkat ini; memakai suara bawaan.'
  announce('Mulai membaca')
  ui.ttsActive = true
  ttsNext(++ttsRun)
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
