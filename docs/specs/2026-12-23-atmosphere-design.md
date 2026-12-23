# Physic: Modul Lapisan Atmosfer — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; ini nomor 13 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `atmosphere`, `src/core/physics/atmosphere.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: naik dengan roket menembus empat lapisan, grafik suhu atau tekanan.
- Menengah: balon cuaca yang mengembang sampai pecah.
- Lanjut: udara stabil dan tidak stabil, dan inversi.

## Bedanya dengan modul lain
Tekanan Udara membahas barometer; Balon Udara membahas gaya angkat. Lapisan atmosfer dan kestabilannya belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Tabel suhu, laju perubahan, dan tekanan sampai 86 km: https://en.wikipedia.org/wiki/International_Standard_Atmosphere.
- Tiga perempat massa udara di bawah 11 km dan batas 100 km: https://en.wikipedia.org/wiki/Atmosphere_of_Earth. Rentang lapisan dan ozon 15–35 km hanya dari ringkasan halaman itu.
- Titik pada 100 km (195 K dan 0,032 Pa) dari atmosfer standar AS 1976 menurut pengetahuan umum; di antara 86 dan 100 km kami menyambungnya sendiri.
- Troposfer setebal 16–18 km di khatulistiwa, laju naik balon 5 m/s, dan ukuran balon tidak dicek ke halaman sumber.
- Pendinginan udara jenuh 6 °C/km adalah contoh; nilai sebenarnya bergantung pada suhu dan tekanan. Gumpalan tidak bercampur dan tidak bergesekan.
