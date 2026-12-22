# Physic: Modul Pemuaian Zat — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta modul ini ("Kerjakan 1 dan 2", dari daftar materi dasar SMP). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul kalor (`thermo`) membahas suhu, kalor, dan perubahan wujud, serta pemuaian gas pada proses termodinamika, tetapi tidak pemuaian zat padat dan cair (panjang, luas, volume, bimetal, keanehan air). Materi SMP dasar. **[Saya]**

## 2. Tujuan (id `thermal-expansion`, rumus di `src/core/physics/thermal-expansion.ts`)
Suhu acuan 20 °C (panjang, luas, dan volume awal diberikan pada 20 °C). Koefisien nilai buku teks yang dibulatkan, dianggap tetap (nilai nyata berubah sedikit terhadap suhu): aluminium 23×10⁻⁶ /K, kuningan 19×10⁻⁶, tembaga 17×10⁻⁶, besi 12×10⁻⁶, kaca biasa 9×10⁻⁶; cairan (γ): etanol 1,1×10⁻³ /K, gliserin 5,0×10⁻⁴, raksa 1,8×10⁻⁴ (sumber berbeda hingga sekitar 10 %), air mengikuti rumus massa jenis (bukan garis lurus).
- **Dasar (`solid`):** pemuaian panjang batang ΔL = α L₀ ΔT dan pemuaian luas pelat berlubang ΔA = 2α A₀ ΔT (lubang ikut memuai, seperti bahan di sekitarnya). Batang panjang L₀, pelat persegi bersisi L₀ dengan lubang berdiameter L₀/2. Slider: `material` (pilihan), `length` L₀ (cm), `temperature` T akhir (°C). Layar: batang dan pelat sebelum dan sesudah (pemuaian digambar diperbesar dengan faktor yang ditulis di layar), ΔL dan L (mm), ΔA, dan diameter lubang baru. Pelajaran juga memuat contoh celah sambungan rel (10 m, besi, naik 50 K: 6,0 mm).
- **Menengah (`liquid`):** pemuaian volume ΔV = γ V₀ ΔT untuk cairan, dan kaca wadah memuai juga (γ kaca = 3α = 27×10⁻⁶ /K): cairan yang tumpah (atau turun) = ΔV cairan − ΔV wadah. Air: V = V₀ ρ(20 °C)/ρ(T) dengan ρ rumus Tanaka dkk. 2001 (0 sampai 40 °C): terkecil sekitar 4 °C, memuai lagi bila lebih dingin (mengapa danau membeku dari atas). Slider: `liquid` (pilihan), `volume` V₀ (mL pada 20 °C, wadah kaca penuh), `temperature` T (°C, 0–40, langkah 1). Layar: labu dengan permukaan cairan, ΔV cairan, ΔV wadah, tumpah atau turun (mL), dan grafik volume terhadap suhu untuk cairan terpilih (air: kurva dengan minimum di sekitar 4 °C).
- **Lanjut (`bimetal`):** keping bimetal dua logam berketebalan sama yang direkatkan: jari-jari lengkung R = 2h/(3(α₁−α₂)ΔT) (idealisasi modulus elastis sama), simpangan ujung bebas δ = R(1 − cos(L/R)), sudut lengkung L/R, dan ΔT yang diperlukan untuk simpangan 5 mm (pendekatan kecil: ΔT = 4hδ/(3Δα L²)). Menekuk ke sisi logam yang memuai lebih kecil bila dipanaskan, dan ke sisi sebaliknya bila didinginkan. Contoh saklar termostat. Slider: `pair` (pilihan alfe | brfe | cufe), `thickness` h total (mm), `length` L (cm), `temperature` T (°C). Layar: keping dari samping dengan dua warna, ujung bergerak, dan angka R, δ, sudut, ΔT untuk 5 mm. Di ΔT = 0: lurus (R tak terhingga).

## 3. Bukan tujuan
Koefisien yang bergantung suhu, pemuaian anisotropik, tegangan termal (hukum Hooke, retak), pemuaian gas (di modul `gas`), es dan perubahan wujud, desain termostat, perbedaan modulus dua logam pada bimetal (hanya disebut sebagai idealisasi), keamanan.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
ΔL = α L₀ ΔT; ΔA = 2α A₀ ΔT; ΔV = γ V₀ ΔT, γ = 3α untuk zat padat; ρ_air(T) = 999,97495 [1 − (T − 3,983035)²(T + 301,797) / (522528,9 (T + 69,34881))] kg/m³ (Tanaka dkk., Metrologia 2001, 0 sampai 40 °C; nilai 0 °C 999,84; 4 °C 999,97; 10 °C 999,70; 20 °C 998,21; 30 °C 995,65 kg/m³ cocok dengan tabel yang dikenal); bimetal R = 2h/(3Δα ΔT) (Timoshenko 1925, ketebalan dan modulus sama). Koefisien: nilai buku teks yang dibulatkan; perlu dikonfirmasi pemeriksa.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `material` (pilihan) | aluminium / brass / copper / iron / glass | iron |
| Dasar | `length` L₀ (cm) | 10–100 langkah 10 | 50 |
| Dasar | `temperature` T akhir (°C) | −20–120 langkah 10 | 100 |
| Menengah | `liquid` (pilihan) | ethanol / glycerin / mercury / water | water |
| Menengah | `volume` V₀ (mL) | 100–500 langkah 100 | 200 |
| Menengah | `temperature` T (°C) | 0–40 langkah 1 | 40 |
| Lanjut | `pair` (pilihan) | alfe / brfe / cufe | alfe |
| Lanjut | `thickness` h (mm) | 0,5–2,0 langkah 0,5 | 1,0 |
| Lanjut | `length` L (cm) | 5–20 langkah 5 | 10 |
| Lanjut | `temperature` T (°C) | 0–120 langkah 10 | 120 |

## 6. Nilai acuan (dari `thermal-expansion.ts`, sudah dicek di Node)
- Dasar, L₀ 50 cm, T 100 °C (ΔT = 80 K): batang aluminium ΔL 0,920 mm; besi 0,480 mm; kaca 0,360 mm. Pelat besi bersisi 50 cm: ΔA = 2×12×10⁻⁶×2500 cm²×80 = 4,800 cm²; lubang berdiameter 25 cm membesar 0,2400 mm (Δd = α d₀ ΔT). Besi 10 m, +50 K → 6,000 mm. Aluminium 100 cm, T −20 °C (ΔT = −40 K): ΔL = −0,920 mm. Tembaga, sisi 10 cm, T 80 °C (ΔT = 60 K): ΔA = 0,204 cm².
- Massa jenis air (kg/m³): 0 °C 999,84; 4 °C 999,97; 10 °C 999,70; 20 °C 998,21; 30 °C 995,65; 40 °C 992,22.
- Menengah, V₀ 200 mL: T 40 °C: etanol ΔV 4,400 mL, wadah 0,1080 mL, tumpah 4,292 mL; raksa 0,7200; tumpah 0,6120 mL; gliserin 2,000; tumpah 1,892 mL; air V 201,21 mL (ΔV 1,2077), tumpah 1,0997 mL. Air 4 °C: V 199,65 mL (ΔV −0,3536), wadah −0,0864, turun 0,2672 mL; air 0 °C: ΔV −0,3273 mL, turun 0,2193 mL. Etanol V₀ 500, T 0 °C: ΔV −11,00 mL, wadah −0,2700, turun 10,73 mL.
- Lanjut, h tebal total, ΔT = T − 20: alfe, h 1,0 mm, L 10 cm, 120 °C: R 0,6061 m, ujung 8,231 mm, sudut 9,454°, ΔT 5 mm = 60,61 K. alfe, h 0,5, L 20, 120 °C: R 0,3030 m, ujung 63,64 mm, sudut 37,82°. brfe, h 2,0, L 5, 120 °C: R 1,905 m, ujung 0,6562 mm, 1,504°. cufe, h 1,0, L 10, 70 °C: R 2,667 m, ujung 1,875 mm, 2,149°. 20 °C: R tak terhingga, ujung 0. Pada T di bawah 20 °C menekuk ke arah sebaliknya.

## 7. Catatan jujur
Koefisien dibulatkan dan dianggap tetap; ketidakpastian antar sumber sekitar 10 % untuk cairan. Formula bimetal mengandaikan modulus elastis sama; pada pasangan nyata hasilnya berbeda sedikit. Pada simpangan besar (sudut lengkung beberapa puluh derajat) rumus jari-jari tetap dipakai tetapi hanya ilustrasi. Modul tidak memberi petunjuk keselamatan.
