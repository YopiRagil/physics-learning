# Modul Lensa Gravitasi (`gravitational-lens`)

## Tujuan
- **Dasar:** massa membelokkan cahaya. Bintang di dekat Matahari tampak bergeser; satu galaksi jauh terlihat dua kali atau menjadi cincin. Perbandingan dengan kaki gelas ada di teks.
- **Menengah:** α = 4GM/(c²b). Dua foto gerhana 1919 (Einstein lawan Newton), lalu pengaruh massa dan jarak lewat, termasuk tidak adanya titik fokus.
- **Lanjut:** persamaan lensa titik, dua gambar, terang, dan kurva mikrolensa dengan t_E. Planet hanya sebagai taksiran lama tanda.

## Bedanya dengan modul lain
- `curved-spacetime`: asal separuh waktu dan separuh ruang. Di sini hanya dirujuk.
- `black-hole`: belokan pada b = 10 rₛ dan orbit cahaya. `dark-matter`: gugus dengan lensa isotermal dan penimbangan dari cincin. Di sini lensa titik dan mikrolensa.

## Rumus
- α = 4GM/(c²b); hitungan Newton separuhnya; titik temu d = b/α = c²b²/(4GM).
- θ_E = √(4GM/c² · D_LS/(D_L D_S)); β = θ − θ_E²/θ; θ± = ½(β ± √(β² + 4θ_E²)).
- μ = (u² + 2)/(u√(u² + 4)); tiap gambar (μ ± 1)/2; u(t) = √(u₀² + (t/t_E)²); t_E = θ_E D_L/v.
- Lama tanda planet ≈ t_E √(m_planet/m_bintang), taksiran orde besaran.
- D_LS = D_S − D_L hanya dipakai di dalam Bima Sakti. Untuk jarak kosmologis D_LS dari jarak komoving (model `dark-matter`): z 0,2 dan 2 memberi 681, 1.727, dan 1.454 Mpc.

## Gambar
Belokan dibesarkan dan tertulis di layar: sekitar 500 kali (Dasar, Matahari) dan 1.100 kali (foto gerhana). Bintang di foto adalah contoh, bukan bintang Hyades yang sebenarnya. Gambar sumber dihitung dengan memetakan tepi sumber bulat lewat persamaan lensa titik.

## Sumber
Dibaca lewat ringkasan hasil pencarian, bukan halaman penuhnya.
- Hasil 1919 (1,98 ± 0,12; 1,61 ± 0,30; astrograf Sobral 0,93; ulang 1979 1,87 ± 0,13): https://arxiv.org/pdf/2010.13744, https://arxiv.org/pdf/1912.05587, https://arxiv.org/pdf/0709.0685. Astrograf Sobral juga pernah diolah menjadi 1,52″.
- Mikrolensa, μ dan t_E: https://arxiv.org/pdf/astro-ph/9909302, https://pos.sissa.it/054/002/pdf, https://arxiv.org/html/0811.0441v1.
- Kedua gambar terpisah pertama kali (VLTI GRAVITY, θ_E 1,87 mas): https://arxiv.org/abs/1809.08243.
- Stein 2051 B, 0,675 ± 0,051 M☉, sekitar 2 mas: https://arxiv.org/pdf/1706.02037, https://science.nasa.gov/asset/hubble/hubble-measures-deflection-of-starlight-by-a-foreground-object/.
- OGLE-2005-BLG-390Lb, 5,5 massa Bumi: https://arxiv.org/pdf/astro-ph/0601563, https://www.eso.org/public/news/eso0603/.
- Kaki gelas: https://www.astronomy.com/science/diy-gravitational-lensing/, https://lweb.cfa.harvard.edu/seuforum/einstein/resources/JourneyBlackHole/LensingDemos.pdf.

## Belum terkonfirmasi lewat pencarian (perlu dicek)
- GM Matahari, Jupiter, dan Bumi serta jari-jarinya (nilai baku, dari pengetahuan umum).
- Titik temu 548 SA dihitung sendiri; cocok dengan nilai umum sekitar 550 SA.
- D_LS bukan selisih biasa, terang permukaan tetap, taksiran lama tanda planet, dan uji radio modern: dari pengetahuan umum.
- Kaki gelas hanya mirip; tidak ada sumber untuk profil tebalnya.
- Katai putih 0,6 M☉ dan 8.900 km adalah contoh. Laju 200 km/s dan jarak 8 kpc juga contoh.

## Pemeriksaan angka (node)
| Pengaturan | Hasil |
|---|---|
| Matahari b = 1 / 2 / 3 R☉ | 1,75″ / 0,88″ / 0,58″ |
| Koin 2,5 cm sebesar 1,75″ | 2,9 km |
| Jupiter / Bumi / katai putih di tepi | 16,3 mas / 0,57 mas / 82,1″ |
| Titik temu Matahari b = 1 / 2 / 3 | 548 / 2.191 / 4.930 SA |
| 1 M☉, 4 kpc, 8 kpc | θ_E 1,01 mas = 4,04 SA; t_E 34,9 hari pada 200 km/s |
| u = 0,3 / 1 / 2 | μ 3,44 / 1,34 / 1,06 |
| 10¹² M☉, z 0,2 dan 2 | 3,17″ |
