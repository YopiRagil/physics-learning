# Physic: Modul Kapasitor dan Rangkaian RC — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (gelombang elektromagnetik, fisika inti, kapasitor dan RC, elastisitas) dikerjakan di cabang `feat/circular-dc-rotation`, satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Kapasitor muncul di Listrik Statis dan AC tanpa pembahasan sendiri. Modul ini melengkapi: apa yang menentukan kapasitansi, bagaimana kapasitor mengisi dan mengosongkan lewat resistor, dan apa yang terjadi bila bahan dielektrik dimasukkan. **[Saya]**

## 2. Tujuan
Tiga tingkat. Rumus tertutup di `src/core/physics/capacitor.ts`. **[Saya]**
- **Dasar (`plates`):** kapasitor keping sejajar. Pelajar mengatur luas keping, jarak keping, bahan dielektrik, dan tegangan. Layar menunjukkan C = κε₀A/d, muatan Q = CV, medan E = V/d, energi U = ½CV², dan gambar keping dengan muatan dan garis medan.
- **Menengah (`rc`):** pengisian dan pengosongan lewat resistor. Pelajar mengatur R, C, tegangan sumber, dan mode (isi atau kosong). Layar menunjukkan konstanta waktu τ = RC, V(t) dan I(t) (animasi bergerak, kurva tertutup, waktu diperlambat bila perlu), persentase terisi pada 1τ, 3τ, 5τ, dan bahwa arus awal V₀/R dan arus meluruh.
- **Lanjut (`dielectric`):** keping tetap berukuran 10 cm × 10 cm berjarak 1 mm (C₀ ≈ 88,5 pF), dielektrik masuk sebagian (0 sampai 100 persen panjang keping). Pelajar memilih bahan, seberapa jauh masuk, tegangan awal, dan baterai tetap terhubung atau dilepas. Layar menunjukkan C baru, Q, V, E (dalam celah udara), U, dan perubahan energi, serta perbedaan dua keadaan: terhubung (V tetap, Q naik) dan terlepas (Q tetap, V turun).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka, termasuk susunan seri dan paralel (Menengah atau Lanjut, di teks).

## 3. Non-goal **[Saya]**
- Bukan kapasitor silinder atau bola, bukan efek tepi (diabaikan), bukan dielektrik polar secara molekuler, bukan kebocoran, bukan induktor atau rangkaian RL dan LC, bukan kapasitor nyata (ESR), bukan tegangan tembus.

## 4. Anti-goal **[Saya]**
- Pelajar mengira kapasitor menyimpan muatan total (muatan pelat positif dan negatif sama besar, jumlahnya nol; yang disimpan energi di medan).
- Pelajar mengira kapasitansi bergantung pada muatan atau tegangan (hanya geometri dan bahan).
- Pelajar mengira mengisi kapasitor selesai dalam τ (63 persen pada 1τ; praktis penuh sekitar 5τ).
- Pelajar mengira arus tetap selama pengisian (turun eksponensial).
- Pelajar mengira dielektrik selalu menaikkan energi atau selalu menurunkannya (tergantung baterai terhubung atau terlepas).
- Pelajar mengira dielektrik menambah muatan di keping tanpa sebab (pada baterai terhubung baterai memasok muatan; pada keadaan terlepas muatan tetap).
- Pelajar mengira energi hilang di resistor sama dengan energi akhir tersimpan setengah-setengah dengan alasan sembarang (selama pengisian dari nol, energi di resistor sama dengan energi yang tersimpan di kapasitor, ½CV₀², dan baterai memasok CV₀²).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Konstanta baru: ε₀ (lihat spec gelombang elektromagnetik). Konstanta dielektrik adalah angka buku teks yang dibulatkan (vakum 1; Teflon 2,1; kertas 3,7; kaca 5; air murni 80) dan bergantung komposisi, suhu, frekuensi: **perlu dikonfirmasi pemeriksa**.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `capacitor.ts` (`DIELECTRICS`, `parallelPlate`, `charge`, `energy`, `field`, `series`, `parallel`, `partialSlab`, `changeCapacitance`, `timeConstant`, `chargingVoltage`, `dischargingVoltage`, `rcCurrent`).
- B. Integrasi numerik persamaan RC: tidak perlu, rumus tertutup sudah eksak. Ditolak.

## 7. Desain
### 7.1 Model
C = κε₀A/d; Q = CV; E = V/d; U = ½CV²; seri 1/C = Σ1/Cᵢ; paralel C = ΣCᵢ; pengisian V = V₀(1 − e^(−t/RC)); pengosongan V = V₀e^(−t/RC); I = (V₀/R)e^(−t/RC); keping tertutup sebagian C = ε₀w(κx + (L − x))/d. Dicek dengan skrip Node: C 1 m², 1 mm = 8,854×10⁻⁹ F; irisan x=0 dan x=1; x=0,5 sama dengan dua kapasitor paralel; terhubung V tetap dan Q = C₁V; terlepas Q tetap dan U = Q²/2C; energi di resistor selama pengisian (integral I²R) = ½CV₀²; pembanding Euler untuk V(t).

### 7.2 Penggeser **[Saya]**
- Dasar: luas 10 sampai 200 cm² (langkah 10; awal 100), jarak 0,1 sampai 2,0 mm (langkah 0,1; awal 1,0), dielektrik (pilihan; awal Vakum), tegangan 1 sampai 100 V (langkah 1; awal 12).
- Menengah: R 1 sampai 100 kΩ (langkah 1; awal 10), C 10 sampai 1000 μF (langkah 10; awal 100), tegangan 1 sampai 12 V (langkah 1; awal 9), mode (pilihan Isi, Kosong; awal Isi). τ awal = 1 s.
- Lanjut: dielektrik (pilihan; awal Kaca), fraksi masuk 0 sampai 100 persen (langkah 10; awal 0), tegangan awal 1 sampai 100 V (langkah 1; awal 10), baterai (pilihan Tetap terhubung, Dilepas; awal Dilepas).

### 7.3 Tampilan
`src/modules/capacitor/scenes/`: `view.ts`, `plates.ts` (Dasar, statis), `rc.ts` (Menengah, animasi satu run lalu selesai), `dielectric.ts` (Lanjut, statis). Id modul: `capacitor`, judul "Kapasitor dan Rangkaian RC". Letak: grup Listrik dan magnet setelah Listrik Statis dan sebelum Rangkaian DC (prasyarat Listrik Statis), atau setelah Rangkaian DC.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, dan susunan teks `lesson`.
