# Physic: Modul Sel Bahan Bakar Hidrogen — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang disetujui Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `fuel-cell`, `src/core/physics/fuel-cell.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: hidrogen melepas elektron ke kabel dan proton ke membran, lalu menjadi air bersama oksigen.
- Menengah: kurva tegangan terhadap arus dengan tiga kerugian, daya terbesar, dan tumpukan sel.
- Lanjut: 100 kWh listrik disimpan lewat hidrogen atau lewat baterai, batas ΔG/ΔH, dan tekanan tangki.

## Bedanya dengan modul lain
Baterai membahas potensial elektrode dan hambatan dalam, Sumber Energi membandingkan pembangkit, Mesin Carnot membahas batas mesin kalor, Mobil Listrik membahas pemakaian energi mobil. Reaksi yang terus diberi bahan, kurva kerugian, dan rantai energi hidrogen belum dibahas. Pemecahan air dibahas modul elektrolisis; di sini hanya disebut.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca sebagai teks pada 2026-12-24.
- ΔG = −237,13 kJ/mol, batas 83% pada 298 K, E° = 1,2291 V dengan perubahan −0,8456 mV/K, platina, membran, dan pengaturan air: https://en.wikipedia.org/wiki/Proton-exchange_membrane_fuel_cell. Angka 83% di halaman itu bertanda "citation needed", tetapi sama dengan hasil hitung. Halaman itu menulis ΔH −285,84; modul memakai 285,83 dari https://en.wikipedia.org/wiki/Electrolysis_of_water.
- Tegangan 0,6–0,7 V pada beban penuh, tiga jenis kerugian, efisiensi 40–60%, Grove 1838, pemakaian antariksa sejak 1960-an: https://en.wikipedia.org/wiki/Fuel_cell.
- 53 kWh listrik tiap kg hidrogen dan 39,4 kWh energi per kg (jadi 74%): https://en.wikipedia.org/wiki/Electrolysis_of_water.
- Tekanan tangki 350 dan 700 bar: https://en.wikipedia.org/wiki/Compressed_hydrogen. Hidrogen sekitar 5,7% dari massa tangki: https://en.wikipedia.org/wiki/Energy_density.
- Baterai litium-ion sampai 350 Wh/kg, efisiensi bolak-balik 85,5–97,6% tergantung arus: https://en.wikipedia.org/wiki/Lithium-ion_battery.
- Pembanding: https://en.wikipedia.org/wiki/Hydrogen_vehicle menulis mobil hidrogen 38% dan mobil baterai 80–95%. Setelan awal modul memberi 34% dan 90%.
- Mudah terbakar mulai 4% di udara, energi penyalaan 0,02 mJ: https://en.wikipedia.org/wiki/Hydrogen_safety. Kebanyakan hidrogen dibuat dari gas alam: https://en.wikipedia.org/wiki/Hydrogen_economy.
- Tidak ada di halaman yang dibaca: rumus kurva tegangan dalam bentuk ini (pengetahuan umum), rumus kerja menekan gas, dan koreksi ukuran molekul 15,84 cm³/mol (persamaan Noble–Abel, pengetahuan umum). Hasilnya 39,3 kg/m³ pada 700 bar. **Perlu diperiksa.**
- Nilai contoh: A 0,05 V, j₀ 10⁻⁴ A/cm², rembesan 2 mA/cm², hambatan membran 0,12 dan 0,35 Ω cm², rapat arus terbesar 1,6 dan 0,9 A/cm², luas 200 cm², kompresor 50%, sel 50%, baterai 90%.

## Penyederhanaan
- Dasar: tegangan tetap 0,7 V dan semua hidrogen terpakai. Muatan dan reaksi di pelat disederhanakan; nitrogen tidak digambar.
- Menengah: suhu tetap 80 °C, tekanan gas 1 atm, daya pompa udara dan pendingin tidak dikurangkan. Efisiensi memakai energi reaksi dengan air cair (1,48 V), jadi lebih kecil daripada angka yang memakai air uap. Efisiensi memakai semua hidrogen yang dialirkan.
- Lanjut: penekanan dihitung pada suhu tetap dari 1 bar. Pendinginan, kebocoran, daya simpan baterai yang berkurang sendiri, dan pembuatan alat tidak dihitung. Tangki digambar sebanding dengan akar pangkat tiga volumenya.

## Pemeriksaan
- Angka pelajaran dihitung dengan skrip node dari fungsi yang sama dengan layar.
- Netral terhadap mobil hidrogen: efisiensi dan berat sama-sama ditulis.
- Semua tingkat `reviewed: false` sampai pemeriksa fisika menyetujui.
