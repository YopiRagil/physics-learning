# Physic: Web Belajar Fisika Interaktif (Offline) — Desain

Tanggal: 2026-11-25. Pemilik: Yopi. Status: menunggu persetujuan.
Tanda: **[Yopi]** = diputuskan Yopi. **[Saya]** = pilihan Claude, belum disetujui sebagai keputusan, boleh diubah.

## 1. Maksud dan alasan
Membuat web belajar fisika dengan fokus utama **visualisasi yang mudah dipahami**. Pelajar mengubah variabel kontrol (massa, jarak, dan sebagainya) lalu langsung melihat efeknya pada simulasi. Modul pertama adalah **hukum gravitasi**. Modul fisika lain akan menyusul, jadi fondasinya harus bisa tumbuh tanpa ditulis ulang. **[Yopi]**

Pengguna: pelajar SMP sampai mahasiswa. Satu aplikasi yang sama melayani semua jenjang lewat pilihan tingkat (Dasar, Menengah, Lanjut). **[Yopi]**

## 2. Tujuan
- Pelajar bisa memahami hubungan antar variabel gravitasi dengan melihatnya bergerak, bukan hanya membaca rumus.
- Simulasi interaktif dengan input variabel oleh pengguna (slider, dan idealnya kolom angka). **[Yopi]**
- Satu tampilan, tiga tingkat kedalaman. **[Yopi]**
- Setelah kunjungan pertama, seluruh web berjalan **offline**. **[Yopi]**
- Menambah modul baru murah dan tidak mengganggu modul lain. **[Yopi]**

## 3. Non-goal
- Bukan produk Farmacare dan tidak terhubung ke sistem atau database Farmacare.
- Tidak ada akun pengguna, backend, penyimpanan progres di server, atau pengumpulan data pelajar. **[Saya]**
- Modul selain gravitasi tidak dibuat pada tahap ini (hanya fondasinya).
- Tidak ada game engine atau simulasi fisika umum (physics engine).

## 4. Anti-goal (dianggap gagal walau secara teknis jalan) **[Saya]**
- Fisikanya salah atau angkanya tidak konsisten dengan rumus yang ditampilkan.
- Halaman berubah jadi buku teks statis yang hanya menempelkan gambar.
- Tampilan penuh sesak sehingga pelajar SMP kewalahan, atau terlalu sederhana sehingga mahasiswa tidak mendapat apa-apa.
- Ada satu pun aset yang diambil dari internet saat runtime sehingga mode offline rusak.

## 5. Kendala
- Offline penuh setelah kunjungan pertama, tanpa CDN, font eksternal, atau API eksternal. Library disimpan lokal. **[Yopi]** *Pengecualian (2026-11-26, disetujui Yopi): unduhan model asisten AI atas klik pengguna, lihat `docs/specs/2026-11-26-ai-assistant-design.md`.*
- Akses lewat alamat web (HTTPS), lalu di-cache sebagai PWA. Bukan dibuka dari file lokal. **[Yopi]**
- Tanpa framework dan tanpa build step: HTML + CSS + JavaScript murni dengan ES modules dan Web Components. **[Yopi]**
- Teks untuk pelajar (UI dan materi) dalam Bahasa Indonesia. Kode, komentar, dan commit message dalam bahasa Inggris. **[Yopi]**
- Aturan Farmacare berlaku: tidak ada data pribadi atau rahasia di project ini, dan dokumen ini tidak memuat konten rahasia Farmacare.

## 6. Pendekatan yang dipertimbangkan
**Cara membuat simulasi.** **[Yopi memilih B]**
- A. CSS murni tanpa JavaScript: input hanya lewat trik dan nilainya terbatas, hitungan fisika tidak akurat. Ditolak.
- B. Hybrid: JavaScript menghitung fisika, CSS/SVG yang menampilkan dan menganimasikan lewat variabel CSS. Dipilih karena input bebas, hitungan akurat, dan visual mudah di-styling. Kelemahan: orbit sangat halus atau banyak benda lebih mulus di Canvas.
- C. JavaScript + Canvas penuh: paling fleksibel tetapi visual dibuat lewat kode gambar manual dan bukan simulasi berbasis CSS yang Yopi bayangkan. Hanya dipakai per modul bila B tidak cukup.

**Framework atau tidak.** **[Yopi menerima saran: tanpa framework]**
Alasan: offline lebih sederhana, skala per halaman kecil, mudah dipelajari. Dengan modul yang banyak, skalabilitas dijaga lewat Web Components dan struktur berlapis, bukan framework. Framework ringan (Svelte/Preact) baru dipertimbangkan bila komponen berulang jadi terlalu banyak. Logika fisika yang terpisah dari tampilan bisa dipakai ulang bila itu terjadi.

**Tata letak halaman simulasi.** **[Yopi memilih A]**
- A. Panggung simulasi di kiri, panel slider di kanan, rumus hidup di bawah, pemilih tingkat di atas. Dipilih: semua terlihat sekaligus.
- B. Panggung lebar dengan kontrol di bawah: rumus kurang menonjol.
- C. Pelajaran bergulir: sulit membandingkan banyak variabel.

**Jenjang.** **[Yopi memilih opsi 1]**
Satu halaman dengan pilihan tingkat, bukan materi terpisah per jenjang. Kerangka halaman (layout A, panel slider, rumus hidup, pemilih tingkat) dibuat sekali dan dipakai semua jenjang. **[Saya, koreksi setelah pemeriksaan]** Isi panggung tiap tingkat adalah adegan sendiri (lihat 7.3) yang dipasang ke slot panggung, bukan satu visual yang sama untuk semua tingkat. Pindah tingkat mengembalikan slider ke nilai awal tingkat itu.

**Modul dan akses.** **[Yopi memilih ES modules + PWA lewat web]**
Alternatif yang ditolak: skrip klasik agar bisa dibuka dari `file://`. Ditolak karena kurang rapi bila modul jadi puluhan. Konsekuensi: butuh HTTPS hosting dan service worker, dan Chrome memblokir ES modules dari `file://`.

## 7. Desain yang disepakati

### 7.1 Struktur proyek (usulan struktur: **[Saya]**, prinsipnya **[Yopi]**)
```
index.html        daftar semua modul
core/             dipakai semua modul
  components/     slider, panggung simulasi, rumus, pemilih tingkat (Web Components)
  styles/         token desain (warna, ukuran), satu tema
  physics/        fungsi hitung murni + unit test
modules/
  gravity/        halaman, simulasi, dan manifest modul
vendor/           library lokal (mis. untuk rumus matematika)
```
- Tiap modul punya **manifest**: judul, slider yang tampil di tiap tingkat, dan rumus. Menambah modul = menambah satu folder dan satu baris di daftar, tanpa menyentuh modul lain.
- Logika fisika dipisah dari kode tampilan dan diuji.
- Layout A menjadi komponen bersama sehingga semua modul tampil seragam.

### 7.2 Aliran data (prinsip)
Slider mengubah state, fungsi fisika murni menghitung hasil, hasilnya dipasang ke variabel CSS dan teks rumus, CSS yang menganimasikan. Canvas 2D hanya dipakai di modul yang memang butuh. **[Yopi memilih arah B]**

**[Saya, setelah pemeriksaan]** Untuk gerak yang bergantung waktu (jatuh bebas dengan pengatur waktu, orbit dengan kecepatan awal bebas), JavaScript yang menjalankan waktu lewat `requestAnimationFrame` atau solusi analitik, lalu menulis posisi ke variabel CSS tiap frame. CSS murni tidak cukup untuk kasus ini. Panggung inti menyediakan kontrol Mulai, Jeda, dan Ulang. Slider berlaku langsung saat simulasi berjalan atau dijeda. Jika orbit Lanjut tidak mulus dengan variabel CSS, modul itu boleh memakai Canvas 2D sesuai pendekatan C.

### 7.3 Isi modul gravitasi per tingkat **[Yopi menyetujui pembagian ini]**
| Tingkat | Fokus | Slider | Rumus |
|---|---|---|---|
| Dasar (SMP) | Jatuh bebas dan percepatan gravitasi g di planet berbeda | Pilihan planet, ketinggian jatuh | Hanya g, dengan penjelasan massa benda tidak memengaruhi kecepatan jatuh |
| Menengah (SMA) | Gaya antar dua benda | Massa 1, massa 2, jarak | F = G·m₁·m₂ / r², dengan grafik F terhadap r |
| Lanjut (mahasiswa) | Energi potensial, kecepatan lepas, orbit | Massa pusat, jarak awal, kecepatan awal | Energi potensial, kecepatan lepas, hukum Kepler |

Ide visual: Dasar menampilkan dua bola (berat dan ringan) jatuh bersamaan dengan pengatur waktu terlihat. Menengah menampilkan dua planet dengan panah gaya yang tebalnya berubah mengikuti slider. Lanjut menampilkan satu benda mengorbit dengan lintasan yang bisa berubah dari lingkaran ke elips atau lepas.

### 7.4 Standar teknis **[Yopi menyetujui draft CLAUDE.md]**
Satuan SI konsisten dan selalu tampil di samping angka. Konstanta fisika mencantumkan sumbernya. **Tidak ada unit test otomatis [Yopi, 2026-11-25]**: verifikasi dilakukan manual per tugas dengan tabel nilai acuan fisika, dan ketepatan fisika diperiksa pemeriksa manusia sebelum rilis. Perubahan dipilih yang aman dan mudah dibatalkan.

### 7.5 Isi belajar di luar simulasi **[Yopi menyetujui usulan]**
- Tiap tingkat punya penjelasan singkat (1 sampai 3 paragraf) dan 2 sampai 3 petunjuk "Coba ini" yang menyuruh pelajar menggeser slider dan mengamati hasilnya.
- Versi pertama tidak memuat kuis, glosarium, atau penyimpanan progres.
- Manifest modul menyediakan slot teks untuk penjelasan dan petunjuk per tingkat.
- Claude boleh menyusun draf teks Bahasa Indonesia. **Pemeriksaan ketepatan fisika dan kesesuaian jenjang oleh manusia wajib dilakukan sebelum rilis publik.** Siapa pemeriksanya (Yopi atau guru fisika) belum ditentukan dan harus dinamai Yopi sebelum rilis.

### 7.6 Perangkat dan browser minimal **[Yopi menyetujui usulan]**
- Didukung: browser modern dari sekitar 2023 ke atas (Chrome, Edge, Samsung Internet, Safari iOS 16.4+, Firefox terbaru). Pembuat boleh mengandalkan `@property`, ES modules, Web Components, dan service worker.
- Perangkat yang lebih lama melihat pesan ramah yang menyarankan memperbarui browser. Tidak ada jalur tampilan cadangan pada versi pertama.
- Risiko yang diterima: sebagian pelajar dengan ponsel lama tidak bisa memakai web ini.

## 8. Diserahkan ke pembuat (tidak dibahas dengan Yopi)
Semua ini dianggap keputusan pembuat dan dicatat di dokumen atau commit:
- Gaya visual (palet warna, tipografi, tema terang atau gelap) dan desain visual detail tiap simulasi.
- Pilihan library rumus matematika yang disimpan lokal, atau menampilkan rumus tanpa library.
- Format manifest modul dan cara mendaftarkan modul di `index.html`.
- Strategi cache service worker dan cara memperbarui versi.
- Data planet (nilai g, massa, jari-jari) beserta sumber resminya (misalnya NASA atau CODATA untuk G). Jangan menebak angka.
- Responsif di ponsel dan aksesibilitas dasar (kontras, navigasi keyboard pada slider), karena pelajar kemungkinan memakai ponsel.
- Hosting HTTPS statis: belum diputuskan, dan bukan infrastruktur Farmacare kecuali Yopi memutuskan lain. Bila belum ada, pengembangan lokal memakai server statis sederhana.
