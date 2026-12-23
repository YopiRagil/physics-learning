# Physic: Modul Ombak dan Tsunami — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `water-waves`, `src/core/physics/water-waves.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tsunami dari laut lepas ke air sedalam 10 m (kelajuan √(gh) dan hukum Green).
- Menengah: gerak air di bawah ombak dan dispersi.
- Lanjut: pembelokan, peninggian, dan pecahnya ombak di pantai yang melandai.

## Bedanya dengan modul lain
Gelombang membahas tali dan penjumlahan gelombang, gelombang gempa membahas bumi. Gelombang laut belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- ω² = g k tanh(kh), kelajuan kelompok, batas air dalam dan dangkal: https://en.wikipedia.org/wiki/Dispersion_(water_waves). Hukum Green dan batas berlakunya: https://en.wikipedia.org/wiki/Green%27s_law. Tsunami: https://en.wikipedia.org/wiki/Tsunami. Semua dibaca 2026-12-23.
- Batas pecah memakai kriteria Miche (https://en.wikipedia.org/wiki/Miche_criterion). Nilai H/h = 0,78 yang sering dikutip tidak berhasil dipastikan, jadi tidak dipakai. Miche adalah batas atas.
- Hukum Green mengabaikan gesekan dan pantulan, dan tidak berlaku sangat dekat pantai. Karena itu gambar berhenti di air sedalam 10 m dan tinggi limpasan tidak dihitung.
- Bentuk dasar laut dan pantai adalah contoh. Teks mengarahkan ke BMKG; ini bukan panduan keselamatan.
