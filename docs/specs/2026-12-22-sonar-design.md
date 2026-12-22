# Physic: Modul Gema, Sonar, dan USG — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: diminta Yopi (tiga materi berikutnya); isi usulan Claude (**[Saya]**).

## Tujuan (id `sonar`, `src/core/physics/echo.ts`)
- Dasar (animasi): pulsa bunyi memantul dari dinding; t = 2d/v; gema terpisah bila t ≥ 0,1 s (d ≥ 17 m).
- Menengah (animasi): kapal memetakan dasar laut; kedalaman = v·t/2.
- Lanjut (animasi): USG: panjang gelombang dan pantulan di batas jaringan R = ((Z₂−Z₁)/(Z₂+Z₁))².

## Nilai contoh (**pemeriksa fisika mengonfirmasi**)
v udara 340, air laut 1500, jaringan 1540 m/s. Z (MRayl): lemak 1,38; otot 1,70; tulang 7,8; udara 0,0004. Model tegak lurus, tanpa redaman. Bukan panduan medis.
