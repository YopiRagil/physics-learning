# Physic: Modul Aerodinamika: Gaya Angkat dan Hambatan Udara — Desain

Tanggal: 2026-12-21. Pemilik: Yopi. Status: Yopi meminta modul Aerodinamika dikerjakan. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Fluida dinamis (kontinuitas dan Bernoulli) sudah ada, tetapi belum penerapannya pada udara: gaya angkat sayap, hambatan udara, kecepatan terminal, dan penerbangan lurus mendatar. Tidak ditemukan modul sendiri untuk topik ini. **[Saya]**

## 2. Tujuan (id `aerodynamics`, rumus di `src/core/physics/aerodynamics.ts`)
- **Dasar (`lift`):** gaya angkat sayap. L = ½ρv²S C_L dengan C_L = 2πα (sayap tipis, α dalam radian, sampai 12°); S = 16 m² dan ρ = 1,225 kg/m³ (permukaan laut) tetap. Layar: tekanan dinamis, C_L, gaya angkat, perbandingan dengan berat pesawat (massa dari slider), dan laju terendah untuk terbang mendatar pada sudut serang itu.
- **Menengah (`drag`):** hambatan udara dan kecepatan terminal benda jatuh. F = ½ρv²C_dA dengan A = πD²/4; v_t = √(2mg/(ρC_dA)); v(t) = v_t tanh(gt/v_t); waktu mencapai 95 % v_t. Bentuk (pilihan): bola C_d 0,47, cakram datar tegak lurus aliran 1,17, bentuk tetesan 0,04. Bilangan Reynolds Re = vD/ν (ν = 1,5×10⁻⁵ m²/s); peringatan bila Re < 10³ (tidak tercapai di rentang slider; Re terkecil 8,8×10⁴) atau (khusus bola) Re > 2×10⁵, karena C_d konstan tidak berlaku lagi (krisis hambatan bola); bentuk lain di atas 2×10⁵ diberi catatan bahwa C_d dianggap kira-kira tetap (tanpa krisis hambatan tajam). Peringatan v_t > 100 m/s (pemampatan udara diabaikan) dan v_t > 340 m/s (melebihi laju bunyi, model tidak berlaku).
- **Lanjut (`flight`):** pesawat terbang lurus mendatar. Gaya angkat = berat sehingga C_L = W/(qS); C_D = C_D0 + kC_L² dengan C_D0 = 0,030 dan k = 1/(πeAR) = 0,04974 (e = 0,8; AR = 8); hambatan parasit qSC_D0 dan hambatan induksi qSkC_L²; L/D; laju hambatan minimum √((2W/ρS)√(k/C_D0)); L/D maksimum 1/(2√(C_D0 k)). Massa jenis udara dari atmosfer standar: ρ = ρ₀(1 − Lh/T₀)^(g/(RL) − 1). Grafik hambatan terhadap laju (bentuk U) dengan titik terpilih.

## 3. Bukan tujuan
Aliran transonik dan supersonik, stall dan sayap tipis lengkap, pengendalian pesawat, baling-baling dan mesin, hambatan gelombang, atmosfer di atas 11 km. Modul tidak memberi saran penerbangan atau keselamatan.

## 4. Konstanta (usulan, nilai buku teks yang dibulatkan: **pemeriksa fisika mengonfirmasi**)
ρ₀ 1,225 kg/m³, T₀ 288,15 K, laju lapse 0,0065 K/m, R_udara 287,053 J/(kg K), ν_udara 1,5×10⁻⁵ m²/s. C_L = 2πα (teori sayap tipis), C_d bola 0,47, cakram 1,17, tetesan 0,04, C_D0 0,030, e 0,8, AR 8: angka ilustratif untuk pesawat kecil, bukan data satu pesawat.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `speed` v (m/s) | 10–100 langkah 5 | 50 |
| Dasar | `angle` α (°) | 0–12 langkah 1 | 4 |
| Dasar | `mass` massa pesawat (kg) | 600–1200 langkah 100 | 800 |
| Menengah | `shape` (pilihan) | sphere / disc / teardrop | sphere |
| Menengah | `diameter` D (cm) | 2–40 langkah 2 | 10 |
| Menengah | `mass` m (kg) | 0,1–10,0 langkah 0,1 | 0,1 |
| Lanjut | `speed` v (m/s) | 30–120 langkah 5 | 60 |
| Lanjut | `altitude` h (m) | 0–6000 langkah 500 | 0 |
| Lanjut | `mass` massa pesawat (kg) | 600–1200 langkah 100 | 800 |

## 6. Nilai acuan (dari `aerodynamics.ts`, sudah dicek di Node)
- Dasar 50 m/s, 4°, 800 kg: q 1531 Pa; C_L 0,439; L 10,7 kN (10.747 N); berat 7845 N; L/W 1,37; laju terbang mendatar 42,7 m/s. α 0°: L 0. α 8°: 21,5 kN. 100 m/s, 12°: C_L 1,32; L 129 kN. 10 m/s, 4°: 430 N.
- Menengah D 10 cm, m 0,1 kg: bola v_t 20,8 m/s, Re 1,39×10⁵, t₉₅ 3,89 s, v(2 s) 15,3 m/s; cakram 13,2 m/s, Re 8,80×10⁴, t₉₅ 2,47 s; tetesan 71,4 m/s, Re 4,76×10⁵ (di atas 2×10⁵, tanpa krisis tajam: C_d dianggap kira-kira tetap), t₉₅ 13,3 s. Bola D 10 cm, m 1 kg: v_t 65,9 m/s, Re 4,39×10⁵: peringatan (krisis hambatan). Cakram D 40 cm, m 0,1 kg: 3,30 m/s. Gaya hambat pada v_t sama dengan mg (0,981 N untuk 0,1 kg).
- Lanjut 60 m/s, 0 m, 800 kg: C_L 0,222; C_D 0,0325; hambatan 1145 N (parasit 1058 N, induksi 86,8 N); L/D 6,85; laju hambatan minimum 32,1 m/s; L/D maksimum 12,9. 30 m/s: C_L 0,889; hambatan 612 N (parasit 264,6 N, induksi 347,1 N); L/D 12,8. 100 m/s: 2971 N; L/D 2,64. 60 m/s pada 3000 m (ρ 0,909 kg/m³): C_L 0,300; hambatan 902 N. 30 m/s pada 6000 m (ρ 0,660 kg/m³): C_L 1,65 di atas batas model (1,32): peringatan.

## 7. Catatan jujur
C_L = 2πα hanya kira-kira untuk sayap tipis pada sudut kecil; sayap nyata kehilangan gaya angkat (stall) pada sudut yang lebih besar dan itu tidak dimodelkan. Koefisien hambatan memakai nilai konstan buku teks dan bergantung pada Reynolds; bola mengalami krisis hambatan di sekitar Re 3×10⁵. Atmosfer standar tidak sama dengan cuaca nyata hari itu.
