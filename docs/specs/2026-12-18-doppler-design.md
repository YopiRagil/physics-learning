# Physic: Modul Efek Doppler, Desibel, dan Layangan — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (efek Doppler dan desibel, transformator, difraksi cahaya, mesin kalor Carnot) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Bunyi tidak membahas efek Doppler, taraf intensitas, dan layangan (tertulis sebagai non-goal di sana). Modul ini melengkapinya. **[Saya]**

## 2. Tujuan (id `doppler`, rumus di `src/core/physics/doppler.ts`; laju bunyi 343,2 m/s pada 20 °C dari `speedOfSound(20)`)
- **Dasar (`doppler`):** sumber bunyi dan pengamat bergerak sepanjang garis penghubung. Layar: f′ = f (v + v_o)/(v − v_s), panjang gelombang di depan dan di belakang sumber (muka gelombang digambar skematis), pengamat mendengar nada lebih tinggi atau lebih rendah.
- **Menengah (`level`):** sumber titik. Layar: I = P/(4πr²), taraf intensitas β = 10 log₁₀(I/I₀) dengan I₀ = 10⁻¹² W/m², jarak dua kali lipat menurunkan sekitar 6 dB, N sumber sama bertambah 10 log N dB (intensitas dijumlah, sumber tak koheren).
- **Lanjut (`beats`):** dua nada sinus berdekatan. Layar: jumlah gelombang dalam 1 detik dengan selubung (amplitudo a₁ + a₂ dan |a₁ − a₂|), frekuensi layangan |f₁ − f₂|, frekuensi rata-rata (f₁ + f₂)/2.
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan gelombang kejut (sumber ≥ laju bunyi), bukan Doppler cahaya dan relativistik, bukan gerak tegak lurus garis penghubung, bukan angin, bukan pembobotan frekuensi (dBA), bukan refleksi dan penyerapan.

## 4. Anti-goal **[Saya]**
Pelajar mengira frekuensi sumber berubah (yang berubah frekuensi yang diterima); mengira laju bunyi bergantung gerak sumber (ditentukan medium); mengira sumber dan pengamat bergerak sama saja (rumusnya tidak simetris); mengira dua kali lipat intensitas = dua kali dB (skala logaritmik: +3 dB); mengira desibel adalah satuan SI mutlak (rasio terhadap acuan); mengira layangan = dua nada yang terdengar bergantian (satu nada dengan amplitudo naik turun); angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: f 200 sampai 1000 Hz (langkah 20; awal 440), v_s −100 sampai 100 m/s (langkah 10; awal 20; positif = menuju pengamat), v_o −100 sampai 100 m/s (langkah 10; awal 0; positif = menuju sumber). Awal: f′ = 467,2 Hz. v_s −20: 415,8 Hz. v_o 30 saja: 478,5 Hz. Keduanya (20, 30): 508,1 Hz.
- Menengah: daya P (pilihan 0,01; 0,1; 1; 10; 100 W; awal 1 W), jarak r (pilihan 1, 2, 5, 10, 20, 50, 100 m; awal 10), jumlah sumber N 1 sampai 10 (langkah 1; awal 1). Awal: I = 7,96×10⁻⁴ W/m², 89,0 dB. 20 m: 83,0 dB. N = 4: 95,0 dB.
- Lanjut: f₁ 400 sampai 500 Hz (langkah 5; awal 440), f₂ 400 sampai 500 Hz (langkah 1; awal 444), rasio amplitudo a₂/a₁ (pilihan 0,2; 0,4; 0,6; 0,8; 1,0; awal 1,0). Awal: layangan 4 Hz. Rasio 0,6: selubung 1,6 dan 0,4. Bila f₁ = f₂ layar menyatakan "tidak ada layangan".

## 6. Tampilan
`src/modules/doppler/scenes/`: `view.ts`, `moving.ts`, `level.ts`, `beats.ts` (semua statis). Letak: grup Getaran, gelombang, bunyi, dan cahaya setelah Bunyi. Id `doppler`, judul "Efek Doppler, Desibel, dan Layangan".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
