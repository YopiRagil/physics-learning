# Physic: Modul Kalender: Matahari dan Bulan — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 8 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `calendar`, `src/core/physics/calendar.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tahun kabisat dan pergeseran musim.
- Menengah: kalender Hijriah dalam kalender Masehi.
- Lanjut: daur Meton dan bulan sisipan.

## Bedanya dengan modul lain
Bumi, Bulan, dan Matahari membahas musim dan fase, Jam Matahari membahas waktu dalam sehari. Kalender belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Tahun tropis 365,24219 hari: https://en.wikipedia.org/wiki/Tropical_year. Aturan kabisat dan koreksi 10 hari pada 1582: https://en.wikipedia.org/wiki/Gregorian_calendar (terbaca dari ringkasan).
- Kalender Hijriah tabular (daur 30 tahun, 11 kabisat): https://en.wikipedia.org/wiki/Tabular_Islamic_calendar. Daur Meton: https://en.wikipedia.org/wiki/Metonic_cycle; bulan sinodis: https://en.wikipedia.org/wiki/Lunar_month.
- Rumus hari Julius untuk kalender tabular adalah pengetahuan umum. Hasilnya diperiksa: 1 Muharam 1 H jatuh pada 16 Juli 622 (Julius), sesuai halaman kalender Islam.
- Kriteria hilal MABIMS sengaja tidak dimuat karena tidak bisa dipastikan dari sumber yang dibaca. Layar dan pelajaran menyebut bahwa tanggal resmi ditetapkan pemerintah dan hitungan ini bukan untuk menentukan waktu ibadah.
