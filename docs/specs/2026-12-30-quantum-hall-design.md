# Physic: Modul Efek Hall Kuantum — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa hambatan Hall lembar elektron yang tipis dan dingin membentuk anak tangga pada h/(ν e²), dari mana angkanya, dan mengapa anak tangganya lebar dan sama di semua sampel. Id modul: `quantum-hall`.

- **Dasar:** medan dinaikkan, garis lurus keping tebal lawan tangga lembar tipis, tiga sampel, dan suhu.
- **Menengah:** lintasan melingkar dan tingkat Landau; rak yang isinya 2eB/h; hambatan Hall dan hambatan memanjang.
- **Lanjut:** elektron melompat di tepi melewati rintangan; lembar berbukit dengan keadaan terjebak; patokan ohm, galium arsenida dan grafena.

## Bedanya dengan modul lain
- `hall-effect`: efek Hall klasik, jenis pembawa, sensor. Hanya satu paragraf menyebut versi kuantum.
- `quantum-gases`: pengisian tingkat tanpa medan. `graphene`: struktur pita. `measurement`: ketidakpastian, bukan patokan.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- R_H = h/(ν e²), R_K = 25.812,8074593 Ω, hambatan memanjang hilang di anak tangga: arXiv 0909.1998, 1406.4427, halaman PTB "the quantum Hall resistance", Jeckelmann dan Jeanneret (Séminaire Poincaré). R_K di kode dihitung dari h dan e yang pasti (SI 2019).
- Penemuan 1980 dan Nobel 1985: halaman Klaus von Klitzing (Wikipedia), EBSCO.
- SI 2019 dan pemakaian sebagai patokan: laporan BIPM.EM-K12 (2019), PMC7067285.
- Galium arsenida: m* = 0,067 m₀ (arXiv 1305.1814), jarak tingkat sekitar 1,75 meV per tesla (catatan Zumbühl, Basel); perhitungan di sini 1,73. Selisih spin jauh lebih kecil daripada jarak tingkat (arXiv 1603.08625).
- Tepi dan lintasan melompat, arah berlawanan di dua tepi: Tong, arXiv 1606.06687. Keadaan terjebak di sisi tingkat: arXiv 2407.10464.
- Grafena ν = 4(N + ½): arXiv 0808.1862, cond-mat/0602190. Suhu ruang: Novoselov dkk., Science 2007 (cond-mat/0702408); 29 T menurut arXiv 1305.6261.
- Pecahan: Nobel Fisika 1998, nobelprize.org (siaran pers dan latar belakang ilmiah).

## Model
- `sheet`: tingkat Landau dengan bentuk Fermi selebar √(w² + (kT)²); w = 0,6 meV untuk pengisian, 0,08 meV untuk keadaan yang mengalir. σ_xy = (2e²/h) Σ p, σ_xx = (2e²/h) Σ 2p(1 − p) · w/√(w² + k²T²). Puncak pada suhu nol setengah e²/h per spin. Bentuk σ_xx perkiraan sendiri.
- "Datar": nilai masih dalam 0,5% saat medan digeser 5% ke dua arah. Batas pilihan sendiri. Garis lurus juga melewati nilai anak tangga tepat di tengahnya, jadi nilainya saja tidak cukup.
- `stuckHall`: bagian terjebak s dipilih; yang mengalir berada di tengah tingkat. Anak tangga dari ν + s sampai ν − s. Dengan s = 0 menjadi B/(n e).
- `strike`: lintasan klasik dengan putaran tepat tiap langkah kecil dan pantulan cermin. Lembar 1000 × 500 nm, laju Fermi 274 km/detik (n = 4 × 10¹⁵ per m²).
- Kumparan tembaga: koefisien suhu 0,0039 per K (nilai buku, tidak diperiksa ulang), suhu ruang 23 ± 5 °C.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Contoh A, 2 K, 8 / 9 T | 12,91 / 12,91 kΩ |
| 9 T, 2 K, contoh B / C | 12,86 / 10,98 kΩ |
| Contoh A, 8 T, 4 / 6 K | masih datar / tidak datar |
| Keping tebal A, 4 / 8 T | 6,24 / 12,48 kΩ |
| N = 1, 2 / 8 T | jari-jari 31,4 / 15,7 nm |
| 4 × 10¹⁵, 6 T | ν 2,76, dua rak dipakai |
| 5 × 10¹⁵, 5 T, 2 / 20 K | memanjang < 1 / 42 Ω |
| Tepi 150 nm, 0 / 2 T | 2 / 8 dari 8 sampai |
| Tepi 200 nm, 1 T | 4 dari 8 sampai |
| Terjebak 80%, ν = 4 | 4,31 sampai 6,46 T |
| Patokan ν = 2 / 14 | 12.906,404 / 1.843,772 Ω |

## Penyederhanaan dan yang perlu diperiksa
- Spin disatukan, jadi hanya anak tangga genap di galium arsenida. Lembar sungguhan juga bisa menunjukkan ν = 1 dan 3.
- Suhu saat tangga luntur bergantung pada lebar tingkat contoh, bukan data sampel.
- Lintasan tepi klasik; keadaan tepi kuantum hanya dijelaskan dengan kata. Elektron dimulai 10 nm dari tepi dengan delapan arah.
- Bukit energi hanya gambaran; bola berjalan di garis ketinggian yang sama, dan lajunya tidak berskala.
- Medan pada grafena memakai jumlah elektron contoh yang sama, 4 × 10¹⁵ per m².
- Kalimat bahwa kekotoran melebarkan anak tangga berlaku selama kekotorannya tidak terlalu besar.

## Belum terverifikasi
Makalah asli 1980, bagian Tong tentang peran kekotoran, koefisien suhu tembaga, dan suhu kerja patokan galium arsenida (tidak ditulis di materi).
