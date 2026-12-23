# Physic: Modul Komet dan Meteor — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; ini nomor 14 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `comet`, `src/core/physics/comet.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: orbit lonjong seperti Komet Halley, periode dan laju.
- Menengah: ekor gas dan ekor debu dari lintasan butiran.
- Lanjut: batu kecil terbakar di atmosfer.

## Bedanya dengan modul lain
Transfer Hohmann membahas perpindahan orbit; Tata Surya membahas Bumi dan Bulan. Komet dan meteor belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Ukuran inti dan ekor komet: https://en.wikipedia.org/wiki/Comet. Arah dan bentuk kedua ekor dari ringkasan halaman itu.
- Komet Halley (0,593 dan 35,14 au, 74,7 tahun, 1986 dan 2061): https://en.wikipedia.org/wiki/Halley%27s_Comet. Hitungan kami 75,4 tahun karena tarikan planet diabaikan.
- Laju masuk 11–72 km/s dan istilah meteoroid, meteor, meteorit: https://en.wikipedia.org/wiki/Meteoroid. Ketinggian 70–110 km: https://en.wikipedia.org/wiki/Meteor_shower.
- Persamaan vis-viva: https://en.wikipedia.org/wiki/Vis-viva_equation, dipakai ulang dari `hohmann.ts`.
- β ≈ 0,57 / (ρ s) dari pengetahuan umum (Burns dkk., 1979), tidak dicek ke halaman sumber. Orbit parabola memakai persamaan Barker, dan butiran dihitung bertahap.
- Persamaan pengikisan meteor adalah model baku satu benda; nilai 6 MJ/kg, 50%, dan C_d = 1 adalah contoh. Laju Perseid 59 km/s dari pengetahuan umum. Batu tidak pecah dan gravitasi diabaikan.
