# Physic: Modul MOSFET: Saklar di Dalam Cip — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan cara tegangan gerbang membuka saluran elektron, mengapa saluran pendek lebih cepat, dan apa yang membatasi pengecilannya. Id modul: `mosfet`. Semua contoh memakai saluran n.

- **Dasar:** gerbang sebagai keran; ambang; lampu; arus gerbang hanya sesaat (Q = C V).
- **Menengah:** muatan saluran, kurva arus, jepit, dan waktu tempuh L²/(μV).
- **Lanjut:** bocoran di bawah ambang (S), penerowongan dan high-k, panjang alami λ dan bentuk gerbang, laju jenuh.

## Bedanya dengan modul lain
- `transistor`: hanya transistor bipolar (arus basis, β). Di sini tegangan dan medan.
- `digital-logic`: inverter CMOS, margin derau, dan daya dinamis. Di sini isi satu transistor.
- `tunneling`: penghalang umum dan STM. Di sini hanya akibatnya pada isolator gerbang.
- `capacitor`: pengisian RC umum. Di sini hanya dipakai untuk arus gerbang.
- Detak, daya cip dan penskalaan Dennard, pendingin, kabel, memori, dan litografi ada di modul kelompok prosesor lainnya.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- S = (1 + C_d/C_ox)(kT/q) ln 10, sekitar 60 mV per orde pada 300 K: arXiv 1212.2684; faktor 1 + C_d/C_ox: arXiv 1811.09146.
- Arus = muatan dibagi waktu tempuh dan waktu tempuh saluran: catatan MIT 6.012 (kuliah 23, 2005) dan Notre Dame "MOSFETs A" (Kogge).
- Laju jenuh elektron di saluran 8 × 10⁶ cm/s dan pencocokan dengan E_sat = v_sat/μ: MIT 6.720J (2007). Berkeley EE42 memberi 10⁷ cm/s.
- Dinding Si/SiO₂ 3,1 eV dan massa 0,4–0,5 mₑ (juga 0,41 ± 0,01 mₑ pada pita nonparabolik): hasil pencarian makalah penerowongan oksida ultratipis (repository.hku.hk 10722/42497, scilit "Direct extraction of the electron tunneling effective mass in ultrathin SiO2").
- HfO₂ mengurangi bocoran lebih dari 2 orde pada EOT sama: tesis NCTU (ir.lib.nycu.edu.tw 11536/66501). Oksida 1,2–1,5 nm sudah menerowong besar: US 6991989.
- Panjang alami dengan banyaknya gerbang n: TechConnect Nanotech 2008 vol. 1 (1118); L/λ lebih dari sekitar 5: arXiv 2105.10791.
- Nama "3 nm" bukan ukuran fisik; jarak antargerbang 48 nm (proyeksi IRDS 2021) dan 45 nm (N3): Wikipedia "3 nm process", WikiChip.

**Belum dikonfirmasi dari sumber yang dibaca:** bentuk persis λ = √[(ε_Si/ε_ox) t_Si t_ox/n] dan n = 1, 3, 4 (rumusnya rusak di hasil pencarian; konvensi Yan/Suzuki/Colinge); ε_r HfO₂ = 22, dinding 1,5 eV, dan massa 0,2 mₑ; mobilitas 400 cm²/(V·s); arus di ambang 100 nA; pemakaian isolator hafnium sejak sekitar 2007; panjang gerbang generasi "3 nm" (hanya ditulis lebih panjang dari 3 nm). Rumus hukum kuadrat, C_ox, dan EOT dari buku teks umum. Hasil pencarian lain menyebut bocoran naik sepuluh kali tiap 0,1 nm; model ini memberi 0,2 nm.

## Pilihan contoh dan penyederhanaan
- Dasar: MOSFET daya contoh, ambang 2 V, K = 0,5 A/V², lampu 12 Ω tetap, 1 kΩ di kabel gerbang, kapasitansi gerbang tetap (efek Miller diabaikan). Arus nol di bawah ambang.
- Menengah: V_T 0,5 V, oksida 4 nm, W 10 µm. Tanpa modulasi panjang saluran. Waktu tempuh memakai V = min(V_DS, V_GS − V_T); hitungan rinci muatan/arus paling banyak 4/3 kali lebih lama. Elektron yang digambar di "Kurva arus" mengikuti profil muatan hukum kuadrat; di "Balapan" lajunya rata.
- Lanjut: V_T tidak berubah oleh suhu. Penerowongan hanya faktor eksponen tanpa medan, relatif terhadap SiO₂ 2 nm; di bawah HfO₂ ada SiO₂ 0,5 nm. Nilai di bawah 10⁻⁶ hanya ditulis "< 10⁻⁶". Pengaruh drain adalah penyelesaian φ″ = φ/λ² dengan silikon 8 nm. Laju memakai medan rata-rata 0,7 V/L; angkutan balistik diabaikan.
- Jumlah elektron yang lolos dan menerobos, ketebalan saluran, dan laju digambar berlebihan, dan ini ditulis di layar.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Dasar, 6 V: gerbang 2 / 2,5 / 2,9 / 4 V | 0 / 0,13 / 0,4 / 0,48 A |
| Dasar, gerbang 4 V, 1 nF | 4 nC, arus awal 4 mA, τ 1 µs |
| V_GS 1,5 V, L 4 µm, V_DS 0,5 / 1,5 V | 324 / 432 µA, jenuh mulai 1 V |
| L 4 / 2 µm, V 1 V | 400 / 100 ps |
| 300 K, C_d/C_ox 0,2, V_T 0,3 V | S 71,4 mV per orde, bocor 6,3 pA |
| EOT 1 nm | SiO₂ 9 × 10⁴ kali, HfO₂ (2,8 nm) 3,6 kali |
| EOT 1 nm, n = 1 / 3 / 4 | λ 4,9 / 2,8 / 2,4 nm; L 20 nm: 12,8 / 2,9 / 1,7% |
| L 20 nm, 0,7 V | 76 km/s, 0,26 ps; separuhnya 2,1 kali lebih cepat |
