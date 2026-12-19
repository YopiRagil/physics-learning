# Physic: Modul Dioda dan Penyearah — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan di cabang yang sama (PR #10). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Atom dan Pita menyebut semikonduktor, tetapi belum dioda, kurva I–V, dan penyearah. **[Saya]**

## 2. Tujuan (id `diode`, rumus di `src/core/physics/diode.ts`)
- **Dasar (`iv`):** kurva I–V dioda silikon (Shockley, Is(300 K) = 10⁻¹² A, n = 1, bukan komponen tertentu): I = Is(T)(e^{V/VT} − 1), VT = kT/q, Is(T) = Is(300 K)·(T/300)³·exp[(Eg/k)(1/300 − 1/T)] dengan Eg = 1,12 eV (nilai buku teks silikon). Layar: arus pada V terpilih (skala log juga), pembalikan hampir nol, arus naik eksponensial maju, pengaruh suhu pada VT dan Is (arus naik dan kurva bergeser ke kiri bila suhu naik, sekitar −2 mV/K pada 10 mA).
- **Menengah (`series`):** sumber E seri resistor R dan dioda. Layar: titik kerja (garis beban memotong kurva), V_d ≈ 0,6 V hampir tetap, I = (E − V_d)/R.
- **Lanjut (`rectifier`):** penyearah setengah gelombang 50 Hz dengan kapasitor penyaring dan beban R. Model penurunan tegangan tetap 0,7 V. Layar: bentuk gelombang sumber dan keluaran, V_maks, V_min, riak, rata-rata; perkiraan riak I/(fC) hanya berlaku bila riak jauh lebih kecil dari V_maks.

## 3. Bukan tujuan
Dioda zener, LED, resistansi seri dan efek breakdown, penyearah gelombang penuh, regulator.

## 4. Konstanta
k = 1,380649×10⁻²³ J/K, q = 1,602176634×10⁻¹⁹ C; V_T = 25,85 mV pada 300 K.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `voltage` V (V) | −1,0 sampai 0,80 langkah 0,05 | 0,60 |
| Dasar | `temperature` (K) | 250–400 langkah 10 | 300 |
| Menengah | `source` E (V) | 1–12 langkah 1 | 5 |
| Menengah | `resistance` R (Ω) | 100–1000 langkah 10 | 330 |
| Lanjut | `peak` V puncak sumber (V) | 5–20 langkah 1 | 10 |
| Lanjut | `capacitance` (µF; pilihan 0, 100, 470, 1000, 2200) | | 470 |
| Lanjut | `load` R (Ω) | 100–1000 langkah 50 | 500 |

## 6. Nilai acuan (dari `diode.ts`, sudah dicek di Node)
- Dasar 300 K: V 0,6 → I 12,01 mA; 0,7 → 574,8 mA (tanpa hambatan seri; di nyata dibatasi); 0,3 → 0,1096 µA; 0,5 → 251,0 µA; −1,0 → −1,0 pA.
- Dasar suhu (Is: 250 K 99,87 aA, 300 K 1,000 pA, 400 K 119,8 nA): V 0,5 → 1,199 µA / 251,0 µA / 239,0 mA; V 0,6 → 124,4 µA / 12,01 mA / 4,348 A (250 / 300 / 400 K). V untuk 10 mA: 0,6945 / 0,5953 / 0,3906 V; 310 K 0,5751 V; dV/dT ≈ −2,0 mV/K di 300 K.
- Menengah 5 V, 330 Ω: V_d 0,6027 V; I 13,33 mA; V_R 4,397 V. 12 V, 1 kΩ: V_d 0,5987 V; I 11,40 mA. 1 V, 100 Ω: V_d 0,5732 V.
- Lanjut 10 V, 470 µF, 500 Ω, 50 Hz: V_maks 9,30 V, V_min 8,586 V, riak 0,714 V, rata-rata 8,946 V, perkiraan riak 0,79 V. Tanpa kapasitor: V_maks 9,30 V, rata-rata 2,841 V. 20 V, 100 µF, 100 Ω: riak 15,1 V (perkiraan 38,6 V tidak berlaku).

## 7. Catatan jujur
Is ilustratif; ketergantungan suhu Is memakai bentuk buku teks (T³·exp(−Eg/kT), Eg tetap 1,12 eV), sebuah penyederhanaan. Dioda nyata punya hambatan seri dan batas arus (daya, panas): layar menyatakan ini bukan komponen tertentu dan bahwa dioda nyata tidak menghantar arus setinggi itu pada tegangan itu (hambatan seri, panas). Tidak ada klaim keselamatan. Model drop tetap 0,7 V pada Lanjut adalah pendekatan.
