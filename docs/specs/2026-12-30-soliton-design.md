# Physic: Modul Soliton, Gelombang yang Tidak Melebar — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa ada gelombang yang bentuknya tetap karena dua pengaruh saling mengimbangi, dan bahwa gagasan yang sama muncul di air, rantai bandul, dan serat optik. Id modul: `soliton`.

- **Dasar:** mengejar gundukan air di samping gundukan rendah yang melebar; balapan dua gundukan.
- **Menengah:** bentuk, laju, dan batas pecah; mematikan penyebaran atau penegakan; tabrakan dua soliton.
- **Lanjut:** puntiran rantai bandul (sine-Gordon), puntiran bertemu lawannya, pulsa di serat optik dengan N bebas.

## Bedanya dengan modul lain
- `water-waves`: laju √(gh), tsunami, laju kelompok, ombak pecah di pantai. Di sini gelombang tunggal dengan tinggi yang ikut menentukan laju.
- `fiber`: pemantulan, redaman, laju data. Di sini pulsa yang melawan pelebarannya sendiri.
- `coupled-oscillators`: ragam getar ayunan kecil. Di sini putaran penuh.
- `relativity`: penyusutan panjang benda. Di sini hanya bentuk rumusnya yang sama.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Russell, Agustus 1834, dikejar dengan kuda, satu sampai dua mil: halaman Heriot-Watt (macs.hw.ac.uk/~chris/scott_russell.html), MacTutor (St Andrews), PDF Weizmann (Falkovich, soliton.pdf), arXiv math/0511568. Laju Russell c = √(g(h + a)).
- KdV η_t + c₀η_x + (3c₀/2h)ηη_x + (c₀h²/6)η_xxx = 0; η = a sech²(κx), κ = √(3a/4h³), c = √(gh)(1 + a/2h): arXiv cond-mat/0411452, 2111.06947, 0903.4272.
- Batas pecah: 0,78 (McCowan 1894, dikutip di Journal of Coastal Research dan prosiding ICCE), 0,8332 (Witting dan Bergin, laporan NRL), 0,8261 (Yamada dkk. 1968), 0,6879 dari KdV (arXiv 1603.09104).
- Tsunami: Madsen, Fuhrman, dan Schäffer, J. Geophys. Res. Oceans 113 (2008), "On the solitary wave paradigm for tsunamis".
- Dua soliton: bentuk Hirota baku. Diperiksa dengan memasukkannya ke persamaan KdV: sisa 2 × 10⁻⁵ terhadap suku terbesar 0,1. Geseran (1/κ) ln[(κ₁+κ₂)/(κ₁−κ₂)] cocok dengan puncak yang diukur dari bentuk itu (1,00 m per sisi untuk 40 dan 10 cm).
- Hanya penyebaran: jumlah gelombang dari sech² (transformasinya πq/k² / sinh(πq/2k)). Dasar memakai ω = √(gq tanh qh), Menengah hanya suku KdV.
- Hanya penegakan: garis ciri. Sisi depan tegak pada t = 1/[(3c₀/2h) a κ · 4/(3√3)]. Diturunkan sendiri.
- Sine-Gordon φ_tt = c²φ_xx − (g/l) sin φ, puntiran 4 arctan e^((x−vt)/λ), λ = λ₀√(1 − v²/c²): arXiv 2108.03121, 2103.12916. Puntiran dan lawannya diperiksa dengan memasukkannya ke persamaan: sisa 1,4 × 10⁻⁴ terhadap 98.
- Serat N² = γP₀T₀²/|β₂|, lebar penuh 1,763 T₀: catatan KSU (Washburn), arXiv 2512.15695, paten US 9075284. N selain 1 dihitung dengan split-step Fourier (512 titik, 768 langkah untuk 4 L_D). Dengan empat kali lebih banyak langkah, lebar berubah paling banyak sekitar 7% pada N = 2,6 dan 0,4% pada N = 2.

## Nilai contoh
- Rantai: batas laju 1 m/s, jarak bandul 2 cm, 41 bandul.
- Serat: |β₂| = 21,7 ps²/km, γ = 1,3 per (W km), tanpa redaman.
- Gundukan ungu: lebar sama, tinggi sepersepuluh. Balapan: yang di belakang mulai 10 m di belakang.
- Batas "rumus mulai kasar": a/h di atas 0,4.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| h 1 m, a 10 / 30 / 40 cm | 3,29 / 3,6 / 3,76 m/s; lebar 6,4 / 3,7 / 3,2 m |
| h 2 m, a 30 cm | 4,76 m/s; lebar 10,5 m |
| Balapan 30 lawan 10 / 40 lawan 10 cm, h 1 m | menyusul 32 / 21 detik |
| h 1 m, a 0,75 / 0,8 m | rumus kasar / pecah |
| h 1,25 m, a 0,9 m | a/h 0,72, belum pecah |
| Hanya penegakan, h 1 m, a 0,1 / 0,3 m | tegak setelah 10,1 / 1,9 detik |
| Tabrakan 40 dan 10 cm / 20 dan 15 cm, h 1 m | maju 2 / 6,8 m; mundur 4 / 7,9 m |
| Bandul 10 cm, 50 / 80 / 90% | λ 8,7 / 6,1 / 4,4 cm; energi 1,15 / 1,67 / 2,29 kali |
| Pulsa 10 ps, 0,5 / 1 / 2 W | N 0,98 / 1,39 / 1,96 |
| Pulsa 5 ps, 2 W | N 0,98; daya untuk N = 1 2,07 W |

## Penyederhanaan dan yang perlu diperiksa
- Laju memakai orde pertama dalam a/h. Untuk a/h 0,3 bedanya dengan rumus Russell sekitar 1%.
- Gundukan ungu dihitung sepenuhnya linear walau tingginya tidak nol.
- Balapan memakai dua saluran terpisah, jadi tidak ada geseran akibat tabrakan.
- Tinggi air dilebihkan kecuali pada "Bentuk satu gundukan", yang skalanya sama ke semua arah. Skala waktu disebut di layar atau di catatan.
- Kamera Menengah mengikuti √(gh) atau laju rata-rata; Lanjut serat mengikuti pulsa.
- Rantai memakai rumus kontinu. Pada 95% dan bandul 5 cm lebar puntiran hanya 1,1 jarak bandul; layar menyebutkannya.
- Pada N sekitar 2,4, puncak tersempit hanya beberapa titik kisi.

## Belum terverifikasi
Angka "delapan atau sembilan mil per jam" hanya dari satu ringkasan, ukuran gundukan Russell tidak ditemukan; keduanya tidak dipakai. Naskah asli McCowan dan Witting, alasan jarak pada tsunami (hanya abstrak yang terbaca), nilai |β₂| dan γ, serta rumus geseran di sumber tertulis.
