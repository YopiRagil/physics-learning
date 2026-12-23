# Physic: Modul Jembatan: Rangka, Kabel, dan Angin — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `bridge`, `src/core/physics/bridge.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: gaya batang pada rangka Warren saat truk lewat.
- Menengah: kabel utama jembatan gantung.
- Lanjut: pusaran angin dan resonansi.

## Bedanya dengan modul lain
Statika membahas tangga dan papan; resonansi di modul bandul tidak memuat angin.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Batang rangka hanya ditarik atau ditekan: https://en.wikipedia.org/wiki/Truss_bridge dan https://en.wikipedia.org/wiki/Warren_truss. Kabel berbeban jalan berbentuk parabola: https://en.wikipedia.org/wiki/Suspension_bridge. Bentang Golden Gate 1.280 m: https://en.wikipedia.org/wiki/Golden_Gate_Bridge. Lendutan kabelnya tidak ditemukan di halaman; 11% adalah contoh kami.
- Tacoma Narrows (angin 64 km/jam, dek 2,4 m, sebab kibaran aeroelastik): https://en.wikipedia.org/wiki/Tacoma_Narrows_Bridge_(1940). Frekuensi 0,2 Hz hanya dari ringkasan halaman.
- f = St U / L: https://en.wikipedia.org/wiki/Strouhal_number (0,2 untuk silinder). Nilai 0,11 untuk dek tumpul dari pengetahuan umum.
- Gaya batang dihitung dengan menyelesaikan keseimbangan semua sambungan; pada truk di tengah cocok dengan cara potongan (R × 15 / h).
- Rumus H = wL²/(8d) kami turunkan dari keseimbangan. Massa dek 4.250 kg/m, bagian gaya angkat 0,2, dan tegangan kerja 600 MPa adalah contoh.
