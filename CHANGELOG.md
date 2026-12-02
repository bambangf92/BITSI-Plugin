# Catatan perubahan

Setiap perubahan plugin punya satu [issue berlabel `update`](https://github.com/bambangf92/BITSI-Plugin/issues?q=label%3Aupdate) dan satu entri di berkas ini.

## Aturan versi

Memakai [Semantic Versioning](https://semver.org/lang/id/) dengan format **`MAJOR.MINOR.PATCH`** (`x.y.z`).

| Bagian | Dinaikkan bila | Contoh |
|---|---|---|
| **MAJOR** | Ada perubahan yang memutus kompatibilitas: API `window.BITSI`, isi `window.A11yPlusConfig`, nama berkas di `dist/`, atau kunci penyimpanan, sehingga pemasang harus menyesuaikan situsnya | `1.4.2` → `2.0.0` |
| **MINOR** | Ada fitur atau opsi baru yang tetap kompatibel | `1.4.2` → `1.5.0` |
| **PATCH** | Ada perbaikan bug yang tetap kompatibel | `1.4.2` → `1.4.3` |

- Menaikkan satu bagian mengembalikan bagian di kanannya ke 0.
- Nomor yang sama dipakai di `BITSI.version`, `package.json`, dan tag rilis (`vx.y.z`). Build gagal bila `package.json` dan `BITSI.version` berbeda.
- Perubahan dokumentasi saja tidak menaikkan versi.
- Tag yang sudah terbit tidak dipindahkan atau dipakai ulang.

## 1.0.3 (2026-12-03)

### Perbaikan

- Tombol menu di pojok bawah naik tepat di atas tombol mengambang milik situs, misalnya widget aksesibilitas lain, sehingga keduanya dapat diklik ([#11](https://github.com/bambangf92/BITSI-Plugin/issues/11))
- Pembesaran teks tidak lagi mengunci jarak baris dengan `!important`, sehingga jarak baris masih dapat diatur pengguna dan fitur Spasi teks ([#12](https://github.com/bambangf92/BITSI-Plugin/issues/12))
- Tautan lompat milik situs yang dibungkus elemen lain kini dikenali, sehingga tetap menjadi perhentian Tab pertama sebelum tombol menu ([#13](https://github.com/bambangf92/BITSI-Plugin/issues/13))

## 1.0.2 (2026-11-30)

### Perbaikan

- Kolom isian (teks, area teks, pilihan) kini berlatar hitam dengan teks putih saat Kontras tinggi aktif, sehingga isinya tidak lagi putih di atas putih ([#7](https://github.com/bambangf92/BITSI-Plugin/issues/7))
- Koreksi buta warna (protanopia, deuteranopia, tritanopia, dan profil Buta warna merah-hijau) kini benar-benar mengubah warna halaman di Firefox ([#8](https://github.com/bambangf92/BITSI-Plugin/issues/8))
- Tombol menu di posisi kiri atas atau kanan atas bergeser ke bawah agar tidak menutupi logo atau tautan situs, dan kembali ke pojok saat halaman digulir ([#9](https://github.com/bambangf92/BITSI-Plugin/issues/9))
- Teks ke suara menunggu daftar suara peramban dimuat dan memberi petunjuk bila peramban tidak menyediakan suara, alih-alih tampak membaca tanpa bunyi ([#10](https://github.com/bambangf92/BITSI-Plugin/issues/10))

## 1.0.1 (2026-11-29)

### Perbaikan

- Tombol A+ tidak lagi membuat huruf membesar berlipat lalu jatuh ke 100% di situs yang memakai animasi transisi ([#5](https://github.com/bambangf92/BITSI-Plugin/issues/5))
- "Kurangi animasi" kembali mengikuti setelan kurangi gerak perangkat, pada kunjungan pertama dan setelah Reset ([#6](https://github.com/bambangf92/BITSI-Plugin/issues/6))

## 1.0.0 (2026-11-29)

Versi pertama dengan penomoran `x.y.z`. Menggantikan penomoran tanggal `v2026.11.29` (versi widget `2026-11-29-vue`).

### Fitur

- Rilis publik pertama dengan lisensi MIT ([#1](https://github.com/bambangf92/BITSI-Plugin/issues/1))

### Perbaikan

- Tautan biasa ke situs lain tidak lagi dianggap pengalih bahasa ([#2](https://github.com/bambangf92/BITSI-Plugin/issues/2))

### Dokumentasi

- Cara memakai, catatan perubahan, dan aturan versi ([#3](https://github.com/bambangf92/BITSI-Plugin/issues/3))

### Penomoran

- `BITSI.version` kini `1.0.0` ([#4](https://github.com/bambangf92/BITSI-Plugin/issues/4))
