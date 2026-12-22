# Physic: Modul Bandul Ganda dan Kekacauan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi ("Lanjutkan 5 materi selanjutnya"). Isi modul adalah usulan Claude, boleh diubah. Id `double-pendulum`, rumus di `src/core/physics/double-pendulum.ts` (jangan diubah). Aturan proyek: `CLAUDE.md`. Semua tingkat `reviewed: false`.

## 1. Maksud
Sistem yang aturannya pasti tetapi hasil jangka panjangnya tidak dapat diramalkan karena sangat peka terhadap keadaan awal.

## 2. Tingkat
- **Dasar (`single`, animasi):** satu bandul ganda dengan jejak bandul bawah; m = 1 kg, l = 1 m keduanya (`DEFAULT_PARAMS`).
- **Menengah (`twins`, animasi):** dua bandul dengan sudut awal θ₁ berbeda δ; grafik jarak bandul bawah (`separation`) terhadap waktu; waktu saat jarak pertama kali > 0,5 m.
- **Lanjut (`energy`, animasi):** rasio massa dan panjang; batang energi kinetik, potensial, total (`energy`) yang tetap; pilihan sudut awal kecil/besar memperlihatkan gerak teratur dan kacau.
Animasi: hitung lintasan sekali per setelan dengan `simulate` (30 s, sampel 0,02 s), putar sesuai waktu nyata, berhenti di 30 s (`done`).

## 3. Slider
| Tingkat | id | Rentang | Awal |
|---|---|---|---|
| Dasar | `theta1` (°) | −180–180 langkah 5 | 120 |
| Dasar | `theta2` (°) | −180–180 langkah 5 | −10 |
| Menengah | `theta1` (°) | 10–170 langkah 10 | 120 |
| Menengah | `delta` (pilihan, °) | '0.001','0.01','0.1','1' | '0.01' |
| Lanjut | `start` (pilihan) | 'kecil' (10°, 10°), 'sedang' (60°, 60°), 'besar' (120°, −10°) | 'besar' |
| Lanjut | `mass` (m₂/m₁, pilihan) | '0.2','1','3' | '1' |
| Lanjut | `length` (l₂/l₁, pilihan) | '0.5','1','1.5' | '1' |

## 4. Nilai acuan (dicek di Node)
- θ = (120°, −10°), beda θ₁ 0,001 / 0,01 / 0,1 / 1°: jarak > 0,5 m pertama kali pada 11,42 / 8,56 / 6,22 / 4,32 s.
- θ = (10°, 10°) dengan beda 0,1°: jarak maksimum dalam 30 s hanya 0,0025 m.
- Galat energi relatif RK4 paling besar sekitar 2 × 10⁻⁷ selama 30 s.

## 5. Catatan jujur (pemeriksa fisika mengonfirmasi)
Batang tak bermassa dan kaku, tanpa gesekan. Lintasan panjang pada kasus kacau peka terhadap pembulatan komputer, jadi angkanya contoh dari perhitungan ini, bukan ramalan untuk bandul nyata. Waktu 0,5 m bergantung ambang yang dipilih.
