# Physic: Modul Osilasi LC, Tapis, dan Penala Radio — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan setelah Yopi menanyakan RLC; melengkapi modul Arus Bolak-Balik dan RLC. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `lc-oscillation`, `src/core/physics/lc-oscillation.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kapasitor bermuatan dilepas ke kumparan; energi listrik dan magnet bergantian, dibandingkan dengan ayunan taman.
- Menengah: pelepasan lewat R, L, dan C seri (redaman kurang, kritis, lebih), selubung, pergeseran frekuensi, panas, dan lomba tiga hambatan.
- Lanjut: RLC paralel dengan sumber arus, tapis RC lolos rendah dan tinggi, dan penala radio dengan kapasitor putar.

## Bedanya dengan modul lain
`ac` membahas RLC seri yang didorong sumber dalam keadaan mantap. `inductor` dan `capacitor` membahas RL dan RC tanpa ayunan. `modulation` membahas cara pesan dititipkan pada gelombang. Modul ini tentang ayunan bebas, redaman, susunan paralel, dan pemilihan frekuensi.

## Rumus dan perjanjian tanda
- i positif bila keluar dari pelat yang semula positif: i = −C dv/dt, L di/dt = v − R i. Dari pelepasan dengan v(0) = V₀ dan i(0) = 0: v = V₀ cos ω₀t, i = V₀ √(C/L) sin ω₀t (R = 0).
- Dengan ζ = (R/2) √(C/L) dan x = ω₀t: kurang v/V₀ = e^(−ζx)(cos dx + (ζ/d) sin dx), i/(V₀√(C/L)) = e^(−ζx) sin(dx)/d, d = √(1−ζ²); kritis e^(−x)(1+x) dan x e^(−x); lebih: gabungan e^(−(ζ∓b)x), b = √(ζ²−1). Solusi tertutup, bukan integrasi bertahap. Dibandingkan dengan integrasi titik tengah (ζ = 0; 0,1; 1; 3 pada x = 3): sama sampai 5 angka.
- Panas = 1 − bagian listrik − bagian magnet (kekekalan energi).
- Paralel: V = I/√[(1/R)² + (ωC − 1/ωL)²], fase tegangan terhadap arus sumber −arctan[R(ωC − 1/ωL)], Q = R√(C/L).
- Tapis RC tanpa beban: f_c = 1/(2πRC); fase −arctan(f/f_c) dan +arctan(f_c/f).
- Penala: 1/√[1 + Q²(f/f₀ − f₀/f)²], diturunkan dari rumus paralel.
- Medan di dalam kumparan digambar menurut kaidah tangan kanan: arus masuk dari atas dan lilitan digambar sehingga medannya ke bawah.

## Sumber (teks halaman dibaca 2026-12-28)
- ω₀ = 1/√(LC), perbandingan dengan bandul: https://en.wikipedia.org/wiki/LC_circuit.
- α, ζ = (R/2)√(C/L), tiga macam redaman, ω_d: https://en.wikipedia.org/wiki/RLC_circuit. Bentuk v(t) dan i(t) untuk syarat awal di atas diturunkan sendiri.
- Q paralel kebalikan Q seri: https://en.wikipedia.org/wiki/Q_factor.
- f_c = 1/(2πRC) dan −3 dB: https://en.wikipedia.org/wiki/Low-pass_filter, https://en.wikipedia.org/wiki/High-pass_filter.
- Pelat setengah lingkaran pada poros, contoh 29 sampai 520 pF: https://en.wikipedia.org/wiki/Variable_capacitor.
- Jarak saluran AM 9 kHz di Wilayah ITU 1 dan 3: https://en.wikipedia.org/wiki/AM_broadcasting.
Tidak dicari sumbernya: kisaran Q rangkaian penala, sifat kapasitor elektrolit bila dibalik, dan contoh pemakaian (penutup pintu, peredam kejut, detektor logam). Itu pengetahuan umum.

## Penyederhanaan dan nilai contoh
- Komponen ideal dan linear; R mencakup hambatan kawat kumparan. Paralel: hambatan kumparan diabaikan.
- Slider L 10–100 mH dan C 20–200 µF dengan tegangan paling besar 12 V dipilih supaya aman dan mudah diperlambat (300 dan 150 kali). Pada paralel, tapis: L = 10 mH, C = 100 nF, sumber 1 mA. Perlambatan di sana ditulis "sekitar" (dibulatkan dua angka).
- Panjang panah arus dan medan, banyak bola muatan, dan jarak gerak titik kuning hanya sebanding, tidak sesuai skala. Ayunan taman digerakkan oleh tegangan, bukan dihitung sendiri.
- "Kosong" berarti |v| tidak lagi melewati 2% dari awal (pilihan sendiri). Dengan batas itu hambatan sekitar 0,78 R_k justru tercepat; teks menyebutnya.
- Stasiun 600, 900, 1.000, 1.400 kHz contoh, sama kuat. "Jauh lebih kuat" = tanggapan terkuat ≥ 50% dan berikutnya < sepertiganya (pilihan sendiri). "Dekat resonansi" = tegangan > 90% dari I R (pilihan sendiri).
- C kapasitor putar dianggap sebanding dengan sudut, 20 pF saat terbuka penuh (nilai contoh).
- Tidak ada saran percobaan dengan listrik rumah; ada peringatan muatan sisa kapasitor.

## Angka acuan
L 40 mH, C 100 µF, 10 V: T 12,57 ms, 79,58 Hz, 0,5 A, 5 mJ; R_k 40 Ω. R 4 / 24 Ω: 79,18 / 63,66 Hz. Lomba 10 / 40 / 120 Ω: 28,2 / 11,7 / 46,0 ms. L 90 mH, C 100 µF: R_k 60 Ω. Paralel 4 kΩ: f₀ 5,03 kHz, Q 12,6; 5 kHz 3,95 V, L 12,6 mA, C 12,4 mA, +9,43°; 4 kHz 0,673 V, +80,3°. Tapis 4 kΩ: f_c 398 Hz; 5 kHz rendah 7,93%, −22,0 dB, −85,5°; tinggi 99,7%, +4,55°. Penala 125 pF: 900,3 kHz; C (1.000 kHz) 68,9 / 42,9 / 30,2 / 11,8% untuk Q 5 / 10 / 15 / 40; 281 / 101 / 52 pF: 600 / 1.002 / 1.396 kHz.
