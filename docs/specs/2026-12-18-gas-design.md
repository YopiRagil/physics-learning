# Physic: Modul Gas Ideal dan Teori Kinetik — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: lihat spec `2026-12-18-ac-design.md`. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Kalor dan Termodinamika memakai gas ideal sebagai kotak hitam. Modul ini membukanya: tekanan dan suhu muncul dari gerak molekul. **[Saya]**

## 2. Tujuan
Tiga tingkat. Posisi molekul di Dasar dihitung dari rumus tertutup (pantulan dinding sebagai gelombang segitiga), bukan integrasi. **[Saya]**
- **Dasar (`box`):** molekul memantul dalam kotak dengan piston. Pelajar mengatur jumlah mol, suhu, dan volume. Layar menunjukkan P = nRT/V (kPa), molekul yang makin cepat saat suhu naik (laju sebanding √T) dan makin rapat saat volume turun, serta kaitannya dengan hukum Boyle dan Charles.
- **Menengah (`kinetic`):** pilihan gas (H₂, He, N₂, O₂, CO₂) dan suhu. Layar menunjukkan kurva sebaran laju Maxwell-Boltzmann dengan penanda laju paling mungkin, rata-rata, dan rms, energi kinetik rata-rata (3/2) kT per molekul (sama untuk semua gas), massa molekul, dan bahwa molekul ringan lebih cepat.
- **Lanjut (`distribution`):** dua suhu pada gas yang sama. Layar menunjukkan dua kurva sebaran dan daerah ekor di atas laju ambang v₀, fraksi molekul di atas v₀ pada tiap suhu, dan rasionya (untuk memahami mengapa laju reaksi dan penguapan sangat peka terhadap suhu).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan P = (1/3)(N/V) m v² dan P V = N k T, serta contoh angka.

## 3. Non-goal **[Saya]**
- Bukan gas nyata (van der Waals), bukan tumbukan antarmolekul dan jalan bebas rata-rata, bukan derajat kebebasan dan kapasitas kalor (ada di modul Kalor), bukan ekuipartisi, bukan turunan lengkap sebaran Maxwell (hanya hasilnya).

## 4. Anti-goal **[Saya]**
- Pelajar mengira semua molekul gas bergerak dengan laju yang sama (ada sebaran).
- Pelajar mengira molekul berat dan ringan pada suhu sama punya energi kinetik rata-rata berbeda (sama; lajunya yang berbeda).
- Pelajar mengira suhu adalah ukuran "banyaknya" panas, bukan energi kinetik rata-rata molekul.
- Pelajar mengira tekanan berasal dari molekul yang saling tolak, bukan tumbukan dengan dinding.
- Pelajar mengira laju rata-rata, laju paling mungkin, dan laju rms sama (urutan v_mp < v̄ < v_rms).
- Pelajar mengira fraksi di atas ambang naik sebanding dengan suhu (naik sangat cepat, eksponensial).
- Gambar molekul di Dasar dianggap benar-benar menunjukkan jumlah molekul (jumlah gambar hanya mewakili).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Konstanta baru di `core/physics/constants.ts`: tetapan Boltzmann 1,380649e-23 J/K dan tetapan Avogadro 6,02214076e23 /mol (nilai eksak SI 2019). R = 8,314462618 J/(mol K) sudah ada (`thermo.ts`). Massa molar gas dari bobot atom standar yang dibulatkan (H₂ 2,016; He 4,0026; N₂ 28,014; O₂ 31,998; CO₂ 44,009 g/mol): nilai buku teks, perlu dikonfirmasi pemeriksa.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/gas.ts`; fraksi di atas ambang lewat fungsi galat komplementer (galat relatif < 1,2e-7).
- B. Simulasi molekul dengan tumbukan antarmolekul: berat dan menyembunyikan rumus. Ditolak.

## 7. Desain

### 7.1 Model
- P = nRT/V; P = (1/3)(N/V) m v_rms²; v_rms = √(3kT/m), v̄ = √(8kT/πm), v_mp = √(2kT/m); E_k rata-rata = (3/2)kT; kerapatan sebaran f(v) = 4π(m/2πkT)^(3/2) v² exp(−mv²/2kT); fraksi di atas v₀ = erfc(x/√2) + √(2/π) x e^(−x²/2), x = v₀/√(kT/m).
- Dicek dengan skrip Node: kerapatan bernilai total 1 dan momen pertama dan kedua sama dengan rumus (integrasi Simpson 200 000 langkah, 5 gas × 4 suhu), fraksi di atas ambang sama dengan integrasi numerik (100 kasus), P kinetik = nRT/V, nilai erfc acuan, N₂ 300 K v_rms = 516,8 m/s.

### 7.2 Penggeser **[Saya]**
- Dasar: n 0,5 sampai 3 mol (langkah 0,5; awal 1), T 100 sampai 600 K (langkah 50; awal 300), V 5 sampai 50 L (langkah 5; awal 25).
- Menengah: gas (pilihan; awal N₂), T 100 sampai 1000 K (langkah 50; awal 300).
- Lanjut: gas (awal N₂), T₁ 100 sampai 1000 K (langkah 50; awal 300), T₂ 100 sampai 1000 K (langkah 50; awal 600), v₀ 100 sampai 3000 m/s (langkah 100; awal 1000).

### 7.3 Tampilan
`src/modules/gas/scenes/`: `view.ts`, `box.ts` (Dasar), `kinetic.ts` (Menengah), `distribution.ts` (Lanjut). Id modul: `gas`, judul "Gas Ideal dan Teori Kinetik". Letak di jalur belajar: setelah Kalor dan Termodinamika (grup Panas).

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk molekul dan piston, dan susunan teks `lesson`.
