# Physic: Modul Momentum dan Tumbukan — Desain

Tanggal: 2026-12-04. Pemilik: Yopi. Status: Yopi memilih "Ya, mulai momentum" atas rekomendasi modul berikutnya, lalu meminta agar tumbukan **disimulasikan dengan sudut**: berapa sudut masuk dan berapa sudut hasil tumbukan. Isi modulnya selain itu adalah usulan Claude (tanda **[Saya]**), boleh diubah. Tanda **[Yopi]** = diminta Yopi.
Modul kedua belas di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md` (berkas lokal).

## 1. Maksud dan alasan
Momentum dan tumbukan melengkapi modul Hukum Newton dan Kerja dan Energi: kekekalan momentum adalah akibat hukum ketiga Newton, dan energi kinetik yang hilang pada tumbukan tidak lenting menghubungkan keduanya. Topik ini juga umum di kurikulum SMA. **[Saya]**

Gagasan utama: momentum total kekal bila tidak ada gaya luar; energi kinetik hanya kekal pada tumbukan lenting; pada tumbukan di bidang, gaya hanya bekerja sepanjang garis penghubung pusat, sehingga arah hasil tumbukan ditentukan oleh **sudut kontak**; dan impuls sama dengan perubahan momentum (gaya rata-rata = impuls ÷ lama tumbukan). **[Saya]**

## 2. Tujuan
- Tiga tingkat pada satu halaman:
  - **Dasar:** tumbukan satu garis (satu dimensi) pada rel licin, dua jenis: **menyatu** (tidak lenting sama sekali) dan **memantul** (lenting sempurna). Pelajar mengatur massa kedua benda, kecepatan benda 1 dan kecepatan benda 2. Bar momentum menunjukkan total yang tetap, bar energi kinetik menunjukkan apa yang hilang. **[Saya]**
  - **Menengah:** tumbukan dua bola (cakram) di bidang, seperti biliar. Bola 2 diam, bola 1 datang dari kiri. Pelajar mengatur **sudut kontak φ** (sudut antara arah gerak bola 1 dan garis penghubung pusat saat bersentuhan; ekuivalen dengan seberapa "tipis" bola 1 mengenai bola 2), massa kedua bola, kelajuan, dan koefisien kelentingan e. Layar menunjukkan **kelajuan dan sudut arah tiap bola sesudah tumbukan**, sudut di antara kedua bola, dan momentum total. **[Yopi: sudut masuk dan sudut hasil; Saya: bentuk adegannya]**
  - **Lanjut:** bola menumbuk lantai licin dengan **sudut datang θ** (diukur dari garis tegak lurus lantai), koefisien kelentingan e, dan lama kontak Δt. Layar menunjukkan **sudut pantul**, kelajuan sesudah, impuls, gaya rata-rata dan gaya puncak (pulsa setengah sinus), dan energi yang hilang. **[Yopi: sudut masuk dan sudut hasil; Saya: bentuk adegannya]**
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Ketiganya beranimasi lewat jam simulasi bersama (Mulai, Jeda, Ulang), dihitung dari rumus tertutup, dan berhenti saat adegan selesai. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal **[Saya]**
- Bukan rotasi dan momentum sudut (bola dianggap licin dan tidak berputar), bukan gesekan pada tumbukan, bukan tumbukan tiga benda atau lebih.
- Di Menengah, bola 2 selalu diam dan hanya satu sudut kontak per tumbukan (tumbukan sentral di bidang); kedua bola tidak berputar dan tidak ada gesekan.
- Lanjut hanya satu bola dan satu lantai kaku licin: tanpa gravitasi selama gerak, tanpa putaran bola, dan bukan alat untuk menilai keselamatan (angka percepatan bukan batas aman manusia).

## 4. Anti-goal **[Saya]**
- Pelajar mengira momentum adalah skalar, atau bahwa tumbukan "memantul" berarti energi kekal. Teks dan layar membedakan kekekalan momentum (selalu) dari kekekalan energi kinetik (hanya lenting).
- Pelajar mengira bola 2 bergerak ke arah yang sama dengan bola 1 pada tumbukan miring. Layar menunjukkan bola 2 selalu bergerak sepanjang garis penghubung pusat.
- Pelajar mengira sudut pantul selalu sama dengan sudut datang. Layar menunjukkan bahwa itu hanya benar untuk e = 1; untuk e < 1 sudut pantul lebih besar.
- Sudut dibaca dari acuan yang tidak jelas. Layar dan teks menyebut acuannya (arah gerak awal di Menengah; garis tegak lurus lantai di Lanjut) dan arah positifnya.
- Gerak tampak real time padahal diperlambat. Layar menyebut faktor perlambatan di Lanjut.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi. Tanpa unit test otomatis; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Tidak ada konstanta fisika baru (g standar 9,80665 m/s² dari `constants.ts` dipakai untuk menyatakan percepatan dalam g).
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/momentum.ts` (tumbukan satu garis, tumbukan cakram licin di bidang lewat impuls sepanjang normal, pantulan pada lantai licin); adegan SVG menggambar hasilnya dengan gerak lurus sebelum dan sesudah tumbukan.
- B. Simulasi numerik banyak bola dengan deteksi tumbukan: lebih umum tetapi tidak perlu untuk tujuan di atas dan sulit diverifikasi. Ditolak.
- C. Tumbukan dengan gesekan dan rotasi: lebih realistis (biliar sebenarnya) tetapi jauh lebih rumit dan membuat sudut hasil bergantung pada banyak parameter tambahan. Ditolak; dinyatakan sebagai batas model.

## 7. Desain

### 7.1 Model
- Momentum `p = m v` (vektor). Tumbukan satu garis dengan koefisien kelentingan `e` (0 = menyatu, 1 = lenting sempurna): `v₁′ = ((m₁ − e m₂) v₁ + (1 + e) m₂ v₂) / (m₁ + m₂)`, `v₂′ = ((m₂ − e m₁) v₂ + (1 + e) m₁ v₁) / (m₁ + m₂)`; energi kinetik yang hilang `½ μ (1 − e²)(v₁ − v₂)²` dengan `μ = m₁ m₂ / (m₁ + m₂)`.
- Dua cakram licin di bidang, bola 2 diam, bola 1 bergerak sepanjang +x dengan kelajuan `v`. Pada saat bersentuhan, garis penghubung pusat (dari bola 1 ke bola 2) membentuk sudut `φ` dengan +x (0 ≤ φ < 90°), satuan vektornya `n = (cos φ, sin φ)`. Gaya hanya sepanjang `n`, sehingga komponen kecepatan tegak lurus `n` tidak berubah. Impuls `J = μ (1 + e) v cos φ`; `v₂′ = (J / m₂) n` (bola 2 bergerak tepat sepanjang `n`, dengan sudut arah `φ`, kelajuan `(m₁ / (m₁ + m₂)) (1 + e) v cos φ`); `v₁′ = v x̂ − (J / m₁) n`. Sudut arah diukur dari +x, positif berlawanan arah jarum jam. Bila `m₁ = m₂` dan `e = 1`, kedua kecepatan akhir saling tegak lurus.
- Lantai licin: komponen tegak lurus lantai berbalik dan dikali `e`, komponen sejajar tetap. Dengan sudut datang `θ` (dari garis tegak lurus) dan kelajuan `v`: `v_t = v sin θ` tetap, `v_n′ = e v cos θ`; sudut pantul `θ′ = arctan(tan θ / e)` (90° untuk e = 0); kelajuan sesudah `v √(sin²θ + e² cos²θ)`; impuls `Δp = m v cos θ (1 + e)`, gaya rata-rata `F = Δp / Δt`; pulsa setengah sinus `F(t) = F_maks sin(π t / Δt)` memberi `F_maks = (π / 2) F`. Energi hilang `½ m v² cos²θ (1 − e²)`.

### 7.2 Penggeser **[Saya]**
- Dasar: jenis (menyatu, memantul; awal menyatu), `m₁` 0,5 sampai 5 kg (langkah 0,5; awal 2), `m₂` 0,5 sampai 5 kg (langkah 0,5; awal 3), `v₁` 1 sampai 6 m/s (langkah 0,5; awal 4), `v₂` −4 sampai 0 m/s (langkah 0,5; awal 0). Rentang `v₂` menjamin kedua benda pasti bertumbukan (benda 1 selalu lebih cepat ke kanan).
- Menengah: `m₁` dan `m₂` 0,5 sampai 5 kg (langkah 0,5; awal 2 dan 2), kelajuan `v` 1 sampai 6 m/s (langkah 0,5; awal 4), sudut kontak `φ` 0 sampai 80° (langkah 5; awal 30), `e` 0 sampai 1 (langkah 0,1; awal 1,0). Dengan awal ini: massa sama, lenting sempurna, sehingga sudut di antara kedua bola 90°.
- Lanjut: massa bola 0,1 sampai 1,0 kg (langkah 0,1; awal 0,5), kelajuan 5 sampai 30 m/s (langkah 1; awal 15), sudut datang 0 sampai 80° (langkah 5; awal 40), `e` 0 sampai 1 (langkah 0,1; awal 0,8), lama kontak 2 sampai 30 ms (langkah 1; awal 8).

### 7.3 Tampilan
`src/modules/momentum/scenes/`: `view.ts` (gaya dan warna bersama), `collision.ts` (adegan Dasar), `billiard.ts` (adegan Menengah), `bounce.ts` (adegan Lanjut). Fungsi hitung di `src/core/physics/momentum.ts`. Pemasangan SVG memakai `mountSvgRoot` di `src/core/svg.ts`.

### 7.4 Diserahkan ke pembuat
Tata letak label, panjang panah, dan susunan teks `lesson`.
