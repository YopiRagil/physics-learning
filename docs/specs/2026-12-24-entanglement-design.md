# Physic: Modul Keterikatan Kuantum dan Uji Bell — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi (bukan daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `entanglement`, `src/core/physics/entanglement.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: 40 pasangan foton ke dua pengukur; tiap sisi acak, sudut sama selalu cocok; dibandingkan dengan sepasang sarung tangan; tidak bisa mengirim pesan.
- Menengah: peluang sama cos²Δ dan korelasi cos 2Δ dari hitungan, dibanding contoh petunjuk tersembunyi (1 − Δ/90°), dan alasan tiga sudut (P_beda(45°) ≤ 2 P_beda(22,5°)).
- Lanjut: uji CHSH dengan pilihan sudut acak, S, batas 2 dan 2√2, visibilitas, ketidakpastian, celah percobaan, dan tanpa pengiriman sinyal.

## Bedanya dengan modul lain
Polarisasi membahas intensitas cahaya setelah polarisator (Malus). Spin dan Qubit membahas satu qubit, gerbang, dan Grover. Modul ini membahas dua foton dan korelasinya.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 (sebagian lewat ringkasan alat pembaca halaman).
- S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′), |S| ≤ 2, batas Tsirelson 2√2: https://en.wikipedia.org/wiki/CHSH_inequality.
- Sudut 0°, 45°, 22,5°, 67,5°; percobaan 2015 di Delft (1,3 km, S = 2,42 ± 0,20), Wina, dan Boulder; ambang deteksi sekitar 0,83 untuk keadaan terjerat penuh; Nobel 2022; anggapan bahwa informasi bisa dikirim lebih cepat dari cahaya disebut salah paham umum: https://en.wikipedia.org/wiki/Bell_test.
- Anggapan realisme dan lokalitas, serta bebasnya pilihan pengukuran dari variabel tersembunyi: https://en.wikipedia.org/wiki/Bell%27s_theorem.
- Tidak tertulis di halaman itu, diturunkan sendiri atau pengetahuan umum: E = cos 2Δ untuk keadaan (|HH⟩ + |VV⟩)/√2, S = 3 cos 2θ − cos 6θ, V > 1/√2, ketidakpastian √[(1 − E²)/n], alasan tiga sudut, dan tahun serta nama penyusun CHSH (1969). **Perlu diperiksa.**
- Petunjuk "lolos bila kurang dari 45°" hanya satu contoh model lokal; batas 2 berlaku untuk semua model yang memenuhi anggapannya.
- Teks sengaja tidak menyebut adanya pengaruh yang lebih cepat daripada cahaya. Yang ditulis: gabungan anggapan tersingkir, dan tafsirnya masih diperdebatkan.
- Hasil acak memakai deret tetap. Pada tingkat Dasar kebetulan hanya 16 dari 40 foton A yang lolos (harapan 20). Pada tingkat Lanjut hasilnya sedikit di bawah teori (2,65 terhadap 2,69 untuk 2.000 pasangan; sekitar 1,8 kali ketidakpastian di bawahnya pada 8.000). Deretnya tidak dipilih-pilih.
- "Jelas" berarti lebih dari 3 kali ketidakpastian; ini patokan kami. Semua foton dianggap tercatat, jadi celah deteksi hanya dijelaskan di teks.
- Jarak, ukuran, dan laju foton tidak sesuai skala. Foton yang ditolak digambar masuk ke lampu bawah, seperti pada pemisah polarisasi.

## Angka acuan
Dasar 0°/0°: 16 lolos, 40 dari 40 sama; beda 30°: 32; 45°: 20; 90°: 0. Menengah 22,5°, 400 pasangan: 331 sama (82,8%, teori 85,4%); petunjuk 304 (76%, teori 75%). Lanjut 22,5°, 95%, 2.000: S = 2,65 ± 0,07 (teori 2,69), B lolos 49,2% dan 49,7%; petunjuk 100%: 1,88 ± 0,08.
