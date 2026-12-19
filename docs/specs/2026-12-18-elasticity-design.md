# Physic: Modul Elastisitas dan Hukum Hooke — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (gelombang elektromagnetik, fisika inti, kapasitor dan RC, elastisitas) dikerjakan di cabang `feat/circular-dc-rotation`, satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Hukum Hooke muncul di Getaran dan Energi hanya sebagai pegas. Modul ini membahasnya sebagai sifat bahan: bagaimana pegas dan kawat memanjang, apa itu tegangan, regangan, dan modulus Young, dan bagaimana dua pegas digabung. **[Saya]**

## 2. Tujuan
Tiga tingkat, hanya rentang elastis (kembali ke bentuk semula). Rumus tertutup di `src/core/physics/elasticity.ts`. **[Saya]**
- **Dasar (`spring`):** pegas menggantung dengan beban. Pelajar mengatur tetapan pegas k dan massa beban m. Layar menunjukkan gaya F = mg, pertambahan panjang x = F/k, energi pegas ½kx², dan grafik F terhadap x (garis lurus dengan titik sekarang; kemiringan = k).
- **Menengah (`wire`):** kawat bulat ditarik. Pelajar memilih bahan (baja, tembaga, kuningan, aluminium), panjang, diameter, dan gaya. Layar menunjukkan luas penampang, tegangan σ = F/A, regangan ε = ΔL/L, modulus Young E = σ/ε, pertambahan panjang ΔL = FL/(AE), tetapan pegas kawat EA/L, dan energi per volume ½σε; pertambahan panjang digambar dengan pembesaran yang ditulis di layar.
- **Lanjut (`combine`):** dua pegas disusun seri atau paralel dan dibebani. Pelajar mengatur k₁, k₂, gaya total, dan susunan (seri atau paralel). Layar menunjukkan k ekivalen, pertambahan panjang total dan tiap pegas, gaya pada tiap pegas, dan energi tiap pegas, dengan penegasan: seri gaya sama dan pertambahan panjang dijumlahkan; paralel pertambahan panjang sama dan gaya dijumlahkan.
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan batas elastis, titik luluh, patah, atau kurva tegangan-regangan lengkap (hanya disebut di teks), bukan plastisitas, bukan modulus geser dan bulk, bukan elastisitas karet, bukan pegas dengan massa, bukan getaran (ada di Getaran), bukan Poisson.

## 4. Anti-goal **[Saya]**
- Pelajar mengira hukum Hooke berlaku untuk semua beban (hanya sampai batas elastis; di luar itu bentuk tidak kembali). Slider dipilih agar tegangan kecil, dan teks menyebut bahwa batas sebenarnya bergantung bahan dan perlakuan.
- Pelajar mengira tetapan pegas k adalah sifat bahan saja (bergantung bahan dan bentuk; modulus Young E sifat bahan, k kawat = EA/L).
- Pelajar mengira kawat dua kali lebih panjang punya E dua kali (E sama; ΔL dua kali).
- Pelajar mengira tegangan sama dengan gaya (gaya per luas penampang).
- Pelajar mengira dua pegas seri lebih kaku (lebih lunak; k ekivalen lebih kecil dari yang terkecil).
- Pelajar mengira pegas paralel membagi pertambahan panjang (pertambahan panjang sama; gaya terbagi menurut k).
- Pelajar mengira energi pegas bergantung linear pada x (sebanding x²).
- Pembesaran pertambahan panjang di gambar kawat dikira nyata (tertulis dan nyata hanya angkanya).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Percepatan gravitasi: nilai standar 9,80665 m/s² (`STANDARD_GRAVITY`). Modulus Young adalah angka buku teks yang dibulatkan (baja 200, tembaga 120, kuningan 100, aluminium 70 GPa) dan bergantung paduan dan perlakuan: **perlu dikonfirmasi pemeriksa**. Rentang slider kawat memberi tegangan paling besar sekitar 76 MPa untuk semua bahan, jauh di bawah titik luluh umumnya, tetapi titik luluh tembaga lunak dan aluminium murni bisa lebih rendah, jadi teks menyebut asumsi ini.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `elasticity.ts` (`MATERIALS`, `weight`, `springExtension`, `springEnergy`, `wireArea`, `stress`, `strain`, `wireExtension`, `wireSpringConstant`, `energyDensity`, `twoSprings`).
- B. Simulasi bahan dengan kurva tegangan-regangan lengkap: butuh data bahan yang tidak ada di sini. Ditolak.

## 7. Desain
### 7.1 Model
F = kx; U = ½kx²; σ = F/A; ε = ΔL/L; E = σ/ε; ΔL = FL/(AE); k_kawat = EA/L; u = ½σε; seri k = k₁k₂/(k₁ + k₂); paralel k = k₁ + k₂. Dicek dengan skrip Node: E hasil bagi σ dan ε sama dengan masukan; energi kawat = u × volume; seri dan paralel (F = k_ekivalen × x; jumlah energi = ½Fx; seri 1/k = Σ1/kᵢ; paralel gaya dijumlahkan).

### 7.2 Penggeser **[Saya]**
- Dasar: k 100 sampai 500 N/m (langkah 20; awal 200), massa 0,1 sampai 2,0 kg (langkah 0,1; awal 0,5).
- Menengah: bahan (pilihan; awal Baja), panjang 0,5 sampai 4,0 m (langkah 0,5; awal 2,0), diameter 1,0 sampai 3,0 mm (langkah 0,5; awal 1,0), gaya 5 sampai 60 N (langkah 5; awal 20).
- Lanjut: susunan (pilihan Seri, Paralel; awal Seri), k₁ 50 sampai 500 N/m (langkah 10; awal 100), k₂ 50 sampai 500 N/m (langkah 10; awal 200), gaya 5 sampai 50 N (langkah 5; awal 20).

### 7.3 Tampilan
`src/modules/elasticity/scenes/`: `view.ts`, `spring.ts` (Dasar, statis), `wire.ts` (Menengah, statis), `combine.ts` (Lanjut, statis). Id modul: `elasticity`, judul "Elastisitas dan Hukum Hooke". Letak: grup Mekanika setelah Kerja dan Energi (sebelum Momentum) atau dekat Getaran.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk pegas dan kawat, dan susunan teks `lesson`.
