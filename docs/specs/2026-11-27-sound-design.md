# Physic: Modul Bunyi dan Gelombang Berdiri — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi meminta "bunyi dan gelombang berdiri" sebagai modul berikutnya setelah Medan Magnet dan Induksi; isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul kesebelas di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Gelombang membahas gelombang transversal, superposisi, dan interferensi, dan menyebut bunyi, gelombang berdiri, dan pemantulan sebagai hal yang ditunda. Modul ini menutup celah itu: bunyi sebagai gelombang longitudinal, lalu gelombang berdiri pada dawai dan kolom udara, yang menjadi dasar nada alat musik dan nanti tingkat energi terkuantisasi (modul Fisika Kuantum Awal). **[Saya]**

Gagasan utama: bunyi adalah rapatan dan renggangan udara yang merambat dengan `v = λ f`; dua gelombang berlawanan arah membentuk gelombang berdiri dengan simpul dan perut; dan hanya frekuensi tertentu (harmonik) yang cocok dengan panjang dawai atau pipa. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** bunyi sebagai gelombang longitudinal. Lapisan-lapisan udara bergetar maju mundur sehingga muncul rapatan dan renggangan yang merambat. Pelajar mengatur frekuensi (nada), amplitudo, dan suhu udara; `v = 331,3 √(1 + t/273,15)` (t dalam °C) dan `λ = v / f` terhitung.
  - **Menengah:** gelombang berdiri pada dawai yang kedua ujungnya terikat. Pelajar mengatur panjang, tegangan, massa per panjang, dan harmonik ke-n: `v = √(F / μ)`, `f_n = n v / (2 L)`, `λ_n = 2 L / n`, simpul dan perut digambar.
  - **Lanjut:** resonansi kolom udara (pipa organa): pipa terbuka (semua harmonik, `f = n v / 2L`) dan pipa tertutup di satu ujung (hanya harmonik ganjil, `f = (2n − 1) v / 4L`). Pelajar mengatur jenis pipa, panjang, mode, dan suhu; simpangan udara dan tekanan ditunjukkan (simpul simpangan = perut tekanan).
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Ketiganya beranimasi lewat jam simulasi bersama (Mulai, Jeda, Ulang), dihitung dari rumus tertutup. Gerak diperlambat dan faktornya ditulis di layar. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal
- Bukan efek Doppler, intensitas dan tingkat intensitas (desibel), layangan, pemantulan dan pembiasan bunyi, bunyi di bahan selain udara, atau akustik ruangan. **[Saya]**
- Dawai ideal (tanpa redaman, tanpa kekakuan); pipa tanpa koreksi ujung (dinyatakan di halaman). **[Saya]**
- Tidak ada pembangkit bunyi nyata atau suara yang didengar (tanpa audio). **[Saya]**
- Bukan gelombang berdiri dua dimensi (pelat Chladni) atau gelombang berdiri cahaya. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira bunyi adalah gelombang transversal atau bahwa udara ikut berjalan bersama gelombang. Teks menyatakan lapisan udara hanya bergetar di sekitar tempatnya.
- Pelajar mengira simpul gelombang berdiri adalah tempat tidak ada gelombang. Teks menjelaskan simpul sebagai tempat dua gelombang berlawanan arah saling meniadakan, dan perut sebagai tempat saling menguatkan.
- Pelajar mengira frekuensi pipa atau dawai bisa sembarang. Teks menjelaskan syarat panjang yang membatasi frekuensi menjadi harmonik.
- Animasi seolah real time padahal getaran ratusan kali per detik. Layar menyebut faktor perlambatan; amplitudo digambar dibesar-besarkan dan ditulis demikian.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta baru: `v = 331,3 √(1 + t/273,15)` (t dalam °C) untuk udara kering sebagai gas ideal (331,3 m/s pada 0 °C, 343,2 m/s pada 20 °C), dicatat di `core/physics/sound.js`; pemeriksa fisika mengonfirmasi. **[Saya, belum diperiksa]**
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/sound.js` (kecepatan bunyi, harmonik dawai, resonansi pipa); adegan SVG menggambar `y = A sin(kx − ωt)` (Dasar) dan `y = 2A sin(kx) cos ωt` (gelombang berdiri) tiap bingkai. Mudah diverifikasi.
- B. Mensimulasikan banyak partikel udara dengan pegas: lebih "nyata" tetapi berat dan tidak perlu untuk tujuan di atas. Ditolak.
- C. Menambah audio (Web Audio) agar nada terdengar: menarik tetapi menambah izin dan kerumitan, dan membuka permintaan bunyi yang tidak ada di tujuan. Ditolak; dicatat sebagai kemungkinan modul lanjutan.

## 7. Desain

### 7.1 Model
- Gelombang bunyi progresif: simpangan lapisan udara `ξ(x, t) = a sin(kx − ωt)`; kerapatan relatif `1 − ∂ξ/∂x`, jadi rapatan di tempat `kx − ωt = π` (mod 2π). `v = 331,3 √(1 + t/273,15)` (t dalam °C), `λ = v / f`, `T_periode = 1 / f`.
- Dawai terikat kedua ujung: `y(x, t) = 2A sin(nπx/L) cos(ωt)`; `v = √(F/μ)`; `f_n = n v / (2L)`; `n + 1` simpul (ujung ikut) dan `n` perut.
- Kolom udara: simpangan `ξ = a S(x) cos ωt`. Pipa terbuka: `S = cos(nπx/L)` (perut di kedua ujung), `f_n = n v / (2L)`. Pipa tertutup di `x = 0`: `S = sin((2n−1)πx/(2L))` (simpul di ujung tertutup, perut di ujung terbuka), `f_n = (2n−1) v / (4L)`. Tekanan berprofil kebalikannya (perut tekanan di simpul simpangan).

### 7.2 Penggeser **[Saya]**
- Dasar: frekuensi 100 sampai 1000 Hz (langkah 10; awal 440), amplitudo relatif 10 sampai 100% (langkah 10; awal 50), suhu udara 0 sampai 40 °C (langkah 5; awal 20).
- Menengah: panjang dawai 0,5 sampai 1,0 m (langkah 0,05; awal 0,65), tegangan 40 sampai 120 N (langkah 10; awal 80), massa per panjang 0,4 sampai 1,0 g/m (langkah 0,1; awal 0,5), harmonik ke-n 1 sampai 6 (awal 2). Awal: v = 400 m/s, f₁ = 307,7 Hz.
- Lanjut: jenis pipa (terbuka, tertutup; awal tertutup), panjang 0,2 sampai 1,0 m (langkah 0,05; awal 0,5), mode ke-n 1 sampai 4 (awal 1), suhu 0 sampai 40 °C (langkah 5; awal 20).

### 7.3 Tampilan
`modules/sound/scenes/`: `longitudinal.js` (Dasar), `string.js` (Menengah), `pipe.js` (Lanjut), `view.js` (gaya). Fungsi hitung di `core/physics/sound.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`.

### 7.4 Diserahkan ke pembuat
Tata letak label, faktor perlambatan tiap adegan, dan susunan teks `lesson`.
