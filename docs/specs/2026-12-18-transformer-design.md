# Physic: Modul Transformator dan Transmisi Daya — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (efek Doppler dan desibel, transformator, difraksi cahaya, mesin kalor Carnot) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Arus Bolak-Balik menyebut transformator sebagai non-goal. Modul ini menjelaskan mengapa listrik dikirim pada tegangan tinggi. **[Saya]**

## 2. Tujuan (id `transformer`, rumus di `src/core/physics/transformer.ts`; nilai AC adalah RMS)
- **Dasar (`ideal`):** transformator ideal. Layar: V_s = V_p N_s/N_p, arus beban I_s = V_s/R, arus primer I_p = I_s N_s/N_p, daya masuk = daya keluar, jenis (penurun atau penaik tegangan).
- **Menengah (`real`):** transformator nyata dengan efisiensi. Pelajar memilih rasio N_s/N_p (pilihan), daya keluar, efisiensi. Layar: V_p tetap 220 V, V_s, daya masuk P_out/η, daya hilang sebagai panas, arus primer dan sekunder.
- **Lanjut (`grid`):** saluran transmisi. Pelajar memilih daya yang dikirim, tegangan saluran, hambatan total saluran. Layar: I = P/V, rugi I²R, daya sampai, persen rugi, penurunan tegangan IR (faktor daya 1).
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan fluks bocor, inti besi dan histeresis, bukan faktor daya dan daya reaktif, bukan tiga fase, bukan trafo nyata sebagai komponen sistem tenaga.

## 4. Anti-goal **[Saya]**
Pelajar mengira trafo menambah daya (tidak; tegangan naik, arus turun); mengira trafo bekerja pada arus searah (hanya fluks berubah); mengira tegangan tinggi berbahaya karena arusnya besar (arus saluran justru kecil; **tanpa klaim keselamatan**); mengira rugi sebanding V (rugi I²R sebanding 1/V²); mengira efisiensi trafo nyata 100 persen; angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: V_p 50 sampai 240 V (langkah 10; awal 220), N_p 100 sampai 1000 (langkah 100; awal 500), N_s 100 sampai 2000 (langkah 100; awal 100), hambatan beban 10 sampai 100 Ω (langkah 10; awal 10). Awal: V_s 44 V, I_s 4,4 A, I_p 0,88 A, daya 193,6 W.
- Menengah: rasio N_s/N_p (pilihan 0,1; 0,2; 0,5; 2; 5; 10; awal 0,1), daya keluar 10 sampai 200 W (langkah 10; awal 100), efisiensi 70 sampai 100 persen (langkah 5; awal 90). Awal: V_s 22 V, P_in 111,1 W, rugi 11,1 W.
- Lanjut: daya (pilihan 1, 5, 10 MW; awal 10), tegangan saluran (pilihan 50, 100, 220, 500 kV; awal 100), hambatan saluran 5 sampai 50 Ω (langkah 5; awal 10). Awal: I = 100 A, rugi 100 kW (1,00 persen), penurunan tegangan 1,00 kV. Rugi tidak pernah melebihi daya (terburuk 10 MW pada 50 kV dan 50 Ω: 20 persen).

## 6. Tampilan
`src/modules/transformer/scenes/`: `view.ts`, `ideal.ts`, `real.ts`, `grid.ts` (semua statis). Letak: grup Listrik dan magnet setelah Arus Bolak-Balik. Id `transformer`, judul "Transformator dan Transmisi Daya".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
