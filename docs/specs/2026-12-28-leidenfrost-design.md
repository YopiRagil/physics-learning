# Physic: Modul Efek Leidenfrost — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik (nomor 15). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `leidenfrost`, `src/core/physics/leidenfrost.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: satu tetes di wajan 80–400 °C (menguap pelan, mendidih, peralihan, melayang) dan lomba dua wajan dengan jam yang sama; grafik lama bertahan terhadap suhu.
- Menengah: kalor lewat celah uap q = k ΔT/e dibanding celah berisi air, dan anggaran energi satu tetes dengan volume uapnya satu skala.
- Lanjut: tebal selaput dari keseimbangan tekanan uap dan berat, tinggi genangan (2ℓ) dan batas lebarnya, kurva didih (Nukiyama), tetes di pelat bergerigi.

## Bedanya dengan modul lain
Perpindahan Kalor membahas konduksi batang dan radiasi, Panci Presto membahas titik didih dan tekanan, Tegangan Permukaan membahas kapilaritas dan sudut kontak. Modul ini tentang selaput uap di antara benda panas dan cairan.

## Keamanan
Teks melarang menyentuh logam panas, logam cair, dan nitrogen cair, menyebut risiko luka bakar, dan tidak menyarankan mencoba sendiri. Cerita tangan basah dan timah cair di Wikipedia sengaja tidak dimuat.

## Sumber (dibaca 2026-12-28)
- Titik Leidenfrost air sekitar 193 °C, Leidenfrost 1756, titik itu lembah kurva didih: https://en.wikipedia.org/wiki/Leidenfrost_effect.
- Titik Leidenfrost bergantung pada difusivitas panas dan kekasaran; didefinisikan dari umur terpanjang: https://arxiv.org/abs/2305.13767.
- Pelat 350 °C: R(t) = R₀(1 − t/τ₀), R₀ = 3,7 mm, τ₀ = 176,5 s; panjang kapiler 2,5 mm pada 100 °C; tinggi 2ℓ; R < 4ℓ supaya tidak timbul cerobong: https://arxiv.org/abs/2012.10408.
- Pendekatan pelumasan untuk celah uap: https://arxiv.org/abs/1208.2509.
- Didih gelembung sampai sekitar 30 °C, peralihan 30–130 °C di atas titik didih, rumus Rohsenow: https://en.wikipedia.org/wiki/Nucleate_boiling.
- Tetes bergerigi: uap menuruni lereng gigi dan menyeret tetes, λ = 1,5 mm, kedalaman 0,25 mm: https://pmc.ncbi.nlm.nih.gov/articles/PMC4055890. Linke dkk. 2006 (arXiv physics/0512246): hanya abstrak dibaca; laju sekitar 5 cm/s dan percepatan 0,20 m/s² hanya dari ringkasan pencarian. Makalah PMC mencatat 9–11 cm/s untuk pelat lain.

## Dari ingatan, belum dicocokkan dengan sumber
- Air 100 °C: ρ 958 kg/m³, σ 0,0589 N/m, L 2,257 MJ/kg, k 0,68 W/(m K), viskositas 2,79 × 10⁻⁴ Pa s, c 4.217, Pr 1,76; kalor jenis air 4.200.
- Uap: k = 0,0245 + 9,5 × 10⁻⁵ (T − 100), μ = 1,23 × 10⁻⁵ + 4 × 10⁻⁸ (T − 100) (garis lurus mendekati tabel), ρ gas ideal pada suhu rata-rata pelat dan 100 °C.
- Zuber 0,131, Rohsenow C_sf 0,013, didih selaput Berenson 0,425, konveksi alami 0,15 Ra^(1/3). Nukiyama 1934.

## Model
- Bentuk tetes: persamaan Young–Laplace, sudut kontak 180°, diintegralkan numerik; alas dianggap rata.
- Selaput: aliran radial antara dua dinding diam, penguapan merata. p(r) = 3μw(a² − r²)/e³, rata-rata 3μwa²/(2e³) = ρgV/(πa²), jadi e⁴ = 3μkΔTa²/(2ρᵤLp). Diturunkan sendiri. Kecepatan uap di tepi beberapa m/s, inersia diabaikan.
- Umur melayang: kalor lewat selaput + hantaran bola bebas 4πRkΔT, lalu dikali **1,675** supaya 3,7 mm pada 350 °C habis dalam 177 s. Sesudah itu 0,9 / 1,5 / 2 / 2,5 / 3 mm: 38 / 74 / 101 / 126 / 148 s, sedangkan garis lurus terukur memberi 43 / 72 / 95 / 119 / 143 s (selisih paling besar 12%). Suhu lain tidak diuji.
- Umur di bawah 193 °C: fluks kontak **nilai contoh** (2 sampai 950 kW/m²), luas basah tetap 2,6 kali jari-jari bola setara; 160–193 °C disambung secara logaritmik.
- Anggaran energi: 1 mm³ air = 1 mg; pemanasan uap di atas 100 °C tidak dihitung.
- Kurva didih: puncak 1,11 MW/m² pada 30 °C dan lembah pada 120 °C di atas titik didih adalah contoh; antara keduanya garis lurus pada skala log. Awal gelembung 5 °C, dengan lompatan kecil di kurva. Didih selaput ditambah 0,75 radiasi benda hitam.
- Gerigi: gerak dengan dorongan tetap dan hambatan sebanding laju; semua angka dorongan dari percobaan. Tanjakan ke arah gerak digambar 6 kali lebih miring.

## Angka acuan
50 mm³: 80 / 100 / 120 / 150 / 160 °C: 487 / 65 / 5,4 / 1,03 / 1,39 s; 180 / 200 / 300 / 400 °C: 39 / 317 / 161 / 105 s. Celah uap 300 °C, 50 / 100 / 200 µm: 136 / 68 / 34 kW/m², air 5 mm 79 / 159 / 318 s; celah air 100 µm 1.360 kW/m². 50 mm³ dari 20 °C: 16,8 + 112,9 = 129,7 J, uap 108 cm³. Pelat 300 °C, ukuran 1 / 3 / 5 / 8 mm: e 18,4 / 60,5 / 95,8 / 141 µm, tinggi 1,82 / 4,02 / 4,96 / 5,28 mm; lebar 7 mm: 20,9 mm. Didih 10 / 20 / 120 / 200 / 500 °C: 137 / 1.095 / 27,9 / 44,1 / 116 kW/m². Gerigi 1,5 s, 0 / 1 / 1,25 / 2°: 62,5 / 9,0 / −4,4 / −44,5 mm.
