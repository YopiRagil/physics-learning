# Physic: Modul Mobil Listrik — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang disetujui Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `electric-car`, `src/core/physics/electric-car.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: aliran energi baterai → motor → roda, dan rem regeneratif yang mengembalikan sebagian.
- Menengah: pemakaian energi dan jangkauan pada laju tetap (udara, ban, tanjakan, kabin).
- Lanjut: pacuan 0–100 km/jam dengan tiga batas: torsi, daya, dan cengkeraman ban.

## Bedanya dengan modul lain
Motor Listrik membahas cara motor berputar dan slip, Baterai membahas sel dan hambatan dalam, Hambatan Udara membahas benda jatuh, Gesekan membahas jarak berhenti, Mesin 4 Langkah membahas siklus bensin, Keselamatan Kendaraan membahas tabrakan, Arus Pusar membahas rem magnet. Neraca energi mobil, kWh per 100 km, dan kurva torsi–daya belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca langsung sebagai teks pada 2026-12-24.
- Lebih dari 77% energi listrik sampai ke roda: https://en.wikipedia.org/wiki/Electric_car. Nilai 85% di modul ini adalah contoh.
- Energi rem yang kembali: https://en.wikipedia.org/wiki/Regenerative_braking menulis sekitar separuh, tetapi https://en.wikipedia.org/wiki/Electric_car menulis paling banyak seperlima. **Kedua halaman tidak sepakat**, jadi bagiannya dibuat slider (0–70%, awal 50%) dan pelajarannya menyebut angkanya berbeda-beda.
- Koefisien gelinding ban mobil biasa di beton 0,010–0,015: https://en.wikipedia.org/wiki/Rolling_resistance. Modul memakai 0,010.
- Koefisien hambatan mobil modern 0,25–0,3: https://en.wikipedia.org/wiki/Automobile_drag_coefficient. Modul memakai 0,27. Luas depan 2,2 m² adalah contoh; luas hambatnya 0,59 m², di bawah rata-rata 8 kaki persegi (0,74 m²) di halaman itu.
- Pembanding pemakaian: sekitar 38 MJ per 100 km (10,6 kWh): https://en.wikipedia.org/wiki/Energy_efficiency_in_transport. Modul memberi 9–14 kWh per 100 km pada 45–90 km/jam dengan daya kabin 1 kW.
- Torsi motor merata pada laju rendah: https://en.wikipedia.org/wiki/Electric_car. Pelemahan medan untuk menaikkan laju: https://en.wikipedia.org/wiki/Brushed_DC_electric_motor (dijelaskan untuk motor DC). Roda gigi reduksi: https://en.wikipedia.org/wiki/Traction_motor.
- Gesekan karet di beton 1,0 (kering, statis) dan 0,45–0,75 (basah, kinetis): https://en.wikipedia.org/wiki/Friction. Halaman yang sama juga memuat 0,30 untuk basah statis. Nilai 0,9 / 0,5 / 0,2 (salju) adalah contoh; nilai salju tidak ada di halaman yang dibaca.
- Tidak ada di halaman yang dibaca: model torsi tetap lalu daya tetap sebagai rumus, batas arus dan tegangan sebagai penyebabnya, serta alasan rem gesek tetap dipakai saat baterai penuh. Semuanya pengetahuan umum. **Perlu diperiksa.**
- Contoh: massa 1.600 kg, jari-jari roda 0,33 m, 55% berat di poros penggerak, batas putaran motor 16.000 per menit.

## Penyederhanaan
- Dasar: hambatan udara dan ban diabaikan; percepatan dan perlambatan 2 m/s².
- Menengah: efisiensi tetap di semua laju, arah balik juga 85%, massa tidak berubah walau baterainya lebih besar. Karena itu laju paling hemat (sekitar 38 km/jam pada daya kabin 1 kW) hanya perkiraan. Kemiringan digambar 2 kali.
- Lanjut: rugi roda gigi, perpindahan beban ke belakang, dan massa putar roda diabaikan. Batas ban memakai berat diam. Roda gigi digambar dua tingkat dengan perbandingan total yang benar; putarannya diperlambat.
