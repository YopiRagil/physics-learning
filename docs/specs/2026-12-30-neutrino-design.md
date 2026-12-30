# Physic: Modul Neutrino — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
- **Dasar:** neutrino Matahari menembus tangan (siang dan malam), seluruh Bumi, atau timbal setebal tahun cahaya; pelajar menghitung yang menabrak.
- **Menengah:** N = φσnt di tangki air, kerucut cahaya Cherenkov, dan cincin muon atau elektron di dinding.
- **Lanjut:** perubahan jenis dari reaktor, dari udara di atas Bumi, dan dari Matahari; dampak sebaran energi; supernova 1987 dalam teks.

## Bedanya dengan modul lain
Partikel elementer hanya mendaftar tiga neutrino. Akselerator memakai Cherenkov untuk membedakan pion dan kaon di gas. Modul ini memakai kerucut di air untuk membaca arah dan jenis dari cincin. Fusi dan bintang tidak membahas neutrino.

## Model
- Hamburan ν_e–elektron tingkat pohon, sin²θ_W = 0,231, diintegralkan atas semua energi pentalan (`crossSection`).
- Hamburan koheren dengan inti (Dasar): σ = G_F²E²/(4π) · [N − (1 − 4 sin²θ_W)Z]². Untuk timbal 46 kali lebih besar daripada seluruh elektron atomnya. Proton: suku aksial 3 × 1,27².
- Tanpa tabrakan = e^(−σ n L). Tangan: air 100 cm² × 2 cm. Bumi: inti besi, mantel dan kulit MgSiO₃. Timbal: 11,34 g/cm³.
- Menengah hanya menghitung elektron, karena hanya itu yang bercahaya.
- Cherenkov: β > 1/n, cos θ = 1/(nβ), n = 1,33.
- Dua jenis: P = 1 − sin²2θ sin²(1,267 Δm² L/E). Rata-rata sebaran: cos φ dikali e^(−(φs)²/2), yaitu sebaran normal pada fase.
- Matahari: P = ½(1 + cos 2θ cos 2θ_inti), perubahan adiabatik, semua lahir di pusat.
- Kejadian acak memakai urutan tetap (`hash`), jadi selalu sama.

## Sumber (dibaca 2026-12-30, sebagian besar lewat ringkasan pencarian, bukan naskah penuh)
- Fluks Matahari 6,5 × 10¹⁰ /cm²/s: arXiv 1412.8386, hep-ex/0312045.
- Fluks ⁸B total 5,25 × 10⁶ /cm²/s: SNO, arXiv 1109.0763.
- Super-Kamiokande sekitar 300 tabrakan per hari diperkirakan, sekitar 20 teramati: arXiv 2311.01159. Volume 22,5 kton, cincin tajam dan kabur: arXiv 1310.6677.
- Parameter osilasi NuFIT 6.0 (arXiv 2410.05380), angkanya dibaca lewat arXiv 2607.07213: Δm²₂₁ = 7,49 × 10⁻⁵ eV², θ₁₂ = 33,68°, sin²θ₂₃ = 0,470, Δm²₃₁ = 2,534 × 10⁻³ eV² (dipakai 2,5 × 10⁻³).
- KamLAND rata-rata 180 km: arXiv 1503.01059. JUNO 52,5 km: arXiv 2403.16817.
- Hamburan koheren: arXiv 2203.07361, 2007.03658; bentuk ringkas 4,2 × 10⁻⁴⁵ N² (E/MeV)² cm². Sebagian naskah menulis 1/(8π); dipakai 1/(4π), yang cocok dengan bentuk ringkas itu.
- Lapisan Bumi 11,37 / 5 / 3,3 g/cm³: arXiv 2403.16611 dan hasil pencarian terkait.
- Batas energi rendah dan tinggi di Matahari: arXiv 0704.1800, 1704.06331.
- Homestake sekitar sepertiga: arXiv astro-ph/0211534. SNO sekitar 34%: hep-ex/0312045.
- SN 1987A: arXiv 2204.12017, Burrows & Lattimer 1987.
- Pembanding penampang 9,52 × 10⁻⁴⁵ cm² per MeV: hep-ex/0101039. Hitungan kami 9,2 × 10⁻⁴⁴ cm² pada 10 MeV.

## Belum diperiksa ke sumber
- Energi rata-rata neutrino pp 0,27 MeV, G_F, sin²θ_W, susunan Bumi (besi dan MgSiO₃), suku aksial proton, dan rumus lengkap penampang (dari pengetahuan umum).
- Rapat elektron pusat Matahari 100 mol/cm³ dan koefisien materi 1,527 × 10⁻⁴.
- Ketinggian lahir 15 km (contoh).
- Populer "satu tahun cahaya timbal": tidak ditemukan sumber dengan energi yang disebut. Hitungan kami 7,2 tahun cahaya untuk jarak rata-rata pada 0,27 MeV.

## Penyederhanaan dan nilai contoh
- Tabrakan pertama digambar sebagai titik berhenti, padahal hamburan umumnya hanya membelokkan. Serapan oleh inti tertentu dan efek ikatan elektron serta kristal diabaikan.
- Semua neutrino berenergi sama dan berjenis elektron di Dasar dan Menengah.
- Jejak muon 2 m, jejak elektron 0,4 m dengan simpangan 0,12 rad.
- Efek materi Bumi dan sudut campur ketiga diabaikan.

## Angka acuan
| Besaran | Nilai |
|---|---|
| Satu tabrakan di tangan | tiap 2,3 tahun |
| Menabrak di Bumi | 1,7 /cm²/s, satu dari 38 miliar |
| Timbal agar separuh menabrak | 5,0 tahun cahaya |
| 22,5 kton, 10 MeV | 314 per hari |
| Cherenkov, 0,98 c | 39,9° |
| Reaktor 65 km, 4 MeV | 15% |
| Udara 180°, 25 GeV | 9,9% |
| Matahari 10 MeV | 33% |

## Untuk pemeriksa fisika
1. Apakah hamburan koheren pada energi 0,27 MeV boleh dihitung per inti bebas di timbal dan batuan (rumus 1/(4π), suku proton)?
2. Apakah sebaran fase normal cukup untuk "sebaran energi"?
3. Apakah model Matahari dua jenis di pusat cukup jujur?
4. Apakah simpangan jejak elektron memberi kesan cincin yang wajar?
