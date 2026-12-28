# Physic: Modul Sel Konveksi dan Kekacauan — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bagaimana pemanasan dari bawah memutar fluida, kapan putaran itu mulai, dan mengapa rumus sederhana bisa menghasilkan gerak yang tidak teramalkan. Id modul: `convection-cells`.

- **Dasar:** panci air dengan suhu dasar dan permukaan diatur bebas; butir nasi ikut berputar bila dasar lebih hangat.
- **Menengah:** lapisan tipis di antara dua pelat; bilangan Rayleigh, ambang 1.708, lebar gulungan, bilangan Nusselt.
- **Lanjut:** model Lorenz: kupu-kupu, gulungannya, dan dua awal yang hampir sama.

## Bedanya dengan modul lain
- `heat-transfer`: konveksi sebagai koefisien h. Di sini asal dan ambang alirannya.
- `weather`: angin laut dan siklus air. Tidak dibahas ulang.
- `double-pendulum`: kekacauan mekanik tanpa gesekan. Di sini sistem dengan peredaman, penarik aneh, dan dua nasib pada r yang sama.
- `turbulence`: aliran pipa dan lapisan batas (Reynolds).

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Ra kritis 1.708 dan k = 3,117 (pelat padat): J. Meteor. Soc. Japan 49(6) 484; classes.engineering.wustl.edu/che515/benard-instability.htm; arXiv comp-gas/9612001. Lebar satu gulungan = π/3,117 = 1,008 d (hitungan sendiri).
- Nu lapisan udara mendatar: Hollands dkk. 1976 (osti.gov/biblio/7361946; bentuk rumus: osti.gov/servlets/purl/5426210). Satu sumber menyebut berlaku sampai Ra 10⁵, dan hanya untuk gas.
- Air 25 °C: α dan ν cocok dengan tabel (engineeringtoolbox.com, megacalc.org). κ = 1,46 × 10⁻⁷ dari k/(ρ c); Wikipedia menulis 1,43 × 10⁻⁷.
- Udara 25 °C: ν sekitar 1,56 × 10⁻⁵ (tabel 1,55–1,57); κ = 2,2 × 10⁻⁵ dari k/(ρ c); α = 1/T.
- Minyak silikon 100 mm²/s: α 9,4 × 10⁻⁴, k 0,16, c 1.460 (lembar data Shin-Etsu, Gelest, Super Lube); κ = 1,1 × 10⁻⁷ dihitung.
- Lorenz 1963, J. Atmos. Sci. 20, 130. Bifurkasi 13,926 / 24,06 / 24,74: LectureNotes_9 (tud.ttu.ee), arXiv 1809.09987, arXiv 2009.11017. λ = 0,9056: sprott.physics.wisc.edu/pubs/paper327.pdf.

**Belum dikonfirmasi lewat pencarian (dari pengetahuan umum):** rumus massa jenis air Kell 1975 (hasilnya cocok dengan nilai biasa); hubungan suhu dan aliran dengan X, Y, Z, satuan waktu Lorenz, dan ambang pelat licin 658; pernyataan bahwa model hanya tepat sedikit di atas r = 1; batas aliran tak teratur Ra 5 × 10⁴ (kira-kira); permukaan terbuka digerakkan tegangan permukaan; ramalan ansambel; luka bakar air 60 °C.

## Pilihan contoh dan penyederhanaan
- Panci: suhu dasar dan permukaan dijaga tetap, satu gulungan melingkar. Laju ∝ √(selisih massa jenis), hanya gambaran. Rentang 20–90 °C menghindari anomali air dan pendidihan.
- Lapisan: gangguan awal sama; tumbuh atau padam menurut Ra. Bentuk aliran, laju, dan goyangan hanya gambaran. Selalu digambar empat gulungan, jadi skala gambar mengikuti tebal.
- Lorenz: σ = 10, b = 8/3, RK4 langkah 0,005, 40 satuan waktu, dihitung sekali untuk tiap pengaturan. 1 detik layar = 2 satuan waktu.
- Awal "hampir diam" (0, 1, 0); awal "dekat putaran tetap" X lebih besar 0,5. Medan suhu gulungan memakai bentuk dua mode Lorenz dan dipotong pada suhu pelat.
- Dua awal dimulai setelah 10 satuan waktu; meleset = jarak lebih dari 10.
- Status dipilih dari daerah r dan awal: r ≤ 1 berhenti; awal jauh kacau mulai 24,06; awal dekat tidak bertahan mulai 24,74. Dicek dengan hitungan 400 satuan waktu pada 21 nilai r.
- Keselamatan: peringatan air panas.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Air 60 / 80 °C | 983,2 / 971,8 g tiap liter |
| Air 5 mm, 2 °C | Ra 4.833, ambang 0,71 °C, Nu 1,9 |
| Minyak 10 mm, 2 / 3 °C | Ra 1.676 / 2.514 |
| Udara 9 / 10 mm, 20 °C | Ra 1.397 / 1.917 |
| r = 28 | titik tetap ±8,49 dan Z 27; 17 kali berbalik dalam 40 satuan waktu |
| r = 24,5 | awal jauh kacau, awal dekat tetap |
| Dua awal r = 28, 2 / 3 / 6 angka | meleset di 10,1 / 12,4 / 20,1 |
