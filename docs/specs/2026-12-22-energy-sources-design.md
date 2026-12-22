# Physic: Modul Sumber Energi dan Energi Terbarukan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: usulan Claude (**[Saya]**), menunggu persetujuan Yopi.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `energy`, `transformer`, `nuclear`, dan `greenhouse`.

## 1. Maksud dan alasan
`energy` membahas kekekalan energi, tetapi belum dari mana listrik berasal. Modul ini mengisi materi sumber energi dan energi terbarukan (SMA kelas 10). Pendekatan: lihat spec `household-electricity` (Yopi memilih tiga modul). **[Saya]**

## 2. Tujuan (id `energy-sources`, rumus di `src/core/physics/energy-sources.ts`)
- **Dasar (`plants`, animasi):** alur perubahan energi per pembangkit. Slider: `source` (pilihan: surya, angin, air, panas bumi, batu bara, gas, nuklir). Layar: rantai perubahan energi (misalnya air: potensial → kinetik → putaran turbin → listrik), terbarukan atau tidak, kelebihan dan keterbatasan.
- **Menengah (`power`, statis):** hitung daya. Slider: `source` (surya / angin / air), lalu slider yang relevan: surya `area` (1–100 m², awal 10), `irradiance` (100–1000 W/m², awal 1000); angin `speed` (2–15 m/s, awal 6), `radius` (1–60 m, awal 40); air `flow` (1–50 m³/s, awal 10), `head` (5–150 m, awal 50). Layar: daya keluaran dan setara jumlah rumah (rata-rata 450 W per rumah, **angka contoh**).
- **Lanjut (`compare`, statis):** emisi daur hidup per kWh dan campuran energi. Slider: porsi tiap sumber (%, dinormalkan ke 100). Layar: batang emisi per sumber, emisi rata-rata campuran (g CO₂-eq/kWh), porsi terbarukan.

## 3. Bukan tujuan
Data bauran energi Indonesia saat ini (cepat usang dan perlu sumber resmi), biaya pembangkitan, penyimpanan baterai, stabilitas jaringan, faktor kapasitas rinci, biomassa sebagai slider daya.

## 4. Rumus dan sumber (**pemeriksa fisika mengonfirmasi**)
- Surya: P = η·G·A, η = 0,2.
- Angin: P = ½ρπr²v³·Cp, ρ = 1,225 kg/m³, Cp = 0,4 (batas Betz 16/27 ≈ 0,593).
- Air: P = η·ρ·g·Q·h, η = 0,9, ρ = 1000 kg/m³, g = 9,81 m/s².
- Emisi daur hidup median, g CO₂-eq/kWh (IPCC AR5 WG3 Annex III, 2014): batu bara 820; gas siklus gabungan 490; surya skala besar 48; panas bumi 38; air 24; nuklir 12; angin darat 11. Nilai antarlokasi sangat bervariasi.

## 5. Nilai acuan
- Surya 10 m², 1000 W/m²: 2,0 kW.
- Angin r = 40 m: 3 m/s → 33 kW; 6 m/s → 266 kW; 12 m/s → 2128 kW (dua kali kecepatan, delapan kali daya).
- Air Q = 10 m³/s, h = 50 m: 4414,5 kW.

## 6. Catatan jujur
Daya yang dihitung adalah daya pada kondisi slider, bukan rata-rata tahunan. Turbin angin asli punya kecepatan mulai dan batas daya maksimum; model ini tidak, dan teks menyebutkannya.
