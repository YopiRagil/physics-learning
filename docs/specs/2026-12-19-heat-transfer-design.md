# Physic: Modul Perpindahan Kalor: Konduksi, Konveksi, dan Radiasi — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan di cabang yang sama (PR #10). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Kalor dan Termodinamika membahas kalor yang diserap dan asas Black, tetapi belum cara kalor berpindah (konduksi, konveksi, radiasi). **[Saya]**

## 2. Tujuan (id `heat-transfer`, rumus di `src/core/physics/heat-transfer.ts`; keadaan tunak)
- **Dasar (`conduction`):** batang bahan yang kedua ujungnya dijaga pada suhu tetap. Layar: hambatan termal R = L/(kA), laju kalor P = kA ΔT/L, gradien suhu sepanjang batang.
- **Menengah (`wall`):** dinding dengan lapisan udara luar (konveksi, hukum pendinginan Newton) sebagai dua hambatan seri. Layar: R dinding, R udara, P = ΔT/(R_dinding + R_udara), suhu permukaan luar, porsi ΔT yang jatuh di dinding.
- **Lanjut (`radiation`):** benda abu-abu 1 m² dalam lingkungan 300 K. Layar: P = εσAT⁴, daya bersih ke lingkungan, panjang gelombang puncak Wien λ_maks = b/T, bar daya pada skala log, pita spektrum (dari `lightRgb` bila di cahaya tampak).

## 3. Bukan tujuan
Konduksi tak tunak (difusi kalor), konveksi paksa dengan korelasi bilangan Nusselt, faktor pandang radiasi, spektrum Planck penuh.

## 4. Konstanta dan data (usulan, dibulatkan dari buku teks: **pemeriksa fisika harus mengonfirmasi**)
- σ = 5,670374419×10⁻⁸ W/(m²K⁴), b = 2,897771955×10⁻³ m·K (CODATA 2018).
- Konduktivitas k (W/(m·K)): tembaga 400, aluminium 237, besi 80, kaca 1,0, kayu 0,15, styrofoam 0,033; dinding: batu bata 0,8, kaca 1,0, kayu 0,15, styrofoam 0,033.
- Koefisien konveksi h (W/(m²K), orde besar): udara diam 10, angin sepoi 25, angin kencang 50.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `material` (pilihan: copper, aluminium, iron, glass, wood, styrofoam) | | copper |
| Dasar | `length` L (m) | 0,1–1,0 langkah 0,1 | 0,5 |
| Dasar | `area` A (cm²) | 1–20 langkah 1 | 10 |
| Dasar | `hot` suhu ujung panas (°C), ujung dingin tetap 20 °C | 40–100 langkah 5 | 100 |
| Menengah | `material` (brick, glass, wood, styrofoam) | | brick |
| Menengah | `thickness` (cm) | 0,5–30 langkah 0,5 | 20 |
| Menengah | `air` (still 10, breeze 25, wind 50) | | still |
| Menengah | `inside` suhu muka dalam (°C), udara luar tetap 0 °C, luas tetap 2,0 m² | 10–90 langkah 5 | 20 |
| Lanjut | `temperature` T (K), lingkungan tetap 300 K, A = 1 m² | 300–6000 langkah 100 | 5800 |
| Lanjut | `emissivity` ε | 0,1–1,0 langkah 0,1 | 1,0 |

## 6. Nilai acuan (dari `heat-transfer.ts`, sudah dicek di Node)
- Dasar tembaga 0,5 m, 10 cm², ujung 100/20 °C: R 1,25 K/W; P 64,0 W. Styrofoam sama: 0,00528 W.
- Menengah batu bata 20 cm, udara diam, 20 °C dalam / 0 °C luar, 2 m²: R dinding 0,125, R udara 0,05 K/W; P 114,3 W; suhu permukaan luar 5,71 °C; 71,4 % ΔT jatuh di dinding.
- Hitungan tangan (contoh di pelajaran, tidak tampil di layar): konveksi h 10, 1 m², 50 K: 500 W.
- Lanjut 5800 K, ε 1: P 6,417×10⁷ W; λ_maks 499,6 nm. 300 K: 459,3 W; λ_maks 9,659 µm. ε 0,9 pada 400 K vs 300 K: dipancarkan 1.306 W, bersih 893,1 W. Pada 3000 K λ_maks 965,9 nm (inframerah dekat).

## 7. Catatan jujur
Nilai k dan h dibulatkan; konveksi sebenarnya bergantung bentuk dan aliran. Pada Lanjut daya naik ∝ T⁴ sehingga bar memakai skala log (dinyatakan di layar). Tidak ada klaim keselamatan.
