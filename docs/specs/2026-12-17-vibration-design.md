# Physic: Modul Getaran dan Gerak Harmonik — Desain

Tanggal: 2026-12-17. Pemilik: Yopi. Status: Yopi memilih "nomor 2" dari jalur belajar (getaran dan gerak harmonik) dan memerintahkan pengerjaan. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Getaran adalah jenjang yang hilang antara hukum Newton dan modul gelombang: gelombang adalah getaran yang merambat, dan banyak modul lain (bunyi, listrik AC nanti) memakai gerak harmonik. Modul ini menjadi nomor 11 di jalur belajar. **[Saya]**

## 2. Tujuan
Tiga tingkat pada satu halaman, semuanya beranimasi lewat jam simulasi bersama, dihitung dari rumus tertutup, dan berhenti saat adegan selesai. Sistemnya satu: balok pada pegas horizontal (pegas ideal, lantai licin). **[Saya]**
- **Dasar:** balok dilepas dari simpangan A. Pelajar mengatur massa, konstanta pegas, dan amplitudo; layar menunjukkan periode T = 2π√(m/k), frekuensi, grafik posisi terhadap waktu dengan satu periode ditandai, dan bahwa amplitudo tidak mengubah periode.
- **Menengah:** kecepatan, percepatan, dan energi. Batang energi potensial dan kinetik, grafik Ep, Ek, dan E terhadap waktu, v maks = Aω, a maks = ω²A, dan v = ω√(A² − x²).
- **Lanjut:** osilasi teredam (gaya redaman −b v, dilepas diam dari x₀ = 0,10 m). Pelajar mengatur massa, k, dan b; layar menunjukkan jenis gerak (kurang teredam, teredam kritis, lewat teredam), selimut e^(−γt), laju peluruhan γ, redaman kritis b_k = 2√(mk), dan energi tersisa.
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan bandul sederhana (bisa jadi modul lanjutan), bukan getaran paksa dan resonansi, bukan dua dimensi, bukan getaran dengan massa pegas, bukan pegas nonlinier. Tidak ada gerak melingkar beraturan sebagai proyeksi (menunggu modul gerak melingkar).

## 4. Anti-goal **[Saya]**
- Pelajar mengira amplitudo yang lebih besar membuat periode lebih panjang.
- Pelajar mengira periode sebanding dengan massa (padahal sebanding √m).
- Pelajar mengira grafik x–t adalah lintasan balok.
- Pelajar mengira Ep dan Ek berosilasi dengan frekuensi yang sama dengan getaran (keduanya dua kali lebih cepat).
- Pelajar mengira kecepatan nol di ujung getaran berarti percepatan nol.
- Pelajar mengira redaman besar selalu membuat balok berhenti lebih cepat (lewat teredam lebih lambat daripada kritis).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`).
- Tidak ada konstanta fisika baru. Rilis publik menunggu pemeriksa fisika (`reviewed: false`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/oscillation.ts` (x = A cos ωt; tiga kasus redaman); adegan menggambar posisi pada waktu t.
- B. Integrasi numerik (Euler atau RK4) langkah demi langkah: menambah galat dan menyembunyikan rumus. Ditolak.
- C. Hanya grafik tanpa balok dan pegas: kurang intuitif. Ditolak.

## 7. Desain

### 7.1 Model
- Dasar dan Menengah: `ω = √(k/m)`, `T = 2π/ω`, `x = A cos ωt`, `v = −Aω sin ωt`, `a = −ω²x`, `Ep = ½kx²`, `Ek = ½mv²`, `E = ½kA²`.
- Lanjut: `m x″ + b x′ + k x = 0`, `γ = b/2m`, `ω₀ = √(k/m)`, `b_k = 2√(mk)`. Kurang teredam (`b < b_k`): `x = x₀e^(−γt)(cos ω_d t + (γ/ω_d) sin ω_d t)`, `ω_d = √(ω₀² − γ²)`. Kritis (`b = b_k`, dikenali bila b² dan 4mk sama dalam 1e-9 relatif): `x = x₀e^(−γt)(1 + γt)`. Lewat teredam: `x = x₀e^(−γt)(cosh βt + (γ/β) sinh βt)`, `β = √(γ² − ω₀²)`. Dicek terhadap persamaan geraknya lewat selisih hingga (500 kombinasi) dan terhadap energi yang tidak pernah naik.

### 7.2 Penggeser **[Saya]**
- Dasar dan Menengah: massa 0,1 sampai 2,0 kg (langkah 0,1; awal 0,5), k 5 sampai 50 N/m (langkah 5; awal 20), amplitudo 0,02 sampai 0,20 m (langkah 0,02; awal 0,10). Lama jalan 4 periode.
- Lanjut: massa dan k sama, koefisien redaman b 0 sampai 12 N·s/m (langkah 0,5; awal 1). Lama jalan menyesuaikan sampai gerak jauh mengecil, paling lama 12 getaran (6/γ untuk kritis, 6/(γ−β) untuk lewat teredam sampai 40 s; 5/γ untuk kurang teredam dengan 3 sampai 12 periode; 8 periode bila b = 0).
- Waktu simulasi diskalakan supaya satu run selalu sekitar 12 detik nyata; layar menyebut faktornya. **[Saya]**

### 7.3 Tampilan
`src/modules/vibration/scenes/`: `view.ts` (gaya, pegas dan balok, grafik kecil), `spring.ts` (Dasar), `energy.ts` (Menengah), `damped.ts` (Lanjut). Fungsi hitung di `src/core/physics/oscillation.ts`. Id modul: `vibration`.

### 7.4 Diserahkan ke pembuat
Tata letak label, warna, bentuk gambar pegas, dan susunan teks `lesson`.
