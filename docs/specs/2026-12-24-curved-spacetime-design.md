# Physic: Modul Ruang Waktu Melengkung — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: dikerjakan setelah Yopi memilih enam topik lanjutan.

## Tujuan (id `curved-spacetime`, `src/modules/curved-spacetime/`, fisika di `src/core/physics/curved-spacetime.ts`)

Menunjukkan gravitasi sebagai geometri: benda bebas mengikuti jalan paling lurus di ruang waktu yang melengkung.

- **Dasar** (`scenes/straight.ts`): asas kesetaraan (ruang tertutup di roket dan di Bumi, bola jatuh dan cahaya senter), lalu dua orang yang berjalan lurus ke utara dan bertemu di kutub. Satu bagian pelajaran menjelaskan mengapa gambar kain karet menyesatkan.
- **Menengah** (`scenes/surface.ts`): kelebihan sudut segitiga bola = luas/R² dan geseran sejajar, rute lingkaran besar dan garis lintang, lalu jam yang dilempar ke atas (lemparan bebas adalah jalan dengan waktu terlama).
- **Lanjut** (`scenes/orbit.ts`): orbit dari persamaan relativistik yang diintegrasikan, geser perihelion, dan belokan cahaya di dekat Matahari yang dibagi menjadi bagian waktu dan ruang.

## Bedanya dengan modul lain

- `relativity`: relativitas khusus. Di sini gravitasi.
- `black-hole`: rₛ, jam di dekat lubang hitam, bola foton, pasang surut. Di sini tidak diulang; hanya memakai rₛ sebagai satuan panjang.
- `gps`: selisih jam satelit. Di sini jam dipakai untuk menjelaskan geodesik.
- `gravitational-wave`, `dark-matter`: gelombang dan lensa. Belokan cahaya di sini singkat dan menekankan separuh waktu, separuh ruang.
- `kepler`: orbit Newton. Di sini hanya penyimpangannya.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)

- Geser perihelion, sisa 42,98″ per abad untuk Merkurius, total teramati 574,10″, bagian planet lain 532,30″, Venus 8,62″, Bumi 3,84″, belokan 1,75″ dan gerhana 29 Mei 1919: https://en.wikipedia.org/wiki/Tests_of_general_relativity (dibaca 2026-12-24). Halaman itu menulis geser sebagai 24π³L²/(T²c²(1 − e²)); dengan hukum Kepler ketiga bentuk ini sama dengan 6πGM/(c²a(1 − e²)).
- Persamaan (du/dφ)² = 1/b² − (1 − u rₛ)(1/a² + u²): https://en.wikipedia.org/wiki/Schwarzschild_geodesics. Bentuk d²u/dφ² + u = GM/h² + 3GMu²/c² diturunkan sendiri dengan mendiferensialkannya. **Perlu diperiksa.**
- Kelebihan sudut segitiga bola: https://en.wikipedia.org/wiki/Spherical_trigonometry.
- Asas kesetaraan: https://en.wikipedia.org/wiki/Equivalence_principle (hanya dibaca sebagian).
- GM Matahari 1,3271244 × 10²⁰ m³/s² dari `blackhole.ts`. Jari-jari Matahari 6,957 × 10⁸ m, jari-jari rata-rata Bumi 6.371 km, serta a, e, dan periode Merkurius, Venus, dan Bumi adalah nilai umum yang ditulis dari pengetahuan umum. **Perlu diperiksa.**
- Pembagian belokan cahaya menjadi separuh waktu dan separuh ruang berlaku untuk koordinat isotropik pada medan lemah. **Perlu diperiksa** kalimatnya.
- Tahun 1915 untuk hitungan Einstein ditulis dari pengetahuan umum. **Perlu diperiksa.**

## Pemeriksaan angka

Persamaan penuh diintegrasikan dengan Runge-Kutta orde 4. Untuk p = 10.000 rₛ hasilnya 0,0540°, sama dengan rumus 3πrₛ/p. Untuk p = 1.000 rₛ: 0,5412° dan 0,54°. Untuk p = 20 rₛ dan e = 0,5: 30,54° dan 27°. Rumus memberi 42,98″, 8,62″, dan 3,84″ per abad untuk Merkurius, Venus, dan Bumi. Panah yang digeser sejajar secara numerik terputar tepat sebesar kelebihan sudut segitiga.

## Pilihan contoh dan penyederhanaan

- Medan gravitasi di dalam ruang dianggap seragam. Asas kesetaraan hanya berlaku untuk ruang yang kecil; pasang surut tidak dibahas.
- Lengkung cahaya di ruang roket dilebihkan sekitar 10¹⁵ kali. Lengkung aslinya g(L/c)²/2 = 4,9 × 10⁻¹⁶ m untuk L = 3 m.
- Lemparan jam memakai lintasan parabola dengan waktu total 2 s. Untung dari tinggi 2gTh/(3c²), rugi dari gerak 8h²/(3Tc²), keduanya pada orde pertama.
- Orbit ditampilkan pada p = 10 sampai 100 rₛ agar gesernya terlihat. Waktu animasi sebanding dengan waktu yang dicatat benda itu sendiri. Benda pusat digambar paling sedikit berjari-jari 4 satuan gambar.
- Orbit Newton pembanding memakai titik terdekat dan terjauh yang sama.
- Sudut belok cahaya digambar 8° untuk setiap detik busur, dan bentuk jalannya memakai pendekatan medan lemah.
