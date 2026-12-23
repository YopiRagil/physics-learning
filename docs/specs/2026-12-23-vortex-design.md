# Physic: Modul Pusaran: Air, Tornado, dan Siklon — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `vortex`, `src/core/physics/vortex.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: pusaran Rankine di air.
- Menengah: angin, tekanan, dan dorongan tornado.
- Lanjut: siklon tropis dengan angin gradien.

## Bedanya dengan modul lain
Coriolis membahas angin geostrofik dan kerangka berputar, fluida dinamis membahas pipa. Pusaran belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Profil laju: https://en.wikipedia.org/wiki/Rankine_vortex. Tekanan bagian luar sebanding 1/r² dan permukaan inti parabola: https://en.wikipedia.org/wiki/Vortex. Δp = ρv² dan kedalaman v²/g kami turunkan dengan mengintegralkan ρv²/r.
- Skala EF: https://en.wikipedia.org/wiki/Enhanced_Fujita_scale. Lebar khas 80 m dan lebih dari 3 km: https://en.wikipedia.org/wiki/Tornado. Siklon jarang terbentuk di dalam 5°: https://en.wikipedia.org/wiki/Tropical_cyclone. Suhu laut 26–27 °C dan arah putar hanya dari ringkasan halaman itu. Persamaan angin gradien: https://en.wikipedia.org/wiki/Gradient_wind. Dibaca 2026-12-23.
- Pemeriksaan: penurunan 100 hPa setara 336 km/jam (EF5) menurut model. Ringkasan halaman tornado menyebut penurunan 100 mbar terukur di Manchester, South Dakota.
- Profil tekanan eksponensial siklon (Holland) dan B = 1,5 dari pengetahuan umum; halamannya tidak ditemukan (404). Kerapatan udara 1,15 kg/m³ adalah contoh.
- Kalimat tentang puting beliung dan dampak siklon di Indonesia perlu dicocokkan dengan BMKG.
