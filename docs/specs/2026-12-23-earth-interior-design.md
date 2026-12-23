# Physic: Modul Bagian Dalam Bumi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; ini nomor 12 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `earth-interior`, `src/core/physics/earth-interior.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: turun menembus kerak, mantel, inti luar, dan inti dalam.
- Menengah: gravitasi dan tekanan di dalam Bumi.
- Lanjut: aliran panas dan sumur panas bumi.

## Bedanya dengan modul lain
Gelombang Seismik membahas gempa dan jarak pusatnya; Gravitasi membahas gaya di luar Bumi. Bagian dalam Bumi belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Kerak 5–70 km, mantel sampai 2.890 km, inti luar cair, inti dalam padat: https://en.wikipedia.org/wiki/Internal_structure_of_Earth. Batas inti dalam 5.150 km dari ringkasan halaman itu dan dari https://en.wikipedia.org/wiki/Geothermal_gradient.
- Kenaikan suhu 25–30 °C/km, batas inti dalam 5.650 ± 600 K, tekanan pusat sekitar 360 GPa: https://en.wikipedia.org/wiki/Geothermal_gradient.
- Massa jenis empat lapisan dibulatkan sendiri dan dipilih supaya massa totalnya 5,98 × 10²⁴ kg. Hasil tekanan pusatnya 344 GPa, sedikit di bawah perkiraan ahli.
- Kurva suhu di antara titik-titik itu, terutama batas mantel dan inti (sekitar 3.700 °C), adalah taksiran dari pengetahuan umum.
- Daya hantar batuan (3; 2,5; 1,5 W/(m·K)), hukum Fourier, lubang bor 12 km, dan batas pemanfaatan suhu tidak dicek ke halaman sumber.
