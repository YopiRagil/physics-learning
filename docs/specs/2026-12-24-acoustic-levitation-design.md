# Physic: Modul Levitasi Akustik — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `acoustic-levitation`, `src/core/physics/acoustic-levitation.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: butir styrofoam melayang di simpul tekanan gelombang berdiri antara pemancar dan pemantul; jarak λ/2; jarak yang pas.
- Menengah: gaya bunyi pada satu butir kecil, perbandingan dengan berat, dB paling kecil, dan letak diam di bawah simpul.
- Lanjut: dua papan pemancar kecil; tunda dan fase menentukan letak titik fokus dan menggeser butir.

## Bedanya dengan modul lain
Bunyi dan Akustik Ruangan membahas gelombang berdiri dan resonansi, tetapi bukan gaya bunyi pada benda. Kereta Maglev dan Superkonduktor melayang dengan magnet. Radar membahas larik berfase untuk mengarahkan berkas jauh; di sini larik memfokuskan bunyi di titik dekat.

## Simpul atau perut?
Butir yang jauh lebih rapat daripada udara (Φ > 0) berkumpul di **simpul tekanan** (= perut kecepatan). Tekanan rata-rata di sana lebih rendah. Karena berat, letaknya sedikit di bawah simpul.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 dari teks aslinya.
- Butir tertahan di simpul, ukuran butir ≲ 10% panjang gelombang, pemantul dan jarak yang harus tepat, TinyLev dengan dua sisi pemancar, larik berfase, pemindahan tetes tanpa wadah: https://en.wikipedia.org/wiki/Acoustic_levitation. Halaman itu menulis jarak sumber ke pemantul "kelipatan panjang gelombang"; kami memakai kelipatan **setengah** panjang gelombang, sesuai syarat resonansi dua permukaan keras.
- F = 4πΦa³kE sin 2kz, Φ = ⅓[(5ρ̃ − 2)/(2ρ̃ + 1) − κ̃], E = p²/(4ρc²), dengan p = p_a cos kz: https://en.wikipedia.org/wiki/Acoustic_radiation_force. Dengan V = 4πa³/3 menjadi 3VΦkE.
- Acuan 20 µPa: https://en.wikipedia.org/wiki/Sound_pressure.
- Halaman levitasi menyebut butir yang terlalu kecil justru menuju perut. Hal ini tidak ditunjukkan; aliran udara karena bunyi diabaikan.
- Diturunkan sendiri: perbandingan gaya dan berat, dB paling kecil, letak diam asin(berat/F)/(2k), geseran simpul (φ/360°)·λ/2, dan penjelasan tekanan rata-rata.
- Tidak ada di halaman yang dibaca: potensial Gor'kov untuk medan sembarang di tingkat Lanjut (pengetahuan umum). Untuk dua gelombang datar hasilnya cocok dengan rumus satu dimensi (0,3291 dan 0,3293), dan geseran 84° memberi 1,00 mm.
- Nilai contoh: styrofoam 30 kg/m³ dan kemampatannya, pelemahan 0,15 di luar resonansi, redaman gerak 120/s, kekuatan pemancar 1 Pa·m, jarak pemancar 10 mm, jarak papan 80 mm. Massa jenis air, aluminium, baja, dan modulusnya nilai umum.
- Dasar: tekanan di luar jarak yang pas memakai 1/√(sin²kL + δ²). Lanjut: pemancar dianggap sumber titik ke segala arah tanpa pantulan. Pada bunyi 160 dB ke atas gelombang sungguhan tidak lagi sinus murni; ini diabaikan.
- Tetes air besar yang memipih atau pecah hanya disebut di pelajaran (pengetahuan umum).
