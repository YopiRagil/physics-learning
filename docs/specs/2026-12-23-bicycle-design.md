# Physic: Modul Sepeda dan Roda Gigi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `bicycle`, `src/core/physics/bicycle.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: rasio gir dan laju.
- Menengah: gaya kayuh di tanjakan.
- Lanjut: daya melawan udara, ban, dan tanjakan.

## Bedanya dengan modul lain
Pesawat sederhana memuat pengungkit, katrol, dan bidang miring; roda gigi dan sepeda belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Rasio gir dan jarak tiap kayuhan: https://en.wikipedia.org/wiki/Bicycle_gearing. Keliling roda 2,1 m dihitung dari ukuran 700C.
- Rumus daya, C_rr 0,003–0,006, daya sekitar satu jam 2,2 W/kg untuk orang yang tidak berlatih, dan efisiensi penerus daya: https://en.wikipedia.org/wiki/Bicycle_performance. Luas hambat 0,6 m² tidak ada di halaman itu dan merupakan contoh.
- Batas ringan (25%) dan terlalu berat (60% berat badan) untuk gaya kayuh adalah contoh kami.
