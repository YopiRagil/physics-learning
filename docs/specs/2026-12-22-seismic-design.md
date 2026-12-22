# Physic: Modul Gempa Bumi dan Gelombang Seismik — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya dengan animasi; isi adalah usulan Claude (**[Saya]**).

## Tujuan (id `seismic`, rumus di `src/core/physics/seismic.ts`)
- **Dasar (animasi):** kisi partikel dilewati gelombang P (maju-mundur) atau S (naik-turun).
- **Menengah (animasi):** seismogram skematis; jarak gempa dari selisih waktu tiba S−P. Slider jarak 20–600 km.
- **Lanjut (animasi):** tiga stasiun dan lingkaran jarak bertemu di episentrum; slider posisi gempa dan magnitudo (energi).

## Rumus (**pemeriksa fisika mengonfirmasi**)
t = d/v; d = Δt / (1/v_S − 1/v_P); v_P = 6 km/s dan v_S = 3,5 km/s (nilai khas kerak, contoh); log₁₀E = 1,5M + 4,8 (E dalam joule, Gutenberg–Richter).

## Catatan jujur
Kecepatan tetap, lintasan lurus, kedalaman diabaikan, seismogram skematis. Tanpa prediksi gempa. Informasi resmi: BMKG.
