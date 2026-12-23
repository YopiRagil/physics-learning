# Physic: Modul Siklus Air dan Angin — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `weather`, `src/core/physics/weather.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: satu putaran siklus air.
- Menengah: angin laut dan angin darat selama sehari.
- Lanjut: limpasan hujan dan puncak debit sungai.

## Bedanya dengan modul lain
Kelembapan membahas uap di udara dan wujud zat membahas penguapan; perputaran air, angin lokal, dan banjir belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- 86% penguapan dari laut dan sekitar 9 hari di udara: https://en.wikipedia.org/wiki/Water_cycle. Panas laten 2.265 kJ/kg pada 100 °C: https://en.wikipedia.org/wiki/Latent_heat (dari ringkasan); 2,45 MJ/kg pada sekitar 20 °C dari pengetahuan umum.
- Sebab angin laut dan angin darat yang lebih lemah: https://en.wikipedia.org/wiki/Sea_breeze. Halaman menyebut tebalnya 1–2 km dan tidak memuat laju khas; tebal 500 m, suhu harian, dan faktor 0,4 adalah model contoh kami.
- Q = C i A tidak ditemukan: halaman Rational_method tidak ada dan https://en.wikipedia.org/wiki/Surface_runoff tidak memuatnya. Rumus ini dari pengetahuan umum. Nilai C 0,2 / 0,45 / 0,9, waktu tahan 4 / 2 / 0,6 jam, dan batas sungai 60 m³/s adalah contoh.
