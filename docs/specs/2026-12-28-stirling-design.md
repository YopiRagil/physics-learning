# Physic: Modul Mesin Stirling — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di ketiga tingkat, menunggu pemeriksa fisika

## Tujuan
Modul `stirling`: mesin kalor yang gasnya terkurung dan dipanaskan dari luar.
- **Dasar:** mesin kecil dengan pemindah di antara dua pelat. Langkah pelan dengan tekanan tiap putaran, dan percobaan mendorong roda lalu melepaskannya. Perlu beda suhu; arah putar berbalik kalau sisi panasnya di atas.
- **Menengah:** siklus ideal, dua isoterm dan dua langkah volume tetap, W = nR(Tp − Td) ln r, efisiensi terhadap kerja regenerator.
- **Lanjut:** mesin alfa dua silinder V dengan satu engkol, analisis isotermal Schmidt, beda fase, volume mati, daya terhadap putaran, dan mesin yang diputar terbalik sebagai pendingin.

## Bedanya dengan modul lain
- `carnot`: batas efisiensi dan siklus Carnot. Di sini batas itu hanya garis pembanding.
- `four-stroke`: pembakaran di dalam dan siklus Otto. Di sini gas tidak pernah keluar.
- `refrigerator`: pendingin dengan zat yang menguap. Di sini gas tidak berubah wujud.
- `gas`, `jet-engine`: hukum gas dan aliran terbuka.

## Keamanan
Tidak ada petunjuk membuat mesin yang dipanaskan api. Pelajaran Dasar melarang mencoba tanpa orang dewasa.

## Sumber (ringkasan hasil pencarian, 2026-12-28; halamannya tidak dibuka utuh)
- Urieli, Ohio University, analisis isotermal dan Schmidt: https://people.ohio.edu/urieli/stirling/isothermal/Schmidt.html (Gustav Schmidt 1871, volume sinus, model isotermal, regenerator dengan suhu linear).
- Urieli, regenerator: https://people.ohio.edu/urieli/stirling/simple/regen_simple.html (efektivitas 0 sampai 1; pada 0,8 efisiensinya turun sekitar setengah pada mesin contohnya).
- Senft, mesin beda suhu sangat rendah P-19, sekitar 0,5 °C: https://saemobilus.sae.org/papers/mechanical-efficiency-considerations-design-ultra-low-temperature-differential-stirling-engine-929024
- Animated Engines, mesin LTD berputar terbalik kalau bagian bawah didinginkan: https://animatedengines.com/ltdstirling.html

## Dari ingatan, belum dicocokkan
- Rumus W, η(ε), dan suhu rata-rata logaritmik diturunkan sendiri (bentuk buku teks yang lazim).
- Beda fase 90° lazim dipakai; pendingin Stirling untuk sensor inframerah dan mencairkan gas; mesin nyata di bawah angka Schmidt.
- Satu makalah di hasil pencarian menyatakan siklus Stirling regeneratif tidak bisa mencapai efisiensi Carnot. Asumsinya tidak diperiksa; modul ini memakai hasil buku teks untuk isoterm dan regenerator ideal.

## Model
- Piston bergerak sinus murni. R = N_A k_B.
- **Dasar:** ruang pindah 100 cm³, piston 5 cm³, volume mati 20 cm³, suhu gas = suhu pelat, tekanan rata-rata = 1 atm. Pemindah mendahului piston 90°. Gesekan contoh: 9,5 mJ + 20 mJ per (putaran/detik), waktu tanggap 2,5 s, dorongan awal 1 putaran/detik.
- **Menengah:** 0,04 mol udara, Cv = 5/2 R, volume terkecil 0,5 liter.
- **Lanjut:** 100 cm³ tiap silinder, tekanan rata-rata 100 kPa, sisi lain 30 °C. Kalor regenerator = Cp × perubahan massa di ruang panas × beda suhu (perkiraan; Cp 7/2 R udara, 5/2 R helium). Kehilangan aliran b = 0,16 J·s (contoh); kerugian aliran tidak dihitung pada pendingin.
- Integral numerik (360 langkah) dicocokkan dengan rumus tertutup Schmidt: Q panas 8,541 J dan Q dingin 3,349 J, sama sampai empat angka.

## Angka acuan
| Pengaturan | Hasil |
| --- | --- |
| Dasar 90/20 °C | 69,4 mJ, menuju 180 putaran/menit searah jarum jam |
| Dasar 25/20 °C | 5,5 mJ, berhenti sekitar 4,5 s |
| Dasar 0/30 °C | 33,9 mJ, menuju 73 putaran/menit berlawanan |
| Menengah 450/30 °C, r 2, ε 0 / 80 / 100% | W 96,8 J; η 18,8 / 40,9 / 58,1% |
| Lanjut bawaan | W 5,19 J, efisiensi gas 49,1%, puncak 42 W di 973 putaran/menit |
| Lanjut pendingin −190 °C, ε 90% | 0,81 J tersisa dari 2,7 J, motor 7,15 J |
