# Physic: Modul Gerak Lurus — Desain

Tanggal: 2026-12-17. Pemilik: Yopi. Status: Yopi memilih "nomor 1" dari jalur belajar (gerak lurus) dan memerintahkan pengerjaan. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah; tingkat Lanjut (kejar-kejaran) saya pilih sendiri karena Yopi tidak menyebutnya.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gerak lurus adalah pondasi paling dasar mekanika: gerak parabola, hukum Newton, energi, dan momentum semuanya memakainya, tetapi belum ada modul yang mengajarkannya. Modul ini mengisi lubang itu dan menjadi nomor 1 di jalur belajar (`src/core/curriculum.ts`). **[Saya]**

Gagasan utama: gerak digambarkan dengan posisi, kecepatan, dan percepatan terhadap waktu; kecepatan adalah kemiringan grafik posisi, dan perpindahan adalah luas di bawah grafik kecepatan; jarak tempuh dan perpindahan tidak selalu sama. **[Saya]**

## 2. Tujuan
- Tiga tingkat pada satu halaman, semuanya beranimasi lewat jam simulasi bersama (Mulai, Jeda, Ulang), dihitung dari rumus tertutup, dan berhenti saat adegan selesai:
  - **Dasar:** **gerak lurus beraturan (GLB).** Sebuah mobil bergerak di lintasan bergaris ukur. Pelajar mengatur kecepatan (boleh negatif, artinya ke kiri) dan posisi awal; layar menunjukkan mobil, jejak posisi tiap detik, dan grafik posisi terhadap waktu yang terbentuk (garis lurus). **[Saya]**
  - **Menengah:** **gerak lurus berubah beraturan (GLBB).** Pelajar mengatur percepatan dan kecepatan awal; layar menunjukkan mobil, grafik posisi (parabola) dan kecepatan (garis lurus) terhadap waktu, percepatan sebagai angka tetap (tanpa grafik a–t), luas di bawah grafik kecepatan sebagai perpindahan (hijau positif, merah negatif), serta titik balik bila percepatan berlawanan dengan kecepatan awal. **[Saya]**
  - **Lanjut:** **kejar-kejaran.** Mobil A bergerak dengan kecepatan tetap mengejar mobil B yang berada di depannya dan bergerak dengan percepatan. Pelajar mengatur jarak awal, kecepatan A, serta kecepatan awal dan percepatan B; layar menunjukkan kedua mobil, kedua kurva posisi, dan titik-titik pertemuan (0, 1, atau 2). **[Saya]**
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan dan contoh angka dari simulasi.

## 3. Non-goal **[Saya]**
- Bukan gerak dua atau tiga dimensi (lihat modul Gerak Parabola), bukan gerak jatuh bebas dengan hambatan udara, bukan kalkulus formal (turunan dan integral hanya disebut sebagai kemiringan dan luas), bukan gerak relatif antar kerangka acuan.
- Benda dianggap titik (ukuran mobil tidak berarti), percepatan konstan pada tiap adegan.

## 4. Anti-goal **[Saya]**
- Pelajar mengira kecepatan dan laju sama, atau jarak dan perpindahan sama. Layar menampilkan keduanya bila gerak berbalik arah.
- Pelajar mengira percepatan negatif selalu berarti memperlambat. Teks menyebut bahwa memperlambat hanya bila percepatan berlawanan arah dengan kecepatan.
- Pelajar mengira kecepatan nol berarti percepatan nol (titik balik).
- Pelajar mengira grafik posisi adalah lintasan benda. Teks menyebut bahwa mobil tetap bergerak lurus di jalannya, grafik hanya menggambar posisinya terhadap waktu.
- Pelajar mengira dua mobil yang bertemu pasti hanya bertemu sekali. Lanjut menunjukkan kasus dua pertemuan dan tanpa pertemuan.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`).
- Tidak ada konstanta fisika baru. Rilis publik menunggu pemeriksa fisika (`reviewed: false`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/kinematics.ts` (x = x₀ + v t, x = x₀ + v₀t + ½at², titik balik, jarak tempuh, akar persamaan pertemuan); adegan SVG menggambar posisi pada waktu t.
- B. Integrasi numerik langkah demi langkah: tidak perlu untuk percepatan konstan dan menambah galat. Ditolak.
- C. Hanya grafik tanpa mobil: kurang intuitif bagi pemula. Ditolak.

## 7. Desain

### 7.1 Model
- GLB: `x(t) = x₀ + v t`, `v` konstan.
- GLBB: `v(t) = v₀ + a t`, `x(t) = x₀ + v₀ t + ½ a t²` (x₀ = 0 pada Menengah). Titik balik di `t* = −v₀ / a` bila `v₀ a < 0`. Jarak tempuh sampai t: |x(t*)| + |x(t) − x(t*)| bila t > t*, selain itu |x(t)|. Perpindahan = x(t) − x₀ = luas bertanda di bawah grafik v–t.
- Kejar-kejaran: A di x = 0 dengan kecepatan `v_A` tetap; B di x = d (d > 0) dengan kecepatan awal `v_B0 ≥ 0` dan percepatan `a_B ≥ 0` searah. Selisih posisi `g(t) = d + (v_B0 − v_A) t + ½ a_B t²`. Bertemu bila `g(t) = 0`, t > 0. Bila `a_B = 0`: bertemu sekali pada `t = d / (v_A − v_B0)` bila `v_A > v_B0`. Bila `a_B > 0`: dengan `p = v_A − v_B0`, akar `t = (p ± √(p² − 2 a_B d)) / a_B` bila `p > 0` dan diskriminan ≥ 0; dua akar berarti A menyusul lalu B menyusul balik; diskriminan nol berarti hanya bersinggungan (A tepat menyentuh B lalu tertinggal).

### 7.2 Penggeser **[Saya]**
- Dasar: kecepatan −8 sampai 8 m/s (langkah 1; awal 3), posisi awal −20 sampai 20 m (langkah 5; awal −15). Durasi 10 s.
- Menengah: percepatan −4 sampai 4 m/s² (langkah 0,5; awal 2), kecepatan awal −10 sampai 10 m/s (langkah 1; awal 2). Durasi 8 s.
- Lanjut: jarak awal d 20 sampai 200 m (langkah 20; awal 100), kecepatan A 5 sampai 30 m/s (langkah 1; awal 20), kecepatan awal B 0 sampai 20 m/s (langkah 1; awal 5), percepatan B 0 sampai 2 m/s² (langkah 0,5; awal 1). Durasi menyesuaikan: 1,3 kali waktu pertemuan terakhir dibulatkan ke genap (minimal 10 s, tanpa batas atas; pertemuan terakhir bisa sampai sekitar 200 s), atau 20 s bila tidak bertemu. Dengan nilai awal, A dan B bertemu dua kali (t = 10 s dan 20 s) dan durasinya 26 s. Bila durasi lebih dari 20 s, animasi dipercepat supaya selesai dalam sekitar 20 detik nyata dan layar menyebutnya; waktu yang tampil tetap detik simulasi.

### 7.3 Tampilan
`src/modules/linear-motion/scenes/`: `view.ts` (gaya, warna, penggaris dan mobil, grafik kecil), `uniform.ts` (Dasar), `accelerated.ts` (Menengah), `chase.ts` (Lanjut). Fungsi hitung di `src/core/physics/kinematics.ts`. Id modul: `linear-motion`. Skala lintasan dan grafik menyesuaikan jangkauan gerak tiap kombinasi.

### 7.4 Diserahkan ke pembuat
Tata letak label, warna, bentuk gambar mobil, dan susunan teks `lesson`.
