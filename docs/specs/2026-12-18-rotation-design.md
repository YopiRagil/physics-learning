# Physic: Modul Rotasi Benda Tegar — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya dikerjakan di satu cabang. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Hukum Newton, momentum, dan energi sudah ada untuk gerak lurus. Rotasi memberi padanan sudutnya (torsi, momen inersia, momentum sudut) dan menjelaskan mengapa bentuk benda menentukan siapa yang menggelinding paling cepat. **[Saya]**

## 2. Tujuan
Tiga tingkat pada satu halaman. Posisi dihitung dari rumus tertutup (gerak dipercepat beraturan sudut), bukan integrasi. **[Saya]**
- **Dasar (`seesaw`):** papan jungkat-jungkit di atas tumpuan dengan dua beban. Pelajar mengatur massa dan jarak kedua beban. Layar menunjukkan torsi tiap sisi (τ = m g d), sisi mana yang turun (atau seimbang), dan jarak beban kanan yang membuat seimbang. Adegan statis (papan miring ke sisi yang turun).
- **Menengah (`spin`):** benda berputar dari diam oleh torsi tetap. Pelajar memilih bentuk (cincin, silinder pejal, bola pejal, batang tipis), massa, jari-jari, dan torsi. Layar menunjukkan momen inersia I = k M R², percepatan sudut α = τ/I, ω, sudut tempuh, momentum sudut L = I ω, energi kinetik rotasi (sama dengan kerja τ·θ), dan grafik ω terhadap waktu.
- **Lanjut (`rolling`):** perlombaan menuruni bidang miring: benda meluncur tanpa gesekan, bola pejal, silinder pejal, dan cincin dilepas bersamaan. Pelajar mengatur sudut bidang, panjang bidang, dan jari-jari (hanya ukuran gambar; hasil tidak bergantung padanya). Layar menunjukkan percepatan a = g sinθ/(1 + k), waktu tiba tiap benda, kecepatan di dasar, dan koefisien gesek minimum agar menggelinding tanpa selip (tanθ·k/(1+k)).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan sumbu putar yang berpindah (teorema sumbu sejajar hanya disebut sekilas), bukan giroskop dan presesi, bukan tumbukan sudut, bukan tiga dimensi, bukan keseimbangan statis dengan banyak gaya. Bukan lintasan menggelinding pada bidang datar dengan selip.

## 4. Anti-goal **[Saya]**
- Pelajar mengira torsi hanya bergantung pada besar gaya (jarak ke sumbu dan sudut juga menentukan).
- Pelajar mengira benda yang lebih berat atau lebih besar menggelinding lebih cepat (massa dan jari-jari tidak berpengaruh; hanya bentuk, lewat k).
- Pelajar mengira benda yang meluncur dan yang menggelinding sampai bersamaan (yang meluncur paling cepat karena tidak ada energi untuk berputar).
- Pelajar mengira momen inersia adalah sifat benda saja (bergantung pada sumbu putar).
- Pelajar mengira gesekan pada benda yang menggelinding tanpa selip mengurangi energi (gesekan statis tidak melakukan kerja).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis.
- Percepatan gravitasi `STANDARD_GRAVITY`. Faktor momen inersia sumbu simetri: cincin 1, silinder pejal 1/2, bola pejal 2/5, batang tipis (panjang 2R, sumbu tegak lurus lewat pusat) 1/3 — rumus buku teks standar. `reviewed: false`. Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/rotation.ts` (`torque`, `seesaw`, `momentOfInertia`, `spin`, `rolling`).
- B. Integrasi numerik: ditolak (galat, menyembunyikan rumus).

## 7. Desain

### 7.1 Model
- τ = F r sinθ. Jungkat-jungkit: τ_kiri = m₁ g d₁, τ_kanan = m₂ g d₂, seimbang bila sama; jarak seimbang d₂ = m₁d₁/m₂ (g saling meniadakan).
- α = τ/I, ω = α t, θ = ½ α t², L = I ω, Ek = ½ I ω² = τ θ.
- Menggelinding tanpa selip: a = g sinθ/(1 + k), k = I/(M R²) (k = 0 untuk meluncur). Waktu t = √(2 L/a), kecepatan di dasar v = a t, gesekan statis minimum μ ≥ tanθ·k/(1+k). Diperiksa lewat kekekalan energi ½v²(1+k) = g L sinθ.
- Dicek dengan skrip Node: kekekalan energi menggelinding (75 kombinasi), Ek = τθ dan L = Iω (324 kombinasi), urutan perlombaan (meluncur < bola < silinder < cincin), nilai I contoh, dan jungkat-jungkit.

### 7.2 Penggeser **[Saya]**
- Dasar: m₁ dan m₂ 1 sampai 10 kg (langkah 1; awal 4 dan 3), d₁ dan d₂ 0,5 sampai 2,5 m (langkah 0,25; awal 1,5 dan 2,0; awal seimbang).
- Menengah: bentuk (cincin, silinder, bola, batang; awal silinder), massa 1 sampai 10 kg (langkah 1; awal 4), jari-jari 0,1 sampai 0,5 m (langkah 0,05; awal 0,3), torsi 0,5 sampai 10 N·m (langkah 0,5; awal 2).
- Lanjut: sudut 5 sampai 40° (langkah 1; awal 20), panjang bidang 1 sampai 5 m (langkah 0,5; awal 3), jari-jari gambar 0,05 sampai 0,3 m (langkah 0,05; awal 0,15).

### 7.3 Tampilan
`src/modules/rotation/scenes/`: `view.ts`, `seesaw.ts` (Dasar), `spin.ts` (Menengah), `rolling.ts` (Lanjut). Id modul: `rotation`, judul "Rotasi Benda Tegar". Letak di jalur belajar: setelah Kerja dan Energi dan Momentum, di grup Mekanika paling akhir.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk gambar benda, dan susunan teks `lesson`.
