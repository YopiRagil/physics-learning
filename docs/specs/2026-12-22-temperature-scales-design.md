# Physic: Modul Skala Suhu dan Termometer — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "2 materi berikutnya" (dari daftar materi dasar SMP: skala suhu dan termometer). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Skala Celsius, Reamur, Fahrenheit, dan Kelvin serta cara membuat termometer muncul hanya sekilas di `thermo` dan `gas`. Materi SMP dasar yang belum punya modul sendiri. **[Saya]**

## 2. Tujuan (id `temperature-scales`, rumus di `src/core/physics/temperature-scales.ts`)
- **Dasar (`convert`):** empat termometer berdampingan dengan tinggi cairan yang sama. Titik tetap: es melebur 0 °C = 0 °R = 32 °F = 273,15 K; air mendidih (tekanan atmosfer standar) 100 °C = 80 °R = 212 °F = 373,15 K. Rumus: R = (4/5) C; F = (9/5) C + 32; K = C + 273,15. Satu langkah Kelvin sama besar dengan satu langkah Celsius; Kelvin ditulis "K" tanpa tanda derajat. Contoh -40: Celsius dan Fahrenheit sama. Slider: `celsius` (°C). Layar: empat termometer, keempat angka, dua titik tetap sebagai garis acuan.
- **Menengah (`calibrate`):** termometer dengan skala sendiri "X" yang dikalibrasi dengan dua titik tetap: membaca `low` °X saat es melebur dan `high` °X saat air mendidih. Pembacaan X = low + (high − low) × C/100; C = 100 (X − low)/(high − low); satu °X = 100/(high − low) °C. Perbandingan (X − low)/(high − low) = C/100 sama di semua skala. Slider: `low` (°X di titik es), `high` (°X di titik didih), `celsius`. Layar: termometer Celsius dan termometer X dengan tinggi cairan sama (rentang gambar −20 sampai 120 °C), pembacaan X dan satu derajat X dalam derajat Celsius.
- **Lanjut (`gas`):** termometer gas volume tetap. Untuk gas ideal dengan jumlah dan volume tetap, p = p₀ (T + 273,15)/273,15, p₀ tekanan pada 0 °C. Grafik p terhadap T: garis lurus yang dipotong ke p = 0 di −273,15 °C (nol mutlak) untuk berapa pun p₀. Slider: `p0` (kPa), `temperature` (°C). Layar: tabung gas bertekanan dengan manometer sederhana (nilai saja), grafik p–T dengan garis yang dipilih dan dua garis redup p₀ lain, titik suhu terpilih, perpotongan di −273,15 °C; angka p, p/p₀, T dalam K, kemiringan kPa per K.

## 3. Bukan tujuan
Skala Rankine/Rømer, kalibrasi dengan titik tripel, ITS-90, termokopel, termistor, termometer inframerah, termometer klinis dan nilai suhu tubuh, koreksi gas nyata (gas nyata mencair sebelum mencapai nol mutlak), hukum ketiga termodinamika.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
R = 0,8 C; F = 1,8 C + 32; K = C + 273,15 (0 °C = 273,15 K, nilai yang diterima umum; SMP sering membulatkan 273). Kalibrasi linear dua titik. p/T tetap untuk gas ideal pada volume tetap (hukum Gay-Lussac/Amontons).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `celsius` (°C) | −40–120 langkah 1 | 25 |
| Menengah | `low` (°X di titik es) | −20–20 langkah 5 | −10 |
| Menengah | `high` (°X di titik didih) | 80–200 langkah 10 | 110 |
| Menengah | `celsius` (°C) | −20–120 langkah 5 | 40 |
| Lanjut | `p0` (kPa) | 50–150 langkah 10 | 100 |
| Lanjut | `temperature` (°C) | −250–350 langkah 10 | 100 |

## 6. Nilai acuan (dari `temperature-scales.ts`, sudah dicek di Node)
- Dasar: 25 °C → 20 °R; 77 °F; 298,15 K. 37 °C → 29,6 °R; 98,6 °F; 310,15 K (angka saja, tanpa makna kesehatan). 0 °C → 0 °R; 32 °F; 273,15 K. 100 °C → 80 °R; 212 °F; 373,15 K. 120 °C → 96 °R; 248 °F; 393,15 K. −40 °C → −32 °R; −40 °F; 233,15 K.
- Menengah: low −10, high 110, 40 °C → X = 38 °X; satu °X = 0,8333 °C. Pembacaan 38 °X → 40 °C. low 20, high 200, 25 °C → 65 °X; satu °X = 0,5556 °C (100/180). low −20, high 80, 100 °C → 80 °X; −20 °C → −40 °X; satu °X = 1,000 °C.
- Lanjut: p₀ 100 kPa: 100 °C → 136,61 kPa (p/p₀ 1,366; 373,15 K); 0 °C → 100,00 kPa; −100 °C → 63,39 kPa; −250 °C → 8,475 kPa; 300 °C → 209,83 kPa. Kemiringan p₀ 100 → 0,3661 kPa/K; p₀ 50 → 0,1830 kPa/K.

## 7. Catatan jujur
Gas ideal tidak mencair; gas nyata menyimpang di suhu sangat rendah, jadi garis hanya dipotong sampai −273,15 °C. Grafik Lanjut memakai skala tetap yang mencakup −273,15 °C sampai 350 °C.
