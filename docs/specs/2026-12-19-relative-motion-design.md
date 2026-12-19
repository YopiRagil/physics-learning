# Physic: Modul Gerak Relatif — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta empat materi lagi (batch keempat hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gerak lurus dan gerak parabola sudah ada, tetapi belum cara memandang gerak dari kerangka acuan yang bergerak (kecepatan relatif). Topik ini sering keliru pada pelajar, terutama perahu di sungai dan hujan dari mobil. **[Saya]**

## 2. Tujuan (id `relative-motion`, rumus di `src/core/physics/relative-motion.ts`; fisika Galileo, laju jauh di bawah laju cahaya)
- **Dasar (`line`):** dua kendaraan di satu garis. v_AB = v_A − v_B (bertanda; kecepatan B negatif berarti berlawanan arah). Jarak awal 100 m tetap; waktu hingga A menyusul atau berpapasan t = jarak / v_AB bila v_AB > 0.
- **Menengah (`river`):** perahu menyeberangi sungai selebar 60 m (tetap). Laju perahu terhadap air u, laju arus w, sudut haluan θ dari arah tegak lurus tepi (positif ke arah hulu). Layar: kecepatan terhadap tanah (komponen seberang u cos θ, sepanjang sungai w − u sin θ), laju tanah, waktu menyeberang, hanyutan ke hilir; sudut tanpa hanyutan θ = arcsin(w/u) bila u > w.
- **Lanjut (`rain`):** hujan dilihat dari mobil. Kecepatan hujan relatif terhadap mobil = (angin − mobil, −hujan); laju relatif dan sudut dari vertikal (arctan(|angin − mobil| / laju hujan)); hujan terlihat datang dari depan bila mobil lebih cepat dari angin searah gerak.

## 3. Bukan tujuan
Relativitas khusus (ada modul `relativity`), kerangka dipercepat dan gaya semu, dua dimensi umum (peluru terhadap kereta).

## 4. Konstanta
Tidak ada konstanta fisika; semua dari slider dan nilai tetap di atas.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `speedA` laju A (m/s) | 0–30 langkah 1 | 20 |
| Dasar | `speedB` kecepatan B (m/s, negatif = berlawanan) | −30–30 langkah 1 | 10 |
| Menengah | `boat` u (m/s) | 1,0–5,0 langkah 0,5 | 3,0 |
| Menengah | `river` w (m/s) | 0–4,0 langkah 0,5 | 2,0 |
| Menengah | `heading` θ (°) | 0–80 langkah 5 | 0 |
| Lanjut | `car` laju mobil (m/s) | 0–30 langkah 1 | 15 |
| Lanjut | `rain` laju hujan (m/s) | 4–10 langkah 1 | 8 |
| Lanjut | `wind` angin searah gerak (m/s, negatif = berlawanan) | −5–5 langkah 1 | 0 |

## 6. Nilai acuan (dari `relative-motion.ts`, sudah dicek di Node)
- Dasar 20 dan 10 m/s: v_AB 10 m/s; menyusul dalam 10,0 s. 20 dan −10: 30 m/s; berpapasan 3,33 s. 10 dan 20: tidak menyusul (v_AB −10 m/s).
- Menengah u 3, w 2, θ 0°: laju tanah 3,61 m/s (komponen 3,00 seberang, 2,00 ke hilir); waktu 20,0 s; hanyut 40,0 m. Sudut tanpa hanyutan 41,8° (u 3, w 2: waktu 26,8 s, laju tanah 2,24 m/s). Pada slider θ 40°: hanyut +1,87 m ke hilir; θ 45°: −3,43 m (ke hulu dari titik awal). u 2, w 3: tidak ada sudut tanpa hanyutan.
- Lanjut mobil 15, hujan 8, angin 0: laju relatif 17,0 m/s; sudut 61,9° dari vertikal, datang dari depan. Mobil 0: 8,00 m/s, 0°. Angin 5: 12,8 m/s, 51,3°.

## 7. Catatan jujur
Penjumlahan kecepatan Galileo hanya baik jika laju jauh di bawah c (modul `relativity` membahas batasnya). Sungai dianggap lebar seragam dengan arus seragam; hujan jatuh dengan laju tetap (laju terminal).
