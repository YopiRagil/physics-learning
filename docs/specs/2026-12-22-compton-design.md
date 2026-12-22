# Physic: Modul Efek Compton — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "lanjut 2 materi berikutnya" (dari daftar: efek Compton untuk SMA kelas 12). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `quantum` (efek fotolistrik, gelombang materi) dan `relativity`.

## 1. Maksud dan alasan
`quantum` membahas efek fotolistrik dan gelombang materi, tetapi belum hamburan foton oleh elektron (efek Compton), bukti kuat sifat partikel foton dengan momentum. **[Saya]**

## 2. Tujuan (id `compton`, rumus di `src/core/physics/compton.ts`)
Elektron bebas dan diam; foton datang dihamburkan dengan sudut θ. Konstanta: panjang gelombang Compton λ_C = h/(m_e c) = 2,4263 pm; energi diam elektron m c² = 510,999 keV.
- **Dasar (`shift`):** pergeseran panjang gelombang Δλ = λ_C (1 − cos θ); λ' = λ + Δλ. Sumber foton (pilihan): cahaya tampak hijau 550 nm, sinar-X Mo Kα 71,1 pm, sinar gamma ¹³⁷Cs 662 keV (1,873 pm). Pergeseran relatif Δλ/λ terlihat hanya untuk sinar-X dan gamma; untuk cahaya tampak hanya sekitar 10⁻⁶ (tidak teramati). Slider: `source` (pilihan visible/xray/gamma), `angle` (derajat, 0–180). Layar: foton datang dan foton hambur (dua gelombang atau panjang gelombang pada garis), elektron pantul, sudut θ, angka λ, Δλ, λ', Δλ/λ (dengan notasi ilmiah), E dan E'.
- **Menengah (`energy`):** pembagian energi dan momentum. E' = E/(1 + (E/m c²)(1 − cos θ)); energi kinetik elektron K = E − E'; sudut pental elektron φ dari cot φ = (1 + E/m c²) tan(θ/2); kekekalan momentum (segitiga vektor). Slider: `energy` (keV, 10–1000), `angle` (derajat, 0–180). Layar: diagram tumbukan (foton datang dari kiri, foton hambur pada sudut θ, elektron pada sudut φ di sisi lain), segitiga momentum dengan skala, angka E', K, K/E, φ, momentum p, p', p_e (satuan keV/c).
- **Lanjut (`limits`):** batas dan relativitas. Elektron relativistik: γ = 1 + K/m c², β = √(1 − 1/γ²). Hamburan balik (θ = 180°): E' = E/(1 + 2E/m c²) menuju m c²/2 = 255,5 keV untuk E sangat besar; K maksimum (tepi Compton) = E · 2ε/(1 + 2ε), ε = E/m c². Slider: `energy` (keV, 10–3000), `angle` (derajat, 0–180). Layar: grafik E' dan K terhadap θ (0–180°) untuk E terpilih, titik pada θ terpilih, garis K_max dan E'(180°), angka β (kelajuan elektron sebagai pecahan c), K_max, E'(180°), fraksi energi yang diberikan ke elektron, dan kalimat bahwa elektron tidak pernah menerima seluruh energi foton.

## 3. Bukan tujuan
Penampang hamburan Klein–Nishina dan sebaran sudut, hamburan dari elektron terikat (puncak tak bergeser), efek Compton terbalik, produksi pasangan, hamburan Thomson, polarisasi, detektor, penjelasan gelombang klasik (disebut singkat bahwa teori gelombang tidak menjelaskan pergeseran Δλ yang bergantung pada sudut).

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
Δλ = (h/m_e c)(1 − cos θ) (Compton 1923); E' = E/(1 + (E/m c²)(1 − cos θ)); cot φ = (1 + E/m c²) tan(θ/2); K = E − E'; kekekalan energi dan momentum relativistik. Konstanta dari `constants.ts` (CODATA 2018; h = 6,62607015×10⁻³⁴ J s, c = 299.792.458 m/s).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `source` (pilihan) | visible / xray / gamma | xray |
| Dasar | `angle` (derajat) | 0–180 langkah 15 | 90 |
| Menengah | `energy` (keV) | 10–1000 langkah 10 | 100 |
| Menengah | `angle` (derajat) | 0–180 langkah 15 | 90 |
| Lanjut | `energy` (keV) | 10–3000 langkah 10 | 660 |
| Lanjut | `angle` (derajat) | 0–180 langkah 15 | 90 |

## 6. Nilai acuan (dari `compton.ts`, sudah dicek di Node; residu momentum ≈ 0)
- λ_C = 2,4263 pm; m c² = 510,999 keV. Δλ: 45° → 0,7106 pm; 90° → 2,4263 pm; 135° → 4,142 pm; 180° → 4,8526 pm.
- Dasar: cahaya hijau 550 nm, 90° → Δλ 2,4263 pm; Δλ/λ 4,411×10⁻⁶; 180° → 8,823×10⁻⁶. Sinar-X 71,1 pm (E 17,438 keV): 45° → λ' 71,8106 pm, Δλ/λ 9,995×10⁻³; 90° → 73,5263 pm, 3,413×10⁻²; 180° → 75,9526 pm, 6,825×10⁻²; E' 90° → 16,8626 keV; 180° → 16,3239 keV. Gamma 662 keV (λ 1,8729 pm): 45° → λ' 2,5835 pm, E' 479,90 keV; 90° → 4,2992 pm, 288,39 keV, Δλ/λ 1,296; 180° → 6,7255 pm, 184,35 keV, 2,591.
- Menengah (E keV, θ → E'; K; K/E; φ): 100, 90° → 83,633 keV; 16,367 keV; 0,1637; 39,91°. 100, 30° → 97,445; 2,555; 0,0255; 72,24°. 100, 180° → 71,871; 28,129; 0,2813; 0°. 511, 90° → 255,5; 255,5; 0,5000; 26,57°. 660, 90° → 288,01; 371,99; 0,5636; 23,58°. 1000, 90° → 338,19; 661,81; 0,6618; 18,68°. 10, 90° → 9,808; 0,192; 0,0192; 44,44°.
- Lanjut: E 660 keV, 180° → E' 184,19 keV; K 475,81 keV; K/E 0,7209; β 0,8555. E 660, 90° → β 0,8155. E 100, 180° → K_max 28,129 keV; β 0,3188. E 1000, 180° → E' 203,50 keV; K 796,50 keV; β 0,9205. E 3000, 180° → E' 235,45 keV; K 2764,55 keV; K/E 0,9215; β 0,9878. E 3000, 90° → β 0,9861. E 10, 180° → E' 9,623; K 0,377; β 0,0384. Untuk E = 10⁵ keV, E'(180°) = 254,85 keV (menuju 255,5 keV).

## 7. Catatan jujur
Elektron dianggap bebas dan diam. Pada θ = 0 tidak ada hamburan (K = 0) dan sudut pental elektron tidak terdefinisi: layar menyatakan "tidak ada pental". Distribusi sudut hamburan nyata (Klein–Nishina) tidak dimodelkan; semua sudut dianggap mungkin.
