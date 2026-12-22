# Physic: Modul Serat Optik — Desain

Tanggal: 2026-12-22. Pemilik: Yopi ("Lanjutkan 5 materi selanjutnya"). Isi modul adalah usulan Claude, boleh diubah. Id `fiber`, rumus di `src/core/physics/fiber.ts` (jangan diubah). Aturan proyek: `CLAUDE.md`. Semua tingkat `reviewed: false`.

## 1. Maksud
Penerapan pemantulan sempurna untuk mengirim data: sudut terima, rugi daya, dan pelebaran pulsa. Melanjutkan `optics`.

## 2. Tingkat
- **Dasar (`ray`, animasi):** serat lurus dengan inti dan selubung; sinar masuk dari udara dengan sudut θ; bila θ ≤ sudut terima sinar terpantul zig-zag dan sebuah titik cahaya bergerak sepanjang lintasan, bila lebih besar sinar bocor di pantulan pertama. Sudut di dalam inti dari hukum Snell. Sudut digambar sesuai skala atau disebutkan bila diperbesar.
- **Menengah (`loss`, statis):** daya terhadap panjang (grafik), `outputPower`, panjang setengah daya, rugi total dB.
- **Lanjut (`dispersion`, statis):** pulsa masuk dan keluar; `modalSpread`, `maxBitRate`, `numericalAperture`.

## 3. Slider
| Tingkat | id | Rentang | Awal |
|---|---|---|---|
| Dasar | `angle` (° di udara) | 0–40 langkah 1 | 10 |
| Dasar | `core` (n₁) | 1,46–1,60 langkah 0,01 | 1,48 |
| Dasar | `cladding` (n₂) | pilihan '1.40','1.44','1.46' (selalu < n₁ kecuali n₁ = 1,46 dengan n₂ = 1,46: tampilkan "tidak memandu") | '1.46' |
| Menengah | `window` (pilihan redaman dB/km) | '2.5' (850 nm), '0.35' (1310 nm), '0.2' (1550 nm) | '0.2' |
| Menengah | `length` (km) | 1–100 langkah 1 | 50 |
| Menengah | `power` (mW) | 0,5–10 langkah 0,5 | 1 |
| Lanjut | `cladding` (pilihan) | '1.46','1.47','1.478' dengan inti 1,48 | '1.46' |
| Lanjut | `length` (km) | 0,1–10 langkah 0,1 | 1 |

## 4. Nilai acuan (dicek di Node)
- n₁ 1,48, n₂ 1,46: sudut kritis 80,57°; NA 0,2425; sudut terima 14,03°.
- 0,2 dB/km: setengah daya di 15,05 km; 1 mW setelah 50 km → 0,1 mW.
- 1 km: waktu tempuh 4,937 µs; pelebaran 67,63 ns; laju bit maksimum sekitar 7,394 Mbit/s.

## 5. Catatan jujur (pemeriksa fisika mengonfirmasi)
Model sinar untuk serat multimode indeks-tangga; serat mode tunggal memerlukan optik gelombang. Nilai redaman adalah nilai buku teks yang dibulatkan. Rugi sambungan dan lekukan diabaikan. Batas laju bit 1/(2Δt) hanya perkiraan kasar.
