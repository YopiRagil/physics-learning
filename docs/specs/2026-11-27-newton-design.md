# Physic: Modul Hukum Newton — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi memilih topik ("Hukum Newton, kerja dan energi") lalu menjawab "mulai" atas rancangan di percakapan. Tiga pertanyaan di rancangan itu tidak dijawab satu per satu, jadi dipakai usulan Claude: dua modul terpisah, urutan Newton lalu Energi, Lanjut energi memakai pegas.
Tanda: **[Yopi]** = diputuskan Yopi. **[Saya]** = pilihan Claude, boleh diubah.
Modul kelima di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Hukum Newton dan kerja-energi adalah prasyarat bagi hampir semua topik berikutnya, termasuk gelombang dan fisika kuantum. Modul ini membahas **Hukum Newton I, II, III**. Modul kerja dan energi menyusul sebagai modul terpisah. **[Yopi memilih topik; pemecahan Saya]**

Gagasan utama: percepatan ditentukan oleh **gaya total** (bukan gaya terbesar) dan massa, gaya selalu datang berpasangan, dan gesekan adalah gaya yang bisa menahan atau melawan gerak. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** balok didorong di lantai licin. Gaya, massa, dan kecepatan awal diatur. Hukum I (tanpa gaya total, kecepatan tetap), Hukum II `ΣF = m a`, dan Hukum III (gaya dorong pada balok dan gaya balok pada tangan sama besar, berlawanan arah).
  - **Menengah:** balok di bidang datar atau miring dengan gesekan statis dan kinetis, ditarik sejajar bidang. Diagram gaya (berat, normal, tarik, gesek). Balok bisa diam, naik, atau turun.
  - **Lanjut:** balok di meja dengan gesekan, ditarik beban yang menggantung lewat tali dan katrol. Percepatan dan tegangan tali diturunkan.
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Animasi memakai jam simulasi bersama (Mulai, Jeda, Ulang), posisi dihitung dari rumus (`s = v₀ t + ½ a t²`) dalam waktu nyata. Tanpa GSAP.

## 3. Non-goal
- Benda titik atau balok tegar, tanpa hambatan udara, tali dan katrol tak bermassa dan tanpa gesekan. Dinyatakan di halaman. **[Saya]**
- Tidak ada gerak melingkar, rotasi, atau tumbukan. **[Saya]**
- Gesekan memakai model Coulomb (`f ≤ μs N`, `f = μk N`), dengan μs dan μk sebagai masukan; tidak ada nilai bahan bawaan. **[Saya]**
- Di tingkat Lanjut, `μs = μk` (satu koefisien) agar tidak membingungkan. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar menyimpulkan "ada gerak berarti ada gaya total" atau "gaya terbesar menentukan arah". Hukum I harus terlihat nyata (F = 0 dan v₀ > 0: balok jalan terus).
- Pasangan aksi-reaksi digambar seolah bekerja pada benda yang sama dan saling meniadakan.
- Gesekan statis digambar sebagai nilai tetap `μs N`, padahal besarnya menyesuaikan gaya penarik sampai batas itu.
- Angka di layar tidak cocok dengan rumus yang ditampilkan.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta: `g = 9,80665 m/s²` (`STANDARD_GRAVITY`). Tidak ada nilai μ bawaan.
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup (`s = v₀ t + ½ a t²`) di `core/physics/newton.js`, adegan SVG yang menggambar hasilnya. Posisi tepat dan mudah diverifikasi.
- B. Integrasi numerik per langkah waktu: tidak perlu karena percepatan konstan. Ditolak.
- C. Satu adegan serbaguna untuk ketiga tingkat: Dasar dan Lanjut berbeda terlalu jauh. Ditolak.

## 7. Desain

### 7.1 Model
- `a = ΣF / m`; `v = v₀ + a t`; `s = v₀ t + ½ a t²`.
- Bidang miring sudut θ, sumbu searah lereng ke atas: `W∥ = m g sin θ`, `N = m g cos θ`, tarikan `F` sejajar lereng ke atas. `drive = F − W∥`. Jika `|drive| ≤ μs N` balok diam dan gesekan statis `f = −drive`. Jika tidak, balok meluncur ke arah `drive` dan `a = (drive − sgn(drive) μk N) / m`. Bila `μk > μs` dipakai `μk = μs` dan itu ditulis di layar.
- Dua benda bertali (meja dengan gesekan μ): bila `m₂ g > μ m₁ g`, `a = (m₂ g − μ m₁ g) / (m₁ + m₂)` dan `T = m₂ (g − a)` (sama dengan `m₁ (a + μ g)`); selain itu diam, `T = m₂ g`, `f = m₂ g`.

### 7.2 Penggeser **[Saya]**
- Dasar: gaya 0 sampai 40 N (langkah 1; awal 10), massa 1 sampai 10 kg (langkah 1; awal 2), kecepatan awal 0 sampai 3 m/s (langkah 0,5; awal 0).
- Menengah: massa 1 sampai 20 kg (awal 5), gaya tarik 0 sampai 100 N (langkah 5; awal 20), sudut bidang 0 sampai 40° (langkah 5; awal 20), μs 0,1 sampai 1,0 (langkah 0,05; awal 0,5), μk 0,05 sampai 1,0 (langkah 0,05; awal 0,35).
- Lanjut: m₁ 1 sampai 10 kg (awal 4), m₂ 1 sampai 10 kg (awal 2), μ 0 sampai 0,6 (langkah 0,05; awal 0,2).

### 7.3 Tampilan
`modules/newton/scenes/`: `push.js` (Dasar), `friction.js` (Menengah), `atwood.js` (Lanjut), `view.js` (gaya dan warna panah). Fungsi hitung di `core/physics/newton.js`. Pemasangan SVG bersama memakai `mountSvgRoot` di `core/svg.js`. Warna panah konsisten: gaya tarik kuning, berat merah muda, normal hijau, gesekan ungu, tegangan biru.

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
