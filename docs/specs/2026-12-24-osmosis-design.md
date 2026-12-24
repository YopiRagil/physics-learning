# Physic: Modul Osmosis dan Tekanan Osmotik — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar topik tanpa batas jenjang. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `osmosis`, `src/core/physics/osmosis.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: bak bersekat membran dengan air gula (sisi mana yang naik) dan sel sayuran di air garam (kencang atau mengerut).
- Menengah: Π = i c R T, tinggi kolom saat seimbang dengan benda pembanding satu skala, dan osmosis terbalik air laut.
- Lanjut: kerja terkecil memisahkan garam, aliran di sepanjang membran, larutan pekat (koefisien osmotik), dan kaitan dengan entropi.

## Bedanya dengan modul lain
Gerak Brown membahas penyebaran acak dan koefisien difusi. Tekanan pada Tubuh dan Tumbuhan membahas tarikan air di pohon. Modul ini tentang membran yang menahan zat terlarut. Tidak ada saran medis, infus, atau takaran.

## Penjelasan mekanisme (**pemeriksa fisika mengonfirmasi**)
Teks menghindari dua penjelasan yang lazim tetapi ditolak halaman Wikipedia "Osmosis": air berdifusi karena "kepekatan air" lebih rendah, dan gula menarik atau mengikat air. Yang dipakai: zat terlarut terpental dari membran dan ikut mendorong air menjauhi membran, sehingga dorongan air di mulut lubang pada sisi larutan lebih lemah. Tingkat Lanjut memakai potensial kimia. Kalimat mekanisme ini rumusan sendiri dari gagasan "aliran yang didorong tekanan".

## Sumber (dibaca 2026-12-24)
- Π = −(RT/V) ln a, Π = i c R T, air laut sekitar 27 atm: https://en.wikipedia.org/wiki/Osmotic_pressure.
- Mekanisme, contoh irisan kentang di air garam: https://en.wikipedia.org/wiki/Osmosis. Pembahasan mekanisme: F. Borg, arXiv physics/0305011 (hanya abstrak dibaca).
- Tekanan pompa 40–82 bar, air laut sekitar 27 bar, sekitar 3 kWh/m³: https://en.wikipedia.org/wiki/Reverse_osmosis.
- Kerja terkecil sekitar 1 kWh/m³: https://en.wikipedia.org/wiki/Desalination.
- Koefisien osmotik NaCl 25 °C, 1 bar: Pitzer, Peiper, Busey 1984, Tabel A-9, https://srd.nist.gov/jpcrdreprint/1.555709.pdf. Nilai tabel 0,1; 0,5; 1; 2; 3; 4; 5; 6 mol/kg: 0,933; 0,922; 0,935; 0,984; 1,045; 1,114; 1,190; 1,272. Rumus Pitzer di kode (0,3915; 0,0765; 0,2664; 0,00127, dari ingatan) memberi 0,932; 0,921; 0,936; 0,984; 1,046; 1,116; 1,192; 1,273: selisih paling besar 0,002.
- R = k N_A dari `constants.ts`.

## Penyederhanaan dan nilai contoh
- Massa molar gula 342,3 dan NaCl 58,44 g/mol, massa jenis air 997 kg/m³: pengetahuan umum, tidak dicari sumbernya. ρ dianggap tetap terhadap suhu dan zat terlarut.
- Bak: kedua sisi mulai 30 cm, luas sama; sisi yang naik ikut menjadi encer. Waktu dan laju tidak nyata (menuju akhir secara eksponensial).
- Sel: isi 300 mol/m³ adalah nilai contoh, seluruh isi dianggap air, dinding tidak meregang. Tekanan dinding 7,4 bar di air murni mengikuti nilai contoh itu.
- Kolom: pipa sangat sempit, tidak ada pengenceran.
- Air laut diganti NaCl murni dengan rumus ideal: 29,7 bar, sekitar 8% di atas nilai sebenarnya (rumus dengan φ pada 0,6 mol/kg: 27,4 bar).
- Kerja: w = (Π₀/r) ln[1/(1−r)], diturunkan sendiri dari ∫Π dV; sama dengan T|ΔS| gas ideal. Tekanan tetap: Π₀/(1−r), dengan energi sisa air asin dipakai lagi seluruhnya.
- Aliran: J = A(P − Π) di sepanjang membran, A = 1 L/(m² jam bar) nilai contoh; tanpa penumpukan garam di permukaan, tanpa kebocoran, tanpa rugi tekanan.
- Larutan pekat: 111 molekul air dengan 2m pasang ion memberi perbandingan yang benar (55,5 mol air per kg). Alasan φ < 1 dan φ > 1 adalah pengetahuan umum tentang larutan elektrolit.

## Angka acuan
Bak: kanan 100 / 200 mg/L, kiri 0: 6,7 / 12,3 cm; 100 lawan 200: 5,4 cm. Sel: garam 0 / 0,5 / 1 / 2 / 4%: isi 100 / 100 / 88 / 44 / 22%, dinding 7,4 / 3,2 / 0 / 0 / 0 bar. Kolom: gula 10 mmol/L 25 °C 24,8 kPa, 2,54 m; 60 °C 27,7 kPa, 2,83 m; garam 10: 49,6 kPa, 5,07 m. Air garam 35 g/L: 29,7 bar (60 °C: 33,2). Kerja 35 g/L, 50 / 60 / 80%: 1,14 / 1,26 / 1,66 kWh/m³; tetap 1,65 / 2,06 / 4,12; akhir 59,4 / 74,2 / 148 bar. Aliran 35 g/L, 55 bar, 20 / 40 / 80 m²: 34,6 / 44,2 / 46,0%, batas 46,0%; 40 m², 60 / 65 bar: 49,4 / 53,7%. Pekat 1 / 2,5 / 6 mol/kg: 46,3 / 125,3 / 377,6 bar; ideal 49,4 / 123,6 / 296,6.
