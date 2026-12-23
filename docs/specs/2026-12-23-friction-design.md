# Physic: Modul Gesekan: Rem, Ban, dan Pelumas — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `friction`, `src/core/physics/friction.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: jarak berhenti sepeda.
- Menengah: luas sentuh nyata.
- Lanjut: lapisan oli dan kurva Stribeck.

## Bedanya dengan modul lain
Hukum Newton memuat gesekan statis dan kinetis pada balok; gesekan dalam kehidupan sehari-hari dan pelumasan belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- v²/(2μg), waktu reaksi 1 s, dan μ 0,7: https://en.wikipedia.org/wiki/Braking_distance. Karet di beton basah 0,45–0,75: https://en.wikipedia.org/wiki/Friction (dari ringkasan). μ pasir 0,3 dan es 0,1 adalah contoh kami.
- Luas sentuh nyata sangat kecil dan tumbuh dengan tekanan (Bowden dan Tabor), serta hukum Amontons: https://en.wikipedia.org/wiki/Friction. Kekerasan 30, 1.500, dan 50 MPa adalah nilai contoh.
- Tiga keadaan pelumasan: https://en.wikipedia.org/wiki/Stribeck_curve. Rumus tebal lapisan √(0,96 η v L / P) dibuat dari bentuk umum bantalan miring dan TIDAK ada di halaman itu; pembagian beban e^(−(h/3 μm)²) adalah model contoh kami.
