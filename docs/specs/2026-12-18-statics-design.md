# Physic: Modul Statika dan Keseimbangan Benda Tegar — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (statika, tegangan permukaan dan viskositas, pengukuran dan vektor, atom dan zat padat) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Syarat keseimbangan (jumlah gaya nol dan jumlah torsi nol) dipakai untuk menjawab: kapan jungkat-jungkit seimbang, berapa gaya tiap tumpuan jembatan, dan seberapa kasar lantai agar tangga tidak tergelincir. Rotasi dibahas di modul Rotasi; modul ini khusus keseimbangan statis. **[Saya]**

## 2. Tujuan (id `statics`, rumus di `src/core/physics/statics.ts`)
- **Dasar (`lever`):** jungkat-jungkit. Dua massa pada jarak berbeda dari tumpu. Layar: torsi kiri dan kanan (m g d), torsi neto, papan miring ke sisi dengan torsi lebih besar (digambar miring tetap, bukan animasi jatuh) atau datar bila seimbang; jarak seimbang massa kanan m₁d₁/m₂.
- **Menengah (`beam`):** balok seragam sepanjang 4 m di atas dua tumpuan (di 0,5 m dan 3,5 m dari ujung kiri) dengan satu beban titik. Layar: gaya kedua tumpuan (panah sebanding), jumlah = berat total, keseimbangan torsi; posisi beban dibatasi 0,5 sampai 3,5 m sehingga kedua tumpuan selalu menekan (N ≥ 0).
- **Lanjut (`ladder`):** tangga seragam panjang 4 m bersandar pada dinding licin, lantai kasar. Orang berdiri pada fraksi s panjang tangga. Layar: N lantai = (M+m)g, gaya dinding = gaya gesek = (M/2 + m s) g / tan θ, koefisien gesek statis minimum μ = gaya dinding / N lantai, panah gaya; peringatan teks bila μ minimum melebihi 1 (di luar nilai khas permukaan biasa, tanpa klaim pasti).
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan pusat massa umum, bukan struktur rangka, bukan tegangan dalam balok, bukan gesek di dinding, bukan tangga yang tergelincir (hanya cek μ minimum), bukan animasi dinamis.

## 4. Anti-goal **[Saya]**
Pelajar mengira gaya tumpuan masing-masing setengah berat (bergantung posisi beban); mengira torsi memakai panjang miring (jarak tegak lurus ke garis gaya, di sini jarak mendatar); mengira keseimbangan hanya syarat gaya; mengira gesek bergantung massa (di sini μ minimum bergantung θ dan posisi orang); angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: m₁ 1 sampai 10 kg (langkah 1; awal 4), d₁ 0,5 sampai 3,0 m (langkah 0,5; awal 2,0), m₂ 1 sampai 10 kg (langkah 1; awal 2), d₂ 0,5 sampai 3,0 m (langkah 0,5; awal 3,0). Awal: torsi kiri 78,5 N·m, kanan 58,8 N·m (miring ke kiri).
- Menengah: massa balok 5 sampai 50 kg (langkah 5; awal 20), massa beban 0 sampai 100 kg (langkah 5; awal 50), posisi beban 0,5 sampai 3,5 m (langkah 0,25; awal 2,0). Beban 0 diizinkan (gunakan `loadMass` 0; fungsi menerima nol).
- Lanjut: sudut θ 40 sampai 80° (langkah 5; awal 60), massa tangga 5 sampai 30 kg (langkah 5; awal 10), massa orang 0 sampai 90 kg (langkah 10; awal 60), posisi orang 0 sampai 1 (fraksi panjang; langkah 0,1; awal 0,5).

## 6. Tampilan
`src/modules/statics/scenes/`: `view.ts`, `lever.ts`, `beam.ts`, `ladder.ts` (semua statis). Letak: grup Mekanika setelah Rotasi Benda Tegar. Id `statics`, judul "Statika dan Keseimbangan Benda Tegar".

## 7. Nilai acuan (skrip Node)
Dasar awal: seesawNetTorque −19,6 N·m; jarak seimbang 4,0 m untuk m₁ 4, d₁ 2, m₂ 2. Menengah (20 kg, 50 kg di 2,0 m): 343,2 N dan 343,2 N. Menengah (50 kg, 100 kg di 3,5 m): 245,2 N dan 1225,8 N. Lanjut (10 kg, 60 kg, s 0,5, 60°): dinding 198,2 N, N lantai 686,5 N, μ minimum 0,289.

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. Teks `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
