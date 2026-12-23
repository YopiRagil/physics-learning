# Physic: Modul Fusi Nuklir dan Tokamak — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `fusion`, `src/core/physics/fusion.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: dinding tolakan listrik dan efek terowongan.
- Menengah: gerak partikel di medan tokamak.
- Lanjut: neraca daya, hasil kali tiga, dan Q.

## Bedanya dengan modul lain
Fisika inti membahas peluruhan dan energi ikat, partikel bermuatan membahas siklotron, sumur potensial membahas terowongan elektron. Syarat dan mesin fusi belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Energi hasil reaksi, kriteria Lawson, nilai terkecil 1,5 × 10²⁰ s/m³ dan 3 × 10²¹ keV s/m³ (14 keV): https://en.wikipedia.org/wiki/Lawson_criterion. Energi Gamow: https://en.wikipedia.org/wiki/Gamow_factor. ITER (6,2 m; 840 m³; Q = 10): https://en.wikipedia.org/wiki/ITER. Arti Q = 5: https://en.wikipedia.org/wiki/Fusion_energy_gain_factor. Semua dibaca 2026-12-23.
- ⟨σv⟩ D-T memakai pendekatan Bosch dan Hale (1992) dengan koefisien dari pengetahuan umum; makalahnya tidak dibaca. Pemeriksaan: hasilnya memberi nilai Lawson terkecil 1,58 × 10²⁰ (20 keV) dan 2,79 × 10²¹ (14 keV), dan 1,14 × 10⁻²² m³/s pada 10 keV cocok dengan pendekatan 1,1 × 10⁻²⁴ T² di halaman Lawson.
- Pancaran 5,34 × 10⁻³⁷ n² √T tidak ada di halaman yang dibaca. Angka halaman Lawson (1,4 × 10⁻³⁴ W/cm³, bila T dalam K) memberi 4,8 × 10⁻³⁷, berbeda 12%.
- Energi p + ¹¹B 8,7 MeV hanya dari ringkasan; jari-jari tabung ITER 2 m dari pengetahuan umum.
- Peluang menembus dinding hanya faktor Gamow, bukan penampang reaksi. Batas kerapatan dan tekanan tokamak tidak dihitung.
