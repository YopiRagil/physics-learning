# Physic: Modul Nada dan Warna Bunyi Alat Musik — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga modul berikutnya setelah daftar 14 topik SMP selesai; topiknya dipilih Claude karena belum ada di modul lain (**[Saya]**).

## Tujuan (id `timbre`, `src/core/physics/timbre.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: nada yang sama dari empat alat musik.
- Menengah: deret Fourier gelombang kotak, gergaji, dan segitiga.
- Lanjut: senar yang dipetik: nada, fret, dan harmonik.

## Bedanya dengan modul lain
Bunyi dan Gelombang Berdiri membahas simpul, perut, dan pipa. Bentuk gelombang dan campuran harmonik belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Peran harmonik: https://en.wikipedia.org/wiki/Timbre. Klarinet menghasilkan terutama harmonik ganjil: https://en.wikipedia.org/wiki/Clarinet (ringkasan) dan https://en.wikipedia.org/wiki/Square_wave_(waveform).
- Deret Fourier: https://en.wikipedia.org/wiki/Square_wave_(waveform), https://en.wikipedia.org/wiki/Triangle_wave, https://en.wikipedia.org/wiki/Sawtooth_wave. Lonjakan sekitar 9%: https://en.wikipedia.org/wiki/Gibbs_phenomenon.
- Frekuensi senar: https://en.wikipedia.org/wiki/String_vibration. Setengah nada: https://en.wikipedia.org/wiki/Equal_temperament.
- Resep harmonik empat alat musik adalah contoh yang dibulatkan, bukan hasil pengukuran.
- Rumus harmonik senar yang dipetik (sebanding sin(nπp)/n²) diturunkan dari deret Fourier bentuk segitiga, tidak dicek ke halaman sumber. Senar 65 cm dan 3,9 g/m adalah contoh.
