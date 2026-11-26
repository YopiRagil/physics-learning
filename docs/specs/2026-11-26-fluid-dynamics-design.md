# Physic: Modul Fluida Dinamis — Desain

Tanggal: 2026-11-26. Pemilik: Yopi. Status: Yopi menjawab "ya lanjutkan kesana" atas tawaran modul fluida dinamis di akhir modul fluida statis; bentuk modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul keempat di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Pendahulu: `docs/specs/2026-11-26-fluid-statics-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Melanjutkan topik fluida ke **fluida yang mengalir**: kontinuitas, Bernoulli, dan Torricelli. Gagasan utama: aliran yang menyempit **makin cepat**, dan di tempat yang makin cepat **tekanan makin kecil**; kecepatan pancaran dari lubang tangki sama dengan kecepatan jatuh bebas dari kedalaman lubang. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** persamaan kontinuitas `A₁ v₁ = A₂ v₂`. Air mengalir di pipa yang menyempit; titik-titik air bergerak dengan kecepatan nyata (bukan lambat) dan terlihat mempercepat di bagian sempit.
  - **Menengah:** persamaan Bernoulli untuk pipa mendatar, `P + ½ρv² = konstan`. Dua batang bertumpuk (tekanan dan energi kinetik per volume) di bagian lebar dan sempit selalu sama tinggi totalnya.
  - **Lanjut:** hukum Torricelli `v = √(2 g h)` diturunkan dari Bernoulli, lalu pancaran sebagai gerak parabola dari tinggi lubang: jangkauan `R = 2√(h (H − h))`, terjauh bila lubang di tengah.
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Animasi memakai jam simulasi bersama (tombol Mulai/Jeda/Ulang). Posisi titik dihitung dari rumus: kecepatan di tiap titik pipa `v = Q/A(x)` (Dasar, Menengah) dan lintasan parabola dari waktu (Lanjut). **GSAP tidak dipakai**: tidak ada alur waktu yang perlu digeser. **[Saya]**

## 3. Non-goal
- Fluida ideal saja: tak termampatkan, tanpa viskositas, aliran tunak (steady) di sepanjang garis arus. Dinyatakan di halaman. **[Saya]**
- Tidak ada ketinggian di Bernoulli pipa (pipa mendatar), tidak ada turbulensi, kavitasi, gaya angkat sayap, atau pompa. **[Saya]**
- Torricelli: permukaan tangki dianggap tetap (tangki lebar atau terus diisi) dan lubang kecil. Koefisien lubang nyata hanya disebut secara kualitatif. **[Saya]**

## 4. Anti-goal **[Saya]**
- Animasi lambat atau dipercepat tanpa keterangan, sehingga pelajar salah menafsirkan kecepatan.
- Tekanan hasil hitung yang tidak masuk akal (≤ 0 mutlak) ditampilkan seolah benar.
- Pelajar menyimpulkan "kecepatan tinggi menyebabkan tekanan rendah" sebagai sebab-akibat sederhana tanpa melihat bahwa itu akibat percepatan fluida oleh selisih tekanan.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta: `g = 9,80665 m/s²`, `P₀ = 101.325 Pa`, massa jenis cairan dari `LIQUIDS` di `core/physics/constants.js` (sama dengan modul statis; nilai minyak dan raksa menunggu pemeriksa fisika).
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Satu pipa bersama (kerangka `pipe.js`) untuk Dasar dan Menengah, adegan tangki terpisah untuk Lanjut. Titik air diintegrasikan dari `dx/dt = Q/A(x)` dengan jarak seragam menurut volume, sehingga kerapatan titik di bagian sempit menjadi jarang dan kecepatannya terlihat besar.
- B. Animasi garis bergerak dengan CSS dan kecepatan di-"karang": tidak jujur secara fisika. Ditolak.
- C. Satu adegan untuk ketiga tingkat: Torricelli dan pipa berbeda terlalu jauh. Ditolak.

## 7. Desain

### 7.1 Model
- Luas lingkaran `A = π d²/4`; debit `Q = A v`; kontinuitas `A₁ v₁ = A₂ v₂`.
- Bernoulli (mendatar): `P₂ = P₁ + ½ρ(v₁² − v₂²)`. Bila `P₂ ≤ 0` (mutlak), model tidak berlaku dan layar menyatakannya.
- Torricelli: `v = √(2 g h)`; tinggi lubang di atas lantai `y₀ = H − h`; waktu jatuh `t = √(2 y₀ / g)`; `R = v t = 2√(h (H − h))`; lintasan `turun = x² / (4 h)`.

### 7.2 Penggeser **[Saya]**
- Dasar: kecepatan di bagian lebar 0,2 sampai 2,0 m/s (langkah 0,1; awal 1,0), diameter bagian sempit 4 sampai 10 cm (langkah 1; awal 5). Diameter bagian lebar tetap 10 cm. Air tawar.
- Menengah: cairan, kecepatan di bagian lebar, diameter bagian sempit (rentang sama), tekanan ukur di bagian lebar 0 sampai 200 kPa (langkah 10; awal 100).
- Lanjut: cairan, tinggi cairan di tangki 0,5 sampai 2,0 m (langkah 0,1; awal 1,0), posisi lubang 10 sampai 90% kedalaman dari permukaan (langkah 5; awal 30).

### 7.3 Tampilan
`modules/fluid-dynamics/scenes/`: `pipe.js` (pipa dan titik air bersama), `continuity.js` (Dasar), `bernoulli.js` (Menengah), `jet.js` (Lanjut), `view.js` (gaya dan pemasangan SVG). Panjang pipa 8 m berskala sedangkan diameter diperbesar, dan itu ditulis di layar. Helper gambar umum dipindah ke `core/svg.js` dan dipakai juga oleh modul fluida statis.

### 7.4 Diserahkan ke pembuat
Warna, tata letak label, dan susunan teks `lesson`.
