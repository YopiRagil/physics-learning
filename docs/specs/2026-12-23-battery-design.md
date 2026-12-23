# Physic: Modul Baterai: Dari Reaksi Kimia ke Arus — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `battery`, `src/core/physics/battery.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: sel dua logam, potensial baku, hukum Faraday.
- Menengah: susunan seri dan paralel, hambatan dalam.
- Lanjut: pengosongan sel litium-ion.

## Bedanya dengan modul lain
Rangkaian DC memakai baterai sebagai sumber jadi; di sini isi baterainya yang dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Reaksi sel Daniell dan 1,10 V: https://en.wikipedia.org/wiki/Daniell_cell. Potensial Zn, Mg, Fe, Cu: https://en.wikipedia.org/wiki/Standard_electrode_potential_(data_page). Dibaca 2026-12-23. Tembaga tertulis 0,337 V di halaman data dan 0,340 V di halaman sel Daniell; kami memakai 0,337 V.
- Interkalasi dan tegangan nominal 3,6–3,7 V: https://en.wikipedia.org/wiki/Lithium-ion_battery.
- Potensial perak 0,7996 V dan batas isi 4,2 V hanya dari ringkasan halaman, belum dicocokkan kata demi kata.
- Kurva tegangan litium, batas berhenti 2,8 V, serta hambatan dalam adalah contoh kami.
