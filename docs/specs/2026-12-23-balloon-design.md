# Physic: Modul Balon Udara dan Balon Cuaca — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `balloon`, `src/core/physics/balloon.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: balon udara panas lepas landas, massa udara yang digeser dibandingkan dengan udara panas dan beban.
- Menengah: ketinggian tertinggi balon udara panas.
- Lanjut: balon cuaca yang mengembang sampai pecah.

## Bedanya dengan modul lain
Fluida statis membahas benda di dalam air, tekanan udara membahas tekanan terhadap ketinggian. Balon belum ada di modul lain.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Volume umum 2.800 m³ dan suhu terus-menerus paling tinggi sekitar 120 °C: https://en.wikipedia.org/wiki/Hot_air_balloon, dibaca 2026-12-23. Beban 600 kg adalah contoh.
- Balon cuaca (garis tengah awal sekitar 1,5 m, pecah pada 6–8 m, naik sekitar 300 m/menit, bisa melewati 35 km): NWS, https://www.weather.gov/upperair/factsheet, dibaca 2026-12-23. Massa karet tidak ditemukan pasti; 1 kg adalah contoh.
- Atmosfer standar internasional sampai 47 km; lapisan di atas 32 km (+2,8 K/km) dari pengetahuan umum, belum dicocokkan ulang.
- Balon dianggap bola dengan koefisien hambat 0,47. Suhu gas balon cuaca dianggap sama dengan udara luar dan karet tidak menambah tekanan.
- Percepatan lepas landas memakai massa tambahan setengah massa udara yang digeser (hasil untuk bola di aliran ideal).
