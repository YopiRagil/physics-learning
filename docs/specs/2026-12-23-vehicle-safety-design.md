# Physic: Modul Keselamatan Kendaraan: Sabuk, Airbag, dan Zona Remuk — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 4 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `vehicle-safety`, `src/core/physics/vehicle-safety.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tabrakan dengan dan tanpa sabuk.
- Menengah: zona remuk, impuls, dan gaya.
- Lanjut: bantalan kepala, airbag, dan HIC.

## Bedanya dengan modul lain
Gesekan sudah membahas jarak henti, Momentum membahas tumbukan bola dan impuls. Penumpang, zona remuk, dan airbag belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- HIC, jendela 15 ms, dan batas 700: https://en.wikipedia.org/wiki/Head_injury_criterion. Zona remuk: https://en.wikipedia.org/wiki/Crumple_zone. Airbag (di bawah 30 ms pada rancangan awal): https://en.wikipedia.org/wiki/Airbag.
- Angka 5% pada HIC 700 dikutip halaman HIC dari Mertz dkk. (1997).
- Jarak remuk 60 cm, sabuk 20 cm, ruang 50 cm, dasbor 8 cm, massa kepala 4,5 kg, kekakuan setir 500 kN/m, dan sisa gaya 30% saat bantalan memantul adalah contoh.
- Perlambatan dianggap tetap pada tingkat dasar dan menengah. HIC dihitung dari langkah 0,2 ms, jadi bisa berbeda beberapa persen dari hitungan yang lebih halus bila benturannya sangat singkat.
- Teks menyebut HIC sebagai angka uji kendaraan dan bukan alat menilai cedera.
