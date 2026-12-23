# Physic: Modul Kapal dan Kapal Selam — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `ship`, `src/core/physics/ship.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: muatan tongkang dan garis muat.
- Menengah: tangki pemberat kapal selam.
- Lanjut: metasenter dan kapal terbalik.

## Bedanya dengan modul lain
Fluida statis memuat gaya apung pada balok; muatan, kapal selam, dan stabilitas belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Air tawar 1.000 dan air laut 1.025 kg/m³ serta tanda muat: https://en.wikipedia.org/wiki/Load_line_(watercraft). Cara mengisi dan mengosongkan tangki: https://en.wikipedia.org/wiki/Ballast_tank.
- KM = KB + BM, BM = I/V, GM kecil atau negatif berbahaya: https://en.wikipedia.org/wiki/Metacentric_height. Rumus waktu ayunan di halaman itu rusak saat diambil; kami memakai 2πk/√(g GM) tanpa massa air tambahan, dengan k = 0,4 B (contoh). Halaman menyebut GZ = GM sin φ cocok sampai sekitar 15°; kami memakai rumus dinding tegak (pengetahuan umum) sampai 50°, yang di luar batas berlakunya untuk sudut besar.
- Ukuran tongkang dan kapal selam, hambatan air, dan massa tambahan 50% adalah contoh.
