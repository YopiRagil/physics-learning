# Physic: Modul Piezoelektrik — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi (bukan daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `piezoelectric`, `src/core/physics/piezoelectric.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kristal ditekan, ionnya bergeser, tegangan muncul, dan percikan menyalakan gas; sebaliknya tegangan mengubah panjang kristal.
- Menengah: Q = dF, balok sebagai kapasitor, kuarsa dibanding PZT, pengaruh kapasitansi kabel, energi, dan batas panen energi dari langkah kaki.
- Lanjut: garpu tala kuarsa 32.768 Hz: resonansi sempit, Q, waktu tumbuh, rangkaian pengganti, dan pengaruh suhu pada jam.

## Bedanya dengan modul lain
Kapasitor membahas pelat sejajar dan pengisian RC. Getaran membahas resonansi umum. Elastisitas membahas regangan. Pengeras Suara memakai kumparan. Sonar memakai bunyi tanpa membahas sumber getarnya. GPS membahas jam atom.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 dari teks aslinya.
- Penemuan oleh Pierre dan Jacques Curie (1880), arti kata, efek balik, dan kubus kuarsa 1 cm³ dengan 2 kN menghasilkan 12.500 V: https://en.wikipedia.org/wiki/Piezoelectricity. Hitungan kami untuk kubus yang sama 11.500 V (selisih 8%).
- PZT-5A: d₃₃ = 374 pC/N dan ε₃₃ = 1.700: https://en.wikipedia.org/wiki/List_of_piezoelectric_materials.
- Palu berpegas memukul kristal PZT pada pemantik: https://en.wikipedia.org/wiki/Piezo_ignition.
- Rangkaian pengganti, frekuensi seri dan paralel, Q 10⁴–10⁶ dibanding sekitar 10² untuk rangkaian LC, dan −0,04 ppm/°C² (di halaman itu ditandai perlu rujukan): https://en.wikipedia.org/wiki/Crystal_oscillator.
- 32.768 Hz = 2¹⁵, bentuk garpu tala, rumus batang berjepit satu ujung dengan E = 10¹¹ N/m² dan ρ = 2,625 g/cm³, 3 mm × 0,3 mm: https://en.wikipedia.org/wiki/Quartz_clock.
- Tembus udara: halaman https://en.wikipedia.org/wiki/Paschen%27s_law menyebut 3,4 MV/m untuk celah 1 m. Kami memakai 3 kV/mm, nilai buku teks yang umum. Untuk celah beberapa mm nilai sebenarnya bisa sedikit lebih besar, dan ujung yang runcing menurunkannya.
- Tidak ada di halaman yang dibaca: d kuarsa 2,3 pC/N dan κ kuarsa 4,5 (pengetahuan umum), ukuran batang pemantik (garis tengah 5 mm, panjang 10 mm), gaya palu 800 N, C₁ = 3 fF, C₀ = 1,4 pF, suhu terbaik 25 °C, baterai ponsel 15 Wh, dan lantai yang turun 5 mm. Semuanya contoh.
- V = dFt/(κε₀A) dari Q = dF dan C = κε₀A/t, pembagian muatan dengan kabel, serta E = ½QV diturunkan sendiri. **Perlu diperiksa.** Gaya dianggap searah sumbu yang tepat (d₁₁ untuk kuarsa, d₃₃ untuk PZT), dan perubahan sifat PZT pada tekanan besar diabaikan (sampai 80 MPa di penggeser).
- Respons A/A_maks = 1/√[1 + Q²(f/f₀ − f₀/f)²] berlaku untuk arus di cabang seri; di dekat puncak sama dengan simpangan. τ = Q/(πf) dari pengetahuan umum. Di luar resonansi, pertumbuhan getaran digambar dengan pangkat eksponen yang sama; sebenarnya ada layangan di awal.
- Susunan ion digambar sebagai cincin enam ion yang disederhanakan (mirip penjelasan umum untuk kuarsa), padahal contoh angkanya PZT. Perubahan bentuk, getaran, dan jumlah butir muatan tidak sesuai skala.
- Setelah memercik tegangan sebenarnya turun; layar menulis tegangan seandainya belum memercik.
- Panen energi: 0,30 mJ tiap langkah untuk balok contoh dan paling banyak 3,4 J dari usaha kaki (70 kg × 9,8 × 5 mm); keduanya hitungan sendiri.
