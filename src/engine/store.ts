import { reactive } from 'vue'

export type ReadingGuide = 'off' | 'ruler' | 'mask'
export type FabPos = 'auto' | 'br' | 'bl' | 'tr' | 'tl'

export interface State {
  fontScale: number
  textSpacing: boolean
  dyslexiaFont: boolean
  highContrast: boolean
  dark: boolean
  reduceMotion: boolean
  bigTargets: boolean
  lang: string
  hlHeadings: boolean
  hlLinks: boolean
  cursorSize: number
  cursorColor: string
  fabPos: FabPos
  colorFilter: string
  saturation: string
  simpleView: boolean
  longSentences: boolean
  glossary: boolean
  ttsRate: number
  readingGuide: ReadingGuide
  guideHeight: number
  /** baru: ikut mengganti bahasa situs lewat pengalih bahasa milik situs */
  syncSiteLang: boolean
  /** baru: terjemahkan isi halaman (penerjemah bawaan peramban, atau Google dengan izin) bila situs tidak punya versi bahasa lain */
  translatePage: boolean
  profile: string
  customProfile: Partial<State> | null
}

export const STORE_KEY = 'a11yplus:v1'
export const CUSTOM_KEY = 'a11yplus:custom'

export const DEFAULTS: State = {
  fontScale: 100,
  textSpacing: false,
  dyslexiaFont: false,
  highContrast: false,
  dark: false,
  reduceMotion: false,
  bigTargets: false,
  lang: 'auto',
  hlHeadings: false,
  hlLinks: false,
  cursorSize: 0,
  cursorColor: 'black',
  fabPos: 'bl',
  colorFilter: 'none',
  saturation: 'normal',
  simpleView: false,
  longSentences: false,
  glossary: false,
  ttsRate: 1,
  readingGuide: 'off',
  guideHeight: 48,
  syncSiteLang: true,
  translatePage: true,
  profile: '',
  customProfile: null,
}

// Profil preset: hanya kunci yang disebut yang diubah; sisanya kembali ke bawaan.
export const PROFILES: Record<string, { n: string; s: Partial<State> }> = {
  lowvision: { n: 'Penglihatan rendah', s: { fontScale: 150, highContrast: true, bigTargets: true, hlLinks: true, cursorSize: 48 } },
  dyslexia: { n: 'Disleksia', s: { dyslexiaFont: true, textSpacing: true, fontScale: 110, readingGuide: 'ruler' } },
  focus: { n: 'Fokus baca (ADHD)', s: { reduceMotion: true, textSpacing: true, fontScale: 110, readingGuide: 'mask' } },
  sensory: { n: 'Sensitif gerak dan cahaya', s: { reduceMotion: true, dark: true, saturation: 'low' } },
  simple: { n: 'Bahasa sederhana (literasi rendah)', s: { simpleView: true, longSentences: true, glossary: true, fontScale: 120, textSpacing: true, readingGuide: 'ruler' } },
  calm: { n: 'Disabilitas kognitif', s: { reduceMotion: true, saturation: 'low', textSpacing: true, simpleView: true, glossary: true, fontScale: 110 } },
  motor: { n: 'Motorik / tremor tangan', s: { bigTargets: true, fontScale: 110 } },
  senior: { n: 'Lansia', s: { fontScale: 130, bigTargets: true, textSpacing: true, cursorSize: 48 } },
  colorblind: { n: 'Buta warna merah-hijau', s: { colorFilter: 'deuteranopia' } },
}

// ---------- penyimpanan (aman bila localStorage diblokir) ----------
function load(): Partial<State> | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const o = JSON.parse(raw) as Record<string, unknown>
    // buang kunci dari versi lama yang fiturnya sudah dihapus
    for (const k of Object.keys(o)) if (!(k in DEFAULTS)) delete o[k]
    return o as Partial<State>
  } catch { return null }
}
function loadCustom(): Partial<State> | null {
  try { const r = window.localStorage.getItem(CUSTOM_KEY); return r ? JSON.parse(r) : null } catch { return null }
}
export function storeCustom(c: Partial<State>) {
  try { window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(c)) } catch { /* diblokir */ }
}

function mm(q: string) { try { return !!window.matchMedia && window.matchMedia(q).matches } catch { return false } }

// Preferensi sistem: kontras lebih dan kurangi gerak. Mode gelap OS (keputusan 2026-11-25) sengaja TIDAK diikuti.
// Kurangi gerak kembali diikuti mulai 1.0.1 (keputusan 2026-11-29, UAT 26.02 dan 29.01): menyangkut keamanan
// pengguna yang peka terhadap gerak, menggantikan keputusan 2026-11-26.
export function systemDefaults(): State {
  const s = { ...DEFAULTS }
  if (mm('(prefers-contrast: more)')) s.highContrast = true
  if (mm('(prefers-reduced-motion: reduce)')) s.reduceMotion = true
  return s
}

// Reset: kembali ke bawaan perangkat (sama dengan kunjungan pertama), profil pribadi dan bahasa dipertahankan.
export function resetState(cur: State): State {
  return { ...systemDefaults(), customProfile: cur.customProfile, lang: cur.lang, syncSiteLang: cur.syncSiteLang, translatePage: cur.translatePage }
}

const saved = load()
export const state = reactive<State>({ ...DEFAULTS, ...(saved || systemDefaults()) })
state.customProfile = loadCustom() || state.customProfile || null

export function save() {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(snapshot())) } catch { /* diblokir */ }
}
export function snapshot(): State {
  return JSON.parse(JSON.stringify(state))
}
/** ganti seluruh isi state tanpa mengganti objek reaktifnya */
export function replaceState(next: State) {
  (Object.keys(DEFAULTS) as (keyof State)[]).forEach((k) => { (state as Record<string, unknown>)[k] = next[k] })
}

/** status antarmuka yang tidak disimpan */
export const ui = reactive({
  open: false,
  /** catatan "mengikuti preferensi perangkat": hanya bila preferensi perangkat benar-benar mengubah sesuatu */
  fromSystem: !saved && !!(state.reduceMotion || state.highContrast),
  effScale: 100,
  status: '',
  pos: 'bl' as Exclude<FabPos, 'auto'>,
  off: 0,
  ttsActive: false,
  ttsPaused: false,
  voiceNote: '',
  simpleSummary: '',
  otherWidgets: [] as string[],
  foreignFilter: false,
  siteLangs: {} as Record<string, string>,
  htmlLang: '',
  langHint: '',
  /** waktu terakhir daftar pilihan ditutup (Escape untuk menutup daftar tidak boleh ikut menutup panel) */
  selectClosedAt: 0,
  selectOpen: false,
})
