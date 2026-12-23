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
- Selesai (2026-12-23): semua 333 tingkat bisa diputar. 237 tingkat diubah pada pekerjaan ini; 96 tingkat sudah 3D sebelumnya.
- Alat bersama: `src/core/picture3d.ts` (lantai, panah gaya, busur, pegas, jalan melingkar, balok berarah) dan `src/core/globe3d.ts` (bola dengan sisi terang dan gelap, garis di permukaan bola, garis yang lewat di belakang bola).
- Teks pelajaran yang menjelaskan gambar lama disesuaikan di: rotasi, tata surya, gas, medan magnet, magnetisme, polarisasi, optik, dan Mach. Isi fisikanya tidak diubah, tetapi kalimatnya perlu dibaca pemeriksa fisika.
- Bisa dirapikan nanti: beberapa bentuk (papan rangkaian, baterai, lensa, pita gelombang) masih ditulis ulang di beberapa modul dan bisa dipindah ke `src/core/`.
