# Physic: Modul Relativitas Khusus — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: lihat spec `2026-12-18-ac-design.md`. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Fisika Kuantum Awal sudah membuka fisika modern. Relativitas khusus melengkapinya dengan dua hasil yang paling terkenal: waktu melambat, panjang menyusut, dan E = γmc². **[Saya]**

## 2. Tujuan
Tiga tingkat, dihitung dari rumus tertutup. Semua kecepatan dinyatakan sebagai β = v/c. **[Saya]**
- **Dasar (`clock`):** jam cahaya (cahaya memantul antara dua cermin). Pelajar mengatur β dan selang waktu pada jam sendiri. Layar menunjukkan jam diam dan jam bergerak berdampingan: lintasan cahaya miring lebih panjang, γ = 1/√(1 − β²), dan selang waktu bagi pengamat Δt = γ Δt₀.
- **Menengah (`length`):** pesawat yang melintas. Pelajar mengatur β pesawat, panjang diam L₀, dan kecepatan peluru yang ditembakkan dari pesawat (β' di kerangka pesawat). Layar menunjukkan pesawat yang memendek L = L₀/γ dan kecepatan peluru bagi pengamat w = (β + β')/(1 + ββ'), dibandingkan jumlah biasa β + β' (yang bisa melebihi 1), dengan penegasan bahwa w selalu kurang dari 1.
- **Lanjut (`energy`):** energi dan momentum. Pelajar memilih partikel (elektron, muon, proton) dan β. Layar menunjukkan E₀ = mc², E = γmc², Ek = (γ − 1)mc² dibandingkan ½mv², p = γmv, hubungan E² = (pc)² + (mc²)² (segitiga siku-siku), dan grafik Ek terhadap β (relativistik naik tak terhingga menuju β = 1, klasik tidak).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan jam cahaya, contoh angka, dan batas kecepatan rendah.

## 3. Non-goal **[Saya]**
- Bukan relativitas simultanitas dan transformasi Lorentz penuh, bukan paradoks kembar dan paradoks tangga, bukan efek Doppler relativistik, bukan relativitas umum, bukan empat-vektor, bukan percobaan Michelson-Morley (hanya disebut sebagai latar). Dilatasi waktu dijelaskan hanya untuk dua kejadian di tempat yang sama pada jam yang bergerak.

## 4. Anti-goal **[Saya]**
- Pelajar mengira jam yang bergerak "sebenarnya rusak" atau melambat hanya terlihat (waktu yang diukur memang berbeda; kedua pengamat konsisten).
- Pelajar mengira dilatasi waktu bersifat mutlak, padahal timbal balik antar kerangka (hanya dijelaskan, tidak dipaksa dalam adegan).
- Pelajar mengira benda "dipepat" secara fisik di kerangkanya sendiri (panjang diam tetap L₀; penyusutan hanya bagi pengamat yang bergerak relatif, searah gerak).
- Pelajar mengira kecepatan dapat dijumlahkan biasa sampai melebihi c.
- Pelajar mengira efek relativistik hanya untuk kecepatan mendekati c (pada kecepatan rendah selisihnya kecil tetapi ada; γ − 1 ≈ β²/2).
- Pelajar mengira massa benda "bertambah" (massa diam m tetap; yang naik adalah energi dan momentum).
- Pelajar mengira E = mc² hanya berlaku untuk bom (energi diam setiap benda bermassa).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Konstanta: c = 299 792 458 m/s (eksak), massa elektron dan proton (CODATA 2018, sudah ada), massa muon 1,883531627e-28 kg (CODATA 2018, baru di `constants.ts`).

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/relativity.ts`: `gamma`, `dilatedTime`, `contractedLength`, `addVelocities`, `lightClock`, `PARTICLES`, `dynamics`, `betaFromKinetic`, `toElectronvolts`. Faktor γ dihitung sebagai 1/√((1 − β)(1 + β)) untuk ketelitian dekat 1.
- B. Transformasi Lorentz umum dengan diagram ruang-waktu: terlalu besar untuk modul ini. Ditunda.

## 7. Desain

### 7.1 Model
- γ = 1/√(1 − β²); Δt = γΔt₀; L = L₀/γ; w = (u + v)/(1 + uv/c²); E = γmc²; Ek = (γ − 1)mc²; p = γmv; E² = (pc)² + (mc²)².
- Jam cahaya: tik sendiri 2h/c; bagi pengamat cT' dengan (cT')² = (2h)² + (vT')², sehingga T' = γ T.
- Dicek dengan skrip Node: γ(0,6) = 1,25, γ(0,8) = 5/3, γ(0,99) = 7,0888; penjumlahan kecepatan selalu < 1 dan ≥ yang terbesar (rentang β dan u pada seluruh kisi); E² = (pc)² + (mc²)² dan Ek + E₀ = E untuk tiga partikel pada β 0,001 sampai 0,999; batas klasik Ek/(½mv²) → 1 pada β = 0,001; energi diam elektron 0,51099895 MeV; kecocokan jam cahaya.

### 7.2 Penggeser **[Saya]**
- Dasar: β 0 sampai 0,99 (langkah 0,01; awal 0,6), selang waktu jam sendiri 1 sampai 10 s (langkah 1; awal 5).
- Menengah: β pesawat 0 sampai 0,99 (langkah 0,01; awal 0,6), panjang diam L₀ 10 sampai 100 m (langkah 10; awal 50), β' peluru 0 sampai 0,9 (langkah 0,05; awal 0,5).
- Lanjut: partikel (elektron, muon, proton; awal elektron), β 0,01 sampai 0,99 (langkah 0,01; awal 0,9).

### 7.3 Tampilan
`src/modules/relativity/scenes/`: `view.ts`, `clock.ts` (Dasar, beranimasi), `length.ts` (Menengah, beranimasi atau statis), `energy.ts` (Lanjut, statis). Id modul: `relativity`, judul "Relativitas Khusus". Letak di jalur belajar: setelah Fisika Kuantum Awal (grup Fisika modern; mekanika klasik dan gelombang sebagai prasyarat).

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk jam dan pesawat, dan susunan teks `lesson`.
