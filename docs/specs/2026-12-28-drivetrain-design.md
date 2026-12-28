# Physic: Modul Kopling, Gigi, dan Diferensial — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di ketiga tingkat, menunggu pemeriksa fisika

## Tujuan
Modul `drivetrain`: perjalanan tenaga dari mesin ke roda.
- **Dasar:** dua roda gigi bertaut, cepat ditukar kuat, memilih gigi untuk jalan datar dan tanjakan.
- **Menengah:** kopling gesek menyambung mesin ke mobil diam: T = μNRn, waktu selip, kalor, mesin mati, dan separuh energi menjadi kalor bila putaran mesin dijaga.
- **Lanjut:** diferensial roda gigi kerucut: rata-rata putaran, torsi sama besar, satu roda di jalan licin, diferensial terkunci.

## Bedanya dengan modul lain
- `bicycle`: gir dengan rantai dan kayuhan. Di sini roda gigi bertaut langsung dan berputar berlawanan arah.
- `friction`, `rotation`: gesekan dan momen inersia umum. Di sini keduanya dipakai bersama pada kopling.
- `four-stroke`, `electric-motor`, `electric-car`: sumber tenaganya. Di sini hanya penyalurannya.

## Gambar
- Gigi motor dan gigi roda memakai modul (ukuran gigi) sama, lingkaran jaraknya bersinggungan, dan satu gigi selalu bertemu satu celah.
- Diferensial: gigi besar 42, penggerak 14, gigi poros 14, gigi pembawa 10. Semua berputar menurut perbandingan jumlah giginya; ujung kerucut bertemu di satu titik. Gambarnya diperbesar terhadap roda.
- Diperlambat: 10 kali (Dasar), waktu 2 kali dan putaran cakram 80 kali (Menengah), 3 kali (Lanjut).

## Model dan data contoh
- **Dasar:** mobil mainan 2 kg, roda 5 cm, gesekan guling 0,02, motor 5 putaran/detik sampai 0,1 N·m. Gigi tanpa rugi.
- **Menengah:** mobil 1.000 kg, roda 0,3 m, perbandingan total 8, inersia mesin 0,2 kg·m², mulai 2.000 dan mati di bawah 600 putaran/menit; μ 0,3, R 0,1 m, 2 permukaan. Torsi tetap, hambatan jalan nol.
- **Lanjut:** jarak antarroda 1,5 m, roda 0,3 m, 3 m/s, 2.500 N tiap roda penggerak, μ kering 0,8, gesekan guling 0,015. g = 9,81 m/s².

## Sumber (ringkasan hasil pencarian, 2026-12-28; halamannya tidak dibuka utuh)
- NPTEL, kopling cakram tunggal, T = n μ W R dengan dua permukaan gesek dan jari-jari rata-rata untuk keausan merata: https://archive.nptel.ac.in/content/storage2/courses/116102012/clutches/single%20friction%20disk%20clutch.html
- Penn State ME 360, kopling dan rem: https://www.me.psu.edu/sommer/me360/n17_brakes.pdf
- Wikipedia, diferensial: putaran pembawa adalah rata-rata kedua keluaran: https://en.wikipedia.org/wiki/Differential_(mechanical_device)
- MathWorks, diferensial terbuka, torsi terbagi sama: https://www.mathworks.com/help/autoblks/ref/opendifferential.html
- HowStuffWorks, diferensial terbuka dan terkunci: https://auto.howstuffworks.com/differential.htm

## Diturunkan sendiri atau dari pengetahuan umum
- Waktu selip, kalor kopling, dan batas mesin mati diturunkan dari torsi tetap; rumus kalornya tidak dicocokkan ke sumber.
- Batas dorongan 2 μ N pada diferensial terbuka adalah akibat torsi sama besar, tidak ditemukan langsung di sumber.
- Semua data mobil, μ jalan licin dan kering, dan putaran mesin mati adalah contoh. Selip terbatas dan rem otomatis disebut dari pengetahuan umum.

## Angka acuan
| Pengaturan | Hasil |
| --- | --- |
| Dasar 12/36, tanjakan 25% | 6 N dari 5,1 N yang perlu; 0,52 m/s |
| Dasar 36/12, datar / tanjakan 10% | 4,71 m/s / tidak bergerak (0,7 dari 2,3 N) |
| Menengah 1.200 N, gas 60 | 72 N·m, 1,88 s, kalor 14,2 kJ, gerak 6,5 kJ |
| Menengah 1.500 N, gas 60 | mesin mati |
| Menengah putaran dijaga, 1.200 / 2.400 N | 4,09 / 2,05 s; 30,8 kJ keduanya |
| Lanjut menikung 10 m | 88,3 dan 102,7 putaran/menit; 58,1 dan 67,5 m |
| Lanjut licin 0,1, tanjakan 10% | terbuka 500 N, tidak maju; terkunci 2.250 N, berjalan |
