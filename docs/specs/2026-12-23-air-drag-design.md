# Physic: Modul Jatuh dan Terbang di Udara — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "Lanjut"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `air-drag`, `src/core/physics/air-drag.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: bola yang sama di tabung udara dan tabung hampa (solusi eksak v = v_t tanh(g t / v_t)).
- Menengah: terjun payung, dua kecepatan terminal, hentakan saat parasut mengembang.
- Lanjut: bola dilempar dengan dan tanpa udara, sudut terbaik di bawah 45°.

## Bedanya dengan modul lain
Aerodinamika sudah membahas laju terminal sebagai keadaan akhir dan bentuk benda. Modul ini membahas geraknya terhadap waktu. Gerak parabola tidak menghitung udara.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Rapat udara: atmosfer standar internasional, 1,225 kg/m³ di permukaan laut. Koefisien hambat bola 0,47, sama dengan modul aerodinamika; dianggap tetap (penurunan pada bilangan Reynolds tinggi diabaikan).
- Sepak bola 0,43 kg, 22 cm: IFAB Law 2 (410–450 g, keliling 68–70 cm), dicocokkan 2026-12-23. Bola tenis meja (2,7 g, 40 mm) dan peluru (7,26 kg, 12 cm) belum dicocokkan dengan dokumen resminya.
- Penerjun: koefisien × luas 0,45 m² dipilih supaya laju terminalnya sekitar 200 km/jam, sesuai buku teks (OpenStax). Koefisien parasut 1,5 dan waktu mengembang 3 s adalah nilai contoh, sumbernya belum ditemukan.
- Bukan panduan terjun payung; pelajaran dan layar menyatakannya.
