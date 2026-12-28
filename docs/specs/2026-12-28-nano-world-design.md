# Physic: Modul Dunia Nano (`nano-world`) — Desain

- Tanggal: 2026-12-28
- Pemilik: Yopi
- Status: draf, menunggu pemeriksa fisika (`reviewed: false`)

## Tujuan

- **Dasar:** (1) merasakan kecilnya 1 nm lewat gambar yang terus diperbesar: rambut, bakteri, virus, nanopartikel, atom; (2) memotong kubus 1 cm berulang kali: volume tetap, luas permukaan naik 2 kali tiap pemotongan.
- **Menengah:** (1) bagian atom yang ada di permukaan gugus emas berlapis penuh; (2) luas tiap gram 6/(ρd) dan laju reaksi di permukaan untuk massa yang sama.
- **Lanjut:** (1) penurunan titik leleh emas (Gibbs–Thomson); (2) pematangan Ostwald, butir kecil larut dan butir besar tumbuh.

## Bedanya dengan modul lain

- `scaling-laws` membahas benda besar (berat, kekuatan, panas tubuh). Di sini bahannya tetap dan hanya dibagi, lalu dihitung sampai ke atom.
- `surface` membahas cairan (tegangan permukaan, kapiler, Laplace). Di sini permukaan padat.
- `crystal-lattice` membahas sel satuan. Di sini gugus berhingga dan bagian luarnya.
- Warna, plasmon, kestabilan suspensi, magnetisme, lembaran karbon, dan mikroskop dibahas modul nano lain.

## Rumus

- Gugus kuboktahedron dengan n lapis: lapis terakhir 10n² + 2 atom, seluruhnya N = (10n³ + 15n² + 11n + 3)/3. Garis tengah (2n + 1) × 0,288 nm. "Atom permukaan" = atom di lapis terakhir.
- Taksiran bola: 1 − (1 − 2t/d)³ dengan t = 0,288 nm.
- Luas tiap massa: 6/(ρd).
- T(d) = T_b (1 − 4σ/(Hρd)); 4σ/(Hρ) = 0,878 nm untuk emas.
- c(d) = c∞ exp(4σV_m/(dRT)).
- dr/dt = (K/r)(1/r_kritis − 1/r), r_kritis = rata-rata jari-jari butir yang masih ada (LSW, difusi).

## Cara hitung pematangan

49 butir dengan ukuran awal tetap (kuantil sebaran logistik, dipotong pada 2,2 simpangan). Persamaan dihitung dalam r³, yaitu d(r³)/dt = 3K(r/r_kritis − 1), sehingga tetap berhingga ketika sebuah butir habis. Ada 240 × 40 langkah untuk 24 jam; sisa volume dari butir yang habis dibagikan kembali agar volume total tetap. Dengan langkah 10 kali lebih halus (rata-rata 3 nm, keragaman 20%), garis tengah terbesar berubah dari 9,555 menjadi 9,558 nm dan jumlah butir sama. Hasil dihitung sekali per pengaturan.

## Sumber dan catatan jujur

- Ukuran nano, rambut 80.000–100.000 nm, atom emas sekitar sepertiga nm: National Nanotechnology Initiative, https://www.nano.gov/nanotech-101/what/nano-size (dilihat lewat ringkasan hasil pencarian, bukan dibaca utuh).
- Rumus lapis 10n² + 2: ulasan partikel kubik, https://arxiv.org/pdf/2101.04385. Gugus 55 atom dengan 42 atom luar: https://www.beilstein-journals.org/bjnano/articles/8/222 (bentuknya ikosahedron, cacahnya sama). Cacah untuk n = 1–6 juga dihitung langsung dari posisi atom dan cocok.
- Bentuk Gibbs–Thomson: https://en.wikipedia.org/wiki/Melting-point_depression. Data asli emas: Ph. Buffat dan J.-P. Borel, Phys. Rev. A 13, 2287 (1976).
- LSW: ukuran kritis sama dengan rata-rata dan faktor 4/9: https://arxiv.org/pdf/1201.4492 dan https://arxiv.org/pdf/cond-mat/9808036.
- **Belum dikonfirmasi ke sumber asli:** σ = 0,27 J/m² dan H = 63,7 kJ/kg (nilai yang lazim dikutip untuk rumus ini, tetapi pencarian tidak menampilkan angkanya); ρ = 19.300 kg/m³, T_b = 1.337,33 K, dan jarak tetangga 0,288 nm adalah nilai buku umum yang ditulis dari pengetahuan. Artikel asli Buffat dan Borel tidak dibaca.
- Satu hasil pencarian menyebut emas berjari-jari 10 nm (d = 20 nm) leleh pada sekitar 1.250 K; rumus di sini memberi 1.279 K. Selisihnya menunjukkan pengaruh pilihan σ dan model.

## Pilihan contoh dan penyederhanaan

- Ukuran benda di tangga ukuran adalah angka bulat yang mewakili. Bakteri 1.000 nm adalah panjangnya.
- Laju reaksi 0,1 molekul/(nm²·s) adalah angka contoh; tiap luas dianggap sama aktif dan molekul selalu cukup sampai 1.000 berubah.
- K = 5 nm³/jam, σ = 0,1 J/m², dan V_m = 14,5 cm³/mol pada 300 K adalah angka contoh, bukan bahan tertentu.
- Sintering hanya disebut dalam teks, tidak dihitung.
- Gambar butir yang dileleh tidak mengikuti ukuran; getaran atom dilebihkan dan diperlambat.
- Tidak ada pernyataan kesehatan atau khasiat. Pelajaran mengingatkan agar tidak membuat atau menghirup serbuk halus.

## Nilai acuan

| Pengaturan | Hasil |
| --- | --- |
| Kubus dipotong 3 / 10 / 20 kali | 48 cm² / 6.144 cm² / 629 m² |
| Rusuk setelah 17 / 20 kali | 76,3 nm / 9,5 nm |
| Gugus 1 / 2 / 3 / 4 / 5 / 6 lapis | 13 / 55 / 147 / 309 / 561 / 923 atom; di luar 92,3 / 76,4 / 62,6 / 52,4 / 44,9 / 39,2% |
| Emas 20 / 10 / 5 nm | 15,5 / 31,1 / 62,2 m²/g |
| Reaksi, garis tengah dibagi 1 / 2 / 3 / 4 | 8,0 / 4,0 / 2,7 / 2,0 s |
| Titik leleh emas 2 / 3 / 5 / 7 / 10 / 20 nm | 477 / 673 / 829 / 896 / 947 / 1.005 °C |
| Pematangan 24 jam, 5 nm, 20% | tersisa 9 butir, rata-rata 8,6 nm, luas berkurang 44% |
| Pematangan 24 jam, 10 nm, 20% | tersisa 34 butir, rata-rata 11,1 nm |
