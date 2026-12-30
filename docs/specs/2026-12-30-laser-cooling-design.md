# Physic: Modul Mendinginkan Atom dengan Laser — Desain

Tanggal: 2026-12-30. Pemilik: Yopi. Status: draf, menunggu pemeriksa fisika (`reviewed: false` di semua tingkat).

## Tujuan
Menjelaskan bagaimana cahaya memperlambat, mendinginkan, mengumpulkan, dan memegang benda kecil.
- **Dasar:** dorongan tiap foton, jumlah foton untuk menghentikan atom, dan laser sedikit di bawah warna atom yang hanya dirasakan atom mendekat.
- **Menengah:** gaya dua berkas berlawanan, batas Doppler, dan jebakan magnet-optik.
- **Lanjut:** pinset cahaya (kekakuan dari getaran, gaya piconewton) dan jam air mancur atom.

## Bedanya dengan modul lain
- `doppler`: gelombang bunyi dan cahaya dari sumber bergerak. Di sini geseran itu dipakai untuk memilih atom.
- `laser`: cara laser menghasilkan cahaya. `spectroscopy`: garis warna atom. `compton`: tumbukan foton dengan elektron.
- `boltzmann`: sebaran energi pada suhu tetap. Di sini suhunya yang diturunkan.
- `quantum-gases`: kondensasi Bose–Einstein. Modul ini berhenti sebelum itu.

## Rumus dan sumber
| Besaran | Rumus | Sumber |
|---|---|---|
| Perubahan laju tiap foton | h/(λm) | Kekekalan momentum |
| Laju serap satu berkas | R = (Γ/2) s/(1+s+4δ²/Γ²), Γ dalam rad/s | Buku ajar (Metcalf & van der Straten), belum dibuka langsung |
| Gaya dua berkas | (h/λ)(R kiri − R kanan) | Dalibard & Cohen-Tannoudji, JOSA B 1989; arXiv atom-ph/9510004 |
| Suhu akhir laser lemah | T = (ħΓ/8k)(1+4δ²/Γ²)/(\|δ\|/Γ) | Turunan baku; minimumnya ħΓ/2k pada Γ/2 (MIT amowiki "Optical Molasses") |
| Geseran Zeeman | μB·B/h, dianggap satu magneton Bohr | Penyederhanaan |
| Gaya gradien manik kecil | (2πn a³/c)(m²−1)/(m²+2) ∇I | Harada & Asakura, Opt. Commun. 124, 529 (1996), lewat kutipan sekunder |
| Intensitas fokus | I₀ = 2P/(πw²), I = I₀ exp(−2x²/w²) | Berkas Gauss baku |
| Kekakuan | k = kB·T/⟨x²⟩ | Ekuipartisi; arXiv 1501.07894 |
| Seretan | 6πηav | Hukum Stokes |
| Air mancur | T = 2√(2h/g), Δf = 1/(2T) | arXiv 1703.04720 |

Konstanta h, k, c, μB dari CODATA. g = 9,80665 m/s².

## Nilai contoh
- Natrium D2: 589,158 nm, 9,795 MHz, 3,8175 × 10⁻²⁶ kg. Rubidium-87 D2: 780,241 nm, 6,0666 MHz, 1,44316 × 10⁻²⁵ kg.
- Beda laser dari warna atom di tingkat Dasar: 10 MHz.
- Jebakan: mulai 3 mm, 1 m/s menjauh, lolos bila lebih dari 5 mm.
- Awan mulai 5 mK, s = 0,1 tiap berkas.
- Pinset: polistirena (n 1,57) di air (n 1,33), 25 °C, η 0,89 mPa·s, 1.064 nm, w = 0,5 µm.
- Air mancur: awan awal 2 mm (rms), lubang berjari-jari 5 mm. Batas status 20% dan 5% adalah pilihan contoh.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Natrium 600 m/s | 20.366 foton, 662 µs, 19,9 cm |
| Rubidium-87 600 m/s | 101.962 foton, 5,35 ms, 1,6 m |
| Natrium, laser 10 MHz di bawah, 6 m/s | serapan 100%, 19%, 6% |
| Batas Doppler | 235 µK (Na), 146 µK (Rb-87) |
| Na, s 0,5, δ −1 Γ, mulai 10 m/s | hampir berhenti (5%) dalam 76,9 µs |
| Pinset 100 mW, 100 nm | 13,2 pN/µm, getaran 17,7 nm, kedalaman 200 kT, gaya terbesar 2 pN |
| Air mancur 0,5 m, 2 µK | T 0,639 s, Δf 0,78 Hz, 20% atom kembali |

## Penyederhanaan dan yang perlu diperiksa
- Tingkat Dasar menganggap laju serap selalu Γ/2. Itu batas laser yang sangat kuat dan selalu pas warnanya.
- Atom dua tingkat. Kedua berkas dianggap tidak saling memengaruhi, padahal pada s sampai 1 hal itu tidak tepat.
- Suhu awan memakai pendekatan eksponensial untuk atom lambat, juga saat memanas dengan laser di atas warna atom. Pada 5 mK pendekatan ini kasar.
- Rumus suhu mengabaikan s di penyebut dan perbedaan satu dan tiga dimensi.
- Jebakan dihitung pada satu sumbu, tanpa tendangan acak.
- Pinset hanya memakai gaya gradien. Gaya hamburan yang mendorong searah laser diabaikan. Manik 150 nm sudah tidak jauh lebih kecil dari panjang gelombang di air (800 nm), dan fokus 0,5 µm terlalu tajam untuk rumus berkas Gauss sederhana.
- Kekakuan digambar sama di semua arah. Sebenarnya lebih lemah searah berkas.
- Pemanasan air oleh laser diabaikan.
- Getaran memakai bilangan acak dengan benih tetap, jadi selalu sama. Dengan 400 catatan, kekakuan terukur 13,7 dan bukan 13,2 pN/µm.
- Air mancur menghitung hilangnya atom hanya dari lubang berjari-jari 5 mm saat kembali, dengan pulsa sangat singkat.

## Belum terverifikasi
- Panjang gelombang, lebar garis, dan massa Na dan Rb-87 (Steck, Alkali D Line Data) berasal dari pengetahuan umum. Dokumen aslinya belum dibuka. Catatan kuliah arXiv atom-ph/9510004 menyebut batas Doppler natrium 240 µK dan laju pentalan sekitar 3 cm/s.
- Batas Doppler sesium sekitar 125 µK dan lebar garisnya.
- Indeks bias air 1,33 dan kekentalan 0,89 mPa·s adalah nilai umum.
- Rumus gaya gradien belum dicocokkan dengan makalah aslinya.

## Keamanan
Pelajaran memuat larangan mengarahkan laser ke mata dan menyatakan percobaan ini bukan untuk rumah.
