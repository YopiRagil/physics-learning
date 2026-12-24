# Physic: Modul Layar: Piksel, LCD, dan OLED — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 14 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `display`, `src/core/physics/display.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: piksel, warna campuran, dan batas ketajaman mata.
- Menengah: sel LCD: polarisator, kristal cair, dan filter.
- Lanjut: kontras LCD dan OLED di tempat terang.

## Bedanya dengan modul lain
Polarisasi membahas polarisator, Warna dan Cahaya membahas pencampuran warna. Cara kerja layar belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Rumus ppi (21,5 inci FHD = 102,46): https://en.wikipedia.org/wiki/Pixel_density. Batas 1 menit busur untuk mata biasa: https://en.wikipedia.org/wiki/Retina_display; halaman itu juga menyebut mata yang lebih tajam, sekitar 0,6 menit busur.
- Pilinan 90°, tegangan mulai 0,9 V, dan 90% gelap pada 1,4 V (campuran tahun 1972): https://en.wikipedia.org/wiki/Twisted_nematic_field_effect. Bentuk kurva di antaranya buatan kami.
- Bagian yang lolos dari polarisator (0,45), filter (0,30), dan bukaan (0,60) adalah contoh; halaman sumber tidak memberi angkanya.
- Monitor LCD sekitar 1.000 : 1 dan turunnya kontras karena pantulan: https://en.wikipedia.org/wiki/Contrast_ratio. Angka 1.000.000 : 1 untuk OLED adalah klaim produsen yang terbaca dari ringkasan https://en.wikipedia.org/wiki/OLED.
- Terang ruangan: https://en.wikipedia.org/wiki/Lux (50, 320–500, 1.000, dan 32.000–100.000 lux). Pantulan ρE/π untuk permukaan yang memantul merata berasal dari pengetahuan umum.
