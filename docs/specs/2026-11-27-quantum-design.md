# Physic: Modul Fisika Kuantum Awal — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi menjawab "lanjutkan" atas tawaran modul fisika modern awal di akhir modul Listrik Statis; isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul kesembilan di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Ini langkah terakhir dari peta prasyarat fisika kuantum: gelombang (celah ganda), listrik statis (elektronvolt, elektron dalam medan), lalu tiga gagasan awal kuantum: cahaya datang dalam paket energi (foton), energi atom bernilai diskret, dan partikel punya sifat gelombang. **[Saya]**

Gagasan utama: `E = h f` (efek fotolistrik), `E_n = −13,6 eV / n²` dan garis spektrum dari loncatan antar tingkat (atom hidrogen model Bohr), dan `λ = h / p` (gelombang de Broglie) dengan pola celah ganda yang terbentuk dari elektron yang datang satu per satu. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** efek fotolistrik. Pelajar mengatur logam (cesium, natrium, seng, tembaga), panjang gelombang cahaya (200 sampai 700 nm), dan intensitas. Gambar menunjukkan foton menyinari pelat dan elektron yang terlepas; grafik energi kinetik maksimum terhadap frekuensi menunjukkan frekuensi ambang. `E = h f`, `Ek maks = h f − φ`; intensitas hanya mengubah banyaknya elektron, bukan energinya.
  - **Menengah:** atom hidrogen model Bohr. Pelajar memilih tingkat awal dan akhir; diagram tingkat energi menunjukkan loncatan, foton yang dipancarkan atau diserap, panjang gelombang, warna, dan deret (Lyman, Balmer, Paschen, Brackett, Pfund). Strip spektrum tampak menandai deret Balmer.
  - **Lanjut:** gelombang de Broglie dan celah ganda elektron. Elektron dipercepat tegangan `V` (dari modul Listrik Statis), `λ = h / √(2 m e V)`; elektron tiba satu per satu sebagai titik di layar dan perlahan membentuk pola pita terang-gelap dengan jarak `λ L / d`, dibandingkan dengan histogram dan kurva teori.
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Dasar dan Menengah adalah adegan statis. Lanjut beranimasi lewat jam simulasi bersama (Mulai, Ulang). Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal
- Bukan mekanika kuantum penuh: tanpa persamaan Schrödinger, fungsi gelombang, ketidakpastian Heisenberg, spin, atau orbital. Model Bohr disajikan sebagai model awal yang berhasil untuk hidrogen tetapi digantikan oleh teori kuantum penuh. **[Saya]**
- Bukan atom selain hidrogen, bukan efek Compton, bukan radiasi benda hitam (hanya disebut sebagai asal gagasan kuantum). **[Saya]**
- Efek fotolistrik: model ideal (satu foton melepas paling banyak satu elektron, tanpa kehilangan energi di dalam logam, tanpa sel fotolistrik nyata). Fungsi kerja tiap logam adalah nilai pendekatan yang bergantung pada permukaan. **[Saya]**
- Celah ganda elektron: nonrelativistik, titik tersebar secara acak dengan benih tetap (hasil sama setiap kali), celah ideal; bukan simulasi percobaan tertentu (Jönsson, Tonomura) walau besarnya dibuat mirip. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira cahaya yang lebih terang memberi elektron lebih bertenaga. Teks dan layar menyatakan intensitas hanya mengubah jumlah elektron.
- Pelajar mengira loncatan elektron antar tingkat melewati keadaan di antaranya, atau bahwa model Bohr adalah gambaran atom sesungguhnya. Teks menyebut batasnya.
- Pelajar mengira pola celah ganda elektron adalah "elektron yang pecah". Setiap elektron tiba sebagai satu titik; pola muncul dari banyak elektron.
- Warna garis spektrum tampil seolah akurat. Warna adalah perkiraan; daerah ultraungu dan inframerah ditandai dengan warna penanda dan ditulis tidak tampak.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta baru di `core/physics/constants.js`: konstanta Planck `h = 6,62607015 × 10⁻³⁴ J·s` (eksak sejak 2019); energi ionisasi hidrogen `13,5984346 eV` (NIST Atomic Spectra Database, dengan massa tereduksi inti sehingga garis spektrum cocok dengan pengukuran). Konstanta lain dipakai ulang dari modul Listrik Statis (CODATA 2018). **[Saya, belum diperiksa]**
- Fungsi kerja (eV, nilai umum dari tabel seperti CRC Handbook, bergantung permukaan, dibulatkan): cesium 2,14; natrium 2,36; seng 4,33; tembaga 4,65. **[Saya, belum diperiksa]**
- Panjang gelombang spektrum hidrogen dihitung di vakum; nilai di udara sedikit lebih kecil (sekitar 0,03%). Pada tabel acuan, Hα = 656,46 nm. **[Saya]**
- Celah ganda elektron: tegangan 1000 sampai 10.000 V (koreksi relativistik pada λ sekitar 0,5% pada 10 kV, dinyatakan di teks). Lebar celah tetap `a = 0,1 µm`, jendela layar ±30 µm.
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/quantum.js`; adegan SVG menggambar hasilnya. Intensitas celah ganda memakai ulang `doubleSlitIntensity` dari `core/physics/waves.js` agar konsisten dengan modul Gelombang. Titik elektron diambil dari intensitas itu dengan pengacak berbenih tetap (rejection sampling).
- B. Simulasi gelombang kuantum (persamaan Schrödinger numerik): jauh lebih berat dan di luar tingkat ini. Ditolak.
- C. Memecah menjadi tiga modul terpisah (fotolistrik, Bohr, de Broglie): terlalu tipis per modul dan tidak memberi alur cerita. Ditolak.

## 7. Desain

### 7.1 Model
- Foton: `E = h f = h c / λ`. Fotolistrik: `Ek maks = h f − φ` bila `h f > φ`, selain itu tidak ada elektron; frekuensi ambang `f₀ = φ / h`; potensial penghenti `V₀ = Ek maks / e`; kecepatan maksimum `v = √(2 Ek maks / m)` (nonrelativistik).
- Hidrogen (Bohr): `E_n = −13,5984 eV / n²`; loncatan `n_i → n_f`: `E_foton = |E_f − E_i|`, `λ = h c / E_foton`; emisi bila `n_i > n_f`, serapan bila `n_i < n_f`. Deret menurut `n_f`: 1 Lyman (ultraungu), 2 Balmer (garis tampak untuk `n_i` 3 sampai 7, yaitu 656 sampai 397 nm), 3 Paschen, 4 Brackett, 5 Pfund (inframerah). Batas tampak yang dipakai: 380 sampai 780 nm.
- de Broglie: `λ = h / p`; elektron dipercepat dari diam: `p = √(2 m e V)`. Pola celah ganda: `I = I₀ cos²(π d sin θ / λ)(sin α / α)²` seperti modul Gelombang, jarak pita `λ L / d`.

### 7.2 Penggeser **[Saya]**
- Dasar: logam (cesium, natrium, seng, tembaga; awal natrium), panjang gelombang 200 sampai 700 nm (langkah 10; awal 400), intensitas 20 sampai 100% (langkah 20, satu foton tergambar per 20%; awal 60).
- Menengah: tingkat awal `n_i` 1 sampai 7 (awal 3), tingkat akhir `n_f` 1 sampai 6 (awal 2).
- Lanjut: tegangan pemercepat 1000 sampai 10.000 V (langkah 500; awal 5000), jarak antar celah `d` 0,5 sampai 1,5 µm (langkah 0,25; awal 1,0; batas atas dipilih agar pita tidak lebih rapat daripada beberapa kotak histogram), jarak ke layar `L` 0,2 sampai 0,6 m (langkah 0,1; awal 0,5).

### 7.3 Tampilan
`modules/quantum/scenes/`: `photoelectric.js` (Dasar), `hydrogen.js` (Menengah), `matter-wave.js` (Lanjut), `view.js` (gaya, warna foton). Fungsi hitung di `core/physics/quantum.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`. Warna cahaya memakai perkiraan panjang gelombang ke RGB yang sudah ada di modul Gelombang (dipindahkan ke `core/color.js`; modul Gelombang mengekspornya ulang).

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
