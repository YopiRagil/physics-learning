# Physic: Modul Hidrolik: Dongkrak, Rem, dan Alat Berat — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: nomor 2 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `hydraulics`, `src/core/physics/hydraulics.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: dongkrak berkatup yang dipompa berkali-kali.
- Menengah: rem mobil, gas di dalam pipa, dan roda mengunci.
- Lanjut: silinder alat berat dengan pompa, selang, dan katup pengaman.

## Bedanya dengan modul lain
Fluida Statis menjelaskan hukum Pascal dan dongkrak secara singkat. Pompaan, rem, dan aliran minyak belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Hukum Pascal: https://en.wikipedia.org/wiki/Pascal%27s_law. Rem hidrolik dan uap yang termampat: https://en.wikipedia.org/wiki/Hydraulic_brake. Gaya silinder: https://en.wikipedia.org/wiki/Hydraulic_cylinder.
- Kehilangan tekanan: https://en.wikipedia.org/wiki/Darcy%E2%80%93Weisbach_equation; rumus Blasius: https://en.wikipedia.org/wiki/Darcy_friction_factor_formulae. Kedua halaman menyebut batas aliran tenang yang berbeda (2.000 dan 2.300); kami memakai 2.300.
- v = Q/A dan P = pQ dari pengetahuan umum.
- Ukuran rem, tuas pedal 4 kali, gesekan kampas 0,4 dan jalan 0,8, jarak kampas 0,1 mm, sifat minyak, panjang selang, dan batas katup 25 MPa adalah contoh. Mobil dianggap mengerem sama kuat di keempat roda dan tanpa penguat rem.
- Gas dimampatkan pada suhu tetap (hukum Boyle).
