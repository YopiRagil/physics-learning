# Physic: Modul Termos dan Isolasi Panas — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 9 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `insulation`, `src/core/physics/insulation.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: empat wadah minuman panas.
- Menengah: kaca ganda: gas, lebar celah, dan lapisan pemantul.
- Lanjut: jari-jari kritis isolasi pipa.

## Bedanya dengan modul lain
Perpindahan Kalor membahas konduksi batang, dinding satu lapis, dan radiasi satu benda. Termos, celah gas, dan jari-jari kritis belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Cara kerja termos dan kebocoran lewat leher: https://en.wikipedia.org/wiki/Vacuum_flask. Radiasi antara dua permukaan: https://en.wikipedia.org/wiki/Multi-layer_insulation. Jari-jari kritis k/h: https://en.wikipedia.org/wiki/Thermal_insulation. Daya hantar udara 0,026: https://en.wikipedia.org/wiki/List_of_thermal_conductivities.
- Kebocoran kalor keempat wadah (1,1; 0,6; 0,15; 0,045 W/°C untuk satu liter) adalah nilai contoh.
- Rumus gas yang berputar di celah tegak (Nu = 0,0605 Ra^1/3, paling kecil 1), sifat argon, koefisien udara 8 dan 23 W/m²°C, serta emisivitas kaca 0,84 dan lapisan 0,1 adalah pengetahuan umum.
- Sinar matahari yang tembus kaca tidak dihitung; hal ini ditulis di layar.
