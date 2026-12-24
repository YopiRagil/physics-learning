# Physic: Modul Elektrolisis dan Penyepuhan — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `electrolysis`, `src/core/physics/electrolysis.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: ion tembaga menuju kutub negatif dan melapisi sendok; kutub terbalik dan air murni sebagai pembanding.
- Menengah: hukum Faraday m = I t M / (z F) dan tebal lapisan untuk lima logam, dibandingkan dengan sehelai rambut.
- Lanjut: penguraian air: volume 2 banding 1, batas 1,23 V, tegangan lebih, hambatan larutan, dan energi tiap kg hidrogen.

## Bedanya dengan modul lain
Baterai membahas sel yang menghasilkan listrik (potensial elektrode, hambatan dalam, litium-ion). Modul ini membahas arah sebaliknya: listrik memaksa reaksi. Hidrogen menjadi listrik diserahkan ke modul Sel Bahan Bakar.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks halaman Wikipedia dibaca 2026-12-24.
- Penyepuhan tembaga, anode tembaga yang mengisi kembali ion, penyebaran lapisan yang tidak rata: https://en.wikipedia.org/wiki/Electroplating
- Hukum Faraday (Q, M, valensi): https://en.wikipedia.org/wiki/Faraday%27s_laws_of_electrolysis. F dipakai bersama modul Baterai.
- 237 kJ/mol, 1,23 V, 1,48 V, 39,4 kWh/kg, air murni yang sulit menghantarkan listrik, dan klorin dari larutan klorida: https://en.wikipedia.org/wiki/Electrolysis_of_water
- Persamaan Tafel η = a + b log j: https://en.wikipedia.org/wiki/Tafel_equation
- Massa jenis pada 20 °C: halaman Copper, Silver, Gold, Nickel, Zinc. Rambut 75 µm (nominal): https://en.wikipedia.org/wiki/Hair%27s_breadth
- **Tidak ada di halaman yang dibaca:** massa molar logam dan hidrogen selain perak, volume molar 24,465 L/mol (25 °C, 1 atm), nilai 1,229 dan 1,481 V sampai tiga desimal, lapisan kasar bila rapat arus terlalu besar, dan bentuk b log(1 + j/j₀) yang kami pakai agar tegangan lebih nol saat arus nol.
- **Contoh, bukan data:** luas sendok 50 cm²; kedua elektrode digabung menjadi satu b dan j₀ (katalis baik 0,10 V dan 5 × 10⁻⁴ A/cm²; logam biasa 0,16 V dan 1 × 10⁻⁴ A/cm²); hambatan 0,2–2 Ω·cm².
- Emas dihitung dari ion Au⁺ (z = 1); larutan yang berisi Au³⁺ menghasilkan sepertiganya. Larutan sianida tidak dibahas di pelajaran.
- Penyederhanaan: seluruh arus menjadi lapisan atau gas, lapisan rata, sel pada 25 °C, uap air dan gas terlarut diabaikan. Reaksi balik sangat dekat 1,23 V tidak dihitung.
- Pada kutub terbalik, sendok logam sungguhan bisa terkikis; gambar hanya menunjukkan tembaga tidak menempel di sana. Baja di larutan tembaga sulfat juga bisa terlapisi tipis tanpa arus; hal ini tidak dibahas.
- Warna ion hanya penanda; larutan tembaga sulfat memang biru, tetapi ion di gambar jingga.
- Keselamatan: tidak ada resep; pelajaran menyebut percobaan hanya bersama guru.
