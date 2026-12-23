# Physic: Modul Cermin Datar dan Periskop — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `mirror`, `src/core/physics/mirror.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: jarak bayangan dan cermin setengah tinggi badan.
- Menengah: banyak bayangan di antara dua cermin.
- Lanjut: periskop: sudut pandang dan cermin yang miring.

## Bedanya dengan modul lain
Optik geometri memuat cermin cekung dan cembung; cermin datar belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Bayangan maya, tegak, sama besar, dan sejauh bendanya: https://en.wikipedia.org/wiki/Plane_mirror. Dua cermin periskop sejajar dengan sudut 45°: https://en.wikipedia.org/wiki/Periscope.
- Tidak ditemukan di halaman: aturan setengah tinggi badan, 360°/θ − 1 (https://en.wikipedia.org/wiki/Kaleidoscope tidak memuat rumus umum), belokan 2δ, dan rumus sudut pandang. Semuanya diturunkan dari hukum pemantulan.
- Letak mata 12 cm di bawah puncak kepala adalah contoh.
