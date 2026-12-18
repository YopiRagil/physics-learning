# Physic: Modul Rangkaian Listrik DC — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya dikerjakan di satu cabang. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Listrik statis (muatan diam) belum menjawab "mengapa lampu menyala". Modul ini membawa pelajar dari muatan ke arus, tegangan, dan hambatan, dan menyiapkan jalan untuk arus bolak-balik nanti. **[Saya]**

## 2. Tujuan
Tiga tingkat pada satu halaman. Arus digambar sebagai titik bergerak (hanya penunjuk arah dan besar relatif, bukan jumlah elektron), kecepatan titik sebanding dengan arus. Semua angka dihitung dari rumus. **[Saya]**
- **Dasar (`ohm`):** satu baterai dan satu lampu/resistor. Pelajar mengatur tegangan dan hambatan. Layar menunjukkan I = V/R dan P = V I, kecerahan lampu sebanding dengan daya, dan titik arus yang makin cepat bila arus naik.
- **Menengah (`network`):** tiga resistor, dipilih susunan seri, paralel, atau campuran (R1 seri dengan paralel R2 dan R3). Pelajar mengatur V dan R1, R2, R3. Layar menunjukkan hambatan total, arus total, serta V, I, P tiap resistor, dan bahwa daya total sama dengan jumlah daya resistor.
- **Lanjut (`kirchhoff`):** dua baterai (E1 dengan R1, E2 dengan R2) memberi makan resistor tengah R3. Pelajar mengatur E1, E2 (boleh bernilai negatif sehingga arahnya terbalik), R1, R2, R3. Layar menunjukkan arus tiap cabang dengan arahnya (arus negatif berarti arahnya berlawanan dengan panah acuan), hukum titik cabang dan hukum simpal, tegangan titik cabang, dan daya tiap baterai (negatif bila baterai sedang diisi).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan kapasitor, induktor, atau transien (RC, RL), bukan arus bolak-balik, bukan hambatan dalam baterai di Dasar dan Menengah (baterai ideal), bukan hambatan yang berubah terhadap suhu, bukan semikonduktor atau dioda. Tidak ada simbol rangkaian standar lengkap (hanya baterai, resistor, lampu, kabel).

## 4. Anti-goal **[Saya]**
- Pelajar mengira arus "habis" dipakai lampu (arus yang keluar dari resistor sama dengan yang masuk; yang berkurang adalah energi per muatan).
- Pelajar mengira resistor paralel menambah hambatan total (hambatan total justru lebih kecil dari yang terkecil).
- Pelajar mengira pada susunan seri tiap resistor mendapat tegangan baterai penuh, dan pada paralel tiap resistor mendapat arus yang sama.
- Pelajar mengira lampu yang lebih terang selalu berarti hambatan lebih besar (pada seri benar, pada paralel sebaliknya).
- Pelajar mengira arah arus (konvensional, dari kutub positif) sama dengan arah gerak elektron.
- Pelajar mengira arus negatif pada hasil Kirchhoff adalah kesalahan hitung (hanya arah acuan yang dipilih terbalik).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil (V, A, Ω, W), tanpa data pribadi, tanpa unit test otomatis. Tidak ada konstanta fisika baru. `reviewed: false`. Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/circuits.ts` (`ohm`, `seriesResistance`, `parallelResistance`, `network`, `twoLoop`). Dua baterai diselesaikan dengan tegangan titik cabang V = (E1/R1 + E2/R2)/(1/R1 + 1/R2 + 1/R3).
- B. Penyelesai matriks umum untuk rangkaian sebarang: terlalu besar untuk tiga topologi tetap. Ditolak.

## 7. Desain

### 7.1 Model
- Ohm: I = V/R, P = V I = V²/R = I²R. Seri: R = ΣRᵢ, arus sama. Paralel: 1/R = Σ1/Rᵢ, tegangan sama. Campuran: R = R1 + R2R3/(R2+R3).
- Kirchhoff: I1 + I2 = I3 (titik cabang), E1 − I1R1 − I3R3 = 0 dan E2 − I2R2 − I3R3 = 0 (simpal). Daya baterai Eₖ Iₖ; jumlah daya baterai sama dengan daya panas semua resistor.
- Dicek dengan skrip Node: keseimbangan daya, V = I R, arus seri sama, tegangan paralel sama, hukum titik cabang di campuran (243 kombinasi), dan hukum titik cabang, kedua simpal, serta keseimbangan daya pada 540 kombinasi dua baterai (termasuk E negatif).

### 7.2 Penggeser **[Saya]**
- Dasar: tegangan 1 sampai 12 V (langkah 1; awal 6), hambatan 1 sampai 100 Ω (langkah 1; awal 12).
- Menengah: pilihan susunan (seri, paralel, campuran; awal campuran), tegangan 1 sampai 24 V (langkah 1; awal 12), R1, R2, R3 masing-masing 1 sampai 100 Ω (langkah 1; awal 10, 20, 30).
- Lanjut: E1 dan E2 −12 sampai 12 V (langkah 1; awal 12 dan 6), R1 1 sampai 20 Ω (awal 2), R2 1 sampai 20 Ω (awal 3), R3 1 sampai 50 Ω (awal 6), semua langkah 1.

### 7.3 Tampilan
`src/modules/circuits/scenes/`: `view.ts`, `ohm.ts` (Dasar), `network.ts` (Menengah), `kirchhoff.ts` (Lanjut). Id modul: `circuits`, judul "Rangkaian Listrik DC". Letak di jalur belajar: setelah Listrik Statis, sebelum Medan Magnet.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk simbol, kecepatan titik arus, dan susunan teks `lesson`.
