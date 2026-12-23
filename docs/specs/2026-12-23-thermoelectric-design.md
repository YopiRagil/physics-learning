# Physic: Modul Termoelektrik: Panas dan Listrik Bertukar — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `thermoelectric`, `src/core/physics/thermoelectric.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: termokopel.
- Menengah: modul Peltier.
- Lanjut: generator dan angka mutu ZT.

## Bedanya dengan modul lain
Belum ada modul yang membahas hubungan langsung panas dan listrik.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Kepekaan K 41, J 50, E 68 µV/°C: https://en.wikipedia.org/wiki/Thermocouple. Kalor Peltier dan panas Joule: https://en.wikipedia.org/wiki/Thermoelectric_effect dan https://en.wikipedia.org/wiki/Thermoelectric_heat_pump (beda suhu terbesar 65–75 K; modul contoh kami sekitar 69 K).
- ZT dan rumus efisiensi terbesar: https://en.wikipedia.org/wiki/Thermoelectric_materials (tanda akar hilang saat halaman diambil, kami lengkapi dari bentuk baku). Efisiensi khas 5–8%: https://en.wikipedia.org/wiki/Thermoelectric_generator. Pemeriksaan: 1.273 K dan ZT 3,5 memberi 36% (halaman: 33–37%).
- Pembagian panas Joule separuh ke tiap sisi hanya dari ringkasan. Sifat modul (0,05 V/K; 2 Ω; 0,5 W/K) adalah contoh.
