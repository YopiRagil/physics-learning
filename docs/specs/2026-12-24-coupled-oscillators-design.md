# Physic: Modul Osilator Terkopel — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 26 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `coupled-oscillators`, `src/core/physics/coupled-oscillators.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: dua bandul yang dihubungkan pegas saling bertukar ayunan.
- Menengah: ragam serempak, ragam berlawanan, dan jumlah keduanya.
- Lanjut: deretan N beban, bentuk ragam, dispersi, dan hubungannya dengan fonon.

## Bedanya dengan modul lain
Bandul membahas satu bandul dan resonansi oleh gaya luar. Getaran membahas satu pegas. Bandul Ganda membahas kekacauan pada sudut besar dan hanya menyinggung jumlah dua ayunan. Efek Doppler membahas layangan bunyi, dan Bunyi membahas gelombang berdiri di dawai. Pertukaran energi, ragam normal, dan dispersi deretan beban belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Dua massa dan tiga pegas, ω₁ = √(k/m) dan ω₂ = √(3k/m) dengan bentuk (1, 1) dan (1, −1): https://en.wikipedia.org/wiki/Normal_mode. Halaman itu memakai pegas tengah yang sama kuat; bentuk umum √[(k + 2k′)/m] kami turunkan sendiri dan kembali ke √(3k/m) bila k′ = k.
- Ayunan dua bandul seperiode berpindah bergantian: https://en.wikipedia.org/wiki/Oscillation (bagian Coupled oscillations). Halaman itu tidak memuat rumus waktu pindah; π/(ω₂ − ω₁) kami turunkan sendiri.
- Hubungan ω = 2√(C/m)|sin(ka/2)|, tingkat energi (½ + n)ħω, dan laju bunyi dari kemiringan grafik: https://en.wikipedia.org/wiki/Phonon. Halaman itu memakai deretan melingkar. Untuk ujung terikat, beda fase nπ/(N + 1) berasal dari pengetahuan umum dan sudah dicek memenuhi persamaan gerak tiap beban.
- Pemeriksaan: rumus dua bandul dibandingkan dengan integrasi numerik persamaan geraknya selama 7,3 s, untuk sepuluh setelan; selisihnya di bawah 10⁻¹⁰ m.
- Model bandul memakai pendekatan sudut kecil, padahal simpangan awalnya sekitar 20°. Periode sebenarnya sekitar 0,8% lebih panjang.
- Panjang tali kiri 1 m, simpangan awal 0,35 m, balok 1 kg, dan jarak beban 10 cm adalah contoh.
