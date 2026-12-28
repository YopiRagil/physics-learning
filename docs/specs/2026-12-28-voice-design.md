# Physic: Modul Suara Manusia: Pita Suara dan Vokal — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: draf, belum diperiksa pemeriksa fisika. Pilihan isi usulan Claude (**[Saya]**).

## Tujuan (id `voice`, `src/core/physics/voice.ts`)
Ketiga tingkat beranimasi 3D.
- Dasar: potongan tenggorokan; udara paru-paru membuat pita suara buka-tutup (nada), bentuk mulut membentuk vokal a, i, u, e, o; grafik gelombang bunyi.
- Menengah: pita suara sebagai senar, dan saluran suara sebagai pipa tertutup di satu ujung; anak, helium, dan peringatan bahaya helium.
- Lanjut: model sumber dan penyaring, forman, peta vokal, dan harmonik yang jarang pada nada tinggi.

## Bedanya dengan modul lain
`sound` membahas gelombang berdiri pada dawai dan pipa secara umum; `timbre` membahas resep harmonik alat musik; `ear` membahas penerima bunyi. Modul ini tentang sumber suara manusia dan penyaringannya.

## Rumus
- Senar: f = (1/2L) √(σ/ρ), σ = F/A, ρ = 1.040 kg/m³.
- Pipa tertutup di pita suara: f_n = (2n − 1) v / 4L, tanpa koreksi ujung.
- Laju bunyi pada 37 °C: udara 331,3 √(T/273,15) = 353 m/s; helium murni √(γRT/M) = 1.036 m/s (γ = 5/3, M = 4,0026 g/mol). Perbandingannya 2,94.
- Penyaring: hasil kali H_k(f) = 1 / [1 − (f/F_k)² + j f B_k/F_k²] untuk lima resonansi. Sumber beserta pancaran bibir: 1/n (−12 dB per oktaf dari sumber, +6 dB per oktaf dari pancaran). Bunyi = sumber × penyaring.
- Bentuk gelombang: jumlah harmonik sampai 4 kHz dengan fase dari penyaring; fase sumber dianggap sama.
- Bukaan pita suara: naik 40%, turun 16%, tertutup 44% dari satu ulangan (gambaran saja).

## Sumber
- Model senar dan massa jenis jaringan 1,04 g/cm³: Titze, https://vocology.utah.edu/_resources/documents/how_does_a_singer_obtain_titze.pdf (ringkasan hasil pencarian, dokumennya tidak dibaca utuh).
- Model sumber dan penyaring, saluran sekitar 170 mm, helium mengubah resonansi tetapi tidak nada: https://www.phys.unsw.edu.au/jw/speechmodel.html (dibaca).
- Penyanyi sopran menyetel resonansi pertama ke f₀, mode pipa tertutup di satu ujung, vokal sulit dikenali pada nada tinggi: https://www.phys.unsw.edu.au/jw/soprane.html (dibaca).
- F₁, F₂, F₃ rata-rata pria, Peterson dan Barney (1952): https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html (dibaca). Kata acuan: father (a), beet (i), boot (u), bet (e), bought (o).
- Panjang saluran 16,9 cm (pria) dan 14,1 cm (perempuan): https://en.wikipedia.org/wiki/Vocal_tract (Goldstein 1980).
- Nada bicara pria 90–155 Hz, perempuan 165–255 Hz: https://en.wikipedia.org/wiki/Voice_frequency (Baken 2000).
- Panjang pita suara: https://en.wikipedia.org/wiki/Vocal_cords. Angkanya di halaman itu tidak seragam (dewasa 8–16 mm, 12–24 mm, dan pria 17,5–25 mm).
- Helium menggantikan oksigen dan korban jiwa: https://en.wikipedia.org/wiki/Helium.

## Penyederhanaan dan nilai contoh
- Contoh 16 mm, 150 mN, 10 mm² dipilih supaya nadanya di kisaran bicara pria; bukan hasil ukur. Contoh 8 mm (anak) memakai tarikan dan penampang yang sama supaya hanya panjang yang berubah.
- Saluran anak 10 cm: contoh, belum ada sumbernya.
- Vokal: rata-rata bahasa Inggris Amerika, bukan bahasa Indonesia. Data bahasa Indonesia (van Zanten dan van Heuven) ada, tetapi nilainya tidak dapat dibaca.
- Lebar puncak 60, 90, 150, 200, 250 Hz serta F₄ 3.500 dan F₅ 4.500 Hz: nilai contoh. Pada pengaturan bebas, F₃ = 2.500 Hz atau 300 Hz di atas F₂. Bila F₁ diatur lebih besar daripada F₂, keduanya ditukar.
- Penyaring tidak memengaruhi pita suara (model linear).
- Batas "mulai sulit" (f₀ > F₁/2) dan "dekat vokal" (jarak 0,15 pada peta logaritmik) pilihan sendiri.
- Perlambatan 400 kali (Dasar) dan 300 kali (pita suara). Gerak udara di saluran digambar 2 s per ayunan, tidak sebanding antarresonansi. Ukuran paru-paru dan ayunan pita suara tidak sesuai skala. Bola putih memperlihatkan embusan udara, bukan laju bunyi.
- "Pingsan tanpa merasa sesak lebih dahulu" dan kerusakan paru-paru oleh gas bertekanan: pengetahuan keselamatan umum, perlu dibaca pemeriksa. Tidak ada saran medis atau terapi suara.

## Angka acuan
Pita suara 16 / 10 / 8 mm (150 mN, 10 mm²): 119 / 190 / 237 Hz; 600 mN pada 16 mm: 237 Hz; 20 mm²: 84 Hz. Saluran 17 cm udara: 519, 1.557, 2.596 Hz; helium f₁ 1.524 Hz; 14 cm: 630 Hz; 10 cm: 883 Hz. Vokal pada 120 Hz, harmonik terkuat: a ke-6, i ke-2, u ke-2, e ke-4, o ke-5. Pada 800 Hz: a, u, o ke-1, harmonik lain lebih dari 30 dB di bawahnya.
