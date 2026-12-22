# Physic: Modul Gaya Coriolis dan Kerangka Berputar — Desain

Tanggal: 2026-12-21. Pemilik: Yopi. Status: Yopi meminta modul ini ("Lanjutkan Gaya Coriolis dan kerangka berputar"). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gerak melingkar dan rotasi benda tegar sudah ada (`circular`, `rotation`), tetapi belum gaya semu pada kerangka yang berputar: gaya sentrifugal dan gaya Coriolis, dan akibatnya pada Bumi (arah angin, pendulum Foucault). Tidak ditemukan modul sendiri untuk topik ini. **[Saya]**

## 2. Tujuan (id `coriolis`, rumus di `src/core/physics/coriolis.ts`)
Konvensi: kecepatan sudut positif = berlawanan arah jarum jam dilihat dari atas; kerangka yang berputar berlawanan arah jarum jam membelokkan gerak ke **kanan** arah geraknya, searah jarum jam ke **kiri**.
- **Dasar (`carousel`):** bola digulirkan dari pusat meja putar (jari-jari R = 2 m, tanpa gesekan) ke tepi dengan laju v. Dua panel berdampingan: dari luar (kerangka diam: lintasan lurus, meja berputar di bawahnya) dan dari atas meja (kerangka berputar: lintasan melengkung). Waktu ke tepi t = R/v, meja berputar ωt, bola tiba di tepi pada titik yang bergeser busur R·ωt dari titik tujuan lurus. Slider: `rpm` (putaran per menit), `speed` v, `direction` (ccw | cw). Boleh beranimasi (satu kali jalan, tombol Mulai dan Ulang seperti modul lain); posisi dari `rotatingFramePosition`, bukan dari easing.
- **Menengah (`forces`):** manik pada batang radial yang berputar (tanpa gesekan, batang mendorong tegak lurus). Dalam kerangka berputar bekerja gaya sentrifugal m ω² r (ke luar) dan gaya Coriolis 2 m ω u (tegak lurus u, u = laju manik terhadap batang), yang diimbangi gaya normal batang N = 2 m ω u. Dilihat dari luar: percepatan manik adalah ω² r ke pusat (radial) ditambah 2 ω u (menyinggung), jadi gaya semu hanya akibat memilih kerangka berputar. Agar u tetap, manik ditahan tali di sepanjang batang yang diulur dengan laju tetap (tegangan T = m ω² r mengimbangi gaya sentrifugal); tanpa tali manik bebas akan makin cepat ke luar. Manik diam (u = 0): hanya gaya sentrifugal, tanpa gaya Coriolis. Slider: `omega` ω (rad/s), `speed` u, `radius` r, `mass` m. Layar: batang dari atas dengan manik, panah gaya sentrifugal, gaya Coriolis, dan gaya normal; tabel perbandingan dua kerangka.
- **Lanjut (`earth`):** Bumi, model bidang-f (parameter Coriolis f = 2Ω sin φ tetap, dengan Ω = 7,2921159×10⁻⁵ rad/s). Benda bergerak bebas (tanpa gaya lain) pada laju v bergerak pada **lingkaran inersia** berjari-jari v/|f| dan periode 2π/|f|; x = (v/f) sin ft, y = −(v/f)(1 − cos ft). Membelok ke kanan di belahan utara dan ke kiri di belahan selatan; nol di ekuator. Juga periode pendulum Foucault T = hari sideris / |sin φ| dan angin geostrofik v_g = |∇p| / (ρ |f|) (ρ = 1,225 kg/m³). Slider: `latitude` φ, `speed` v, `duration` t, `gradient` (gradien tekanan). Layar: peta lintasan benda terhadap Bumi dengan titik terpilih; angka f, periode inersia, jari-jari lingkaran, simpangan, periode Foucault, v_g. Catatan di layar bila v·t > 1000 km (model bidang-f hanya perkiraan untuk jarak sampai beberapa ratus kilometer) atau |φ| < 15° (keseimbangan geostrofik kurang baik; di ekuator f = 0).
Satu kalimat di tingkat Lanjut: arah putaran air di bak mandi atau lubang tidak ditentukan gaya Coriolis (terlalu kecil pada skala itu), tanpa angka tambahan.

## 3. Bukan tujuan
Variasi f terhadap lintang (efek beta), gaya sentrifugal Bumi yang mengubah g, pembelokan peluru jarak jauh dan satelit, persamaan gerak penuh siklon, gelombang Rossby, bilangan Rossby dan Ekman, gaya Euler (percepatan sudut). Modul tidak memberi prakiraan cuaca.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
Posisi di kerangka berputar: (r cos(−ωt), r sin(−ωt)), r = v t. F_sentrifugal = m ω² r; F_Coriolis = 2 m ω u; f = 2Ω sin φ; lingkaran inersia R = v/|f|, T = 2π/|f|; T_Foucault = T_sideris/|sin φ|; v_g = |∇p|/(ρ|f|). Ω = 2π / hari sideris = 7,2921159×10⁻⁵ rad/s (nilai nominal IERS 7,292115×10⁻⁵), hari sideris 86164,0905 s, ρ = 1,225 kg/m³ (atmosfer standar ISA, sama dengan modul aerodinamika).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `rpm` | 0–30 langkah 5 | 15 |
| Dasar | `speed` v (m/s) | 0,5–4,0 langkah 0,5 | 2,0 |
| Dasar | `direction` (pilihan) | ccw / cw | ccw |
| Menengah | `omega` ω (rad/s) | 0,5–5,0 langkah 0,5 | 2,0 |
| Menengah | `speed` u (m/s) | 0–4 langkah 0,5 | 1,0 |
| Menengah | `radius` r (m) | 0,5–2,0 langkah 0,5 | 1,0 |
| Menengah | `mass` m (kg) | 0,1–2,0 langkah 0,1 | 0,5 |
| Lanjut | `latitude` φ (derajat, + utara) | −80 sampai 80 langkah 10 | 40 |
| Lanjut | `speed` v (m/s) | 5–40 langkah 5 | 20 |
| Lanjut | `duration` t (jam) | 1–24 langkah 1 | 12 |
| Lanjut | `gradient` (hPa per 100 km) | 1–10 langkah 1 | 2 |

Catatan: φ = 0 dan v = 0 harus ditangani (tanpa NaN atau Infinity di layar; ekuator: lingkaran inersia tak terhingga, tampilkan "tak terhingga" dan lintasan lurus).

## 6. Nilai acuan (dari `coriolis.ts`, sudah dicek di Node)
- Dasar: 15 rpm (ω 1,571 rad/s), v 2 m/s: t 1,000 s, meja berputar 90°, titik tiba (0; −2) m di kerangka meja (ke kanan), busur 3,142 m, panjang lintasan 2,647 m. 10 rpm, v 1 m/s: t 2,000 s, 120°, titik (−1; −1,732) m, busur 4,189 m, lintasan 3,030 m. 5 rpm, v 4 m/s: t 0,500 s, 15°, busur 0,5236 m, lintasan 2,023 m. 0 rpm: lintasan lurus 2 m (v 2). 30 rpm, v 0,5 m/s: t 4,000 s, 720° (dua putaran), lintasan 12,86 m. cw: lintasan melengkung ke kiri (y berlawanan tanda).
- Menengah (F sentrifugal; F Coriolis = N): m 0,5 kg, ω 2, r 1, u 1 → 2,000 N dan 2,000 N; m 1, ω 3, r 2, u 2 → 18,00 N dan 12,00 N; m 2, ω 5, r 2, u 2 → 100,0 N dan 40,00 N; u = 0 (m 0,1; ω 0,5; r 0,5) → 0,01250 N dan 0 N.
- Lanjut: f pada 10°/30°/45°/60°/80° = 2,533×10⁻⁵ / 7,292×10⁻⁵ / 1,031×10⁻⁴ / 1,263×10⁻⁴ / 1,436×10⁻⁴ s⁻¹; periode inersia 68,92 / 23,93 / 16,92 / 13,82 / 12,15 jam; periode Foucault 137,8 / 47,87 / 33,85 / 27,64 / 24,30 jam (untuk 48,85° (Paris, bukan titik slider) 31,79 jam); v_g (2 hPa per 100 km) 64,47 / 22,39 / 15,83 / 12,93 / 11,37 m/s. Selatan −45°: f negatif, simpangan ke kiri.
- Lingkaran inersia: v 10 m/s, 45° U, 12 jam → jari-jari 96,97 km, posisi (−93,78; −121,6) km (12 jam = 0,71 periode inersia); di −45° posisi (−93,78; +121,6) km. v 5 m/s, 80° U, 24 jam → jari-jari 34,81 km, posisi (−5,444; −0,4283) km. Ekuator: lintasan lurus.

## 7. Catatan jujur
Model bidang-f dengan f tetap: akurat hanya untuk jarak jauh lebih kecil dari jari-jari Bumi; pada jarak lintasan ribuan kilometer f berubah dengan lintang dan hasil modul hanya ilustrasi. Lingkaran inersia murni adalah osilasi ideal tanpa gaya tekanan atau gesekan; angin nyata sering mendekati keseimbangan geostrofik (atau angin gradien). Angka v_g bergantung pada gradien tekanan yang dipilih, bukan prakiraan.
