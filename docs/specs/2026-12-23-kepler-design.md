# Physic: Modul Hukum Kepler — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 1 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `kepler`, `src/core/physics/kepler.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: elips dan luas sapuan yang sama.
- Menengah: periode delapan planet dan massa bintang.
- Lanjut: energi, momentum sudut, dan potensial efektif.

## Bedanya dengan modul lain
Gravitasi membahas gaya dan orbit bundar, Komet membahas orbit lonjong Komet Halley, Hohmann membahas pindah orbit. Ketiga hukum Kepler sendiri belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Ketiga hukum dan tabel planet: https://en.wikipedia.org/wiki/Kepler%27s_laws_of_planetary_motion (tabelnya terbaca dari ringkasan halaman).
- Eksentrisitas planet: https://en.wikipedia.org/wiki/Orbital_eccentricity. Potensial efektif: https://en.wikipedia.org/wiki/Effective_potential.
- Eksentrisitas Uranus (0,0472) tidak terbaca di halaman itu dan tidak dipakai di layar.
- Luas sapuan dihitung ulang dari posisi: sama di setiap bagian orbit untuk e = 0 sampai 0,8.
- Hitungan periode planet memakai T² = a³ tanpa massa planet, sehingga Jupiter 11,869 tahun (tabel: 11,863).
