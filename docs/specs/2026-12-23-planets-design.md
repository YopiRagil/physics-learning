# Physic: Modul Planet dan Asteroid — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 6 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `planets`, `src/core/physics/planets.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: ukuran, gravitasi, dan lompatan di sembilan benda langit.
- Menengah: laju lepas dan gas yang tertahan.
- Lanjut: sabuk asteroid dan celah Kirkwood.

## Bedanya dengan modul lain
Bumi, Bulan, dan Matahari membahas musim dan fase Bulan, Hukum Kepler membahas orbit, Komet membahas meteor. Perbandingan planet, atmosfer, dan sabuk asteroid belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Data planet: https://en.wikipedia.org/wiki/List_of_gravitationally_rounded_objects_of_the_Solar_System. Data Bulan terbaca dari ringkasan halaman dan cocok dengan pengetahuan umum. Suhu Merkurius memakai nilai tertinggi (440 K); suhu planet raksasa bukan suhu permukaan.
- Gravitasi dari tabel (di khatulistiwa) lebih kecil sampai 11% daripada hitungan bola seragam untuk planet raksasa, karena planet itu pepat dan berputar cepat.
- Sabuk asteroid (jarak rata-rata sejuta km, 3% massa Bulan, Ceres sekitar 950 km): https://en.wikipedia.org/wiki/Asteroid_belt. Celah: https://en.wikipedia.org/wiki/Kirkwood_gap; hitungan kami cocok sampai 0,001 au.
- Patokan 6 kali laju molekul untuk gas yang bertahan lama adalah pengetahuan umum. Patokan ini salah untuk helium di Bumi dan udara Mars; hal itu ditulis di layar dan di pelajaran.
- Jarak rata-rata Ceres 2,77 au dan kelompok Hilda yang terlindung: pengetahuan umum (letak 3:2 dari halaman celah Kirkwood).
- Alasan orbit menjadi lonjong pada resonansi dijelaskan secara kualitatif. Simulasi hanya menunjukkan pola pertemuan.
