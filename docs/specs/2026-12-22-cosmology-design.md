# Physic: Modul Hukum Hubble dan Kosmologi Dasar — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan materi berikutnya" (urutan prioritas: Coriolis, lalu Hubble dan kosmologi). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Pergeseran Doppler (`doppler`) dan relativitas khusus (`relativity`) sudah ada, tetapi belum penerapannya pada alam semesta: hukum Hubble, usia alam semesta, dan jarak kosmologis. Tidak ditemukan modul sendiri untuk topik ini. **[Saya]**

## 2. Tujuan (id `cosmology`, rumus di `src/core/physics/cosmology.ts`)
Model: alam semesta datar dengan materi (Ωm) dan konstanta kosmologi (ΩΛ = 1 − Ωm), tanpa radiasi dan kelengkungan, parameter tetap. Satuan: km/s, Mpc, Gyr (miliar tahun); H₀ dalam km/s/Mpc. 1 Mpc = 3,2616 juta tahun cahaya.
- **Dasar (`law`):** hukum Hubble v = H₀ d untuk galaksi pada jarak d, pergeseran merah rendah z ≈ v/c (berlaku untuk z jauh di bawah 0,1), dan panjang gelombang garis hidrogen-alfa (656,3 nm, dibulatkan) yang teramati λ = λ₀(1+z). Slider: `hubble` H₀ dan `distance` d (Mpc). Layar: diagram galaksi dengan panah laju (makin jauh makin cepat), grafik v terhadap d (garis lurus, kemiringan H₀) dengan titik terpilih, dan bilah spektrum yang menunjukkan garis bergeser. Pesan: tidak ada pusat pemuaian (dari galaksi mana pun terlihat hukum yang sama), dan z hanya cocok sebagai v/c untuk jarak dekat.
- **Menengah (`age`):** waktu Hubble 1/H₀, jarak Hubble c/H₀, usia alam semesta datar dengan Λ t₀ = 2 asinh(√(ΩΛ/Ωm)) / (3 H₀ √ΩΛ) dibandingkan t₀ = 2/(3H₀) untuk alam semesta hanya berisi materi (Ωm = 1, ΩΛ = 0), dan faktor skala a(t) = (Ωm/ΩΛ)^(1/3) sinh(1,5 √ΩΛ H₀ t)^(2/3) (a = 1 sekarang). Slider: `hubble` H₀ dan `matter` Ωm. Layar: grafik a terhadap t dari 0 sampai 1,5 t₀ dengan titik sekarang (a = 1, t = t₀) dan waktu Hubble 1/H₀ sebagai penanda; angka usia, rasio t₀ H₀, dan jarak Hubble. Pesan: pada H₀ = 70 km/s/Mpc dan Ωm = 0,3 usianya 13,47 miliar tahun, dekat 1/H₀ = 13,97 miliar tahun hanya kebetulan.
- **Lanjut (`distance`):** jarak pada pergeseran merah z yang besar. Jarak komoving D_C = (c/H₀)∫dz/E(z), waktu tempuh cahaya (lookback) = (1/H₀)∫dz/((1+z)E(z)), jarak luminositas D_L = (1+z) D_C, jarak diameter sudut D_A = D_C/(1+z), modulus jarak m − M = 5 log₁₀(D_L / 10 pc), E(z) = √(Ωm(1+z)³ + ΩΛ). Pembanding: laju v/c bila z murni efek Doppler relativistik ((1+z)²−1)/((1+z)²+1) (bukan laju pemuaian: pergeseran merah kosmologis adalah peregangan ruang). Slider: `hubble`, `matter`, `redshift`. Layar: grafik jarak (komoving, luminositas, diameter sudut) terhadap z dengan titik terpilih, dan angka-angka di atas dengan satuan Mpc, juta tahun cahaya, dan Gyr.

## 3. Bukan tujuan
Radiasi dan era awal, lengkungan ruang, energi gelap yang berubah (w ≠ −1), Big Bang nukleosintesis, latar gelombang mikro kosmik, anisotropi, kerapatan kritis dan penurunan persamaan Friedmann (hanya hasilnya), lensa gravitasi, penentuan H₀ lewat lilin standar dan Cepheid (hanya disebut), prakiraan nasib alam semesta.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
v = H₀ d; z ≈ v/c; λ = λ₀(1+z); 1/H₀ = 977,8/H₀ Gyr (H₀ dalam km/s/Mpc); E(z) = √(Ωm(1+z)³ + 1 − Ωm); t₀ dan a(t) seperti di atas (alam semesta datar dengan materi dan Λ). 1 pc = 648000/π au, au = 149.597.870.700 m (nilai tepat IAU), 1 tahun = 365,25 hari, c = 299.792.458 m/s. Nilai H₀ diukur berbeda menurut metode (sekitar 67 sampai 73 km/s/Mpc; "ketegangan Hubble"), dan Ωm terbaik sekitar 0,3: rentang slider 60–80 adalah ilustrasi dan nilai perlu dikonfirmasi pemeriksa.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `hubble` H₀ (km/s/Mpc) | 60–80 langkah 1 | 70 |
| Dasar | `distance` d (Mpc) | 10–400 langkah 10 | 100 |
| Menengah | `hubble` H₀ | 60–80 langkah 1 | 70 |
| Menengah | `matter` Ωm | 0,10–1,00 langkah 0,05 | 0,30 |
| Lanjut | `hubble` H₀ | 60–80 langkah 1 | 70 |
| Lanjut | `matter` Ωm | 0,10–1,00 langkah 0,05 | 0,30 |
| Lanjut | `redshift` z | 0,1–2,0 langkah 0,1 | 1,0 |

Ωm = 1 berarti ΩΛ = 0 (alam semesta hanya berisi materi): tangani tanpa pembagian nol.

## 6. Nilai acuan (dari `cosmology.ts`, sudah dicek di Node)
- Dasar: H₀ 70, d 100 Mpc (326,2 juta tahun cahaya): v 7000 km/s, z 0,02335, λ 671,6 nm. d 400: v 28.000 km/s, z 0,09340, λ 717,6 nm, 1304,6 juta tahun cahaya. H₀ 60, d 10: v 600 km/s, z 0,002001, λ 657,6 nm. H₀ 80, d 400: v 32.000 km/s, z 0,1067, λ 726,4 nm (z di atas 0,1: tampilkan catatan pendekatan).
- Waktu Hubble 1/H₀: H₀ 60 → 16,30 Gyr; 67,4 → 14,51; 70 → 13,97; 73 → 13,39; 80 → 12,22. Jarak Hubble c/H₀: 4997 / 4448 / 4283 / 4107 / 3747 Mpc.
- Usia (Menengah): H₀ 70, Ωm 0,30 → 13,47 Gyr; H₀ 70, Ωm 1,00 → 9,312 Gyr (= 2/3 waktu Hubble); H₀ 67,4, Ωm 0,315 → 13,80 Gyr; H₀ 60, Ωm 0,10 → 20,82 Gyr; H₀ 80, Ωm 1,00 → 8,148 Gyr; H₀ 70, Ωm 0,10 → 17,85 Gyr; H₀ 70, Ωm 0,95 → 9,472 Gyr. a(t₀/2): Ωm 0,30 → 0,5614; Ωm 1,00 → 0,6300.
- Jarak (Lanjut), H₀ 70, Ωm 0,30: z 0,1 → D_C 418,5 Mpc, lookback 1,301 Gyr, D_L 460,3 Mpc, D_A 380,4 Mpc, m−M 38,32, Doppler 0,0950 c. z 0,5 → 1888,6 Mpc; 5,041 Gyr; 2832,9; 1259,1; 42,26; 0,3846 c. z 1,0 → 3303,8 Mpc; 7,715 Gyr; 6607,7; 1651,9; 44,10; 0,6000 c. z 2,0 → 5179,9 Mpc; 10,24 Gyr; 15.540; 1726,6; 45,96; 0,8000 c. Sudut: H₀ 60, Ωm 0,10, z 2,0 → D_C 7666 Mpc, lookback 14,53 Gyr, D_L 22.999 Mpc, D_A 2555 Mpc; H₀ 80, Ωm 1,00, z 2,0 → D_C 3168 Mpc, lookback 6,580 Gyr, D_L 9503 Mpc, D_A 1056 Mpc.

## 7. Catatan jujur
Model datar dengan materi dan Λ saja: mengabaikan radiasi (penting hanya pada z sangat besar), kelengkungan, dan perubahan Λ. Parameter yang dipilih pembelajar tidak semuanya cocok dengan pengamatan; kombinasi yang hasilnya jauh dari usia benda tertua yang diketahui tidak dibahas sebagai klaim. Ketegangan nilai H₀ antar metode disebut sebagai fakta umum tanpa angka tambahan. Tidak ada prakiraan nasib alam semesta.
