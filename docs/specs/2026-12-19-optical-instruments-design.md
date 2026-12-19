# Physic: Modul Alat Optik: Lup, Mikroskop, dan Teleskop — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan (batch ketiga hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Optik Geometri membahas lensa dan bayangan, tetapi belum alat optik yang memakainya (lup, mikroskop, teleskop). **[Saya]**

## 2. Tujuan (id `optical-instruments`, rumus di `src/core/physics/instruments.ts`; lensa tipis, sudut kecil, mata rileks)
- **Dasar (`magnifier`):** lup. Perbesaran sudut M = N/f (bayangan di tak terhingga, mata rileks) atau M = N/f + 1 (bayangan di titik dekat), N = 25 cm. Layar: lensa, benda, bayangan maya, jarak benda.
- **Menengah (`microscope`):** mikroskop majemuk. M_objektif = L/f_ob, M_okuler = N/f_ok, M = hasil kali; L = panjang tabung antar titik fokus.
- **Lanjut (`telescope`):** teleskop bias Kepler dalam penyetelan normal. M = f_ob/f_ok, panjang f_ob + f_ok, bayangan terbalik; contoh benda sebesar Bulan (sekitar 0,5°; nilai dibulatkan).

## 3. Bukan tujuan
Aberasi, cacat mata dan kacamata, teleskop pantul, resolusi (kriteria Rayleigh), diameter lensa dan terang bayangan.

## 4. Data
Titik dekat normal N = 25 cm (konvensi buku teks). Bulan kira-kira 0,5° (sudut tampak; dibulatkan).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `focal` f (cm) | 2–20 langkah 1 | 5 |
| Dasar | `mode` (pilihan: relaxed, near) | | relaxed |
| Menengah | `objective` f_ob (cm) | 0,4–2,0 langkah 0,1 | 1,0 |
| Menengah | `eyepiece` f_ok (cm) | 1,0–5,0 langkah 0,5 | 2,5 |
| Menengah | `tube` L (cm) | 10–20 langkah 1 | 16 |
| Lanjut | `objective` f_ob (cm) | 50–200 langkah 10 | 100 |
| Lanjut | `eyepiece` f_ok (cm) | 2–10 langkah 1 | 5 |

## 6. Nilai acuan (dari `instruments.ts`, sudah dicek di Node)
- Dasar f 5 cm: rileks M 5,0×; di titik dekat M 6,0× dengan jarak benda 4,17 cm.
- Menengah 1,0 / 2,5 cm, L 16 cm: M_ob 16×; M_ok 10×; M 160×.
- Lanjut 100 / 5 cm: M 20×; panjang 105 cm; Bulan 0,5° tampak sekitar 10° (hitungan sudut kecil).

## 7. Catatan jujur
Pendekatan sudut kecil dan lensa tipis ideal; mikroskop nyata memakai tabung 16–18 cm dan banyak lensa (angka di sini ilustratif). Nilai Bulan 0,5° dibulatkan.
