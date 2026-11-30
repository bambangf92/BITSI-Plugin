// CSS yang mengubah HALAMAN situs. Dipecah per fitur dan hanya disuntikkan saat fiturnya aktif,
// lalu dihapus saat mati (keluhan "mengganggu CSS"). Menu BITSI sendiri ada di Shadow DOM sehingga
// tidak tersentuh CSS situs dan tidak menyentuh CSS situs.
import { PAGE_EFFECTS, extraFontUrl, fontBase } from './config'

export const HOST_TAG = 'bitsi-root'
// bagian situs yang diberi atribut data-bitsi-ignore tidak dikenai efek teks/kontras/target
const IGN = `:not(${HOST_TAG}):not([data-bitsi-ignore]):not([data-bitsi-ignore] *)`
// elemen yang dibalik ulang pada mode gelap agar tampil dengan warna asli (foto, video, peta, iframe, gambar latar)
const MEDIA = 'img,video,picture,canvas,iframe,object,embed,svg image,[data-bitsi-bg],[data-bitsi-ignore]'
// sorotan BITSI (kuning) juga dibalik ulang di mode gelap; kalau tidak, kuning terbalik menjadi zaitun gelap
// dan tidak lagi terbaca sebagai sorotan. Berada di daftar yang sama agar gambar di dalamnya tidak terbalik dua kali.
const HL = 'html.ap-hl-links a:not([data-bitsi-ignore] a),html.ap-hl-heads :is(h1,h2,h3,h4,h5,h6):not([data-bitsi-ignore] *)'
const INV = 'filter:invert(1) hue-rotate(180deg)'

export type DarkMethod = 'filter' | 'backdrop'

function darkCss(method: DarkMethod): string {
  const media = `html.ap-dark :is(${MEDIA},${HL}):not(${HOST_TAG}):not(:is(${MEDIA},${HL}) *){${INV} !important}`
  if (method === 'backdrop') {
    // lapisan pembalik warna di atas halaman tetapi di bawah menu, penggaris, dan tip
    return [
      '.ap-dark-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483640;-webkit-backdrop-filter:invert(1) hue-rotate(180deg);backdrop-filter:invert(1) hue-rotate(180deg)}',
      'html.ap-dark{background-color:#fff}',
      media,
    ].join('\n')
  }
  return [
    `html.ap-dark{${INV};background:#fff}`,
    media,
    // penggaris dan tip ikut terbalik oleh filter <html>, jadi dibalik ulang
    `html.ap-dark .ap-guide>div,html.ap-dark .ap-tip{${INV}}`,
  ].join('\n')
}

function rules(darkMethod: DarkMethod): Record<string, string> {
  const fb = fontBase()
  let face = `@font-face{font-family:'OpenDyslexic A11yPlus';font-weight:400;font-style:normal;font-display:swap;src:local('OpenDyslexic'),local('OpenDyslexic-Regular'),url('${fb}OpenDyslexic-Regular.otf') format('opentype')}\n`
    + `@font-face{font-family:'OpenDyslexic A11yPlus';font-weight:700;font-style:normal;font-display:swap;src:local('OpenDyslexic Bold'),local('OpenDyslexic-Bold'),url('${fb}OpenDyslexic-Bold.otf') format('opentype')}\n`
  const xf = extraFontUrl()
  if (xf) face += `@font-face{font-family:'Atkinson Hyperlegible';font-display:swap;src:local('Atkinson Hyperlegible'),url('${xf}')}\n`
  return {
    spacing: [
      `html.ap-text-spacing,html.ap-text-spacing body *${IGN}{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important}`,
      `html.ap-text-spacing p${IGN}{margin-bottom:2em !important}`,
    ].join('\n'),
    // kata panjang tidak boleh memaksa gulir horizontal saat teks diperbesar, dilebarkan, atau memakai font disleksia
    wrap: `html.ap-scaled body *${IGN},html.ap-text-spacing body *${IGN},html.ap-dys body *${IGN}{overflow-wrap:anywhere}`,
    dys: face + `html.ap-dys body *${IGN}{font-family:'OpenDyslexic A11yPlus','OpenDyslexic',Verdana,Tahoma,'Trebuchet MS',Arial,sans-serif !important;font-style:normal !important}`,
    contrast: [
      'html.ap-contrast body{background:#000 !important;color:#fff !important}',
      `html.ap-contrast body *:not(#ap-x):where(${IGN}:not(.ap-guide):not(.ap-guide *):not(.ap-tip):not(img):not(:empty):not([data-ap-skip]):not([aria-hidden=true]:not([data-aria-hidden])):not([aria-hidden=true]:not([data-aria-hidden]) *)){background-color:#000 !important;color:#fff !important;border-color:#fff !important}`,
      'html.ap-contrast body [data-ap-skip]:where(:not(.ap-guide):not(img):not(:empty)){color:#fff !important}',
      // kolom isian: <input> selalu :empty sehingga lolos dari aturan di atas, padahal warna teksnya ikut putih
      // dari induk (keluhan 2026-11-30: putih di atas putih). Garis dibuat dengan box-shadow agar ukuran tidak berubah;
      // bayangan dalam hitam juga menutup latar isi-otomatis peramban.
      `html.ap-contrast body :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=image]):not([type=hidden]),textarea,select)${IGN}:not(#ap-x){background-color:#000 !important;background-image:none !important;color:#fff !important;-webkit-text-fill-color:#fff !important;caret-color:#fff !important;border-color:#fff !important;box-shadow:inset 0 0 0 2px #fff,inset 0 0 0 1000px #000 !important}`,
      `html.ap-contrast body :is(input,textarea)${IGN}::placeholder{color:#d0d0d0 !important;-webkit-text-fill-color:#d0d0d0 !important;opacity:1 !important}`,
      `html.ap-contrast body select${IGN} option{background-color:#000;color:#fff}`,
      `html.ap-contrast body :is(input,textarea,select)${IGN}:focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}`,
      'html.ap-contrast [data-ap-ng~=self]{background-image:none !important}',
      'html.ap-contrast [data-ap-ng~=before]::before{background-image:none !important}',
      'html.ap-contrast [data-ap-ng~=after]::after{background-image:none !important}',
      `html.ap-contrast body img${IGN}{background-color:#fff !important}`,
      'html.ap-contrast a:not([data-bitsi-ignore] a):not(#ap-x){color:#ffff00 !important;text-decoration:underline !important}',
      // penanda kalimat panjang tetap terlihat di mode kontras (aturan di atas menimpa garis dan latarnya)
      'html.ap-contrast body .ap-long:not(#ap-x){border-left:6px solid #ff9800 !important;padding-left:10px !important}',
    ].join('\n'),
    dark: darkCss(darkMethod),
    motion: 'html.ap-motion *,html.ap-motion *::before,html.ap-motion *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}',
    targets: [
      `html.ap-targets :is(a,button:not(.ap-term),input:not([type=hidden]),select,summary,[role=button])${IGN}{min-height:44px;min-width:44px;box-sizing:border-box}`,
      `html.ap-targets a${IGN}{display:inline-block;padding:.35em .25em}`,
    ].join('\n'),
    hlLinks: 'html.ap-hl-links a:not([data-bitsi-ignore] a):not(#ap-x){background-color:#ffeb3b !important;color:#000 !important;text-decoration:underline !important;outline:2px solid #000 !important;outline-offset:1px}',
    hlHeads: 'html.ap-hl-heads :is(h1,h2,h3,h4,h5,h6):not([data-bitsi-ignore] *):not(#ap-x){background-color:#fff3a0 !important;color:#000 !important;outline:3px solid #e65100 !important;outline-offset:4px}',
    guide: [
      '.ap-guide{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2147483645}',
      '.ap-guide[hidden]{display:none}',
      '.ap-guide>div{position:fixed;left:0;right:0;pointer-events:none}',
      '.ap-g-top{top:0;background:rgba(0,0,0,.65)}',
      '.ap-g-bot{bottom:0;background:rgba(0,0,0,.65)}',
      '.ap-g-band{box-sizing:border-box;border-top:3px solid #ff9800;border-bottom:3px solid #ff9800;background:rgba(255,235,59,.22)}',
      '.ap-guide[data-mode=ruler] .ap-g-top,.ap-guide[data-mode=ruler] .ap-g-bot{display:none}',
      '.ap-guide[data-mode=mask] .ap-g-band{background:transparent}',
    ].join('\n'),
    cf: [
      // lapisan di bawah lapisan gelap (2147483640), penggaris, tip, dan menu
      '.ap-cf-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483639}',
      `html.ap-cf body>*:not(${HOST_TAG}):not(.ap-guide):not(.ap-tip):not([data-ap]):not(.ap-dark-layer){filter:var(--ap-body-filter)}`,
      // Firefox: koreksi buta warna pada kontainer teratas yang dipilih effects.ts (filter SVG di <html> tidak digambar)
      '[data-ap-cf]{filter:var(--ap-cvd-filter) !important}',
    ].join('\n'),
    simple: [
      'html.ap-simple main,html.ap-simple article{max-width:38em;margin-left:auto !important;margin-right:auto !important;line-height:1.8}',
      'html.ap-simple main p,html.ap-simple main li,html.ap-simple article p,html.ap-simple article li{line-height:1.8;margin-bottom:1.1em}',
      'html.ap-simple aside,html.ap-simple [role=complementary]{display:none !important}',
    ].join('\n'),
    long: '.ap-long{border-left:6px solid #e65100 !important;padding-left:10px !important;background:rgba(255,152,0,.12) !important}',
    term: [
      '.ap-term{all:unset;display:inline;cursor:help;border-bottom:2px dotted #1f3864;color:inherit;font:inherit}',
      '.ap-term:focus-visible{outline:3px solid #0D47A1;outline-offset:2px;box-shadow:0 0 0 2px #fff}',
      '.ap-tip{position:fixed;z-index:2147483644;box-sizing:border-box;max-width:min(320px,calc(100vw - 16px));background:#fffbe6;color:#111;border:2px solid #1f3864;border-radius:8px;padding:10px 14px;font:16px/1.5 Arial,sans-serif;letter-spacing:normal;box-shadow:0 2px 12px rgba(0,0,0,.35)}',
      '.ap-tip[hidden]{display:none}',
    ].join('\n'),
  }
}

const els: Record<string, HTMLStyleElement> = {}
let cache: Record<string, string> | null = null
let cacheMethod: DarkMethod | null = null

/** pasang hanya gaya untuk fitur yang aktif; lepas sisanya */
export function syncPageStyles(active: Record<string, boolean>, darkMethod: DarkMethod) {
  if (!PAGE_EFFECTS || !document.head) return
  if (!cache || cacheMethod !== darkMethod) {
    cache = rules(darkMethod); cacheMethod = darkMethod
    if (els.dark) { els.dark.remove(); delete els.dark }
  }
  for (const key of Object.keys(cache)) {
    const want = !!active[key]
    if (want && !els[key]) {
      const st = document.createElement('style')
      st.setAttribute('data-bitsi', key)
      st.textContent = cache[key]!
      document.head.appendChild(st)
      els[key] = st
    } else if (!want && els[key]) {
      els[key]!.remove()
      delete els[key]
    }
  }
}

/** lepas SEMUA gaya halaman (dipakai BITSI.destroy()) */
export function removeAllPageStyles() {
  for (const k of Object.keys(els)) { els[k]!.remove(); delete els[k] }
  document.querySelectorAll('style[data-bitsi]').forEach(n => n.remove())
}
