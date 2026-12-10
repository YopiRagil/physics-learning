# Physic: Modul Kalor dan Termodinamika — Desain

Tanggal: 2026-12-10. Pemilik: Yopi. Status: Yopi memilih topik "Kalor dan termodinamika" sebagai materi setelah momentum. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul ketiga belas di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md` (berkas lokal).

## 1. Maksud dan alasan
Kalor dan termodinamika melengkapi modul Kerja dan Energi: kalor adalah energi yang berpindah karena beda suhu, dan hukum pertama termodinamika adalah kekekalan energi yang memasukkan kalor. Topik ini juga umum di kurikulum SMP (suhu, kalor, perubahan wujud) sampai SMA dan kuliah awal (gas ideal, hukum pertama). **[Saya]**

Gagasan utama: kalor yang masuk dipakai untuk menaikkan suhu (Q = m c ΔT) atau mengubah wujud pada suhu tetap (Q = m L); dua benda yang bersentuhan bertukar kalor sampai suhunya sama dan kalor yang dilepas sama dengan yang diterima (asas Black); pada gas, kalor yang masuk menjadi energi dalam dan usaha (ΔU = Q − W) dan jalur prosesnya menentukan pembagiannya. **[Saya]**

## 2. Tujuan
- Tiga tingkat pada satu halaman:
  - **Dasar:** **kurva pemanasan air**. Es pada suhu awal dipanaskan sampai suhu akhir yang dipilih. Pelajar mengatur massa, suhu awal es, dan suhu akhir; layar menunjukkan grafik suhu terhadap kalor yang diberikan (landai saat memanaskan, datar saat melebur dan mendidih), wujud zat, dan kalor yang dibutuhkan tiap tahap. **[Saya]**
  - **Menengah:** **kalorimetri (asas Black)**. Logam panas dimasukkan ke air yang lebih dingin di wadah terisolasi. Pelajar memilih logam (aluminium, besi, tembaga), massa dan suhu awal logam, massa dan suhu awal air. Layar menunjukkan suhu keduanya menuju suhu akhir yang sama, kalor yang dilepas dan diterima (sama besar), dan grafik suhu terhadap waktu. **[Saya]**
  - **Lanjut:** **gas ideal dan hukum pertama termodinamika**. Gas dalam silinder dengan piston menjalani satu proses: isotermal, isobarik, isokhorik, atau adiabatik. Pelajar mengatur jenis gas (monoatomik atau diatomik), jumlah mol, suhu awal, volume awal, dan rasio perubahan. Layar menunjukkan piston, diagram P–V dengan titik yang bergerak, serta W, ΔU, dan Q. **[Saya]**
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Ketiganya beranimasi lewat jam simulasi bersama (Mulai, Jeda, Ulang), dihitung dari rumus tertutup, dan berhenti saat adegan selesai. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal **[Saya]**
- Bukan perpindahan kalor yang rinci (konduksi, konveksi, radiasi hanya disebut), bukan siklus mesin kalor (Carnot, Otto), bukan entropi dan hukum kedua, bukan gas nyata (van der Waals), bukan campuran gas atau reaksi kimia.
- Kurva pemanasan: tekanan 1 atm, air murni, kalor jenis dianggap tetap pada tiap wujud, tidak ada kalor yang hilang ke lingkungan, tidak ada penguapan di bawah 100 °C dan tidak ada sublimasi.
- Kalorimetri: wadah ideal tanpa kapasitas kalor dan tanpa kalor yang hilang, air tidak menguap, kedua benda pada tiap saat seragam suhunya (diaduk). Bentuk kurva suhu terhadap waktu adalah model (konduktansi tetap); hasil akhir (suhu akhir, kalor) tidak bergantung pada model itu.
- Gas: proses kuasi-statis, dapat balik, gas ideal dengan kalor jenis molar tetap (derajat kebebasan tidak berubah terhadap suhu). Satu proses per simulasi.

## 4. Anti-goal **[Saya]**
- Pelajar mengira kalor sama dengan suhu, atau bahwa suhu selalu naik bila kalor masuk. Layar menunjukkan bagian datar (kalor masuk tanpa kenaikan suhu) saat wujud berubah.
- Pelajar mengira benda yang lebih panas "mengandung lebih banyak kalor". Teks menyebut kalor sebagai energi yang berpindah, bukan yang disimpan.
- Pelajar mengira suhu akhir campuran adalah rata-rata suhu awal. Layar menunjukkan bahwa kalor jenis dan massa ikut menentukan.
- Pelajar mengira gas selalu menerima kalor saat memuai atau selalu melepas kalor saat dimampatkan. Pada adiabatik Q = 0 dan suhu tetap berubah; pada isotermal energi dalam tetap dan kalor sama dengan usaha.
- Pelajar tidak membedakan usaha oleh gas (W positif saat memuai) dari usaha pada gas. Layar dan teks menyebut acuan tandanya: W adalah usaha yang dilakukan gas, ΔU = Q − W.
- Waktu pada kalorimetri tampak nyata padahal diskalakan. Layar menyebut faktor perlambatan atau percepatan.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi. Suhu ditampilkan dalam °C (kecuali gas: kelvin dengan °C di samping bila perlu). Tanpa unit test otomatis; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta baru di `src/core/physics/thermo.ts` dengan sumbernya: konstanta gas R = 8,314462618 J/(mol·K) (CODATA 2018, nilai eksak sejak 2019); kalor jenis es 2100, air 4186, uap 2010 J/(kg·K); kalor lebur es 334.000 J/kg; kalor uap air 2.260.000 J/kg; kalor jenis aluminium 900, besi 450, tembaga 385 J/(kg·K). **Nilai kalor jenis dan kalor laten adalah nilai buku teks yang dibulatkan dan sedikit berbeda antar sumber; pemeriksa fisika harus memastikannya sebelum rilis.**
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/thermo.ts` (kurva pemanasan bertahap, kalorimetri dengan pendekatan eksponensial, proses gas ideal); adegan SVG menggambar hasilnya sebagai fungsi waktu atau parameter proses.
- B. Simulasi partikel gas (gerak molekul) untuk menunjukkan hubungan suhu dan energi kinetik: menarik tetapi tidak perlu untuk tujuan di atas dan sulit diverifikasi. Ditolak; dapat jadi modul tersendiri.
- C. Satu adegan besar dengan semua topik: terlalu padat untuk pemula. Ditolak.

## 7. Desain

### 7.1 Model
- Kalor: `Q = m c ΔT` (tanpa perubahan wujud) dan `Q = m L` (perubahan wujud pada suhu tetap). Kurva pemanasan es dari `T₀ ≤ 0 °C` ke `T_akhir`: tahap 1 es naik ke 0 °C (`m c_es (0 − T₀)`); tahap 2 melebur pada 0 °C (`m L_f`), bila `T_akhir > 0`; tahap 3 air naik ke `min(T_akhir, 100)`; tahap 4 mendidih pada 100 °C (`m L_v`), bila `T_akhir > 100`; tahap 5 uap naik ke `T_akhir` bila `T_akhir > 100`. Bila `T_akhir = 100`, pemanasan berhenti saat air mencapai 100 °C, sebelum mendidih (nyatakan di layar). Bila `T_akhir < 0`, hanya tahap 1 sebagian; bila `T_akhir = 0`, es mencapai 0 °C dan belum melebur.
- Kalorimetri (asas Black): kapasitas kalor `C = m c`. Suhu akhir `T_f = (C₁T₁ + C₂T₂) / (C₁ + C₂)`. Kalor berpindah `Q = C₁ (T₁ − T_f) = C₂ (T_f − T₂)`. Model waktu: konduktansi tetap `k` (W/K), `C₁ dT₁/dt = −k (T₁ − T₂)` dan `C₂ dT₂/dt = +k (T₁ − T₂)`; penyelesaian `T_i(t) = T_f + (T_i(0) − T_f) e^{−t/τ}` dengan `τ = 1 / (k (1/C₁ + 1/C₂))`. Waktu pada layar dipercepat dengan faktor tetap.
- Gas ideal `P V = n R T`, energi dalam `U = n C_v T` dengan `C_v = (3/2) R` (monoatomik) atau `(5/2) R` (diatomik pada suhu kamar, tanpa getaran), `C_p = C_v + R`, `γ = C_p / C_v`. Hukum pertama `ΔU = Q − W`, W usaha yang dilakukan gas. Isotermal: `T` tetap, `W = n R T ln(V₂/V₁)`, `ΔU = 0`, `Q = W`. Isobarik: `P` tetap, `W = P (V₂ − V₁)`, `ΔU = n C_v ΔT`, `Q = n C_p ΔT`. Isokhorik: `V` tetap, `W = 0`, `Q = ΔU = n C_v ΔT`. Adiabatik: `Q = 0`, `P V^γ` tetap, `T V^{γ−1}` tetap, `W = (P₁V₁ − P₂V₂) / (γ − 1) = −ΔU`.

### 7.2 Penggeser **[Saya]**
- Dasar: massa 0,1 sampai 1,0 kg (langkah 0,1; awal 0,5), suhu awal es −30 sampai −5 °C (langkah 5; awal −20), suhu akhir 10 sampai 150 °C (langkah 10; awal 120).
- Menengah: logam (aluminium, besi, tembaga; awal aluminium), massa logam 0,1 sampai 1,0 kg (langkah 0,1; awal 0,5), suhu logam 60 sampai 200 °C (langkah 10; awal 150), massa air 0,2 sampai 1,0 kg (langkah 0,1; awal 0,5), suhu air 5 sampai 40 °C (langkah 5; awal 20).
- Lanjut: proses (isotermal, isobarik, isokhorik, adiabatik; awal isotermal), gas (monoatomik, diatomik; awal monoatomik), jumlah gas 0,5 sampai 2,0 mol (langkah 0,5; awal 1,0), suhu awal 300 sampai 600 K (langkah 50; awal 300), volume awal 10 sampai 40 L (langkah 5; awal 20), rasio perubahan r 0,5 sampai 2,0 (langkah 0,1; awal 2,0): untuk isotermal, isobarik, dan adiabatik `V₂ = r V₁`; untuk isokhorik `P₂ = r P₁`.

### 7.3 Tampilan
`src/modules/thermo/scenes/`: `view.ts` (gaya dan warna bersama), `heating.ts` (Dasar), `calorimeter.ts` (Menengah), `gas.ts` (Lanjut). Fungsi hitung di `src/core/physics/thermo.ts`. Pemasangan SVG memakai `mountSvgRoot` di `src/core/svg.ts`.

### 7.4 Diserahkan ke pembuat
Tata letak label, warna, bentuk gambar piston dan wadah, dan susunan teks `lesson`.
