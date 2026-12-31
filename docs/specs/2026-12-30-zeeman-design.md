# Physic: Modul Efek Zeeman, Magnet yang Membelah Warna — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa medan magnet membelah garis spektrum, mengapa polanya kadang tiga garis dan kadang lebih, dan apa yang bisa diukur darinya. Id modul: `zeeman`.

- **Dasar:** lampu kadmium di antara kutub magnet (medan naik, tetap, lalu mati) dengan dua ketajaman alat; celah yang melewati bintik Matahari.
- **Menengah:** tangga energi dan sembilan loncatan yang hanya memberi tiga warna; polarisasi dan terang garis menurut arah melihat, dengan filter.
- **Lanjut:** gambaran vektor faktor g Landé; pola D1 (4 garis) dan D2 (6 garis) natrium; peralihan ke medan kuat (Paschen–Back) dengan energi tepat.

## Bedanya dengan modul lain
- `spectroscopy`: asal garis, kisi, lebar garis, pergeseran Doppler. Di sini hanya pembelahan oleh medan.
- `spin`: berkas atom di medan tidak rata. Di sini cahaya di medan rata.
- `laser-cooling`: menyebut pergeseran Zeeman untuk jebakan atom. `magnetic-resonance`: loncatan antartingkat spin dengan gelombang radio.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Kadmium 643,8 nm, ¹D₂ → ¹P₁, S = 0; tiga garis dari samping, dua garis searah medan (melingkar σ⁺ dan σ⁻); Δλ = λ²μ_B B/(hc), sekitar 14 GHz atau 0,02 nm pada 1 T: panduan praktikum Leybold (ifsc.usp.br), 3B Scientific UE5020850, tcd.ie, stfx.ca.
- Kekuatan loncatan: kuadrat koefisien Clebsch–Gordan, dihitung sendiri; jumlahnya 1 untuk tiap keadaan atas dan sama untuk π, σ⁺, σ⁻.
- Terang menurut arah: π ∝ sin²θ, tiap σ ∝ ½(1 + cos²θ). Rumus baku dipol; belum dicocokkan dengan sumber tertulis.
- Natrium: D1 589,592 nm dan D2 588,995 nm; g = 2, 2/3, 4/3 untuk 3s½, 3p½, 3p³⁄₂: HyperPhysics (sodzee), kuliah Leicester (lect9). D1 terbelah empat dan D2 enam: tib.eu, arXiv 2203.07833. Garis σ D1 pada 4/3 geseran normal: Wikipedia, Zeeman effect.
- Medan kuat: H = A L·S + μ_B B(L_z + 2S_z), A = (2/3) × 17,196 per cm. Matriks 2 × 2 diselesaikan tepat untuk m = ±½. Kekuatan garis = bagian keadaan dengan spin yang sama dengan keadaan bawah. Pada B kecil hasilnya kembali ke pola Landé (diperiksa pada 1 T, selisih faktor paling banyak 0,03). HyperPhysics memberi jarak sekitar 17 per cm; Leicester menyebut orde 10 T untuk peralihan.
- Sejarah: Faraday tidak menemukan pengaruh, Zeeman 1896 dengan nyala natrium dan kisi Rowland: catatan Caltech (Kulkarni), Wikipedia. Hale 1908: ApJ 28, 315; EBSCO; arXiv 1907.06492.
- Bintik Matahari: Fe I 630,25 nm, g = 2,5, ⁵P₁ → ⁵D₀, satu π dan dua σ: arXiv 2106.05084 dan tabel A&A. 0,3 T disebut khas untuk bintik.
- Magnet tetap 45 T: National High Magnetic Field Laboratory (Physics World, IEEE Spectrum).

## Nilai contoh
- Lebar garis di alat: 5 pm (sangat tajam) dan 30 pm (kurang tajam); garis besi 10 pm; natrium 3 pm. Garis disebut terpisah bila geserannya paling sedikit sama dengan lebarnya.
- Medan bintik B₀/(1 + r²/R²), dianggap terlihat dari samping medannya.
- Laju putaran vektor dan muatan hanya untuk gambar.
- Batas sebutan: μ_B B/ΔE di bawah 1/3 medan lemah (kelompok D1 dan D2 mulai bertemu pada sekitar 12 T), di atas 1,5 medan kuat.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Lampu 1 / 1,5 / 3 T | 19,4 / 29 / 58,1 pm |
| Terpisah, sangat tajam / kurang tajam | mulai 0,5 / 1,75 T |
| Bintik 0,15 / 0,25 / 0,3 T | 7 / 11,6 / 13,9 pm |
| Tangga 1,5 / 3 T | 86,8 / 173,7 µeV; daya pisah 22.000 / 11.000 |
| Sudut 0 / 45 / 90°, tanpa filter | tengah 0 / 50 / 100%; tiap garis luar 100 / 75 / 50% |
| D1 1 T | ±10,8 dan ±21,6 pm, sama terang |
| D2 1 T | ±5,4, ±16,2, dan ±27 pm, terang 4 : 3 : 1 |
| Medan kuat 10 / 40 / 60 / 150 T | μ_B B/ΔE 0,27 / 1,09 / 1,63 / 4,07 |
| Terang di enam garis, 0 / 40 / 150 T | 66,7 / 90,9 / 99,1% |

## Penyederhanaan dan yang perlu diperiksa
- Faktor spin 2, bukan 2,0023. Spin inti dan suku B² diabaikan; perkiraan kasar suku B² pada 200 T sekitar 1 per cm.
- Tiap keadaan atas dianggap berisi atom sama banyak. Di medan kuat dan suhu rendah ini tidak benar.
- Gambaran vektor memakai panjang √(J(J+1)) dan menggambar momen tanpa tanda negatifnya.
- Bintik di tengah cakram Matahari terlihat hampir searah medannya, sehingga garis tengahnya melemah. Gambar tidak menampilkan ini, hanya disebut di catatan.
- Kalimat bahwa garis berputar berlawanan jarum jam bergelombang lebih pendek (medan ke arah pengamat) diturunkan dari gaya Lorentz pada muatan negatif.

## Belum terverifikasi
Angka 17,196 per cm dan bilangan gelombang D1 16.956,17 per cm (diingat, sumber hanya menyebut sekitar 17); perbandingan terang 4 : 3 : 1 dan D1 sama terang di sumber tertulis; tanggal percobaan Faraday (1862 atau 1867, tidak ditulis di pelajaran); lebar garis yang sebenarnya.
