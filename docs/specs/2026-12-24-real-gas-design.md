# Physic: Modul Gas Nyata — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 28 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `real-gas`, `src/core/physics/real-gas.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: ukuran dan tarikan molekul membuat tekanan berbeda dari gas ideal.
- Menengah: isoterm van der Waals, pencairan pada tekanan tetap, aturan luas sama Maxwell, dan titik kritis.
- Lanjut: efek Joule–Thomson, suhu inversi, dan pencairan gas dengan mesin Linde.

## Bedanya dengan modul lain
Gas Ideal dan Teori Kinetik memakai P V = n R T dan sebaran laju. Diagram Fase membahas peta wujud zat dan hanya menyinggung titik kritis. Wujud Zat membahas pemanasan dan pendidihan. Kulkas membahas siklus pendingin tertutup. Penyimpangan dari gas ideal dan pencairan lewat katup belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Tetapan a dan b (CRC Handbook edisi 53): https://en.wikipedia.org/wiki/Van_der_Waals_constants_(data_page). Persamaan dan V kritis = 3b: https://en.wikipedia.org/wiki/Van_der_Waals_equation. T kritis = 8a/(27Rb) dan P kritis = a/(27b²) cocok dengan rumus a dan b di halaman tetapan.
- Suhu dan tekanan kritis hasil pengukuran (CO₂ 304,19 K dan 72,8 atm; N₂ 126,3 K dan 33,5 atm): https://en.wikipedia.org/wiki/Critical_point_(thermodynamics). Model memberi 300,7 K dan 73,2 bar; 126,2 K dan 33,9 bar.
- Aturan luas sama: https://en.wikipedia.org/wiki/Maxwell_construction. Diperiksa dengan integral numerik: selisih kedua luas sekitar 10⁻¹⁰ L bar.
- Suhu inversi 2a/(Rb) = 27/4 T kritis: https://en.wikipedia.org/wiki/Inversion_temperature. Pengukuran N₂ 621 K dan helium sekitar 40 K, serta N₂ 300 K dari 200 bar ke 1 bar menjadi 270 K: https://en.wikipedia.org/wiki/Joule%E2%80%93Thomson_effect. Model memberi 852 K, 35 K, dan 264 K.
- Mesin Linde, penukar kalor arus berlawanan, dan paten tahun 1895: https://en.wikipedia.org/wiki/Hampson%E2%80%93Linde_cycle.
- Tidak ada di halaman yang dibaca, kami turunkan sendiri: entalpi H = Cv T + RTV/(V − b) − 2a/V, kurva tekanan inversi dari 1 − b/V = √(T/T inversi) (setara dengan rumus suhu inversi di halaman Joule–Thomson), dan bagian yang mencair dari neraca energi.
- Dari pengetahuan umum: kalor jenis gas renggang (2,5 R dan 1,5 R), isi tabung pemadam CO₂, dan pemisahan argon dari udara cair.
- Keterbatasan: van der Waals kurang teliti untuk cairan (volume kritis dan tekanan pencairan), dan titik didihnya terlalu rendah (N₂ 64 K, sebenarnya 77 K). Kalor jenis dianggap tetap dan penukar kalornya sempurna, sehingga jumlah putaran dan hasil cairnya lebih baik daripada mesin sungguhan. Ini tertulis di layar.
- Di tingkat Dasar, molekul bertumbukan seperti bola keras; tarikannya hanya digambar sebagai garis.
