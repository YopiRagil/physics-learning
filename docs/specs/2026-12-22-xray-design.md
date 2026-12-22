# Physic: Modul Sinar-X — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan ke 3 materi berikutnya"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `xray`, `src/core/physics/xray.ts`)
- Dasar (animasi): pelemahan I = I₀e^(−μx) di jaringan lunak dan tulang, bayangan di detektor.
- Menengah (animasi): tabung sinar-X, λ_min = hc/eV, garis Kα dan Kβ untuk Cu, Mo, dan W.
- Lanjut: hukum Bragg nλ = 2d sin θ, intensitas dari 20 bidang.

## Sumber data
- Koefisien serapan massa dan massa jenis jaringan lunak dan tulang kortikal (ICRU-44): NIST X-Ray Mass Attenuation Coefficients, https://physics.nist.gov/PhysRefData/XrayMassCoef/ (dicocokkan 2026-12-22).
- Tepi K dan garis Kα₁, Kβ₁: LBNL X-Ray Data Booklet, tabel 1-1 dan 1-2, https://xdb.lbl.gov/ (dicocokkan 2026-12-22).

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
Hanya edukasi fisika, bukan panduan medis; layar dan pelajaran menyatakannya. Berkas sempit, foton berenergi tunggal, hamburan diabaikan. Tinggi spektrum tabung hanya ilustrasi. Semua orde Bragg digambar sama kuat. Kecerahan detektor relatif terhadap jaringan lunak di sekitarnya.
