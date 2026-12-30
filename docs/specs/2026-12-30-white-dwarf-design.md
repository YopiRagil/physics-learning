# Physic: Modul Katai Putih dan Supernova — Desain

Tanggal: 2026-12-30. Pemilik: Yopi. Status: usulan, menunggu pemeriksa fisika (`reviewed: false`).

## Tujuan
Id `white-dwarf`. File: `src/core/physics/white-dwarf.ts`, `src/modules/white-dwarf/` (manifest, `scenes/view.ts`, `ember.ts`, `squeeze.ts`, `blast.ts`).

- Dasar (`ember`): sisa bintang seukuran planet, massa sesendok teh, pendinginan tanpa bahan bakar.
- Menengah (`squeeze`): makin berat makin kecil sampai batas massa; tekanan elektron terdesak dari pangkat 5/3 ke 4/3.
- Lanjut (`blast`): katai yang menimbun gas sampai menyala, kurva cahaya nikel-56, jarak dari magnitudo, dibanding runtuhan inti.

## Bedanya dengan modul lain
- `stars`: diagram HR dan akhir bintang dalam kata-kata. Di sini struktur dan ukurannya dihitung.
- `pulsar`: bintang neutron dan putarannya. Di sini hanya disebut sebagai sisa runtuhan inti.
- `cosmology`: pemuaian. Di sini hanya modulus jarak biasa.
- `quantum-gases` membahas statistik Fermi–Dirac, `neutrino` membahas deteksi neutrino; keduanya tidak diulang.

## Model
- Elektron dingin: x = p_F/(m_e c), ρ = μ_e m_u (8π/3)(m_e c/h)³ x³ dengan μ_e = 2, P = (π m_e⁴c⁵/3h³)[x(2x² − 3)√(1 + x²) + 3 asinh x]. Deret dipakai untuk x < 0,05.
- Struktur: y = √(1 + x²), dy/ds = −m/s², dm/ds = s²(y² − 1)^(3/2), Runge–Kutta orde 4 dari pusat ke permukaan. Massa tertentu dicari dengan bagi dua; 90 bintang disimpan untuk kurva.
- Pemeriksaan: batas hasil integrasi 1,4563 M☉ sama dengan rumus politrop n = 3 (1,4563 M☉). Untuk Sirius B (1,018 M☉) model memberi 5.583 km dan 25.000 K pada umur 126 juta tahun; pengukuran sekitar 5.634 km dan 25.369 K.
- Batas 1,46 tanpa koreksi Coulomb, relativitas umum, dan penangkapan elektron. Teks menyebut 1,4 sampai 1,44 sebagai nilai yang lazim.
- Pendinginan: t = (10⁸ tahun / A)(M/L)^(5/7), A = 12, lalu T dari L = 4πR²σT⁴. Tanpa kristalisasi dan tanpa atmosfer yang rinci.
- Penyalaan: massa jenis pusat 2 × 10¹² kg/m³ (contoh) memberi 1,396 M☉. Semua gas dianggap tertahan.
- Kurva cahaya: L' = (2t/τ²)(daya peluruhan × bagian yang tertahan − L). τ 10 sampai 18 hari dan bagian tertahan 1 − exp[−(40 hari/t)²] adalah contoh.
- Energi tipe Ia: selisih massa separuh ¹²C dan separuh ¹⁶O menjadi ⁵⁶Ni. Unsur menengah diabaikan.
- Runtuhan inti: 3GM²/(5R) dengan 1,4 M☉ dan 12 km (bola seragam, contoh); 99% neutrino, 1% gerak, 0,01% cahaya.

Skala gambar: ukuran katai dan Bumi sebanding pada topik Sisa bintang dan Massa dan jari-jari; sisanya tidak berskala dan ditulis di layar. Film memadatkan waktu: pendinginan 0,1 miliar tahun sampai umur pilihan dalam 7 detik (laju logaritmik), kurva cahaya 100 hari dalam 8 detik.

## Sumber (ringkasan pencarian dibaca 2026-12-30, makalah lengkap tidak dibuka)
- Sirius B: Bond dkk. 2017, arXiv 1703.10625.
- Batas massa dan parameter x: arXiv 1909.12630, 1705.04987.
- Hukum pendinginan t ≈ 10⁸/A (M/L)^(5/7): muncul di salah satu hasil pencarian tentang teori Mestel (kumpulan hasil termasuk arXiv 0806.2573 dan 1007.2659); sumber persisnya perlu dipastikan.
- Waktu paruh: ⁵⁶Ni 6,075 hari (ENSDF, nndc.bnl.gov), ⁵⁶Co 77,236 hari (evaluasi LBNL).
- Energi peluruhan 2,96 × 10¹⁶ dan 6,4 × 10¹⁶ erg/g: arXiv 1904.12877 dan makalah yang mengutip Nadyozhin 1994.
- Puncak tipe Ia: M_B sekitar −19,38 sampai −19,40 dengan sebaran 0,13 sampai 0,17 (arXiv 1203.4832, 1801.05765, 2208.14740); −19,3 dipakai sebagai pembulatan yang lazim.
- SN 2011fe: arXiv 1307.2721 (6,4 Mpc, M_B −19,13). Jalan menuju ledakan masih diperdebatkan: arXiv 1312.0628.
- Runtuhan inti 3 × 10⁵³ erg, neutrino 99%, gerak 1%, cahaya 0,01%: arXiv 1201.1637, hep-ph/0208024, 1512.06148 dan hasil lain dari pencarian yang sama.

## Belum diverifikasi
- Rumus lengkap tekanan Chandrasekhar (ditulis dari pengetahuan; diperiksa lewat kedua batasnya dan batas massa politrop).
- Massa jenis penyalaan karbon 2 × 10¹² kg/m³.
- Waktu terjebak dan kebocoran sinar gama.
- Matahari menjadi katai putih sekitar 5 miliar tahun lagi, Chandrasekhar sekitar 1930, dan penemuan percepatan pemuaian 1998: pengetahuan umum, tidak dicari.

## Poin untuk pemeriksa fisika
1. Batas 1,46 di layar dan 1,4 sampai 1,44 di teks: cukup jelas bagi pelajar?
2. Pendinginan Mestel pada umur di atas 5 miliar tahun.
3. Kalimat "tidak ada sisa" untuk tipe Ia (ada jenis langka yang menyisakan bintang).
4. Magnitudo bolometrik kurva cahaya dibanding −19,3 pita B.
5. Massa menyala 1,396 M☉, sedikit di bawah batas massa model.
