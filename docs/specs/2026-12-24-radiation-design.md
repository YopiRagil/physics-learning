# Physic: Modul Detektor Radiasi, Dosis, dan Karbon-14 — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 21 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `radiation`, `src/core/physics/radiation.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: pencacah Geiger, jarak, dan penahan.
- Menengah: dosis: waktu, jarak, penahan, dan pembandingnya.
- Lanjut: penanggalan karbon-14, ketidakpastian, dan kontaminasi.

## Bedanya dengan modul lain
Fisika Inti membahas waktu paruh, energi ikat, dan aktivitas, serta menyinggung penanggalan karbon. Sinar-X membahas bayangan rontgen. Pencacah, dosis, dan kontaminasi sampel belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24; "ringkasan" berarti angkanya terbaca dari ringkasan halaman, bukan dari teksnya langsung.
- Tabung Geiger: https://en.wikipedia.org/wiki/Geiger_counter dan https://en.wikipedia.org/wiki/Geiger%E2%80%93M%C3%BCller_tube (400–900 V, efisiensi gamma sekitar 1%, waktu mati 50–100 µs, jangkauan alfa di bawah 5 cm). Rumus waktu mati n = N/(1 + Nτ) berasal dari pengetahuan umum.
- Faktor bobot ICRP 103: https://en.wikipedia.org/wiki/Equivalent_dose. Batas umum 1 mSv per tahun: https://en.wikipedia.org/wiki/Sievert (ringkasan).
- Latar alam rata-rata 2,4 mSv per tahun: https://en.wikipedia.org/wiki/Background_radiation; rontgen dada 20 µSv dari ringkasan halaman itu.
- Tebal paruh timbal 1 cm untuk contoh sinar gamma: https://en.wikipedia.org/wiki/Gamma_ray (ringkasan). Untuk Ir-192 hanya 4,8 mm: https://en.wikipedia.org/wiki/Half-value_layer.
- Umur 8.267 ln(N₀/N), perbandingan 1,25 × 10⁻¹², batas sekitar 50.000 tahun: https://en.wikipedia.org/wiki/Radiocarbon_dating. Halaman itu menyebut 5.700 ± 30 tahun sebagai nilai terbaru; kami memakai 5.730 agar cocok dengan 8.267. Aktivitas 14,4 per menit per gram kami hitung dari perbandingan itu.
- Pemeriksaan: 17.000 tahun dengan 1% karbon modern menjadi 16.450 (halaman: sekitar 600 tahun lebih muda), 34.000 menjadi 30.110 (halaman: meleset sekitar 4.000 tahun).
- Sumber 10.000 per detik, 100 µSv/jam pada 1 m, daya tembus penahan, dan latar 0,5 per detik adalah contoh. Modul ini bukan panduan proteksi radiasi atau nasihat medis.
