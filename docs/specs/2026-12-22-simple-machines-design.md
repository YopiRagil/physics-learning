# Physic: Modul Pesawat Sederhana — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta modul ini ("Kerjakan 1 dan 2", dari daftar materi dasar SMP). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Tuas, katrol, dan bidang miring muncul di modul lain hanya sebagai bagian soal (`newton`, `rotation`, `statics`, `energy`), tanpa pembahasan keuntungan mekanis dan kekekalan usaha. Materi SMP dasar. **[Saya]**

## 2. Tujuan (id `simple-machines`, rumus di `src/core/physics/simple-machines.ts`)
g = 9,80665 m/s². Keuntungan mekanis KM = gaya beban / gaya kuasa. Mesin ideal tidak menambah usaha: F_kuasa × jarak kuasa = F_beban × jarak beban; gesekan dan efisiensi hanya menambah kerugian.
- **Dasar (`lever`):** tuas sepanjang 2,0 m dalam keseimbangan; kuasa × lengan kuasa = berat beban × lengan beban. Tiga kelas: kelas 1 (tumpu di antara beban dan kuasa; lengan beban = `arm`, lengan kuasa = 2,0 − `arm`), kelas 2 (tumpu di ujung, beban di antara, kuasa di ujung lain; lengan beban = `arm`, lengan kuasa = 2,0 m), kelas 3 (tumpu di ujung, kuasa di antara, beban di ujung lain; lengan kuasa = `arm`, lengan beban = 2,0 m: KM < 1, gaya kuasa lebih besar dari berat beban tetapi ujung beban bergerak lebih jauh). Slider: `kind` (pilihan 1 | 2 | 3), `load` m (kg), `arm` (m). Layar: tuas dengan tumpu, beban, dan panah gaya kuasa; angka berat beban, gaya kuasa, lengan, KM; kalimat "menguntungkan" bila KM > 1, "tidak mengubah gaya" bila KM = 1, "lebih besar dari berat beban" bila KM < 1. Contoh: gunting, jungkat-jungkit (kelas 1), gerobak dorong, pemecah kemiri (kelas 2), sekop, pancing, pinset (kelas 3).
- **Menengah (`incline`):** bidang miring: mendorong beban naik dengan laju tetap sejauh tinggi h dengan gaya sejajar bidang: F = W(sin θ + μ cos θ); KM ideal = s/h = 1/sin θ; KM nyata W/F; panjang bidang s = h/sin θ; usaha berguna W h, usaha kuasa F s, efisiensi sin θ/(sin θ + μ cos θ). Slider: `load` m (kg), `angle` θ (derajat), `friction` μ, `height` h (m). Layar: bidang dengan beban dan panah gaya, angka-angka di atas, dan kalimat tentang kemiringan landai (gaya kecil tetapi jalan panjang; usaha tidak berkurang) dan efek gesekan (usaha kuasa lebih besar dari W h).
- **Lanjut (`pulley`):** katrol tunggal tetap (n = 1: KM 1, hanya mengubah arah), katrol bergerak (n = 2) dan katrol majemuk (n tali penopang beban): F = W/(n η); jarak tarik n h; usaha berguna W h, usaha kuasa F n h; η = efisiensi keseluruhan. Slider: `load` m (kg), `segments` n (1–6), `efficiency` η (%), `height` h (m). Layar: sistem katrol dengan n tali penopang bertanda dan tali tarik, panah beban dan kuasa; angka W, F ideal, F nyata, KM = nη, jarak tarik, usaha berguna dan usaha kuasa; kalimat: gaya kecil dibayar dengan tarikan panjang.

## 3. Bukan tujuan
Roda dan poros, baji, sekrup, tuas bersusun, gesekan statis (batas awal gerak), massa katrol dan tali, percepatan beban (semua pada laju tetap atau diam), momen inersia, desain alat, keselamatan penggunaan alat.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
Tuas: F_k l_k = W l_b; KM = l_k/l_b. Bidang miring: F = W(sin θ + μ cos θ) (gaya sejajar bidang, laju tetap); KM ideal 1/sin θ. Katrol: F = W/(nη); jarak tarik = n h. W = m g, g = 9,80665 m/s² (nilai standar).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `kind` (pilihan) | 1 / 2 / 3 | 1 |
| Dasar | `load` m (kg) | 10–100 langkah 10 | 50 |
| Dasar | `arm` (m) | 0,2–1,8 langkah 0,2 | 1,0 |
| Menengah | `load` m (kg) | 10–100 langkah 10 | 50 |
| Menengah | `angle` θ (derajat) | 5–60 langkah 5 | 30 |
| Menengah | `friction` μ | 0–0,50 langkah 0,05 | 0 |
| Menengah | `height` h (m) | 0,5–2,0 langkah 0,5 | 1,0 |
| Lanjut | `load` m (kg) | 10–100 langkah 10 | 50 |
| Lanjut | `segments` n | 1–6 langkah 1 | 4 |
| Lanjut | `efficiency` η (%) | 50–100 langkah 5 | 80 |
| Lanjut | `height` h (m) | 1–5 langkah 1 | 2 |

## 6. Nilai acuan (dari `simple-machines.ts`, sudah dicek di Node)
- Dasar, beban 50 kg (berat 490,3 N): kelas 1, arm 1,0 m → F 490,3 N, KM 1,000; arm 0,2 → lengan kuasa 1,8 m, F 54,48 N, KM 9,000; arm 1,8 → lengan kuasa 0,2 m, F 4413 N, KM 0,1111. Kelas 2, arm 1,0 → F 245,2 N, KM 2,000. Kelas 3, arm 1,0 → lengan beban 2,0 m, F 980,7 N, KM 0,5000. Beban 100 kg (980,7 N), kelas 2, arm 1,8 → F 882,6 N, KM 1,111. Beban 10 kg (98,07 N), kelas 3, arm 1,8 → F 109,0 N, KM 0,9000. Beban 100 kg, kelas 3, arm 0,2 → F 9807 N, KM 0,1000.
- Menengah: 50 kg, 30°, μ 0, h 1 m → F 245,2 N, KM ideal 2,000, s 2,000 m, usaha berguna 490,3 J, usaha kuasa 490,3 J, efisiensi 100 %. μ 0,2 → F 330,1 N, KM 1,485, usaha kuasa 660,2 J, efisiensi 74,27 %. 100 kg, 10°, μ 0,1, h 1 m → F 266,9 N, KM ideal 5,759, KM 3,675, s 5,759 m, usaha kuasa 1537 J, efisiensi 63,81 %. 100 kg, 60°, μ 0,5, h 2 m → F 1094 N, KM 0,8960 (tidak menguntungkan), s 2,309 m, usaha 2528 J, efisiensi 77,60 %. 20 kg, 5°, μ 0, h 0,5 m → F 17,09 N, KM 11,47, s 5,737 m.
- Lanjut: 50 kg, n 1, η 100 %, h 2 m → F 490,3 N, jarak tarik 2 m, usaha 980,7 J. n 2 → F 245,2 N, jarak 4 m. n 4, η 80 % → F ideal 122,6 N, F nyata 153,2 N, KM 3,200, jarak 8 m, usaha berguna 980,7 J, usaha kuasa 1226 J. 100 kg, n 6, η 60 %, h 1 m → F ideal 163,4 N, F 272,4 N, KM 3,600, jarak 6 m, usaha kuasa 1634 J. 100 kg, n 3, η 90 %, h 1,5 m → F 363,2 N, KM 2,700, jarak 4,5 m, usaha berguna 1471 J, usaha kuasa 1634 J.

## 7. Catatan jujur
Idealisasi: tuas dan tali tak bermassa, gaya kuasa tegak lurus tuas dan sejajar tali atau bidang, laju beban tetap (tanpa percepatan). Efisiensi katrol adalah satu angka keseluruhan yang dipilih pembelajar, bukan model gesekan tiap katrol. Modul tidak memberi petunjuk keselamatan penggunaan alat.
