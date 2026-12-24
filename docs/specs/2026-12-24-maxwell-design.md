# Physic: Modul Persamaan Maxwell — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 29 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `maxwell`, `src/core/physics/maxwell.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: keempat hukum sebagai perbandingan antara permukaan atau lintasan tertutup dan sumber di dalamnya.
- Menengah: arus perpindahan dan medan magnet di celah kapasitor.
- Lanjut: muka gelombang; dua hukum hanya cocok pada satu laju; aliran energi.

## Bedanya dengan modul lain
Potensial Listrik memakai hukum Gauss untuk bola bermuatan, Medan Magnet Arus membahas medan kawat, Medan Magnet dan Induksi membahas generator, dan Kapasitor membahas pengisian. Gelombang Elektromagnetik sudah menampilkan gelombang sinus, 1/√(ε₀μ₀), dan intensitas. Di sini keempat hukum disatukan, dan laju cahaya diturunkan dari dua lintasan uji, bukan disebutkan.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 (potongan teksnya, bukan seluruh halaman).
- Empat hukum, tidak adanya kutub tunggal, tahun 1861–1862, dan c = 1/√(ε₀μ₀): https://en.wikipedia.org/wiki/Maxwell%27s_equations.
- Kapasitor yang diisi, medan magnet di celah, dan catatan bahwa ini bukan arus muatan: https://en.wikipedia.org/wiki/Displacement_current. Rumus B di dalam (r < R) dan di luar pelat tidak saya temukan di potongan yang dibaca; kami turunkan dari hukum Ampère–Maxwell.
- Laju 1/√(με) di dalam medium dan sifat melintang: https://en.wikipedia.org/wiki/Electromagnetic_wave_equation. Penurunan dengan muka gelombang dan dua lintasan berasal dari pengetahuan umum (cara buku teks).
- Vektor Poynting, satuan W/m²: https://en.wikipedia.org/wiki/Poynting_vector. Tetapan Matahari 1.361 W/m²: https://en.wikipedia.org/wiki/Solar_constant.
- n = √(ε_r μ_r): https://en.wikipedia.org/wiki/Refractive_index. Indeks bias air 1,333 dan kaca 1,5 adalah nilai umum yang dibulatkan.
- ε₀ dan μ₀ dari `constants.ts`.
- Daerah medan 100 cm², batas animasi 1.000 kV/m, dan banyaknya garis medan adalah contoh. Medan tepi kapasitor diabaikan.
