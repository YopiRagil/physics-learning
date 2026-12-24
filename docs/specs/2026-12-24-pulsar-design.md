# Physic: Modul Bintang Neutron dan Pulsar — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: dikerjakan setelah Yopi meminta modul lanjutan berikutnya.

## Tujuan (id `pulsar`, `src/modules/pulsar/`, fisika di `src/core/physics/pulsar.ts`)

- **Dasar** (`scenes/lighthouse.ts`): berkas miring yang menyapu Bumi (mercusuar), dan bola yang berputar makin cepat saat mengecil.
- **Menengah** (`scenes/compact.ts`): inti bintang runtuh dengan momentum sudut tetap, jatuh 1 m (gravitasi dan massa jenis), dan batas putaran untuk bintang neutron, katai putih, dan Bumi.
- **Lanjut** (`scenes/braking.ts`): pengereman magnet (P, Ṗ, umur ciri, medan, daya), dan keterlambatan gelombang radio oleh elektron antarbintang untuk menaksir jarak.

## Bedanya dengan modul lain

- `stars`: diagram HR dan akhir hidup bintang. Di sini hanya sisa runtuhannya.
- `black-hole`: rₛ, jam, dan orbit. Tidak diulang; relativitas umum hanya disebut di catatan.
- `gravitational-wave`: penggabungan dua bintang. Tidak dibahas di sini.
- `plasma`: frekuensi plasma dan pemantulan. Di sini hanya keterlambatan pada frekuensi yang jauh di atasnya.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)

Semua sumber di bawah dibaca lewat ringkasan hasil pencarian pada 2026-12-24, bukan halaman penuhnya.

- Pulsar Kepiting P = 33,40 ms, Ṗ = 4,21 × 10⁻¹³, daya 4,5 × 10³¹ W: https://arxiv.org/pdf/astro-ph/0208356 dan makalah lain dalam hasil yang sama. DM 56,8 pc/cm³ dan jarak 2 kpc (taksiran lain 1,3–2,2 kpc): https://arxiv.org/pdf/1806.10486, https://bb511.github.io/CrabPulsar/DispersionMeasure.html.
- Vela P = 89,3 ms, Ṗ = 1,25 × 10⁻¹³, umur ciri sekitar 11.000 tahun: https://arxiv.org/pdf/1508.01457.
- PSR J1748−2446ad, 716 Hz: https://arxiv.org/pdf/astro-ph/0601337.
- PSR B1919+21, P = 1,3373 s, ditemukan 1967 oleh Jocelyn Bell: muncul di hasil pencarian. **Ṗ = 1,35 × 10⁻¹⁵ tidak ditemukan sumbernya, ditulis dari ingatan.**
- Umur ciri P/(2Ṗ) dan B = 3,2 × 10¹⁹ √(PṖ) gauss (I = 10⁴⁵ g cm², R = 10⁶ cm): https://arxiv.org/pdf/1602.07738, https://arxiv.org/pdf/astro-ph/0307536. Bentuk SI diturunkan sendiri dan memberi 3,2 × 10¹⁵ √(PṖ) T. Ini medan di khatulistiwa magnet; medan di kutubnya dua kali lebih besar.
- Tetapan dispersi 4,149 × 10³ MHz² pc⁻¹ cm³ s: https://arxiv.org/pdf/2603.18051. Kode menghitungnya dari e²/(8π²ε₀mc) dan mendapat 4.148,8.
- Jari-jari sekitar 12 km, massa 1,4 M☉, massa jenis inti atom sekitar 3 × 10¹⁷ kg/m³: https://en.wikipedia.org/wiki/Neutron_star.
- Dari pengetahuan umum, **perlu diperiksa**: Sirius B (1,018 M☉; 0,0084 R☉), GM Bumi, supernova tahun 1054.

## Pemeriksaan angka

Dihitung dengan node: B Kepiting 3,79 × 10⁸ T, daya 4,46 × 10³¹ W, umur ciri 1.257 tahun, periode lahir 15,9 ms untuk umur 972 tahun. Bintang 1,4 M☉ dan 12 km: g 1,29 × 10¹² m/s², ρ 3,85 × 10¹⁷ kg/m³, jatuh 1 m 1,25 µs, P minimum 0,606 ms. DM 57: 0,362 s pada 700 MHz dan 1,357 s pada 400 MHz terhadap 1.400 MHz.

## Penyederhanaan

- Lebar berkas 12° dan bentuk terangnya hanya contoh. Putaran tercepat di layar 0,8 s supaya paling banyak 2,5 kedipan tiap detik.
- Inti semula 3.000 km dan periode awalnya contoh; bola dianggap seragam sebelum dan sesudah runtuh.
- g dan batas putaran memakai Newton dan bola kaku. Koreksi relativitas pada g sekitar 1,13 sampai 1,56 kali untuk rentang slider.
- Batu yang terlepas mengikuti orbit Newton yang diintegrasikan. Pada laju sedikit di atas batas ia mengorbit dan bisa kembali.
- Pengereman memakai dipol di ruang hampa dengan B tetap (indeks 3).
- Tabung elektron, lambatnya gelombang, dan jumlah elektron digambar tidak sesuai skala.
