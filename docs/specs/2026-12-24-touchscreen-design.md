# Physic: Modul Layar Sentuh — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi (bukan daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `touchscreen`, `src/core/physics/touchscreen.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: jari, sarung tangan, pena, atau tetes air mengambil sebagian medan listrik elektrode; ambang dan mode sarung tangan.
- Menengah: letak jari di antara elektrode dari rata-rata berbobot; jarak antarelektrode dan tebal kaca.
- Lanjut: memindai kisi (waktu RC, derau, pengulangan) dan titik hantu pada pengukuran tiap jalur.

## Bedanya dengan modul lain
Kapasitor membahas pelat sejajar, dielektrik, dan pengisian RC. Layar membahas piksel dan kontras. Listrik Statis membahas medan dan gaya antarmuatan. Sinyal Digital membahas pencuplikan. Cara layar merasakan sentuhan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 dari teks aslinya.
- Jari mengurangi kapasitansi di titik silang; pada pengukuran jalur jari menambah beban; jalur diukur satu per satu; pengukuran jalur jauh lebih peka dan bisa merasakan jari sebelum menyentuh; banyak produk memakai keduanya; mode sarung tangan bisa memunculkan sentuhan palsu; pena berujung karet penghantar: https://en.wikipedia.org/wiki/Touchscreen.
- Titik hantu pada pengukuran jalur, 12 × 16 = 192 titik silang, dan air sedikit pun bisa mengacaukan: https://en.wikipedia.org/wiki/Capacitive_sensing.
- 100 pF untuk tubuh (model tubuh manusia ESDA): https://en.wikipedia.org/wiki/Body_capacitance. C bola = 4πε₀R: https://en.wikipedia.org/wiki/Capacitance. 63,2% setelah τ dan 99,3% setelah 5τ: https://en.wikipedia.org/wiki/RC_time_constant. Derau turun 1/√n: https://en.wikipedia.org/wiki/Signal_averaging.
- Muatan imbas pada bidang yang ditanahkan: https://en.wikipedia.org/wiki/Method_of_image_charges (kasus muatan titik). Bentuk dua dimensi untuk pita bermuatan merata kami turunkan sendiri dan kami cocokkan dengan integral numerik (0,39394 pada kedua cara). **Perlu diperiksa.**
- Tidak ada di halaman yang dibaca: κ kaca 7, κ sarung tangan medis 3, κ wol 1,5, tebal kaca 0,7 mm, jarak antarelektrode, 2 pF tiap titik silang, hambatan jalur, sinyal 1 pF dan 0,3 pF, derau 0,1 pF, ambang 30% dan 8%, serta batas 5 kali derau. Semuanya contoh. Derau dari layar dan pengisi daya berasal dari pengetahuan umum.
- Dasar memakai pelat sejajar berlapis (udara, sarung tangan, kaca) yang diseri dengan kapasitansi benda ke sekitarnya. Medan tepi diabaikan, jadi sinyal pada jarak beberapa mm lebih kecil daripada sebenarnya. Garis medan yang digambar hanya menunjukkan perbandingannya.
- Tetes air dianggap bola 4 mm yang terpisah dari apa pun. Pada pengukuran titik silang, tetes air sungguhan bisa memberi tanda terbalik; hal ini tidak ditunjukkan. Kapasitansi pena plastik ke sekitarnya (0,02 pF) adalah perkiraan kasar.
- Menengah: jari dianggap pita datar 8 mm dengan muatan merata dan elektrode rapat tanpa celah; derau tidak dihitung.
- Lanjut: hambatan dan kapasitansi jalur dianggap terkumpul (R C penuh), padahal yang tersebar terisi lebih cepat. Pada pengukuran titik silang semua kolom dianggap dibaca bersamaan; pada pengukuran jalur satu per satu.
