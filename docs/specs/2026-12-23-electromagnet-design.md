# Physic: Modul Elektromagnet: Bel dan Derek Magnet — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 3 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `electromagnet`, `src/core/physics/electromagnet.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: paku berlilit, klip, dan kompas.
- Menengah: bel listrik yang memutus arusnya sendiri.
- Lanjut: derek magnet dengan celah dan kejenuhan.

## Bedanya dengan modul lain
Medan Magnet Arus membahas kawat lurus dan motor, Bahan Magnet membahas histeresis. Penerapan elektromagnet belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Gaya B²A/(2μ₀), kejenuhan 1,6–2 T, dan rangkaian magnet dengan celah: https://en.wikipedia.org/wiki/Electromagnet (rumus celah terbaca dari ringkasan halaman).
- Cara kerja bel: https://en.wikipedia.org/wiki/Electric_bell. Arti faktor demagnetisasi: https://en.wikipedia.org/wiki/Demagnetizing_field.
- Rumus faktor demagnetisasi elipsoid panjang dari pengetahuan umum; batang silinder sungguhan sedikit berbeda. Hasilnya, batang 10 cm × 8 mm memperkuat medan sekitar 65 kali.
- Medan di kompas memakai pendekatan dipol, jadi kasar pada jarak dekat. Medan Bumi mendatar 40 μT adalah contoh; nilainya di Indonesia kurang lebih sebesar itu (pengetahuan umum). Jumlah klip hanya gambaran.
- Ukuran bel, tetapan tarikan magnetnya, dan pantulan pemukul adalah contoh yang dipilih supaya bel bekerja di sekitar 6 V.
