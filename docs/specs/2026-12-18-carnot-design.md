# Physic: Modul Mesin Kalor dan Siklus Carnot — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (efek Doppler dan desibel, transformator, difraksi cahaya, mesin kalor Carnot) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Kalor dan Termodinamika serta Gas Ideal belum membahas mesin kalor dan batas efisiensinya. **[Saya]**

## 2. Tujuan (id `carnot`, rumus di `src/core/physics/carnot.ts`; gas ideal monoatomik γ = 5/3)
- **Dasar (`efficiency`):** batas efisiensi η = 1 − T_c/T_h (kelvin), bar efisiensi dan aliran energi; juga COP pendingin ideal T_c/(T_h − T_c) disebut.
- **Menengah (`engine`):** mesin dengan kalor masuk Q_h dan fraksi dari efisiensi Carnot. Layar: W = ηQ_h, Q_c = Q_h − W, diagram aliran (Sankey sederhana), η nyata dibanding η Carnot.
- **Lanjut (`cycle`):** siklus Carnot 0,1 mol gas pada diagram P–V, V₁ = 1,00 L tetap. Layar: empat keadaan sudut, kalor masuk dan keluar tiap isoterm, kerja bersih = luas siklus, η = W/Q_h = 1 − T_c/T_h.
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan entropi (disebut), bukan siklus Otto, Diesel, atau Rankine, bukan mesin nyata dengan gesek dan laju terbatas, bukan hukum ketiga, bukan penurunan lengkap ln(V₂/V₁) dan adiabat dari hukum pertama.

## 4. Anti-goal **[Saya]**
Pelajar mengira mesin bisa 100 persen efisien (T_c = 0 tak tercapai); mengira efisiensi bergantung pada zat kerja (bergantung hanya T_h dan T_c); mengira suhu dalam derajat Celsius dipakai langsung (kelvin); mengira mesin nyata mencapai Carnot (batas atas); mengira kalor buang bisa nol; mengira kerja = Q_h (W = Q_h − Q_c); angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: T_h 500 sampai 1000 K (langkah 50; awal 600), T_c 250 sampai 450 K (langkah 10; awal 300). Awal: η = 50,0 persen; COP pendingin T_c 270 K dan T_h 300 K = 9,00 (contoh teks).
- Menengah: T_h dan T_c seperti Dasar, Q_h 500 sampai 2000 J (langkah 100; awal 1000), fraksi Carnot 20 sampai 100 persen (langkah 10; awal 60). Awal: η Carnot 50,0 persen; η nyata 30,0 persen; W = 300 J; Q_c = 700 J. Fraksi 100 persen: W = 500 J.
- Lanjut: T_h 500 sampai 1000 K (langkah 50; awal 600), T_c 250 sampai 450 K (langkah 10; awal 300), rasio ekspansi V₂/V₁ (pilihan 1,5; 2; 3; 4; awal 2). Awal: P₁ 498,9 kPa pada 1,000 L; P₂ 249,4 kPa pada 2,000 L; P₃ 44,09 kPa pada 5,657 L; P₄ 88,19 kPa pada 2,828 L; Q_h 345,8 J; Q_c 172,9 J; W 172,9 J; η 50,0 persen.

## 6. Tampilan
`src/modules/carnot/scenes/`: `view.ts`, `efficiency.ts`, `engine.ts`, `cycle.ts` (semua statis). Letak: grup Panas setelah Gas Ideal. Id `carnot`, judul "Mesin Kalor dan Siklus Carnot".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
