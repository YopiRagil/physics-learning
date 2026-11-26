# Physic: Modul Fluida Statis — Desain

Tanggal: 2026-11-26. Pemilik: Yopi. Status: disetujui lewat "Ya kerjakan sekarang" atas usulan di percakapan (topik A, peristiwa bak air, tanpa GSAP).
Tanda: **[Yopi]** = diputuskan Yopi. **[Saya]** = pilihan Claude, boleh diubah.
Modul ketiga di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Yopi meminta teori **fluida**. Topik ini terlalu luas untuk satu modul, jadi dipecah per topik seperti gravitasi dan parabola. Modul ini membahas **fluida statis** (fluida diam). Fluida dinamis (kontinuitas, Bernoulli) menjadi modul terpisah nanti. **[Yopi memilih usulan A; pemecahan Saya]**

Gagasan utama: benda terapung, melayang, atau tenggelam karena **perbandingan massa jenis**, dan gaya apung muncul karena **tekanan cairan bertambah dengan kedalaman**. **[Saya]**

## 2. Tujuan
- Peristiwa konkret: bak air dengan benda yang dicelupkan. **[Yopi, lewat persetujuan usulan]**
- Tiga tingkat pada satu halaman, seperti modul lain:
  - **Dasar:** terapung, melayang, atau tenggelam. Pelajar mengatur jenis cairan dan massa jenis benda, dan melihat benda serta panah gaya berat dan gaya apung.
  - **Menengah:** tekanan hidrostatis `P = P₀ + ρ g h` dan hukum Pascal. Pelajar mengatur cairan, kedalaman titik ukur, dan gaya pada piston di atas cairan.
  - **Lanjut:** asal gaya apung dari selisih tekanan pada sisi atas dan bawah kubus (penurunan hukum Archimedes), dan percepatan sesaat benda saat dilepas.
- Penjelasan rinci dan bertahap per tingkat, dengan rumus dan penurunan (`lesson`, seperti gerak parabola).
- Offline penuh, tanpa CDN. Tanpa dependensi baru. **GSAP tidak dipakai** karena semua adegan statis (keadaan setimbang), tanpa alur waktu. **[Yopi, lewat persetujuan usulan]**

## 3. Non-goal
- Bukan fluida dinamis: tidak ada aliran, viskositas, Bernoulli, atau tegangan permukaan. **[Saya]**
- Tidak ada simulasi gerak benda menuju keseimbangan (tidak ada hambatan cairan atau osilasi). Adegan menampilkan **keadaan setimbang**; perpindahan visualnya memakai transisi CSS dan tidak mengklaim lintasan fisika. **[Saya]**
- Tidak ada benda berbentuk lain (kapal, bola): hanya kubus. Stabilitas terapung (pusat apung) tidak dibahas. **[Saya]**
- Tidak ada perubahan tinggi permukaan akibat benda yang dicelupkan (tangki dianggap cukup lebar). Dinyatakan di halaman. **[Saya]**
- Tidak ada suhu atau kompresibilitas: massa jenis cairan tetap pada nilai rujukan. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira benda melayang karena "ringan" atau "berat" saja. Yang menentukan adalah perbandingan massa jenis, bukan massa.
- Angka di layar tidak cocok dengan rumus yang ditampilkan.
- Tingkat Dasar penuh rumus; tingkat Lanjut terlalu sederhana bagi mahasiswa.
- Gerak yang tampak "hidup" tetapi menyiratkan fisika yang tidak dihitung (misalnya benda berosilasi tanpa dasar).

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, ES modules + Web Components, tanpa build step, teks pelajar Bahasa Indonesia, kode dan komentar bahasa Inggris, satuan SI dengan satuan tampil, tanpa data pribadi.
- Tanpa unit test otomatis. Verifikasi manual dengan tabel nilai acuan di `docs/release-checklist.md`.
- Konstanta bersumber (dicatat di `core/physics/constants.js`):
  - Percepatan gravitasi standar `g = 9,80665 m/s²` (nilai konvensional eksak, CGPM 1901; tercantum di daftar nilai terpilih NIST). **[Saya]**
  - Tekanan atmosfer standar `P₀ = 101.325 Pa` (CGPM 1954). **[Saya]**
  - Massa jenis cairan pada ±20 °C: air 998,2 kg/m³; air laut 1025 kg/m³ (rata-rata permukaan, 35 PSU, 15 °C); minyak zaitun 910 kg/m³ (rentang sumber 909–920); raksa 13.546 kg/m³ (rentang sumber 13.534–13.550). Nilai minyak dan raksa dibulatkan dari rentang itu dan **harus dikonfirmasi pemeriksa fisika**. **[Saya, belum diperiksa]**
  - Contoh massa jenis bahan di teks (kira-kira): es 917, aluminium 2700, besi 7870 kg/m³ (tabel massa jenis umum, CRC Handbook). **[Saya, belum diperiksa]**
- Rilis publik tetap diblokir sampai pemeriksa fisika dinamai Yopi dan teks bertanda diperiksa (`reviewed: true`).
- Terbaca di lebar 375 px.

## 6. Pendekatan yang dipertimbangkan
**Gerak benda.** **[Saya memilih A]**
- A. Adegan statis (keadaan setimbang) dengan transisi CSS saat slider berubah. Jujur secara fisika dan paling sederhana. Dipilih.
- B. Simulasi dinamis dengan redaman buatan agar benda "menetap". Terlihat hidup tetapi redaman itu bukan bagian rumus yang diajarkan. Ditolak.
- C. Animasi skrip "jatuh lalu menetap" dengan GSAP. Sama masalahnya dengan B. Ditolak.

**Tekanan dan Pascal di Menengah.** **[Saya memilih A]**
- A. Satu bak dengan piston di atas cairan: tekanan di titik ukur = bagian piston (`F/A`, sama di semua kedalaman) + bagian kedalaman (`ρ g h`), ditampilkan sebagai batang bertumpuk dan grafik tekanan terhadap kedalaman. Pascal terlihat langsung.
- B. Dongkrak hidrolik dua piston: Pascal jelas, tetapi tekanan terhadap kedalaman hilang dari adegan. Ditolak untuk tingkat ini.

**Penurunan Archimedes di Lanjut.** **[Saya memilih A]**
- A. Kubus terbenam penuh dengan gaya pada sisi atas dan bawah, lalu gaya apung sebagai selisih. Tekanan atmosfer `P₀` terlihat saling meniadakan.
- B. Hanya menyatakan `F_A = ρ g V` tanpa asal. Ditolak: tidak menjelaskan mengapa.

## 7. Desain

### 7.1 Model fisika **[Saya]**
Kubus bersisi `L` bervolume `V = L³` dan massa jenis `ρ_b` di cairan bermassa jenis `ρ_f`, di medan `g` dan tekanan atmosfer `P₀`.
- Tekanan pada kedalaman `h`: `P = P₀ + ρ_f g h`; tekanan ukur `ρ_f g h`.
- Hukum Pascal: tambahan tekanan `ΔP = F/A` pada piston diteruskan sama besar ke seluruh cairan: `P = P₀ + F/A + ρ_f g h`.
- Gaya berat `W = ρ_b V g`. Gaya apung `F_A = ρ_f V_tercelup g`.
- Keadaan: `ρ_b < ρ_f` terapung dengan fraksi tercelup `ρ_b/ρ_f`; `ρ_b ≈ ρ_f` melayang (selisih kurang dari 0,5%); `ρ_b > ρ_f` tenggelam, dengan gaya normal dasar `N = W − F_A`.
- Kubus terbenam penuh dengan sisi atas di kedalaman `h`: `F_atas = (P₀ + ρ_f g h) L²` (ke bawah), `F_bawah = (P₀ + ρ_f g (h + L)) L²` (ke atas), `F_A = F_bawah − F_atas = ρ_f g L³`. Gaya pada sisi samping saling meniadakan.
- Percepatan sesaat saat dilepas (positif ke atas, tanpa hambatan): `a = (F_A − W)/m = g (ρ_f − ρ_b)/ρ_b`, tidak bergantung pada ukuran benda.

### 7.2 Tampilan
Tiga adegan SVG statis di panggung bersama (`animated: false`), file di `modules/fluid-statics/scenes/`: `float.js` (Dasar), `pressure.js` (Menengah), `cube-forces.js` (Lanjut). Fungsi gambar bersama di `view.js`. Fungsi hitung di `core/physics/fluid.js`. Transisi CSS pada posisi benda dan batang, dimatikan bila `prefers-reduced-motion`.

### 7.3 Penggeser per tingkat
- Dasar: cairan (air, air laut, minyak zaitun, raksa), massa jenis benda 100 sampai 14.000 kg/m³ (langkah 10, awal 600).
- Menengah: cairan, kedalaman titik ukur 0 sampai 10 m (langkah 0,5, awal 4), gaya piston 0 sampai 1000 N (langkah 50, awal 200 agar pita Pascal langsung terlihat). Luas piston tetap 0,010 m² (100 cm²).
- Lanjut: cairan, massa jenis benda (sama dengan Dasar), sisi kubus 10 sampai 50 cm (langkah 5, awal 30), kedalaman sisi atas 0 sampai 1,0 m (langkah 0,1, awal 0,5). Kedalaman cairan tetap 2,0 m.

### 7.4 Yang diserahkan ke pembuat
Warna cairan, tata letak panah, dan susunan teks `lesson`, selama sesuai tujuan dan anti-goal di atas.
