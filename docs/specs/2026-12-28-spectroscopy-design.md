# Physic: Modul Spektroskopi, Sidik Jari Cahaya — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `spectroscopy`, `src/core/physics/spectroscopy.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kawat panas, gas menyala, dan gas di depan kawat panas lewat prisma; mencocokkan enam gas rahasia dengan pola pembanding.
- Menengah: spektrometer kisi dengan lengan berputar (baca sudut, salah orde), daya pisah kisi pada pasangan garis natrium, dan hukum Beer–Lambert.
- Lanjut: satu garis bintang: pergeseran Doppler, lebar panas (Gauss), lebar tumbukan (Lorentz), dan gabungannya (Voigt).

## Bedanya dengan modul lain
Atom menjelaskan asal garis dari tingkat energi, Dispersi membahas prisma dan pelangi, Difraksi membahas pola kisi, Bintang membahas warna dan kelas spektrum, Planet Luar Surya memakai Doppler untuk mencari planet. Modul ini memakai garis itu sebagai alat ukur: unsur, panjang gelombang, kepekatan, laju, suhu, dan tumbukan. Keselamatan: jangan melihat Matahari lewat alat apa pun, jangan membuka lampu raksa. Tidak ada diagnosis medis.

## Sumber (dibaca 2026-12-28)
- Panjang gelombang garis, **di udara**: NIST Handbook of Basic Atomic Spectroscopic Data, tabel garis kuat, physics.nist.gov/PhysRefData/Handbook/Tables/ {hydrogen, helium, sodium, neon, mercury}table2.htm. Hanya atom netral.
- en.wikipedia.org/wiki/Doppler_broadening: Δf = f₀√(8kT ln 2/(mc²)), profil Gauss.
- en.wikipedia.org/wiki/Voigt_profile: lebar Voigt ≈ 0,5343 f_L + √(0,2169 f_L² + f_G²), ketelitian 0,02%. Tanda akar dibaca dari teks datar, lalu dicocokkan dengan lilitan numerik (tinggi di setengah lebar 0,499–0,501).

Tidak dibuka ulang (pengetahuan umum, perlu dicek pemeriksa): R = mN dan syarat Rayleigh, A = εcl, Δν = 1/(πτ), massa atom (1,008; 4,0026; 22,99 u), umur tingkat natrium sekitar 16 ns untuk lebar alami 0,01 pm, efek Stark pada hidrogen, dan natrium yang terionisasi pada 30.000 K.

## Penyederhanaan dan nilai contoh
- Garis di luar 400–720 nm dan garis lemah tidak digambar: antara lain Hε 397 nm, He 438,79 / 504,77 / 728 nm, natrium lemah, raksa 433,92 / 434,75 / 708 nm. Neon punya jauh lebih banyak garis; hanya tujuh yang terkuat di tabel itu.
- Terang garis tidak ditampilkan (intensitas NIST hanya relatif). Warna di layar dan warna tabung pendekatan.
- Tinggi pita di layar memakai 1/λ² (bentuk Cauchy), bukan hitungan sudut prisma.
- Dasar menggambar gas di depan kawat menyerap semua garisnya. Untuk H, He, Ne, dan Hg garis tampak berasal dari tingkat tereksitasi, jadi butuh gas panas atau berlistrik; ini disebut di pelajaran.
- Spektrometer: cahaya tegak lurus kisi, lengan dianggap kena garis bila selisihnya paling banyak 0,15°, orde 1–3. Dua garis natrium digambar sama terang, bentuk tiap garis sinc² dengan nol pertama di λ/R.
- ε = 4.000 L/(mol cm) contoh, bukan zat tertentu.
- Lanjut: kedalaman garis selalu 80%, lebar pada "Pergeseran" memakai slider suhu, Doppler tak relativistik. Profil Voigt dihitung dengan rata-rata 60 titik kuantil. Lebar Lorentz diatur langsung, tidak dihitung dari tekanan. Putaran, turbulensi, efek Stark, tekanan yang menggeser garis, dan lebar alat tidak dihitung.

## Angka acuan
Raksa hijau 546 nm: 600 garis/mm orde 1 di 19,1° (terbaca 545 nm), orde 2 di 40,9°; 300 garis/mm orde 1 di 9,4°. Natrium perlu R 987. Larutan 100 / 200 / 250 µmol/L, 1 cm: A 0,40 / 0,80 / 1,00, lolos 40 / 16 / 10%. Hα 100 km/s: +219 pm; −230 km/s: −503 pm. Lebar panas Hα 10.000 / 17.000 / 20.000 K: 46,8 / 61 / 66,2 pm; natrium 10.000 K 8,8 pm. Hα 10.000 K dengan Lorentz 20 pm: 58,4 pm, τ 22,9 ps.
