# Physic: Modul Tekanan Zat Padat — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `pressure`, `src/core/physics/pressure.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: alas kaki di tanah lembek.
- Menengah: paku yang ditekan ke papan.
- Lanjut: tekanan ban dan daya dukung tanah.

## Bedanya dengan modul lain
Fluida statis dan tekanan udara membahas fluida; tekanan zat padat belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- p = F/A dan contoh benda runcing: https://en.wikipedia.org/wiki/Pressure. Tekanan pada tanah (hak runcing 3.250 kPa, sepatu datar 17, sepatu salju 3,5, mobil 205, dan ban kira-kira sama dengan tekanan udaranya): https://en.wikipedia.org/wiki/Ground_pressure. Luas alas contoh kami menghasilkan nilai di sekitar angka itu.
- Daya dukung tanah: https://en.wikipedia.org/wiki/Bearing_capacity tidak memuat contoh angka. Kekuatan lumpur 60, tanah 250, dan aspal 1.000 kPa adalah contoh kami, begitu juga kekuatan papan 3, 40, dan 100 MPa.
- Dalamnya jejak dan dalamnya paku hanya gambaran.
