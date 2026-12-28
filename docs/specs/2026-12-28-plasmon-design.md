# Physic: Modul Emas yang Berwarna Merah (Plasmon) — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: usulan dari daftar topik nano. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `plasmon`, `src/core/physics/plasmon.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar (`glass.ts`): cahaya putih mengenai air berisi butiran emas 20 nm atau perak 60 nm, lembaran emas padat, atau piala kaca berisi emas dan perak; warna apa yang lolos, ditelan, dan dilempar balik.
- Menengah (`cloud.ts`): awan elektron yang diayun medan cahaya, syarat resonansi Re ε = −2ε_m, puncak di udara / air / kaca, dan telan lawan lempar terhadap ukuran.
- Lanjut (`shape.ts`): batang emas (faktor depolarisasi, dua puncak), medan di celah dua bola, dan pemanasan air di sekitar satu bola.

## Bedanya dengan modul lain
Warna Langit membahas hamburan Rayleigh; Plasma membahas frekuensi plasma gas terion; Cahaya dan Warna membahas pencampuran warna; Spektroskopi membahas garis atom. Titik kuantum, kestabilan koloid, dan efek Tyndall ada di modul nano lain. Tidak ada klaim medis, khasiat, atau keamanan.

## Model
- ε = (n + ik)² dari tabel Johnson dan Christy, disambung kurva halus.
- Bola: hitungan lengkap (Mie, jumlah orde). Rumus bola kecil α = 4πa³(ε − ε_m)/(ε + 2ε_m), σ_telan = k Im α, σ_lempar = k⁴|α|²/6π dipakai pada ayunan (20 nm), batang, dan garis putus-putus.
- Pemeriksaan sendiri: untuk bola 4 nm kedua cara berselisih 0,2%.
- Dasar: hukum Beer-Lambert, tebal 1 cm; warna layar dari pencocokan warna CIE 1931 (rumus pendekatan), cahaya putih rata.
- Batang: elips putar kecil (Gans). Celah: dua dipol yang saling memengaruhi, tanpa keterlambatan. Panas: hantaran murni dari satu bola, ΔT = σ_telan I/(4πκa); naiknya terhadap waktu untuk daya tetap, kapasitas panas emas dan hambatan permukaan diabaikan.

## Sumber (dibaca 2026-12-28)
- Data n dan k emas dan perak: P. B. Johnson dan R. W. Christy, Phys. Rev. B 6, 4370 (1972), lewat berkas data refractiveindex.info (CC0).
- Puncak bola emas kecil di air sekitar 520 nm, bergeser ke merah dan melebar dengan ukuran: ringkasan pencarian dari arxiv.org/pdf/1702.04513 dan arxiv.org/pdf/2005.07324.
- Piala Lycurgus (British Museum, partikel sekitar 70 nm, perak dan emas): en.wikipedia.org/wiki/Lycurgus_Cup. Emas memberi merah pada cahaya lolos dan perak memberi hijau pada cahaya balik: Kool dkk. 2020, pmc.ncbi.nlm.nih.gov/articles/PMC6964654.
- Puncak memanjang batang naik hampir lurus dengan perbandingan panjang dan lebar: El-Sayed dkk. 1999, doi 10.1021/jp990183f (abstrak); arxiv.org/pdf/1809.11152.
- Pemanasan keadaan tetap dengan σ_telan: bentuk umumnya di pmc.ncbi.nlm.nih.gov/articles/PMC7606525; angka 4π diturunkan sendiri dari hantaran panas bola.
- Konstanta c dari `constants.ts`.

Tidak dibuka sumbernya (pengetahuan umum atau diturunkan, perlu dicek pemeriksa): jumlah Mie (Bohren dan Huffman), faktor L elips putar, rumus dua dipol, rumus pendekatan CIE (Wyman dkk. 2013), massa jenis emas 19.300 dan perak 10.490 kg/m³, κ air 0,6 W/(m·K), difusivitas panas air 1,43 × 10⁻⁷ m²/s, pemakaian butiran logam pada kaca patri, batas sekitar 10 nm untuk pelebaran puncak.

## Penyederhanaan dan nilai contoh
- Piala: butiran 70 nm, 70% perak, sifat campuran = rata-rata ε kedua logam (taksiran kasar; paduan sungguhan berbeda), kepekatan 0,4 per mm di puncak: contoh. Semua cahaya yang dilempar dianggap sampai ke layar, dan warnanya dicerahkan.
- Indeks kaca 1,50; bahan dianggap tidak bergantung panjang gelombang.
- Butiran digambar sangat besar dan sedikit; geseran awan elektron sangat dilebihkan; ayunan diperlambat 10¹⁵ kali; pemanasan diperlambat jutaan kali (angka di layar).
- Celah di bawah 20 nm: model dipol hanya perkiraan kasar (tertulis di layar).

## Angka acuan
Puncak bola 20 nm: 507 / 522 / 532 nm (udara / air / kaca; hitungan penuh di air 523). Re ε = −3,54 di 515 nm. Dasar emas 40 mg/L: 450 / 520 / 650 nm lolos 34 / 12 / 95%; perak 40 mg/L 1 / 45 / 86%; emas padat memantulkan 41 / 64 / 96%; piala 5 mm lolos 28 / 17 / 84%, balik 38 / 61 / 14%. Dilempar: 10 / 40 / 80 / 90 / 100 nm = 0,1 / 7 / 44 / 56 / 66%. Batang 2 / 3 / 4 / 5: 588 / 672 / 769 / 867 nm. Celah 4 / 10 / 14 / 20 / 40 nm: 13,1 / 7,9 / 6,13 / 4,5 / 2,3 kali; satu bola 6,12. Panas pada 1 mW/µm²: 20 / 40 / 80 / 100 nm = 5,1 / 22,9 / 61 / 55 °C.

## Untuk pemeriksa fisika
1. Apakah sebutan "elektron yang terikat" untuk serapan antar-pita cukup tepat untuk Menengah?
2. Apakah taksiran paduan pada piala layak ditampilkan, dengan label contoh?
3. Batas kewajaran model dua dipol pada celah 4–20 nm.
4. Puncak batang dibandingkan dengan data pengukuran di air.
