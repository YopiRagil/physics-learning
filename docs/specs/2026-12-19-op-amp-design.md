# Physic: Modul Penguat Operasional — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta empat materi lagi (batch keempat hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Dioda dan transistor sudah ada; penguat operasional (op-amp) adalah komponen penguat yang paling sering dipakai di sekolah dan laboratorium dengan umpan balik negatif. **[Saya]**

## 2. Tujuan (id `op-amp`, rumus di `src/core/physics/op-amp.ts`)
- **Dasar (`inverting`):** penguat membalik. Model ideal (penguatan terbuka tak hingga, tidak ada arus masukan, hubung singkat maya): A = −R_f/R_in; titik masukan membalik di 0 V (bumi maya); arus V_in/R_in. Keluaran dibatasi ±10,5 V. Saat terpotong bumi maya hilang: R_in dan R_f menjadi pembagi tegangan, I = (V_in − V_out)/(R_in + R_f) dan V(−) = (V_in R_f + V_out R_in)/(R_in + R_f) (`invertingClipped`), titik kaki − digambar merah dengan nilai V(−).
- **Menengah (`noninverting`):** penguat tak membalik A = 1 + R_f/R_g (R_g = 10 kΩ tetap; R_f = 0 menjadi pengikut tegangan). Layar menunjukkan keluaran yang diminta rumus dan keluaran yang tercapai, dengan penanda saat terpotong (saturasi).
- **Lanjut (`bandwidth`):** keterbatasan lebar pita. Hasil kali penguatan dan lebar pita 1 MHz: f_c = GBW / A; |A(f)| = A / √(1 + (f/f_c)²); fase tertinggal arctan(f/f_c). R_g = 1 kΩ tetap, A = 1 + R_f/R_g, amplitudo masukan 0,1 V tetap.

## 3. Bukan tujuan
Penguat penjumlah dan diferensial, pembanding dan osilator, laju perubahan (slew rate), tegangan offset dan arus bias, op-amp tak ideal secara lengkap.

## 4. Konstanta (usulan, nilai ilustratif: **pemeriksa fisika mengonfirmasi**)
Rel catu ±12 V, keluaran berhenti 1,5 V di bawah rel (±10,5 V), GBW 1 MHz (nilai tipikal bulat untuk op-amp serbaguna, bukan komponen tertentu).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `feedback` R_f (kΩ) | 1–100 langkah 1 | 20 |
| Dasar | `input` R_in (kΩ) | 1–20 langkah 1 | 10 |
| Dasar | `voltage` V_in (V) | −2,0–2,0 langkah 0,1 | 1,0 |
| Menengah | `feedback` R_f (kΩ), R_g 10 kΩ tetap | 0–90 langkah 10 | 20 |
| Menengah | `input` V_in (V) | −5,0–5,0 langkah 0,1 | 1,0 |
| Lanjut | `feedback` R_f (kΩ), R_g 1 kΩ tetap | 1–100 langkah 1 | 9 |
| Lanjut | `frequency` f (kHz) | 1–1000 langkah 1 | 50 |

## 6. Nilai acuan (dari `op-amp.ts`, sudah dicek di Node)
- Dasar 20 kΩ, 10 kΩ, 1,0 V: A −2; V_out −2,00 V; arus masukan 100 µA. Dengan 100 kΩ, 1 kΩ, 2,0 V: diminta −200 V, terpotong di −10,5 V; I = 12,5 V / 101 kΩ = 124 µA, V(−) = +1,88 V.
- Menengah R_f 20 kΩ: A 3; 1,0 V menjadi 3,00 V; 4,0 V diminta 12,0 V, terpotong 10,5 V. R_f 0: A 1.
- Lanjut R_f 9 kΩ (A 10): f_c 100 kHz; pada 50 kHz |A| 8,94; pada 100 kHz 7,07 (−3 dB, fase 45°); A 20 dB. R_f 100 kΩ (A 101): f_c 9,90 kHz.

## 7. Catatan jujur
Model ideal dipakai pada Dasar dan Menengah; pada Lanjut respons satu kutub disederhanakan. Nilai rel, batas keluaran, dan GBW adalah angka ilustratif, bukan satu komponen nyata.
