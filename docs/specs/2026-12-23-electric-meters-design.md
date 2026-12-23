# Physic: Modul Alat Ukur Listrik — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga modul berikutnya setelah daftar 14 topik SMP selesai; topiknya dipilih Claude karena belum ada di modul lain (**[Saya]**).

## Tujuan (id `electric-meters`, `src/core/physics/electric-meters.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: memasang voltmeter dan amperemeter, membaca skala, memilih batas ukur.
- Menengah: memperbesar batas ukur dengan shunt dan resistor seri.
- Lanjut: jembatan Wheatstone dengan sensor suhu Pt100.

## Bedanya dengan modul lain
Rangkaian Listrik DC membahas hukum Ohm dan Kirchhoff. Alat ukurnya sendiri belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Amperemeter dipasang seri, dan akibat memasangnya paralel: https://en.wikipedia.org/wiki/Ammeter. Voltmeter paralel dengan resistor seri: https://en.wikipedia.org/wiki/Voltmeter.
- Shunt: https://en.wikipedia.org/wiki/Shunt_(electrical). Rumus umum R_g/(n − 1) dan (n − 1)R_g tidak ada di halaman itu; kami menurunkannya dari hukum Ohm.
- Syarat seimbang dan tegangan jembatan: https://en.wikipedia.org/wiki/Wheatstone_bridge (penamaan resistor kami berbeda).
- Pt100: https://en.wikipedia.org/wiki/Resistance_thermometer. Koefisien A, B, dan C hanya terbaca dari ringkasan halaman itu; hasilnya 138,51 Ω pada 100 °C cocok dengan alpha 0,00385.
- Hambatan dalam baterai 0,5 Ω, hambatan amperemeter 0,1 Ω, sekring 2 A, dan kumparan 1 mA adalah contoh.
