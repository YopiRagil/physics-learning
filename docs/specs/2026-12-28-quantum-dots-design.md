# Physic: Modul Titik Kuantum — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik nanopartikel. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `quantum-dots`, `src/core/physics/quantum-dots.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: rak botol CdSe dengan ukuran titik berbeda di bawah lampu. Ukuran menentukan warna, kepekatan hanya terang, foton lampu harus cukup kuat.
- Menengah: elektron dan lubang dalam satu bola, rumus Brus (celah + kurungan − tarikan), jari-jari Bohr eksiton, dan selisih rumus dengan hasil ukur.
- Lanjut: sebaran ukuran melebarkan garis (spektrum dihitung dari 200 ukuran), dan rapat keadaan bongkah, lembaran, kawat, titik.

## Bedanya dengan modul lain
Efek Terowongan membahas tingkat kotak satu dimensi dan STM; Fluoresensi membahas zat warna, geseran Stokes, dan umur pancaran; Atom membahas hidrogen dan pita energi. Modul ini tentang energi yang diatur ukuran butir. Warna logam, luas permukaan, magnet, dan karbon diserahkan ke modul nano lain.

## Sumber (2026-12-28, lewat ringkasan pencarian; halaman aslinya belum dibaca penuh)
- Ukuran dan warna CdSe: Yu, Qu, Guo, Peng, Chem. Mater. 15, 2854 (2003), D = 1,6122×10⁻⁹λ⁴ − 2,6575×10⁻⁶λ³ + 1,6242×10⁻³λ² − 0,4277λ + 41,57. Dua makalah sekunder salah cetak pada koefisien yang berbeda (0,4227 dan 10⁻⁴). Bentuk di atas dari ingatan, lalu dicocokkan dengan pasangan angka terbitan: 483,44 / 577,39 / 633,99 nm → 2,20 / 3,73 / 6,50 nm dan 610 nm → 5,06 nm; kode memberi 2,20 / 3,74 / 6,51 / 5,06. Pasangan itu dihitung penulisnya dengan rumus yang sama, jadi yang teruji koefisiennya, bukan ketepatan ukurnya.
- Rumus Brus: LibreTexts, Semiconductor Quantum Dots; Brus 1984. Faktor 1,786 (sering dibulatkan 1,8).
- CdSe: E_g 1,74 eV, m_e 0,13, m_h 0,45 (Wikipedia, Brus equation); ε 10,6 (arXiv 2409.19809). Makalah lain memakai ε 9,57 atau 6,1 dan massa lubang lain, dengan a_B 5,4 nm.
- InP: E_g 1,344 eV (dibulatkan 1,34) dan m_h 0,6 (Ioffe). m_e 0,08 (pustaka 0,067–0,082) dan ε 12,5 belum terkonfirmasi, jadi nilai contoh.
- Model terlalu tinggi sekitar 0,4 eV pada 4 nm dan 1 eV pada 3 nm (Nanowerk); kode memberi 0,43 dan 0,97 eV.
- Rapat keadaan 3D, 2D, 1D, 0D: arXiv 2410.24180 dan catatan kuliah.
- Lebar garis layar: Cd 20–30 nm, InP 40–50 nm (tinjauan 2017, Nanoscale Res. Lett. / IEEE JSTQE).
- Nobel Kimia 2023: nobelprize.org/prizes/chemistry/2023.

## Penyederhanaan dan nilai contoh
- Warna memakai puncak serapan pertama; geseran Stokes diabaikan. Lampu 365, 450, 530, 630 nm, batas serapan tajam.
- Jumlah atom dari massa jenis 5,82 g/cm³ dan massa molar 191,4 g/mol (pengetahuan umum, belum dicek ke sumber).
- "Terkurung kuat" di layar berarti R < a_B; pustaka menuntut R jauh lebih kecil.
- Awan titik mengikuti |ψ|² ∝ (sin(πr/R)/r)², keadaan dasar bola; elektron dan lubang punya bentuk sama dalam model ini. Gerak dan kedipnya ilustrasi.
- Lebar satu titik 60 meV adalah contoh (satu studi: 86–97 meV untuk jenis khusus, sumber lain menyebut 50 meV). Sebaran normal, terang tiap titik sama. Kurva ukur sedikit diperpanjang di luar 2,2–6,5 nm.
- Rapat keadaan elektron CdSe, kotak dinding tak tertembus, dirata-ratakan 0,02 eV supaya puncak kawat terhingga. Titik digambar sebagai jumlah keadaan (dengan dua spin), bukan rapat.
- Batas sebutan garis: sempit ≤ 25 nm, melebar ≤ 35 nm.
- Keselamatan: ultraviolet dan kadmium disebut di Dasar. Tidak ada klaim medis.

## Angka acuan
2,2 / 3 / 4 / 5 / 6 nm: 483 / 548 / 585 / 609 / 626 nm. Brus CdSe 5 nm: 0,60 dan 0,10, total 2,24 eV, 554 nm; 3 nm: 3,24 eV, hasil ukur 2,26. a_B 5,56 (CdSe), 9,37 nm (InP). InP 12 nm: 853 nm. Lebar pada 4 nm, sebaran 0 / 5 / 10%: 17 / 21 / 31 nm; sebaran 10% pada 3 dan 5,5 nm: 37 dan 29 nm. Tebal 4 nm: 0,18 / 0,36 / 0,54 eV.
