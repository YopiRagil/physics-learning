# Physic: Modul Partikel Bermuatan di Medan Listrik dan Magnet — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta empat materi lagi (batch keempat hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul medan magnet memuat gaya Lorentz dasar; penerapannya (penyaring kecepatan, spektrometer massa, siklotron) belum dibahas. **[Saya]**

## 2. Tujuan (id `charged-particle`, rumus di `src/core/physics/charged-particle.ts`; rumus non-relativistik, dan di tingkat Lanjut nilai relativistik dari momentum p = qBR)
- **Dasar (`selector`):** penyaring kecepatan. E dan B saling tegak lurus; gaya bersih per muatan vB − E (N/C); lurus bila v = E/B (B = 0,50 T tetap, proton). Muatan dan massa tidak memengaruhi laju yang lolos.
- **Menengah (`spectrometer`):** spektrometer massa. Partikel (proton, deuteron, alfa) dipercepat melewati tegangan V: v = √(2qV/m), lalu membelok dalam B: r = mv/(qB); detektor pada jarak 2r. Pemisahan menurut m/q (deuteron dan alfa hampir berimpit karena m/q hampir sama).
- **Lanjut (`cyclotron`):** siklotron. Non-relativistik: frekuensi f = qB/(2πm) tidak bergantung pada jari-jari (selama v ≪ c); laju keluar v = qBR/m; energi kinetik mv²/2 (dalam MeV). Nilai yang lebih tepat dari momentum keluar p = qBR (berlaku pada laju berapa pun): γ = √(1 + (p/(mc))²), v/c = p/(γmc), energi kinetik (γ − 1)mc², dan f = qB/(2πγm). Peringatan bila v/c (dari momentum) > 0,1, patokan modul ini sendiri: momentum menjadi γmv, sehingga frekuensi edar turun.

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
- Lanjut 1,0 T, R 0,50 m (non-relativistik f, v, E; dari momentum v/c, γ, E, f): proton 15,2 MHz, 47,9 Mm/s, 12,0 MeV; v/c 0,158, γ 1,013, 11,9 MeV, 15,1 MHz (peringatan). Deuteron 7,63 MHz, 24,0 Mm/s, 5,99 MeV; v/c 0,080, γ 1,003, 5,98 MeV, 7,60 MHz. Alfa 7,68 MHz, 24,1 Mm/s, 12,1 MeV; v/c 0,080, γ 1,003, 12,0 MeV, 7,65 MHz.
- Lanjut proton 1,0 T: R 0,30 m v/c 0,095 (tanpa peringatan, R terbesar di slider), E 4,31/4,30 MeV; R 0,35 m v/c 0,111. Proton 2,0 T, 0,50 m: 30,5 MHz, 95,8 Mm/s, 47,9 MeV; v/c 0,304, γ 1,050, 46,7 MeV, 29,0 MHz.
- Lanjut alfa 2,0 T, R 1,0 m: 15,4 MHz, 96,4 Mm/s, 193 MeV; v/c 0,306, γ 1,050, 188 MeV, 14,6 MHz. Proton 2,0 T, R 1,0 m: 30,5 MHz, 192 Mm/s, 192 MeV; v/c 0,538, γ 1,187, 175 MeV, 25,7 MHz.

## 7. Catatan jujur
Medan dianggap seragam dan tidak ada tumbukan. Di tingkat Lanjut, rumus non-relativistik ditampilkan berdampingan dengan nilai relativistik dari p = qBR (tepat untuk orbit lingkaran berjari-jari R); siklotron tetap memakai satu frekuensi, jadi turunnya frekuensi edar tidak dikoreksi (siklotron nyata membatasi energi atau memakai sinkrosiklotron). Batas peringatan v/c > 0,1 adalah patokan modul, bukan batas baku.
