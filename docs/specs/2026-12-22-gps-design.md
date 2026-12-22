# Physic: Modul Satelit Navigasi (GPS) — Desain

Tanggal: 2026-12-22. Pemilik: Yopi ("Lanjutkan 5 materi selanjutnya"). Isi modul adalah usulan Claude, boleh diubah. Id `gps`, rumus di `src/core/physics/gps.ts` (jangan diubah). Aturan proyek: `CLAUDE.md`. Semua tingkat `reviewed: false`.

## 1. Maksud
Menentukan posisi dari waktu tempuh sinyal, dan mengapa jam satelit harus dikoreksi menurut relativitas.

## 2. Tingkat
- **Dasar (`circles`, statis):** bidang 2 dimensi berskala (satuan ribuan km, hanya model), tiga satelit tetap; penerima di (x, y). Lingkaran jarak dari 1, 2, atau 3 satelit; dengan 3 lingkaran posisi tunggal (`trilaterate`).
- **Menengah (`clock`, statis):** jam penerima salah sebesar δt; semua jarak bergeser c·δt sehingga lingkaran tidak bertemu; tampilkan galat jarak (`signalDistance`). Satu penjelasan: karena itu penerima nyata memakai satelit keempat (3D + galat jam).
- **Lanjut (`relativity`, statis):** orbit ketinggian h: laju, periode, selisih jam karena laju (negatif), gravitasi (positif), neto (µs/hari, `clockOffsets`), galat jarak per hari bila tidak dikoreksi (c × neto), grafik neto terhadap ketinggian dengan titik nol.

## 3. Slider
| Tingkat | id | Rentang | Awal |
|---|---|---|---|
| Dasar | `x` | 2–8 langkah 0,5 | 5 |
| Dasar | `y` | 1–5 langkah 0,5 | 3 |
| Dasar | `satellites` (pilihan) | '1','2','3' | '3' |
| Menengah | `error` (ns) | 0–3000 langkah 50 | 1000 |
| Lanjut | `altitude` (km) | 200–36000 langkah 100 | 20200 |

## 4. Nilai acuan (dicek di Node)
- 1 µs → 299,8 m; 1000 ns sama.
- GPS (r = 26 560 km): laju 3,874 km/s; periode 11,97 jam; laju −7,21; gravitasi +45,72; neto +38,51 µs/hari; galat 11,54 km/hari.
- Neto (µs/hari) menurut ketinggian (R = 6371 km): 200 km −27,33; 2000 km −8,52; sekitar 3186 km 0; 20200 km +38,52; 35786 km +46,51.

## 5. Catatan jujur (pemeriksa fisika mengonfirmasi)
Medan lemah, orbit lingkaran, laju jam di permukaan Bumi (rotasi) diabaikan, atmosfer dan pantulan sinyal diabaikan. Koordinat tingkat Dasar adalah model datar, bukan geometri GPS sebenarnya. Galat per hari adalah perkiraan ilustratif bila jam satelit tidak dikoreksi.
