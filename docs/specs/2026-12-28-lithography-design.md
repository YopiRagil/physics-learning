# Physic: Modul Litografi, Mencetak Cip dengan Cahaya — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik prosesor. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `lithography`, `src/core/physics/lithography.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: topeng, lensa pengecil, dan lapisan peka cahaya; lima langkah (lapisi, sinari, kembangkan, etsa, buang sisa) untuk 1–3 lapis, dengan cahaya kurang, pas, atau berlebihan.
- Menengah: orde difraksi topeng yang masuk lensa dan CD = k₁λ/NA, air di bawah lensa (NA = n sin θ), dan kedalaman fokus.
- Lanjut: bayangan di wafer dari jumlah orde (kontras, fokus, cahaya miring, batas larut), cetak ganda, cermin EUV, dan derau foton.

## Bedanya dengan modul lain
Difraksi membahas pola celah, kisi, dan lapisan tipis; Alat Optik membahas daya pisah mikroskop dan teleskop; Sinar-X membahas Bragg pada kristal. Modul ini memakai semuanya untuk satu pertanyaan: sekecil apa garis bisa dicetak. Keselamatan: ultraungu merusak mata dan kulit; tidak ada resep bahan kimia. Tidak ada merek; nama generasi cip dijelaskan bukan ukuran sebenarnya.

## Sumber (dibaca 2026-12-28)
- en.wikipedia.org/wiki/Photolithography: CD = k₁λ/NA, DOF = k₂λ/NA², lensa harus menangkap cukup banyak orde, urutan langkah, 436 / 365 / 248 / 193 nm.
- en.wikipedia.org/wiki/Immersion_lithography: NA = n sin θ, air murni, batas 36 nm untuk NA 1,35 pada 193 nm.
- en.wikipedia.org/wiki/EUV_lithography: 13,5 nm (≈92 eV), cermin Mo/Si sekitar 50 pasang lapis, batas teori ~75%, tiap cermin menyerap sekitar 30% (tabel lain di halaman yang sama menulis ~40%), NA 0,33 dan 0,55, pengecilan 4 kali, ruang hampa.
- en.wikipedia.org/wiki/Multiple_patterning: membagi garis berselang ke dua topeng.
- Indeks air (Daimon & Masumura 2007, 20 °C) dan silika leburan (Malitson 1965) dihitung dari rumus Sellmeier yang ditulis dari ingatan: 1,437 dan 1,560 pada 193,4 nm; dipakai 1,44 dan 1,56.
- Konstanta h dan c dari `constants.ts`.

Tidak dibuka sumbernya (diturunkan atau pengetahuan umum, perlu dicek pemeriksa): k₁ = 0,5 (lurus) dan 0,25 (miring) dari syarat orde; amplitudo topeng a₀ = 1/2, a±₁ = 1/π; DOF = nλ/NA² seluruhnya dari syarat seperempat gelombang; jumlah cermin sekitar 10; "puluhan lapis"; tidak ada sumber angka untuk serapan lapisan peka.

## Penyederhanaan dan nilai contoh
- Dasar: garis 100 nm, cahaya berayun 0,2–0,8, batas larut 0,5, toleransi ±15 nm: contoh. Gambar tidak menurut skala; topeng digambar 1,25 kali, aslinya 4 kali.
- Garis dan celah sama lebar, topeng tipis, cahaya koheren dari satu arah atau dua arah cermin (dipol) yang selalu disetel untuk jarak garis itu. Tanpa polarisasi: pada NA 1,35 kontras sebenarnya lebih rendah untuk polarisasi yang salah.
- Batas larut 0,33 dari terang topeng terbuka pada dosis 30 mJ/cm²; toleransi ±10%: contoh.
- Rumus DOF paraksial; bayangan di Lanjut memakai jarak lintasan tepat √(n² − s²), sehingga buramnya lebih cepat daripada taksiran.
- Cetak ganda: garis 20 nm, tiap cetakan setengah jarak 40 nm, garis ditipiskan; toleransi ±4 nm contoh.
- Cermin 70% masing-masing, topeng dihitung sebagai cermin. Periode Bragg 6,75 nm mengabaikan pembiasan di dalam lapisan (nilai nyata sedikit lebih besar).
- Derau: serapan 20% untuk kedua cahaya, petak 5 × 5 nm, goyangan tepi = (ΔN/N) × jarak garis / 2π untuk bayangan 1 + cos. Elektron sekunder dan penyebaran zat diabaikan. Gerigi digambar 4 kali lebih besar.

## Angka acuan
Lebar garis Dasar pada 70 / 80 / 90 / 100 / 110 / 150%: 151 / 127 / 112 / 100 / 90 / 63 nm; ≤ 60% tidak terbuka, ≥ 250% hilang. 193 nm NA 0,90: 107 nm lurus, 54 nm miring, DOF 238 nm. NA 1,35 di air: 69,6°, 36 nm, DOF 152 nm. EUV NA 0,33: 20,5 nm lurus. Lanjut 76 nm lurus: 100% / 82 nm di fokus, 70% / 85 nm pada 40 nm, hilang pada 50 nm; miring 91% / 73 nm. 10 cermin 2,8%. EUV 30 mJ/cm²: N 102, 9,9%, goyangan 0,50 nm; 193 nm: N 1.457, 2,6%.
