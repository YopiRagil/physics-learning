# Modul Osilator Harmonik Kuantum: desain

Status: draf, `reviewed: false` di ketiga tingkat sampai pemeriksa fisika menyetujui.

## Isi per tingkat
| Tingkat | Adegan | Yang diubah pelajar |
|---|---|---|
| Dasar | `bowl.ts`: lembah 3D dengan bola biasa atau partikel di anak tangga; grafik tangga energi | benda, energi yang ditawarkan |
| Menengah | `molecule.ts`: molekul dua atom dan foton inframerah; tingkat energi atau peluang jarak | molekul, tingkat awal, panjang gelombang, grafik |
| Lanjut | `phase.ts`: fungsi Wigner sebagai bukit di bidang letak dan momentum; ketidakpastian atau isi tingkat | keadaan, letak dan lebar awal, n, grafik |

Modul `wave-function` tingkat Lanjut sudah memperlihatkan ψ sebagai pilinan di lembah parabola serta campuran dua tingkat. Karena itu modul ini memakai peta letak-momentum, paket yang dilebarkan, dan operator tangga.

## Rumus
- E_n = (n + ½)hf; ψ_n dari rekurensi ψ_n = √(2/n) ξ ψ_(n−1) − √((n−1)/n) ψ_(n−2); titik balik √(2n+1) x₀; x₀ = √(ħ/mω).
- Klasik: P(x) = 1/(π√(A² − x²)).
- Molekul: k = μ(2πf)², f = c ω_e, λ = 1/ω_e.
- Paket Gauss: A(t) = (a cos t + i sin t)/(cos t + i a sin t), a = 1/lebar². Diturunkan sendiri; sisa persamaan Schrödinger secara numerik < 3 × 10⁻⁵.
- Wigner tingkat n: W = ((−1)ⁿ/π) e^(−r²) L_n(2r²). Jumlah sepanjang p cocok dengan |ψ_n|² sampai empat angka (n = 0, 1, 3).
- Isi keadaan koheren: Poisson dengan ⟨n⟩ = x_awal²/(2x₀²).

## Tetapan
NIST Chemistry WebBook, "Constants of diatomic molecules" (Huber dan Herzberg), keadaan dasar X:

| Molekul | ω_e (cm⁻¹) | ω_e x_e (cm⁻¹) | r_e (Å) |
|---|---|---|---|
| CO | 2169,81 | 13,29 | 1,1283 |
| HCl | 2990,95 | 52,82 | 1,2746 |
| DCl | 2145,16 | 27,18 | 1,2746 |
| H₂ | 4401,21 | 121,33 | 0,7414 |
| D₂ | 3115,50 | 61,82 | 0,7415 |

Garis serapan asli dihitung dari ω_e − 2ω_e x_e: CO 2143,2 cm⁻¹ = 4,67 µm; HCl 2885,3 cm⁻¹ = 3,47 µm. Massa isotop (H, D, C-12, O-16, Cl-35) dari ingatan, belum dicocokkan dengan tabel.

## Sumber lain
- Wikipedia: "Quantum harmonic oscillator", "Coherent state" (Schrödinger, Glauber 1963, ketidakpastian minimum), "Infrared spectroscopy" (syarat perubahan momen dipol), "Zero-point energy" (helium cair tidak membeku pada tekanan atmosfer).

## Angka acuan
| Setelan | Hasil |
|---|---|
| Kuantum, ditawarkan 3 / 0 / 3,5 langkah | 2,5 / 0,5 / 3,5 langkah |
| CO | 65,05 THz; 0,2690 eV; titik nol 0,1345 eV; 4,609 µm; k 1.902 N/m; x₀ 4,76 pm |
| HCl / DCl | 89,67 / 64,31 THz; 3,343 / 4,662 µm; k 516 N/m keduanya |
| H₂ / D₂ | 131,94 / 93,40 THz; 2,272 / 3,210 µm; k 575 / 576 N/m |
| Peluang di luar titik balik, n = 0 / 4 | 15,7% / 7,9% |
| Paket lebar 1 / 2 | ΔxΔp 0,5 / 0,5–1,06 ħ; Δx 0,71 / 0,35–1,41 x₀ |
| Letak awal 2 / 2,5 x₀ | ⟨n⟩ 2 / 3,125; isi n = 1 dan 2 pada 2 x₀: 27,1% |
| Letak 0, lebar 2 | isi n = 0 / 2 / 4: 80 / 14,4 / 3,9%; n ganjil 0 |

## Penyederhanaan
- Ikatan dianggap pegas sempurna, putaran molekul diabaikan, dan serapan digambar ya atau tidak dengan toleransi setengah langkah slider (0,026 µm).
- Ayunan atom di layar adalah gambaran klasik; satu tingkat murni tidak berayun.
- Pada tingkat Dasar, "energi yang ditawarkan" adalah alat bantu: partikel memakai anak tangga tertinggi yang terjangkau.
