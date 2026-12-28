# Physic: Modul Hukum Skala — Desain

Tanggal: 2026-12-28. Pemilik: Yopi. Status: dibuat, menunggu pemeriksa fisika.

## Tujuan (id `scaling-laws`)
- **Dasar:** kubus yang diperbesar (k, k², k³) dan semut yang diperbesar (kekuatan / berat = 1/k).
- **Menengah:** tegangan tulang kaki (sebangun atau d ∝ k^1,5), laju terminal ∝ √k, kalor tiap kilogram ∝ 1/k.
- **Lanjut:** teorema π Buckingham, model kapal (Froude lawan Reynolds), terowongan angin (Reynolds dan batas laju bunyi), daya istirahat hewan pada grafik log-log.

## Bedanya dengan modul lain
- `units`: menebak rumus dari satuan. Di sini analisis dimensi dipakai untuk membuat model yang serupa.
- `air-drag`: gerak jatuh satu benda. Di sini hanya pengaruh ukuran. `heat-transfer`: konduksi, konveksi, radiasi. Di sini hanya luas dibagi volume.
- `elasticity`: tegangan dan regangan kawat. `ship`: gaya apung dan kestabilan, tanpa ombak dan model.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Sumber dibaca lewat ringkasan hasil pencarian, bukan halaman penuh.
- Semut pemotong daun membawa paling banyak 8,78 ± 0,26 kali massa tubuh, dan kelipatan itu hampir tidak berubah dengan ukuran: J. Exp. Biol. 222, jeb199240, "Large ants do not carry their fair share". Dibulatkan menjadi 9, jadi kaki menahan 10 kali berat tubuh.
- Tegangan tulang saat berlari 25–50% dari batas patah (faktor keamanan 2–4), rata-rata tekan sekitar 55 MPa; postur tegak pada hewan besar: Biewener, Science 1990 dan J. Exp. Biol. 208, 1665 (2005).
- Fr dan Re tidak bisa dipenuhi sekaligus di air yang sama, Fr yang dipertahankan: Wassgren, Purdue, DimensionalAnalysis_ModelingAndSimilarity_Reading.pdf. Faktor s^1,5 diturunkan sendiri dari kedua definisi.
- Data hewan (mencit 0,021 kg 3,6 kkal/hari; tikus 0,282, 28,1; marmot 0,41, 35,1; domba 46,4, 1.254; sapi 600, 7.877): slide SDSU Math 636 (allom.pdf) yang mengutip Kleiber (1947), Physiol. Rev. 27, 511. Diubah dengan 1 kkal = 4.184 J.
- Pangkat 2/3 dari 619 jenis mamalia: White dan Seymour, PNAS 2003 (PMC153045).
- **Belum ada sumber yang dibaca (pengetahuan umum):** kelinci 2,98 kg 167 kkal/hari, Galileo 1638, batas Ma 0,3, λ = 2πv²/g untuk air dalam, kekentalan udara 1,8 × 10⁻⁵ Pa·s yang hampir tidak bergantung pada tekanan, h = 10 W/(m² K).

## Pilihan contoh dan penyederhanaan
- Semut 5 mm, 5 mg. Kekuatan ∝ k² dan berat ∝ k³ dengan bentuk tetap; pelajaran menyebut bahwa pada semut nyata tidak persis begitu.
- Tulang: 50 dan 150 juta Pa, gaya ∝ berat, postur tidak berubah.
- Jatuh: bola 1.000 kg/m³, C_d 0,5 tetap. Di atas Re sekitar 2–3 × 10⁵ (garis tengah lebih dari kira-kira 10 cm) C_d sebenarnya turun tajam, sehingga laju terminal bola besar terlalu rendah; laju mendarat dari 100 m hampir tidak berubah karena sudah dekat jatuh bebas (44,3 m/s). Jari-jari di gambar ∝ akar pangkat tiga ukuran.
- Kalor: suhu permukaan 37 °C dijaga tetap; h sama untuk semua ukuran, padahal pada bola kecil h lebih besar.
- Kapal: hanya ombak yang mengikuti kapal; tinggi ombak gambaran. Hambatan tidak dihitung.
- Mobil: C_d 0,3, luas 2,2 m²; C_d dianggap sama selama Re sama. Garis udara gambaran.
- Garis pangkat: konstanta a disesuaikan (rata-rata logaritma) untuk enam hewan ini saja. Kemiringan terbaik untuk enam hewan itu 0,749.
