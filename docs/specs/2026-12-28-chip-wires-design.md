# Physic: Modul Kabel di Dalam Cip — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: satu dari tujuh modul tentang kecepatan prosesor yang diminta Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `chip-wires`, `src/core/physics/chip-wires.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: sinyal di jalur papan berlomba dengan cahaya dan detak prosesor, pergi dan pulang; lalu isi kabel: medan melaju cepat, elektron bergeser pelan.
- Menengah: kabel cip sebagai hambatan dan kapasitor yang tersebar, tirai tegangan yang menyebar (difusi), dan tundaan ∝ L² (tiga panjang berlomba); tembaga atau aluminium, oksida atau low-k.
- Lanjut: repeater dan jumlah ruas terbaik, pantulan di jalur papan, dan hambatan jenis kabel yang setipis jalan bebas elektron.

## Bedanya dengan modul lain
`capacitor` membahas RC dengan satu hambatan dan satu kapasitor. `circuits` membahas hukum Ohm. `fiber` membahas pulsa cahaya di kaca. `digital-logic` membahas gerbang dan tundaannya. Detak, pipeline, daya, transistor, pendinginan, memori, dan pencetakan cip ada di modul saudaranya.

## Rumus
- Laju sinyal c/√ε_ef; laju geser I/(nAe).
- R = ρL/(WH) dengan H = 2W; C = c′L. Bila semua ukuran penampang dan jarak diskalakan bersama, c′ tetap (sifat elektrostatika). c′ dianggap sebanding dengan κ.
- Difusi: ∂V/∂t = (1/rc) ∂²V/∂x², ujung pengirim V = 1, ujung jauh terbuka. Deret sinus untuk T = t/RC ≥ 0,1 dan bayangan erfc untuk T kecil; keduanya sama di T = 0,1 (0,2641 dan 0,2646 di tengah pada T = 0,0999 dan 0,1001). Ujung mencapai 50% pada T = 0,3787, dibulatkan 0,38.
- Repeater: t = k[0,69 (R₀/s)(C/k + sC₀) + 0,69 (R/k)sC₀ + 0,38 (R/k)(C/k)]; k = √[0,38RC/(0,69R₀C₀)], s = √[R₀C/(RC₀)]. 0,69 = ln 2.
- Bentuk tegangan tiap ruas dihitung sekali per setelan dengan Euler mundur (20 sel, 400 langkah, selalu stabil). Waktu 50% numerik 1,8 sampai 4,3% lebih lama daripada rumus pada setelan yang dicoba; jam animasi disesuaikan supaya 50% jatuh tepat pada nilai rumus.
- Saluran tanpa kehilangan: gelombang pertama Z₀/(Z₀+R_s), lalu dikalikan Γ_ujung dan Γ_sumber bergantian; tegangan akhir Z_L/(Z_L+R_s).
- Hambatan jenis: ρ/ρ₀ = 1 + (3/8)λ(1−p)(1/W+1/H) + {1/[1 − 3α/2 + 3α² − 3α³ ln(1+1/α)] − 1}, α = (λ/g) R/(1−R). Dipakai p = 0, R = 0,3, g = W.

## Sumber (teks halaman dibaca 2026-12-28)
- Tundaan kabel dari laju cahaya dan RC, c′ sekitar 0,2 fF/µm, repeater dan penurunan k dan s, sekitar 6 ps/mm untuk laju cahaya di cip: D. Harris, "Lecture 4: Interconnect RC" (1997), https://pages.hmc.edu/harris/class/hal/lect4.pdf. Dokumen itu memakai koefisien Elmore (1 dan 0,5); di sini dipakai waktu 50% (0,69 dan 0,38), jadi angkanya berbeda.
- Tundaan kabel sekitar separuh RC dan ∝ L², difusi: https://en.wikipedia.org/wiki/RC_time_constant. Faktor 50% = ln 2: https://en.wikipedia.org/wiki/Elmore_delay. Koefisien 0,69 dan 0,38 dan jumlah repeater terbaik: kuliah EEC 116 UC Davis, https://www.ece.ucdavis.edu/~ramirtha/EEC116/F11/lecture9updated.pdf.
- FR-4 sekitar 15 cm/ns: https://en.wikipedia.org/wiki/Signal_velocity. Tembaga papan 35 µm: https://en.wikipedia.org/wiki/Printed_circuit_board.
- n tembaga 8,5 × 10²⁸ /m³ dan laju geser: https://en.wikipedia.org/wiki/Drift_velocity.
- ρ tembaga 1,68 dan aluminium 2,82 × 10⁻⁸ Ω m: https://en.wikipedia.org/wiki/Electrical_resistivity_and_conductivity.
- κ SiO₂ 3,9; low-k: https://en.wikipedia.org/wiki/Low-κ_dielectric. Tembaga sejak 1997 dan lapisan pelindungnya: https://en.wikipedia.org/wiki/Copper_interconnects.
- Γ: https://en.wikipedia.org/wiki/Reflections_of_signals_on_conducting_lines.
- λ ≈ 39 nm, suku dinding 0,375(1−p)Sλ dan rumus batas butir: Josell, Brongersma, Tőkei, Annu. Rev. Mater. Res. 39 (2009), https://elton.freeshell.org/Mse311/Literature/AnnuRevMaterRes39-Josell-Tokei2009_interconnect-resistivity-review.pdf.

## Nilai contoh dan yang tidak dicari sumbernya
- Lebar 100–500 nm, panjang 1–10 mm, H = 2W, κ low-k 2,7, R₀ = 10 kΩ, C₀ = 0,5 fF, jalur papan 0,2 mm × 35 µm, Z₀ 50 Ω, p = 0, R = 0,3, dan butir sepanjang lebar kabel adalah contoh, bukan data satu produk. R₀ dan C₀ tidak punya sumber. p dan R sulit dipisahkan dalam percobaan, jadi angka hambatan jenis hanya perkiraan; suku dinding dari sumber berlaku untuk lapisan tipis (1/t) dan di sini dijumlahkan untuk lebar dan tinggi (langkah sendiri); itu pendekatan orde pertama dan kasar untuk W < λ.
- Perbandingan dengan lebar rambut, telapak tangan, dan laju siput adalah pengetahuan umum.

## Penyederhanaan
- Induktansi kabel cip diabaikan. Bila 0,38RC lebih kecil daripada L√κ/c, simulasi menulis bahwa laju cahaya yang membatasi; animasinya tetap memakai bentuk RC.
- Repeater digambar sebagai penguat yang tidak membalik; kapasitansi keluarannya diabaikan; hambatan jenis di sana memakai nilai tembaga tebal.
- Dasar: komponen dianggap langsung menjawab; kedua lintasan sama panjang. Geseran elektron digambar jauh lebih cepat dan hanya sebanding dengan arus; elektron yang keluar di kiri digantikan yang masuk di kanan.
- Kabel tipis: lintasan elektron acak dengan benih tetap, laju gambar sama untuk semua lebar, geseran akibat arus tidak digambar. Kabel digambar selalu sama besar; yang berubah panjang jalan bebasnya terhadap lebar.

## Angka acuan
Dasar 15 cm, 3 GHz: tiba 1 ns, jawaban 2 ns, 6 detak; 7 cm, 1 GHz: 0,934 detak; 10 mA: 0,105 mm/s, 23,8 menit. Menengah 5 mm, 200 nm: 1.050 Ω, 1.000 fF, 399 ps; 10 mm atau 100 nm: 1,6 ns; aluminium 670 ps; low-k 276 ps; 4,5 mm: 323 ps; 2 mm, 500 nm: 10,2 ps (cahaya 13,2 ps). Repeater 6 mm: 1 / 4 / 13 ruas 698 / 277 / 209 ps; 4 mm: 9 ruas 139 ps. Pantulan 20 Ω, 300 Ω: Γ 0,714 dan −0,429, puncak 1,22 V, akhir 0,94 V. Kabel tipis 20 / 30 / 50 / 200 nm: 3,25 / 2,51 / 1,91 / 1,23 kali.
