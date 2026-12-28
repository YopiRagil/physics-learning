# Physic: Modul Pendingin Prosesor — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bagaimana panas keluar dari cip yang kecil, lapisan mana yang menghambatnya, dan mengapa clock turun saat pendinginnya kewalahan. Id modul: `chip-cooling`.

- **Dasar:** cip tanpa pendingin, dengan pelat, atau dengan sirip; kipas mati atau menyala; suhu naik sampai tetap atau prosesor mati di 100 °C.
- **Menengah:** hambatan termal berurutan (celah, alas, sirip) dan efisiensi sirip.
- **Lanjut:** turbo dan pembatasan clock (C dT/dt), pipa kalor dengan batas sumbu, dan ukuran pori terbaik.

## Bedanya dengan modul lain
- `chip-power`: asal panas dan daya terhadap clock. Di sini daya hanya masukan.
- `heat-transfer`, `insulation`: konduksi batang, konveksi, jendela, jari-jari kritis. Di sini sirip, penyebaran, dan rantai cip ke udara.
- `thermoelectric`, `refrigerator`: memindahkan kalor dengan usaha listrik. Di sini hanya beda suhu.

## Rumus
- Suhu: T = T₀ + P R (1 − e^(−t/RC)); waktu sampai batas t = −RC ln(1 − ΔT/(P R)).
- Celah R = t/(kA); sirip η = tanh(mL)/(mL), m = √(2h/(k t)), L ditambah t/2; R = 1/(h (A_sela + η A_sirip)).
- Penyebaran: sumber bulat bersuhu sama di setengah ruang, R = 1/(4ka).
- Clock: P ∝ f³; pengendali 1 s, langkah 0,05 GHz, memperkirakan suhu 20 s ke depan.
- Pipa kalor: 2σ/r = μ L_ef ṁ/(ρ K A_w) + 8 μ_u L_ef ṁ/(ρ_u π r_u⁴) + ρ g L sin θ, ṁ = Q/L_uap; r = 0,21 D, K = D² ε³/(150 (1 − ε)²).

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Batas suhu dan throttling: intel.com/content/www/us/en/support/articles/000005597 (umumnya 100–110 °C, throttling dahulu lalu mati sendiri bila gagal).
- h udara: 2–25 (alami) dan 10–250 W/(m² K) (kipas): comsol.com/blogs/modeling-natural-and-forced-convection-in-comsol-multiphysics.
- Efisiensi sirip dan panjang terkoreksi: et.byu.edu/~vps/ME340/TABLES/3.6.3.pdf; web1.eng.famu.fsu.edu/~alvi/EML3016 (correction-length).
- Pasta: 0,9–6 W/(m K), lapisan sekitar 20–100 µm: panduan Nordson EFD, lembar data Honeywell dan Dow.
- Pori dan permeabilitas butir sinter: par.nsf.gov/servlets/purl/10303318 dan osti.gov/servlets/purl/1977509 muncul di pencarian yang sama; ringkasannya tidak menyebut rumus itu berasal dari yang mana.
- Air 60 °C: 983 kg/m³ dan 66,2 mN/m (Wikipedia, Water data page). Viskositas di sana 0,4688 mPa s; modul memakai 0,466.
- Pembanding pipa 6 mm: 3 × 38 W, electronics-cooling.com/2016/08/design-considerations-when-using-heat-pipes (arah dan panjangnya tidak jelas); modul memberi 40,5 W mendatar.

**Belum dikonfirmasi lewat pencarian (dari pengetahuan umum):** k aluminium paduan 200 dan tembaga 400 W/(m K); R = 1/(4ka) (pencarian hanya menemukan bentuk tanpa satuan 4kaR); kalor laten 2,358 MJ/kg, massa jenis uap 0,130 kg/m³, dan viskositas uap 1,1 × 10⁻⁵ Pa s pada 60 °C; k udara 0,026; P ∝ f³.

## Pilihan contoh dan penyederhanaan
- Cip 15 × 15 mm, alas 90 × 90 × 3 mm, 20 sirip 0,5 mm. h 10 dan 50 W/(m² K). Kapasitas cip dan kemasannya 15 J/K. Radiasi diabaikan.
- Dasar: logam satu suhu; hambatan celah dan alas diabaikan. Setelah mati prosesor tidak menyala lagi. 1 detik layar = 1 menit.
- Menengah: h tetap untuk semua panjang sirip. Suhu di atas 100 °C ditulis sebagai hitungan saja.
- Lanjut: satu benda, udara 25 °C. Lonjakan suhu cepat di cip dan batas daya prosesor tidak dimodelkan. 1 detik layar = 30 detik.
- Pipa: diameter luar 6 mm, panjang 20 cm, panjang efektif 15 cm, porositas 0,4, sifat air tetap pada 60 °C. Batas didih, sonik, dan percikan tidak dihitung. Bagian yang kering hanya gambaran.
- Keselamatan: bagian panas, jangan menyalakan tanpa pendingin, jangan membuka atau membengkokkan pipa kalor.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Dasar: sirip 35 W, kipas mati / menyala | 50 / 32 °C |
| Dasar: pelat, kipas, 30 / 35 W | 99 °C / mati |
| Menengah: awal; pasta 300 µm | 64,5 / 92,2 °C |
| Menengah: sirip 40 mm, h = 50 | η 67%, 0,191 °C/W |
| Turbo 150 W, R 0,7, C 300 / 600 | clock turun di detik 243 / 506, menetap 4,5 GHz |
| Pipa pori 30 µm, 0° / 90° | 40,5 / 22,8 W |
| Pipa tegak, pori terbaik | 35 µm, 23,1 W |
