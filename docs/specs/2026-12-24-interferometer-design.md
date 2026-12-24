# Physic: Modul Interferometer dan Hologram — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 25 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `interferometer`, `src/core/physics/interferometer.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: interferometer Michelson; geseran cermin melewatkan cincin.
- Menengah: tabung gas di satu lengan, indeks bias dari hitungan cincin, dan panjang koherensi lampu.
- Lanjut: merekam hologram, kerapatan pola, lalu melihat bayangannya dari berbagai arah.

## Bedanya dengan modul lain
Difraksi membahas celah, kisi, dan lapisan tipis. Laser menyebut koherensi tanpa mengukurnya. Gelombang Gravitasi memakai detektor berbentuk L untuk regangan ruang. Pengukuran dengan cincin dan hologram belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks sumber halaman dibaca 2026-12-24.
- Susunan alat, periode λ/2 terhadap geseran cermin, kekekalan energi, dan pola yang memudar bila beda jalan mendekati panjang koherensi: https://en.wikipedia.org/wiki/Michelson_interferometer.
- Panjang koherensi λ²/Δλ, batas kejelasan 37%, natrium 67 mm untuk satu garis, dan laser HeNe ragam banyak berorde sentimeter: https://en.wikipedia.org/wiki/Coherence_length. Laser 20 cm dan LED selebar 15 nm adalah contoh. Rumus kejelasan exp[−(Δ/L)²] adalah pilihan bentuk Gauss kami yang cocok dengan 37% pada Δ = L.
- Indeks bias pada 0 °C dan 1 atm (helium 1,000036; udara 1,000293; CO₂ 1,00045): https://en.wikipedia.org/wiki/Refractive_index. Nilai n sedikit bergantung pada warna; itu diabaikan. n − 1 sebanding dengan tekanan berasal dari pengetahuan umum.
- Pengukuran indeks bias dengan interferometer: https://en.wikipedia.org/wiki/Interferometry. Rumus m = 2(n − 1)L/λ kami turunkan sendiri.
- Prinsip hologram, pola pelat zona untuk sumber titik, Gabor 1948, Nobel 1971, dan perlunya meredam getaran: https://en.wikipedia.org/wiki/Holography.
- **Tidak ada di halaman yang dibaca:** Λ = λ/sin θ (diturunkan dari interferensi dua gelombang), batas getaran seperempat panjang gelombang, dan batas film biasa 100 garis per mm (contoh). Panjang gelombang laser 632,8; 532; dan 450 nm serta pemakaian pada retina berasal dari pengetahuan umum.
- Susunan Michelson di layar mengabaikan pembalikan fase di pembagi berkas; pusat pola ditetapkan terang pada geseran nol.
- Hologram digambar untuk satu titik benda dan pelat tipis. Bayangan nyata (orde kedua) dan perubahan warna saat dilihat tidak ditampilkan.
