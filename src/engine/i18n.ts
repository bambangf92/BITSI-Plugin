import { computed, reactive } from 'vue'
import { cfg } from './config'
import { state, ui } from './store'

// Kunci = teks Bahasa Indonesia (bahasa sumber); nilai = terjemahan. Teks yang tidak ada di kamus ditampilkan apa adanya.
// Bahasa tambahan: window.A11yPlusConfig.messages = { es: { "__name": "Espanol", "Tutup": "Cerrar", ... } }
// Terjemahan Inggris ditulis oleh pengembang dan BELUM ditinjau penutur asli.
export const LANGS = reactive<Record<string, string>>({ id: 'Bahasa Indonesia', en: 'English' })
const I18N: Record<string, Record<string, string>> = { en: {

    "Penglihatan rendah": "Low vision", "Disleksia": "Dyslexia", "Fokus baca (ADHD)": "Reading focus (ADHD)",
    "Sensitif gerak dan cahaya": "Sensitive to motion and light",
    "Bahasa sederhana (literasi rendah)": "Simple language (low literacy)", "Disabilitas kognitif": "Cognitive disability",
    "Motorik / tremor tangan": "Motor / hand tremor", "Lansia": "Older adults", "Buta warna merah-hijau": "Red-green color blindness",
    "Normal (tanpa filter)": "Normal (no filter)", "Koreksi protanopia (merah)": "Protanopia correction (red)",
    "Koreksi deuteranopia (hijau)": "Deuteranopia correction (green)", "Koreksi tritanopia (biru)": "Tritanopia correction (blue)",
    "Kuning": "Yellow", "Merah muda": "Pink", "Hitam": "Black", "Putih": "White",
    "{n} paragraf berisi kalimat lebih dari {m} kata": "{n} paragraphs contain sentences longer than {m} words",
    "{n} istilah diberi penjelasan": "{n} terms explained",
    "Teks ke suara": "Text to speech", "Teks ke suara gagal": "Text to speech failed", "Peramban ini tidak mendukung teks ke suara": "This browser does not support text to speech",
    "Tidak ada teks untuk dibaca": "No text to read", "(Silakan blok tulisan yang ingin Anda dengarkan, lalu klik \"Baca\")": "(Select the text you want to hear, then click \"Read\")",
    "Suara Bahasa Indonesia tidak ditemukan di perangkat ini; memakai suara bawaan.": "No voice for the selected language was found on this device; using the default voice.",
    "Peramban tidak menyediakan suara untuk dibacakan. Pasang suara bahasa di pengaturan Ucapan sistem operasi; di Firefox pastikan media.webspeech.synth.enabled bernilai true (about:config), lalu muat ulang halaman.": "The browser provides no voice to read with. Install a language voice in the operating system's Speech settings; in Firefox make sure media.webspeech.synth.enabled is true (about:config), then reload the page.",
    "Suara tidak dapat diputar": "Speech could not be played",
    "Mulai membaca": "Started reading", "Selesai membaca": "Finished reading", "Berhenti membaca": "Stopped reading",
    "Lanjut membaca": "Resumed reading", "Dijeda": "Paused", "Jeda": "Pause", "Lanjut": "Resume",
    "Reset semua pengaturan": "Reset all settings", "Menu aksesibilitas BITSI (Alt+Shift+A)": "BITSI accessibility menu (Alt+Shift+A)", "Bantuan Interaksi Teknologi Setara dan Inklusif": "Barrier-free Interface Tools for Smart Inclusion", "Menu Aksesibilitas": "Accessibility Menu",
    "Pengaturan awal mengikuti preferensi perangkat Anda.": "Initial settings follow your device preferences.",
    "Atur sendiri (tanpa profil)": "Set manually (no profile)", "Profil saya": "My profile", "saya": "my",
    "Simpan pengaturan ini sebagai profil saya": "Save these settings as my profile", "Profil Pengguna": "User Profile",
    "Ukuran teks saat ini": "Current text size", "A− perkecil teks": "A− decrease text size", "A+ perbesar teks": "A+ increase text size",
    "Ukuran teks": "Text size",
    "Spasi teks lebih lega": "Wider text spacing", "Font ramah disleksia": "Dyslexia-friendly font", "Kontras tinggi": "High contrast",
    "Mode gelap": "Dark mode", "Kurangi animasi": "Reduce animation", "Perbesar target klik (44 px)": "Larger click targets (44 px)",
    "Koreksi buta warna (eksperimental)": "Color blindness correction (experimental)",
    "Saturasi warna": "Color saturation", "Tinggi (warna lebih pekat)": "High (more vivid colors)", "Rendah (warna lembut)": "Low (soft colors)", "Tanpa warna (abu-abu)": "No color (grayscale)",
    "Penggaris baca": "Reading ruler", "Mati": "Off", "Penggaris (sorot satu baris)": "Ruler (highlight one line)",
    "Marker (redupkan sekitar baris)": "Mask (dim around the line)", "Tinggi penggaris baca": "Reading ruler height",
    "Tipis (32 px)": "Thin (32 px)", "Sedang (48 px)": "Medium (48 px)", "Tebal (72 px)": "Thick (72 px)", "Sangat tebal (110 px)": "Very thick (110 px)",
    "Mengikuti mouse/sentuhan dan fokus keyboard. Alt + Panah Atas/Bawah menggesernya.": "Follows mouse/touch and keyboard focus. Alt + Up/Down arrow moves it.",
    "Bahasa sederhana": "Simple language", "Tampilan sederhana (satu kolom, sembunyikan sidebar)": "Simple view (single column, hide sidebar)",
    "Tandai paragraf berkalimat panjang": "Mark paragraphs with long sentences", "Penjelasan istilah sulit": "Explain difficult terms",
    "Penjelasan istilah belum tersedia: pemilik situs belum menyediakan glosarium.": "Term explanations are unavailable: the site owner has not provided a glossary.",
    "Widget tidak menulis ulang teks; penyederhanaan isi tetap tugas penulis konten.": "The widget does not rewrite text; simplifying content remains the content author's job.",
    "Kecepatan teks ke suara": "Text to speech speed", "Kecepatan {n}x": "Speed {n}x", "Baca": "Read", "Stop": "Stop",
    "Teks ke suara (teks terpilih atau isi halaman)": "Text to speech (selected text or page content)",
    "Peramban ini tidak mendukung teks ke suara.": "This browser does not support text to speech.", "Tutup": "Close",
    "Penyorot dan kursor": "Highlight and cursor", "Sorot judul": "Highlight headings", "Sorot tautan": "Highlight links",
    "Kursor besar": "Large cursor", "Besar (48 px)": "Large (48 px)", "Sangat besar (72 px)": "Extra large (72 px)", "Warna kursor": "Cursor color",
    "Kursor besar bekerja pada peramban desktop; ukuran penunjuk juga dapat diatur di pengaturan sistem operasi.": "The large cursor works in desktop browsers; pointer size can also be set in your operating system settings.",
    "{label} aktif": "{label} on", "{label} nonaktif": "{label} off",
    "Filter warna: {n}": "Color filter: {n}", "Saturasi warna: {n}": "Color saturation: {n}", "Penggaris baca: {n}": "Reading ruler: {n}",
    "Tinggi penggaris {n} piksel": "Ruler height {n} pixels",
    "Kecepatan baca {n} kali": "Read speed {n} times", "Ukuran teks {n} persen": "Text size {n} percent",
    "Ukuran teks dibatasi {n} persen agar tata letak halaman tidak rusak": "Text size limited to {n} percent so the page layout does not break",
    "Ukuran kursor: {n}": "Cursor size: {n}", "Warna kursor: {n}": "Cursor color: {n}", "Bahasa: {n}": "Language: {n}", "Posisi tombol menu": "Menu button position", "Otomatis (hindari tabrakan)": "Automatic (avoid overlap)",
    "Kanan bawah": "Bottom right", "Kiri bawah": "Bottom left", "Kanan atas": "Top right", "Kiri atas": "Top left",
    "Posisi tombol: {n}": "Button position: {n}", "Kursor besar tidak berlaku pada layar sentuh.": "The large cursor does not apply on touch screens.", "Tutup menu": "Close menu", "Tampilan": "Display", "Pengaturan lain": "More settings",
    "Pengaturan dikembalikan ke bawaan perangkat": "Settings restored to device defaults", "Semua pengaturan dimatikan": "All settings turned off", "Pengaturan dikembalikan; kurangi animasi tetap aktif mengikuti perangkat": "Settings reset; reduce motion stays on to match your device", "Atur sendiri: pengaturan saat ini dipertahankan": "Set manually: current settings kept",
    "Profil {n} diterapkan": "Profile {n} applied", "Profil saya diterapkan": "My profile applied",
    "Pengaturan disimpan sebagai profil saya": "Settings saved as my profile",
    "{n} paragraf berisi kalimat lebih dari {m} kata|1": "{n} paragraph contains a sentence longer than {m} words",
    "{n} istilah diberi penjelasan|1": "{n} term explained",
    "Terang": "Light", "Gelap": "Dark", "Tema halaman": "Page theme",
    "Mode terang": "Light mode",
    "Ganti juga bahasa situs": "Also switch the site language",
    "BITSI hanya mengganti bahasa menu. Situs ini tidak menyediakan versi bahasa lain, jadi isi halaman tidak ikut diterjemahkan.": "BITSI only changes the menu language. This site does not offer another language version, so the page content is not translated.",
    "Situs ini menyediakan bahasa: {n}. BITSI dapat memakai pengalih bahasa milik situs.": "This site offers: {n}. BITSI can use the site's own language switcher.",
    "Membuka versi {n} dari situs": "Opening the {n} version of the site",
    "Terdeteksi widget aksesibilitas lain: {n}. Efek kedua widget dapat bertumpuk; sebaiknya pakai salah satu saja.": "Another accessibility widget was detected: {n}. Effects of both widgets can stack; it is better to use only one.",
    "Halaman sudah memakai filter warna dari pihak lain; mode gelap BITSI dapat bertumpuk.": "The page already uses a color filter from another source; BITSI dark mode may stack with it.",
    "Gambar": "Image",
    "Mode gelap aktif": "Dark mode on", "Mode terang aktif": "Light mode on",
    "Terjemahkan juga isi halaman": "Also translate the page content",
    "Mengunduh paket bahasa ke perangkat… {n}%": "Downloading the language pack to your device… {n}%",
    "Menerjemahkan halaman… {d} dari {t}": "Translating the page… {d} of {t}",
    "Halaman diterjemahkan oleh penerjemah bawaan peramban (diproses di perangkat Anda). Terjemahan mesin dapat keliru.": "The page was translated by the browser's built-in translator (processed on your device). Machine translation can be wrong.",
    "Halaman diterjemahkan oleh Google Translate (teks halaman dikirim ke Google). Terjemahan mesin dapat keliru.": "The page was translated by Google Translate (page text was sent to Google). Machine translation can be wrong.",
    "Paket bahasa belum siap di perangkat ini. Tekan \"Terjemahkan halaman\" untuk mencoba lagi.": "The language pack is not ready on this device yet. Press \"Translate page\" to try again.",
    "Penerjemah bawaan tidak mendukung pasangan bahasa ini.": "The built-in translator does not support this language pair.",
    "Terjemahkan halaman": "Translate page", "Tampilkan teks asli": "Show original text",
    "Paket bahasa perlu diunduh sekali ke perangkat Anda.": "The language pack needs to be downloaded to your device once.",
    "Peramban ini tidak memiliki penerjemah bawaan. Pakai Google Translate? Teks halaman akan dikirim ke server Google untuk diterjemahkan.": "This browser has no built-in translator. Use Google Translate? The page text will be sent to Google's servers for translation.",
    "Ya, pakai Google": "Yes, use Google", "Tidak": "No",
    "Hanya menu yang berganti bahasa; isi halaman tetap dalam bahasa aslinya.": "Only the menu changes language; the page content stays in its original language.",
    "Peramban ini tidak memiliki penerjemah bawaan.": "This browser has no built-in translator.",
    "Terjemahan halaman aktif": "Page translation on", "Teks asli halaman ditampilkan": "Showing the original page text",
    "Google Translate tidak dapat dimuat. Kemungkinan diblokir oleh pemblokir iklan/pelacak (mis. Brave Shields, uBlock), jaringan, atau kebijakan keamanan situs.": "Google Translate could not be loaded. It is probably blocked by an ad/tracker blocker (e.g. Brave Shields, uBlock), the network, or the site's security policy.",
    "Coba lagi": "Try again", "Buka terjemahan Google di tab baru": "Open the Google translation in a new tab",
    "Izinkan translate.google.com di pemblokir iklan, atau pakai Chrome/Edge versi baru yang punya penerjemah bawaan.": "Allow translate.google.com in your ad blocker, or use a recent Chrome/Edge with a built-in translator."
} }
;(function mergeMessages() {
  const m = cfg.messages
  if (!m || typeof m !== 'object') return
  Object.keys(m).forEach((l) => {
    const src = m[l]
    if (!/^[a-z]{2,3}$/.test(l) || !src || typeof src !== 'object') return
    const d: Record<string, string> = {}
    Object.keys(src).forEach((k) => { if (k !== '__name' && typeof src[k] === 'string') d[k] = src[k]! })
    I18N[l] = { ...(I18N[l] || {}), ...d }
    if (!LANGS[l]) LANGS[l] = typeof src.__name === 'string' ? src.__name : l
  })
})()

/** bahasa menu: pilihan pengguna; bila "Otomatis", ikut bahasa situs (petunjuk dari pengalih situs, lalu <html lang>) */
export const curLang = computed<string>(() => {
  const l = state.lang
  if (l && l !== 'auto' && LANGS[l]) return l
  const pl = String(ui.langHint || cfg.lang || ui.htmlLang || '').toLowerCase().split('-')[0] || ''
  return LANGS[pl] ? pl : 'id'
})
export function speechLang() { const l = curLang.value; return l === 'en' ? 'en-US' : l === 'id' ? 'id-ID' : l }
export function tr(s: string): string {
  const d = I18N[curLang.value]
  return d && Object.prototype.hasOwnProperty.call(d, s) ? d[s]! : s
}
export function trf(s: string, v?: Record<string, string | number>): string {
  let r = tr(s)
  if (v) Object.keys(v).forEach((k) => { r = r.split('{' + k + '}').join(String(v[k])) })
  return r
}
// bentuk tunggal: kunci "<teks>|1" dipakai bila jumlah = 1 dan terjemahannya tersedia
export function trn(s: string, n: number, v?: Record<string, string | number>): string {
  const d = I18N[curLang.value]
  return trf(n === 1 && d && Object.prototype.hasOwnProperty.call(d, s + '|1') ? s + '|1' : s, v)
}
