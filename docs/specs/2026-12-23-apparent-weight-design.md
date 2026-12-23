# Physic: Modul Berat Semu: Lift, Pesawat, dan Stasiun Berputar — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 5 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `apparent-weight`, `src/core/physics/apparent-weight.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: timbangan di dalam lift.
- Menengah: pesawat parabola.
- Lanjut: stasiun berputar, gravitasi semu, dan bola yang jatuh miring.

## Bedanya dengan modul lain
Hukum Newton membahas gaya normal, Gerak Melingkar membahas gaya sentripetal, Coriolis membahas kerangka berputar di Bumi. Berat semu belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Berat semu: https://en.wikipedia.org/wiki/Apparent_weight. Pesawat parabola (naik 45°, sekitar 2 g, sekitar 25 dari 65 detik): https://en.wikipedia.org/wiki/Reduced-gravity_aircraft. Simulasi kami memberi 23,7 dari 66 detik.
- Batas nyaman 2 rpm: https://en.wikipedia.org/wiki/Artificial_gravity. Rumus ω²r dari pengetahuan umum.
- Gravitasi 89% pada 400 km dihitung dari (6.371 / 6.771)².
- Rumus tempat jatuh bola diturunkan sendiri dari gerak lurus bola dan putaran lantai.
- Penerbangan dihitung dengan gaya dorong sama dengan hambatan udara pada semua bagian, jadi laju akhirnya sama dengan laju awal.
