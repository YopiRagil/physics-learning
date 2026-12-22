# Physic: Modul Sumur Potensial dan Terowongan Kuantum — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "kerjakan 1 dan 2" (materi kedua dari daftar baru). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `quantum` (gelombang materi), `atom` (tingkat energi), dan `compton`.

## 1. Maksud dan alasan
`quantum` dan `atom` menyebut tingkat energi dan gelombang materi, tetapi belum memperlihatkan bagaimana pembatasan (sumur) menghasilkan tingkat energi, dan bagaimana gelombang elektron menembus penghalang yang tidak bisa dilompati secara klasik. **[Saya]**

## 2. Tujuan (id `tunneling`, rumus di `src/core/physics/tunneling.ts`)
Elektron satu dimensi, keadaan stasioner. Nm dan eV di layar.
- **Dasar (`box`, statis):** elektron dalam kotak tak hingga selebar L. E_n = n²h²/(8mL²); fungsi gelombang ψ_n = √(2/L) sin(nπx/L); simpul n − 1; panjang gelombang de Broglie 2L/n. Slider: `width` (L, nm, 0,2–2,0 langkah 0,1, awal 1,0), `n` (1–5 langkah 1, awal 1). Layar: kotak dengan lima tingkat energi (garis, n terpilih disorot), ψ_n dan |ψ_n|² untuk n terpilih (dua panel), garis rata klasik; angka E_n, E_1, jumlah simpul, λ = 2L/n, peluang di separuh tengah (L/4 sampai 3L/4) dibandingkan klasik 0,5, dan panjang gelombang foton bila elektron turun dari n ke n − 1 (untuk n = 1 tampil "tidak ada tingkat lebih rendah").
- **Menengah (`well`, statis):** sumur hingga (kedalaman V₀, lebar L). Tingkat terikat dari persamaan transendental; fungsi gelombang menembus dinding (jarak tembus 1/κ). Slider: `depth` (V₀, eV, 1–20 langkah 1, awal 10), `width` (L, nm, 0,2–2,0 langkah 0,1, awal 1,0), `state` (tingkat tampil, 1–8 langkah 1, awal 1; bila lebih besar dari jumlah tingkat terikat N, tampil tingkat terakhir dan catatan "hanya N tingkat terikat"). Layar: sumur, semua tingkat terikat sebagai garis (dengan skala vertikal 0 sampai V₀), ψ tingkat terpilih digambar di garis energinya dan menembus dinding, bayangan di daerah terlarang; angka N, E tingkat terpilih, E₁, paritas, κ, jarak tembus 1/κ, peluang di luar sumur, dan E sumur tak hingga (batas klasik) sebagai pembanding E₁.
- **Lanjut (`barrier`, animasi):** penghalang persegi. Elektron datang dari kiri, energi E, tinggi V₀, lebar a. T = [1 + V₀² sinh²(κa)/(4E(V₀−E))]⁻¹ untuk E < V₀, sin² untuk E > V₀, R = 1 − T. Animasi bagian riil ψ(x)e^(−iωt) (gelombang bergerak; frekuensi gambar dipilih agar enak dilihat, bukan frekuensi nyata), amplitudo datang 1 di kiri, meluruh di dalam penghalang, gelombang transmisi di kanan (amplitudonya diperbesar bila |t| < 0,2 dengan pengali 1-2-5 terbesar yang membuat |t| × pengali ≤ 1, ditampilkan sebagai "amplitudo diperbesar ×5"; selain itu skala nyata). Slider: `energy` (E, eV, 0,5–10 langkah 0,5, awal 2), `height` (V₀, eV, 1–10 langkah 0,5, awal 5), `width` (a, nm, 0,1–1,0 langkah 0,05, awal 0,3). Layar: penghalang dan garis energi E, gelombang animasi; angka T, R, κ (atau q bila E > V₀), 1/κ, T hampiran 16E(V₀−E)/V₀² e^(−2κa) bila E < V₀ dan κa > 2 (galat di bawah 3,5% pada seluruh rentang slider), dan "sekitar 1 dari 1/T elektron menembus". Contoh mikroskop terowong (STM): penghalang celah ujung jarum; fungsi kerja φ = 4,5 eV (nilai buku teks yang dibulatkan) → κ = 10,868 nm⁻¹; menambah celah 0,1 nm mengubah arus menjadi 0,1138 kali (sekitar 11%).

## 3. Bukan tujuan
Gelombang paket dan evolusi waktu (hanya keadaan stasioner dengan faktor waktu), potensial harmonik, atom hidrogen, kisi periodik, penghalang bukan persegi (WKB), peluruhan alfa dan fusi (hanya disebut sebagai contoh), spin, dan sumur dua dimensi.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
E_n = n²h²/(8mL²); ψ_n = √(2/L) sin(nπx/L); sumur hingga: z tan z = √(z₀² − z²) (genap), −z cot z = √(z₀² − z²) (ganjil), z = kL/2, z₀ = (L/2)√(2mV₀)/ħ; jumlah tingkat ⌈2z₀/π⌉; κ = √(2m(V₀−E))/ħ; transmisi penghalang persegi (Griffiths, Introduction to Quantum Mechanics; Landau & Lifshitz). Konstanta dari `constants.ts` (CODATA 2018).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `width` (nm) | 0,2–2,0 langkah 0,1 | 1,0 |
| Dasar | `n` | 1–5 langkah 1 | 1 |
| Menengah | `depth` (eV) | 1–20 langkah 1 | 10 |
| Menengah | `width` (nm) | 0,2–2,0 langkah 0,1 | 1,0 |
| Menengah | `state` | 1–8 langkah 1 | 1 |
| Lanjut | `energy` (eV) | 0,5–10 langkah 0,5 | 2 |
| Lanjut | `height` (eV) | 1–10 langkah 0,5 | 5 |
| Lanjut | `width` (nm) | 0,1–1,0 langkah 0,05 | 0,3 |

## 6. Nilai acuan (dari `tunneling.ts`, dicek di Node: normalisasi ψ = 1,0000; peluang di luar sumur cocok dengan integral numerik; ψ kontinu di x = 0 dan a; |t|² = T; |r|² + |t|² = 1)
- Dasar (L = 1,0 nm): E₁…E₅ = 0,3760; 1,504; 3,384; 6,016; 9,401 eV. L = 0,2 nm, n = 1 → 9,401 eV. L = 2,0 nm, n = 1 → 0,09401 eV. Peluang di L/4–3L/4: n = 1 → 0,8183; n = 2 → 0,5000; n = 3 → 0,3939. Foton 2 → 1 pada L = 1,0 nm: 1099 nm. Foton 3 → 2 pada L = 0,5 nm: 164,9 nm.
- Menengah (V₀ eV, L nm → N; E tingkat 1…; jarak tembus 1/κ tingkat 1; peluang di luar tingkat 1): 10, 1,0 → N = 6; 0,2976 / 1,1863 / 2,6519 / 4,6630 / 7,1446 / 9,7693 eV; 1/κ₁ = 0,063 nm; 0,0033. 1, 1,0 → N = 2; 0,1908 / 0,7028 eV; 0,217 nm; 0,0577 (tingkat 2: 0,2932). 5, 0,5 → N = 2; 0,8139 / 3,0648 eV; 0,095 nm; 0,0450. 1, 0,2 → N = 1; 0,8035 eV; 0,440 nm; 0,6548 (sebagian besar di luar sumur).
- Lanjut (E, V₀, a → T): 2, 5, 0,3 → 1,854×10⁻² (hampiran 1,871×10⁻²; κ = 8,874 nm⁻¹). 2, 5, 0,5 → 5,376×10⁻⁴ (hampiran 5,378×10⁻⁴). 1, 5, 0,5 → 9,085×10⁻⁵ (κ = 10,246). 4,5, 5, 0,5 → 3,902×10⁻² (κ = 3,623; κa = 1,811, hampiran tidak ditampilkan). 5, 5, 0,5 → 0,1087 (E = V₀). 6, 5, 0,5 → 0,7617 (E > V₀, ada pantulan). 2, 5, 1,0 → 7,531×10⁻⁸. 0,5, 10, 0,2 → 1,376×10⁻³. 4,5, 4,5, 0,5 → 0,1193.

## 7. Catatan jujur
Keadaan stasioner, bukan satu elektron yang bergerak; peluang T adalah rasio arus. Elektron sebagai satu partikel non-relativistik tanpa spin. Penghalang bertepi tajam. Gelombang yang digambar adalah bagian riil, tidak bisa diukur langsung; yang bermakna fisik adalah |ψ|².
