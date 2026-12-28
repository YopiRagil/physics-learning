# Physic: Modul Melihat dan Menggeser Atom: STM dan AFM — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan cara jarum memetakan atom tanpa cahaya, bagaimana arus dan gaya dipakai untuk menjaga jarak, dan bagaimana satu atom digeser. Id modul: `atom-microscope`.

- **Dasar:** meraba permukaan baris demi baris, jarum runcing dan tumpul, warna palsu, dan mengapa cahaya tidak bisa.
- **Menengah:** arus terowongan terhadap jarak, arus tetap dengan pengatur, tinggi tetap.
- **Lanjut:** lompatan jarum AFM, pergeseran frekuensi, tuas cahaya, menggeser atom.

## Bedanya dengan modul lain
- `tunneling`: peluang menembus penghalang dan satu contoh angka STM. Di sini alatnya; κ sama (10,87 nm⁻¹ pada 4,5 eV).
- `electron-microscope`: berkas elektron dan lensa magnet. Di sini jarum.
- `vibration`, `piezoelectric`: getaran pegas dan kristal kuarsa. Di sini hanya pergeseran frekuensinya.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- I ∝ V e^(−2κd), κ = √(2mφ)/ħ, sekitar sepuluh kali per 0,1 nm, umpan balik arus tetap: catatan kuliah Univ. of Utah "Lecture 6 STM"; arXiv cond-mat/0501469; ulasan arXiv 1404.0961. arXiv 2412.05729 menyebut perubahan yang lebih besar, jadi model satu dimensi ini pendekatan.
- Van der Waals bola dan bidang −HR/(6d²), sentuhan DMT di bawah a₀ = 0,165 nm, H 10⁻²⁰ sampai 10⁻¹⁹ J: arXiv 1703.08077, 1609.05245, 1204.3016, 0810.3143.
- Δf = −(f₀/2k) ∂F/∂z untuk ayunan kecil; sensor kuarsa k sekitar 1.800 N/m, f₀ sekitar 25 kHz: halaman metode grup Giessibl (Univ. Regensburg), Beilstein J. Nanotechnol. 15, 50, arXiv cond-mat/0305119.
- Tulisan IBM: Eigler dan Schweizer, Nature 344, 524 (1990); 4 K, xenon di nikel: halaman riset IBM; 35 atom dan tahun 1989: Wikipedia "IBM (atoms)".
- Gaya menggeser kobalt 210 pN di Pt(111) dan 17 pN di Cu(111): Ternes dkk., Science 319, 1066 (2008).
- Tuas cahaya θ = 3z/(2L), geseran 3Dz/L: diturunkan dari z = FL³/(3EI) dan θ = FL²/(2EI). Pencarian tidak menemukan sumber yang menuliskannya langsung.
- Tinggi jarum di atas atom: geometri dua bola yang bersentuhan. Lennard-Jones: bentuk baku.

## Nilai contoh
- Jarak antaratom 0,25 nm; derau 10 pm; pindai 28 × 28 titik.
- Faktor depan arus G₀ = 2e²/h; batas ukur 1 pA; arus tujuan 100 pA pada 0,1 V; koreksi tiap 0,1 ms, terlambat satu langkah, derau ±5 pm; gelombang atom 20 pm; undakan 0,177 nm; batas tajam 10 pm rms.
- H = 10⁻¹⁹ J, modulus 100 GPa; Lennard-Jones dengan jarak nol 0,235 nm dan energi 0,5 sampai 2,5 eV.
- Bintik laser 2 mm; lembah jarum selebar 0,15 nm; a = 0,256 nm.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Rata, ujung 0,2 / 1,4 / 1,5 nm | turun 52,3 / 10,3 / 9,6 pm |
| Atom hilang, ujung 0,2 / 1,5 nm | turun di lubang 117,3 / 19,3 pm |
| Cahaya 550 / 400 nm | 2.200 / 1.600 atom |
| d 0,5 / 0,6 nm, 4,5 eV, 0,1 V | 148 / 16,8 pA |
| Laju 100 nm/s, g 0,1 / 0,5 / 1,1 | 24,9 pm / 7,8 pm / menabrak |
| Celah 0,5 nm, undakan 0 / 0,5 nm | 95,8–148 pA / menabrak |
| k 5 N/m, R 10 nm | melompat dari 0,41 nm |
| k 40 N/m, R 5 / 6 nm | tidak / melompat dari 0,17 nm |
| Jarak 0,30 / 0,29 / 0,26 nm, 2 eV | −274 / −298 / +19 Hz |
| L 100 µm, D 40 mm | 1.200 kali |
| U₀ 40 meV, W 120 / 130 meV | tertinggal / ikut |

## Penyederhanaan dan yang perlu diperiksa
- Pengatur STM adalah integrator dengan logaritma arus dan satu langkah terlambat: stabil untuk g < 1, tanpa ayunan sampai 0,25.
- Jarak d pada arus dihitung dari titik sentuh, sehingga G₀ menjadi faktor depan. Ini perkiraan orde saja.
- Model van der Waals dipakai sampai a₀ walau untuk jarak sedekat itu hanya kasar.
- Lennard-Jones satu pasang atom melebihkan ketajaman; Δf di bawah 0,26 nm berada di sisi tolak.
- Atom yang digeser selalu di lembah terdekat, sangat teredam, tanpa panas.
- Kecepatan pindai Dasar, ayunan sensor, dan lengkung balok pada "Tuas cahaya" tidak menurut skala; layar menyebutkannya.

## Belum terverifikasi
Sumber langsung rumus tuas cahaya, nilai lembah energi, tetapan pengatur, dan batas ukur 1 pA.
