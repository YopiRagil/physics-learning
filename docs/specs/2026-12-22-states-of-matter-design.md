# Physic: Modul Wujud Zat dan Model Partikel — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya dengan animasi; isi adalah usulan Claude (**[Saya]**).

## Tujuan (id `states-of-matter`, rumus di `src/core/physics/states.ts`)
- **Dasar (animasi):** partikel air pada suhu terpilih (−50 sampai 150 °C, 1 atm): tersusun rapat dan bergetar (padat), berdekatan dan berpindah (cair), berjauhan dan bergerak bebas (gas).
- **Menengah (animasi):** kurva pemanasan air dari −20 sampai 120 °C. Slider massa dan kalor per kg.
- **Lanjut (animasi):** titik didih terhadap tekanan (Clausius–Clapeyron), slider 30–200 kPa.

## Rumus dan konstanta (**pemeriksa fisika mengonfirmasi**)
c es 2100, air 4186, uap 2010 J/(kg·K); L lebur 334 kJ/kg; L uap 2256 kJ/kg; ln(p/p₀) = −(L·M/R)(1/T − 1/T₀), p₀ = 101,325 kPa, T₀ = 373,15 K, M = 0,018015 kg/mol, R = 8,314462618 J/(mol·K).

## Catatan jujur
Jarak dan laju partikel di layar hanya ilustrasi, bukan skala. L uap dianggap tetap, sehingga titik didih jauh dari 100 °C hanya perkiraan. Penguapan di bawah titik didih hanya disebut dalam teks.
