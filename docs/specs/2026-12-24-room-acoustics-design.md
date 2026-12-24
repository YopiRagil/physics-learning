# Physic: Modul Akustik Ruangan — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 19 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `room-acoustics`, `src/core/physics/room-acoustics.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: pantulan, bahan, dan waktu dengung.
- Menengah: merancang gedung untuk ceramah atau orkestra.
- Lanjut: ragam ruangan dan frekuensi Schroeder.

## Bedanya dengan modul lain
Bunyi membahas gelombang berdiri di dawai dan pipa, Efek Doppler membahas desibel, Sonar membahas gema untuk jarak. Dengung ruangan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24; "ringkasan" berarti angkanya terbaca dari ringkasan halaman, bukan dari teksnya langsung.
- Rumus Sabine dan Eyring serta gema mulai 50–100 ms: https://en.wikipedia.org/wiki/Reverberation. Koefisien serap pada 500 Hz: https://en.wikipedia.org/wiki/Absorption_(acoustics).
- Gedung konser 1,5–2 s dan rumus ruang siaran dan konferensi 0,4 log(V + 62) − 0,38: https://en.wikipedia.org/wiki/Room_acoustics. Rentang ±25% untuk ceramah adalah pilihan kami.
- Ragam ruangan: https://en.wikipedia.org/wiki/Room_modes. Frekuensi Schroeder memakai akar: 2000√(T/V); hasil baca halamannya kehilangan tanda akar.
- Jarak kritis 0,057√(V/T): https://en.wikipedia.org/wiki/Critical_distance.
- Penyerapan udara diabaikan, jadi dengung ruang marmer besar terlalu panjang. Serapan dinding 5%, panel 90%, orang 0,45 m², dan 8 m³ tiap kursi adalah contoh.
