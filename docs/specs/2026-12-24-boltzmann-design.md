# Physic: Modul Distribusi Boltzmann — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar topik tanpa batas jenjang yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `boltzmann`, `src/core/physics/boltzmann.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: 60 partikel di tangga energi saling memberi paket secara acak; polanya menurun, dari awal mana pun; dingin dan panas.
- Menengah: faktor e^(−ΔE/kT) untuk 100 atom di dua tingkat, degenerasi g, dan energi aktivasi (laju reaksi saat suhu naik 10 K).
- Lanjut: fungsi partisi Z, ⟨E⟩, C, dan S untuk dua tingkat (puncak Schottky) dan tangga berjarak sama; hubungan dengan S = k ln Ω; suhu negatif.

## Bedanya dengan modul lain
Gas Ideal membahas sebaran laju Maxwell–Boltzmann. Entropi membahas dua zat padat yang bertukar energi dan S = k ln Ω. Laser membahas pembalikan populasi. Modul ini membahas satu kumpulan partikel, asal faktor Boltzmann, dan Z. Kaitan dengan S = k ln Ω hanya satu bagian di tingkat Lanjut.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks halaman Wikipedia dibaca 2026-12-24.
- p_i ∝ e^(−E_i/kT), perbandingan dua keadaan, dan degenerasi: https://en.wikipedia.org/wiki/Boltzmann_distribution.
- C dua tingkat, puncak di kT ≈ 0,417 ε, garam paramagnetik: https://en.wikipedia.org/wiki/Schottky_anomaly.
- ⟨E⟩ = −∂ ln Z/∂β, S = k ln Z + U/T: https://en.wikipedia.org/wiki/Partition_function_(statistical_mechanics).
- C osilator harmonik (di sana 3N osilator): https://en.wikipedia.org/wiki/Einstein_solid.
- Persamaan Arrhenius dan "dua sampai tiga kali tiap 10 °C": https://en.wikipedia.org/wiki/Arrhenius_equation.
- Suhu negatif perlu batas atas energi; Purcell dan Pound, 1951, litium fluorida: https://en.wikipedia.org/wiki/Negative_temperature.
- k dan e memakai `constants.ts` (nilai eksak SI).
- Diturunkan sendiri: C untuk g > 1, letak puncaknya, dan pangsa (m/(1+m))^n/(1+m). Pangsa itu berlaku untuk partikel yang sangat banyak; untuk 60 partikel selisihnya kecil (uji 40 deret acak panjang, m = 4: 11,8 partikel tanpa paket, ramalan 12).
- Aturan undian (pemberi dan penerima acak, gagal bila pemberi kosong) hanya model. Setiap pembagian paket sama mungkin dalam jangka panjang. Ini bukan tiruan tumbukan yang sebenarnya.
- Undian memakai deret tetap. Satu potret terakhir bisa cukup jauh dari ramalan (m = 2: 24 partikel tanpa paket, ramalan 20), jadi rata-rata 100 potret ikut digambar. Pada m = 4 rata-ratanya masih 13,8 (awal sama rata) dan 15,6 (awal satu memegang semua) karena potret-potretnya saling berhubungan. Deretnya tidak dipilih-pilih.
- Undian dipercepat: posisi waktu ke undian memakai pangkat 3,4. Laju lompatan atom juga tidak sesuai waktu nyata.
- Bukit reaksi: banyaknya bola yang lewat hanya menunjukkan perbandingan (30 di jalur panas, 30/perbandingan di jalur biasa). Bola yang gagal hanya hiasan. Faktor A dianggap tetap.
- Contoh lemari es adalah penyederhanaan; pembusukan melibatkan mikroba, bukan satu reaksi saja.

## Angka acuan
Dasar, ramalan tanpa paket: m = 1, 2, 3, 4 → 30; 20; 15; 12 partikel. Menengah: kT(300 K) = 25,85 meV; ΔE = 25 meV: 0,380 (27,5% di atas); g = 3: 1,141; 50 K: 0,0030; 600 K: 0,617; ΔE = 100 meV, 300 K: 0,021. Laju 300 → 310 K: 0,5 eV 1,87; 0,55 eV 1,99; 0,8 eV 2,71. Lanjut: puncak g = 1 di 0,417 ε (0,439 k), g = 3 di 0,351 ε (1,02 k), g = 4 di 0,334 ε (1,25 k); kT = ε: Z = 1,368, ⟨E⟩ = 0,269 ε, C = 0,197 k, S = 0,582 k; tangga: Z = 1,582, C = 0,921 k.
