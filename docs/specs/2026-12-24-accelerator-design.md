# Physic: Modul Pemercepat dan Detektor Partikel — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan. Topik dan isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan
- **Dasar:** cincin dengan dorongan kecil tiap putaran, magnet yang ikut menguat, dua berkas yang bertabrakan, dan satu tabrakan di detektor berlapis.
- **Menengah:** p = qBr, medan yang dinaikkan seirama momentum, laju yang mentok di dekat c, dan energi berkas yang diadu dibanding sasaran diam.
- **Lanjut:** momentum dari sagita jejak, ketelitian massa Υ(1S, 2S, 3S) dari dua muon, dan radiasi sinkrotron elektron dibanding proton. Cahaya Cherenkov hanya di teks pelajaran supaya pengaturannya tidak terlalu banyak.

## Bedanya dengan modul lain
- `charged-particle` membahas siklotron (medan tetap, spiral, tak relativistik). Modul ini tentang sinkrotron (jari-jari tetap, medan naik).
- `elementary-particles` membahas ambang pembuatan pasangan dan puncak massa Z/Higgs dari energi dan sudut. Di sini massanya datang dari lengkung jejak, dan yang diatur adalah medan dan kesalahan ukur.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Semua sumber dibaca lewat ringkasan hasil pencarian (2026-12-24), bukan halaman lengkapnya.
- LHC: keliling 26.658,883 m, jari-jari lengkung 2.803,95 m, 0,535 T saat masuk dan 8,33 T saat penuh, 11,245 kHz, 450 GeV sampai 7 TeV dalam sekitar 20 menit, rata-rata sekitar 0,5 MeV tiap putaran: LHC Design Report bab 2 (indico.cern.ch/event/1001431) dan kuliah CERN (indico.cern.ch/event/72318). LHC sebenarnya pernah menaikkan energi lebih lambat daripada rancangan ini.
- Kehilangan energi: C_γ = 8,86 × 10⁻⁵ m/GeV³, LEP 2,9 GeV pada 100 GeV dengan r 3.026 m, LHC 6,7 keV pada 7 TeV dengan r 2.804 m (arXiv 2107.09131, 2007.04075, 0809.3442, hep-ex/0410026). Hitungan modul ini: 2,92 GeV dan 6,66 keV.
- s = L²/(8R), p = 0,3 B R: kuliah D. Pitzl, DESY 2009. CMS 3,8 T dan pelacak sampai 1,1 m: Wikipedia "Compact Muon Solenoid" dan arXiv 1003.2222.
- Massa Υ: PDG, 1S 9.460,40 MeV dan 3S 10.355,1 MeV. 2S 10.023,4 MeV cocok dengan selisih 3S−2S 331,8 MeV dari PDG, tetapi daftar 2S sendiri tidak dibaca.
- Resolusi massa CMS sekitar 50 MeV untuk muon di bagian tengah (hasil pencarian, analisis 2010). Δs bawaan 250 µm dipilih agar memberi nilai serupa (52 MeV); ini kesalahan gabungan, bukan ketelitian satu titik.
- C₄F₁₀ n = 1,00137, ambang pion dan kaon sekitar 3 dan 9 GeV/c: arXiv physics/0104033 dan dokumen COMPASS.
- Dari pengetahuan umum, tidak dibaca sumbernya: suhu 1,9 K, penemuan Higgs 2012, pemakaian medis dan industri, energi LEP, dan sumber cahaya sinkrotron.
- Energi nyamuk: ½ × 2,5 mg × (1 m/s)² = 1,25 µJ, sekadar perbandingan hitungan sendiri.

## Penyederhanaan
- Dorongan sama di setiap putaran. Satu putaran di gambar mewakili ratusan ribu putaran.
- Isi tabrakan di detektor adalah contoh buatan. Neutrino tidak digambar.
- Pada tabrakan proton, W penuh tidak tersedia bagi satu pasangan kuark/gluon; catatan di layar menyebutnya.
- Jejak hanya di bidang tegak lurus berkas; momentum induk Υ merata 0–8 GeV/c; bagian 1S/2S/3S 30/12/9% dan sisanya latar merata. Bilangan acaknya tetap.
- Batas "terpisah": jarak 2S–3S lebih dari 3 simpangan baku, dan 1S–2S lebih dari 2, karena puncak pertama jauh lebih tinggi. Pilihan sendiri.
- Radiasi dihitung dengan energi tetap selama satu putaran; di atas sekitar 10% hanya perkiraan.

## Angka acuan
| Setelan | Hasil |
|---|---|
| Dasar, 0,5 MeV, 8,3 T | 6,98 TeV; 13,1 juta putaran; 19,3 menit |
| 1 MeV, 8,3 T / 0,5 MeV, 4 T | 9,7 menit / 3,36 TeV, 8,6 menit |
| Detektor nomor 8 / 9 / 11 | 16 partikel, 3 muon / tanpa muon / tanpa muon |
| Menengah, 8,3 T, 2,8 km | 6,97 TeV/c; c − 2,72 m/s; 9,07 µm tiap km; γ 7.426 |
| 1 T, 0,1 km | 30 GeV/c; c − 147 km/s |
| Diadu / sasaran diam | 13,9 TeV / 114 GeV (122 kali) |
| Lanjut, 3,8 T, 250 µm | s 34,5 mm dan 0,73% pada 5 GeV/c; ΔM 52 MeV |
| 1,8 / 1,7 T, 250 µm | ketiga puncak terpisah / dua melebur |
| Elektron 100 GeV, 3 / 6 km | 2,95 / 1,47 GeV tiap putaran |
| Elektron 50 GeV, 3 km / proton 100 GeV, 3 km | 184 MeV / 2,6 × 10⁻⁴ eV |
