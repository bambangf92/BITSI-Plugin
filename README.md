# BITSI

**Barrier-free Interface Tools for Smart Inclusion** (Bantuan Interaksi Teknologi Setara dan Inklusif) adalah widget aksesibilitas web untuk beragam kebutuhan pengguna. Dibangun dengan Vue 3, TypeScript, Tailwind v4, dan shadcn-vue.

Status: **prototipe penelitian**.

## Pemasangan

Salin `dist/bitsi.js` beserta folder `dist/fonts/` ke satu folder di situs Anda, lalu:

```html
<script src="/a11y/bitsi.js" defer></script>
```

Konfigurasi bersifat opsional dan ditulis sebelum skrip widget:

```html
<script>
  window.A11yPlusConfig = {
    glossary: { "inklusif": "melibatkan semua orang tanpa membeda-bedakan" },
    siteLanguages: { id: "/lang/id", en: "/lang/en" }, // pengalih bahasa milik situs
    pageEffects: true,      // false = BITSI tidak menyuntikkan CSS ke halaman
    darkMethod: "backdrop"  // "backdrop" (bawaan) atau "filter"
  };
</script>
```

- API: `BITSI.getState()`, `BITSI.set(k, v)`, `BITSI.applyProfile(id)`, `BITSI.reset()`, `BITSI.destroy()`, `BITSI.version`.
- Atribut `data-bitsi-ignore` mengecualikan elemen dari efek teks, kontras, dan target.
- Menu dirender di Shadow DOM, sehingga CSS situs dan CSS menu tidak saling memengaruhi.
- `dist/a11y-plus.js` adalah salinan `bitsi.js` dengan nama lama, agar pemasangan lama tetap jalan.

## Terjemahan dan privasi

BITSI memakai pengalih bahasa milik situs bila ada. Pengalih dikenali dari konfigurasi `siteLanguages`, `<link rel="alternate" hreflang>`, tautan ber-`hreflang`, atau tautan ke situs yang sama berpola `/lang/en` atau `?lang=en`. Bila pengalih Anda ada di domain atau subdomain lain, beri atribut `hreflang` atau isi `siteLanguages`. Bila tidak ada, BITSI memakai penerjemah bawaan peramban (diproses di perangkat). Cadangannya Google Translate: skrip Google baru dimuat setelah pengguna menyetujui, dan teks halaman dikirim ke Google. Pengaturan pengguna disimpan di `localStorage` peramban.

## Struktur folder

| Folder | Isi |
|---|---|
| `src/engine/` | Logika aksesibilitas: status, penerapan ke halaman, terjemahan, teks ke suara |
| `src/widget/` | Menu BITSI (komponen Vue di dalam Shadow DOM) dan gambarnya |
| `src/components/ui/`, `src/lib/` | Komponen antarmuka dan fungsi bantu yang dipakai menu |
| `public/fonts/` | Font OpenDyslexic dan lisensinya |
| `dist/` | Hasil build siap pasang |
| `contoh/` | Halaman contoh pemasangan |

## Build

```bash
npm install
npm run build
```

Hasilnya ada di `dist/`. Untuk mencoba, buka `contoh/index.html` lewat server lokal.

## Batasan

- Terjemahan mesin dapat keliru.
- Ukuran `bitsi.js` sekitar 410 KB (gzip sekitar 144 KB).
- Pembalikan warna pada mode gelap tidak sempurna untuk warna jenuh.
- Koreksi buta warna di Safari dan Firefox memakai filter pada `<html>`; pada metode gelap cadangan, warna menu dapat bergeser.

## Pihak ketiga

- Font OpenDyslexic oleh Abbie Gonzalez, SIL Open Font License 1.1 (`dist/fonts/OFL.txt`).
- Komponen di `src/components/ui/` berasal dari shadcn-vue.

## Lisensi

Kode BITSI dilisensikan di bawah [Lisensi MIT](LICENSE). Komponen pihak ketiga mengikuti lisensinya masing-masing.
