# Physic: Modul Telinga: Dari Getaran Udara ke Nada — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `ear`, `src/core/physics/ear.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: letak nada di koklea.
- Menengah: tulang pendengaran dan impedans.
- Lanjut: arah bunyi dari selisih waktu.

## Bedanya dengan modul lain
Modul bunyi, sonar, dan Doppler membahas gelombangnya; telinga sebagai alat fisika belum ada. Isinya bukan nasihat medis.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Fungsi Greenwood dan panjang 35 mm: https://en.wikipedia.org/wiki/Greenwood_function (https://en.wikipedia.org/wiki/Cochlea menulis sekitar 30 mm). Jangkauan 20–20.000 Hz: https://en.wikipedia.org/wiki/Hearing_range.
- Perbandingan luas (14 sampai 20), pengungkit 1,3, penguatan nyata sekitar 20 dB, dan impedans cairan 1,5 × 10⁶: https://en.wikipedia.org/wiki/Middle_ear. Halaman-halaman itu bertentangan soal energi yang masuk tanpa tulang (0,05% dan 1/30); hitungan kami dari rumus baku memberi 0,11%. Impedans udara 413: https://en.wikipedia.org/wiki/Acoustic_impedance.
- Selisih waktu terbesar 660 µs: https://en.wikipedia.org/wiki/Interaural_time_difference (model kami 656 µs). Rumus Woodworth (r/v)(θ + sin θ) tidak ditemukan di halaman, dari pengetahuan umum. Batas nada berbeda-beda di sumber (800–1.600 Hz); kami menghitung batas selisih fase 180° dari samping.
- Bentuk selubung gelombang di selaput hanya gambaran.
