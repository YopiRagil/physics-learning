# Physic: Modul Gelombang — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi menjawab "Ya lanjutkan" atas tawaran modul Gelombang di akhir modul kerja dan energi; isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul ketujuh di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gelombang adalah prasyarat terpenting menuju fisika kuantum (superposisi, fase, interferensi, difraksi). Modul ini membahas gelombang mekanik sederhana lalu berakhir pada percobaan celah ganda Young, bentuk klasik dari percobaan yang nanti dipakai untuk memperkenalkan dualisme gelombang-partikel. **[Saya]**

Gagasan utama: gelombang membawa energi tanpa memindahkan materi, `v = λ f` berlaku untuk semua gelombang, gelombang yang bertemu dijumlahkan menurut beda fasenya, dan pola terang-gelap adalah akibat penjumlahan itu. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** gelombang transversal berjalan pada tali. Amplitudo, frekuensi, dan panjang gelombang diatur; cepat rambat `v = λ f` terhitung. Butiran pada tali hanya naik turun, sedangkan puncak gelombang bergerak.
  - **Menengah:** superposisi dua gelombang yang sama frekuensi dan panjang gelombangnya dengan amplitudo `A₁`, `A₂` dan beda fase `φ`. Dua gelombang dan jumlahnya digambar bertumpuk, dengan amplitudo hasil `√(A₁² + A₂² + 2 A₁ A₂ cos φ)` dan jenis interferensinya (konstruktif, destruktif, sebagian).
  - **Lanjut:** percobaan celah ganda Young dengan difraksi celah tunggal: `I = I₀ cos²(π d sin θ / λ) · (sin α / α)²`, jarak antar pita terang `λ L / d`, pita hilang (missing order), dan warna sesuai panjang gelombang.
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Animasi (Dasar dan Menengah) memakai jam simulasi bersama (Mulai, Jeda, Ulang), posisi dihitung dari rumus dalam waktu nyata. Lanjut adalah adegan statis. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal
- Bukan bunyi, cahaya polarisasi, efek Doppler, gelombang berdiri, atau pemantulan dan pembiasan. Bunyi dan cahaya hanya disebut sebagai contoh. **[Saya]**
- Gelombang sinus ideal tanpa redaman. Celah ganda dihitung untuk cahaya monokromatik koheren dan layar jauh (difraksi Fraunhofer); dinyatakan di halaman. **[Saya]**
- Tidak ada percobaan elektron atau fisika kuantum; hanya satu paragraf pengantar yang menyebut hubungannya. **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira materi ikut berjalan bersama gelombang.
- Pelajar mengira dua gelombang yang bertemu saling "menghancurkan" atau berhenti. Setelah bertemu, masing-masing lanjut; hanya jumlah simpangan di titik pertemuan yang berubah.
- Pola celah ganda tampil tanpa menyebut bahwa bentuk akhirnya hasil kali interferensi dan difraksi.
- Warna cahaya tampil seolah akurat. Warna dihitung dari perkiraan panjang gelombang ke RGB dan ditulis sebagai perkiraan.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Tidak ada konstanta fisika baru (cepat rambat gelombang adalah masukan `λ f`).
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/waves.js`; adegan SVG menggambar hasilnya tiap bingkai. Posisi tepat dan mudah diverifikasi.
- B. Canvas 2D untuk pola interferensi dua dimensi: lebih indah tetapi jauh lebih berat dan tidak perlu untuk tujuan di atas (intensitas satu dimensi di layar sudah memuat fisikanya). Ditolak.
- C. Gelombang berdiri dan bunyi dalam modul yang sama: terlalu luas. Ditunda ke modul lain. Ditolak.

## 7. Desain

### 7.1 Model
- `v = λ f`, `T = 1/f`, `k = 2π/λ`, `ω = 2π f`, `y(x, t) = A sin(k x − ω t + φ)`.
- Dua gelombang `A₁ sin(k x − ω t)` dan `A₂ sin(k x − ω t + φ)` berjumlah gelombang beramplitudo `A = √(A₁² + A₂² + 2 A₁ A₂ cos φ)`.
- Celah ganda dengan jarak antar celah `d`, lebar celah `a`, panjang gelombang `λ`, jarak layar `L`, posisi `y` di layar: `sin θ = y / √(y² + L²)`, `β = π d sin θ / λ`, `α = π a sin θ / λ`, `I / I₀ = cos² β · (sin α / α)²`. Jarak antar pita terang (sudut kecil) `λ L / d`; minimum difraksi pertama di `y = λ L / a`; pita ke-m hilang bila `m = d / a` bilangan bulat.

### 7.2 Penggeser **[Saya]**
- Dasar: amplitudo 0,1 sampai 1,0 m (langkah 0,1; awal 0,5), frekuensi 0,5 sampai 3,0 Hz (langkah 0,1; awal 1,0), panjang gelombang 0,5 sampai 3,0 m (langkah 0,1; awal 2,0).
- Menengah: A₁ dan A₂ masing-masing 0,1 sampai 1,0 m (langkah 0,1; awal 0,5), beda fase 0 sampai 360° (langkah 15; awal 90). Frekuensi 1,0 Hz dan panjang gelombang 2,0 m tetap.
- Lanjut: panjang gelombang 400 sampai 700 nm (langkah 10; awal 550), jarak antar celah 0,15 sampai 0,50 mm (langkah 0,05; awal 0,20; minimum 0,15 agar d selalu lebih besar daripada lebar celah maksimum 0,10 mm, supaya celah tidak bertumpuk), lebar celah 0,02 sampai 0,10 mm (langkah 0,01; awal 0,05), jarak layar 1,0 sampai 3,0 m (langkah 0,5; awal 2,0). Jendela layar tetap ±30 mm.

### 7.3 Tampilan
`modules/waves/scenes/`: `travelling.js` (Dasar), `superposition.js` (Menengah), `double-slit.js` (Lanjut), `view.js` (gaya, warna, perkiraan warna cahaya). Fungsi hitung di `core/physics/waves.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`.

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
