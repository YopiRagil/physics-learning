# Physic: Modul Fisika Pasir dan Butiran — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa kumpulan butir bukan zat padat biasa dan bukan cairan. Id modul: `granular`.

- **Dasar:** gundukan yang sudutnya tetap; tabung pasir yang mengosong ajek dibanding tabung air.
- **Menengah:** tekanan di dasar silo (Janssen) dibanding cairan; aliran lewat lubang (Beverloo) dan macet.
- **Lanjut:** tegangan efektif dan likuefaksi saat gempa; angka keamanan lereng kering, lembap, dan jenuh.

## Bedanya dengan modul lain
- `friction`: satu benda di atas permukaan. Di sini banyak butir.
- `pressure`, `fluid-statics`: tekanan cairan ρ g h, di sini hanya pembanding.
- `non-newtonian`: tegangan luluh dan pasir hisap. Di sini tekanan air akibat guncangan.
- `seismic`: perambatan gelombang gempa, tanpa akibatnya pada tanah.
- `surface`: tegangan permukaan. Di sini hanya disebut sebagai asal rekatan c.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Sudut diam: Wikipedia "Angle of repose" dan Engineering Toolbox (pasir kering 34–35°); beras 29,75–40,25° menurut varietas dan kelembapan (studi Mesir 2006, journals.ekb.eg/article_203383).
- Beverloo, Leniger, van de Velde (1961), Chem. Eng. Sci. 15, 260; C ≈ 0,58, k ≈ 1,5 untuk butir bulat, berlaku untuk D lebih dari sekitar 6 d: arXiv 0707.4550, thermopedia.com/content/821. Perubahan laju menjelang habis: arXiv 1602.05627.
- Janssen: arXiv 0801.3387 dan 1903.11459.
- Tegangan efektif: Wikipedia "Effective stress"; likuefaksi: Goren dkk. 2013, arXiv 1312.6422.
- Tekanan air pori: r_u = (2/π) arcsin[(N/N_L)^(1/(2β))], β = 0,7: Booker dkk. 1976, dikutip di par.nsf.gov/servlets/purl/10447873.
- Lereng tak hingga: WSDOT M46-03 bab 7; Abou-Samra dan Silvestri 2024, doi 10.1016/j.rineng.2024.103155.

**Belum dikonfirmasi (angka contoh):** kelereng 22°; gandum 800 kg/m³, K = 0,5, rentang μ dinding 0,2–0,6; rekatan pasir lembap c = 1 kPa; massa jenis pasir 1.700 dan 2.000 kg/m³; faktor kontraksi semburan air 0,6. Niigata 1964 dan Palu 2018 ditulis dari pengetahuan umum, tanpa sumber yang diperiksa.

## Pilihan contoh dan penyederhanaan
- Gundukan dianggap kerucut sempurna. Volume adalah volume curah, dan sudut mulai longsor disamakan dengan sudut diam.
- Tabung: garis tengah 8 cm, pasir 0,5 mm. Air memakai Torricelli dengan kontraksi 0,6. Tiap tabung diputar menurut waktu habisnya sendiri (8 detik di layar).
- Silo: K dan μ tetap, gesekan dinding terpakai penuh, cairan pembanding semassa jenis gandum. Aliran memakai waktu nyata.
- Macet bila D < 6 d adalah aturan praktis, bukan batas tajam.
- Gempa: air tidak sempat keluar, muka air di permukaan, siklus seragam, N_L dipilih pengguna. Berat rumah tidak dihitung. Gerak rumah dan tangki hanya gambaran.
- Lereng: tak hingga, φ = 34°, c = 0 kecuali lembap. Mulai memiringkan lereng dari 10° sampai sudut pilihan; lapisan longsor saat F = 1. Tebal lapisan tidak sesuai skala.
- Butir yang digambar hanya gambaran, bukan hitungan tiap butir. Efek kacang Brasil hanya dijelaskan dalam teks.
- Keselamatan: ada peringatan tertimbun, dan pernyataan bahwa model bukan untuk merancang silo atau menilai lereng.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Pasir 1 / 8 liter | tinggi 7,6 / 15,1 cm, lebar 22,5 / 44,9 cm, 34° |
| Tabung 20 cm, lubang 8 mm | pasir 2,1 menit (123,7 s), air 33,7 detik |
| Silo 12 m, D 4 m, μ 0,4 | 35,7 kPa; cairan 94,1 kPa; dinding 62% |
| Lubang 10 cm, butir 5 mm | 3,78 kg/s |
| Kedalaman 5 m, N 10 dari N_L 15 | r_u 54%, σ′ 22,6 kPa, τ 15,3 kPa |
| Lereng kering 30° / 34° / 35° | F 1,17 / 1 / 0,96 |
| Lereng jenuh, air mengalir, 18° / 19° | F 1,04 / 0,98 |
| Lereng lembap 45°, z 0,3 / 0,4 m | F 1,07 / 0,97 |
