# Physic: Modul Bandul dan Resonansi — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta semua materi lanjutan dikerjakan di cabang yang sama (lihat `2026-12-18-ac-design.md`). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Getaran dibatasi pada pegas. Bandul adalah contoh getaran paling akrab, dan resonansi (getaran paksa) adalah ide yang dipakai bunyi, AC, dan banyak teknologi. **[Saya]**

## 2. Tujuan
Tiga tingkat, beranimasi lewat jam simulasi bersama, dihitung dari rumus tertutup (bukan integrasi). **[Saya]**
- **Dasar (`small`):** bandul sederhana sudut kecil. Pelajar mengatur panjang tali, sudut awal, massa beban (tidak berpengaruh), dan benda langit (Bumi, Bulan, Mars, Jupiter; g = GM/R² dari data modul gravitasi). Layar menunjukkan T = 2π√(L/g), grafik sudut terhadap waktu, dan bahwa massa dan amplitudo kecil tidak mengubah periode.
- **Menengah (`large`):** sudut besar. Dua bandul dilepas bersamaan: gerak sebenarnya (periode eksak 4√(L/g) K(sin θ₀/2), gerak lewat fungsi Jacobi) dan pendekatan sudut kecil. Pelajar mengatur panjang dan sudut awal (10 sampai 170°). Layar menunjukkan dua periode, rasionya, dan kurva T/T₀ terhadap sudut awal dengan penanda.
- **Lanjut (`resonance`):** getaran paksa pada balok dan pegas yang digerakkan gaya F₀ cos ωt dari diam (keadaan tunak ditambah transien yang meluruh). Pelajar mengatur massa, k, rasio redaman ζ, dan rasio frekuensi pendorong terhadap frekuensi alami (ω/ω₀). Layar menunjukkan x(t), kurva resonansi amplitudo terhadap ω/ω₀ dengan penanda, amplitudo tunak, beda fase, frekuensi resonansi, puncak, dan faktor kualitas Q.
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan bandul fisis (batang berat), bukan bandul terganggu (dua derajat kebebasan), bukan kekacauan (bandul ganda), bukan gaya pendorong non-sinus, bukan redaman kritis atau lewat teredam pada Lanjut (ζ dibatasi di bawah 1), bukan penurunan lengkap integral eliptik (hanya hasil dan perbandingannya).

## 4. Anti-goal **[Saya]**
- Pelajar mengira periode bandul bergantung pada massa beban.
- Pelajar mengira periode tidak pernah bergantung pada amplitudo (hanya untuk sudut kecil; pada 90° periode 18% lebih panjang).
- Pelajar mengira bandul di Bulan berayun lebih cepat (lebih lambat; g lebih kecil).
- Pelajar mengira amplitudo simpangan memuncak tepat di ω₀ untuk semua redaman (puncaknya di ω_r = √(ω₀² − 2γ²), sedikit di bawah ω₀; amplitudo kecepatan dan daya memuncak tepat di ω₀).
- Pelajar mengira resonansi selalu merusak atau selalu bagus (tergantung redaman dan tujuan).
- Pelajar mengira beda fase antara pendorong dan benda tetap (naik dari 0 ke 180°, tepat 90° di ω₀).
- Pelajar mengira keadaan tunak langsung tercapai (ada transien; redaman kecil membuat transien lama).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Percepatan gravitasi Dasar dihitung dari `BODIES` dan `G` di `constants.ts` (hasil Bumi sekitar 9,80 m/s²); Menengah dan Lanjut memakai `STANDARD_GRAVITY`.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/pendulum.ts`: periode eksak lewat rata-rata aritmetika-geometri, sudut eksak lewat fungsi Jacobi cn dan dn (AGM), dan gerak paksa dalam bentuk tertutup (tunak + transien).
- B. Integrasi numerik: ditolak (galat, dan menyembunyikan rumus).

## 7. Desain

### 7.1 Model
- Sudut kecil: T = 2π√(L/g), θ = θ₀ cos ωt. Eksak: sin(θ/2) = k cn(ω₀t)/dn(ω₀t) dengan k = sin(θ₀/2), ω₀ = √(g/L); T = 4√(L/g) K(k).
- Getaran paksa: x'' + 2γx' + ω₀²x = (F₀/m) cos ωt, A = (F₀/m)/√((ω₀² − ω²)² + (2γω)²), tertinggal fase δ = atan2(2γω, ω₀² − ω²), ω_r = √(ω₀² − 2γ²) (bila 2γ² < ω₀²), A maks = (F₀/m)/(2γ√(ω₀² − γ²)), Q = ω₀/2γ. Dari diam: x(t) = A cos(ωt − δ) + e^(−γt)(C₁ cos ω_d t + C₂ sin ω_d t), C₁ = −A cos δ, C₂ = (γC₁ − Aω sin δ)/ω_d.
- Dicek dengan skrip Node terhadap integrasi RK4: bandul eksak (35 kombinasi sudut 5 sampai 170° dan panjang, selisih < 2e-6 rad pada tiga periode), getaran paksa (180 kombinasi), puncak amplitudo dan ω_r (pencarian numerik), K(0) = π/2 dan K(sin 45°) = 1,8540747, rasio periode pada 90° = 1,18034.

### 7.2 Penggeser **[Saya]**
- Dasar: panjang 0,2 sampai 2,0 m (langkah 0,1; awal 1,0), sudut awal 2 sampai 15° (langkah 1; awal 10), massa 0,1 sampai 2,0 kg (langkah 0,1; awal 0,5), benda langit (Bumi, Bulan, Mars, Jupiter; awal Bumi).
- Menengah: panjang batang ringan yang kaku 0,2 sampai 2,0 m (langkah 0,1; awal 1,0; tali akan kendur di atas 90°), sudut awal 10 sampai 170° (langkah 5; awal 90).
- Lanjut: massa 0,1 sampai 2,0 kg (langkah 0,1; awal 0,5), k 5 sampai 50 N/m (langkah 5; awal 20), ζ = b/(2√(mk)) 0,02 sampai 0,6 (langkah 0,02; awal 0,1), ω/ω₀ 0,2 sampai 2,0 (langkah 0,05; awal 0,5); F₀ = 1 N tetap.

### 7.3 Tampilan
`src/modules/pendulum/scenes/`: `view.ts`, `small.ts` (Dasar), `large.ts` (Menengah), `resonance.ts` (Lanjut). Id modul: `pendulum`, judul "Bandul dan Resonansi". Letak di jalur belajar: setelah Getaran dan Gerak Harmonik (grup Getaran, gelombang, bunyi, dan cahaya).

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk bandul, dan susunan teks `lesson`.
