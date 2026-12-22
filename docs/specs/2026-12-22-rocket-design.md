# Physic: Modul Roket dan Dorongan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "lanjut lagi 3 materi" dengan animasi; isi usulan Claude (**[Saya]**).

## Tujuan (id `rocket`, `src/core/physics/rocket.ts`)
- Dasar (animasi): gaya dorong F = ṁ·v_e dibanding berat; percepatan.
- Menengah (animasi): peluncuran vertikal sampai bahan bakar habis (waktu, kecepatan, ketinggian).
- Lanjut (animasi): persamaan Tsiolkovsky Δv = v_e ln(m₀/m_f) terhadap rasio massa.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
g = 9,80665 m/s² tetap, tanpa hambatan udara, v_e dan ṁ tetap. Ketinggian nyata berbeda. Kecepatan orbit rendah sekitar 7,8 km/s disebut sebagai pembanding.
