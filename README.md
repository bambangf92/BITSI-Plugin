# BITSI

**Barrier-free Interface Tools for Smart Inclusion** (Bantuan Interaksi Teknologi Setara dan Inklusif) adalah widget aksesibilitas web untuk beragam kebutuhan pengguna. Dibangun dengan Vue 3, TypeScript, Tailwind v4, dan shadcn-vue.

Status: **prototipe penelitian**.

## Cara memakai

Pilih salah satu. Widget muncul sebagai tombol aksesibilitas di kiri bawah halaman. Menu juga bisa dibuka dengan `Alt` + `Shift` + `A`.

### Cara 1: satu baris dari CDN

Tambahkan sebelum penutup `</body>`:

```html
<script src="https://cdn.jsdelivr.net/gh/bambangf92/BITSI-Plugin@v1.0.1/dist/bitsi.js"
  integrity="sha384-8vX/UD0AByv9hhTYHI0NKEeBPQXH+8duPY5SuMYNgytgnomV+70TStncUF6+i6qa"
  crossorigin="anonymous" defer></script>
```

Berkas dilayani jsDelivr dari rilis GitHub ini, termasuk font disleksia. Peramban pengunjung mengirim permintaan ke jsDelivr. Atribut `integrity` membuat peramban menolak berkas yang isinya berbeda; bila mengganti versi, ganti atau hapus nilainya.

### Cara 2: unggah ke situs sendiri

1. Unduh `bitsi-plugin-v1.0.1.zip` dari halaman [Releases](https://github.com/bambangf92/BITSI-Plugin/releases/latest).
2. Ekstrak, lalu unggah `bitsi.js` dan folder `fonts/` ke satu folder di situs, misalnya `/a11y/`.
3. Tambahkan sebelum penutup `</body>`:

```html
<script src="/a11y/bitsi.js" defer></script>
```

Disarankan bila situs memakai Content-Security-Policy ketat atau tidak ingin bergantung pada pihak ketiga.

### Di WordPress, CMS, atau framework

Letakkan baris skrip di templat yang dipakai semua halaman (misalnya footer tema). Pada aplikasi satu halaman (Vue, React, dan sejenisnya), cukup muat sekali di `index.html`.

### Mencabut widget

Hapus baris skripnya. Untuk mencabut saat halaman berjalan, panggil `BITSI.destroy()`.

## Pembaruan

Versi memakai format `MAJOR.MINOR.PATCH` (`x.y.z`). Riwayat versi ada di [CHANGELOG.md](CHANGELOG.md) dan di [issue berlabel `update`](https://github.com/bambangf92/BITSI-Plugin/issues?q=label%3Aupdate).

## Konfigurasi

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
