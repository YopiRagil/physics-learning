# Physic: Modul Gerak Brown dan Difusi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "lanjut dulu materi berikutnya" (materi kelima dari daftar baru). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `gas` (teori kinetik, gerak acak molekul), `surface` (viskositas, hukum Stokes), dan `thermo`.

## 1. Maksud dan alasan
`gas` menunjukkan molekul bergerak acak, tetapi tidak menunjukkan bahwa gerak acak itulah yang membuat partikel kecil menyebar (difusi) dan bahwa jarak tempuh bertambah hanya sebanding akar waktu. Modul ini menghubungkan teori kinetik, viskositas (hukum Stokes), dan bukti keberadaan molekul (Einstein 1905, Perrin). **[Saya]**

## 2. Tujuan (id `brownian`, rumus di `src/core/physics/brownian.ts`)
Partikel bulat dalam cairan diam pada 20 °C (293,15 K); cairan: air (1,0 mPa·s), minyak zaitun (0,081 Pa·s), gliserol (1,41 Pa·s) (nilai bulat dari modul `surface`).
- **Dasar (`ensemble`, animasi):** 60 partikel dimulai dari satu titik dan menyebar. Langkah tiap partikel diambil dari sebaran Gauss dengan variansi 2DΔt per sumbu (generator acak berbenih tetap, hasil sama tiap kali). Lingkaran putus-putus berjari-jari teori √(4Dt) membesar mengikuti akar waktu. Slider: `radius` (jari-jari partikel, µm, 0,1–2,0 langkah 0,1, awal 0,5), `fluid` (pilihan water/oil/glycerol), `time` (lama total T, detik waktu nyata, 1–300 langkah 1, awal 10). Animasi memutar 0 sampai T dalam sekitar 12 detik (pemercepat ditulis), skala panggung dipasang tetap dari akhir animasi (setengah lebar 2 × √(4DT), supaya semua partikel tetap terlihat) dengan batang skala. Animasi berjalan sekali lalu berhenti (tombol Mulai memutar ulang). Layar: waktu t, D (µm²/s), jari-jari teori √(4Dt), jari-jari akar-rata-rata-kuadrat 60 partikel contoh (berbeda sedikit dari teori), dan kalimat bahwa tiap partikel bergerak acak tetapi kumpulannya menyebar teratur.
- **Menengah (`msd`, statis):** simpangan kuadrat rata-rata. Satu lintasan acak berbenih (300 langkah) dan jejaknya; grafik r² terhadap t: garis teori 4Dt, kurva satu lintasan (bergerigi), dan rata-rata 40 lintasan (mendekati garis). Slider: `radius` (µm, 0,1–2,0 langkah 0,1, awal 0,5), `fluid` (pilihan), `time` (T, detik, 1–300 langkah 1, awal 10). Layar: D, kemiringan 4D (µm²/s), MSD teori di T untuk 1, 2, dan 3 dimensi (2DT, 4DT, 6DT), nilai satu lintasan dan rata-rata 40 lintasan sebagai contoh acak. Pesan: satu lintasan tidak mengikuti garis; rata-rata banyak lintasan mengikuti.
- **Lanjut (`profile`, statis):** setetes zat menyebar. Profil Gauss exp(−x²/4Dt)/√(4πDt) dengan lebar σ = √(2Dt); waktu menempuh jarak L: t = L²/(2D); bagian partikel yang lebih jauh dari L pada waktu t: erfc(L/(2√(Dt))). Slider: `size` (pilihan radius hidrodinamika air: 0,5 nm molekul kecil, 5 nm protein, 50 nm virus, 1 µm bakteri), `time` (t, detik, 1–3600 langkah 1, awal 10), `distance` (pilihan L: 10 µm, 100 µm, 1 mm, 1 cm, awal 100 µm). Layar: profil pada t terpilih dan lebar σ, penanda ±L; angka D, σ, bagian yang lebih jauh dari L, dan waktu t = L²/(2D) dengan satuan yang tepat (detik, menit, jam, hari, tahun), serta pesan bahwa waktu naik sebagai kuadrat jarak (jarak 10 kali lebih jauh butuh 100 kali waktu).

## 3. Bukan tujuan
Persamaan Langevin dan inersia partikel (waktu relaksasi), difusi dengan potensial atau arus (drift), batas dan dinding, difusi anomali, difusi dalam gas (koreksi Cunningham diperlukan untuk partikel kecil), percobaan Perrin dengan data sejarah (hanya disebut), hukum Fick di luar profil Gauss satu dimensi, osmosis, dan suhu sebagai slider (suhu tetap 20 °C; viskositas bergantung suhu).

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
D = k_B T/(6πηr) (Stokes–Einstein, Einstein 1905); ⟨r²⟩ = 2·dim·D·t; profil Gauss solusi persamaan difusi ∂c/∂t = D ∂²c/∂x²; erfc(L/(2√(Dt))) untuk bagian yang melewati jarak L (satu dimensi). Konstanta dari `constants.ts` (k_B = 1,380649 × 10⁻²³ J/K, tepat). Hubungan Stokes–Einstein untuk radius 0,5–5 nm hanya perkiraan kasar (partikel mendekati ukuran molekul pelarut); teks menyebutnya "perkiraan".

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `radius` (µm) | 0,1–2,0 langkah 0,1 | 0,5 |
| Dasar | `fluid` (pilihan) | water / oil / glycerol | water |
| Dasar | `time` (s) | 1–300 langkah 1 | 10 |
| Menengah | `radius` (µm) | 0,1–2,0 langkah 0,1 | 0,5 |
| Menengah | `fluid` (pilihan) | water / oil / glycerol | water |
| Menengah | `time` (s) | 1–300 langkah 1 | 10 |
| Lanjut | `size` (pilihan) | molecule / protein / virus / bacterium | protein |
| Lanjut | `time` (s) | 1–3600 langkah 1 | 10 |
| Lanjut | `distance` (pilihan) | 10 µm / 100 µm / 1 mm / 1 cm | 100 µm |

## 6. Nilai acuan (dari `brownian.ts`, dicek di Node; rata-rata 4000 lintasan 8,41×10⁻¹² m² dibanding teori 8,58×10⁻¹² m², selisih 2% sesuai derau sampel)
- D (µm²/s), air: r 0,1 µm → 2,147; 0,5 → 0,4294; 1 → 0,2147; 2 → 0,1074. Minyak zaitun: 0,1 → 0,02651; 0,5 → 0,005302; 1 → 0,002651; 2 → 0,001325. Gliserol: 0,1 → 0,001523; 0,5 → 0,0003046; 1 → 0,0001523; 2 → 0,00007614.
- Jari-jari akar-rata-rata-kuadrat 2D √(4Dt) di t = 1 s (µm): air 0,1 µm 2,931; air 0,5 µm 1,311; air 1 µm 0,9268; air 2 µm 0,6553; minyak 0,5 µm 0,1456; gliserol 0,5 µm 0,03490. Satu dimensi √(2Dt) di 10 s: air 0,5 µm 2,931; air 1 µm 2,072; air 2 µm 1,465.
- Menengah (air, 0,5 µm, T = 10 s): D 0,4294 µm²/s; 4D 1,718 µm²/s; MSD teori 1D 8,589; 2D 17,18; 3D 25,77 µm².
- Lanjut (air, 20 °C; size → D m²/s; σ di 1 s µm; t untuk 10 µm / 1 mm / 1 cm): molekul 0,5 nm → 4,294 × 10⁻¹⁰; 29,31; 0,1164 s / 1164 s (0,3234 jam) / 1,348 hari. Protein 5 nm → 4,294 × 10⁻¹¹; 9,268; 1,164 s / 1,164 × 10⁴ s (3,234 jam) / 13,48 hari. Virus 50 nm → 4,294 × 10⁻¹²; 2,931; 11,64 s / 1,164 × 10⁵ s (32,34 jam) / 134,8 hari. Bakteri 1 µm → 2,147 × 10⁻¹³; 0,6553; 232,9 s / 2,329 × 10⁶ s (646,8 jam) / 2695 hari. erfc(0,5) = 0,4795; erfc(1) = 0,1573; erfc(2) = 0,004678.

## 7. Catatan jujur
Contoh acak (satu lintasan, rata-rata 40 lintasan, 60 partikel) bukan nilai yang dihitung dari rumus; yang dihitung dari rumus adalah D, garis teori, jari-jari teori, dan profil. Benih tetap membuat tampilan sama setiap kali. Pada jarak ukuran sel dan di bawahnya difusi cepat, pada jarak milimeter ke atas sangat lambat dibandingkan dengan pengadukan atau aliran, yang tidak dimodelkan.
