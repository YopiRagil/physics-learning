# Physic: Modul Partikel Bermuatan di Medan Listrik dan Magnet — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta empat materi lagi (batch keempat hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul medan magnet memuat gaya Lorentz dasar; penerapannya (penyaring kecepatan, spektrometer massa, siklotron) belum dibahas. **[Saya]**

## 2. Tujuan (id `charged-particle`, rumus di `src/core/physics/charged-particle.ts`; rumus non-relativistik, faktor Lorentz ditampilkan sebagai peringatan)
- **Dasar (`selector`):** penyaring kecepatan. E dan B saling tegak lurus; gaya bersih per muatan vB − E (N/C); lurus bila v = E/B (B = 0,50 T tetap, proton). Muatan dan massa tidak memengaruhi laju yang lolos.
- **Menengah (`spectrometer`):** spektrometer massa. Partikel (proton, deuteron, alfa) dipercepat melewati tegangan V: v = √(2qV/m), lalu membelok dalam B: r = mv/(qB); detektor pada jarak 2r. Pemisahan menurut m/q (deuteron dan alfa hampir berimpit karena m/q hampir sama).
- **Lanjut (`cyclotron`):** siklotron. Frekuensi f = qB/(2πm) tidak bergantung pada jari-jari; laju keluar v = qBR/m; energi kinetik mv²/2 (dalam MeV). Peringatan bila v/c > 0,1 (massa efektif naik, frekuensi turun); faktor Lorentz ditampilkan.

## 3. Bukan tujuan
Relativitas penuh (ada modul `relativity`), sinkrosiklotron, fokus berkas, muatan negatif dan elektron, efek Hall.

## 4. Konstanta
Muatan elementer 1,602176634×10⁻¹⁹ C, massa proton 1,67262192369×10⁻²⁷ kg (`constants.ts`); massa deuteron 3,3435837724×10⁻²⁷ kg dan partikel alfa 6,6446573357×10⁻²⁷ kg (nilai CODATA 2018). **Pemeriksa fisika mengonfirmasi.**

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `electric` E (kV/m) | 2–20 langkah 2 | 10 |
| Dasar | `speed` v (km/s) | 4–40 langkah 2 | 20 |
| Menengah | `particle` (pilihan) | proton / deuteron / alfa | proton |
| Menengah | `voltage` V (V) | 500–5000 langkah 500 | 2000 |
| Menengah | `field` B (T) | 0,10–0,50 langkah 0,05 | 0,20 |
| Lanjut | `particle` (pilihan) | proton / deuteron / alfa | proton |
| Lanjut | `field` B (T) | 0,5–2,0 langkah 0,1 | 1,0 |
| Lanjut | `radius` R (m) | 0,10–1,00 langkah 0,05 | 0,50 |

## 6. Nilai acuan (dari `charged-particle.ts`, sudah dicek di Node)
- Dasar E 10 kV/m, B 0,50 T: v lolos 20,0 km/s. v 30 km/s: gaya bersih per muatan +5,00 kN/C (magnet menang); v 10 km/s: −5,00 kN/C (listrik menang).
- Menengah 2000 V, 0,20 T: proton v 619 km/s, r 3,23 cm, jarak detektor 6,46 cm; deuteron 438 km/s, 4,57 cm, 9,14 cm; alfa 439 km/s, 4,55 cm, 9,11 cm.
- Lanjut 1,0 T, R 0,50 m: proton f 15,2 MHz, v 47,9 Mm/s (0,160 c), E 12,0 MeV, γ 1,013 (peringatan v/c > 0,1); deuteron 7,63 MHz, 23,96 Mm/s, 5,99 MeV; alfa 7,68 MHz, 24,1 Mm/s, 12,1 MeV. Alfa 2,0 T, R 1,0 m: 96,4 Mm/s (0,322 c), 193 MeV non-relativistik, γ 1,056 (hasil rumus kasar; peringatan).

## 7. Catatan jujur
Medan dianggap seragam dan tidak ada tumbukan; energi kinetik memakai rumus non-relativistik (kurang tepat saat v/c besar, ditandai di layar). Nilai energi sangat besar hanya hasil rumus model.
