# Physic: Modul Besaran dan Satuan — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; ini nomor 9 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `units`, `src/core/physics/units.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tangga satuan metrik untuk panjang, luas, dan volume.
- Menengah: km/jam dan m/s dengan mobil yang menjatuhkan bendera tiap detik.
- Lanjut: analisis dimensi untuk periode bandul.

## Bedanya dengan modul lain
Pengukuran membahas vektor, alat ukur, dan ketidakpastian; mengubah satuan dan memeriksa rumus lewat satuan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Tujuh besaran pokok dan satuannya: https://en.wikipedia.org/wiki/International_System_of_Units.
- 1 L = 1 dm³: https://en.wikipedia.org/wiki/Litre.
- Analisis dimensi tidak memberi tetapan tanpa satuan: https://en.wikipedia.org/wiki/Dimensional_analysis. Contoh di halaman itu memakai pegas; contoh bandul kami turunkan sendiri.
- g di Bulan 1,62 m/s² dan rumus bandul berasal dari pengetahuan umum. Tetapan tebakan dicocokkan untuk tali 1 m di Bumi supaya bisa dibandingkan.
