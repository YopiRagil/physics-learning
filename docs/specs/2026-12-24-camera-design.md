# Physic: Modul Kamera: Lensa, Pajanan, dan Fokus — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 15 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `camera`, `src/core/physics/camera.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: panjang fokus, sensor, dan sudut pandang.
- Menengah: bukaan, rana, ISO, dan nilai pajanan.
- Lanjut: lingkaran kabur, kedalaman bidang tajam, dan difraksi.

## Bedanya dengan modul lain
Optik Geometri membahas pembentukan bayangan, Mata membahas fokus mata, Alat Optik membahas perbesaran. Kamera belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Sudut pandang (50 mm: 39,6° mendatar): https://en.wikipedia.org/wiki/Angle_of_view_(photography).
- EV dan nilai tempat pada ISO 100: https://en.wikipedia.org/wiki/Exposure_value. Angka f: https://en.wikipedia.org/wiki/F-number. Aturan f/16: https://en.wikipedia.org/wiki/Sunny_16_rule.
- Lingkaran kabur dan batas 0,029 mm: https://en.wikipedia.org/wiki/Circle_of_confusion. Batas dekat dan jauh kami turunkan dari rumus itu. Jarak hiperfokal: https://en.wikipedia.org/wiki/Hyperfocal_distance (contoh halaman itu, c = 0,03 mm, 10,467 m; dengan 0,029 mm hasil kami 10,8 m).
- Jari-jari piringan Airy 1,22 λN: https://en.wikipedia.org/wiki/Airy_disk; diameternya dua kali. Goyangan foton √N: https://en.wikipedia.org/wiki/Shot_noise.
- Ukuran sensor APS-C dan ponsel, laju bola 5 m/s, terang foto, dan bintik adalah contoh.
