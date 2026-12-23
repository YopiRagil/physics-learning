# Physic: Modul Superkonduktor — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `superconductor`, `src/core/physics/superconductor.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: pelat didinginkan sampai magnet melayang.
- Menengah: efek Meissner pada bola, medan kritis terhadap suhu.
- Lanjut: SQUID, dua sambungan lemah dan kuantum fluks.

## Bedanya dengan modul lain
Arus pusar membahas logam biasa yang mengerem magnet. Superkonduktor belum ada di modul lain.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Suhu kritis dan medan kritis raksa, timbal, timah, niobium: https://en.wikipedia.org/wiki/List_of_superconductors, dibaca 2026-12-23. Halaman itu menulis YBCO 95 K; kami memakai 92 K dari pengetahuan umum. **Perlu dicocokkan.**
- Bc(T) = Bc(0)[1 − (T/Tc)²]: https://en.wikipedia.org/wiki/Critical_field. Beda dengan penghantar sempurna: https://en.wikipedia.org/wiki/Meissner_effect.
- Φ₀: NIST CODATA 2022, https://physics.nist.gov/cgi-bin/cuu/Value?flxquhs2e.
- Tidak ditemukan di halaman yang dibaca: rumus Ic = 2I₀|cos(πΦ/Φ₀)| dan V = (R/2)√(I² − Ic²) (model sambungan teredam yang baku), serta awal keadaan antara bola pada 2/3 Bc (kami turunkan dari faktor demagnetisasi 1/3).
- Tinggi layang diturunkan dari dipol cermin di atas penolak medan sempurna yang luas; penjepitan fluks diabaikan.
- Bentuk kurva hambatan hanya ilustrasi.
