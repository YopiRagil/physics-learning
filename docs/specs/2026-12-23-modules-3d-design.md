# Semua tingkat menjadi 3D

Tanggal: 2026-12-23. Disetujui Yopi: "Mulai, semua tingkat".

## Tujuan
Gambar di semua tingkat menjadi 3D dan bisa diputar dengan digeser. Awalnya 96 dari 333 tingkat sudah 3D; 237 belum.

## Yang tidak berubah
Rumus, slider, teks pelajaran, dan setiap angka hasil. Hanya gambar yang berubah.

## Pendekatan
| Pilihan | Untung dan rugi |
|---|---|
| **Alat SVG yang sudah ada (`src/core/view3d.ts`), dipilih** | tanpa dependensi, ringan, offline, sama dengan 96 tingkat yang sudah 3D; bayangan dan permukaan halus terbatas |
| Three.js/WebGL | lebih realistis; menambah library besar, tampilan jadi dua gaya, dan perlu cadangan bila WebGL tidak ada |
| Hanya memiringkan gambar lama dengan CSS | paling cepat; benda tetap terlihat pipih, jadi bukan 3D |

## Aturan gambar
- **Benda nyata** (mobil, balok, bola, tali, alat) digambar sebagai benda padat.
- **Grafik di samping benda** tetap datar menghadap pelajar supaya nilainya terbaca.
- **Tingkat yang isinya hanya grafik** digambar di papan 3D yang bisa diputar, atau diberi benda nyata yang diwakilinya.
- Kamera awal hampir dari depan (yaw 0), jadi panjang mendatar tidak memendek. Ulang mengembalikan arah pandang.
- Bila ada grafik di bawah gambar, sudut putar dibatasi supaya gambar tidak menutupi grafik.
- Arti warna dan panjang panah gaya sama seperti sebelumnya.

## Urutan (satu PR per kelompok)
1. Mekanika
2. Fluida dan panas
3. Listrik dan magnet
4. Getaran, gelombang, bunyi, dan cahaya
5. Fisika modern

Kelompok mengikuti `src/core/curriculum.ts`.

## Verifikasi
- Semua tingkat dijalankan tanpa browser pada nilai awal, terkecil, terbesar, dan tengah tiap slider; angka, rumus, dan catatan harus identik dengan sebelum perubahan, tanpa NaN pada gambar, termasuk setelah gambar diputar.
- `tsc` tanpa galat, `next build` berhasil, dan tiap tingkat dilihat di browser.
- Uji di ponsel sungguhan dan pemeriksaan fisika tetap oleh manusia.

## Status
- Selesai: gerak lurus, hukum Newton, gerak melingkar, kerja dan energi, momentum (15 tingkat).
- Belum: 222 tingkat, termasuk sisa kelompok mekanika.
- Alat bersama untuk tingkat berikutnya ada di `src/core/picture3d.ts` (lantai, panah gaya, busur, pegas, jalan melingkar, balok berarah).
