# Physic: Modul Fluoresensi dan Benda yang Menyala dalam Gelap — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik (nomor 31). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `fluorescence`, `src/core/physics/fluorescence.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: empat warna lampu menyinari kertas, stabilo, dan bintang tempel; lalu lampu mati. Energi satu foton yang menentukan, bukan terangnya lampu.
- Menengah: tangga energi satu molekul (serapan, getaran, pancaran), spektrum, geseran Stokes, dan papan 100 molekul untuk hasil kuantum dan efisiensi energi.
- Lanjut: peluruhan eksponensial dengan laju yang berlomba, pemadaman Stern–Volmer, dan perangkap kristal yang kosong oleh panas (tidak eksponensial).

## Bedanya dengan modul lain
Lampu membahas fosfor LED putih, Atom membahas tingkat energi hidrogen, Laser membahas emisi terstimulasi, Fisika Kuantum Awal membahas efek fotolistrik. Modul ini tentang benda yang menyerap lalu memancarkan ulang cahaya, dan berapa lama pancarannya bertahan. Keselamatan lampu ultraviolet disebut di Dasar. Tidak ada saran medis.

## Sumber (dibaca 2026-12-28)
Halaman Wikipedia berikut dibaca pada bagian yang relevan (en.wikipedia.org/wiki/…):
- Fluorescein: serapan 494 nm, pancaran 512 nm dalam air (halaman yang sama juga menyebut 521 nm), umur sekitar 4 ns.
- Rhodamine_6G: serapan sekitar 530 nm, Φ 0,95. Quinine: serapan sekitar 350 nm, pancaran sekitar 460 nm, Φ sekitar 0,58 dalam asam sulfat.
- Quantum_yield, Fluorescence: Φ = k_r/(k_r + k_nr), kinetika orde satu, umur 0,5–20 ns, kaidah Kasha, spektrum cermin. Catatan: Quantum_yield menyebut Φ kinina dalam asam sulfat peka terhadap suhu.
- Stern–Volmer_relationship: F₀/F = 1 + k_q τ₀[Q], k_q = 8RT/(3η).
- Phosphorescence: dua mekanisme (triplet dan perangkap), triplet lazimnya milidetik, kedalaman perangkap yang baik 0,6–0,7 eV, bergantung suhu.
- Strontium_aluminate: eksitasi 200–450 nm, pancaran hijau 520 nm. Optical_brightener: serapan 340–370 nm, pancaran 420–470 nm. Pyranine: dipakai di stabilo kuning.

Hanya lewat ringkasan pencarian:
- Rodamin 6G dalam etanol 530/551 nm; Φ 0,950 ± 0,015 dan fluoresein 0,925 ± 0,015 (Magde, Wong, Seybold 2002).
- Piranin bentuk basa: 454 nm serapan, 511 nm pancaran (Sigma-Aldrich).
- Garlick–Gibson 1948, dirangkum R. Chen: I = s′n² exp(−E/kT) dengan s′ = s/N, https://www.tau.ac.il/~chenr/Pubs/kinetics.pdf. Syaratnya: terjebak lagi jauh lebih mungkin daripada bercahaya, dan perangkap jauh dari penuh.
- Kedalaman perangkap strontium aluminat 0,3 dan 0,6 eV (J. Ceram. Soc. Japan 104, 322, 1996).

Konstanta h, c, k_B, e dari `constants.ts`.

## Penyederhanaan dan nilai contoh
- Lampu 630, 530, 450, 365 nm. Batas energi 2,5 (stabilo), 2,7 (bintang), 3,1 eV (pemutih) dibulatkan dari rentang serapan; bahan sungguhan tidak punya batas setajam itu.
- Bintang Dasar: laju isi 1% per detik per tingkat terang (ultraviolet), biru 0,35 kalinya, separuh habis dalam 120 detik bila penuh. Semuanya contoh.
- Pita serapan dan pancaran: bentuk lonceng dalam energi, lebar 0,2 eV di sisi jauh dan 0,07 eV (atau seperempat geseran Stokes) di sisi dekat. "Diserap" berarti sedikitnya 10% dari puncak dan energinya tidak kurang dari celah. Celah = rata-rata dua puncak. Jarak lantai getaran 0,17 eV.
- Efisiensi energi memakai puncak pancaran sebagai foton rata-rata: η = Φ λ_serap/λ_pancar.
- Viskositas air 25 °C 0,89 mPa s (pengetahuan umum). Setiap tumbukan dianggap memadamkan. Pada gambar, kilat ungu tidak disamakan dengan tumbukan bola ungu yang terlihat.
- Peluruhan: 60 molekul padam pada kuantil hukum eksponensial, posisinya diacak tetap.
- Perangkap: dn/dt = −k n², k = s exp(−E/kT), semula penuh, s = 10¹² per detik (contoh). Bentuk n = 1/(1 + kt) dan I = k/(1 + kt)² diturunkan sendiri dari persamaan itu. Mulai dari perangkap penuh melanggar syarat "jauh dari penuh", jadi bagian awalnya pendekatan; ini disebut di pelajaran.

## Angka acuan
Foton 630 / 530 / 450 / 365 nm: 1,97 / 2,34 / 2,76 / 3,40 eV. Bintang tingkat 5, 20 detik: ultraviolet 63%, biru 30%; ultraviolet setelah 7 menit gelap 20%; 45 / 50 detik 89 / 92%. Fluoresein diserap 425–500 nm, rodamin 450–540, kinina 315–395. Efisiensi: fluoresein 470 nm 85%, kinina 350 nm 44%, rodamin 450 / 530 nm 78 / 91%. Peluruhan 2,3 dan 0,2 × 10⁸/s: 4,00 ns, Φ 0,92; 2,3 dan 2,3: 2,17 ns, 0,50. k_q 7,43 × 10⁹ L/(mol s); 30 / 35 mmol/L: F₀/F 1,89 / 2,04. Perangkap 0,80 eV, −20 / 25 / 60 °C: separuh habis 2,35 jam / 33,3 detik / 1,27 detik; 25 °C setelah 10 menit: terisi 5,3%, terang 0,28%.
