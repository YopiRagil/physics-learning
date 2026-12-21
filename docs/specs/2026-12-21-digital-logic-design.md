# Physic: Modul Rangkaian Logika Digital: Gerbang, Penjumlah, dan Inverter CMOS — Desain

Tanggal: 2026-12-21. Pemilik: Yopi. Status: Yopi meminta modul ini dikerjakan ("lanjut ke Rangkaian logika digital"). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul transistor hanya menyinggung gerbang logika. Belum ada modul yang menunjukkan bagaimana transistor menjadi gerbang, bagaimana gerbang menjadi penjumlah, dan mengapa daya chip bergantung pada tegangan. **[Saya]**

## 2. Tujuan (id `digital-logic`, rumus di `src/core/physics/digital-logic.ts`)
- **Dasar (`gates`):** gerbang AND, OR, NOT, NAND, NOR, XOR, XNOR. Slider pilihan gerbang (`gate`) dan dua masukan A dan B (0 atau 1). Layar: simbol gerbang, tingkat masukan dan keluaran, tabel kebenaran dengan baris yang aktif disorot, dan kalimat aturan gerbang. NOT hanya memakai A.
- **Menengah (`adder`):** penjumlah biner 4 bit dari empat penjumlah penuh yang dirangkai (ripple-carry). Slider A (0–15), B (0–15), dan carry-in (0 atau 1). Layar: bit A dan B, empat penjumlah penuh dengan sum dan carry tiap tingkat, bit hasil, carry-out, nilai desimal, dan peringatan luap (overflow) bila hasil melebihi 15 (hasil 4 bit = jumlah − 16).
- **Lanjut (`cmos`):** inverter CMOS ideal (transistor NMOS dan PMOS sama kuat, hukum kuadrat, tanpa modulasi panjang kanal dan tanpa kebocoran). Slider V_DD (1,0–5,0 V), ambang V_t (0,2–1,0 V; harus di bawah V_DD/2), V_in (persen dari V_DD), dan frekuensi f (MHz). Layar: kurva transfer tegangan V_out terhadap V_in dengan titik terpilih, daerah kerja NMOS dan PMOS (putus, linear, jenuh), ambang pensakelaran V_DD/2, titik penguatan satu V_IL dan V_IH, batas derau NM_L dan NM_H, dan daya dinamis P = C V² f untuk beban C = 10 fF (tetap, aktivitas α = 1).

## 3. Bukan tujuan
Logika berurutan (flip-flop, memori), penundaan perambatan terperinci, daya hubung singkat, kebocoran, TTL, gerbang di tingkat tata letak chip, bilangan bertanda (komplemen dua).

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
- Penjumlah penuh: sum = A ⊕ B ⊕ C_in; C_out = AB + C_in(A ⊕ B).
- Inverter, hukum kuadrat simetris (k_n = k_p, V_tn = |V_tp| = V_t): untuk V_in ≤ V_t keluaran V_DD; untuk V_t < V_in < V_DD/2 (NMOS jenuh, PMOS linear) x = a − √(a² − b²) dengan a = V_DD − V_t − V_in, b = V_in − V_t, V_out = V_DD − x; sisi atas dari simetri. Di V_DD/2 kurva vertikal (penguatan tak hingga pada model ideal), layar menampilkan V_DD/2.
- Dari dV_out/dV_in = 1 − √((V_DD − 2V_t)/(V_DD − 2V_in)): titik penguatan −1 di V_IL = (3V_DD + 2V_t)/8 dan V_IH = V_DD − V_IL. NM_L = V_IL − V_OL, NM_H = V_OH − V_IH, dengan V_OL = 0, V_OH = V_DD (sama besar pada model simetris). Dicek terhadap turunan numerik di Node.
- Daya dinamis P = α C V² f; energi dari catu untuk satu pengisian beban C V².

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `gate` (pilihan) | and / or / not / nand / nor / xor / xnor | and |
| Dasar | `a` (pilihan) | 0 / 1 | 0 |
| Dasar | `b` (pilihan) | 0 / 1 | 0 |
| Menengah | `a` | 0–15 langkah 1 | 11 |
| Menengah | `b` | 0–15 langkah 1 | 6 |
| Menengah | `cin` (pilihan) | 0 / 1 | 0 |
| Lanjut | `vdd` V_DD (V) | 1,0–5,0 langkah 0,1 | 1,8 |
| Lanjut | `vt` V_t (V) | 0,2–1,0 langkah 0,1 | 0,5 |
| Lanjut | `vin` V_in (% V_DD) | 0–100 langkah 5 | 25 |
| Lanjut | `freq` f (MHz) | 10–1000 langkah 10 | 100 |

Kombinasi V_t ≥ V_DD/2 (mis. V_DD 1,0 V dengan V_t 0,5 V atau lebih) tidak valid pada model ini: layar menampilkan pesan dan memakai V_t terbesar yang masih valid (kurang dari V_DD/2), tanpa NaN.

## 6. Nilai acuan (dari `digital-logic.ts`, sudah dicek di Node)
- Tabel kebenaran (A,B → keluaran): AND 0001, OR 0111, NAND 1110, NOR 1000, XOR 0110, XNOR 1001, NOT (A=0 → 1, A=1 → 0).
- Penjumlah 11 + 6, C_in 0: bit hasil 0001 (LSB 1,0,0,0), carry per tingkat 0,1,1,1, carry-out 1, jumlah 17, hasil 4 bit = 1 (luap). 5 + 3 = 8 tanpa luap. 15 + 15 + 1 = 31: hasil 4 bit 15, carry-out 1. Seluruh 512 kombinasi cocok dengan a + b + c_in.
- Inverter V_DD 1,8 V, V_t 0,5 V: V_IL 0,80 V, V_IH 1,00 V, NM_L = NM_H = 0,80 V; V_out(V_in = 0,63 V, 35 %) = 1,787 V (NMOS jenuh, PMOS linear); V_out(0,9 V, 50 %) = 0,9 V (keduanya jenuh); V_out(1,17 V, 65 %) = 0,013 V (NMOS linear, PMOS jenuh). V_DD 1,8 V, V_t 0,3 V: V_IL 0,75 V, V_IH 1,05 V. V_DD 3,3 V, V_t 0,7 V: V_IL 1,4125 V. V_DD 5 V, V_t 1 V: V_IL 2,125 V.
- Daya dinamis C 10 fF, f 100 MHz: 3,24 μW pada 1,8 V; 1,00 μW pada 1,0 V; 25,0 μW pada 5,0 V (turun dengan kuadrat V_DD). Energi pengisian C V² = 3,24×10⁻¹⁴ J pada 1,8 V.

## 7. Catatan jujur
Inverter nyata punya penguatan terhingga, modulasi panjang kanal, transistor tidak persis simetris, dan arus bocor. Batas derau di sini dari model ideal sehingga hanya menunjukkan tren. Frekuensi tinggi dibatasi oleh penundaan gerbang yang tidak dimodelkan di modul ini; daya P = C V² f hanya berlaku jika gerbang sempat selesai berganti pada tiap siklus. Nilai C 10 fF adalah ilustrasi, bukan data satu teknologi.
