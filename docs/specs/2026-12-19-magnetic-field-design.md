# Physic: Modul Medan Magnet Arus, Gaya pada Kawat, dan Motor Listrik — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan (batch ketiga hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Magnetisme membahas partikel bermuatan, generator, dan induksi, tetapi belum medan magnet yang dihasilkan arus, gaya pada kawat berarus, dan motor listrik. **[Saya]**

## 2. Tujuan (id `magnetic-field`, rumus di `src/core/physics/magnetic-field.ts`)
- **Dasar (`wire`):** kawat lurus panjang. B = μ₀I/(2πr), arah dengan kaidah tangan kanan; juga gaya per meter antara dua kawat sejajar berarus sama pada jarak itu, μ₀I²/(2πd).
- **Menengah (`force`):** kawat lurus dalam medan seragam. F = BIL sin θ, arah dari kaidah tangan kanan. Gaya keluar bidang gambar, jadi ditandai ⊙ berwarna gaya dengan label F dan "keluar bidang" (bukan panah miring); besar gaya tidak digambar.
- **Lanjut (`motor`):** kumparan datar (luas tetap 20 cm²) dalam medan seragam. Torsi τ = N I A B sin θ, grafik τ terhadap sudut, torsi maksimum; komutator menjaga arah putaran (digambarkan secara skematis).

## 3. Bukan tujuan
Biot–Savart umum untuk bentuk lain, hukum Ampere untuk toroid, induksi bersama, efek Hall, motor AC.

## 4. Konstanta
μ₀ = 1,25663706212×10⁻⁶ N/A² (CODATA 2018). Medan magnet Bumi disebut kira-kira 25–65 µT (hedged; **pemeriksa fisika mengonfirmasi**).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `current` I (A) | 1–50 langkah 1 | 10 |
| Dasar | `distance` r (cm) | 1–20 langkah 1 | 5 |
| Menengah | `field` B (T) | 0,05–1,00 langkah 0,05 | 0,10 |
| Menengah | `current` I (A) | 1–20 langkah 1 | 5 |
| Menengah | `length` L (m) | 0,1–1,0 langkah 0,1 | 0,5 |
| Menengah | `angle` θ (°) | 0–90 langkah 5 | 90 |
| Lanjut | `turns` N | 10–200 langkah 10 | 50 |
| Lanjut | `current` I (A) | 0,5–5,0 langkah 0,5 | 2,0 |
| Lanjut | `field` B (T) | 0,05–0,50 langkah 0,05 | 0,20 |
| Lanjut | `angle` θ (°), antara normal kumparan dan B | 0–180 langkah 5 | 90 |

## 6. Nilai acuan (dari `magnetic-field.ts`, sudah dicek di Node)
- Dasar 10 A pada 5 cm: B 40,0 µT; gaya per meter antar dua kawat 10 A pada 5 cm: 4,00×10⁻⁴ N/m.
- Menengah 0,10 T, 5 A, 0,5 m, 90°: F 0,250 N.
- Lanjut 50 lilitan, 2,0 A, 0,20 T, 20 cm²: τ maksimum 0,0400 N·m pada θ 90°; nol pada 0° dan 180°.

## 7. Catatan jujur
Kawat dianggap sangat panjang; medan seragam dan kumparan kaku. Gambar: di Dasar, r = 1 dan 2 cm digambar lebih jauh dari skala (12 + 1,5·r px, tetap berbeda satu sama lain; skala penuh mulai 3 cm). Di Lanjut, panjang panah gaya tidak berskala (tidak berubah dengan N, I, B, θ), kecuali dipendekkan di dekat θ = 180° (cos θ < −0,9) supaya kedua panah tidak bertemu di tengah. `magnetic-field.ts` hanya memuat fungsi yang dipakai modul (medan kawat lurus, gaya pada kawat, torsi kumparan, gaya antar kawat sejajar). Motor nyata punya gesekan dan induksi balik. Tidak ada klaim keselamatan.
