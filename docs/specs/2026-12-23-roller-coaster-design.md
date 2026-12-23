# Physic: Modul Fisika Roller Coaster — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `roller-coaster`, `src/core/physics/roller-coaster.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: dua bukit dengan gesekan, batang energi ketinggian, gerak, dan panas.
- Menengah: loop lingkaran tanpa roda pengunci, syarat h ≥ 5/2 R, kereta lepas lalu bergerak parabola.
- Lanjut: loop lingkaran dibandingkan dengan klotoid setinggi sama, gaya g sepanjang loop.

## Bedanya dengan modul lain
Kerja dan energi memakai benda jatuh, balok, dan pegas. Gerak melingkar membahas tali dan tikungan mendatar. Loop tegak belum ada di keduanya.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Semua rumus diturunkan dari hukum Newton dan kekekalan energi. Kereta dianggap satu titik.
- Gesekan: panas = μ m g × jarak mendatar; tambahan gesekan di lengkungan diabaikan.
- Klotoid murni simetris adalah penyederhanaan. Batas gaya g untuk manusia tidak diberi angka karena belum ada sumbernya.
