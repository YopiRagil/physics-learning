# Physic: Modul Transfer Orbit Hohmann — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "kerjakan 3 dan 4" (materi keempat dari daftar baru). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `gravity` (orbit, hukum Kepler, kecepatan lepas) dan `solar-system`.

## 1. Maksud dan alasan
`gravity` Lanjut menampilkan orbit lingkaran, elips, dan lepas, tetapi tidak menjawab "bagaimana pesawat berpindah dari satu orbit ke orbit lain dengan bahan bakar paling hemat". Transfer Hohmann adalah jawaban dasarnya, dari satelit Bumi sampai wahana ke Mars. **[Saya]**

## 2. Tujuan (id `hohmann`, rumus di `src/core/physics/hohmann.ts`)
Orbit melingkar sebebidang, pembakaran mesin sesaat dan searah gerak (tangensial), hanya gravitasi satu benda pusat.
- **Dasar (`transfer`, animasi):** satelit di orbit rendah Bumi berpindah ke orbit tinggi lewat setengah elips. Slider: `low` (tinggi orbit awal h₁, km, 200–2000 langkah 100, awal 400), `high` (tinggi orbit tujuan h₂, km, 2500–40000 langkah 500, awal 36000; geostasioner sekitar 35.786 km). Animasi berulang: mengorbit di orbit awal, kilat "pembakaran 1", setengah elips dengan posisi dari hukum Kepler (`transferPosition`), kilat "pembakaran 2", mengorbit di orbit tujuan; laju animasi dipercepat dan ditulis di layar. Layar: Bumi, tiga lintasan, satelit; angka v₁, v₂ (laju orbit lingkaran), Δv₁, Δv₂, Δv total (km/s), lama transfer (jam), sumbu panjang elips dan eksentrisitasnya.
- **Menengah (`ratio`, statis):** laju di tiap titik (vis-viva), grafik Δv total terhadap rasio r₂/r₁. Slider: `r1` (tinggi orbit awal, km, 200–2000 langkah 100, awal 400), `ratio` (r₂/r₁, dari pusat Bumi, 1,1–20 langkah 0,1, awal 6,2). Layar: grafik Δv/v₁ (kurva Hohmann, kurva bi-elips dengan titik antara sangat jauh, titik terpilih); angka v₁, v di perigee dan apogee elips, Δv₁, Δv₂, Δv total, Δv/v₁, lama transfer; kalimat bahwa di atas rasio sekitar 11,94 transfer tiga pembakaran (bi-elips) dengan titik antara jauh lebih hemat Δv, dan di atas sekitar 15,58 semua pilihan titik antara lebih hemat, dengan harga waktu tempuh yang jauh lebih lama.
- **Lanjut (`planets`, animasi):** transfer antarplanet dari Bumi (orbit lingkaran, bidang sama). Slider: `target` (pilihan venus/mars/jupiter/saturn, awal mars), `leo` (tinggi orbit parkir Bumi, km, 200–1000 langkah 100, awal 300). Animasi: Matahari, orbit Bumi dan planet tujuan, elips transfer, Bumi dan planet bergerak dengan sudut fase yang tepat saat berangkat sehingga wahana tiba bersama planet (loop; lama dipercepat dan ditulis). Layar angka: sumbu panjang elips (AU), eksentrisitas, lama transfer (hari), Δv₁ dan Δv₂ heliosentris (km/s), Δv total, sudut fase yang dibutuhkan (derajat; negatif berarti planet di belakang Bumi), periode sinodis (hari), dan pembakaran dari orbit parkir Bumi: Δv = √(v∞² + 2μ/r) − √(μ/r) dengan v∞ = |Δv₁|. Mars: 258,8 hari, sudut fase 44,3°.

## 3. Bukan tujuan
Transfer dengan perubahan bidang atau inklinasi, orbit tidak melingkar, tumbukan gravitasi (swing-by), jendela peluncuran yang tepat dengan eksentrisitas planet, pengereman aerodinamis, pembakaran penangkapan (capture) di planet tujuan, perhitungan bahan bakar (persamaan roket), tingkat roket, dan tiga benda. Hanya disebutkan: orbit nyata sedikit elips dan planet tidak sebidang tepat.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
v = √(μ/r); a_t = (r₁ + r₂)/2; v_t(r) = √(μ(2/r − 1/a_t)); Δv₁ = v_t(r₁) − v₁; Δv₂ = v₂ − v_t(r₂); t = π√(a_t³/μ); sudut fase 180° − 360°·t/T_tujuan; periode sinodis 1/|1/T₁ − 1/T₂|; bi-elips: tiga pembakaran (Hohmann 1925; Bate, Mueller & White, Fundamentals of Astrodynamics, dan Vallado). μ_Bumi = G·M_bumi dari `constants.ts` (NASA; 3,98616 × 10¹⁴ m³/s², nilai baku 3,986004 × 10¹⁴, selisih 0,004%); μ_Matahari = 1,3271244 × 10²⁰ m³/s² (nilai nominal IAU 2015); 1 AU = 1,495978707 × 10¹¹ m (tepat). Jarak rata-rata planet dari Matahari (NASA Planetary Fact Sheet, 10⁶ km): Venus 108,21; Bumi 149,6; Mars 227,92; Jupiter 778,57; Saturn 1433,53 (nilai buku teks yang dibulatkan). Jari-jari Bumi 6378,1 km.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `low` (km) | 200–2000 langkah 100 | 400 |
| Dasar | `high` (km) | 2500–40000 langkah 500 | 36000 |
| Menengah | `r1` (km) | 200–2000 langkah 100 | 400 |
| Menengah | `ratio` | 1,1–20 langkah 0,1 | 6,2 |
| Lanjut | `target` (pilihan) | venus / mars / jupiter / saturn | mars |
| Lanjut | `leo` (km) | 200–1000 langkah 100 | 300 |

## 6. Nilai acuan (dari `hohmann.ts`, dicek di Node; ambang bi-elips 11,94 dan 15,58 dicari numerik)
- Dasar (h₁, h₂ km → v₁; v₂; Δv₁; Δv₂; total m/s; waktu jam; a km; e): 400, 36000 → 7669; 3067; 2401; 1456; 3857; 5,326; 24.580; 0,7242. 400, 35786 → 3075; 2398; 1457; 3854; 5,291. 200, 2500 → 7784; 6701; 559,1; 518,6; 1078; 0,9390; 7728; 0,1488. 2000, 40000 → 6898; 2932; 2080; 1310; 3390; 6,261. 300, 20200 → 7726; 3873; 2042; 1418; 3460; 2,964.
- Menengah (rasio → Δv₁/v₁; Δv₂/v₁; total/v₁): 1,1 → 0,02353; 0,02298; 0,04651. 2 → 0,1547; 0,1298; 0,2845. 5 → 0,2910; 0,1890; 0,4800. 6,2 → 0,3123; 0,1899; 0,5023. 10 → 0,3484; 0,1814; 0,5298. 11,94 → total 0,5341. 15,58 → 0,3709; 0,1654; 0,5363 (maksimum landai). 20 → 0,3801; 0,1546; 0,5347. Bi-elips (titik antara sangat jauh) lebih hemat dari Hohmann mulai rasio 11,9388; semua titik antara lebih hemat mulai ≈ 15,58. Contoh r₂/r₁ = 20: Hohmann 0,5347, bi-elips r_b = 10·r₂ → 0,5117, r_b → ∞ → 0,5068.
- Lanjut (tujuan → a_t AU; lama hari; Δv₁; Δv₂; total km/s; sudut fase; sinodis hari; pembakaran orbit parkir 300 km km/s): Venus → 0,8617; 146,1; −2,495; −2,707; 5,202; −54,03°; 583,9; 3,482. Mars → 1,262; 258,8; +2,944; +2,648; 5,592; 44,34°; 780,1; 3,590. Jupiter → 3,102; 997,9; +8,794; +5,643; 14,44; 97,16°; 398,9; 6,299. Saturn → 5,291; 2223; +10,30; +5,439; 15,74; 106,1°; 378,0; 7,288. Laju Bumi 29,78 km/s; periode Bumi 365,26 hari. Pembakaran dari 600 km: Venus 3,418; Mars 3,529; Jupiter 6,283; Saturn 7,284.

## 7. Catatan jujur
Pembakaran dianggap sesaat dan tangensial; orbit lingkaran sebidang. Angka heliosentris tidak termasuk gravitasi planet tujuan (pembakaran penangkapan tidak dihitung) sehingga bukan anggaran misi. Animasi dipercepat; waktu nyata tertulis di layar.
