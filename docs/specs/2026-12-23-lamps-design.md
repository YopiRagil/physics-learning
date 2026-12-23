# Physic: Modul Lampu: Pijar sampai LED — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 13 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `lamps`, `src/core/physics/lamps.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: daya, biaya, dan panas empat jenis lampu.
- Menengah: kawat pijar: tegangan, cahaya, dan umur.
- Lanjut: LED putih: keping biru, fosfor, dan suhu warna.

## Bedanya dengan modul lain
Radiasi Benda Hitam membahas kurva pancaran, Listrik Rumah Tangga membahas biaya alat, Cahaya dan Warna membahas pencampuran warna. Perbandingan lampu, umur kawat, dan LED putih belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Efikasi: https://en.wikipedia.org/wiki/Luminous_efficacy (pijar 230 V 40 W 10,4 dan 100 W 13,8 lm/W; halogen 16,7–19,8; hemat energi 46–75; LED 75–217). Layar memakai 12, 17, 60, dan 100.
- Pangkat 3,4; 1,6; 0,42 dan umur −12 sampai −16: https://en.wikipedia.org/wiki/Lamp_rerating. Layar memakai −16, ujung yang paling tajam; dengan −12, umur pada 240 V menjadi sekitar 350 jam.
- Umur: pijar 1.000 jam dan hemat energi rata-rata 8.000 jam (https://en.wikipedia.org/wiki/Compact_fluorescent_lamp), LED rumah rata-rata 15.000 jam (https://en.wikipedia.org/wiki/LED_lamp, terbaca dari ringkasan). Umur halogen 2.000 jam dan suhu kawat 2.750 K adalah nilai contoh.
- Titik leleh wolfram 3.695 K terbaca dari ringkasan; halaman lain menulis 3.683 K.
- Pancaran terlihat dihitung antara 380 dan 780 nm sehingga sekitar 9%. Halaman lampu pijar menulis kurang dari 5% dari energi listrik.
- Fungsi warna CIE 1931 memakai pendekatan Wyman, Sloan, dan Shirley, sama dengan modul benda hitam. Suhu warna memakai rumus McCamy dari pengetahuan umum; untuk benda hitam 2.700, 4.000, dan 6.500 K hasilnya 2.726, 4.025, dan 6.499 K.
- Bentuk spektrum fosfor, hasil foton 92%, dan efisiensi keping adalah nilai contoh.
