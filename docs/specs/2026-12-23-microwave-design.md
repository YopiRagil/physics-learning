# Physic: Modul Oven Gelombang Mikro — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `microwave`, `src/core/physics/microwave.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: waktu memanaskan air.
- Menengah: gelombang berdiri dan piring putar.
- Lanjut: daya tembus.

## Bedanya dengan modul lain
Gelombang elektromagnetik hanya menyebut gelombang mikro di spektrum.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Frekuensi, 12,2 cm, titik panas, efisiensi 50–64%, dan jaring pintu: https://en.wikipedia.org/wiki/Microwave_oven (sebagian hanya dari ringkasan). Bukan resonansi air: https://en.wikipedia.org/wiki/Dielectric_heating (penyerapan terbaik sekitar 10 GHz menurut halaman).
- ε' es 3,12–3,19: https://en.wikipedia.org/wiki/Relative_permittivity. Nilai lain (air 77/10, daging 50/16, minyak 2,5/0,15, ε'' es 0,003) adalah nilai khas dari pengetahuan umum dan TIDAK ditemukan di halaman yang dibaca. Halaman oven menulis daya tembus sekitar 1 cm untuk kebanyakan makanan; hitungan daging kami 0,9 cm.
- Rumus daya tembus dengan ε' dan ε'' tidak ditemukan di halaman; diturunkan dari indeks bias kompleks. Pola panas dua arah adalah penyederhanaan kami.
- Kalimat keselamatan (air lewat panas, jaring pintu) dari pengetahuan umum.
