# Physic: Modul Spin dan Percobaan Stern–Gerlach — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan. Topik dipilih Yopi (enam modul lanjutan); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan
- **Dasar:** atom perak lewat magnet yang medannya tidak rata dan menempel di dua jejak, dibandingkan dengan magnet kecil biasa dan dengan medan rata.
- **Menengah:** gaya μ_B dB/dz, lintasan di dalam dan sesudah magnet, laju dari suhu tungku, jarak dua noda, dan noda yang melebar karena laju beragam.
- **Lanjut:** tiga magnet berurutan, P = cos²(θ/2), berkas yang ditahan, digabung, atau digabung dengan catatan jalur, dan putaran 720°.

## Bedanya dengan modul lain
- `qubit` tingkat Dasar memperkenalkan dua noda dan satu magnet kedua, lalu beralih ke bola Bloch dan gerbang. Modul ini membahas alatnya, medan rata, lintasan dan laju, tiga magnet, dan penggabungan berkas. Konstanta dan cos²(θ/2) diimpor dari `core/physics/qubit.ts`.
- `magnetic-resonance` tentang inti yang berpresesi; `ferromagnet` tentang domain; `entanglement` tentang pasangan foton.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Wikipedia "Stern–Gerlach experiment" (dibaca 2026-12-24): 1922, Frankfurt, atom perak, celah, medan tidak rata, pelat, jejak berbentuk bibir, medan rata tidak memberi gaya, urutan z–z, z–x, z–x–z, dan Phipps–Taylor 1927.
- Wikipedia "Bohr magneton": μ_B = 9,2740100783 × 10⁻²⁴ J/T; g elektron ≈ 2.
- Wikipedia "Spin (physics)": operator putaran I cos(θ/2) + i(n·σ) sin(θ/2), tanda terbalik setelah 360°, dan bola berputar memerlukan laju di atas laju cahaya. cos²(θ/2) diturunkan dari operator itu.
- Stanford Encyclopedia of Philosophy, "Experiment in Physics", Appendix 5: gradien 10⁴ gauss/cm (100 T/m) disebut dalam rencana Stern; spin diajukan Uhlenbeck dan Goudsmit (1925, 1926).
- Terjemahan makalah 1922 (arXiv 2301.11343, lewat hasil pencarian): tepi pisau 3,5 cm dan pelat tepat di ujungnya. Gradien 1.000 T/m adalah nilai contoh; jarak noda asli tidak diverifikasi, jadi teks pelajaran tidak menyebutnya sebagai angka sejarah.
- Laju memakai √(3kT/m) (rata-rata energi gas di tungku). Berkas yang bocor dari tungku punya rata-rata v² = 4kT/m; pilihan "Beragam" memakai sebaran berkas itu, v³ exp(−mv²/2kT).
- Bentuk jejak Dasar: gradien dianggap turun sebagai 1 − s² ke ujung celah. Ini penyederhanaan, bukan data.
- Magnet kecil biasa dianggap menghadap acak merata, tidak berputar menyesuaikan medan, dengan momen terbesar satu μ_B, sehingga μ_z tersebar merata.
- Bola padat dengan jari-jari elektron klasik (2,818 × 10⁻¹⁵ m) dan momentum sudut ħ/2 punya laju tepi 171 kali laju cahaya (hitungan tak relativistik).
- Penggabungan berkas yang sempurna adalah percobaan pikiran untuk atom perak.
- Skala gambar tidak nyata: belokan diperbesar; pada Lanjut berkas dibawa kembali ke sumbu oleh alat yang tidak digambar.

## Angka acuan
| Setelan | Hasil |
|---|---|
| Dasar, 100% / 50% | 0,210 mm / 0,105 mm |
| Menengah, awal (1.000 T/m; 3,5 cm; 10 cm; 1.300 K) | v 548,3 m/s; F 9,27 × 10⁻²¹ N; 63,8 µs; 1,417 mm |
| Layar 0 cm; magnet 3,5 / 7 cm | 0,211 / 0,844 mm (4 kali) |
| Layar 10 cm, magnet 7 cm | 3,255 mm |
| Suhu 1.200 / 1.600 K | 1,535 / 1,151 mm |
| Lanjut, 90° lalu 0°, 400 atom | lolos 201; searah 103; lawan 98 (teori 50; 25; 25%) |
| 2.000 atom, 90° | lolos 996 (49,8%) |
| Gabungkan, 90° lalu 0° | 100% searah |
| Jalur dicatat, 60° lalu 0° | teori 62,5% |
