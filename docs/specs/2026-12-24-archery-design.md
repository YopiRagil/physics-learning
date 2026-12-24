# Physic: Modul Busur Panah dan Ketapel — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang disetujui Yopi (bukan dari daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `archery`, `src/core/physics/archery.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar. Konteksnya olahraga panahan dengan papan sasaran; tidak ada petunjuk membuat alat.
- Dasar: busur atau ketapel menyimpan energi, lalu melepasnya menjadi gerak; anak panah turun sedikit di perjalanan.
- Menengah: kurva tarikan, energi sebagai luas, massa semu lengan busur, efisiensi, dan laju lepas.
- Lanjut: busur lurus, recurve, dan compound dengan gaya puncak yang sama; roda, pengurangan gaya (let-off), dan percepatan awal.

## Bedanya dengan modul lain
Elastisitas membahas hukum Hooke dan bahan. Kerja dan Energi membahas pegas mendatar. Gerak Parabola membahas lintasan. Trampolin membahas pantulan. Pesawat Sederhana membahas tuas dan katrol. Kurva tarikan, pembagian energi dengan massa yang ikut bergerak, dan let-off belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Lengan busur bekerja seperti pegas, energinya menjadi energi gerak anak panah, dan busur tidak boleh dilepas tanpa anak panah: https://en.wikipedia.org/wiki/Bow_and_arrow.
- Gaya cepat mencapai puncak, datar, lalu turun; let-off umumnya 65–80% (ada yang 50% dan di atas 90%); energi lebih besar daripada recurve dengan gaya puncak sama; laju 250–370 kaki/s (76–113 m/s) untuk 40–80 pon; anak panah yang terlalu ringan merusak busur: https://en.wikipedia.org/wiki/Compound_bow.
- Recurve menyimpan lebih banyak energi daripada busur lurus; nomor campuran compound di Olimpiade 2028: https://en.wikipedia.org/wiki/Recurve_bow. Gaya yang naik curam menjelang akhir ("stack") juga dari halaman tentang bentuk busur.
- Papan 122 cm dipakai di Olimpiade: https://en.wikipedia.org/wiki/Target_archery. Di sini jaraknya 10 m, bukan 70 m.
- Tidak ada di halaman-halaman itu: model massa semu v = √[2E / (m + mₛ)] dan efisiensi m / (m + mₛ) (pengetahuan umum mekanika busur), F r = F r pada roda (keseimbangan torsi, disederhanakan), dan kalimat bahwa dorongan awal compound yang lembut mengurangi lengkungan anak panah.
- Nilai contoh: efisiensi 70% di Dasar, massa semu (12, 8, dan 5 g di Lanjut), dan bentuk ketiga kurva. Bentuknya: lurus 0,85u + 0,15u³; recurve 1,25u − 0,25u²; compound naik halus sampai 25%, datar sampai 70%, lalu turun halus. Wikipedia menyebut kurva recurve "sangat lurus"; di sini dibuat sedikit cembung agar bedanya dengan busur lurus terlihat.
- Dasar: bidikan mendatar dari 1,4 m, tanpa hambatan udara.
- Gambar: jarak ke sasaran dipendekkan, gerak diperlambat, putaran roda compound hanya ilustrasi. Pada busur lurus dan recurve, panjang tali digambar tetap.
- Pemeriksaan: laju lepas dari energi sama dengan integrasi numerik gaya (50,00, 57,30, dan 71,65 m/s).
- Kalimat keamanan adalah anjuran umum.
