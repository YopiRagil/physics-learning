# Physic: Modul Panci Presto dan Diagram Fase — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 10 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `phase-diagram`, `src/core/physics/phase-diagram.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: suhu didih dan lama masak menurut tekanan dan ketinggian.
- Menengah: katup, daya api, dan uap yang terbuang.
- Lanjut: diagram fase air dan karbon dioksida.

## Bedanya dengan modul lain
Wujud Zat (tingkat lanjut) membahas titik didih sebagai fungsi tekanan. Modul ini membahas lama masak, katup, dan diagram fase lengkap.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Tabel tekanan, suhu, dan lama masak: https://en.wikipedia.org/wiki/Pressure_cooker. Aturan dua kali tiap 10 °C cocok dengan tabel itu (110 °C: 50%; 121 °C: 23%). Di bawah 100 °C aturan itu ekstrapolasi.
- Tekanan uap air: https://en.wikipedia.org/wiki/Antoine_equation (dua rentang; sambungannya digeser ke 101 °C supaya air mendidih tepat pada 100 °C). Udara: https://en.wikipedia.org/wiki/Barometric_formula.
- Titik tripel: https://en.wikipedia.org/wiki/Triple_point. Titik kritis: https://en.wikipedia.org/wiki/Critical_point_(thermodynamics). Garis leleh es −13,5 MPa/K: https://en.wikipedia.org/wiki/Clausius%E2%80%93Clapeyron_relation. Kalor sublimasi 51,1 dan 25 kJ/mol: https://en.wikipedia.org/wiki/Enthalpy_of_sublimation (halaman itu tanpa rujukan untuk air).
- Garis leleh CO₂ 5 MPa/K, kalor uap 2,2 MJ/kg di atas 100 °C, dan pemakaian CO₂ superkritis untuk kopi adalah pengetahuan umum.
- CO₂ pada 1 atm dihitung menyublim pada −79,3 °C; nilai yang umum dikutip −78,5 °C.
- Kebocoran kalor 2,5 W/°C dan kapasitas kalor panci 1.350 J/°C adalah nilai contoh.
