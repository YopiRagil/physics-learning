# Physic: Modul Trebuchet, Pelontar Beban Jatuh — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bagaimana energi beban yang jatuh berpindah ke bola, dan mengapa pemindahannya tidak pernah sempurna. Id modul: `trebuchet`.

- **Dasar:** beban dan saat lepas; terlalu awal, terlambat, atau pas.
- **Menengah:** pembagian energi saat lepas, batas jarak 2 (M/m) h, dan perbandingan lengan terbaik.
- **Lanjut:** persamaan gerak lengkap dengan beban gantung dan ambin tali; energi terhadap waktu; arah lepas.

## Bedanya dengan modul lain
- `archery`: energi tersimpan di busur yang melengkung. Di sini energi berasal dari ketinggian beban.
- `projectile`: gerak bola sesudah lepas. Di sini yang dibahas ayunan sebelum lepas.
- `simple-machines`: tuas seimbang. Di sini tuas dipercepat.
- `double-pendulum`: gerak kacau tanpa tujuan. Di sini batang berganda dipakai untuk memindahkan energi.

## Model
Bidang dua dimensi, semua bagian kaku, tanpa gesekan dan hambatan udara. θ sudut lengan sebelum tegak (mulai 135°), φ gantungan beban, ψ tali. Balok seragam 2 kg/m. Ujung lengan mulai di tanah, jadi tinggi poros = b cos 45°.

- Persamaan Euler-Lagrange ditulis M(q) q̈ = F(q, q̇) dari turunan posisi tiap massa, lalu diselesaikan dengan RK4, langkah 1 ms.
- Selama bola di tanah, tinggi bola ditahan dengan pengali Lagrange (gaya dorong tanah). Bola lepas dari tanah saat gaya itu ≤ 0. Penyimpangan tinggi < 10⁻¹¹ m.
- **Pemeriksaan energi:** penyimpangan relatif terbesar 10⁻¹⁴ sampai 8 × 10⁻⁷ pada kombinasi beban 20–200 kg, tali 0–2,5 m, digantung maupun tetap.
- **Pemeriksaan silang:** beban tetap tanpa tali punya rumus tertutup dari kekekalan energi (`plainThrow`); hasilnya 12,23 m dan integrasi memberi 12,22 m (50 kg, lepas 45°).
- Satu ayunan dihitung sekali tiap perubahan slider, 4–16 ms di komputer uji. Semua arah lepas dibaca dari ayunan yang sama.

Turunan batas jarak: M g h = ½ m v² dan R = v²/g pada 45° di tanah datar memberi R = 2 (M/m) h. h = a (1 + cos 45°), jatuh terbesar beban. Jarak di layar diukur dari titik lepas dan sudah termasuk tinggi titik lepas.

## Pilihan contoh dan penyederhanaan
- Lengan 0,5 m dan 2 m, gantungan 0,5 m, bola 1 kg, balok 2 kg/m: angka contoh, bukan alat sejarah.
- "Lepas" ditentukan oleh arah gerak bola. Bentuk pasak pelepas hanya dijelaskan dalam teks. Tanpa tali, arah lepas sama dengan sudut lengan sebelum tegak.
- Tali diperlakukan sebagai batang tak bermassa; tegangan tali tidak diperiksa.
- Sesudah lepas, ayunan direm hanya untuk gambar.
- Tingkat Dasar: alat digambar 2,3 kali lebih besar daripada lapangan, dan jalur bola dihubungkan halus di antara kedua skala.
- "Beban hampir berhenti" berarti energi gerak beban < 8% dari M g h (pilihan sendiri).

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- D. B. Siano, "Trebuchet Mechanics" (scribd.com/doc/101392669/trebmath35): tiga persamaan terkait dari Lagrangian, diselesaikan numerik; model "kotak hitam" tanpa rugi sebagai batas. Efisiensi jarak terbesar sekitar 83% dikutip lewat sumber sekunder.
- Mahieu, "Optimizing the Counterweight Trebuchet", demonstrations.wolfram.com: tiga derajat kebebasan (lengan, beban, tali).
- Horsdal dkk., arXiv 2303.01306 dan 2502.19442: percobaan dan optimasi trebuchet beban gantung; efisiensi sekitar 70% pada jarak terjauh dan 91% untuk rancangan yang dioptimalkan.
- M. Denny, "Siege engine dynamics", Eur. J. Phys. 26, 561 (2005): hanya ditemukan sebagai kutipan.

**Belum dikonfirmasi:** rumus 2 (M/m) h tidak ditemukan di ringkasan, jadi diturunkan sendiri; pernyataan bahwa hambatan udara besar di atas 30 m/s adalah perkiraan sendiri (bola 1 kg bergaris tengah sekitar 12 cm: gaya hambat kira-kira sepertiga beratnya).

## Keselamatan
Tanpa petunjuk pembuatan dan tanpa sasaran. Teks melarang membuat ukuran besar dan mengarahkan ke orang, hewan, atau rumah.
