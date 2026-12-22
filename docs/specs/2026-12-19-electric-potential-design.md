# Physic: Modul Potensial Listrik, Energi, dan Hukum Gauss — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan (batch ketiga hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Listrik Statis membahas gaya dan medan Coulomb, tetapi belum potensial listrik (besaran skalar), energi potensial, dan hukum Gauss untuk bola. **[Saya]**

## 2. Tujuan (id `electric-potential`, rumus di `src/core/physics/potential.ts`)
- **Dasar (`point`):** muatan titik. V = kq/r (nol di tak terhingga), E = kq/r², energi potensial muatan uji 1 nC = q_uji V. Layar: garis ekuipotensial berupa lingkaran, tanda muatan.
- **Menengah (`pair`):** dua muatan pada satu garis. V total = penjumlahan skalar, titik V = 0 di antara muatan berlawanan tanda, energi potensial pasangan kq₁q₂/d, V di titik sonde.
- **Lanjut (`sphere`):** bola bermuatan Q, jari-jari R, konduktor (muatan di permukaan) atau isolator bermuatan merata. Layar: grafik E(r) dan V(r), fluks Φ = Q/ε₀ (hukum Gauss) untuk r > R, nilai pada r sonde.

## 3. Bukan tujuan
Dipol dan ekspansi multipol, persamaan Laplace, kapasitansi (modul Kapasitor), muatan kontinu selain bola.

## 4. Konstanta
k = 8,9875517923×10⁹ N·m²/C², ε₀ = 8,8541878128×10⁻¹² F/m (CODATA 2018).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `charge` q (nC) | −5 sampai 5 langkah 1 | 2 |
| Dasar | `distance` r (m) | 0,05–1,00 langkah 0,05 | 0,30 |
| Menengah | `q1` (nC), di x = 0 | −5 sampai 5 langkah 1 | 3 |
| Menengah | `q2` (nC), di x = d | −5 sampai 5 langkah 1 | −1 |
| Menengah | `separation` d (m) | 0,2–1,0 langkah 0,1 | 0,4 |
| Menengah | `probe` posisi sonde (% dari d) | 5–95 langkah 5 | 75 |
| Lanjut | `charge` Q (nC) | 1–10 langkah 1 | 5 |
| Lanjut | `radius` R (cm) | 5–30 langkah 5 | 10 |
| Lanjut | `kind` (pilihan: conductor, insulator) | | conductor |
| Lanjut | `r` jari-jari sonde (cm) | 0–60 langkah 1 | 5 |

## 6. Nilai acuan (dari `potential.ts`, sudah dicek di Node)
- Dasar 2 nC pada 0,30 m: V 59,9 V; E 199,7 N/C; energi muatan uji 1 nC = 59,9 nJ.
- Menengah 3 nC dan −1 nC, d 0,4 m: V = 0 di x = 0,300 m (75 %); energi pasangan −67,4 nJ (hitung dengan fungsi; 3 dan −3 nC: −202,2 nJ).
- Lanjut Q 5 nC, R 10 cm, konduktor: r 5 cm E 0 dan V 449,4 V; r 20 cm E 1123,4 N/C dan V 224,7 V; isolator r 5 cm E 2246,9 N/C, V 617,9 V; di permukaan E 4493,8 N/C, V 449,4 V; fluks 564,7 N·m²/C.

## 7. Catatan jujur
V = 0 di tak terhingga adalah pilihan acuan. Bola isolator dianggap bermuatan merata di seluruh volume (muatan nyata dapat berbeda).
