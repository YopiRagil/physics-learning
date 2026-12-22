# Physic: Modul Tekanan Udara dan Bejana Berhubungan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "2 materi berikutnya" (dari daftar materi dasar SMP: tekanan udara dan bejana berhubungan). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `fluid-statics` (tekanan hidrostatis, Pascal, Archimedes).

## 1. Maksud dan alasan
`fluid-statics` membahas tekanan hidrostatis, hukum Pascal, dan gaya apung, tetapi belum bejana berhubungan, barometer, perubahan tekanan udara terhadap ketinggian, dan manometer. Materi SMP dasar. **[Saya]**

## 2. Tujuan (id `air-pressure`, rumus di `src/core/physics/air-pressure.ts`)
g = 9,80665 m/s². Massa jenis (nilai tabel yang dibulatkan): air 998,2 kg/m³ (20 °C), minyak zaitun 910 kg/m³, raksa 13.595,1 kg/m³ (nilai konvensional yang mendefinisikan mmHg).
- **Dasar (`vessels`):** pipa U dengan satu atau dua zat cair yang tidak bercampur. Satu zat cair: permukaan sama tinggi walau bentuk dan lebar kedua kaki berbeda. Dua zat cair: zat cair ringan di satu kaki menumpuk di atas zat cair berat; tinggi diukur dari bidang batas: ρ_ringan h_ringan = ρ_berat h_berat, jadi zat cair yang lebih ringan punya kolom lebih tinggi. Tekanan di bidang batas sama di kedua kaki. Slider: `pair` (pilihan: `water` Air saja / `oilwater` Minyak di atas air / `watermercury` Air di atas raksa / `oilmercury` Minyak di atas raksa), `height` (cm, kolom zat cair ringan; untuk "Air saja" tinggi kedua kaki). Layar: pipa U dengan dua warna, garis bidang batas, tinggi kedua kolom (cm, empat angka penting; kolom kecil digambar dengan skala yang tertulis di layar), tekanan di bidang batas dari kedua sisi (Pa).
- **Menengah (`barometer`):** barometer Torricelli dan tekanan udara menurut ketinggian (atmosfer standar ICAO, troposfer: p = 101.325 (1 − 0,0065 h/288,15)^5,255876 Pa). Tinggi kolom h = p/(ρ g). Slider: `altitude` (m), `liquid` (pilihan `mercury` Raksa / `water` Air). Layar: tabung terbalik di cawan dengan ruang hampa di atas, kolom cairan, penunjuk ketinggian, angka tekanan (kPa, mmHg, atm), tinggi kolom (m dan cm/mm). Raksa di permukaan laut: 760,0 mmHg; air: 10,35 m (tekanan uap air diabaikan).
- **Lanjut (`manometer`):** manometer pipa U terbuka: gas di satu sisi, atmosfer di sisi terbuka; selisih tinggi Δh = (p_gas − p_atm)/(ρ g), positif bila permukaan sisi terbuka lebih tinggi. Slider: `gas` (kPa, tekanan mutlak), `atm` (kPa), `liquid` (pilihan `mercury` / `oil` / `water`). Layar: pipa U dengan tangki gas, skala gambar mengikuti zat cair (selisih maksimum slider untuk zat cair itu memenuhi tinggi gambar, tertulis di layar), Δh (m, juga mm untuk raksa), tekanan ukur p_gas − p_atm.

## 3. Bukan tujuan
Hukum Boyle, pompa dan sedotan, siphon, tekanan uap dan titik didih menurut ketinggian, model atmosfer di atas 11 km, kelembapan, cuaca, tekanan darah dan manometer medis (tanpa klaim kesehatan), kapilaritas dan tegangan permukaan di pipa sempit.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
p = ρ g h; kesetaraan tekanan di bidang batas ρ₁ h₁ = ρ₂ h₂; atmosfer standar internasional (ICAO): p₀ = 101.325 Pa, T₀ = 288,15 K, laju penurunan suhu 0,0065 K/m, eksponen 5,255876; 1 mmHg = 133,322387415 Pa (raksa 13.595,1 kg/m³ dan g = 9,80665 m/s²); 1 atm = 101.325 Pa = 760,0 mmHg (selisih 0,0002 %).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `pair` (pilihan) | water / oilwater / watermercury / oilmercury | oilwater |
| Dasar | `height` (cm) | 5–30 langkah 5 | 20 |
| Menengah | `altitude` (m) | 0–5000 langkah 250 | 0 |
| Menengah | `liquid` (pilihan) | mercury / water | mercury |
| Lanjut | `gas` (kPa) | 80–130 langkah 5 | 120 |
| Lanjut | `atm` (kPa) | 95–105 langkah 1 | 101 |
| Lanjut | `liquid` (pilihan) | mercury / oil / water | mercury |

## 6. Nilai acuan (dari `air-pressure.ts`, sudah dicek di Node)
- Dasar, tinggi kolom ringan 20 cm: minyak di atas air → kolom air 18,23 cm; tekanan di bidang batas 1.785 Pa (kedua sisi). Air di atas raksa → kolom raksa 1,468 cm. Minyak di atas raksa → 1,339 cm. Minyak di atas air, 5 cm → air 4,558 cm. Air saja → kedua kolom 20 cm.
- Menengah (tekanan; mmHg; kolom raksa; kolom air): 0 m → 101,325 kPa; 760,0 mmHg; 0,7600 m; 10,351 m. 250 m → 98,358 kPa; 737,7 mmHg; 0,7377 m; 10,048 m. 1.000 m → 89,875 kPa; 674,1 mmHg; 0,6741 m; 9,181 m. 3.000 m → 70,109 kPa; 525,9 mmHg; 0,5259 m; 7,162 m. 5.000 m → 54,020 kPa; 405,2 mmHg; 0,4052 m; 5,518 m.
- Lanjut: gas 120 kPa, atm 101 kPa → p ukur 19 kPa; Δh raksa 0,1425 m (142,5 mm); air 1,941 m; minyak 2,129 m. gas 130, atm 95 → 35 kPa; raksa 0,2625 m; air 3,575 m; minyak 3,922 m. gas 80, atm 105 → −25 kPa; raksa −0,1875 m (sisi terbuka lebih rendah); air −2,554 m; minyak −2,801 m. gas 100, atm 101 → raksa −0,0075 m (−7,5 mm). gas = atm → Δh = 0.

## 7. Catatan jujur
Data massa jenis dibulatkan dan bergantung suhu; raksa memakai nilai konvensional (0 °C) supaya 760 mmHg tepat, air memakai 20 °C. Barometer air mengabaikan tekanan uap air (di nyata uap air menurunkan kolomnya). Atmosfer standar adalah model rata-rata, bukan cuaca di suatu tempat.
