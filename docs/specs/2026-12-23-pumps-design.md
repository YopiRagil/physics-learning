# Physic: Modul Pompa dan Sifon — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 11 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `pumps`, `src/core/physics/pumps.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: pompa isap dan batas 10 m.
- Menengah: sifon dengan gesekan dan tekanan di puncak.
- Lanjut: titik kerja pompa sentrifugal.

## Bedanya dengan modul lain
Fluida Dinamis membahas Bernoulli dan Torricelli, Hidrolik membahas gaya dan silinder. Pompa isap, sifon, dan kurva pompa belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Batas pompa tangan sekitar 7 m: https://en.wikipedia.org/wiki/Hand_pump. Sifon, kecepatan, dan batas sekitar 10 m: https://en.wikipedia.org/wiki/Siphon (rumus terbaca dari ringkasan).
- Daya pompa ρgQH/η: https://en.wikipedia.org/wiki/Centrifugal_pump. Gesekan pipa: https://en.wikipedia.org/wiki/Darcy%E2%80%93Weisbach_equation.
- Hukum afinitas adalah pengetahuan umum; halaman sumbernya tidak bisa dibuka.
- Faktor gesekan 0,025, rugi masuk 0,5, kurva pompa (32 m, 3 liter/detik), efisiensi 60%, dan hambatan pipa adalah nilai contoh.
- Sifon dianggap putus saat tekanan puncak sama dengan tekanan uap air 28 °C. Halaman Siphon mencatat bahwa air tanpa gas bisa lebih tinggi di laboratorium; hal ini ditulis di layar.
