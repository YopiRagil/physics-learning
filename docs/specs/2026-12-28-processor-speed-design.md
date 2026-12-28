# Physic: Modul Kecepatan Prosesor — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menjelaskan arti GHz dan mengapa GHz lebih tinggi tidak selalu lebih cepat. Id modul: `processor-speed`.

- **Dasar:** satu detak memindahkan pekerjaan satu pos; adu dua prosesor dengan tugas per detak yang berbeda.
- **Menengah:** jalur kritis menentukan detak tertinggi dan akibat detak yang terlalu cepat; waktu program = N × CPI / f sebagai isi balok.
- **Lanjut:** pipeline (waktu register, tebakan cabang salah, jumlah tahap terbaik) dan hukum Amdahl.

## Bedanya dengan modul lain
- `digital-logic`: gerbang, penjumlah, inverter CMOS. Modul itu menyatakan tunda gerbang tidak dimodelkan; di sini tunda yang dibahas.
- `chip-power`, `chip-cooling`, `mosfet`, `chip-wires`, `computer-memory`: panas, pendingin, transistor, tunda kabel, dan memori hanya disebut satu kalimat.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- T ≥ t_pcq + t_pd + t_setup dan jalur kritis: UCSD CSE140 (cseweb.ucsd.edu/classes/sp19/cse140-a/slides/lec10timing.pdf), UW CSE369 lecture 6, WPI ECE574 (schaumont.dyn.wpi.edu/ece574f23/06timing.html).
- Jumlah tahap terbaik: pendekatan Hartstein dan Puzak (waktu per perintah dari logika, waktu register, dan hazard, lalu diturunkan terhadap jumlah tahap; hartstein-OptimumPower.pdf, MICRO 2003). Rumus di modul ini diturunkan sendiri dari (t_l/k + t_r)(1 + h(k − 1)), bukan kutipan rumus mereka.
- Hukum Amdahl dan batas 1/(1 − p): Cornell Virtual Workshop (cvw.cac.cornell.edu/parallel/efficiency/amdahls-law).
- Tunda gerbang orde beberapa sampai puluhan ps (FO4 sekitar 15 ps pada 65 nm, 40 ps pada 90 nm): en.wikipedia.org/wiki/FO4 dan materi yang dikutip ringkasan pencarian.
- Waktu = perintah × CPI / f: rumus baku buku teks (Patterson dan Hennessy); tidak dicek ke sumber daring.

**Angka contoh:** register 30 + 20 ps, logika 2.000 ps, tunda gerbang 5–30 ps, CPI 0,5–4, tebakan salah 0–10 per 100 perintah (sengaja besar), prosesor biru 3 GHz × 2 tugas. Tidak ada merek atau produk nyata.

## Penyederhanaan
- Empat pos dan satu perintah pada satu waktu di tingkat Dasar.
- Tunda kabel, beda waktu detak (skew), dan waktu tahan (hold) tidak dihitung.
- Data yang susul-menyusul di jalur gerbang digambar sebagai gelombang yang terpisah rapi. Di rangkaian sungguhan bisa bercampur; kesimpulan "yang tersimpan salah" tetap sama.
- CPI tidak bergantung pada f. Pipa: tahap sama panjang, satu perintah per detak, cabang diputuskan di tahap terakhir (k − 1 detak hilang), tebakan salah datang berjarak sama. Daya diabaikan.
- Amdahl: pembagian rata, tanpa ongkos komunikasi.
- Pelambatan: Dasar 2 miliar kali, jalur 10 miliar kali, pipeline 1 miliar kali, waktu program nyata, inti: 12 detik untuk satu inti.
- Tidak ada anjuran menaikkan detak perangkat sendiri.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| 3 GHz | 333 ps, 12 detak dalam 4 ns |
| Adu 4 GHz × 1 lawan 3 GHz × 2, 12 tugas | 3 ns lawan 2 ns |
| 12 gerbang × 15 ps | 230 ps, 4,35 GHz |
| 3 GHz, 18 / 19 / 21 gerbang | benar / tidak pasti / data lama |
| 6 miliar perintah, CPI 1,5, 3 GHz | 3 detik |
| 10 tahap, h 4%, 50 ps | 250 ps, CPI 1,36, 340 ps, 6,03 kali |
| Tahap terbaik h 4%, 50 / 100 ps | 31 / 21,9 |
| 40 / 19 tahap, h 10%, 50 ps | 4,18 / 4,72 kali |
| p 90%, N 8 / 64 | 4,71 / 8,77 kali, batas 10 |
