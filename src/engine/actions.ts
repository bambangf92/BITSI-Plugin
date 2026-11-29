// Aksi pengguna (dipanggil dari komponen menu dan API window.BITSI). Perilaku sama dengan versi lama.
import { apply, refreshSimpleSummary, scheduleGuide } from './effects'
import { LANGS, curLang, tr, trf } from './i18n'
import { siteCanSwitchTo, switchSiteLanguage } from './site'
import { PROFILES, DEFAULTS, resetState, replaceState, save, state, storeCustom, ui, type State } from './store'
import { setTtsAnnouncer } from './tts'
import { syncTranslation } from './translate'

let announceTimer = 0
export function announce(msg: string) {
  ui.status = ''
  const out = tr(msg)
  window.clearTimeout(announceTimer)
  announceTimer = window.setTimeout(() => { ui.status = out }, 30)
}
setTtsAnnouncer(announce)

export function set<K extends keyof State>(key: K, val: State[K], announceText?: string) {
  state[key] = val
  if (key !== 'profile' && key !== 'lang') state.profile = ''
  ui.fromSystem = false
  save()
  apply()
  if (key === 'guideHeight') scheduleGuide()
  if (announceText) announce(announceText)
}

/** sakelar kartu: umumkan "{label} aktif/nonaktif" */
export function toggle(key: keyof State, label: string, on: boolean) {
  set(key, on as never, trf(on ? '{label} aktif' : '{label} nonaktif', { label: tr(label) }))
}

export function applyProfile(id: string) {
  const p = id === 'custom' ? state.customProfile : PROFILES[id]?.s
  if (!p) return
  const keep = { ttsRate: state.ttsRate, customProfile: state.customProfile, lang: state.lang, syncSiteLang: state.syncSiteLang, translatePage: state.translatePage }
  // dasar = bawaan bersih (bukan preferensi sistem): profil adalah pilihan eksplisit pengguna
  replaceState({ ...DEFAULTS, ...keep, ...p, profile: id } as State)
  ui.fromSystem = false
  save()
  apply()
  announce(id === 'custom' ? 'Profil saya diterapkan' : trf('Profil {n} diterapkan', { n: tr(PROFILES[id]!.n) }))
}

/** "Atur sendiri": lepas label profil, pengaturan aktif tetap, pilihan disimpan (temuan UAT B01) */
export function chooseManual() {
  state.profile = ''
  ui.fromSystem = false
  save()
  announce('Atur sendiri: pengaturan saat ini dipertahankan')
}

export function saveCustom() {
  const c: Partial<State> = {}
  ;(Object.keys(DEFAULTS) as (keyof State)[]).forEach((k) => {
    if (k !== 'customProfile' && k !== 'profile' && k !== 'lang') (c as Record<string, unknown>)[k] = state[k]
  })
  state.customProfile = c
  storeCustom(c)
  state.profile = 'custom'
  ui.fromSystem = false
  save()
  announce('Pengaturan disimpan sebagai profil saya')
}

export function resetAll() {
  replaceState(resetState(state))
  // catatan "mengikuti preferensi perangkat" tampil bila Reset menyalakan sesuatu dari setelan perangkat
  ui.fromSystem = !!(state.reduceMotion || state.highContrast)
  save()
  apply()
  announce(state.reduceMotion ? 'Pengaturan dikembalikan; kurangi animasi tetap aktif mengikuti perangkat'
    : state.highContrast ? 'Pengaturan dikembalikan ke bawaan perangkat' : 'Semua pengaturan dimatikan')
}

/** ukuran teks: langkah dihitung dari skala efektif agar tombol tidak terasa "macet" saat dibatasi */
export function setScale(v: number) {
  v = Math.max(100, Math.min(200, v))
  set('fontScale', v)
  announce(ui.effScale < v ? trf('Ukuran teks dibatasi {n} persen agar tata letak halaman tidak rusak', { n: ui.effScale }) : trf('Ukuran teks {n} persen', { n: v }))
}
export function scaleDown() { setScale(Math.min(state.fontScale, ui.effScale) - 10) }
export function scaleUp() { setScale(ui.effScale + 10) }

/** ganti bahasa menu; bila diizinkan dan situs punya pengalih, situs ikut berganti */
export function setLang(code: string) {
  set('lang', code)
  refreshSimpleSummary()
  const target = code === 'auto' ? '' : code
  if (target && state.syncSiteLang && siteCanSwitchTo(target) && target !== (document.documentElement.lang || '').toLowerCase().split('-')[0]) {
    announce(trf('Membuka versi {n} dari situs', { n: LANGS[target] || target }))
    window.setTimeout(() => switchSiteLanguage(target), 60)
    return
  }
  announce(trf('Bahasa: {n}', { n: LANGS[curLang.value] || curLang.value }))
  // situs tanpa versi bahasa lain: terjemahkan isi halaman (dipicu klik, jadi paket bahasa boleh diunduh)
  void syncTranslation(true)
}

/** sakelar "Terjemahkan juga isi halaman" */
export function setTranslatePage(on: boolean) {
  set('translatePage', on, on ? 'Terjemahan halaman aktif' : 'Teks asli halaman ditampilkan')
  void syncTranslation(true)
}

/** sakelar cepat Terang | Gelap */
export function setTheme(mode: 'light' | 'dark') {
  set('dark', mode === 'dark', mode === 'dark' ? 'Mode gelap aktif' : 'Mode terang aktif')
}
