# Physic: Modul Gelombang Kejut dan Kerucut Mach — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "kerjakan 3 dan 4" (materi ketiga dari daftar baru). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `doppler` (yang secara tegas tidak mencakup sumber lebih cepat dari bunyi), `sound`, dan `aerodynamics`.

## 1. Maksud dan alasan
`doppler` berhenti sebelum sumber mencapai laju bunyi. Modul ini melanjutkan: muka gelombang menumpuk di depan sumber, lalu membentuk kerucut Mach dan dentuman sonik. **[Saya]**

## 2. Tujuan (id `mach`, rumus di `src/core/physics/mach.ts`)
- **Dasar (`wavefronts`, animasi):** sumber bergerak membawa muka gelombang lingkaran yang dipancarkan tiap periode. Gambar dalam kerangka sumber: lingkaran ke-k berjari-jari (k + fase)·c·T dengan pusat (k + fase)·M·c·T di belakang sumber (`frontCircles`); fase berulang 0–1 sehingga animasi mulus. M < 1: lingkaran bersarang, rapat di depan, renggang di belakang; M = 1: semua lingkaran bersinggungan di depan (dinding bunyi); M > 1: kerucut dengan setengah sudut α = asin(1/M). Slider: `mach` (0,2–3,0 langkah 0,1, awal 2,0). Layar: sumber, 8 lingkaran, garis kerucut bila M > 1; angka M, rezim (subsonik/di laju bunyi/supersonik), untuk M < 1 panjang gelombang depan (1 − M)λ₀ dan belakang (1 + M)λ₀ (λ₀ = panjang gelombang sumber diam), untuk M > 1 setengah sudut α, tanpa kerucut untuk M ≤ 1.
- **Menengah (`boom`, statis):** dentuman sonik pesawat yang terbang lurus mendatar. Kerucut menyentuh tanah di belakang pesawat sejauh d = H√(M² − 1); pendengar tepat di bawah lintasan mendengar dentuman t = d/(Mc) setelah pesawat lewat di atasnya. Slider: `mach` (1,1–3,0 langkah 0,1, awal 1,5), `altitude` (H, m, 1000–15000 langkah 500, awal 10000), `temperature` (suhu udara sekitar pesawat, °C, −60–40 langkah 5, awal −50). Layar: pesawat, kerucut, tanah, pendengar, jarak d; angka c (laju bunyi), v = Mc, α, d, t. Catatan: dentuman terus ada sepanjang lintasan (bukan hanya saat "menembus" laju bunyi).
- **Lanjut (`shock`, statis):** gelombang kejut tegak (normal shock) pada gas ideal. p₂/p₁ = 1 + (2γ/(γ+1))(M₁² − 1); ρ₂/ρ₁ = (γ+1)M₁²/((γ−1)M₁² + 2); T₂/T₁ = (p₂/p₁)/(ρ₂/ρ₁); M₂² = ((γ−1)M₁² + 2)/(2γM₁² − (γ−1)). Slider: `mach` (M₁, 1,0–5,0 langkah 0,1, awal 2,0), `gamma` (pilihan 1,4 udara / 1,67 gas monoatomik / 1,3 gas poliatomik hangat, awal 1,4). Layar: grafik p₂/p₁, ρ₂/ρ₁, T₂/T₁, M₂ terhadap M₁ (titik pada M₁ terpilih; rasio kerapatan menuju batas (γ+1)/(γ−1) = 6 untuk γ = 1,4), diagram aliran dengan muka kejut; angka empat rasio dan M₂.

## 3. Bukan tujuan
Kejut miring dan kipas ekspansi Prandtl–Meyer, gas nyata (disosiasi pada M tinggi), lapisan batas, ledakan, pesawat bermanuver dan percepatan, atmosfer berlapis (hanya satu suhu), intensitas atau tekanan dentuman, bahasa regulasi penerbangan. Angka tekanan dalam Pa tidak ditampilkan.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
M = v/c; sin α = 1/M; c = 331,3√(1 + T/273,15) m/s (`speedOfSound` modul bunyi); hubungan kejut tegak Rankine–Hugoniot (Anderson, Modern Compressible Flow; Landau & Lifshitz, Fluid Mechanics) untuk gas ideal berkalor jenis tetap. Panjang gelombang depan dan belakang (1 ∓ M)λ₀ untuk gerak subsonik dari pusat lingkaran yang bergeser.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `mach` | 0,2–3,0 langkah 0,1 | 2,0 |
| Menengah | `mach` | 1,1–3,0 langkah 0,1 | 1,5 |
| Menengah | `altitude` (m) | 1000–15000 langkah 500 | 10000 |
| Menengah | `temperature` (°C) | −60–40 langkah 5 | −50 |
| Lanjut | `mach` | 1,0–5,0 langkah 0,1 | 2,0 |
| Lanjut | `gamma` (pilihan) | 1.4 / 1.67 / 1.3 | 1.4 |

## 6. Nilai acuan (dari `mach.ts`, dicek di Node)
- Dasar: α = 56,44° (M 1,2), 41,81° (1,5), 30,00° (2,0), 19,47° (3,0). M 0,5: panjang gelombang depan 0,5 λ₀, belakang 1,5 λ₀.
- Menengah (M, H m, T °C → c; v; α; d; t): 1,5, 10000, −50 → 299,4 m/s; 449,2 m/s; 41,81°; 11.180 m (11,18 km); 24,89 s. 2,0, 10000, −50 → 299,4; 598,9; 30,00°; 17.320 m; 28,92 s. 1,2, 5000, 15 → 340,3; 408,3; 56,44°; 3.317 m; 8,12 s. 3,0, 15000, −60 → 292,7; 878,0; 19,47°; 42.430 m; 48,32 s. 1,1, 1000, 40 → 354,7; 390,2; 65,38°; 458,3 m; 1,17 s.
- Lanjut (γ = 1,4; M₁ → p₂/p₁; ρ₂/ρ₁; T₂/T₁; M₂): 1,5 → 2,458; 1,862; 1,320; 0,7011. 2,0 → 4,500; 2,667; 1,687; 0,5774. 3,0 → 10,33; 3,857; 2,679; 0,4752. 5,0 → 29,00; 5,000; 5,800; 0,4152. M₁ = 1 → semua rasio 1, M₂ = 1. γ = 1,67, M₁ = 2 → 4,753; 2,282; 2,083; 0,6073 (slider memakai 1,67, bukan 5/3). T₂/T₁ pada γ 1,4, M₁ 2 tepat 1,6875; layar menampilkan 1,688 (pembulatan setengah ke atas). γ = 1,3, M₁ = 3 → 10,04; 4,404; 2,280; 0,4511.

## 7. Catatan jujur
Muka gelombang dianggap lingkaran bunyi di udara diam; dalam kenyataan kerucut melengkung karena kelajuan bunyi berubah dengan ketinggian dan karena gelombang tidak linear. Kejut tegak adalah model satu dimensi; di depan benda tumpul kejut hanya tegak di sumbu. Pada M tinggi gas nyata tidak lagi ideal dengan γ tetap, jadi grafik di atas sekitar M 5 hanya model.
