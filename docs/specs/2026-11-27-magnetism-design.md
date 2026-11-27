# Physic: Modul Medan Magnet dan Induksi — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan ke medan magnet dan induksi" setelah modul Fisika Kuantum Awal; isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul kesepuluh di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Listrik statis (modul sebelumnya) membahas muatan diam. Modul ini membahas muatan yang bergerak dan perubahan medan magnet: gaya Lorentz, induksi Faraday, dan hukum Lenz. Ketiganya memakai ulang Newton (gerak melingkar, `F = m a`) dan kerja-energi, sehingga modul ini juga menjadi latihan menggabungkan modul-modul sebelumnya. **[Saya]**

Gagasan utama: gaya magnet pada muatan bergerak selalu tegak lurus kecepatannya sehingga tidak melakukan kerja dan hanya membelokkan; fluks magnet yang berubah menimbulkan GGL `ε = −N dΦ/dt`; dan arah GGL induksi selalu melawan perubahan penyebabnya (Lenz), yang merupakan kekekalan energi. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** gaya Lorentz pada partikel bermuatan dalam medan magnet seragam yang menembus bidang gambar. Elektron atau positron (massa sama, muatan berlawanan) bergerak melingkar: `r = m v / (|q| B)`, `T = 2π m / (|q| B)` (tidak bergantung kecepatan). Pelajar mengatur kecepatan dan `B`.
  - **Menengah:** induksi Faraday pada generator sederhana. Kumparan persegi (luas tetap 0,020 m²) berputar dalam medan seragam: `Φ = N B A cos ωt`, `ε = N B A ω sin ωt`. Pelajar mengatur `B`, jumlah lilitan `N`, dan frekuensi putar; grafik fluks dan GGL berjalan bersama kumparan yang berputar.
  - **Lanjut:** batang konduktor yang ditarik gaya tetap di atas rel dalam medan magnet: `ε = B l v`, `I = ε / R`, gaya magnet `F_m = B² l² v / R` melawan gerak (hukum Lenz), kecepatan mendekati kecepatan terminal `v_t = F R / (B² l²)` dengan tetapan waktu `τ = m R / (B² l²)`, dan pembukuan energi (usaha, energi kinetik, panas).
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Ketiganya beranimasi lewat jam simulasi bersama (Mulai, Jeda, Ulang), dihitung dari rumus tertutup; Dasar dan Menengah berjalan terus, Lanjut berhenti setelah 5 detik layar. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal
- Bukan medan magnet dari arus (hukum Biot-Savart, Ampère), bukan magnet permanen, bukan transformator, induktansi diri, atau arus bolak-balik dengan beban. **[Saya]**
- Bukan relativitas atau radiasi siklotron: Dasar dibatasi sampai 2% kecepatan cahaya. **[Saya]**
- Hanya gerak tegak lurus medan (lingkaran), bukan lintasan heliks. **[Saya]**
- Batang di Lanjut: tanpa gesekan mekanik, tanpa induktansi diri, hambatan hanya `R`, medan seragam di seluruh rel. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira medan magnet menambah kelajuan partikel. Teks dan layar menyatakan laju tetap dan energi kinetik tetap.
- Pelajar mengira GGL timbul karena fluks besar. Yang menimbulkan GGL adalah perubahan fluks; GGL nol saat fluks maksimum.
- Pelajar mengira hukum Lenz menambah energi. Gaya magnet melawan gerak, dan usaha penarik menjadi panas di hambatan.
- Animasi seolah real time padahal elektron mengitari dalam nanodetik. Layar menyebut faktor perlambatan.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Tidak ada konstanta fisika baru (pakai massa dan muatan elektron dari modul Listrik Statis). Positron: massa elektron, muatan `+e`.
- Parameter tetap (dinyatakan di halaman): luas kumparan 0,020 m²; batang 1,00 m dan 1,00 kg; medan magnet masuk ke bidang gambar.
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/magnetism.js` (lingkaran seragam, sinus, dan eksponensial untuk batang); adegan SVG menggambar hasilnya. Mudah diverifikasi.
- B. Integrasi numerik gerak partikel di medan sembarang: lebih umum tetapi tidak perlu dan lebih sulit diverifikasi. Ditolak.
- C. Magnet batang masuk-keluar kumparan: lebih dikenal tetapi memerlukan model medan magnet batang (tidak seragam) yang tidak punya rumus sederhana. Ditolak; generator berputar memberi hasil yang sama (fluks berubah) dengan rumus tertutup.

## 7. Desain

### 7.1 Model
- Gaya Lorentz untuk `v ⟂ B`: `F = |q| v B`, tegak lurus `v`. Pada medan masuk bidang, muatan positif berputar berlawanan arah jarum jam dan muatan negatif searah jarum jam.
- `|q| v B = m v² / r` memberi `r = m v / (|q| B)`; `T = 2π r / v = 2π m / (|q| B)`; `ω = |q| B / m`; energi kinetik `½ m v²` tetap.
- Fluks gandeng `N Φ = N B A cos θ`, `θ = ω t`; `ε = −d(NΦ)/dt = N B A ω sin ωt`; `ε_maks = N B A ω`, `ε_rms = ε_maks / √2`.
- Batang: `ε = B l v`, `I = ε / R`, `F_m = B I l = B² l² v / R`. Gerak: `m dv/dt = F − B² l² v / R` dari diam, jadi `v(t) = v_t (1 − e^(−t/τ))`, `x(t) = v_t [t − τ (1 − e^(−t/τ))]`, `v_t = F R / (B² l²)`, `τ = m R / (B² l²)`. Usaha `W = F x`, energi kinetik `½ m v²`, panas `Q = W − ½ m v² = ∫ I² R dt`.

### 7.2 Penggeser **[Saya]**
- Dasar: partikel (elektron, positron; awal elektron), kecepatan 2 sampai 6 × 10⁶ m/s (langkah 0,5; awal 4), `B` 2 sampai 6 mT (langkah 0,5; awal 3). Jari-jari lingkaran 1,9 sampai 17 mm digambar berskala (5 px per mm).
- Menengah: `B` 0,2 sampai 1,0 T (langkah 0,1; awal 0,5), `N` 10 sampai 200 lilitan (langkah 10; awal 50), frekuensi putar 0,5 sampai 2,0 Hz (langkah 0,25; awal 1,0). Frekuensi dikecilkan agar terlihat; listrik PLN berayun 50 Hz.
- Lanjut: `B` 0,5 sampai 2,0 T (langkah 0,25; awal 1,0), hambatan `R` 0,5 sampai 2,0 Ω (langkah 0,25; awal 1,0), gaya tarik `F` 1,0 sampai 4,0 N (langkah 0,5; awal 2,0). Awal: `v_t` = 2,0 m/s, `τ` = 1,0 s.

### 7.3 Tampilan
`modules/magnetism/scenes/`: `lorentz.js` (Dasar), `generator.js` (Menengah), `rod.js` (Lanjut), `view.js` (gaya, tanda medan). Fungsi hitung di `core/physics/magnetism.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`.

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
