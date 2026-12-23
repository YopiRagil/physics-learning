# Physic: Modul Lempeng Tektonik dan Gunung Api — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 7 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `tectonics`, `src/core/physics/tectonics.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tiga gerak batas lempeng.
- Menengah: laju lava menurut jenis, lereng, dan tebal.
- Lanjut: gelembung air dalam magma dan letusan.

## Bedanya dengan modul lain
Bagian Dalam Bumi membahas lapisan dan panas bumi, Gempa Bumi membahas gelombang seismik. Gerak lempeng dan gunung api belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Laju, jenis batas, dan tebal lempeng: https://en.wikipedia.org/wiki/Plate_tectonics (terbaca dari ringkasan). Laju Lempeng Australia 6,0–7,3 cm/tahun: https://en.wikipedia.org/wiki/Australian_plate.
- Kekentalan, silika, dan suhu: https://en.wikipedia.org/wiki/Magma dan https://en.wikipedia.org/wiki/Lava. Nilai andesit 3.500 Pa·s di halaman itu berlaku pada 1.200 °C, sedangkan layar menulis 1.000 °C; pada suhu itu andesit sungguhan lebih kental.
- VEI Merapi 2010 dan Tambora 1815: https://en.wikipedia.org/wiki/Volcanic_Explosivity_Index.
- Persamaan Jeffreys, kelarutan air n = s√p dengan s = 4,11 × 10⁻⁶, batas pecah 75%, dan laju kuku tumbuh adalah pengetahuan umum. Batas aliran deras memakai koefisien hambatan contoh 0,01.
- Hukum kelarutan yang sama dipakai untuk ketiga magma; untuk basal hanya kasar. Hal ini ditulis di layar.
