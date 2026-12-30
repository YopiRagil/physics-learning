# Physic: Modul Sambungan Josephson — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan arus yang menembus isolator tanpa tegangan, fase sebagai penyebabnya, dan pemakaiannya untuk acuan volt dan pengukur medan. Id modul: `josephson`.

- **Dasar:** menaikkan arus pada isolator 1 nm, kawat biasa, atau isolator 5 nm; batas arus terhadap tebal lapisan.
- **Menengah:** fase sebagai bandul (redaman kuat); arus naik lalu turun (histeresis); anak tangga Shapiro.
- **Lanjut:** pola satu sambungan; dua sambungan sebagai dua panah, termasuk yang tidak sama kuat; batas pengukur medan.

## Bedanya dengan modul lain
- `superconductor` Lanjut: tegangan SQUID terhadap medan dan ukuran cincin. Di sini asal polanya (jumlah dua panah, sambungan tidak sama) dan batas derau.
- `quantum`: penerobosan satu partikel. Di sini pasangan yang seirama, tanpa tegangan.
- `pendulum`: ayunan. Di sini bandul hanya gambaran fase.
- `qubit`: gerbang dan pengukuran. Di sini satu paragraf saja.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Φ₀ = h/2e dan K_J = 2e/h dihitung dari nilai pasti h dan e (SI 2019): 483.597,8484 GHz/V. Nilai lama K_J-90 = 483.597,9 GHz/V (Wikipedia, Josephson voltage standard).
- Model RCSJ β_c φ̈ + φ̇ + sin φ = i, β_c = 2πI_cR²C/Φ₀, histeresis di atas sekitar 1, arus kembali 4/(π√β_c): arXiv 1609.06182, 1709.02569, 0807.4502. Diintegrasikan dengan Runge-Kutta orde 4. Hasil hitungan pada β_c 12,2 / 18,2 / 24,3: 0,375 / 0,300 / 0,275; rumus: 0,365 / 0,298 / 0,258.
- V = R√(I² − I_c²) untuk redaman kuat: rumus baku, tidak ditemukan tertulis di sumber yang dibaca. Dapat diturunkan dari φ̇ = i − sin φ.
- Anak tangga V_n = n f/K_J dan rangkaian NIST 1989 (19.000 sambungan, 12 V): Wikipedia dan NIST SP 958.
- Pola satu sambungan |sin(πΦ/Φ₀)/(πΦ/Φ₀)|, tebal magnetik 2λ + d: arXiv 2604.22923; λ film niobium 84 nm: arXiv 2609.08569.
- Medan otak 10 fT (korteks) dan 100 fT (irama alfa), derau kota 0,1 µT, alat 2–3 fT/√Hz: Wikipedia Magnetoencephalography; arXiv 1702.05428.
- Sejarah: Physics Today ("How Josephson discovered his effect", "The Nobel laureate versus the graduate student"), Rowell ASC 2012.

## Nilai contoh
- I_c 100 µA pada 1 nm, hambatan 2 Ω, dinding energi 1 eV (κ = 5,12 per nm), I_c ∝ e^(−2κd).
- Pengukur medan: derau 5 × 10⁻⁶ Φ₀ untuk 1 detik dan 1% fluks kumparan sampai ke cincin. Dipilih agar kumparan 20 mm memberi 3,3 fT; tidak bersumber.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Isolator 1 nm, 60 / 120 / 150 µA | 0 / 133 / 224 µV |
| Kawat biasa, 60 µA | 120 µV, 7,2 nW |
| Tebal 1,1 / 1,2 / 1,6 nm | 36 / 12,9 / 0,21 µA |
| Bandul 50 / 120 / 200% | 30° / 64,2 GHz / 167,5 GHz |
| Kapasitansi 0,5 / 5 / 20 pF | β_c 0,6 / 6,1 / 24,3; hilang di 100 / 50 / 28% |
| Gelombang mikro 50 / 70 / 100 GHz | 103,39 / 144,75 / 206,78 µV |
| Satu sambungan 10 µm, 0,8 mT | 0,65 Φ₀, 43,1% |
| Cincin 0,4 Φ₀ sama kuat / 0,5 Φ₀ dengan 60% | 31% / 25% |
| Kumparan 5 / 12 / 20 / 30 mm | 52,7 / 9,1 / 3,3 / 1,5 fT |

## Penyederhanaan dan yang perlu diperiksa
- Hambatan tetap 2 Ω walau lapisan menebal; pada sambungan terowongan tanpa hambatan samping, hambatannya ikut naik.
- Pembagian arus pasangan dan elektron tunggal di atas batas adalah rata-rata waktu, I − V/R dan V/R.
- Histeresis dibaca per 2,5% arus, tanpa getaran panas. Laju gelinding bola hanya gambaran.
- Lebar anak tangga dibaca dari 76 titik arus (langkah 3,3%).
- Pola satu sambungan untuk sambungan pendek, rata, dan persegi. Cincin tanpa induktansi.
- Ekor gelombang, tebal lapisan, panah medan, dan gelombang mikro tidak menurut skala; layar menyebutkannya.

## Belum terverifikasi
Hadiah Nobel 1973 (tidak dipakai), naskah asli Josephson, Anderson–Rowell, dan Shapiro, tinggi dinding 1 eV, serta nilai derau dan 1% fluks di atas.
