# Physic: Modul Radar dan Antena — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 17 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `radar`, `src/core/physics/radar.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: jarak dari waktu gema dan pemisahan dua sasaran.
- Menengah: antena parabola: penguatan dan lebar berkas.
- Lanjut: persamaan radar, luas pantul, dan cakrawala.

## Bedanya dengan modul lain
Gema, Sonar, dan USG memakai bunyi. Radio AM dan FM membahas panjang antena siaran. Radar dan antena parabola belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Jarak dari setengah waktu tempuh dan persamaan radar: https://en.wikipedia.org/wiki/Radar (terbaca dari ringkasan). Rumus pemisahan cτ/2 berasal dari pengetahuan umum.
- Penguatan, efisiensi 0,55–0,70, dan lebar berkas 70 λ/d: https://en.wikipedia.org/wiki/Parabolic_antenna (ringkasan).
- Luas pantul: https://en.wikipedia.org/wiki/Radar_cross-section (burung 0,01; pesawat tempur kecil 2–3; kargo sampai 100; F-117A 0,001 m²).
- Radar bandara 2,5–2,9 GHz, 1,3 MW, 34 dB: https://en.wikipedia.org/wiki/Airport_surveillance_radar. Halaman yang sama menulis 25 kW untuk radar umum, jadi daya di layar bisa diubah.
- Cakrawala 4,12√h dengan jari-jari Bumi 4/3: https://en.wikipedia.org/wiki/Horizon (ringkasan; hitungan kami 4,122).
- Lebar pita 1 MHz, derau 3 dB, batas 13 dB, dan menara 20 m adalah contoh.
