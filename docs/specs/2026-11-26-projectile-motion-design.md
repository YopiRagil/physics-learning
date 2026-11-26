# Physic: Modul Gerak Parabola (Tendangan Bola) — Desain

Tanggal: 2026-11-26. Pemilik: Yopi. Status: menunggu persetujuan.
Tanda: **[Yopi]** = diputuskan Yopi. **[Saya]** = pilihan Claude, belum disetujui sebagai keputusan, boleh diubah.
Dokumen ini menambah modul kedua di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul **Gerak Parabola** untuk pelajar SMP sampai mahasiswa. Yopi ingin pengguna **mudah membayangkan peristiwanya** sehingga bisa terimajinasikan, dengan penjelasan yang rinci dan animasi dari tiga sudut pandang: **vertikal, horizontal, dan gabungan keduanya**. **[Yopi]**

Peristiwa yang divisualkan adalah **tendangan bola**. **[Yopi]**

Gagasan utama yang harus tertangkap pelajar: gerak horizontal dan gerak vertikal berjalan **sendiri-sendiri (independen)**, dan parabola adalah hasil penggabungannya. **[Saya]**

## 2. Tujuan
- Pelajar mengatur sudut tendangan dan kecepatan awal, lalu melihat bola terbang dalam peristiwa yang konkret (lapangan, pemain, bola). **[Yopi, bentuk konkretnya Saya]**
- Tiga sudut pandang animasi: vertikal, horizontal, gabungan. **[Yopi]**
- Penjelasan yang rinci, bertahap, dengan rumus dan penurunannya sesuai tingkat. **[Yopi]**
- Satu halaman dengan tiga tingkat (Dasar, Menengah, Lanjut), sama seperti modul gravitasi. **[Yopi, lewat spec fondasi]**
- Animasi lebih baik dengan **GSAP**. **[Yopi]**
- Tetap offline penuh, tanpa CDN. **[Yopi, lewat spec fondasi]**

## 3. Non-goal
- Bukan permainan: tidak ada skor, level, atau target yang harus dikenai. **[Saya]**
- Tidak ada hambatan udara, spin, atau angin. Bola sungguhan melambat karena hambatan udara, dan model ini mengabaikannya. Hal ini harus dinyatakan jelas di halaman. **[Saya]**
- Bukan simulator gerak umum (physics engine). Hanya gerak parabola ideal. **[Saya]**
- Modul fisika lain tidak dibuat di sini.

## 4. Anti-goal (dianggap gagal walau secara teknis jalan) **[Saya]**
- Tiga sudut pandang terlihat seperti tiga animasi terpisah yang tidak terhubung, sehingga pelajar tidak melihat bahwa itu satu peristiwa yang sama.
- Fisikanya salah atau angka di layar tidak cocok dengan rumus yang ditampilkan.
- Animasi yang "terlihat bagus" tetapi merusak fisika, misalnya easing GSAP yang membuat gerak horizontal tidak seragam.
- Tingkat Dasar penuh rumus dan membuat siswa SMP kewalahan; tingkat Lanjut terlalu sederhana bagi mahasiswa.
- Ada aset yang diambil dari internet saat runtime, sehingga mode offline rusak.

## 5. Kendala
- Semua kendala di spec fondasi tetap berlaku: offline penuh setelah kunjungan pertama, tanpa CDN atau API eksternal, ES modules + Web Components, tanpa build step, teks pelajar Bahasa Indonesia, kode dan komentar bahasa Inggris, satuan SI dengan satuan tampil di samping angka, tidak ada data pribadi atau rahasia.
- Tanpa unit test otomatis (keputusan Yopi, 2026-11-25). Verifikasi manual dengan tabel nilai acuan di `docs/release-checklist.md`. **[Yopi]**
- GSAP dimuat **lokal** dari `vendor/`, bukan CDN. Seluruh file GSAP yang dipakai masuk daftar `PRECACHE` di `sw.js`, dan `CACHE_VERSION` dinaikkan. **[Yopi memilih GSAP; kendala lokal dari spec fondasi]**
- Lisensi GSAP: "Standard No Charge" (versi 3.15.1 saat ini, berlaku sejak 30 April 2025). Pemakaian komersial diperbolehkan tanpa bayar, plugin ikut termasuk. Lisensinya khusus, bukan open source. Larangan yang relevan: dipakai di alat pembuat animasi visual tanpa kode yang menyaingi Webflow. Proyek ini bukan alat semacam itu. Berkas lisensi disimpan bersama file GSAP di `vendor/gsap/`, dan pemberitahuan hak cipta tidak boleh dihapus. Pertanyaan hukum yang lebih rinci diserahkan ke tim legal Farmacare bila web ini dipakai di luar lab. **[Saya]**
- Mengunduh file GSAP butuh izin eksplisit Yopi (nama file, sumber, ukuran) sebelum dilakukan.
- Rilis publik tetap diblokir sampai pemeriksa fisika dinamai Yopi dan semua teks bertanda sudah diperiksa (`reviewed: true`).
- Tiga sudut pandang harus tetap terbaca di lebar 375 px.

## 6. Pendekatan yang dipertimbangkan
**Cara menampilkan tiga sudut pandang.** **[Saya memilih A]**
- A. Satu lapangan besar untuk gerak gabungan, dua strip proyeksi di tepinya: strip vertikal di kanan, strip horizontal di bawah. Garis putus-putus menghubungkan bola ke posisi bayangannya di kedua strip. Dipilih karena pelajar melihat bahwa ketiganya adalah satu peristiwa dan bahwa tiap strip adalah "bayangan" gerak yang sama.
- B. Tiga panel sejajar (Vertikal, Horizontal, Gabungan): mudah dibandingkan, tetapi terlihat seperti tiga animasi terpisah dan sempit di ponsel.
- C. Satu tampilan, ganti lewat tab: paling sederhana di ponsel, tetapi tidak bisa melihat semuanya sekaligus.

**Peran GSAP.** **[Saya memilih opsi 2, atas permintaan Yopi memakai GSAP]**
- 1. Tanpa GSAP, memakai jam simulasi yang sudah ada: tanpa dependensi baru, tetapi menggeser waktu (scrub) maju-mundur, gerak lambat, dan urutan cerita harus dibuat sendiri.
- 2. GSAP sebagai timeline: posisi bola tetap dihitung dari rumus dengan waktu linear (`ease: "none"`), sedangkan GSAP dipakai untuk timeline (jeda, putar ulang, geser waktu, kecepatan 0,25×/0,5×/1×), urutan cerita terpandu "vertikal, lalu horizontal, lalu gabungan", dan efek visual yang halus (panah, jejak, sorotan). Dipilih karena itu persis yang diminta dan tidak mengorbankan ketepatan fisika. **Cadangan [Saya, jawaban atas pemeriksaan]:** bila izin unduh ditolak atau berkas GSAP tidak sama dengan yang diharapkan, fitur yang sama dibangun di atas jam simulasi yang sudah ada, dan itu bukan penghalang modul. Karena itu antarmuka waktu (geser, kecepatan, skala waktu) dibuat terpisah dari penggeraknya, sehingga GSAP bisa dipasang atau diganti tanpa mengubah adegan. Pembangunan tetap satu alur, dengan GSAP sebagai langkah yang menunggu izin.
- 3. GSAP sebagai penggerak posisi lewat tween bawaan: paling sedikit kode, tetapi easing dan interpolasi berisiko merusak fisika. Ditolak.

**Penjelasan rinci.** **[Saya memilih A]**
- A. Memperluas manifest dengan `lesson`: daftar bagian (judul, paragraf, baris rumus) per tingkat, ditampilkan di bawah rumus hidup. Bagian `explanation` dan `tryThis` yang sudah ada tetap didukung, sehingga modul gravitasi tidak perlu diubah. Dipilih karena penjelasan rinci butuh struktur (langkah, rumus), dan perubahan ini berguna untuk semua modul berikutnya.
- B. Menjejalkan semua ke `explanation` yang sudah ada (paragraf biasa): tanpa perubahan kerangka, tetapi tidak ada struktur dan rumus terlihat sebagai teks biasa. Ditolak.

## 7. Desain

### 7.1 Peristiwa dan model fisika **[Saya]**
Sebuah bola ditendang dari ketinggian awal `h₀` (nol di Dasar dan Menengah) dengan kecepatan awal `v₀` pada sudut `θ` di atas horizontal, di atas medan datar. Percepatan gravitasi `g` konstan, tanpa hambatan udara.

- `v₀ₓ = v₀ cos θ` (konstan), `v₀y = v₀ sin θ`
- `x(t) = v₀ₓ · t`, `y(t) = h₀ + v₀y · t − ½ g t²`, `vy(t) = v₀y − g t`
- Waktu terbang `T = (v₀y + √(v₀y² + 2 g h₀)) / g` (untuk `h₀ = 0`: `T = 2 v₀y / g`)
- Tinggi maksimum di atas tanah `H = h₀ + v₀y² / (2 g)`
- Jangkauan `R = v₀ₓ · T` (untuk `h₀ = 0`: `R = v₀² sin 2θ / g`)
- Persamaan lintasan `y(x) = h₀ + x tan θ − g x² / (2 v₀² cos² θ)`
- Kecepatan dan sudut saat mendarat: `v = √(v₀² + 2 g h₀)`; sudut di bawah horizontal `= arctan(|vy(T)| / v₀ₓ)`
- Sudut jangkauan maksimum untuk `h₀ > 0`: `θ_opt = arctan(v₀ / √(v₀² + 2 g h₀))` (untuk `h₀ = 0`: 45°)

`g` diambil dari modul gravitasi (Bumi, Bulan, Mars, Jupiter), memakai fungsi dan konstanta yang sudah ada di `core/physics/`.

### 7.2 Isi per tingkat **[Saya; pembagian jenjang mengikuti spec fondasi]**
| Tingkat | Slider | Yang ditampilkan |
|---|---|---|
| Dasar (SMP) | Sudut tendangan (5–85°, langkah 1, awal 40°), kecepatan awal (5–30 m/s, langkah 1, awal 20 m/s). `g` Bumi. | Waktu di udara, tinggi maksimum, jarak jangkauan. Rumus berupa kalimat: "horizontal: kecepatan tetap, jarak sama tiap selang waktu; vertikal: naik makin pelan, turun makin cepat". Tanpa komponen vektor. |
| Menengah (SMA) | Sama, ditambah pilihan benda langit (Bumi, Bulan, Mars, Jupiter). | Komponen `v₀ₓ`, `v₀y` dan panah kecepatan pada bola (horizontal tetap, vertikal berubah); rumus `x(t)`, `y(t)`, `T`, `H`, `R`; penjelasan mengapa 45° memberi jangkauan terjauh. |
| Lanjut (mahasiswa) | Sama, ditambah ketinggian awal `h₀` (0–50 m, langkah 1, awal 10 m). | Persamaan lintasan `y(x)`, kecepatan dan sudut saat mendarat, `θ_opt` beserta jangkauannya, dan perbandingan dengan sudut yang sedang dipilih: angka selisih jangkauan, ditambah **lintasan bayangan samar pada θ_opt di panggung (tanpa tanda stroboscopic)**. Skala auto-fit memperhitungkan lintasan bayangan. **[Saya, jawaban atas pemeriksaan]** |

Semua slider memakai batas yang dijepit seperti di modul gravitasi (mengetik nilai di luar rentang atau tidak valid tidak menghasilkan NaN).

### 7.3 Tampilan tiga sudut pandang **[Saya, pendekatan A]**
Satu panggung berisi:
- **Gabungan (utama):** sisi lapangan, pemain di titik tendang, bola, lintasan parabola yang terbentuk, dan **jejak stroboscopic**: tanda bola pada selang waktu yang sama.
- **Vertikal (strip kanan):** penggaris ketinggian dengan bayangan bola yang hanya bergerak naik-turun. Jarak antar tanda memendek ke puncak lalu memanjang lagi.
- **Horizontal (strip bawah):** garis tanah dengan bayangan bola yang hanya bergerak ke samping. Jarak antar tanda sama.
- **Garis putus-putus** dari bola ke bayangannya di kedua strip, terlihat di setiap saat.
- Selang jejak dipilih dari waktu terbang `T` agar muncul sekitar 6 sampai 15 tanda per terbang, memakai nilai "bagus" 1, 2, atau 5 × 10ᵏ detik (k bilangan bulat, bisa negatif, mis. 0,01 s sampai 5 s). Selang itu ditulis di layar ("tanda tiap 0,5 s") dan dihitung dari waktu nyata `t`, bukan dari waktu putar. **[Saya, jawaban atas pemeriksaan]**
- **Kebijakan skala panggung [Saya, jawaban atas pemeriksaan]:** x dan y memakai **satu skala yang sama** (seragam) sehingga sudut tendangan yang tergambar sama dengan θ, dan kedua strip memakai skala yang sama dengan lapangan sehingga garis proyeksi tepat. Skala dihitung ulang (auto-fit) hanya saat slider berubah, tidak saat bola sedang bergerak. Tinggi yang terlihat punya batas minimum (mis. setidaknya seperempat dari lebar) agar tendangan datar tetap terbaca; tendangan yang sangat datar tetap tampak rendah, dan itu benar secara fisika.
- Menengah dan Lanjut menambah panah `vₓ` (konstan) dan `vy` (berubah) pada bola.
- Di lebar sempit, panggung tetap satu gambar yang diperkecil dan harus tetap terbaca di 375 px; rasio panggung boleh disesuaikan untuk modul ini bila perlu.

### 7.4 Kontrol waktu dan cerita terpandu (GSAP) **[Saya]**
- Tombol **Mulai/Jeda** dan **Ulang** seperti modul gravitasi; setelah selesai, Mulai memutar ulang dari awal.
- **Geser waktu (scrub):** pelajar bisa menggeser waktu maju-mundur dan melihat semua tampilan ikut.
- **Kecepatan putar dan skala waktu [Saya, jawaban atas pemeriksaan]:** waktu terbang `T` berkisar dari sekitar 0,04 s (Jupiter, 5 m/s, 5°) sampai sekitar 37 s (Bulan, 30 m/s, 85°). Karena itu durasi putar dasar dibuat nyaman: `T` dijepit ke rentang 2 sampai 8 detik waktu nyata. Bila `T` di luar rentang itu, putaran diperlambat atau dipercepat dan layar menuliskan faktornya ("diperlambat 57×"), sementara penunjuk waktu `t` tetap menampilkan detik fisika yang sebenarnya. Pilihan kecepatan relatif terhadap durasi dasar itu: 0,25×, 0,5×, 1×, 2×.
- **Putar cerita:** urutan terpandu dengan keterangan singkat: (1) tendangan, (2) hanya gerak vertikal disorot, (3) hanya gerak horizontal disorot, (4) keduanya digabung menjadi parabola. Setelah itu pelajar kembali ke mode bebas. Dengan `prefers-reduced-motion`, cerita tidak berjalan otomatis; geser waktu tetap tersedia.
- Posisi bola selalu dihitung dari rumus pada waktu `t` (fungsi murni), dengan waktu linear. GSAP tidak boleh mengubah posisi lewat easing.

### 7.5 Penjelasan rinci **[Saya]**
Bagian `lesson` per tingkat (judul, paragraf, baris rumus), draf Bahasa Indonesia dengan `reviewed: false`:
- **Dasar:** apa itu gerak parabola; gerak vertikal; gerak horizontal; digabung jadi parabola; mengapa sudut dan kecepatan memengaruhi jarak. Tanpa penurunan rumus.
- **Menengah:** penguraian kecepatan menjadi komponen; penurunan `x(t)` dan `y(t)`; waktu terbang, tinggi maksimum, jangkauan; mengapa 45° terjauh; perbandingan di Bulan dan Jupiter.
- **Lanjut:** penurunan `y(x)` dengan `h₀`; kecepatan dan sudut saat mendarat; penurunan `θ_opt`; catatan batas model (tanpa hambatan udara).

### 7.6 Perubahan di kerangka bersama **[Saya]**
- Manifest: bidang opsional `lesson` (daftar bagian) per tingkat, divalidasi di `core/manifest.js`; `explanation` dan `tryThis` yang sudah ada tetap didukung dan modul gravitasi tidak berubah.
- Panggung: kontrol geser waktu dan pilihan kecepatan putar, aktif hanya bila tingkat itu memintanya, dan tidak mengubah perilaku modul gravitasi.
- Kontrak adegan: tambahan opsional untuk menggeser waktu (mis. `duration` dan `seek(t)`); adegan yang tidak mengimplementasikannya tetap bekerja seperti sekarang.
- Pendaftaran modul di `core/registry.js`, semua file baru di `PRECACHE`, `CACHE_VERSION` dinaikkan.

## 8. Nilai acuan fisika untuk verifikasi manual **[Saya, dihitung awal; pembuat memverifikasi ulang]**
Dengan `g` dari modul gravitasi (Bumi 9,799 m/s², Bulan 1,623 m/s²), `h₀ = 0`:
- Bumi, θ = 40°, v₀ = 20 m/s: `T ≈ 2,62 s`, `H ≈ 8,43 m`, `R ≈ 40,2 m`.
- Bumi, v₀ = 20 m/s: jangkauan maksimum di 45° (`R ≈ 40,8 m`), dan sudut komplementer (mis. 30° dan 60°) memberi `R` yang sama.
- Bulan, θ = 40°, v₀ = 20 m/s: `T ≈ 15,8 s`, `H ≈ 50,9 m`, `R ≈ 243 m`.
- Bumi, v₀ = 20 m/s, `h₀ = 10 m`: `θ_opt ≈ 39,3°`, kecepatan mendarat `≈ 24,4 m/s`.
- Jarak antar tanda horizontal selalu sama; jarak antar tanda vertikal simetris terhadap puncak.

## 9. Diserahkan ke pembuat (tidak dibahas dengan Yopi)
- Desain visual detail (palet, bentuk pemain dan bola, lapangan, bentuk panah dan garis proyeksi), selama memakai token desain yang ada.
- Cara memuat GSAP lokal tanpa build step (misalnya berkas UMD yang dimuat sebagai efek samping atau berkas ESM dari paketnya), file mana yang dipakai, dan ukurannya.
- Bentuk antarmuka geser waktu dan pilihan kecepatan, serta bentuk akhir kontrak adegan untuk `seek`.
- Isi akhir teks `lesson` yang lebih rinci dan urutan keterangan cerita terpandu.
- Aspek rasio panggung dan susunan di ponsel.
- Cara mencegah selisih waktu antara jam GSAP dan jam simulasi yang sudah ada (satu sumber waktu).

## 10. Perlu dari Yopi
- Persetujuan dokumen ini.
- Izin unduh GSAP (file `gsap.min.js` dan berkas lisensinya dari paket resmi `gsap` di registry npm, versi 3.15.1 pada saat dokumen ditulis; ukuran dilaporkan setelah diunduh).
- Izin commit lokal per tahap.
- Pemeriksa fisika dan hosting (belum ditentukan sejak modul gravitasi).
