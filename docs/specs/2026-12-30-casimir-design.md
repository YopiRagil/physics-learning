# Physic: Modul Efek Casimir, Tarikan dari Ruang Hampa — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa dua cermin tak bermuatan saling menarik di ruang hampa, dari mana angkanya, dan bagaimana mengukurnya. Id modul: `casimir`.

- **Dasar:** celah menyempit menjadi setengah (tarikan 16 kali); tarikan ditimbang dengan lembar kertas.
- **Menengah:** gelombang yang muat; selisih dua jumlah besar dengan batas halus; hukum pangkat empat.
- **Lanjut:** bola di atas pelat; pelat pada pegas yang tertarik sampai menempel; pelat yang tetap menempel.

## Bedanya dengan modul lain
- `sound`: gelombang berdiri pada senar. Di sini dipakai untuk memilih gelombang medan di celah.
- `atom-microscope` dan `colloid`: gaya van der Waals jarak dekat dengan tetapan Hamaker. Di sini jarak ratusan nanometer, cermin sempurna, tanpa tetapan bahan.
- `quantum`, `blackbody`: foton dan radiasi panas. Di sini energi titik nol.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- P = −π²ħc/(240a⁴), sekitar 1,3 mPa pada 1 µm: arXiv 1410.2746, 0805.1183, dan ulasan sejenis.
- Satu dimensi E = −πħc/(24L), F = −πħc/(24L²) (sebagai besar): arXiv 1205.3365 (lewat batas halus maupun zeta) dan 2102.06425.
- Selisih dengan batas halus: jumlah (n/2)e^(−n/M) dikurangi luas di bawah kurva yang sama. Diturunkan sendiri: 1/(8 sinh²(1/2M)) − M²/2 = −1/24 + 1/(480M²) − ... Program menjumlahkan sampai n = 60M, tanpa memasukkan −1/24. Kurva sementara memakai aturan trapesium (batang terakhir setengah).
- Bola dan pelat F = π³ħcR/(360a³), koreksi pertama 1 + (1/6 − 10/π²)a/R untuk cermin sempurna, berlaku untuk a ≪ R: hasil pencarian yang memuat arXiv 1811.12856, quant-ph/0601094, 0902.4022.
- Pandangan van der Waals: R. L. Jaffe, "The Casimir Effect and the Quantum Vacuum", arXiv hep-th/0503158.
- Pengukuran: Lamoreaux 1997 (0,6–6 µm, 5%, kemudian dikritik: hep-th/0406024, quant-ph/9906062); Mohideen dan Roy 1998 (0,1–0,9 µm); Bressi dkk. 2002 (quant-ph/0203002, 0,5–3,0 µm, 15%); Sushkov dkk. 2011 (arXiv 1011.5219, 0,7–7 µm, pengaruh suhu).
- Panjang gelombang plasma emas 136 nm: hasil pencarian yang memuat arXiv 1705.04196.
- Komponen mikro yang menempel: Serry, Walliser, dan Maclay 1998 (J. Appl. Phys. 84); Barcenas dkk.
- Batas pegas: k(d − a)a⁴ terbesar pada a = 4d/5, jadi k_min = (5⁵/4⁴)π²ħcA/(240d⁵). Diturunkan sendiri. Gerak teredam kuat dg/ds = (1 − g) − q/g⁴, dengan g = a/d.
- ħ, c, eV: CODATA 2018. g standar 9,80665 m/s².

## Nilai contoh
Kertas 80 g/m²; pelat 50–200 µm; pegas 0,05–3 N/m; tonjolan 30–100 nm; bola 10–200 µm.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Celah 50 / 100 / 200 nm / 1 µm | 208 Pa / 13 Pa / 0,813 Pa / 1,3 mPa |
| Kertas 50 / 100 / 200 / 250 nm | 265 / 16,6 / 1,04 / 0,424 lembar |
| Batas M = 1 / 3 / 8 | −0,0397 / −0,0414 / −0,0416 |
| Energi satu dimensi, 600 nm | −43,1 meV |
| Bola 100 µm, 200 / 100 nm | 34 / 272 pN |
| Bola 10 µm, 1.000 nm | 27,2 fN, koreksi 8,5% |
| Pelat 100 µm, d 200 nm | k_min 0,496 N/m; k 0,5 berhenti pada 164 nm; k 0,45 menempel |
| Dilepas, k 2 N/m, tonjolan 80 / 90 nm | tetap menempel / terlepas ke 196 nm |

## Penyederhanaan dan yang perlu diperiksa
- Semua angka untuk cermin sempurna pada suhu nol. Pada 50–150 nm hasilnya jauh terlalu besar untuk logam sungguhan; layar dan catatan menyebutkannya, tanpa angka koreksi.
- Penjelasan energi titik nol memakai gelombang tegak lurus saja; hasil tiga dimensi tidak diturunkan.
- Pegas dimulai dari celah bebas dan bergerak teredam kuat. Tanpa redaman, pelat bisa menempel pada pegas yang sedikit lebih kaku karena lajunya.
- Tonjolan hanya menentukan celah terkecil; luas sentuh dan gaya lekat lain diabaikan.
- Celah, kertas, tuas, dan panah tidak berskala. Waktu dimampatkan menjadi 7 detik.
- "Bukan sumber energi" disimpulkan dari gaya yang hanya bergantung pada celah.

## Belum terverifikasi
Naskah asli semua pengukuran; tahun ramalan Casimir (1948) tidak dibaca ulang; besar koreksi emas; faktor 5⁵/4⁴ tidak ditemukan di sumber tertulis.
