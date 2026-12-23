# Physic: Modul Bahan Magnet dan Histeresis — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `ferromagnet`, `src/core/physics/ferromagnet.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: domain, magnet sementara dan magnet tetap.
- Menengah: lingkar histeresis dan rugi panas.
- Lanjut: suhu Curie dengan medan rata-rata.

## Bedanya dengan modul lain
Medan magnet membahas arus dan gaya; sifat bahannya belum ada di modul lain.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Koersivitas: https://en.wikipedia.org/wiki/Coercivity (besi mentah 0,16; baja listrik 0,032–0,072; alnico 30–150; NdFeB 800–950 kA/m). Nilai kami berada di dalam rentang itu. Luas lingkar menjadi panas juga dari halaman ini.
- Ukuran dan sebab domain: https://en.wikipedia.org/wiki/Magnetic_domain. Suhu Curie: https://en.wikipedia.org/wiki/Curie_temperature (kobalt 1.400 K di halaman; sumber lain sering menulis 1.388 K). Hukum Curie–Weiss: https://en.wikipedia.org/wiki/Curie%E2%80%93Weiss_law. Dibaca 2026-12-23.
- Halaman https://en.wikipedia.org/wiki/Magnetic_hysteresis menyebut besi sebagai magnet keras; ini bertentangan dengan tabel koersivitas, jadi tidak kami ikuti.
- Tidak ditemukan di halaman yang dibaca: m = tanh(m Tc/T) (hasil baku medan rata-rata untuk spin 1/2), koersivitas baja keras 4 kA/m, kemagnetan jenuh, dan kerapatan bahan (pengetahuan umum).
- Bentuk lingkar berasal dari model banyak elemen gesek buatan kami: koersivitasnya tepat, tetapi remanensi dan kelengkungannya hanya contoh. Rugi 2,2 W/kg tidak dicocokkan dengan data pabrik.
