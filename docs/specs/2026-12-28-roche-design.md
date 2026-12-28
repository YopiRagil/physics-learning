# Modul Batas Roche dan Cincin Planet (`roche`)

## Tujuan
- **Dasar:** cincin Saturnus adalah bongkahan es yang terpisah, yang dalam lebih cepat. Bulan longgar yang terlalu dekat memanjang, tercerai, lalu menjadi cincin.
- **Menengah:** pasut melawan gravitasi bulan sendiri. Turunan batas bola kaku (k = 1,26), alasan ada k lain (1,44 dan 2,44), dan alasan benda kecil bertahan (kekuatan bahan).
- **Lanjut:** geseran Kepler, resonansi 2:1 dengan Mimas (tepi luar cincin B), dan bulan kecil yang menjaga celah (jari-jari Hill, gelombang tepi).

## Bedanya dengan modul lain
- `tides`: asal gaya pasut sebagai selisih gravitasi. Di sini hanya dipakai dan dirujuk.
- `planets` (Lanjut): celah Kirkwood dan waktu antarpertemuan. Di sini yang dilihat adalah arah dorongan dan jumlahnya.
- `kepler`, `gravity`: hukum orbit dipakai tanpa diturunkan ulang. `comet`: ekor, bukan pecahnya inti.

## Rumus
- v = √(GM/r), Ω = √(GM/a³)
- Pasut/gravitasi di permukaan = s (ρp/ρb)(R/d)³; s = 2 (tidak berputar) atau 3 (muka tetap). Batas: k = 2^(1/3) = 1,26 atau 3^(1/3) = 1,44; bulan longgar k = 2,44.
- Tarikan di tengah kolom sempit: S = ½ ρ r (g_pasut − g_batu). Diturunkan sendiri dari gaya yang sebanding dengan jarak ke pusat; hanya taksiran orde besaran.
- Geseran: (3/2) Ω Δr; waktu menyusul 2π/(Ω₁ − Ω₂).
- Resonansi: a = a_Mimas/2^(2/3); jumlah n dorongan yang masing-masing terputar δ: |sin(nδ/2)/sin(δ/2)|.
- r_H = a (m/3M)^(1/3); jalur tersapu 2√3 r_H; λ = 3πx; goyangan 2,24 (m/M)(a/x)² a.

## Sumber
Dibaca lewat ringkasan hasil pencarian, bukan halaman penuhnya.
- Batas Roche, 1,26 dan 2,44: https://en.wikipedia.org/wiki/Roche_limit, https://farside.ph.utexas.edu/teaching/336k/Newton/node112.html. Nilai 2,423: https://arxiv.org/pdf/0708.1678. Rentang koefisien 1,5 sampai 2,5 dan batas sekitar 140.000 km untuk es 800 kg/m³: https://arxiv.org/pdf/1805.08963 (dan ulasan sejenis https://arxiv.org/pdf/1703.09741).
- Letak cincin: https://pds-rings.seti.org/saturn/saturn_rings_table.html.
- Ukuran bongkahan (1 cm sampai beberapa puluh m) dan tebal sekitar 10 m: https://arxiv.org/pdf/1805.08963, https://arxiv.org/pdf/0912.3017.
- Mimas 185.540 km, 0,942 hari; Pan 133.584 km, 4,95 × 10¹⁵ kg: https://pds-rings.seti.org/saturn/saturn_satellites_table.html, https://arxiv.org/pdf/1211.4762.
- Daphnis (6,8 ± 1,7) × 10¹³ kg, celah Keeler sekitar 42 km: https://en.wikipedia.org/wiki/Daphnis_(moon). Celah Encke 325 km (sumber lain 322 km): halaman foto JPL.
- Panjang gelombang tepi 3πx: https://www.osti.gov/biblio/21255682. Sumber ini juga menyebut teori tepi sederhana cocok untuk Pan tetapi kurang tepat untuk Daphnis.
- Phobos pecah dalam 20 sampai 40 juta tahun (Black dan Mittal 2015): https://www.nature.com/articles/nature.2015.18852.

## Belum terkonfirmasi lewat pencarian (perlu dicek)
- Massa Saturnus 5,683 × 10²⁶ kg, jari-jari rata-rata 58.232 km, massa dan jari-jari Mars. Massa jenis hasil hitungnya 687, 5.514, dan 3.934 kg/m³, cocok dengan nilai umum.
- Orbit Phobos 9.376 km dan massa jenis sekitar 1.900 kg/m³; orbit Daphnis 136.505 km.
- Faktor 2,24 pada goyangan dan batas 2√3 r_H (rumus baku mekanika benda langit, dari pengetahuan umum).
- Pergeseran resonansi sekitar 700 km oleh pepatnya Saturnus: selisih hitungan (116.880 km) dan tepi teramati (117.570 km); sebabnya dari pengetahuan umum, tidak dihitung.
- Kekuatan batu 1 MPa hanyalah contoh.

## Pemeriksaan angka (node)
| Pengaturan | Hasil |
|---|---|
| Bongkahan 75 / 90 / 135 ribu km | 5,8 / 7,7 / 14,1 jam |
| Batas longgar, es 800 kg/m³, Saturnus | 135.060 km = 2,32 R |
| Batas kaku, sama | 1,20 R; muka tetap 1,37 R |
| Bumi, 3.300 kg/m³, longgar | 2,90 R = 18.446 km |
| Mars, 1.900 kg/m³ | 1,61 R dan 3,11 R |
| Geseran 117 ribu km, 10 km | 2,31 m/s; 199 km/hari; 10,1 tahun |
| Mimas, 116,9 ribu km | geser 0,16°, jumlah 40 dari 40 |
| Pan | r_H 19,1 km; tersapu 66 km; goyangan 1,8 km di 160 km (pengamatan Voyager sekitar 2 km) |
| Daphnis | r_H 4,7 km; tersapu 16 km; goyangan 1,7 km di 20 km |

## Penyederhanaan dan yang dilebihkan
- Bongkahan, bulan, dan goyangan digambar jauh lebih besar. Dasar: 1 detik di layar = 3 jam. Bulan yang tercerai digambar sangat besar sehingga cincinnya terbentuk jauh lebih cepat daripada kenyataan.
- Lonjong bulan di Dasar adalah kurva perkiraan 1 + 0,96 (batas/d)³, bukan hasil hitungan bentuk Roche.
- Tidak ada tabrakan, gravitasi antarbongkahan, pelebaran cincin, atau efek pepatnya Saturnus dalam simulasi.
- Dorongan Mimas dianggap sama besar dan orbit bongkahan tidak berubah.
- Gelombang tepi celah: setiap jalur bergoyang sendiri tanpa saling bertabrakan; arah memanjang dimampatkan.
