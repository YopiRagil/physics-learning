# Physic: Modul Fisika Inti dan Radioaktivitas — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (gelombang elektromagnetik, fisika inti, kapasitor dan RC, elastisitas) dikerjakan di cabang `feat/circular-dc-rotation`, satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Relativitas memperkenalkan E = mc². Fisika inti memakainya: energi ikat dan mengapa inti meluruh. Peluruhan acak yang menghasilkan hukum yang rapi juga contoh bagus tentang peluang dan statistik. **[Saya]**

## 2. Tujuan
Tiga tingkat. Peluruhan dan kurva dihitung dari rumus tertutup di `src/core/physics/nuclear.ts`. **[Saya]**
- **Dasar (`decay`):** kisi inti (25, 100, atau 400) yang meluruh satu per satu pada saat acak yang ditetapkan lewat generator berbiji tetap (hasil sama untuk pengaturan sama), dengan kurva teori N₀·2^(−t/T½) dan kurva sampel yang berundak. Pelajar mengatur waktu paruh (satuan detik model) dan jumlah inti. Layar menunjukkan λ, sisa teori, sisa sampel, dan bahwa sampel kecil menyimpang dari teori sedangkan sampel besar mendekatinya.
- **Menengah (`binding`):** pilihan inti (deuterium, He-4, Li-7, C-12, O-16, Fe-56, Pb-208, U-235, U-238). Layar menunjukkan susunan proton dan neutron, cacat massa, energi ikat total, energi ikat per nukleon, dan kurva energi ikat per nukleon terhadap A untuk semua inti pilihan dengan penanda; puncak di sekitar Fe-56. Teks menjelaskan fusi inti ringan dan fisi inti berat melepas energi karena menuju energi ikat per nukleon yang lebih besar (contoh: dua deuterium menjadi He-4 melepas 23,85 MeV).
- **Lanjut (`activity`):** pilihan isotop (Tc-99m, I-131, Co-60, Cs-137, Ra-226, C-14, U-238), massa sampel, dan waktu dalam satuan waktu paruh. Layar menunjukkan waktu paruh, λ, jumlah atom awal N₀, aktivitas awal A₀ = λN₀ (Bq), sisa N(t) dan A(t), kurva A/A₀ terhadap t/T½, dan waktu hingga tersisa 1 persen. Penanggalan karbon dibahas di teks pelajaran sebagai penerapan (bila tersisa 25 persen, usia 2 waktu paruh).
- Penjelasan rinci bertahap (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
- Bukan model inti (kulit, tetes cair), bukan jenis peluruhan secara rinci (α, β, γ hanya disebut), bukan rantai peluruhan, bukan reaktor atau senjata, bukan dosis radiasi atau klaim keselamatan, bukan peluruhan dua tahap, bukan waktu paruh biologis.

## 4. Anti-goal **[Saya]**
- Pelajar mengira setelah dua waktu paruh semua inti habis (tersisa seperempat).
- Pelajar mengira inti tertentu meluruh pada waktu yang bisa diramalkan (tiap inti acak; hanya kumpulan besar yang teratur).
- Pelajar mengira waktu paruh bergantung pada jumlah atau suhu sampel (konstan untuk isotop itu).
- Pelajar mengira energi ikat adalah energi yang dikandung inti, bukan energi yang diperlukan untuk memisahkannya (massa inti lebih kecil daripada jumlah penyusunnya).
- Pelajar mengira fusi dan fisi sama-sama melepas energi karena inti makin besar (menuju puncak sekitar Fe-56 dari kedua arah).
- Pelajar mengira Fe-56 inti dengan energi ikat total terbesar (per nukleon terbesar di sekitar Fe, Ni).
- Pelajar mengira aktivitas tinggi berarti waktu paruh panjang (waktu paruh pendek berarti aktivitas tinggi per atom).
- Pelajar mengira "radioaktif" otomatis berarti berbahaya atau aman (modul tidak memberi klaim keselamatan; dosis tergantung banyak faktor dan di luar cakupan).
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px.
- Massa atom (u) dari tabel massa AME2020, ditulis dari ingatan dan **perlu dikonfirmasi pemeriksa**: H-2 2,01410177812; He-4 4,00260325413; Li-7 7,0160034366; C-12 12 (tepat); O-16 15,99491461957; Fe-56 55,93493633; Pb-208 207,9766525; U-235 235,0439299; U-238 238,05078826. Massa neutron 1,00866491595 u, atom H-1 1,00782503223 u, 1 u = 931,49410242 MeV (CODATA 2018). Energi ikat per nukleon hasil hitung (MeV): 1,112; 7,074; 5,606; 7,680; 7,976; 8,790; 7,867; 7,591; 7,570 (sesuai nilai acuan umum).
- Waktu paruh (dibulatkan, perlu dikonfirmasi): Tc-99m 6,01 jam; I-131 8,02 hari; Co-60 5,27 tahun; Cs-137 30,08 tahun; Ra-226 1600 tahun; C-14 5730 tahun; U-238 4,468 miliar tahun. Massa molar didekati dengan nomor massa (g/mol). Satu tahun = 365,25 hari.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup dan waktu peluruhan acak berbiji tetap di `nuclear.ts` (`NUCLIDES`, `bindingEnergyPerNucleon`, `reactionEnergy`, `remainingFraction`, `timeToFraction`, `ISOTOPES`, `atomCount`, `activity`, `decayTimes`).
- B. Simulasi Monte Carlo yang acak tiap kali dijalankan: hasil tidak bisa diverifikasi. Ditolak.

## 7. Desain
### 7.1 Model
N = N₀2^(−t/T½); λ = ln2/T½; A = λN; Δm = Zm(H-1) + Nmₙ − m(atom); E_ikat = Δm·931,494 MeV; waktu peluruhan = −(T½/ln2)·ln(1−u) dengan u seragam berbiji tetap. Dicek dengan skrip Node: energi ikat per nukleon sembilan inti terhadap acuan (< 0,2 %), Fe-56 tertinggi di antara inti A > 2, D+D→He-4 = 23,847 MeV, aktivitas 1 g Ra-226 = 3,66×10¹⁰ Bq (≈ 1 curie), fraksi bertahan 0,5 dan 0,25 setelah T½ dan 2T½ pada 100 000 sampel (toleransi 1 %).

### 7.2 Penggeser **[Saya]**
- Dasar: waktu paruh 1 sampai 10 s (langkah 1; awal 4), jumlah inti (pilihan 25, 100, 400; awal 100).
- Menengah: inti (pilihan; awal He-4).
- Lanjut: isotop (pilihan; awal C-14), massa sampel 1 sampai 1000 mg (langkah 1; awal 100), waktu 0 sampai 6 waktu paruh (langkah 0,5; awal 2).

### 7.3 Tampilan
`src/modules/nuclear/scenes/`: `view.ts`, `decay.ts` (Dasar, animasi satu putaran lalu selesai), `binding.ts` (Menengah, statis), `activity.ts` (Lanjut, statis). Id modul: `nuclear`, judul "Fisika Inti dan Radioaktivitas". Letak: grup Fisika modern setelah Relativitas.

### 7.4 Diserahkan ke pembuat
Tata letak, warna, bentuk inti, dan susunan teks `lesson`.
