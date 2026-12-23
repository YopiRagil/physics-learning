# Physic: Modul Kompor Induksi dan Pengisian Nirkabel — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 12 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `induction-cooker`, `src/core/physics/induction-cooker.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tiga jenis kompor dan efisiensinya.
- Menengah: efek kulit dan bahan panci.
- Lanjut: pengisian nirkabel: kopling dan faktor kualitas.

## Bedanya dengan modul lain
Arus Pusar membahas pengereman, Medan Magnet membahas induksi, Transformator membahas inti besi. Pemanasan induksi dan kopling tanpa inti belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Efisiensi kompor, sifat logam, dan kedalaman kulit pada 24 kHz: https://en.wikipedia.org/wiki/Induction_cooking. Halaman itu menulis efisiensi induksi 71–77%, listrik 40–80%, dan gas 30–44%; layar memakai 74, 70, dan 40%.
- Hambat jenis tembaga di tabel halaman itu salah ketik (0,00173); dipakai 0,0173 × 10⁻⁶ Ωm. Kedalaman kulit: https://en.wikipedia.org/wiki/Skin_effect.
- Efisiensi maksimum: https://en.wikipedia.org/wiki/Resonant_inductive_coupling. Tanda akar pada U = k√(Q₁Q₂) hilang di teks yang terbaca; dipakai bentuk bakunya. Frekuensi dan jarak Qi: https://en.wikipedia.org/wiki/Qi_(standard). Uji Pixel 4 (+39% dan +80%): https://en.wikipedia.org/wiki/Inductive_charging.
- Kumparan dianggap kehilangan panas seperti pelat tembaga tebal. Ini model sederhana yang cocok dengan pernyataan sumber bahwa panas di kumparan dan panci hampir sama untuk logam bukan besi.
- Kopling dihitung dengan rumus Neumann untuk satu lilitan rata-rata berjari-jari 21 mm; lebar lilitan 5 mm diperlakukan sebagai jarak tambahan. Ukuran kumparan adalah nilai contoh dan pelat feri diabaikan.
