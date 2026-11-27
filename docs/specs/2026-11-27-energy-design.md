# Physic: Modul Kerja dan Energi — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi menjawab "mulai" atas rancangan di percakapan (dua modul terpisah, Lanjut energi memakai pegas, urutan Newton lalu Energi, usulan Claude karena tiga pertanyaan tidak dijawab satu per satu).
Tanda: **[Yopi]** = diputuskan Yopi. **[Saya]** = pilihan Claude, boleh diubah.
Modul keenam di atas fondasi yang sudah ada. Pendahulu: `docs/specs/2026-11-27-newton-design.md`. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Kerja, energi kinetik, energi potensial, dan kekekalan energi adalah bahasa yang dipakai hampir semua topik fisika berikutnya, termasuk gelombang dan fisika kuantum. Modul ini membahasnya, dan tingkat Lanjut berakhir pada pegas (energi potensial parabola) yang menjadi jembatan ke osilator harmonik kuantum. **[Yopi memilih topik; pegas dan pemecahan Saya]**

Gagasan utama: energi tidak hilang, hanya berpindah bentuk; kerja adalah cara energi berpindah antar benda; dan teorema kerja-energi menghubungkan gaya dengan perubahan kecepatan. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** bola meluncur di bidang miring licin 30°. Energi potensial `Ep = m g h` berubah menjadi energi kinetik `Ek = ½ m v²`, jumlahnya tetap `m g h`. Kecepatan di dasar `√(2 g h)` tidak bergantung pada massa.
  - **Menengah:** kerja `W = F d cos θ`, gaya tarik pada sudut dengan gesekan di lantai kasar, dan teorema kerja-energi `W_total = ΔEk`. Batang kerja oleh gaya, kerja gesekan (negatif), dan energi kinetik bergerak seiring balok.
  - **Lanjut:** massa pada pegas tanpa gesekan, `Ep = ½ k x²`, pertukaran energi, periode `2π√(m/k)`, dan diagram energi terhadap posisi (parabola dan garis energi total).
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Animasi memakai jam simulasi bersama (Mulai, Jeda, Ulang); posisi dihitung dari rumus dalam waktu nyata. Tanpa GSAP.

## 3. Non-goal
- Tanpa hambatan udara, benda titik atau balok tegar, pegas tak bermassa dan memenuhi hukum Hooke. Dinyatakan di halaman. **[Saya]**
- Tidak ada daya, tumbukan, energi panas sebagai besaran terhitung, atau energi potensial selain gravitasi dekat permukaan dan pegas. **[Saya]**
- Gerak pegas: hanya posisi awal `x = A` dan kecepatan awal nol. **[Saya]**
- Menengah memakai satu koefisien gesekan μ (statis dan kinetis sama). **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira energi "hilang" saat ada gesekan, atau kerja selalu positif. Kerja gesekan harus terlihat negatif.
- Kerja oleh gaya tegak lurus perpindahan (berat, normal) dianggap nol tanpa penjelasan.
- Angka di layar tidak cocok dengan rumus, atau batang kerja tidak menjumlah ke batang energi kinetik.
- Pegas digambar seolah periode bergantung pada amplitudo.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta: `g = 9,80665 m/s²` (`STANDARD_GRAVITY`). Tidak ada nilai μ atau k bawaan.
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/energy.js` (`s = ½ a t²`, `x = A cos ω t`), adegan SVG menggambar hasilnya. Energi dihitung dari keadaan, jadi selalu konsisten.
- B. Integrasi numerik per langkah: tidak perlu karena percepatan konstan atau solusi tertutup tersedia. Ditolak.
- C. Satu adegan untuk ketiga tingkat: terlalu berbeda. Ditolak.

## 7. Desain

### 7.1 Model
- `Ek = ½ m v²`; `Ep = m g h` (acuan `h = 0` dituliskan di layar); `W = F d cos θ`; `Ep(pegas) = ½ k x²`.
- Bidang miring licin sudut θ tinggi h: `a = g sin θ`, panjang `h / sin θ`, `v_dasar = √(2 g h)`; `Ek(s) = m g s sin θ`, `Ep = m g h − Ek`.
- Balok ditarik gaya F pada sudut θ di atas horizontal, gesekan μ: `N = m g − F sin θ`, `f = μ N`, `a = (F cos θ − f) / m`. Bila `N ≤ 0` balok terangkat (model gagal, ditandai). Bila `F cos θ ≤ f` balok diam. `W_F = F cos θ · s`, `W_f = −f s`, `W_total = ΔEk = ½ m v²`.
- Pegas: `ω = √(k/m)`, `T = 2π/ω`, `E = ½ k A²`, `x = A cos ω t`, `v = −A ω sin ω t`.

### 7.2 Penggeser **[Saya]**
- Dasar: massa 1 sampai 10 kg (awal 2), tinggi 1 sampai 10 m (langkah 1; awal 5).
- Menengah: massa 2 sampai 20 kg (awal 5), gaya 0 sampai 60 N (langkah 5; awal 30), sudut 0 sampai 60° (langkah 5; awal 30), μ 0 sampai 0,5 (langkah 0,05; awal 0,2), jarak 1 sampai 8 m (langkah 1; awal 4).
- Lanjut: k 10 sampai 200 N/m (langkah 10; awal 50), massa 0,5 sampai 5 kg (langkah 0,5; awal 2), amplitudo 0,10 sampai 0,50 m (langkah 0,05; awal 0,30).

### 7.3 Tampilan
`modules/energy/scenes/`: `slide.js` (Dasar), `work.js` (Menengah), `spring.js` (Lanjut), `view.js` (gaya dan warna). Warna konsisten: energi potensial biru, energi kinetik oranye, kerja gaya kuning, gesekan ungu. Fungsi hitung di `core/physics/energy.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`.

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
