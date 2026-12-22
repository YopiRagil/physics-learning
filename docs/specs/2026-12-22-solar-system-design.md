# Physic: Modul Bumi, Bulan, dan Matahari — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "lanjut 2 materi berikutnya" (dari daftar materi dasar SMP: tata surya). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `gravity` (orbit dan hukum Kepler).

## 1. Maksud dan alasan
`gravity` membahas orbit dan hukum Kepler, tetapi belum musim, fase Bulan, dan gerhana: materi SMP yang paling sering ditanyakan. **[Saya]**

## 2. Tujuan (id `solar-system`, rumus di `src/core/physics/solar-system.ts`)
- **Dasar (`seasons`):** musim dan panjang siang. Sumbu Bumi miring 23,44° terhadap bidang orbit dan arahnya tetap; deklinasi Matahari δ berubah sepanjang tahun (deret Spencer 1971, galat sekitar 0,05°). Pada lintang φ: tinggi Matahari saat tengah hari = 90° − |φ − δ|; panjang siang dari cos H = −tan φ tan δ (siang polar atau malam polar bila nilainya di luar −1..1). Musim terjadi karena kemiringan sumbu, bukan karena jarak Bumi–Matahari (Bumi terdekat dari Matahari sekitar awal Januari, saat musim dingin di belahan utara). Slider: `day` (hari ke-, 1–365), `latitude` (derajat, utara positif). Layar: Bumi di orbit pada hari itu dengan sumbu miring tetap, penampang Bumi dengan sinar Matahari paralel dan titik lintang terpilih, angka tanggal, deklinasi, tinggi Matahari tengah hari, panjang siang (jam dan menit). Penjelasan belahan utara/selatan condong ke Matahari; tidak ada nama musim empat bagi lintang tropis (Indonesia: dua musim akibat angin, di luar cakupan).
- **Menengah (`phases`):** fase Bulan. Bulan mengorbit Bumi dalam bulan sinodis 29,53 hari; separuh Bulan selalu disinari, dan kita melihat bagian terang bergantung sudut elongasi E = 360° × umur/29,53; bagian terang yang tampak = (1 − cos E)/2. Delapan fase dengan nama (Bulan baru, sabit awal, kuartal awal, cembung awal, purnama, cembung akhir, kuartal akhir, sabit akhir). Perkiraan Bulan terbit (di khatulistiwa, jam waktu matahari lokal pada ekuinoks): 06:00 + 24 jam × umur/29,53 (Bulan baru terbit bersama Matahari, purnama terbit saat Matahari terbenam). Slider: `age` (umur Bulan, hari, 0–29,5). Layar: dua panel, kiri tampak dari atas (Matahari, Bumi, Bulan di orbit, separuh Bulan terang, garis ke pengamat), kanan wajah Bulan yang tampak (terang/gelap); angka umur, elongasi, persen terang, nama fase, jam terbit. Bulan sinodis (29,53 hari) lebih panjang dari bulan sideris (27,32 hari) karena Bumi ikut bergerak mengelilingi Matahari (disebut singkat).
- **Lanjut (`eclipse`):** gerhana Matahari. Ukuran sudut: jari-jari sudut Matahari 15,99' (rata-rata) dan Bulan 14,73' (terjauh), 15,54' (rata-rata), 16,44' (terdekat) (arcmenit); Bulan di bidang orbit miring 5,145° terhadap ekliptika, jadi saat bulan baru jaraknya dari Matahari di langit = asin(sin 5,145° sin u) bila Bulan u derajat dari titik simpul (node). Pengamat di Bumi dapat menggeser posisi tampak Bulan sampai paralaks horizontalnya (54,1'–60,4'), jadi jarak tampak terkecil dari tempat terbaik = max(0, offset − paralaks). Gerhana total bila piringan Bulan lebih besar dan menutup Matahari, cincin bila lebih kecil dan berada di dalam piringan Matahari, sebagian bila piringan bertumpang tindih, tidak ada gerhana bila tidak. Bagian Matahari yang tertutup dihitung dari luas irisan dua lingkaran. Slider: `moon` (pilihan perigee/mean/apogee: nilai khas Bulan terdekat 363.300 km, rata-rata 384.400 km, terjauh 405.500 km; jarak ekstrem sebenarnya sekitar 356.400 sampai 406.700 km), `node` (u, derajat, 0–20). Layar: piringan Matahari dan Bulan di langit (skala arcmenit) dengan Bulan digeser vertikal sebesar jarak tampak dari tempat terbaik, label jenis gerhana, persen tertutup, ukuran sudut keduanya, offset dan paralaks. Catatan: gerhana tidak terjadi tiap bulan baru karena orbit Bulan miring.

## 3. Bukan tujuan
Gerhana Bulan, bayangan umbra/penumbra di permukaan Bumi (lebar jalur), garis total saros, orbit elips Bumi (kecepatan berubah), presesi, tarikan pasang surut, penentuan tanggal gerhana nyata, zona waktu, refraksi atmosfer, nama musim, kalender hijriah.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
δ = deret Spencer (1971) dengan γ = 2π(N − 1)/365; tinggi tengah hari = 90° − |φ − δ|; cos H = −tan φ tan δ, panjang siang = 24 H/π jam (pusat Matahari, tanpa refraksi); bulan sinodis 29,530589 hari; jari-jari Matahari 695.700 km; Bulan 1.737,4 km; Bumi (ekuator) 6.378,137 km; 1 SA = 149.597.870,7 km; kemiringan orbit Bulan 5,145°; kemiringan sumbu 23,44°.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `day` (hari ke-) | 1–365 langkah 1 | 172 |
| Dasar | `latitude` (derajat) | −75–75 langkah 1 | −6 |
| Menengah | `age` (hari) | 0–29,5 langkah 0,5 | 7 |
| Lanjut | `moon` (pilihan) | perigee / mean / apogee | mean |
| Lanjut | `node` u (derajat) | 0–20 langkah 0,5 | 0 |

## 6. Nilai acuan (dari `solar-system.ts`, sudah dicek di Node)
- Dasar (tanggal; δ): 1 Januari −23,06°; 21 Maret (hari 80) −0,07°; 21 Juni (172) +23,45°; 23 September (266) +0,25°; 21 Desember (355) −23,42°. Hari 172: lintang −6 → tinggi 60,55°, siang 11,652 jam; lintang 50 → 63,45°, 16,15 jam; lintang 60 → 18,49 jam; lintang −60 → 5,51 jam; lintang 66 → 22,27 jam; lintang 70 → 24 jam (siang polar); lintang −70 → 0 jam (malam polar). Hari 355: lintang −6 → 72,58°, 12,348 jam; lintang 50 → 16,58°, 7,86 jam; lintang 60 → 5,52 jam. Hari 80, lintang −6 → 84,07°, 12,001 jam. Hari 1, lintang 50 → 16,94°, 7,94 jam.
- Menengah (umur; elongasi; terang; fase; terbit): 0 → 0°; 0%; Bulan baru; 06:00. 3,5 → 42,7°; 13,2%; sabit awal; 08:51. 7 → 85,3°; 45,9%; kuartal awal; 11:41. 7,5 → 91,4°; 51,2%; kuartal awal; 12:06. 10 → 121,9°; 76,4%; cembung awal; 14:08. 14,5 → 176,8°; 99,9%; purnama; 17:47. 15 → 182,9°; 99,9%; purnama; 18:11. 22 → 268,2°; 51,6%; kuartal akhir; 23:53. 25 → 304,8°; 21,5%; sabit akhir; 02:19. 29,5 → 359,6°; 0,0%; Bulan baru; 05:59.
- Lanjut: radius sudut Matahari 15,99'; Bulan terdekat 16,44' (paralaks 60,36'), rata-rata 15,54' (57,04'), terjauh 14,73' (54,07'). Terdekat: u 0–10° → total (tertutup 100 %); u 12° → sebagian 87,7 % (offset 64,10', jarak tampak 3,74'); 14° → 47,3 %; 16° → 14,0 %; 18° → tidak ada. Rata-rata: u 0–10° → cincin 94,5 %; 12° → sebagian 69,7 %; 14° → 32,1 %; 16° → 4,4 %; 18° → tidak ada. Terjauh: u 0–10° → cincin 84,9 %; 12° → sebagian 54,5 %; 14° → 20,1 %; 16° → tidak ada. Offset geosentris: u 2° → 10,76'; 5° → 26,87'; 10° → 53,54'; 12° → 64,10'; 20° → 105,46'.

## 7. Catatan jujur
Orbit Bulan dianggap lingkaran dengan jarak tetap (perigee/rata-rata/apogee dipilih), Matahari pada jarak rata-rata, dan "tempat terbaik" adalah pendekatan paralaks (tidak menghitung lintasan bayangan). Batas yang dihitung (total/cincin sampai u sekitar 10–11°, sebagian sampai sekitar 16–17,5° tergantung jarak Bulan) mendekati batas nyata tetapi bukan prediksi gerhana. Deklinasi memakai pendekatan tahun biasa (365 hari).
