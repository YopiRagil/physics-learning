# Physic: Modul Dentuman Besar dan Radiasi Latar — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `big-bang`, `src/core/physics/big-bang.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: jendela tetap di ruang yang memuai, dari usia satu menit sampai sekarang: inti, kabut, atom, bintang, galaksi, dan cahaya yang meregang. Pilihan wilayah A atau B menunjukkan bahwa tidak ada pusat.
- Menengah: T = T₀(1 + z), hukum Wien, kerapatan foton, dan batas jernih; lalu mencocokkan kurva benda hitam dengan data COBE/FIRAS.
- Lanjut: helium dari perbandingan neutron dan proton, atau pembentukan atom dengan persamaan Saha dan hamburan terakhir.

## Bedanya dengan modul lain
Hukum Hubble dan Kosmologi membahas laju menjauh, usia menurut H₀ dan Ωm, dan jarak. Radiasi Benda Hitam membahas spektrum benda panas. Atom, Inti, dan Fusi tidak membahas alam semesta muda.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 dari teks aslinya.
- T₀ = 2,72548 ± 0,00057 K, 411 foton/cm³, 0,260 eV/cm³, sekitar 3.000 K dan 379.000–380.000 tahun, penemuan 1964 dan Nobel 1978: https://en.wikipedia.org/wiki/Cosmic_microwave_background.
- Data COBE/FIRAS (Fixsen dkk. 1996, Tabel 4; Fixsen & Mather 2002): https://lambda.gsfc.nasa.gov/data/cobe/firas/monopole_spec/firas_monopole_spec_v1.txt. Kami memakai setiap baris kedua. Kolom kecerahannya adalah benda hitam 2,725 K ditambah sisa pengukuran.
- Proton dan neutron, n/p sekitar 1/6 lalu 1/7, helium 25% massa, sekitar 20 menit: https://en.wikipedia.org/wiki/Big_Bang_nucleosynthesis. Umur neutron 878,4 s: https://en.wikipedia.org/wiki/Free_neutron_decay.
- Persamaan Saha, separuh terikat pada sekitar 4.000 K (kami 3.760 K dengan η = 6,1 × 10⁻¹⁰), 90% netral pada z ≈ 1.070: https://en.wikipedia.org/wiki/Recombination_(cosmology).
- Tahapan usia, 370.000 tahun, galaksi pertama sekitar 300–400 juta tahun (bintang pertama kira-kira sama atau lebih awal), beda suhu 1 per 100.000: https://en.wikipedia.org/wiki/Chronology_of_the_universe. Istilah "ledakan" yang menyesatkan: https://en.wikipedia.org/wiki/Big_Bang.
- Dari pengetahuan umum, tidak dibaca di halaman di atas: η = 6,1 × 10⁻¹⁰, selisih massa 1,293 MeV, Ωm = 0,315, H₀ = 67,4 km/s/Mpc, dan kerapatan radiasi 9,2 × 10⁻⁵ (foton dan tiga neutrino tak bermassa). **Perlu diperiksa.**
- Usia dihitung dengan integral da/(aH) untuk alam semesta datar: 13,79 miliar tahun, dan 366 ribu tahun pada 3.000 K. Sebelum usia sekitar 3 menit, elektron dan positron masih ikut berperan, jadi suhunya kasar (animasi mulai pada 60 s).
- Energi saat pertukaran berhenti (0,75 MeV) dan penundaan 180 s adalah contoh yang dipilih agar hasilnya mendekati 25%. Pembekuan sebenarnya bertahap. Waktu pada penggeser dihitung sejak pertukaran berhenti.
- Saha hanya untuk hidrogen; helium diabaikan. Jarak antarhamburan memakai kerapatan setempat dan mengabaikan pemuaian.
- Batas 3.000 K dibuat tajam di Dasar dan Menengah.
- Ukuran isi, jarak, kotak, gelombang, bola langit, dan lintasan cahaya tidak berskala.
