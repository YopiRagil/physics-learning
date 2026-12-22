# Physic: Modul Transistor: Saklar dan Penguat — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan (batch ketiga hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Dioda membahas sambungan pn, tetapi belum transistor, yang menjadi dasar saklar dan penguat elektronik. **[Saya]**

## 2. Tujuan (id `transistor`, rumus di `src/core/physics/transistor.ts`; transistor NPN emitor bersama)
- **Dasar (`gain`):** arus basis I_b menghasilkan I_c = βI_b. V_cc = 10 V, R_c = 1 kΩ tetap. Layar: tiga daerah (mati, aktif, jenuh), I_c, V_ce = V_cc − I_c R_c, garis beban.
- **Menengah (`switch`):** saklar. V_in lewat R_b ke basis (V_be = 0,7 V konstan): I_b = (V_in − 0,7)/R_b. Daerah, I_c, V_ce; lampu (beban) menyala bila jenuh.
- **Lanjut (`amplifier`):** penguat sinyal kecil. g_m = I_c/V_T, A_v = −g_m R_c, isyarat masukan beberapa mV; peringatan bila amplitudo tak lagi kecil.

## 3. Bukan tujuan
MOSFET, model hibrida-π lengkap, bias dan stabilitas termal, penguat bertingkat.

## 4. Konstanta (usulan, nilai tipikal buku teks: **pemeriksa fisika mengonfirmasi**)
V_be = 0,7 V, V_ce(jenuh) = 0,2 V (konstan), V_T = kT/q = 25,85 mV pada 300 K.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `base` I_b (µA) | 0–100 langkah 5 | 20 |
| Dasar | `beta` β | 50–300 langkah 10 | 100 |
| Menengah | `input` V_in (V), V_cc 10 V, R_c 1 kΩ tetap | 0–5,0 langkah 0,1 | 3,0 |
| Menengah | `resistor` R_b (kΩ) | 1–100 langkah 1 | 10 |
| Menengah | `beta` β | 50–300 langkah 10 | 100 |
| Lanjut | `current` I_c (mA), V_cc 12 V tetap | 0,5–5,0 langkah 0,5 | 2,0 |
| Lanjut | `resistor` R_c (kΩ) | 0,5–2,0 langkah 0,5 | 1,0 |
| Lanjut | `signal` amplitudo v_in (mV) | 1–20 langkah 1 | 5 |

## 6. Nilai acuan (dari `transistor.ts`, sudah dicek di Node)
- Dasar 20 µA, β 100: aktif; I_c 2,00 mA; V_ce 8,00 V; I_c jenuh 9,80 mA. 100 µA, β 300: jenuh; I_c 9,80 mA; V_ce 0,20 V; β efektif 98. 0 µA: mati; V_ce 10,00 V.
- Menengah V_in 3,0 V, R_b 10 kΩ, β 100: I_b 230 µA; jenuh; I_c 9,80 mA; V_ce 0,20 V; β efektif 42,6. V_in 0,5 V: mati. V_in 1,0 V: I_b 30 µA; aktif; I_c 3,00 mA; V_ce 7,00 V.
- Lanjut 2,0 mA, 1 kΩ: g_m 77,4 mS; A_v −77,4; v_in 5 mV → amplitudo keluaran 387 mV (dibalik).

## 7. Catatan jujur
V_be dan V_ce(jenuh) dianggap konstan; transistor nyata bervariasi. Penguatan sinyal kecil berlaku untuk v_in jauh di bawah V_T; layar memberi peringatan di atas 10 mV (aturan praktis pembuat).
