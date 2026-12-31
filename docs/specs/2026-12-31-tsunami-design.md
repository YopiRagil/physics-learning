# Physic: Modul Kalkulator Tsunami — Desain

Tanggal: 2026-12-31. Pemilik: Yopi. Status: diminta Yopi (input besar gempa, titik gempa, kedalaman laut, arah geser, dan waktu sampai ke daratan; bisa dipakai seperti kalkulator). Laut contoh, bukan peta Indonesia, disetujui Yopi. Isi rinci usulan Claude (**[Saya]**).

## Tujuan (id `tsunami`, `src/core/physics/tsunami.ts`)
- Dasar: kalkulator dan animasi penampang laut dari gempa sampai daratan.
- Menengah: hitungan langkah demi langkah (momen, ukuran patahan, geseran, dasar laut, waktu tempuh per bagian, perkiraan cepat).
- Lanjut: kemiringan dan sudut geser bebas, permukaan laut dua dimensi, grafik tinggi air di pantai.

Ketiga tingkat memakai simulasi yang sama, jadi angkanya sama untuk masukan yang sama.

## Bedanya dengan modul lain
`water-waves` tingkat Dasar menunjukkan tsunami yang sudah jadi. `seismic` membahas getaran. Hubungan gempa dengan tsunami belum ada.

## Batas keselamatan
Disebut kalkulator untuk belajar, bukan prediksi. Tidak pernah menyatakan "aman". Selalu mengarahkan ke BMKG dan evakuasi mandiri. Tingkat Awas/Siaga/Waspada hanya memakai batas tinggi BMKG.

## Model
1. M₀ = 10^(1,5 Mw + 9,1) N m.
2. Panjang dan lebar patahan: Strasser dkk. (2010), gempa antarmuka subduksi. D = M₀ / (μ L W), μ = 30 GPa (contoh).
3. Patahan persegi panjang melalui pusat gempa, miring ke arah pantai; tepi atas paling dangkal 1 km. Kemiringan contoh: naik 15°, turun 45°, mendatar 90°.
4. Pergeseran tegak: Okada (1985) persamaan 25, 26, 28–30, λ = μ. Hasil kasus 2 sama dengan Tabel 2 makalah (−2,747E−3 dan −3,564E−2).
5. Permukaan air = pergeseran dasar dihaluskan 1/cosh(kh), hanya melintang patahan.
6. Persamaan air dangkal linear pada petak yang rata menurut waktu tempuh; tepi laut menyerap, sisi pantai memantulkan di air 10 m. Sisa jalan sampai garis pantai ditambahkan ke waktu tiba.
7. Laut contoh: dasar rata, lalu lereng rata selebar 80 km (atau sejauh titik gempa bila lebih dekat).

8. Daratan pada gambar adalah pantai dan kota contoh sepanjang 900 m (diminta Yopi). Air mengalir ke kota sesuai besar gelombang (diminta Yopi): jangkauan terjauh x = 0,06 H^1,33 / n² untuk tanah datar, n = 0,03. Ujung air maju paling cepat √(gH), surut 1,5 m/s, dan kedalaman menyusut dalam sekitar 4 menit; dua angka terakhir hanya untuk gambar. Di Lanjut, skala tinggi laut lepas (menyesuaikan sendiri) beralih halus ke skala tetap 3,5 px per meter (paling tinggi 20 px) di pantai dan darat, supaya laut menyambung dengan genangan.

## Pemeriksaan
- Petak dua dan tiga kali lebih halus mengubah puncak paling banyak sekitar 27% (sesar turun Mw 7,5), umumnya di bawah 17%.
- 864 kombinasi masukan: semua angka berhingga, di bawah 1 detik per hitungan (diuji di komputer, bukan ponsel).
- Tohoku 2011 (Mw 9,1; 72 km; 29 km; 1.500 m): puncak 33 menit, tercatat sekitar 26–35 menit. Samudra Hindia 2012 (Mw 8,6 mendatar): 0,56 m, tercatat sekitar 0,8–1 m di Aceh.

## Sumber (dibaca 2026-12-31)
- Okada (1985), BSSA 75, 1135–1154: https://www.bosai.go.jp/e/pdf/Okada_1985_BSSA.pdf (rumus dan Tabel 2 dibaca langsung).
- Strasser, Arango, Bommer (2010), doi:10.1785/gssrl.81.6.941. Koefisien L dan W dibaca dari https://arxiv.org/pdf/2010.01284 yang mengutipnya, bukan dari makalah aslinya.
- Momen gempa: https://en.wikipedia.org/wiki/Moment_magnitude_scale. Konstanta 9,1 dan 9,05 sama-sama dipakai; selisih momennya 12%.
- Gempa nyata: https://en.wikipedia.org/wiki/2011_T%C5%8Dhoku_earthquake_and_tsunami, https://en.wikipedia.org/wiki/2012_Indian_Ocean_earthquakes.
- Batas Awas/Siaga/Waspada dan evakuasi mandiri: https://www.metrotvnews.com/read/N9nC2A4R-status-peringatan-dini-tsunami-waspada-siaga-dan-awas-ini-perbedaan-tahapan-evakuasinya dan dokumen BMKG di https://infeksiemerging.kemkes.go.id/document/download/jNl.
- Jangkauan ke darat: https://arxiv.org/abs/2009.14272 bagian 4.4.2 (k = 0,06; satuannya tidak disebut di sana).

## Untuk pemeriksa fisika
- n = 0,03 untuk kota dan pemakaian satuan SI pada rumus jangkauan ditulis dari ingatan (Bryant, *Tsunami: The Underrated Hazard*), belum dibaca langsung.
- Penghalusan 1/cosh(kh) (Kajiura 1963) dan perkiraan penyebaran berkas (paraksial) ditulis dari pengetahuan umum, sumbernya belum dibaca langsung.
- Hubungan ukuran patahan subduksi dipakai juga untuk sesar turun dan mendatar. Lebar patahan mendatar menjadi terlalu dalam untuk gempa besar.
- Pantulan di air 10 m adalah pilihan. Bila dipantulkan di air 2 m, puncak naik sekitar 3–45%.
- Laut contoh, tanpa gesekan dan bentuk teluk; aliran di darat hanya sketsa.
- Teks keselamatan sebaiknya dicocokkan dengan panduan BMKG terbaru.
