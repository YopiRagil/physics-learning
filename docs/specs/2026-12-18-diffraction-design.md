# Physic: Modul Difraksi, Kisi, dan Lapisan Tipis — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (efek Doppler dan desibel, transformator, difraksi cahaya, mesin kalor Carnot) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Gelombang hanya membahas celah ganda. Modul ini menambah difraksi celah tunggal, kisi difraksi, dan interferensi lapisan tipis (warna gelembung sabun dan lapisan minyak). **[Saya]**

## 2. Tujuan (id `diffraction`, rumus di `src/core/physics/diffraction.ts`)
- **Dasar (`single`):** celah tunggal, layar 2,0 m. Layar: sudut minimum pertama sin θ = λ/a, lebar pita terang pusat 2λL/a (2L tan θ₁), pola intensitas (sin β/β)² dengan posisi minimum, celah lebih sempit memberi pola lebih lebar.
- **Menengah (`grating`):** kisi difraksi. Layar: jarak antar celah d = 1/N, sudut orde m dari d sin θ = mλ, orde tertinggi yang ada (mλ < d), posisi garis pada layar skematis, warna garis menurut λ.
- **Lanjut (`film`):** lapisan tipis di udara, cahaya datang tegak lurus. Layar: pantulan relatif sin²(2π n t/λ) sepanjang spektrum tampak (idealisasi: dua berkas pantul sama kuat; hanya pantulan atas yang membalik fase), panjang gelombang yang diperkuat 4nt/(2m+1), warna perkiraan.
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan difraksi celah ganda yang menyatu dengan celah tunggal, bukan kriteria Rayleigh dan resolusi, bukan difraksi sinar-X, bukan kisi dengan jumlah celah tertentu (lebar garis), bukan lapisan antipantul nyata (indeks bertingkat), bukan sudut datang miring.

## 4. Anti-goal **[Saya]**
Pelajar mengira celah lebih sempit membuat pola lebih sempit (lebih lebar); mengira kisi hanya menyebarkan warna (pola berasal dari interferensi banyak celah); mengira orde tak terbatas (batas mλ < d); mengira warna film dari pigmen (interferensi); mengira film makin tebal selalu makin cerah (pola periodik dalam t); idealisasi dua berkas sama kuat dikira nyata (tertulis); angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: λ 400 sampai 700 nm (langkah 10; awal 600), lebar celah a 0,05 sampai 0,50 mm (langkah 0,05; awal 0,20). Awal: sudut minimum pertama 0,003 rad (0,172°), lebar pita pusat 12,0 mm.
- Menengah: λ 400 sampai 700 nm (langkah 10; awal 600), N 100 sampai 600 garis/mm (langkah 100; awal 300). Awal: d = 3,333 μm, orde 1 pada 10,37°, orde tertinggi 5. N = 600 dan λ = 700 nm: orde tertinggi 2.
- Lanjut: tebal t 50 sampai 600 nm (langkah 10; awal 200), indeks n (pilihan 1,33; 1,40; 1,50; awal 1,33). Awal: 4nt = 1064 nm (di luar tampak); pantulan relatif 0,12 pada 600 nm.

## 6. Tampilan
`src/modules/diffraction/scenes/`: `view.ts`, `single.ts`, `grating.ts`, `film.ts` (semua statis). Letak: grup Getaran, gelombang, bunyi, dan cahaya setelah Optik Geometri. Id `diffraction`, judul "Difraksi, Kisi, dan Lapisan Tipis". Warna panjang gelombang: boleh memakai `core/color.lightRgb` dan `em.visibleColor` (impor saja).

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
