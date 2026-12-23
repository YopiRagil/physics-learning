# Physic: Modul Elektroskop dan Muatan Listrik — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; ini nomor 10 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `electroscope`, `src/core/physics/electroscope.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: menggosok batang lalu mengangkat serpihan kertas.
- Menengah: tiga cara memakai elektroskop: didekatkan, disentuhkan, dan dihubungkan ke tanah.
- Lanjut: sudut daun dari keseimbangan gaya, dan muatan yang bocor ke udara.

## Bedanya dengan modul lain
Listrik Statis mulai dari hukum Coulomb dan medan listrik; cara memberi muatan dan mendeteksinya belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Bagian elektroskop, cara menyentuh, urutan induksi, dan tanda muatan akhirnya: https://en.wikipedia.org/wiki/Electroscope.
- Deret triboelektrik sering tidak konsisten: https://en.wikipedia.org/wiki/Triboelectric_effect. Tanda muatan kaca–sutra dan plastik–wol tidak ada di halaman itu; keduanya dari pengetahuan umum buku pelajaran.
- Contoh buatan kami: muatan tiap gosokan (paling banyak 50 nC), muatan yang terinduksi (4 nC·cm / jarak), muatan yang pindah saat disentuh, dan lama kebocoran 30 dan 3 menit.
- Kertas terangkat bila ε₀E²/2 melebihi berat kertas 80 g/m². Ini taksiran: batang dianggap muatan titik dan kertas dianggap penghantar tipis.
- Persamaan sudut daun kami turunkan dari hukum Coulomb dengan muatan dan massa di ujung daun. Panah gaya di gambar dipotong bila terlalu panjang.
