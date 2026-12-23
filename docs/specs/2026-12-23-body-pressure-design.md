# Physic: Modul Tekanan pada Tubuh dan Tumbuhan — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; ini nomor 11 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `body-pressure`, `src/core/physics/body-pressure.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tekanan darah dari kaki sampai kepala, berdiri dan berbaring.
- Menengah: aliran di pembuluh yang menyempit (Hagen–Poiseuille).
- Lanjut: air naik ke puncak pohon: berat, gesekan, dan pori daun.

## Bedanya dengan modul lain
Fluida Statis membahas tekanan air, Tegangan Permukaan membahas pipa kapiler. Penerapannya pada tubuh dan tumbuhan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Tekanan darah istirahat orang dewasa di bawah 120/80 mmHg: https://en.wikipedia.org/wiki/Blood_pressure. Rumus rata-rata (diastolik + sepertiga selisih) hanya terbaca dari ringkasan halaman itu.
- Rumus Poiseuille dan syaratnya: https://en.wikipedia.org/wiki/Hagen%E2%80%93Poiseuille_equation.
- Kekentalan darah 3–4 mPa·s pada 37 °C dan massa jenis 1.060 kg/m³: https://en.wikipedia.org/wiki/Hemorheology.
- Kenaikan kapiler: https://en.wikipedia.org/wiki/Jurin%27s_law. Teori kohesi–tegangan dan pohon setinggi 100 m: https://en.wikipedia.org/wiki/Xylem.
- Letak jantung pada 72% tinggi badan, ukuran pembuluh, dan laju air di pohon adalah contoh kami. Hambatan di akar dan dinding sel tidak dihitung.
- Isi modul ini fisika, bukan nasihat kesehatan; layar dan pelajaran menyebutkannya.
