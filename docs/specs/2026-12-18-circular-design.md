# Physic: Modul Gerak Melingkar — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya (gerak melingkar, rangkaian listrik DC, rotasi benda tegar) dikerjakan di satu cabang. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gerak melingkar menjembatani hukum Newton dengan gravitasi (orbit), medan magnet (partikel bermuatan) dan rotasi. Modul ini menjawab satu pertanyaan: mengapa benda yang bergerak melingkar harus ditarik ke pusat, dan seberapa besar tarikannya. **[Saya]**

## 2. Tujuan
Tiga tingkat pada satu halaman, beranimasi lewat jam simulasi bersama. Posisi dihitung dari rumus (sudut = ωt), bukan integrasi. **[Saya]**
- **Dasar (`uniform`):** benda pada tali berputar beraturan, tampak dari atas. Pelajar mengatur jari-jari, periode, dan massa. Layar menunjukkan panah kecepatan (menyinggung lingkaran) dan panah percepatan (ke pusat), serta T, f, ω, v, a, dan gaya tali F = m v²/r.
- **Menengah (`flat`):** mobil di tikungan datar. Gaya sentripetal datang dari gesekan statis. Pelajar mengatur massa, jari-jari, koefisien gesek, dan kecepatan. Mobil melaju di tikungan bila m v²/r ≤ μ m g; bila tidak, mobil tergelincir ke luar. Simulasi menggambar batas tanpa gaya ke samping sama sekali (garis lurus menyinggung lingkaran, hukum pertama Newton); gesekan kinetik nyata masih membelokkan dan memperlambat mobil sedikit, dan ini dinyatakan di layar dan di penjelasan. Layar menunjukkan gaya yang diperlukan, gaya gesek maksimum, dan kecepatan maksimum v = √(μ g r) yang tidak bergantung massa.
- **Lanjut (`banked`):** tikungan miring (potongan melintang, tampak dari belakang mobil). Pelajar mengatur jari-jari, sudut kemiringan, koefisien gesek, dan kecepatan. Layar menunjukkan gaya normal, berat, dan gesekan (panah berskala terhadap m g), kecepatan ideal √(r g tan θ), rentang kecepatan aman (v min sampai v maks), dan status (aman, tergelincir ke bawah, tergelincir ke atas). Adegan statis (tanpa Mulai/Ulang).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan gerak melingkar vertikal (tali, roller coaster, tegangan berubah) dan bukan gerak melingkar berubah beraturan (percepatan tangensial). Bukan gaya sentrifugal sebagai gaya nyata (hanya disebut sebagai kerangka non-inersia). Bukan orbit (ada di modul gravitasi). Tikungan miring tanpa gesekan hanya sebagai kasus μ = 0.

## 4. Anti-goal **[Saya]**
- Pelajar mengira ada gaya sentripetal "tambahan" di samping tali, gesekan, atau normal (itu nama peran gaya, bukan gaya baru).
- Pelajar mengira benda dilempar ke luar oleh gaya sentrifugal, bukan lurus menyinggung lingkaran.
- Pelajar mengira laju konstan berarti percepatan nol (kecepatan sebagai vektor berubah arah).
- Pelajar mengira kecepatan maksimum di tikungan datar bergantung pada massa mobil.
- Pelajar mengira tikungan miring hanya aman di satu kecepatan (dengan gesekan ada rentang).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`).
- Percepatan gravitasi memakai `STANDARD_GRAVITY` (9,80665 m/s², standar CGPM). Tidak ada konstanta baru. Rilis publik menunggu pemeriksa fisika (`reviewed: false`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/circular.ts` (`uniformCircle`, `angleAt`, `flatCurve`, `bankedCurve`); adegan menggambar keadaan pada waktu t.
- B. Integrasi numerik gerak mobil: menambah galat dan menyembunyikan rumus. Ditolak.

## 7. Desain

### 7.1 Model
- Beraturan: ω = 2π/T, f = 1/T, v = ωr, a = v²/r = ω²r, F = m a (ke pusat).
- Tikungan datar: diperlukan m v²/r, tersedia μ m g, v maks = √(μ g r), aman bila v ≤ v maks.
- Tikungan miring (θ sudut kemiringan, gesekan f sejajar bidang, positif ke atas): N cosθ + f sinθ = m g dan N sinθ − f cosθ = m v²/r, sehingga f = m(g sinθ − a cosθ) dan N = m(g cosθ + a sinθ) dengan a = v²/r. Aman selama |f| ≤ μ N. Kecepatan ideal (f = 0): √(r g tanθ). v maks² = r g (tanθ + μ)/(1 − μ tanθ) (tak hingga bila μ tanθ ≥ 1); v min² = r g (tanθ − μ)/(1 + μ tanθ) (nol bila tanθ ≤ μ).
- Dicek dengan skrip Node: persamaan setimbang vertikal dan horizontal (108 kombinasi tikungan), ambang v min dan v maks, ketidaksamaan v min ≤ ideal ≤ v maks, dan kasus μ = 0 (rentang menyempit ke kecepatan ideal).

### 7.2 Penggeser **[Saya]**
- Dasar: jari-jari 0,5 sampai 3,0 m (langkah 0,5; awal 1,5), periode 1 sampai 8 s (langkah 0,5; awal 3), massa 0,1 sampai 2,0 kg (langkah 0,1; awal 0,5).
- Menengah: massa mobil 500 sampai 2000 kg (langkah 100; awal 1000), jari-jari 20 sampai 100 m (langkah 5; awal 50), koefisien gesek 0,1 sampai 1,0 (langkah 0,05; awal 0,7), kecepatan 5 sampai 30 m/s (langkah 1; awal 15).
- Lanjut: jari-jari 20 sampai 100 m (langkah 5; awal 50), sudut 5 sampai 40° (langkah 1; awal 15), koefisien gesek 0 sampai 1,0 (langkah 0,05; awal 0,3), kecepatan 0 sampai 35 m/s (langkah 1; awal 12).

### 7.3 Tampilan
`src/modules/circular/scenes/`: `view.ts` (gaya, helper), `uniform.ts` (Dasar), `flat.ts` (Menengah), `banked.ts` (Lanjut). Id modul: `circular`, judul "Gerak Melingkar". Letak di jalur belajar: setelah Hukum Newton, sebelum Hukum Gravitasi.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk gambar mobil dan tali, susunan teks `lesson`.
