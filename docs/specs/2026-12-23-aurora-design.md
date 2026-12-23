# Physic: Modul Aurora dan Medan Magnet Bumi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `aurora`, `src/core/physics/aurora.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: ketinggian dan warna cahaya dari energi elektron.
- Menengah: jarak magnetopause.
- Lanjut: cermin magnet dan kerucut hilang.

## Bedanya dengan modul lain
Partikel bermuatan membahas medan seragam di laboratorium; medan dipol Bumi dan aurora belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Zona aurora berpusat di lintang 67°: https://en.wikipedia.org/wiki/Aurora. Panjang gelombang dan umur keadaan oksigen hanya dari ringkasan halaman itu. Ketinggian tiap warna tidak ditemukan.
- Medan dipol dan B₀ = 3,12 × 10⁻⁵ T: https://en.wikipedia.org/wiki/Dipole_model_of_Earth%27s_magnetic_field. Halaman itu memperingatkan bahwa dipol kurang tepat di atas L sekitar 3.
- Keseimbangan tekanan dan jarak khas 6–15 jari-jari Bumi: https://en.wikipedia.org/wiki/Magnetopause. Laju angin 250–750 km/s: https://en.wikipedia.org/wiki/Solar_wind. Dibaca 2026-12-23.
- Kerucut hilang: halaman https://en.wikipedia.org/wiki/Magnetic_mirror memuat perbandingan cermin; bentuk sin² α = B/Bmaks kami turunkan dari tetapnya v⊥²/B. Waktu bolak-balik dihitung numerik dan cocok dalam 4% dengan pendekatan baku 1,30 − 0,56 sin α.
- Dari pengetahuan umum, tidak dibaca: jarak tembus elektron 4,3 × 10⁻⁷ + 5,36 × 10⁻⁶ E^1,67 g/cm² (Rees), tabel kerapatan atmosfer baku 1976, letak puncak cahaya pada 45% jarak tembus, batas warna 100 dan 190 km, dan bentuk ekor magnetosfer.
- Pemeriksaan: L = 6,6 berujung di lintang 66,9°, cocok dengan pusat zona aurora.
