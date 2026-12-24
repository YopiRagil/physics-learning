# Physic: Modul Trampolin dan Ayunan Taman — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang disetujui Yopi (bukan dari daftar 29 topik). Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `trampoline`, `src/core/physics/trampoline.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: trampolin; energi berpindah antara tinggi, gerak, dan pegas, dengan energi yang hilang tiap pantulan.
- Menengah: ayunan yang didorong berkala; resonansi, laju, dan tarikan tali di titik terendah.
- Lanjut: memompa ayunan sendiri dengan berdiri dan jongkok (parametrik, dua kali tiap ayunan), melawan gesekan.

## Bedanya dengan modul lain
Kerja dan Energi membahas pegas mendatar dan luncuran. Bandul membahas periode dan resonansi oleh gaya sinus yang terus-menerus. Getaran membahas pegas dan redaman. Roller Coaster dan Berat Semu membahas gaya g. Osilator Terkopel hanya menyinggung ayunan yang didorong seirama. Pantulan dengan pegas dan terbang bergantian, dorongan sesaat yang berkala, dan pompaan parametrik belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Kain matras tidak elastis, pegasnya yang menyimpan energi, dan bantalan di atas pegas: https://en.wikipedia.org/wiki/Trampoline. Halaman itu tidak memuat kekakuan matras atau energi yang hilang tiap pantulan; 5.000 N/m dan 0–40% adalah contoh.
- Mendorong ayunan seirama membuatnya makin tinggi, irama lain menghasilkan ayunan lebih kecil: https://en.wikipedia.org/wiki/Resonance.
- Perpindahan energi pada ayunan, dua cara memompa, berdiri di titik terendah dan jongkok di titik tertinggi, serta kiiking: https://en.wikipedia.org/wiki/Swing_(seat).
- Berdiri dan jongkok sebagai osilator parametrik, tidak berhasil dari keadaan diam, dan irama dua kali frekuensi alami: https://en.wikipedia.org/wiki/Parametric_oscillator.
- Periode bandul dan v = √(2gh): https://en.wikipedia.org/wiki/Pendulum_(mechanics).
- Tidak ada di halaman-halaman itu, kami turunkan sendiri: tarikan tali m g (3 − 2 cos θ), faktor (L / (L − d))³, dan ambang d = L (1 − ∛(1 − f)).
- Trampolin: terbang bebas, lalu pegas linear dengan peredam. Peredamnya dicari agar energi yang hilang tepat sebesar penggeser. Pada pegas teredam, matras seolah sedikit menarik kaki sesaat sebelum lepas; efek ini diabaikan. Massa matras juga diabaikan, dan pelompat dianggap satu titik di kakinya.
- Saat kaki mendorong, gerak dihitung tanpa kehilangan; tambahan dari kaki dianggap tepat sama dengan yang hilang.
- Ayunan didorong: persamaan bandul penuh dengan redaman 0,04 per detik (contoh) dan tambahan laju sesaat J/m pada jeda tetap, dihitung 45 s.
- Memompa: berdiri dan jongkok seketika, bagian energi yang hilang tetap tiap setengah ayunan, sudut dibatasi 70° oleh model.
- Pemeriksaan: tanpa redaman, energi trampolin tetap dalam 0,1 J. Faktor pompaan dibandingkan dengan integrasi numerik (20,859° dan 20,859° dari 17,2°). Kerja kaki 194,9 − 118,2 = 76,8 J sama dengan tambahan energi ayunan.
- Kalimat keamanan di pelajaran adalah anjuran umum, bukan nasihat medis.
