# Physic: Modul Pengukuran, Vektor, dan Ketidakpastian — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (statika, tegangan permukaan dan viskositas, pengukuran dan vektor, atom dan zat padat) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Dasar semua pelajaran fisika: besaran vektor dijumlahkan dengan komponen, dan setiap pengukuran punya ketidakpastian yang merambat ke hasil hitungan. **[Saya]**

## 2. Tujuan (id `measurement`, rumus di `src/core/physics/measurement.ts`)
- **Dasar (`vector`):** penjumlahan dua vektor. Pelajar mengatur besar dan arah A dan B. Layar: gambar vektor dengan metode jajaran genjang atau ujung-ke-pangkal, komponen x dan y, resultan (besar dan arah 0 sampai 360°) dan komponen resultan sama dengan jumlah komponen.
- **Menengah (`uncertainty`):** mengukur panjang sebuah benda dengan mistar, jangka sorong, atau mikrometer. Pelajar memilih alat, panjang sebenarnya (nilai simulasi yang ditampilkan) dan jumlah pengukuran. Layar: pembacaan (dibulatkan ke skala terkecil alat, hamburan acak tetap menurut seed), rata-rata, simpangan baku sampel, galat baku rata-rata s/√n, dan ketidakpastian skala (setengah skala terkecil), dengan hasil "x̄ ± u". Histogram atau titik data pada garis bilangan.
- **Lanjut (`propagation`):** rambat ketidakpastian. Pelajar memilih operasi (jumlah p+l, hasil kali p·l, kuadrat p²) dan nilai p, l beserta ketidakpastiannya. Layar: hasil, ketidakpastian kasus terburuk (jumlah mutlak, hasil kali relatif) dan secara kuadratur, perbandingan keduanya, dan batang ketidakpastian pada gambar persegi panjang.
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan statistik lanjut (uji hipotesis, regresi), bukan angka penting lengkap sebagai modul sendiri (disinggung), bukan vektor tiga dimensi, bukan perkalian titik dan silang.

## 4. Anti-goal **[Saya]**
Pelajar mengira besar resultan = A + B (hanya bila searah); mengira arah resultan dihitung dari rata-rata sudut; mengira pengukuran berulang menghilangkan ketidakpastian skala (galat acak mengecil dengan 1/√n, ketidakpastian skala tidak); mengira alat lebih mahal selalu lebih benar (lebih teliti, belum tentu lebih akurat); mengira ketidakpastian dijumlahkan pada perkalian (relatif); mengira rata-rata sampel kecil pasti dekat nilai sebenarnya; angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: besar A 1 sampai 10 (langkah 1; awal 3), arah A 0 sampai 345° (langkah 15; awal 0), besar B 1 sampai 10 (langkah 1; awal 4), arah B 0 sampai 345° (langkah 15; awal 90). Awal: resultan 5,00 pada 53,1°. A = B = 5 berlawanan arah memberi resultan 0 (tampilkan arah "tidak terdefinisi").
- Menengah: alat (Mistar, Jangka sorong, Mikrometer; awal Jangka sorong), panjang sebenarnya 10,0 sampai 50,0 mm (langkah 0,5; awal 25,5), jumlah pengukuran n 1, 3, 5, 10, 20 (pilihan; awal 10), hamburan pengukuran tetap 0,3 mm.
- Lanjut: operasi (Jumlah, Hasil kali, Kuadrat; awal Hasil kali), p 10 sampai 100 mm (langkah 5; awal 50), Δp 0,1 sampai 2,0 mm (langkah 0,1; awal 0,5), l 10 sampai 100 mm (langkah 5; awal 30), Δl 0,1 sampai 2,0 mm (langkah 0,1; awal 0,5). Hasil kali awal: kasus terburuk 2,67 persen, kuadratur 1,94 persen.

## 6. Tampilan
`src/modules/measurement/scenes/`: `view.ts`, `vector.ts`, `uncertainty.ts`, `propagation.ts` (semua statis, seed tetap dari pengaturan sehingga gambar sama untuk pengaturan sama). Letak: grup Dasar (jika ada) atau awal Mekanika. Id `measurement`, judul "Pengukuran, Vektor, dan Ketidakpastian".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. Teks `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
