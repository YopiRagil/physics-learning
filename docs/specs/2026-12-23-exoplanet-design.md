# Physic: Modul Eksoplanet: Planet di Bintang Lain — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `exoplanet`, `src/core/physics/exoplanet.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: transit.
- Menengah: goyangan bintang.
- Lanjut: zona layak huni.

## Bedanya dengan modul lain
Tata Surya dan bintang tidak membahas planet lain.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Bumi di depan Matahari sekitar 80 per sejuta dan peluang 0,47%: https://en.wikipedia.org/wiki/Methods_of_detecting_exoplanets. Jupiter 12,4 m/s dan Bumi 0,09 m/s: https://en.wikipedia.org/wiki/Doppler_spectroscopy (model 12,5 dan 0,09).
- Suhu setimbang 278,3 K dan Bumi 255 K: https://en.wikipedia.org/wiki/Planetary_equilibrium_temperature. Batas 0,99 dan 1,67 SA (Kopparapu 2013) hanya dari ringkasan https://en.wikipedia.org/wiki/Habitable_zone; penskalaan dengan cahaya mengabaikan warna bintang.
- 51 Pegasi: https://en.wikipedia.org/wiki/51_Pegasi dan https://en.wikipedia.org/wiki/51_Pegasi_b (4,23 hari, 55,8 m/s, 0,61 massa Jupiter). Bintang TRAPPIST-1: https://en.wikipedia.org/wiki/TRAPPIST-1 (halaman memuat dua suhu; tidak dipakai dalam hitungan).
- Albedo Venus sekitar 75% dan Bumi 30% dari pengetahuan umum. Penggelapan tepi bintang diabaikan.
