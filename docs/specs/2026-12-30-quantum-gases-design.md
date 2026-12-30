# Physic: Modul Fermion dan Boson — Desain

Tanggal: 2026-12-30. Pemilik: Yopi. Status: draf, `reviewed: false` di semua tingkat sampai pemeriksa fisika menyetujui.

## Tujuan (id `quantum-gases`, fisika di `src/core/physics/quantum-gases.ts`)
- **Dasar:** gedung pertunjukan 8 baris. Baris ke-r punya r kursi. Fermion satu kursi satu, boson boleh berbagi, partikel biasa memilih sendiri-sendiri. Panas mengaburkan perbedaannya. Pelajaran menghubungkannya dengan padatnya benda.
- **Menengah:** (1) elektron logam yang bertumpuk sampai energi Fermi dan tepinya yang melunak; (2) tiga aturan pengisian pada jumlah partikel yang sama.
- **Lanjut:** (1) gelombang termal yang bertumpang tindih dalam gas rata; (2) awan kecepatan di perangkap dengan puncak kondensat.

## Bedanya dengan modul lain
`boltzmann` membahas faktor Boltzmann dan fungsi partisi tanpa partikel identik. `spin` dan `atom` membahas satu elektron atau atom, `superconductor` membahas hambatan nol, `blackbody` membahas cahaya. Cara mendinginkan atom ada di `laser-cooling`, bintang yang ditopang tekanan degenerasi ada di `white-dwarf`.

## Sumber (2026-12-30, lewat ringkasan pencarian; makalah lengkap tidak dibaca)
- Energi Fermi dan kerapatan elektron: [HyperPhysics](https://hyperphysics.gsu.edu/hbase/Tables/fermi.html), [OpenStax](https://openstax.org/books/university-physics-volume-3/pages/9-4-free-electron-model-of-metals).
- Kapasitas kalor elektron: [catatan kuliah Lafayette](https://workbench.lafayette.edu/~doughera/phys335/notes/Ch07/Metal-heat-capacity.pdf).
- Suhu kritis dan bagian kondensat di perangkap: [arXiv 0801.2952](https://arxiv.org/pdf/0801.2952), [arXiv cond-mat/0312633](https://arxiv.org/pdf/cond-mat/0312633).
- Kondensat 1995 (di bawah 200 nK, sekitar 2.000 atom): [NIST](https://www.nist.gov/node/1262621), [Anderson dkk., Science 269, 198](https://homepages.physik.uni-muenchen.de/~vondelft/Lehre/09qm/lec15-16-BoseEinsteinCondensation/Anderson1995.pdf).
- Larangan Pauli dan kestabilan materi: [Wikipedia](https://en.wikipedia.org/wiki/Stability_of_matter), [arXiv quant-ph/0403199](https://arxiv.org/pdf/quant-ph/0403199).

Belum dikonfirmasi lewat pencarian (pengetahuan buku teks): n λ³ = 2,612 dan pangkat 3/2 untuk gas rata, kerapatan elektron natrium 2,65 × 10²⁸ m⁻³, titik lebur logam, massa rubidium-87, koefisien deret fungsi polilogaritma.

## Penyederhanaan dan nilai contoh
- Dasar: rata-rata tiap baris dihitung eksak untuk jumlah partikel tetap. Bola menunjukkan satu contoh langkah Metropolis dengan benih tetap; langkah awal sengaja diperlambat. Partikel tidak saling memengaruhi, dan deretan baris berhenti di 8.
- Logam: elektron bebas, tanpa pita energi. μ memakai deret Sommerfeld bila kT < 0,03 E_F, selain itu bagi dua. Lebar lapisan mengikuti √E. Goyangan bola hanya gambaran.
- Tiga aturan: gas rata, satu arah spin, μ dicari dengan bagi dua supaya n λ³ tetap. Batang dipotong di 3.
- Gelombang: 27 bola mewakili atom; gelombang digambar berdiameter λ pada skala jarak antaratom, dibatasi 42 px. Gerak diperlambat.
- Perangkap: gas ideal, awan panas berbentuk fungsi g₂, tinggi digambar sebagai akar, lebar puncak 1,2 mm/s dipilih supaya terlihat (bukan lebar keadaan dasar). Tolakan dan koreksi jumlah atom terbatas diabaikan.
- Kerapatan, jumlah atom, dan frekuensi awal adalah contoh, bukan data percobaan 1995.

## Angka acuan
| Pengaturan | Hasil |
| --- | --- |
| 10 partikel, panas 1: rata-rata baris | fermion 3,58; biasa 2,15; boson 1,35 |
| Tembaga 300 K | E_F 7,03 eV; T_F 81.600 K; 0,38% di atas E_F; kapasitas kalor 1,2% |
| Natrium, aluminium | E_F 3,24 dan 11,67 eV |
| n λ³ = 1,5, keadaan terendah | fermion 0,72; biasa 1,50; boson 6,84 |
| Gas rata 40 × 10¹² atom/cm³, 150 nK | λ 484 nm; T_c 216 nK; kondensat 42% |
| Perangkap 100.000 atom, 100 Hz, 150 nK | T_c 210 nK; kondensat 63% |
