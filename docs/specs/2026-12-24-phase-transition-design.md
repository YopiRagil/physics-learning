# Physic: Modul Model Ising dan Perubahan Fase — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar topik tanpa batas jenjang. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `phase-transition`, `src/core/physics/phase-transition.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: 16 × 16 panah yang meniru empat tetangganya melawan guncangan panas; suhu tetap atau didinginkan perlahan; keteraturan muncul mendadak di sekitar suhu kritis.
- Menengah: kisi Ising 32 × 32 dengan langkah Metropolis, suhu kT/J, medan h/J, magnetisasi dibandingkan dengan Onsager, dan keadaan yang tertahan.
- Lanjut: dekat titik kritis: panjang korelasi dan gumpalan, β = 1/8 melawan medan rata-rata 1/2, puncak kapasitas kalor, pengaruh ukuran kisi L = 8 sampai 64, universalitas.

## Bedanya dengan modul lain
Bahan Magnet membahas domain, histeresis, dan medan rata-rata pada bahan nyata. Diagram Fase membahas air dan panci presto. Boltzmann membahas partikel yang tidak saling memengaruhi. Modul ini membahas perilaku bersama yang lahir dari aturan antartetangga.

## Sumber (teks halaman dibaca 2026-12-24)
- kT_c/J = 2/ln(1 + √2) dan M = [1 − sinh⁻⁴(2J/kT)]^(1/8): https://en.wikipedia.org/wiki/Square_lattice_Ising_model.
- Lenz 1920, Ising, Onsager 1944: https://en.wikipedia.org/wiki/Ising_model.
- Peluang sambungan gumpalan 1 − e^(−2J/kT): https://en.wikipedia.org/wiki/Wolff_algorithm.
- Eksponen Ising 2D (β = 1/8) dan 3D (β = 0,326): https://en.wikipedia.org/wiki/Universality_class.
- Opalesensi kritis: https://en.wikipedia.org/wiki/Critical_opalescence.
- Rumus γ Kaufman, cosh γ_l = cosh 2K coth 2K − cos(πl/L): ringkasan pencarian atas https://arxiv.org/pdf/2504.09661 (halamannya tidak dibuka).

## Ditulis dari ingatan, lalu diuji dengan hitungan (**pemeriksa fisika mengonfirmasi**)
- Empat suku fungsi partisi Kaufman: cocok dengan penjumlahan semua 65.536 susunan kisi 4 × 4 pada K = 0,4 dan 0,5 (ln Z sama sampai 9 desimal atau lebih).
- C kisi tak berhingga (Onsager, integral eliptik): cocok dengan Kaufman L = 64 sampai 4 angka pada 0,8; 0,9; dan 1,2 T_c.
- ξ di atas T_c, 1/ξ = ln coth K − 2K: cocok dengan matriks transfer pita selebar 10 pada 1,4 T_c (1,788 lawan 1,790). ξ di bawah T_c, 1/ξ = 2[2K − ln coth K], **belum diuji**; hasil pencarian hanya mendukung perbandingan ξ₊/ξ₋ = 2.

## Catatan jujur
- Semua undian memakai deret tetap, jadi hasil selalu sama untuk setelan yang sama. Deret Menengah (benih 5 dan 11) dipilih sekali, tidak disesuaikan per setelan.
- |m| kisi terbatas (`MEASURED`) adalah hasil simulasi Wolff yang dijalankan sekali: 60.000 gumpalan per titik untuk L = 8 dan 16, 20.000 untuk L = 32 dan 64. Nilai di antara titik diambil lurus.
- Gumpalan memakai sambungan Fortuin–Kasteleyn, bukan sekadar spin searah yang bersentuhan. Percobaan pertama memakai yang bersentuhan, dan gumpalannya tetap besar di 1,2 T_c, jadi menyesatkan.
- Lajunya bukan waktu nyata. Metropolis dan Wolff adalah cara mencapai kesetimbangan. Tepi kisi disambung.
- Kisi kecil tidak punya perubahan yang benar-benar tajam; hal ini disebut di layar dan di pelajaran. Dari awal acak, beberapa suhu rendah berakhir dengan daerah pita (misalnya kT/J = 1,15; 1,6; 1,9).
- "Suhu" pada kurva medan rata-rata dan eksak dibagi T_c masing-masing.
- Air sangat dingin yang menunggu inti es dan opalesensi hanya kiasan yang sebanding, bukan hitungan.

## Angka acuan
Dasar, papan tak berhingga: 80% → 97,7%; 95% → 91,6%. Menengah: |m| 0,986 (1,5); 0,911 (2); 0,672 (2,25); mulai semua atas, kT/J = 1,5: medan −0,2 tidak berbalik, −0,3 putaran 445, −0,4 putaran 171, −0,5 putaran 57. Lanjut: ξ 6,1 (1,1), 28,8 (1,02), 57,1 (1,01); |m| di 0,99 T_c 0,686 lawan 0,173; puncak C 1,19; 1,55; 1,90; 2,25 k di 1,041; 1,021; 1,011; 1,006 T_c.
