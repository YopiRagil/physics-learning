# Physic: Modul Spin dan Qubit — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 24 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `qubit`, `src/core/physics/qubit.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: percobaan Stern–Gerlach. Dugaan lama (jejak rata), satu magnet (dua noda), dan dua magnet (cos²(θ/2)).
- Menengah: satu qubit di bola Bloch; dua gerbang pilihan dengan Rz di antaranya, lalu pengukuran berulang.
- Lanjut: pencarian Grover pada 2–5 qubit; amplitudo dibalik tandanya lalu dicerminkan terhadap rata-rata.

Keterikatan dan uji Bell sengaja tidak dibahas, karena diusulkan sebagai modul sendiri.

## Bedanya dengan modul lain
Resonansi Magnetik membahas spin proton di medan luar dan sinyalnya, Heisenberg dan Schrödinger membahas fungsi gelombang di ruang, Polarisasi memakai cos²θ untuk cahaya. Percobaan Stern–Gerlach, bola Bloch, gerbang, dan algoritma kuantum belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks sumber halaman dibaca 2026-12-24.
- Atom perak, medan tak seragam, dua jejak, tahun 1922, dugaan klasik yang menyebar, bentuk seperti bibir, dan pengukuran satu arah yang menghapus keterangan arah lain: https://en.wikipedia.org/wiki/Stern%E2%80%93Gerlach_experiment.
- Keadaan cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩ dan P(0) = (1 + z)/2: https://en.wikipedia.org/wiki/Bloch_sphere.
- X dan Z sebagai putaran π, gerbang H: https://en.wikipedia.org/wiki/Quantum_logic_gate. Sumbu putar H, (x + z)/√2, dari pengetahuan umum; sesuai dengan sifat H menukar x dan z di halaman itu.
- Pengertian qubit dan wujudnya: https://en.wikipedia.org/wiki/Qubit. Dekoherensi dan belum praktisnya perangkat sekarang: https://en.wikipedia.org/wiki/Quantum_computing.
- Peluang sin²[(2r + 1)t], sin t = 1/√N, r ≈ π√N/4, turunnya peluang bila diteruskan, batas Ω(√N), dan percepatan yang belum praktis: https://en.wikipedia.org/wiki/Grover%27s_algorithm.

Tidak ditemukan di halaman yang dibaca:
- Ukuran alat (magnet 3,5 cm, laju 550 m/s, gradien 1.000 T/m) adalah contoh. Jarak dua noda (μ_B G/m)(L/v)² kami turunkan dari gaya tetap, tepat di belakang magnet, dengan satu laju untuk semua atom.
- Momen atom perak dianggap tepat satu magneton Bohr; nilai μ_B, massa perak, dan peran satu elektron terluar dari pengetahuan umum.
- Dugaan klasik memakai arah acak merata, sehingga cos θ tersebar rata. Presesi tidak digambar.
- cos²(θ/2) untuk dua magnet berurutan diambil dari rumus bola Bloch.
- H, Rz(φ), H menghasilkan cos²(φ/2): kami turunkan dan cek dengan perkalian matriks (60° = 75%, 120° = 25%).
- "Rata-rata N/2 pemeriksaan" adalah hitungan umum.

Penyederhanaan gambar:
- Belokan atom sangat diperbesar. Berkas bawah dari magnet pertama dihentikan pelat penahan.
- Langkah pertama tingkat Lanjut ("H membagi rata") dan gerak batang di antara langkah hanya peralihan gambar; keadaan di antaranya bukan keadaan qubit yang sah.
- Hasil acak memakai deret tetap, jadi selalu sama saat diulang.
