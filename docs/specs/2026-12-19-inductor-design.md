# Physic: Modul Induktor dan Rangkaian RL — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan di cabang yang sama (PR #10). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Arus Bolak-balik dan Magnetisme memakai induktor, tetapi belum induktansi solenoid, energi tersimpan, dan rangkaian RL saat saklar dibuka atau ditutup. **[Saya]**

## 2. Tujuan (id `inductor`, rumus di `src/core/physics/inductor.ts`)
- **Dasar (`solenoid`):** induktansi solenoid panjang L = μ₀μ_r N²A/ℓ, energi tersimpan ½LI² pada arus 1 A sebagai contoh. Layar: kumparan, L, pengaruh inti.
- **Menengah (`rl`):** rangkaian RL seri dengan sumber V yang saklarnya ditutup. Layar: I(t) = (V/R)(1 − e^{−t/τ}), τ = L/R, tegangan induktor V e^{−t/τ}, waktu ke 63 % dan 99 %.
- **Lanjut (`interrupt`):** arus I diputus menjadi nol dalam selang Δt. Layar: GGL rata-rata L I/Δt, energi ½LI², daya rata-rata, dan catatan bahwa saklar nyata menghasilkan busur sehingga model hanya linear ideal.

## 3. Bukan tujuan
Induktansi bersama, inti jenuh dan histeresis, rangkaian RLC transien (modul Arus Bolak-balik membahas RLC tunak).

## 4. Data
μ₀ = 1,25663706212×10⁻⁶ N/A². Inti: udara μ_r = 1; contoh inti besi lunak μ_r ≈ 100 dan ≈ 1000 (konstan; **nilai contoh dan inti nyata jenuh**).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `turns` N | 100–1000 langkah 50 | 500 |
| Dasar | `length` ℓ (cm) | 5–30 langkah 1 | 10 |
| Dasar | `radius` r (cm) | 0,5–3,0 langkah 0,5 | 1,0 |
| Dasar | `core` μ_r (pilihan 1, 100, 1000) | | 1 |
| Menengah | `voltage` V (V) | 2–24 langkah 2 | 12 |
| Menengah | `resistance` R (Ω) | 5–100 langkah 5 | 10 |
| Menengah | `inductance` L (mH) | 10–500 langkah 10 | 100 |
| Menengah | `time` t (dalam τ) | 0–5 langkah 0,1 | 1,0 |
| Lanjut | `inductance` L (mH) | 10–500 langkah 10 | 100 |
| Lanjut | `current` I (A) | 0,5–5,0 langkah 0,5 | 2,0 |
| Lanjut | `interval` Δt (pilihan 10 µs, 100 µs, 1 ms, 10 ms; nilai '0.00001','0.0001','0.001','0.01') | | 1 ms |

## 6. Nilai acuan (dari `inductor.ts`, sudah dicek di Node)
- Dasar 500 lilitan, r 1 cm, ℓ 10 cm, udara: L 0,9870 mH; μ_r 100: 98,70 mH. Energi pada 1 A: ½LI²; bila L 0,1 H pada 2 A: 0,200 J.
- Menengah 12 V, 10 Ω, 100 mH: τ 10,0 ms; I akhir 1,200 A; pada t = τ: I 0,7585 A (63,2 %), V_L 4,415 V; waktu ke 63,2 % 10,0 ms; ke 99 % 46,05 ms; ke 50 % 6,93 ms.
- Lanjut 100 mH, 2 A, 1 ms: GGL rata-rata 200 V; energi 0,200 J; daya rata-rata 200 W.

## 7. Catatan jujur
Pemutusan arus dimodelkan linear (arus turun tetap) untuk menunjukkan L I/Δt; saklar nyata menghasilkan percikan dan arus tidak linear. Tidak ada klaim keselamatan; hanya hubungan L I/Δt.
