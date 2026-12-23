# Physic: Modul Pengeras Suara dan Mikrofon — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `loudspeaker`, `src/core/physics/loudspeaker.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: gaya pada kumparan, dan kebalikannya sebagai mikrofon dinamis.
- Menengah: resonansi corong, redaman, dan taraf bunyi.
- Lanjut: pola pancaran corong bulat.

## Bedanya dengan modul lain
Bunyi membahas gelombang berdiri, motor listrik membahas putaran. Pengeras suara dan mikrofon belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- fs, Qes, Qms, Qts, dan faktor gaya Bℓ: https://en.wikipedia.org/wiki/Thiele/Small_parameters. Mikrofon dinamis sebagai kebalikannya: https://en.wikipedia.org/wiki/Loudspeaker. Arah senyap pertama 1,22 λ/d: https://en.wikipedia.org/wiki/Airy_disk. Semua dibaca 2026-12-23.
- p = ρSa/(2πr) tidak ditemukan di halaman yang dibaca; ini hasil baku untuk corong kecil pada dinding luas (integral Rayleigh).
- Data corong (12 g, 1.000 N/m, 133 cm², 6 Ω, Bℓ 6 T m, gesekan 1 kg/s) adalah contoh kami.
- Induktansi kumparan, lenturan corong, dan kotak pengeras suara diabaikan.
