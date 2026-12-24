# Physic: Modul Kereta Maglev — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 18 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `maglev`, `src/core/physics/maglev.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: levitasi tarik dan kendali umpan balik.
- Menengah: motor sinkron linear.
- Lanjut: levitasi elektrodinamik: gaya angkat dan hambat terhadap laju.

## Bedanya dengan modul lain
Superkonduktor membahas efek Meissner, Elektromagnet membahas derek, Arus Pusar membahas rem. Kereta maglev belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24; "ringkasan" berarti angkanya terbaca dari ringkasan halaman, bukan dari teksnya langsung.
- Rekor 603 km/jam (L0, 2015) dan 431 km/jam (Shanghai): https://en.wikipedia.org/wiki/Maglev. Celah sekitar 15 mm: ringkasan halaman yang sama.
- Ketidakstabilan dan perlunya kendali dari posisi dan perubahannya: https://en.wikipedia.org/wiki/Electromagnetic_suspension. Halaman itu tidak memuat rumus gayanya; F = B²A/(2μ₀) dan F ∝ (I/celah)² berasal dari pengetahuan umum. Waktu tumbuh √(d/2g) kami turunkan darinya.
- v = 2τf: https://en.wikipedia.org/wiki/Linear_induction_motor. Dorongan ∝ sin(sudut beban) berasal dari teori umum motor sinkron.
- Perlunya roda pada laju rendah: https://en.wikipedia.org/wiki/Electrodynamic_suspension. Halaman itu tidak memuat rumus gaya terhadap laju; v²/(v² + v₀²) dan v₀/v adalah model kumparan R–L dari pengetahuan umum.
- Luas kutub 1 m², kecepatan kendali, gaya angkat terbesar 5 kali berat, panjang gelombang 1 m, dan laju khas adalah contoh.
