# Physic: Modul Bendungan dan PLTA — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi (bukan dari daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `hydropower`, `src/core/physics/hydropower.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: tekanan air bertambah sesuai kedalaman, tidak bergantung pada panjang danau; pancaran dari lubang; alasan kaki bendungan tebal.
- Menengah: daya PLTA P = η ρ g Q (H − h_gesek), laju dan kehilangan di pipa pesat, jumlah rumah, dan pilihan turbin.
- Lanjut: kestabilan bendungan gravitasi: gaya dorong ½ρgH², berat, gaya angkat, faktor aman geser dan guling, dan sepertiga tengah.

## Bedanya dengan modul lain
Sumber Energi memuat rumus daya air untuk dibandingkan dengan surya dan angin, tanpa pipa pesat, kehilangan tinggi jatuh, atau pilihan turbin. Fluida Statis membahas tekanan untuk dongkrak dan gaya apung, Fluida Dinamis membahas jangkauan pancaran tangki, Pompa membahas arah sebaliknya, dan Statika membahas balok dan tangga. Dorongan air pada dinding dan kestabilan bendungan belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks halaman Wikipedia dibaca 2026-12-24.
- ΔP = ρ g Δz: https://en.wikipedia.org/wiki/Hydrostatic_pressure. Laju pancaran √(2gh): https://en.wikipedia.org/wiki/Torricelli%27s_law. Jangkauan 2√(d h) kami turunkan sendiri; hambatan udara dan penyempitan pancaran diabaikan.
- P = η ρ g h Q dan rentang tinggi jatuh Kaplan 2–70 m, Francis 10–300 m, Pelton 80–1.600 m: https://en.wikipedia.org/wiki/Water_turbine. Halaman itu menyebut turbin Francis berefisiensi di atas 90%; efisiensi keseluruhan 90% adalah contoh.
- Jatiluhur: enam turbin Francis 32,3 MW, tinggi jatuh terbesar 80,2 m: https://en.wikipedia.org/wiki/Jatiluhur_Dam. Debit 46 m³/s tiap turbin kami hitung, bukan data PLTA.
- Penampang mendekati segitiga, aturan sepertiga tengah, dasar yang dikunci ke batuan, gaya angkat dan drainase (tanpa rumus), serta lebar dasar 70–85% dari tinggi: https://en.wikipedia.org/wiki/Dam. Bertahan dengan berat dan tahanan fondasi: https://en.wikipedia.org/wiki/Gravity_dam.
- **Tidak ada di halaman yang dibaca:** rumus Darcy–Weisbach untuk gesekan pipa, rumus gaya angkat U = ½ c ρ g H B, dan rumus faktor aman geser dan guling. Ketiganya dari pengetahuan umum. **Perlu diperiksa.**
- **Contoh, bukan data:** faktor gesek pipa 0,015; panjang pipa dua kali tinggi jatuh; 200 W rata-rata tiap rumah; beton 2.400 kg/m³; koefisien gesek beton dan batuan 0,7; sisa gaya angkat 50% dengan drainase; tinggi bendungan 50 m.
- Penyederhanaan: sisi hulu tegak, penampang segitiga, tidak ada air di sisi hilir, gempa, endapan, kohesi, atau kekuatan batuan. Dasar yang dikunci dianggap sama sekali tidak bisa bergeser. Bukan pedoman perancangan.
- Bentuk "tergeser" dan "terguling" digambar untuk menunjukkan arahnya; kecepatan geraknya tidak dihitung.
