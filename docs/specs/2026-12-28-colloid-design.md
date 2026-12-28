# Physic: Modul Koloid — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan mengapa sebagian campuran tetap keruh, sebagian menjadi jernih, dan kapan partikel menggumpal. Id modul: `colloid`.

- **Dasar:** air gula, air susu, dan air tanah: berkas senter (efek Tyndall) dan pengendapan.
- **Menengah:** sebaran ketinggian Boltzmann dengan ℓ = kT/(Δm g), waktu turun lawan waktu menyebar, dan pemusing.
- **Lanjut:** energi DLVO, garam kritis, waktu menggumpal (Smoluchowski dan Fuchs), dan muara sungai.

## Bedanya dengan modul lain
- `brownian`: langkah acak, asal D, dan hubungan Einstein. Di sini D dipakai untuk melawan gravitasi.
- `surface`: hukum Stokes dan kecepatan terminal satu bola. Di sini hanya dipakai.
- `sky-colors`: hamburan Rayleigh dan warna. Di sini hanya ada atau tidaknya berkas.
- `osmosis`, `electrostatics`: tekanan osmotik dan gaya Coulomb tanpa awan ion.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Panjang gravitasi kT/(Δm g) dan percobaan Perrin: arXiv cond-mat/0411222; Wikipedia "Sedimentation equilibrium".
- Panjang Debye sekitar 0,3 nm/√c untuk garam 1:1: arXiv 1603.09451; Wikipedia "Debye length".
- Konstanta Hamaker polistirena di air 1,3 (× 10⁻²⁰ J): tabel Clarkson University, catatan particle adhesion.
- Penggumpalan cepat, faktor W, dan teori Fuchs: NPTEL modul 8 kuliah 39–40; Overbeek (overbeek.sites.uu.nl). Laju terukur bisa sekitar separuh ramalan Smoluchowski.
- Garam kritis lempung dan muara: arXiv 2203.15545 (kaolin); doi 10.3389/feart.2022.886006 (bentonit). Peran penggumpalan di alam diperdebatkan: Nature 282, 823. Karena itu teksnya menyebut sebab lain.
- Rentang ukuran koloid 1–1.000 nm dan efek Tyndall: Wikipedia "Tyndall effect" (batasnya berbeda antar sumber).

**Belum dikonfirmasi dari sumber:** angka persis 0,304; rumus tolakan Z = 32π ε a (kT/e)² tanh²(eψ/4kT) (diturunkan sendiri dari energi dua bidang dan pendekatan Derjaguin, cocok dengan 2π ε a ψ² untuk ψ kecil); t½ = 3η/(4 kT n) (dari laju 8π D a·2 per pasangan); diameter lemak susu 0,5 µm dan massa jenis 915 kg/m³; tanah 2.650 kg/m³; silika 2.000 kg/m³; air laut setara 600 mM garam 1:1.

## Pilihan contoh dan penyederhanaan
- Air 25 °C: 997 kg/m³, η 0,89 mPa·s, permitivitas relatif 78,4.
- Dasar: tanah 0,05 g dalam 200 mL, efisiensi hambur 2; tiap tetes susu menambah ketebalan optik 0,25 per 10 cm air. Butir tanah seragam.
- Menengah: tabung 1 cm. Sebaran dihitung dengan persamaan hanyut dan difusi (implisit, 60 sel) dari keadaan merata.
- Lanjut: potensial permukaan tetap; "bukit" berarti puncak di atas nol; W relatif terhadap tarikan saja; celah terkecil 0,02 nm; partikel mengisi 0,01% volume. Batas pantul di gambar memakai dorongan contoh 5 kT.
- Urutan penggabungan adalah contoh tetap (gumpalan terdekat bergabung), tetapi jumlah gumpalan mengikuti rumus. Muara, laju air, dan endapan hanya gambaran; slider garam tidak dipakai di topik ini.
- Keselamatan: ada larangan memakai laser atau menyinari mata. Tidak ada klaim keamanan pangan atau kesehatan.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Susu 1 / 3 / 8 tetes, air 10 cm | 22,1% / 52,8% / 86,5% tersebar |
| Tanah 20 / 10 µm, air 10 cm | 0,405 / 0,101 mm/detik, jernih 4,1 / 16,5 menit |
| Polistirena 200 / 100 nm, 1 g | ℓ 1,89 / 15,1 mm; separuh atas 6,6% / 41,8% |
| Polistirena 200 nm, 1 cm | turun 89,2 hari, menyebar 236 hari; 100 g: turun 21,4 jam |
| Silika 100 nm; emas 40 nm | ℓ 799 µm; 684 µm |
| −30 mV, 100 nm, garam 10 / 100 mM | bukit 38,9 / 6,35 kT, 1/κ 3,04 / 0,96 nm |
| Garam kritis −30 / −45 mV | 147 / 651 mM |
| −30 mV, 100 nm, garam 90 / 150 mM | W 8,25 / 1, tinggal separuh 56 / 6,8 detik |
