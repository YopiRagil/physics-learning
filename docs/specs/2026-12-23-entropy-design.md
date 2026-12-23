# Physic: Modul Entropi dan Arah Waktu — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga modul berikutnya setelah daftar 14 topik SMP selesai; topiknya dipilih Claude karena belum ada di modul lain (**[Saya]**).

## Tujuan (id `entropy`, `src/core/physics/entropy.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: gas menyebar setelah sekat dibuka, dan peluang kembali.
- Menengah: entropi dua balok yang bertukar kalor.
- Lanjut: kuanta energi pada dua zat padat Einstein.

## Bedanya dengan modul lain
Mesin Kalor dan Siklus Carnot menyebut entropi, tetapi asalnya dari peluang dan banyak susunan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Hukum kedua untuk sistem terisolasi: https://en.wikipedia.org/wiki/Second_law_of_thermodynamics.
- dS = dQ/T, S = k ln Ω, dan perubahan entropi saat dipanaskan: https://en.wikipedia.org/wiki/Entropy (sebagian dari ringkasan halaman).
- Banyak susunan: https://en.wikipedia.org/wiki/Einstein_solid.
- Kalor jenis tembaga 385 J/(kg·K) dan 1/T = dS/dE dari pengetahuan umum. Lama perpindahan kalor di animasi adalah contoh.
- Lompatan acak memilih osilator asal dan tujuan dengan peluang sama, sehingga semua susunan akhirnya sama mungkin. Diperiksa: simpangan simulasi 6,35 kuanta, hitungan persis 6,47.
