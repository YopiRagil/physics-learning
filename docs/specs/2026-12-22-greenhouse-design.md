# Physic: Modul Efek Rumah Kaca dan Pemanasan Global — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: usulan Claude (**[Saya]**), menunggu persetujuan Yopi.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `heat-transfer` (radiasi), `em` (spektrum), dan `energy-sources`.

## 1. Maksud dan alasan
Materi pemanasan global (SMP dan SMA kelas 10) belum ada. `heat-transfer` sudah membahas radiasi; modul ini memakainya untuk menjelaskan suhu Bumi. Pendekatan: lihat spec `household-electricity`. **[Saya]**

## 2. Tujuan (id `greenhouse`, rumus di `src/core/physics/greenhouse.ts`)
- **Dasar (`balance`, animasi):** cahaya Matahari masuk, sebagian dipantulkan, permukaan memancarkan inframerah, atmosfer menyerap sebagian dan memancarkannya kembali. Slider: `gas` (kekuatan serapan atmosfer ε, 0–1 langkah 0,01, awal 0,78), `albedo` (0,1–0,7 langkah 0,01, awal 0,30). Layar: suhu permukaan (°C), dibanding tanpa atmosfer.
- **Menengah (`layer`, statis):** model satu lapis dengan angka fluks (W/m²). Slider sama ditambah `solar` (1300–1420 W/m² langkah 1, awal 1361). Layar: diagram fluks dan suhu setimbang T_e serta T_s.
- **Lanjut (`co2`, statis):** CO₂ dan kenaikan suhu. Slider: `co2` (ppm, 280–1000 langkah 10, awal 420), `sensitivity` (°C per penggandaan CO₂, 2,5–4,0 langkah 0,1, awal 3,0). Layar: forsing radiatif ΔF, kenaikan suhu kesetimbangan ΔT, grafik ΔT terhadap CO₂ dengan pita 2,5–4 °C.

## 3. Bukan tujuan
Model iklim sungguhan, data suhu historis dan proyeksi tahun (perlu sumber resmi dan cepat usang), inersia lautan, umpan balik terpisah, gas rumah kaca lain selain disebut dalam teks, perdebatan kebijakan.

## 4. Rumus dan sumber (**pemeriksa fisika mengonfirmasi**)
- T_e = [S(1−α)/(4σ)]^¼; T_s = T_e·[2/(2−ε)]^¼ (model satu lapis). S = 1361 W/m² (Kopp & Lean 2011); σ = 5,670374419 × 10⁻⁸ W/m²K⁴.
- ΔF = 5,35·ln(C/C₀) W/m², C₀ = 280 ppm (Myhre dkk. 1998).
- ΔT = S₂ₓ·log₂(C/C₀); sensitivitas kesetimbangan terbaik 3 °C, rentang sangat mungkin 2–5 °C, kemungkinan besar 2,5–4 °C (IPCC AR6 WG1).

## 5. Nilai acuan
- T_e: α 0,1 → 271,1 K; 0,3 → 254,6 K; 0,5 → 234,0 K.
- T_s (α 0,3): ε 0 → 254,6 K; 0,5 → 273,6 K; 0,78 → 288,1 K (15 °C); 1 → 302,7 K.
- CO₂ (ppm → ΔF W/m²; ΔT pada 3 °C): 280 → 0; 0 · 350 → 1,19; 0,97 · 420 → 2,17; 1,75 · 560 → 3,71; 3,00 · 1000 → 6,81; 5,51.

## 6. Catatan jujur
ε = 0,78 dipilih supaya model memberi suhu rata-rata Bumi yang teramati; itu penyetelan, bukan pengukuran. Model satu lapis menunjukkan mekanisme, bukan memprediksi iklim. ΔT adalah kesetimbangan jangka panjang, lebih besar daripada pemanasan yang sudah terjadi saat ini. Istilah "rumah kaca" tidak persis: rumah kaca asli terutama menahan konveksi.
