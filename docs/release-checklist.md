# Daftar periksa rilis: Physic (modul gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, medan magnet dan induksi, bunyi dan gelombang berdiri, dan optik geometri)
# Daftar periksa rilis: Physic (modul gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, medan magnet dan induksi, bunyi dan gelombang berdiri, dan kalor dan termodinamika)
# Daftar periksa rilis: Physic (modul gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, medan magnet dan induksi, bunyi dan gelombang berdiri, dan momentum dan tumbukan)

Tidak ada unit test otomatis (keputusan Yopi, 2026-11-25). Dokumen ini menggantikan peran test: tabel nilai acuan fisika, perintah verifikasi, dan hal yang harus dicek manusia sebelum rilis publik.

## 1. Blokir rilis (harus beres sebelum dipublikasikan)

- [ ] **Pemeriksa fisika dinamai:** ______________________ (Yopi, atau guru fisika). Belum ditentukan.
- [ ] Pemeriksa sudah memeriksa fisika dan teks pelajaran tiap tingkat, lalu `reviewed` diubah menjadi `true` di `src/modules/gravity/manifest.ts`, `src/modules/projectile/manifest.ts`, `src/modules/fluid-statics/manifest.ts`, `src/modules/fluid-dynamics/manifest.ts`, `src/modules/newton/manifest.ts`, `src/modules/energy/manifest.ts`, `src/modules/waves/manifest.ts`, `src/modules/electrostatics/manifest.ts`, `src/modules/quantum/manifest.ts`, `src/modules/magnetism/manifest.ts`, `src/modules/sound/manifest.ts`, `src/modules/vibration/manifest.ts`, `src/modules/momentum/manifest.ts`, `src/modules/thermo/manifest.ts`, `src/modules/optics/manifest.ts`, `src/modules/linear-motion/manifest.ts`, `src/modules/circular/manifest.ts`, `src/modules/circuits/manifest.ts`, `src/modules/rotation/manifest.ts`, `src/modules/ac/manifest.ts`, `src/modules/gas/manifest.ts`, `src/modules/pendulum/manifest.ts`, `src/modules/relativity/manifest.ts`, `src/modules/em/manifest.ts`, `src/modules/nuclear/manifest.ts`, `src/modules/capacitor/manifest.ts`, dan `src/modules/elasticity/manifest.ts`, `src/modules/statics/manifest.ts`, `src/modules/surface/manifest.ts`, `src/modules/measurement/manifest.ts`, `src/modules/atom/manifest.ts`, `src/modules/doppler/manifest.ts`, `src/modules/transformer/manifest.ts`, `src/modules/diffraction/manifest.ts`, `src/modules/carnot/manifest.ts`, `src/modules/heat-transfer/manifest.ts`, `src/modules/polarization/manifest.ts`, `src/modules/diode/manifest.ts`, `src/modules/inductor/manifest.ts`, `src/modules/optical-instruments/manifest.ts`, `src/modules/electric-potential/manifest.ts`, `src/modules/magnetic-field/manifest.ts`, `src/modules/transistor/manifest.ts`, `src/modules/relative-motion/manifest.ts`, `src/modules/op-amp/manifest.ts`, `src/modules/eye/manifest.ts`, `src/modules/charged-particle/manifest.ts`, `src/modules/aerodynamics/manifest.ts`, `src/modules/digital-logic/manifest.ts`, `src/modules/hall-effect/manifest.ts`, `src/modules/laser/manifest.ts`, `src/modules/coriolis/manifest.ts`, `src/modules/cosmology/manifest.ts`, `src/modules/thermal-expansion/manifest.ts`, `src/modules/simple-machines/manifest.ts`, `src/modules/temperature-scales/manifest.ts`, `src/modules/air-pressure/manifest.ts`, `src/modules/solar-system/manifest.ts`, dan `src/modules/compton/manifest.ts`, `src/modules/dispersion/manifest.ts`, `src/modules/tunneling/manifest.ts`, `src/modules/mach/manifest.ts`, `src/modules/hohmann/manifest.ts`, `src/modules/brownian/manifest.ts`, `src/modules/stars/manifest.ts`, `src/modules/black-hole/manifest.ts`, `src/modules/gps/manifest.ts`, `src/modules/fiber/manifest.ts`, `src/modules/double-pendulum/manifest.ts`:
  - [ ] Gravitasi: Dasar, Menengah, Lanjut
  - [ ] Gerak parabola: Dasar, Menengah, Lanjut (termasuk bagian `lesson` yang rinci dan penurunan θopt)
  - [ ] Fluida statis: Dasar, Menengah, Lanjut (termasuk penurunan ρ g h dan gaya apung sebagai selisih tekanan)
  - [ ] Fluida dinamis: Dasar, Menengah, Lanjut (termasuk penurunan Bernoulli dari usaha-energi dan Torricelli)
  - [ ] Gelombang: Dasar, Menengah, Lanjut (termasuk penurunan amplitudo hasil interferensi, rumus celah ganda dan difraksi, dan catatan jembatan ke percobaan elektron)
  - [ ] Listrik statis: Dasar, Menengah, Lanjut (termasuk hukum Coulomb, penjumlahan medan, penurunan simpangan di layar `Y`, dan catatan jembatan ke fisika modern)
  - [ ] Fisika kuantum awal: Dasar, Menengah, Lanjut (termasuk fungsi kerja logam, model Bohr, gelombang de Broglie, dan semua pernyataan sejarah)
  - [ ] Medan magnet dan induksi: Dasar, Menengah, Lanjut (termasuk gaya Lorentz, fluks dan hukum Faraday, dan penurunan kecepatan terminal batang)
  - [ ] Bunyi dan gelombang berdiri: Dasar, Menengah, Lanjut (termasuk rumus kecepatan bunyi, penurunan gelombang berdiri, dan syarat ujung pipa)
  - [ ] Gerak lurus: Dasar, Menengah, Lanjut (termasuk rumus GLB dan GLBB, luas di bawah grafik v–t, titik balik, dan persamaan kuadrat pertemuan dua mobil)
  - [ ] Optik geometri: Dasar, Menengah, Lanjut (termasuk hukum Snell, sudut kritis, aturan tanda cermin dan lensa, dan sinar istimewa)
  - [ ] Kalor dan termodinamika: Dasar, Menengah, Lanjut (termasuk kalor jenis dan kalor laten, asas Black, dan tanda usaha pada hukum pertama)
  - [ ] Momentum dan tumbukan: Dasar, Menengah, Lanjut (termasuk kekekalan momentum, rumus tumbukan dengan koefisien lenting, penguraian sepanjang garis pusat, pernyataan sudut 90° dan kurang atau lebih dari 90°, tan θ′ = tan θ / e, dan model gaya setengah sinus)
  - [ ] Getaran dan gerak harmonik: Dasar, Menengah, Lanjut (termasuk T = 2π√(m/k), v dan a pada gerak harmonik, energi pegas, dan tiga kasus redaman)
  - [ ] Gerak melingkar: Dasar, Menengah, Lanjut (termasuk a = v²/r = ω²r, gaya sentripetal sebagai peran gaya nyata (tali, gesekan, normal) dan bukan gaya tambahan, v maks = √(μ g r) tanpa massa, serta persamaan tikungan miring dengan gesekan beserta v min dan v maks)
  - [ ] Rangkaian listrik DC: Dasar, Menengah, Lanjut (termasuk hukum Ohm dan daya, hambatan pengganti seri dan paralel, hukum Kirchhoff I dan II pada dua baterai dengan arus bernilai negatif, arah arus konvensional, dan daya baterai negatif saat diisi)
  - [ ] Rotasi benda tegar: Dasar, Menengah, Lanjut (termasuk torsi dan keseimbangan, faktor momen inersia cincin, silinder, bola, dan batang, τ = Iα, Ek = τθ, serta menggelinding tanpa selip a = g sinθ/(1 + k) dan gesekan statis yang tidak melakukan kerja bersih)
  - [ ] Arus bolak-balik dan RLC: Dasar, Menengah, Lanjut (nilai rms, reaktansi, beda fase 90°, impedansi, faktor daya, resonansi, faktor kualitas, tegangan V_L dan V_C yang bisa melebihi sumber)
  - [ ] Gas ideal dan teori kinetik: Dasar, Menengah, Lanjut (P = nRT/V, laju rms, rata-rata, paling mungkin, energi kinetik (3/2)kT, sebaran Maxwell-Boltzmann, fraksi di atas ambang)
  - [ ] Bandul dan resonansi: Dasar, Menengah, Lanjut (T = 2π√(L/g), periode eksak sudut besar, getaran paksa, resonansi, fase, Q)
  - [ ] Relativitas khusus: Dasar, Menengah, Lanjut (jam cahaya, dilatasi waktu, penyusutan panjang, penjumlahan kecepatan, E = γmc², Ek, p)
  - [ ] Gelombang elektromagnetik dan spektrum: Dasar, Menengah, Lanjut (spektrum, λ = c/f, E = hf, medan E dan B, intensitas sumber titik)
  - [ ] Fisika inti dan radioaktivitas: Dasar, Menengah, Lanjut (peluruhan acak, energi ikat, aktivitas dan waktu paruh isotop nyata)
  - [ ] Kapasitor dan rangkaian RC: Dasar, Menengah, Lanjut (C = κε₀A/d, pengisian dan pengosongan RC, lempeng dielektrik sebagian)
  - [ ] Elastisitas dan hukum Hooke: Dasar, Menengah, Lanjut (pegas, tegangan dan regangan kawat, pegas seri dan paralel)
  - [ ] Statika dan keseimbangan benda tegar: Dasar, Menengah, Lanjut (torsi jungkat-jungkit, gaya tumpuan balok, tangga dan gesek minimum)
  - [ ] Tegangan permukaan dan viskositas: Dasar, Menengah, Lanjut (kenaikan kapiler, tekanan tetes dan gelembung, hukum Stokes dan bilangan Reynolds)
  - [ ] Pengukuran, vektor, dan ketidakpastian: Dasar, Menengah, Lanjut (penjumlahan vektor, pembacaan berulang, rambat ketidakpastian)
  - [ ] Atom Bohr dan pita energi zat padat: Dasar, Menengah, Lanjut (tingkat energi, garis spektrum, celah pita dan suhu)
  - [ ] Kerja dan energi: Dasar, Menengah, Lanjut (termasuk teorema kerja-energi, penurunan Ep pegas dari gaya rata-rata, dan catatan jembatan ke fisika kuantum)
  - [ ] Hukum Newton: Dasar, Menengah, Lanjut (termasuk gesekan statis menyesuaikan diri, syarat tan θ > μs, dan penurunan a dan T untuk dua benda bertali)

  Selama `reviewed` bernilai `false`, halaman menampilkan lencana "Draf belum diperiksa oleh pemeriksa fisika".
- [ ] **Hosting HTTPS dipilih dan dicatat di sini:** GitHub Pages (gratis) dengan domain `fisika.online` (pilihan Yopi 2026-11-30; langkah lengkap di `docs/deployment.md`; bukan infrastruktur Farmacare kecuali diputuskan lain). PWA dan service worker hanya bekerja lewat HTTPS (atau `localhost`). Situs sengaja belum boleh diindeks (`noindex` dan `robots.txt`) sampai pemeriksa fisika menyetujui; cara membukanya ada di bagian 6 `docs/deployment.md`.
- [ ] Di hosting yang dipilih: alamat modul tanpa garis miring (`/modules/gravity`) harus dialihkan ke versi dengan garis miring (`/modules/gravity/`); kalau tidak, jalur relatif rusak dan halaman tidak ada di cache. GitHub Pages, Cloudflare Pages, dan Netlify melakukannya untuk folder berisi `index.html`; verifikasi dengan `curl -sI https://fisika.online/modules/gravity` (diharapkan 301).
- [ ] Di Firefox mode privat: periksa apakah halaman malah menampilkan "Browser kamu belum didukung" karena `serviceWorker` tidak tersedia (belum terverifikasi).
- [ ] Hal yang perlu dilihat pemeriksa fisika (ditemukan saat pengerjaan):
  - Jupiter tidak punya permukaan padat. Dengan massa 1898 × 10²⁴ kg dan jari-jari acuan NASA 71.492 km, GM/R² memberi **24,78 m/s²**, sedangkan tabel NASA yang saya baca mencantumkan gravitasi Jupiter **23,1 m/s²**. Putuskan acuan mana yang dipakai dan bagaimana menjelaskannya ke pelajar.
  - Massa Mars (0,642 × 10²⁴ kg) dan Jupiter (1898 × 10²⁴ kg) hanya 3 sampai 4 angka penting karena itu yang tercetak di halaman NASA yang bisa dibaca. Bila perlu angka lebih teliti, ambil dari halaman fakta planet masing-masing.
  - Massa bola di adegan jatuh bebas ("10 kg" dan "1 kg") hanyalah contoh ilustrasi.
  - Benda pusat di tingkat Lanjut dimodelkan bola homogen berkepadatan rata-rata Bumi (5514 kg/m³); energi dihitung per kilogram benda yang mengorbit.
  - Gerak parabola memakai g dari modul gravitasi, jadi catatan Jupiter di atas (24,78 vs 23,1 m/s²) juga berlaku untuk tendangan di Jupiter.
  - Gerak parabola: seluruh teks `lesson` adalah draf Claude, termasuk penurunan sudut jangkauan terjauh (θopt) di tingkat Lanjut dan pernyataan bahwa dengan hambatan udara sudut terjauh biasanya di bawah 45°.
  - Gerak parabola: waktu putar dijepit 2–8 detik dan faktornya ditulis di layar ("diperlambat 57×"); penunjuk waktu t tetap detik fisika.
  - Fluida statis: seluruh teks `lesson` adalah draf Claude. Massa jenis minyak zaitun (910 kg/m³) dan raksa (13.546 kg/m³) dibulatkan dari rentang antar sumber (909–920 dan 13.534–13.550), air laut 1025 kg/m³ adalah rata-rata permukaan, dan contoh bahan di teks (es 917, aluminium 2700, besi 7870 kg/m³) dari tabel umum, bukan dari CRC Handbook langsung. Konfirmasi atau ganti nilai itu di `src/core/physics/constants.ts` (`LIQUIDS`).
  - Fluida statis: benda dianggap setimbang saat `|ρ benda − ρ cairan| ≤ 0,5%` dari ρ cairan ("melayang", `NEUTRAL_TOLERANCE` di `src/core/physics/fluid.ts`). Pemeriksa fisika menentukan apakah toleransi dan istilahnya sesuai.
  - Fluida dinamis: seluruh teks `lesson` adalah draf Claude. Panjang pipa 8 m berskala dan diameter diperbesar; diameter bagian lebar tetap 10 cm. Tekanan uap air 2,3 kPa pada 20 °C (disebut di teks sebagai batas kavitasi) perlu dikonfirmasi pemeriksa. Batang tekanan di Menengah digambar dari batas bawah yang dipotong (tertulis di layar) supaya selisih kecil terlihat; pemeriksa menilai apakah itu menyesatkan. Torricelli memakai tangki lebar dengan permukaan tetap, dan jumlah koefisien lubang nyata hanya disebut kualitatif.
  - Hukum Newton: seluruh teks `lesson` adalah draf Claude. Gesekan memakai model Coulomb dengan μs dan μk sebagai masukan (tidak ada nilai bahan); bila μk > μs perhitungan memakai μk = μs dan itu ditulis di layar. Di tingkat Lanjut μs = μk. Skala panah: horizontal dan vertikal di Dasar memakai skala berbeda.
  - Kerja dan energi: seluruh teks `lesson` adalah draf Claude. Menengah memakai satu koefisien gesekan μ; kerja gesekan tidak dicatat sebagai panas. Pernyataan di tingkat Lanjut bahwa energi getaran molekul terkuantisasi adalah catatan pengantar, bukan materi; pemeriksa menilai apakah perlu dipertahankan.
  - Gelombang: seluruh teks `lesson` adalah draf Claude. Frekuensi 1 Hz dan panjang gelombang 2 m tetap di Menengah. Di Dasar, frekuensi dan panjang gelombang bisa diatur bebas padahal pada tali nyata cepat rambat ditentukan oleh tali; hal itu dinyatakan di teks. Warna cahaya di Lanjut dihitung dengan perkiraan panjang gelombang ke RGB (Bruton) dan ditulis sebagai perkiraan. Pernyataan bahwa pola celah ganda juga muncul pada elektron adalah catatan pengantar, bukan materi; pemeriksa menilai apakah perlu dipertahankan.
  - Listrik statis: seluruh teks `lesson` adalah draf Claude. Konstanta bersumber CODATA 2018 (`k`, massa elektron dan proton; `e` dan `c` eksak) dan perlu dikonfirmasi; nilai CODATA 2022 berbeda hanya di digit yang tidak ditampilkan. Pernyataan bahwa gaya listrik antar dua proton sekitar 10³⁶ kali gaya gravitasinya (dihitung 1,24 × 10³⁶), batas relativistik (selisih sekitar 0,3% pada elektron 2000 eV), cerita sejarah J. J. Thomson 1897, dan energi ionisasi hidrogen 13,6 eV serta foton cahaya tampak 1,8 sampai 3,1 eV perlu dikonfirmasi. Geometri tabung (celah 2,0 cm, pelat 4,0 cm berjarak 2,0 cm, layar 10,0 cm) tetap dan dinyatakan di teks. Animasi elektron diperlambat sekitar 10⁸ kali dan itu ditulis di layar. Kisi anak panah di Menengah bukan garis medan.
  - Fisika kuantum awal: seluruh teks `lesson` adalah draf Claude. Fungsi kerja (cesium 2,14; natrium 2,36; seng 4,33; tembaga 4,65 eV) adalah nilai pembulatan dari tabel umum dan bergantung permukaan. Energi ionisasi hidrogen 13,5984 eV (NIST, termasuk massa tereduksi) dan panjang gelombang dalam vakum (Hα = 656,46 nm; di udara sekitar 0,03% lebih kecil) perlu dikonfirmasi, begitu juga batas tampak 380 sampai 780 nm. Pernyataan sejarah (Einstein 1905, Millikan 1916, Bohr 1913, de Broglie 1924, Davisson-Germer 1927, Jönsson 1961, Tonomura 1989; catatan reviewer: percobaan Tonomura memakai biprisma elektron, bukan celah, dan pembentukan pola dari satu elektron sudah ditunjukkan Merli dkk. pada 1974 sampai 1976), serta pernyataan bahwa hidrogen dingin terutama menyerap deret Lyman, pernyataan bahwa pola hilang bila diketahui lewat celah mana, dan gambaran awan kemungkinan sebagai pengganti orbit Bohr adalah catatan pengantar yang perlu dinilai. Dasar: tiap foton dianggap melepas satu elektron (idealisasi yang ditulis di layar). Lanjut: titik elektron diacak dengan benih tetap (hasil selalu sama), lebar celah tetap 0,1 µm, dan bukan salinan percobaan tertentu. Warna garis spektrum adalah perkiraan, daerah ultraungu dan inframerah memakai warna penanda.
  - Medan magnet dan induksi: seluruh teks `lesson` adalah draf Claude. Positron dipakai sebagai pasangan elektron bermuatan positif (tidak ada konstanta baru; massa positron dianggap sama dengan massa elektron). Perlu dikonfirmasi: nilai orde medan magnet (Bumi 25 sampai 65 µT, magnet kulkas beberapa mT, MRI 1,5 sampai 3 T), tegangan listrik PLN sekitar 220 sampai 230 V efektif pada 50 Hz (SPLN menyebut 230/400 V), arah putar muatan (positif berlawanan arah jarum jam untuk medan masuk bidang), dan arah arus induksi pada batang (berlawanan arah jarum jam untuk batang bergerak ke kanan dan medan masuk bidang). Animasi elektron diperlambat 2 × 10⁸ kali dan kumparan diputar pelan (0,5 sampai 2 Hz); skala grafik GGL mengikuti nilai puncak. Batang 1,00 m dan 1,00 kg tetap, tanpa gesekan dan induktansi diri; panjang rel menyesuaikan jarak yang ditempuh selama 5 detik.
  - Bunyi dan gelombang berdiri: seluruh teks `lesson` adalah draf Claude. Rumus cepat rambat bunyi v = 331,3 √(1 + T/273,15) (udara kering sebagai gas ideal; 331,3 m/s pada 0 °C, 343,2 m/s pada 20 °C) perlu dikonfirmasi. Pernyataan pendengaran manusia sekitar 20 sampai 20.000 Hz, penurunan gelombang berdiri, syarat simpul dan perut di ujung pipa, pipa tertutup satu oktaf di bawah pipa terbuka sama panjang, dan alat tiup menjadi lebih tinggi nadanya bila hangat perlu dinilai. Koreksi ujung pipa (sekitar 0,6 kali jari-jari) diabaikan dan dinyatakan di teks. Gerak diperlambat 200 kali (Dasar) dan 500 kali (Menengah dan Lanjut), dan simpangan digambar jauh lebih besar dari aslinya; keduanya ditulis di layar. Tanda C dan R disembunyikan bila λ di bawah sekitar 0,62 m.
  - Gerak lurus: seluruh teks `lesson` adalah draf Claude. Rumus x = x₀ + v t, v = v₀ + a t, x = v₀ t + ½ a t², titik balik t = −v₀/a, dan pembahasan diskriminan untuk jumlah pertemuan dua mobil (p² − 2 a_B d dengan p = v_A − v_B0) perlu dinilai. Pernyataan bahwa percepatan negatif tidak selalu berarti melambat, perbedaan jarak tempuh dan perpindahan, dan bahwa v = 0 di titik balik tidak berarti a = 0 perlu dinilai. Mobil dianggap titik, hambatan diabaikan, percepatan tetap di tiap adegan, dan gerak hanya satu dimensi; semuanya ditulis di layar.
  - Optik geometri: seluruh teks `lesson` adalah draf Claude. **Indeks bias adalah nilai buku teks yang dibulatkan dan perlu dikonfirmasi:** udara 1,00 (sebenarnya 1,000293), air 1,33, kaca biasa 1,50 (kaca nyata sekitar 1,45 sampai 1,9), intan 2,42, untuk cahaya kuning sekitar 589 nm. Perlu dinilai: aturan tanda (f positif untuk lensa cembung dan cermin cekung, s′ positif bila nyata, M = −s′/s), pendekatan paraksial untuk cermin lengkung, penjelasan sinar istimewa nomor 2 pada cermin (lewat puncak cermin (titik potong cermin dengan sumbu), dipantulkan simetris, dipantulkan simetris), pernyataan bahwa sinar pantul yang redup menandakan sebagian kecil cahaya dipantulkan (intensitas tidak dihitung), kilau intan dari sudut kritis yang kecil bersama bentuk potongannya, pernyataan tentang bagian cahaya yang dipantulkan (makin besar sudut datang atau makin dekat sudut kritis, makin besar bagiannya), skema cermin dengan kelengkungan gambar yang tidak sebenarnya, dan pemakaian cermin cembung sebagai spion. Semua tingkat berupa diagram statis (tanpa Mulai/Ulang); skala diagram Lanjut 6 piksel per cm dan bayangan yang terlalu jauh tidak digambar.
  - Kalor dan termodinamika: seluruh teks `lesson` adalah draf Claude. **Konstanta adalah nilai buku teks yang dibulatkan dan perlu dikonfirmasi:** kalor jenis es 2100, air 4186, uap 2010, aluminium 900, besi 450, tembaga 385 J/(kg·K); kalor lebur es 334 kJ/kg; kalor uap air 2260 kJ/kg; R = 8,314462618 J/(mol·K) (CODATA 2018). Model yang perlu dinilai: tekanan 1 atm dan kalor jenis tetap pada tiap wujud (Dasar); wadah ideal dan kurva suhu eksponensial dengan konduktansi tetap, hanya bentuk kurvanya yang model (suhu akhir dan kalor eksak) (Menengah); gas ideal kuasi-statis, C_v = 3R/2 (monoatomik) dan 5R/2 (diatomik, tanpa getaran), satu proses per simulasi (Lanjut). Perlu dinilai juga: tanda W sebagai usaha oleh gas dengan ΔU = Q − W, pernyataan bahwa kalor bukan zat yang disimpan, dan perbandingan kalor uap dengan kalor lebur (sekitar 6,8 kali). Waktu di layar tidak sebanding dengan kalor (Dasar, tiap tahap punya waktu minimum) dan dipercepat (Menengah); keduanya ditulis di layar.
  - Momentum dan tumbukan: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: rumus tumbukan satu garis dengan koefisien lenting e (0 = menyatu, 1 = lenting sempurna) dan energi yang hilang ½ μ (1 − e²)(v₁ − v₂)²; model cakram licin (gaya hanya sepanjang garis pusat, komponen tegak lurus tidak berubah), definisi sudut kontak φ dan jarak (r₁ + r₂) sin φ; aturan umum sudut di antara kedua bola: kurang dari 90° bila m₁ > e m₂, tepat 90° bila m₁ = e m₂, lebih dari 90° bila m₁ < e m₂ (massa sama dan e = 1 memberi 90°); pernyataan bahwa bola biliar berpisah siku hanya sesaat sesudah tumbukan bila bola yang menumbuk meluncur tanpa berputar (bola menggelinding berbelok sehingga sudut akhirnya lebih kecil; e bola biliar sedikit di bawah 1); tan θ′ = tan θ / e untuk lantai licin tanpa putaran; pulsa gaya setengah sinus sebagai model (F_maks = π/2 kali gaya rata-rata); pernyataan bahwa gaya kontak pada contoh jauh lebih besar dari berat bola sehingga berat diabaikan (tidak berlaku bila F̄ hanya beberapa kali m g; teks menunjuk ke nilai "× g"); kalimat bahwa bahan lunak memperpanjang kontak sehingga gaya mengecil; catatan bahwa angka percepatan dalam g bukan batas aman manusia. Gerak digambar dengan kecepatan layar dan kontak digambar 0,25 detik layar (aslinya milidetik; faktor perlambatan 250 ÷ Δt ditulis di layar Lanjut dan di teks).
  - Getaran dan gerak harmonik: seluruh teks `lesson` adalah draf Claude. Rumus T = 2π√(m/k), x = A cos ωt, v = A ω √(1 − (x/A)²), E = ½kA², tiga kasus redaman (x = x₀e^(−γt)(...) untuk kurang, kritis, dan lewat teredam), redaman kritis b_k = 2√(mk), dan pernyataan bahwa Ep dan Ek berosilasi dua kali per periode, bahwa redaman kritis kembali paling cepat tanpa melewati titik seimbang (dilepas dari diam), serta contoh peredam kejut perlu dinilai. Pegas ideal tanpa massa, lantai licin, gaya redaman sebanding dengan kecepatan; semuanya ditulis di layar. Waktu pada layar diperlambat atau dipercepat supaya satu run sekitar 12 detik nyata, dan faktornya ditulis.
  - Gerak melingkar: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: pernyataan bahwa gaya sentripetal adalah peran gaya nyata, rumus tikungan miring dengan gesekan (N = m(g cosθ + a sinθ), f = m(g sinθ − a cosθ), v min dan v maks), toleransi |f| < 0,005 m g yang dianggap "di kecepatan ideal" saat μ = 0 (supaya kecepatan bulat tidak selalu tampil tergelincir), mobil tergelincir digambar lurus menyinggung lingkaran sebagai batas tanpa gaya ke samping (gesekan kinetik nyata masih membelokkan dan memperlambat sedikit; hal ini dinyatakan di layar dan penjelasan), nilai g = 9,80665 m/s², dan kalimat umum tentang jalan basah.
  - Rangkaian listrik DC: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: baterai ideal tanpa hambatan dalam (kecuali catatan bahwa R1 dan R2 pada Lanjut dapat dipandang sebagai hambatan dalam), tanda arus pada hukum Kirchhoff, pernyataan arus konvensional dan aliran elektron setara, analogi air hanya sebagai analogi, skala kecepatan titik arus (30·√I px/s, minimum 6, maksimum 260) yang bukan satuan fisika dan tidak sebanding dengan arus, dan kecerahan lampu sebanding daya sampai 24 W.
  - Rotasi benda tegar: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: faktor momen inersia (cincin 1, silinder 1/2, bola 2/5, batang tipis 1/3 terhadap pusat), pernyataan bahwa gesekan statis pada menggelinding tanpa selip tidak melakukan kerja bersih, penurunan a = g sinθ/(1 + k) lewat energi dan lewat gaya dan torsi, batang tipis terhadap ujung (1/3 m L²) dan teorema sumbu sejajar yang hanya disebut sekilas, serta penanda putar pada Lanjut yang mengikuti jarak dan jari-jari yang digambar (kondisi tanpa selip dijaga dalam skala gambar; jari-jari penggeser hanya mengubah ukuran gambar).
  - Arus bolak-balik dan RLC: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: 220 V adalah nilai rms (puncak sekitar 311 V) dan frekuensi listrik rumah 50 Hz; penyederhanaan voltmeter AC "menunjukkan rms"; penjelasan kualitatif reaktansi dan pertukaran energi L dan C; komponen ideal dan keadaan tunak.
  - Gas ideal dan teori kinetik: seluruh teks `lesson` adalah draf Claude. Massa molar (H₂ 2,016; He 4,0026; N₂ 28,014; O₂ 31,998; CO₂ 44,009 g/mol) adalah nilai buku teks yang dibulatkan dan perlu dikonfirmasi; nilai tetapan Boltzmann dan Avogadro eksak (SI 2019). Perlu dinilai: hanya energi kinetik translasi, gas ideal saja (tanpa tumbukan antarmolekul), hampiran Arrhenius pada Lanjut, dan klaim molekul ringan lebih mudah lolos dari atmosfer.
  - Bandul dan resonansi: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: g Bumi 9,799 m/s² (GM/R² khatulistiwa) versus 9,80665 m/s² standar, bandul sudut besar memakai batang kaku (tali kendur di atas 90°), pembedaan puncak amplitudo simpangan (ω_r) dan amplitudo kecepatan (ω₀), kalimat Jembatan Millennium (2000), dan gaya pendorong F₀ = 1 N tetap.
  - Relativitas khusus: seluruh teks `lesson` adalah draf Claude. Massa muon 1,883531627e-28 kg (CODATA 2018) perlu dikonfirmasi. Perlu dinilai: penurunan penyusutan panjang tanpa simultanitas (dengan catatan keterbatasan), contoh partikel 2,2 µs sebagai ilustrasi, klaim 30 km/s ≈ 5 ns tiap detik, kalimat reaksi nuklir, dan penjelasan timbal-balik dilatasi waktu.
  - Gelombang elektromagnetik: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: batas pita (radio < 300 MHz, mikro 300 MHz–300 GHz; TV digital UHF jatuh di mikro menurut batas ini), pembagian sinar-X dan gamma menurut asal, perbandingan ukuran, warna menurut panjang gelombang, arah B (digambar miring ke kiri bawah = keluar layar).
  - Fisika inti: seluruh teks `lesson` adalah draf Claude. Massa atom (AME2020) dan waktu paruh (NUBASE) ditulis dari ingatan: wajib dicocokkan; perkiraan fisi U-235 ≈ 214 MeV kasar; pernyataan Ni-62; C-14 5730 tahun (NUBASE memberi 5700 ± 30).
  - Kapasitor dan RC: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: tetapan dielektrik dibulatkan; model lempeng sebagian (paralel, tanpa efek tepi); akuntansi energi baterai terhubung (separuh menjadi kerja pada lempeng).
  - Elastisitas: seluruh teks `lesson` adalah draf Claude. Modulus Young dibulatkan; tidak ada nilai batas elastis; tegangan maksimum 76,4 MPa (bisa melewati batas elastis aluminium murni); skala gambar Lanjut berubah per pengaturan.
  - Statika: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: batas μ > 1 sebagai peringatan (bukan klaim pasti), tangga pada dinding licin, kemiringan papan hanya petunjuk gambar.
  - Tegangan permukaan dan viskositas: seluruh teks `lesson` adalah draf Claude. Data cairan dan bahan dibulatkan dari ingatan (γ, ρ, η, sudut kontak raksa 140°, viskositas gliserol murni 1,41 Pa·s) dan wajib dicocokkan; batas Re > 1 untuk Stokes; hukum Jurin hanya untuk pipa sangat sempit; gelembung sabun digambar dengan γ cairan terpilih secara skematis.
  - Pengukuran: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: ketidakpastian gabungan u = √((s/√n)² + (½ skala)²) (pilihan pembuat, GUM memakai skala/√12), hamburan 0,3 mm yang sama untuk semua alat, aturan pembulatan dua angka penting.
  - Atom dan pita: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: celah pita 300 K yang dibulatkan, batas isolator 3 eV, faktor exp(−Eg/2kT) hanya penunjuk (tanpa T^{3/2} dan Eg(T)), model Bohr hanya untuk hidrogen.
  - Doppler, desibel, dan layangan: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: I₀ = 10⁻¹² W/m² sebagai "kira-kira ambang pendengaran sekitar 1000 Hz", rentang pendengaran "sekitar 10¹² kali", penjumlahan intensitas sumber tak koheren (N sumber → +10 log N), kecepatan bunyi 343,2 m/s pada 20 °C, batas persepsi layangan (sekitar 10–15 Hz) dan pernyataan musisi menyetel dengan layangan. Gambar muka gelombang hanya skematis (rasio jarak benar, tidak berskala).
  - Transformator: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: model trafo ideal, penyederhanaan Menengah (Vₛ tetap, semua rugi dalam η), saluran dianggap hambatan murni dengan faktor daya 1 dan rugi I²R memakai hambatan total, serta kalimat "salah satu alasan utama" listrik jaringan memakai arus bolak-balik. Tidak ada klaim keselamatan.
  - Difraksi, kisi, dan lapisan tipis: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: celah tunggal pendekatan sudut kecil, kecerahan strip dilebihkan (I^0,4) dan diberi label, pantulan lapisan tipis dua berkas sama kuat (idealisasi, diberi label; hasil berkas ganda tepat nol pada syarat gelap), indeks bias 1,33/1,40/1,50 adalah nilai buku teks atau contoh yang dibulatkan, warna pantulan dihitung kasar dan bergantung layar.
  - Mesin kalor dan siklus Carnot: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: gas ideal monoatomik (γ = 5/3), R = 8,3145 J/(mol·K), alasan mesin nyata di bawah Carnot ("gesekan, aliran kalor tak ideal"), atribusi Sadi Carnot, COP pendingin Carnot yang hanya acuan. Pada Th/Tc besar isoterm dingin menempel sumbu V di diagram P–V (sumbu linear dari nol; teks meminta membaca angka).
  - Perpindahan kalor: seluruh teks `lesson` adalah draf Claude. Konduktivitas k (tembaga 400, aluminium 237, besi 80, kaca 1,0, kayu 0,15, styrofoam 0,033, batu bata 0,8 W/(m·K)) dan koefisien konveksi h (10, 25, 50 W/(m²K), hanya orde besar) dibulatkan dari buku teks: wajib dicocokkan. Perlu dinilai: keadaan tunak, benda abu-abu (menyerap dengan ε yang sama), rugi tepi diabaikan, batas cahaya tampak 380–750 nm di simulasi, pernyataan Matahari sekitar 5800 K.
  - Polarisasi: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: polarisator ideal tanpa rugi, garis di gambar menandai sumbu transmisi (polarisator kawat nyata tegak lurus; ada catatan), indeks bias 1,33/1,50/2,42 dibulatkan, pernyataan layar LCD, kacamata polarisasi, filter fotografer, dan silau dari permukaan datar yang terutama terpolarisasi s.
  - Dioda dan penyearah: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: Iₛ = 1 pA pada 300 K ilustratif (bukan komponen tertentu), Iₛ(T) ∝ T³ exp[(E_g/k)(1/300 − 1/T)] dengan E_g = 1,12 eV (sederhana; tidak memasukkan ketergantungan E_g pada suhu), −2 mV/K sebagai angka buku teks, penyearah memakai penurunan tetap 0,7 V (berbeda dari model Shockley di Dasar dan Menengah; dinyatakan), batas 20 % untuk menampilkan perkiraan riak I/(fC), serta arus sangat tinggi di Dasar yang hanya hasil rumus (diberi peringatan).
  - Induktor dan rangkaian RL: seluruh teks `lesson` adalah draf Claude. Perlu dinilai: solenoid panjang ideal (peringatan ℓ < 10 r dan koreksi sekitar 8 % pada ℓ = 10 r adalah aturan praktis pembuat), μr konstan 100/1000 sebagai contoh dengan inti mengisi seluruh jalur medan (inti terbuka dan jenuh jauh berbeda), pemutusan arus dimodelkan linear (saklar nyata berbusur), kalimat dioda pembebas. Tidak ada klaim keselamatan.
- [ ] **GSAP:** lisensi "Standard No Charge" (khusus, bukan open source; lihat `public/vendor/gsap/NOTICE.md`). Paket npm tidak menyertakan berkas lisensi, jadi hanya banner di `gsap.min.js` dan NOTICE yang ada. Bila web ini dipakai di luar lab, minta tim legal Farmacare memastikan syaratnya.

## 2. Uji yang harus dilakukan di browser sendiri (belum terverifikasi)

Panel browser bawaan tempat saya bekerja menolak mengambil skrip service worker, jadi **pendaftaran service worker dan uji offline sungguhan belum pernah dijalankan**. Lakukan ini di Chrome, Edge, atau Safari:

1. Jalankan `npm run build`, lalu `npm start`, dan buka `http://localhost:8080/`. Service worker hanya didaftarkan pada build produksi; `npm run dev` tidak bisa dipakai untuk uji ini.
2. Buka DevTools → Application → Service Workers: status harus **activated and running**.
3. Application → Cache Storage → `physic-<hash>` (nama berubah tiap build): harus berisi sebanyak URL pada `PRECACHE` di `out/sw.js` (saat ini 870, termasuk `/vendor/gsap/gsap.min.js`, `/assistant/engine.worker.js`, dan berkas `/_next/static/*`). Cache versi lama harus hilang. `vendor/web-llm/index.js` sengaja tidak ada di sini; berkas itu masuk ke cache `assistant-web-llm-0.2.89` saat asisten pertama kali diaktifkan.
4. Muat ulang sekali, lalu centang **Offline** (DevTools → Network atau Application → Service Workers), muat ulang lagi. Halaman daftar modul, halaman gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, dan medan magnet dan induksi, bunyi dan gelombang berdiri, optik geometri, ketiga tingkat masing-masing, dan semua simulasi (termasuk geser waktu dan "Putar cerita" di gerak parabola) harus tetap jalan.
4. Muat ulang sekali, lalu centang **Offline** (DevTools → Network atau Application → Service Workers), muat ulang lagi. Halaman daftar modul, halaman gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, dan medan magnet dan induksi, bunyi dan gelombang berdiri, kalor dan termodinamika, ketiga tingkat masing-masing, dan semua simulasi (termasuk geser waktu dan "Putar cerita" di gerak parabola) harus tetap jalan.
4. Muat ulang sekali, lalu centang **Offline** (DevTools → Network atau Application → Service Workers), muat ulang lagi. Halaman daftar modul, halaman gravitasi, gerak parabola, fluida statis, fluida dinamis, Hukum Newton, kerja-energi, gelombang, listrik statis, fisika kuantum awal, medan magnet dan induksi, bunyi dan gelombang berdiri, momentum dan tumbukan, ketiga tingkat masing-masing, dan semua simulasi (termasuk geser waktu dan "Putar cerita" di gerak parabola) harus tetap jalan.
5. Matikan server lokal lalu muat ulang sebagai uji offline yang lebih keras.
6. Ubah satu berkas (mis. satu kalimat di sebuah `manifest.ts`), jalankan `npm run build` lagi, muat ulang saat online, dan pastikan cache `physic-<hash lama>` terhapus dan muncul `physic-<hash baru>` (tidak perlu menaikkan nomor versi manual) (cache `assistant-web-llm-0.2.89` dan cache model `webllm/*` tetap ada).
7. Lighthouse atau panel Manifest: manifest valid dan bisa di-install.

- [ ] Selesai dan lolos (tanggal dan browser: ______________________)

## 3. Uji perangkat

- [ ] Satu ponsel nyata (Android dan/atau iOS 16.4+): buka lewat alamat web, pasang ke layar utama, uji offline.
- [ ] Lebar 375 px: satu kolom tanpa scroll horizontal. (Sudah dicek di panel browser pada 2026-11-26 untuk gravitasi dan gerak parabola: `scrollWidth` 375. Ulangi di perangkat nyata, termasuk rumus panjang di bagian penjelasan.)
- [ ] `prefers-reduced-motion` diaktifkan di sistem: "Putar cerita" tidak berjalan sendiri dan tidak ada animasi denyut; geser waktu tetap bekerja. (Sudah dicek lewat `ctx.reduceMotion`; ulangi dengan pengaturan sistem sungguhan.)
- [ ] Browser lama: pesan "Browser kamu belum didukung" tampil. (Sudah dicek dengan `isSupported({})`; ulangi di perangkat lama bila ada.)

## 4. Tabel nilai acuan fisika (pengganti unit test)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): buka server lokal, lalu di konsol browser pada halaman mana pun jalankan
`const m = await import('/core/physics/gravity.js'); const c = await import('/core/physics/constants.js');`
dan seterusnya. Nilai di bawah sudah diperiksa pada 2026-11-26.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| `gravitationalForce(1, 1, 1)` | tepat `G` (6,6743 × 10⁻¹¹) |
| `gravitationalForce(1, 1, 2)` | tepat `G / 4` |
| g di Bumi, Bulan, Mars, Jupiter (`GM/R²`) | 9,80; 1,62; 3,72; 24,78 m/s² |
| Kecepatan lepas Bumi (jari-jari ekuator) | ≈ 11.180 m/s |
| Kecepatan lepas ÷ kecepatan melingkar | 1,41421 (√2) |
| `fallenDistance(20, 9.8, 100)` | 20 (dijepit ke tinggi awal) |
| `orbitType` untuk v melingkar, 0,8×, kecepatan lepas | `lingkaran`, `elips`, `lepas` |
| Jarak, massa, atau angka tidak valid (0, negatif, NaN, Infinity) | melempar `RangeError` |
| Orbit lingkaran Bumi, 2000 langkah, 1 periode | jari-jari menyimpang < 0,1% (terukur 0,0005%) |
| **Dasar:** Bumi, 20 m | t = 2,02 s, kecepatan mendarat 19,8 m/s |
| **Dasar:** Bulan / Mars / Jupiter, 20 m | 4,96 s / 3,28 s / 1,27 s |
| **Dasar:** Bumi, 40 m | 2,86 s (= 2,02 × √2, bukan dua kali lipat) |
| **Menengah:** nilai awal (6, 6, 4) | F = 1,5 × 10²² N |
| **Menengah:** gandakan m₁ / gandakan r | F × 2 / F × 0,25 |
| **Menengah:** r = 1 / r = 10 (m₁ = m₂ = 6) | 2,4 × 10²³ N / 2,4 × 10²¹ N |
| **Lanjut:** nilai awal (6, 10, 6,3) | v melingkar 6,33 km/s; v lepas 8,95 km/s; e = 0,0089; T = 2,72 jam; jari-jari planet 6381 km |
| **Lanjut:** T²/a³ | sama dengan 4π²/(G·M) |
| **Lanjut:** gandakan jarak orbit lingkaran | T × 2,828 (= 2^1,5) |
| **Lanjut:** v₀ = 0 | menabrak permukaan di 6,38 × 10⁶ m, simulasi berhenti |
| **Lanjut:** v₀ = 9 atau 30 km/s | "Lepas dari gravitasi", simulasi berhenti |
| **Lanjut:** v₀ = 8,9 km/s | tetap terikat (elips), catatan di luar panggung |
| **Lanjut:** M = 100, r₀ = 8 | jarak awal dinaikkan ke 19.558 km (1,2 × 16.299 km) |

### 4b. Gerak parabola (diperiksa 2026-11-26)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const p = await import('/core/physics/projectile.js')` di konsol, dengan g Bumi 9,799 m/s² dan Bulan 1,623 m/s² dari `surfaceGravity`. `h₀` = 0 kecuali disebut.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Bumi, θ = 40°, v₀ = 20 m/s | T = 2,62 s; H = 8,43 m; R = 40,2 m |
| Bumi, v₀ = 20 m/s, θ = 45° | R = 40,8 m (jangkauan terjauh) |
| Bumi, θ = 30° dan 60° | R sama (35,35 m) |
| Bulan, θ = 40°, v₀ = 20 m/s | T = 15,84 s; H = 50,9 m; R = 243 m; terjauh pada 45° = 246,5 m |
| Jupiter, θ = 40°, v₀ = 20 m/s | T = 1,04 s; R = 15,9 m; layar menulis "pada 1×: diperlambat 1,9×" |
| Bumi, v₀ = 20 m/s, h₀ = 10 m | T = 3,25 s; H = 18,43 m; R = 49,82 m; θopt = 39,33°; Ropt = 49,83 m |
| Bumi, v₀ = 20 m/s, h₀ = 10 m | kecepatan mendarat 24,41 m/s (sama untuk semua sudut); sudut mendarat 51,13° untuk θ = 40° |
| h₀ = 0 | θopt = 45,00° dan selisih jangkauan 0 pada θ = 45° |
| `stateAt(…, t)` | t dijepit ke 0..T; `y` = 0 tepat di T; `trajectoryY` di x = R memberi 0 |
| Masukan tidak valid (v₀ ≤ 0, sudut 0 atau 90, g ≤ 0, h₀ < 0, NaN, Infinity) | melempar `RangeError` |
| Penggeser waktu | posisi bola dan kedua bayangan sama dengan rumus (selisih < 0,00001 piksel); nilai di luar 0–1 dijepit; menggeser saat berjalan menjeda dulu |
| Kecepatan putar 0,25× / 0,5× / 1× / 2× | waktu fisika per 600 ms nyata: 0,15 / 0,30 / 0,60 / 1,21 s |
| Tanda stroboscopic | selang 1, 2, atau 5 × 10ᵏ s; 9–14 tanda (termasuk tendangan) untuk T dari 0,03 sampai 40 s; jarak horizontal sama, jarak vertikal mengecil ke puncak lalu membesar |
| Skala panggung | satu skala seragam untuk lapangan dan kedua penggaris; sudut yang tergambar 39,94° untuk θ = 40°; semua lintasan dan lintasan bayangan di dalam lapangan pada 72 kombinasi ekstrem |
| "Putar cerita" | empat fase berurutan dengan keterangan (1 tendangan, 2 vertikal, 3 horizontal, 4 gabungan) dan sorotan yang sesuai; waktu terbang tetap 0 di fase 1 lalu 0 sampai T di fase 2–4; selesai di 100% |
| Penggeser waktu (aksesibilitas) | langkah tombol panah 0,5%; pembaca layar mendengar "50% dari putaran" |
| Panah kecepatan, v₀ = 5 m/s dan h₀ = 50 m | panjang panah vy tidak melebihi 36 px (skala memakai kecepatan terbesar saat mendarat) |
| Catatan hambatan udara | di Bulan: "hampir tanpa udara… mendekati kenyataan"; di benda lain: tendangan sungguhan jatuh lebih dekat, bisa jauh lebih dekat pada kecepatan tinggi |
| Ganti tingkat atau geser slider saat cerita berjalan | cerita berhenti, keterangan hilang, tepat satu timeline GSAP tersisa |
| Panah kecepatan (Menengah, Lanjut) | panjang vₓ tetap (27,6 px pada 40°/20 m/s); vy mengecil sampai 0 di puncak lalu berbalik |

### 4c. Fluida statis (diperiksa 2026-11-26)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const f = await import('/core/physics/fluid.js'); const c = await import('/core/physics/constants.js');` di konsol, serta `computeFloat`, `computePressure`, `computeCube` dari berkas adegan di `/modules/fluid-statics/scenes/`. g = 9,80665 m/s², P₀ = 101.325 Pa.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** air tawar (998,2), benda 600 kg/m³ | terapung, 60,1% tercelup; W = Fₐ = 47,07 N (kubus 8 liter) |
| **Dasar:** air tawar, benda 7870 kg/m³ | tenggelam; W = 617,4 N; Fₐ = 78,31 N; N = 539,1 N |
| **Dasar:** raksa, benda 7870 kg/m³ | terapung, 58,1% tercelup (besi terapung di raksa) |
| **Dasar:** air tawar, benda 1000 kg/m³ | melayang (selisih 0,18% < 0,5%) |
| **Dasar:** air laut (1025), benda 917 kg/m³ | terapung, 89,5% tercelup |
| **Menengah:** air tawar, h = 4 m, F = 200 N | piston 20,00 kPa; ρ g h = 39,16 kPa; P = 160,48 kPa |
| **Menengah:** air tawar, h = 10 m, F = 0 | ρ g h = 97,89 kPa (kira-kira satu atmosfer); P = 199,21 kPa |
| **Menengah:** raksa, h = 1 m, F = 0 | ρ g h = 132,84 kPa |
| **Menengah:** F = 1000 N | piston 100 kPa di semua kedalaman |
| **Lanjut:** air tawar, ρ benda 600, L = 30 cm, h = 0,5 m | Fₐ = 264,30 N = ρ g L³; W = 158,87 N; a = +6,51 m/s² ke atas; akhirnya terapung |
| **Lanjut:** ubah h (0 sampai 1 m) atau ρ benda | Fₐ tetap 264,30 N (tidak bergantung kedalaman) |
| **Lanjut:** ρ benda 240 / 7870 di air tawar | a = +30,98 / −8,56 m/s², sama untuk L = 10 dan 50 cm |
| Selisih gaya sisi bawah dan atas | sama dengan ρ g V (selisih < 10⁻⁹ N) |
| Masukan tidak valid (ρ ≤ 0, h < 0, luas ≤ 0, NaN, Infinity) | melempar `RangeError` |
| Teks asisten | pertanyaan "kenapa benda terapung" dan "hukum Pascal" menemukan bagian fluida statis; "siapa presiden pertama Indonesia" tidak menemukan materi |

### 4d. Fluida dinamis (diperiksa 2026-11-26)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const f = await import('/core/physics/flow.js')` di konsol, serta `computeContinuity`, `computeBernoulli`, `computeJet` dari berkas adegan di `/modules/fluid-dynamics/scenes/`. g = 9,80665 m/s², P₀ = 101.325 Pa, air tawar 998,2 kg/m³, diameter bagian lebar 10 cm.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** v₁ = 1,0 m/s, d₂ = 5 cm | A₁ = 78,5 cm²; A₂ = 19,6 cm²; Q = 7,85 L/s; v₂ = 4,00 m/s |
| **Dasar:** d₂ = 10 cm | v₂ = v₁ (tidak ada penyempitan) |
| **Dasar:** d₂ = 4 cm | v₂ = 6,25 × v₁ (perbandingan luas 6,25) |
| Titik air, 0,01 s, v₁ = 1 m/s, d₂ = 5 cm | di bagian lebar 1,00 m/s; di bagian sempit 4,00 m/s (selisih akibat pembulatan piksel < 25%, tepat bila diukur 1 s) |
| **Menengah:** air tawar, v₁ = 1, d₂ = 5, tekanan ukur 100 kPa | v₂ = 4,00 m/s; P₁ = 201,325 kPa; P₂ = 193,839 kPa (selisih 7,487 kPa); P + ½ρv² = 201,824 kPa di kedua bagian |
| **Menengah:** d₂ = 10 cm | P₂ = P₁ |
| **Menengah:** air tawar, v₁ = 2, d₂ = 4, tekanan ukur 0 | v₂ = 12,5 m/s; P₂ = 25,34 kPa (masih valid) |
| **Menengah:** raksa, v₁ = 2, d₂ = 4 cm, tekanan ukur 100 kPa | P₂ < 0: batang oranye penuh, tulisan "P ≤ 0: model gagal", catatan kavitasi, tidak ada angka tekanan negatif pada batang |
| **Lanjut:** H = 1,0 m, lubang 25% (h = 0,25 m) | v = 2,214 m/s; t = 0,391 s; R = 0,866 m |
| **Lanjut:** lubang 75% | R = 0,866 m (sama dengan 25%); v = 3,835 m/s |
| **Lanjut:** lubang 50% | R = H = 1,00 m (terjauh) |
| **Lanjut:** H = 2,0 m, lubang 30% | v = 3,43 m/s; R = 1,83 m |
| **Lanjut:** ganti cairan (air, air laut, minyak, raksa) | v dan R tidak berubah |
| Tetes pancaran (0,1 s setelah keluar, H = 1,0 m, 25%) | x = 22,1 px dari lubang; turun 4,9 px, sama dengan v·t dan ½ g t² pada 100 px/m |
| Semua tetes setelah 200 langkah | tetap di dalam lintasan parabola dan tidak melewati lantai |
| Masukan tidak valid (diameter ≤ 0, kedalaman ≥ tinggi, NaN, Infinity) | melempar `RangeError` |
| Teks asisten | "persamaan kontinuitas", "Bernoulli", dan "Torricelli" menemukan bagian fluida dinamis |

### 4e. Hukum Newton (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const n = await import('/core/physics/newton.js')` di konsol, serta `computePush`, `computeFriction`, `computeAtwood` dari berkas adegan di `/modules/newton/scenes/`. g = 9,80665 m/s².

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** F = 10 N, m = 2 kg, v₀ = 0 | a = 5,00 m/s²; setelah 1,00 s: v = 5,00 m/s, s = 2,50 m; mencapai ujung lintasan 5 m pada t = 1,41 s (v = 7,07 m/s) |
| **Dasar:** F = 0, v₀ = 2 m/s | a = 0; setelah 1 s v = 2,00 m/s dan s = 2,00 m; tangan tidak digambar (tidak ada kontak) |
| **Dasar:** F = 0, v₀ = 0 | balok tetap diam; tidak berakhir sendiri |
| **Dasar:** panah F pada balok dan F′ pada tangan | sama panjang untuk setiap F |
| **Menengah:** m = 5, θ = 20°, F = 20, μs = 0,5, μk = 0,35 | W = 49,03 N; W∥ = 16,77 N; N = 46,08 N; μs N = 23,04 N; diam, gesekan statis 3,23 N ke bawah lereng |
| **Menengah:** sama, F = 60 N | meluncur naik; gesekan kinetis 16,13 N; ΣF = 27,10 N; a = 5,42 m/s²; mencapai batas 3,5 m |
| **Menengah:** F = 0, θ = 40° | meluncur turun, a = −3,67 m/s² (tan 40° = 0,84 > μs = 0,5) |
| **Menengah:** F = 0, θ = 20° | diam (tan 20° = 0,36 < 0,5) |
| **Menengah:** μs = 0,3, μk = 0,5, θ = 30°, F = 0 | catatan "dihitung dengan μk = μs"; a = −2,36 m/s² |
| **Lanjut:** m₁ = 4, m₂ = 2, μ = 0,2 | a = 1,96 m/s²; T = 15,69 N (= m₂(g − a) = m₁(a + μg)); gesekan 7,85 N |
| **Lanjut:** μ = 0,6 | diam; T = f = 19,61 N (= m₂ g) |
| **Lanjut:** μ = 0, m₁ = m₂ = 3 | a = g/2 = 4,90 m/s²; T = m₁ m₂ g/(m₁ + m₂) = 14,71 N |
| Masukan tidak valid (massa ≤ 0, μ < 0, sudut ≥ 90°, NaN, Infinity) | melempar `RangeError` |

### 4f. Kerja dan energi (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const e = await import('/core/physics/energy.js')` di konsol, serta `computeSlide`, `computeWork`, `computeSpring` dari berkas adegan di `/modules/energy/scenes/`. g = 9,80665 m/s².

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** m = 2 kg, h = 5 m | E = 98,07 J; panjang lintasan 10 m; a = 4,90 m/s²; sampai di dasar pada t = 2,02 s dengan v = 9,90 m/s |
| **Dasar:** setelah 1,00 s | h = 3,77 m; Ep = 74,02 J; Ek = 24,04 J; v = 4,90 m/s; Ep + Ek = 98,07 J |
| **Dasar:** massa 1 dan 10 kg, h = 5 m | kecepatan di dasar sama (9,90 m/s) |
| **Dasar:** h = 10 m | v di dasar = 14,01 m/s (= 9,90 × √2) |
| `kineticEnergy(2, 5)` | 25 J |
| **Menengah:** m = 5, F = 30 N, θ = 30°, μ = 0,2, jarak 4 m | N = 34,03 N; f = 6,81 N; W_F = 103,92 J; W_f = −27,23 J; W_total = 76,70 J; v = 5,54 m/s (= √(2 · 76,70 / 5)); selama berjalan W_F + W_f = ΔEk setiap saat |
| **Menengah:** m = 5, F = 10 N, θ = 0°, μ = 0,5 | balok diam; kerja 0 J; catatan: gesekan statis 10,00 N (= F cos θ) dan gesekan maksimum μ N = 24,52 N; jam tidak berjalan sendiri |
| **Menengah:** m = 2, F = 60 N, θ = 60° | F sin θ ≥ m g: tulisan "balok terangkat, model tidak berlaku"; gaya normal tertulis "0 (balok terangkat)", bukan angka negatif |
| Nol negatif | tidak ada "-0,00" di layar (misalnya kerja gesekan saat μ = 0, atau kecepatan pegas di t = 0) |
| **Lanjut:** k = 50 N/m, m = 2 kg, A = 0,30 m | ω = 5 rad/s; T = 1,257 s; f = 0,80 Hz; E = 2,25 J; v_maks = 1,50 m/s |
| **Lanjut:** t = T/4 | x = 0; v = −1,50 m/s; Ep = 0; Ek = 2,25 J |
| **Lanjut:** x = 0,15 m (A/2) | Ep = 0,5625 J; Ek = 1,6875 J; |v| = 1,30 m/s |
| **Lanjut:** gandakan A / gandakan m / naikkan k empat kali | E × 4 / T × 1,414 / T × 0,5 |
| Masukan tidak valid (massa ≤ 0, k ≤ 0, sudut di luar rentang, NaN, Infinity) | melempar `RangeError` |

### 4g. Gelombang (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const w = await import('/core/physics/waves.js')` di konsol, serta `computeTravelling`, `computeSuperposition`, `computeDoubleSlit` dari berkas adegan di `/modules/waves/scenes/`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** λ = 2,0 m, f = 1,0 Hz | v = 2,00 m/s; T = 1,00 s; k = π rad/m; ω = 2π rad/s |
| **Dasar:** puncak pertama pada t = 0,95 s | di x = λ ((0,25 + f t) mod 1) = 0,40 m |
| **Dasar:** titik kuning | hanya bergerak vertikal pada x tetap (3 m); puncak (garis putus) bergerak ke kanan |
| **Menengah:** A₁ = A₂ = 0,5, φ = 90° | A = 0,71 m (= 2 · 0,5 · cos 45°); "interferensi sebagian" |
| **Menengah:** φ = 0° / 180° / 360°, A₁ = A₂ = 0,5 | A = 1,00 m konstruktif / 0 m destruktif ("saling meniadakan") / 1,00 m konstruktif |
| **Menengah:** A₁ = 0,8, A₂ = 0,3, φ = 180° | A = 0,50 m (= \|A₁ − A₂\|) |
| **Menengah:** gelombang atas setelah φ = 180° | kedua gelombang di atas tetap berjalan; hanya gelombang putih yang datar |
| **Lanjut:** λ = 550 nm, d = 0,20 mm, a = 0,05 mm, L = 2,0 m | Δy = 5,5 mm; minimum difraksi pertama 22,0 mm; lebar pusat difraksi 44,0 mm; d/a = 4; pita ke-4 hilang (I/I₀ ≈ 4 × 10⁻⁹ di y = 22 mm) |
| **Lanjut:** I/I₀ di y = 0, Δy, 2Δy, 3Δy (nilai awal) | 1,000; 0,811; 0,405; 0,090 (= sinc²(π/4), sinc²(π/2), sinc²(3π/4)) |
| **Lanjut:** a = 0,06 mm | tidak ada pita hilang di dalam layar (d/a = 3,33; pita ke-10 jatuh di luar ±30 mm) |
| **Lanjut:** d = 0,25 mm, a = 0,10 mm | d/a = 2,5; pita ke-5 hilang bila terlihat di dalam layar |
| **Lanjut:** λ = 400 nm, d = 0,50 mm, L = 1,0 m | Δy = 0,8 mm; pola halus dan merata (tidak bergerigi) |
| **Lanjut:** λ = 450 nm, d = 0,30 mm, L = 2,0 m | Δy = 3,0 mm; pita biru |
| **Lanjut:** gandakan d / naikkan λ dari 400 ke 700 nm | Δy menjadi setengah / Δy naik 1,75 kali |
| Masukan tidak valid (λ ≤ 0, d ≤ 0, NaN, Infinity) | melempar `RangeError` |

### 4h. Listrik statis (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const e = await import('/core/physics/electric.js')` di konsol, serta `computeCoulomb`, `computeField`, `computeBeam`, `positionAt` dari berkas adegan di `/modules/electrostatics/scenes/`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** q₁ = +5 µC, q₂ = −2 µC, r = 0,50 m | F = 0,3595 N (0,36 N), tarik-menarik; panah menuju satu sama lain |
| **Dasar:** r menjadi 1,00 m | F = 0,0899 N (seperempat) |
| **Dasar:** q₁ = −5 µC, q₂ = −2 µC | besar F sama, tolak-menolak; panah menjauh |
| **Dasar:** q₁ = 0 | F = 0 N, "Tidak ada gaya", tanpa panah |
| **Dasar:** q₁ = q₂ = 10 µC, r = 0,10 m | F = 89,9 N (gaya terbesar yang mungkin) |
| **Menengah:** q₁ = +4, q₂ = −4 µC, P = (0 ; 1,0) m | r₁ = r₂ = 1,41 m; E₁ = E₂ = 1,80 × 10⁴ N/C; Eₓ = 2,54 × 10⁴ N/C; E_y = 0; E = 2,54 × 10⁴ N/C ke kanan (0°) |
| **Menengah:** q₁ = q₂ = +4 µC, P = (0 ; 0) | E = 0 (kedua medan 3,6 × 10⁴ N/C saling meniadakan); arah "–"; catatan menyebut jumlah nol |
| **Menengah:** P = (±1,0 ; 0) dengan muatan tidak nol di sana | catatan "Titik P berimpit dengan sebuah muatan"; tanpa anak panah di P; tidak ada galat |
| **Menengah:** P = (±1,0 ; 0) dengan muatan nol di sana | medan dihitung dari muatan lain; tidak ada galat |
| **Menengah:** panjang panah E₁, E₂, E | satu skala; ujung E jatuh di sudut jajaran genjang (garis putus) |
| **Lanjut:** elektron, V = 800 V, V_d = +40 V | Ek = 800 eV = 1,28 × 10⁻¹⁶ J; v = 1,68 × 10⁷ m/s; v/c = 0,056; E = 2000 V/m; a = 3,52 × 10¹⁴ m/s²; t di pelat = 2,38 ns; y = +1,00 mm; tan θ = 0,050; Y = +6,00 mm; waktu total 10,7 ns; diperlambat ≈ 3,7 × 10⁸ kali |
| **Lanjut:** proton, V = 800 V, V_d = +40 V | v = 3,91 × 10⁵ m/s (≈ 42,9 kali lebih lambat dari elektron); Y = −6,00 mm (arah berlawanan, besar sama); waktu total 460 ns |
| **Lanjut:** V_d = 0 | lintasan lurus; Y = 0; catatan "tidak ada medan" |
| **Lanjut:** V = 400 V, V_d = ±100 V | besar Y = 30 mm (simpangan terbesar, 63 px); y keluar pelat 5,0 mm, tidak menabrak pelat (setengah jarak pelat 10 mm) |
| **Lanjut:** V = 2000 V, V_d = ±100 V | besar Y = 6,0 mm; v/c = 0,088 untuk elektron |
| **Lanjut:** posisi titik di layar setelah animasi selesai | tepat di y = 150 − Y · 2100 px; garis putus berakhir di titik yang sama |
| Masukan tidak valid (r ≤ 0, NaN, muatan nol pada partikel, tegangan pemercepat ≤ 0) | melempar `RangeError` |

### 4i. Fisika kuantum awal (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const q = await import('/core/physics/quantum.js')` di konsol, serta `computePhotoelectric`, `computeHydrogen`, `computeMatterWave`, `sampleArrivals` dari berkas adegan di `/modules/quantum/scenes/`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** natrium, λ = 400 nm, intensitas 60% | E = 3,10 eV; φ = 2,36 eV; Ek maks = 0,74 eV; V₀ = 0,74 V; v maks = 5,10 × 10⁵ m/s; f = 7,49 × 10¹⁴ Hz; f₀ = 5,71 × 10¹⁴ Hz; λ₀ = 525 nm; 3 foton dan 3 elektron digambar |
| **Dasar:** natrium, λ = 500 nm | E = 2,48 eV; Ek maks = 0,12 eV |
| **Dasar:** natrium, λ = 600 nm | E = 2,07 eV < φ; "Tidak ada elektron terlepas"; penanda grafik di sumbu (merah) |
| **Dasar:** seng, λ = 400 nm, intensitas 100% | tidak ada elektron (λ₀ = 286 nm) walau 5 foton digambar |
| **Dasar:** cesium, λ = 200 nm | E = 6,20 eV; Ek maks = 4,06 eV (titik tertinggi grafik; warna foton penanda ultraungu, catatan menyebut tidak tampak) |
| **Dasar:** ubah intensitas 20% → 40% → 100% | jumlah foton dan elektron 1 → 2 → 5 (satu per 20%); panjang panah elektron dan Ek maks tidak berubah |
| **Dasar:** garis grafik | lurus, berpotongan sumbu di f₀, kemiringan h / e = 4,136 × 10⁻¹⁵ eV·s (0,4136 eV per 10¹⁴ Hz) |
| **Menengah:** n = 3 → 2 | E = 1,89 eV; λ = 656,5 nm (vakum); merah; deret Balmer; f = 4,57 × 10¹⁴ Hz; pemancaran |
| **Menengah:** n = 4, 5, 6, 7 → 2 | λ = 486,3; 434,2; 410,3; 397,1 nm (semua tampak; garis penanda pada strip jatuh di tanda Balmer) |
| **Menengah:** n = 2 → 1 | E = 10,20 eV; λ = 121,6 nm; deret Lyman; ultraungu (tidak ada garis pada strip, catatan menyebut tidak tampak) |
| **Menengah:** n = 4 → 3 / 5 → 4 / 6 → 5 | 1876 / 4052 / 7460 nm (Paschen, Brackett, Pfund; inframerah; E = 0,66 eV untuk 4 → 3) |
| **Menengah:** n = 2 → 3 (serapan) | foton 1,89 eV, 656,5 nm diserap; panah ke atas, foton menuju atom |
| **Menengah:** n = 7 → 6 / 5 → 4 | panah tetap terlihat (panjang minimal), label tingkat tidak saling tumpang dan label "n = ∞" disembunyikan |
| **Menengah:** n awal = n akhir | "Tidak ada loncatan"; tanpa panah dan foton |
| **Menengah:** energi tingkat | E₁ = −13,60; E₂ = −3,40; E₃ = −1,51; E₄ = −0,85; E₅ = −0,54; E₆ = −0,38; E₇ = −0,28 eV |
| **Lanjut:** V = 5000 V, d = 1,0 µm, L = 0,50 m | p = 3,82 × 10⁻²³ kg·m/s; λ = 17,34 pm; v = 4,19 × 10⁷ m/s (0,140 c); Δy = 8,67 µm; 3000 elektron selesai dalam 8 detik layar |
| **Lanjut:** V = 1000 V, d = 0,5 µm, L = 0,6 m | λ = 38,78 pm; Δy = 46,5 µm; catatan menyebut hanya sedikit pita dalam jendela ±30 µm |
| **Lanjut:** V = 10.000 V, d = 1,5 µm, L = 0,2 m | λ = 12,26 pm; Δy = 1,64 µm (pita paling rapat) |
| **Lanjut:** pertengahan jalan (1500 elektron) | batang histogram sekitar setengah tinggi kurva putus; seluruhnya bergerak menuju kurva |
| **Lanjut:** ulangi dengan pengaturan yang sama | titik dan histogram persis sama (benih tetap) |
| **Lanjut:** koreksi relativistik | pada 10.000 V λ nonrelativistik sekitar 0,5% lebih besar daripada relativistik (dinyatakan di teks) |
| Masukan tidak valid (λ ≤ 0, n bukan bilangan bulat ≥ 1, momentum ≤ 0, muatan nol) | melempar `RangeError` |

### 4j. Medan magnet dan induksi (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const m = await import('/core/physics/magnetism.js')` di konsol, serta `computeLorentz`, `computeGenerator`, `computeRod` dari berkas adegan di `/modules/magnetism/scenes/`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** elektron, v = 4,0 × 10⁶ m/s, B = 3,0 mT | r = 7,58 mm; T = 11,91 ns; f = 84,0 MHz; ω = 5,28 × 10⁸ rad/s; F = 1,92 × 10⁻¹⁵ N; Ek = 45,5 eV; searah jarum jam; gaya menuju pusat, v menyinggung lingkaran |
| **Dasar:** positron, nilai yang sama | r dan T sama; berlawanan arah jarum jam |
| **Dasar:** v = 2, B = 6 / v = 6, B = 2 | r = 1,90 mm, T = 5,95 ns / r = 17,06 mm, T = 17,86 ns (lingkaran terkecil dan terbesar, 5 px per mm) |
| **Dasar:** gandakan v / gandakan B | r menjadi 2 kali dan T tetap / r dan T menjadi setengah |
| **Dasar:** kecepatan putar titik di layar | satu putaran layar = T × 2 × 10⁸ (11,91 ns → 2,4 detik) |
| **Menengah:** N = 50, B = 0,5 T, f = 1,0 Hz | ω = 6,28 rad/s; N B A = 0,50 Wb; ε maks = 3,14 V; ε ef = 2,22 V; T = 1,00 s |
| **Menengah:** t = 0 / 0,25 / 0,5 s | θ = 0°: N Φ = +0,50 Wb, ε = 0; θ = 90°: N Φ = 0, ε = +3,14 V; θ = 180°: N Φ = −0,50 Wb, ε = 0 |
| **Menengah:** N = 200, B = 1,0, f = 2,0 Hz | ε maks = 50,27 V (nilai terbesar) |
| **Menengah:** kumparan dan panah n | garis kumparan selalu tegak lurus n; n berlawanan arah jarum jam dari arah B pada θ bertambah |
| **Lanjut:** B = 1,0, R = 1,0, F = 2,0 | v_t = 2,00 m/s; τ = 1,00 s |
| **Lanjut:** t = 1,0 s (default) | v = 1,26 m/s (63,2% v_t); ε = 1,26 V; I = 1,26 A; F_m = 1,26 N; titik grafik jatuh pada penanda τ |
| **Lanjut:** t = 5 s (default) | v = 1,99 m/s; x = 8,01 m; W = 16,03 J; Ek = 1,97 J; panas = 14,05 J (sama dengan integral numerik ∫ I² R dt); I² R = 3,95 W |
| **Lanjut:** B = 0,5, R = 2,0, F = 4,0 | v_t = 32,0 m/s; τ = 8,0 s (penanda τ tidak muncul); v(5 s) = 14,87 m/s |
| **Lanjut:** B = 2,0, R = 0,5, F = 1,0 | v_t = 0,125 m/s; τ = 0,125 s |
| **Lanjut:** gandakan R / gandakan B | v_t dan τ menjadi 2 kali (R) / v_t dan τ menjadi seperempat (B) |
| **Lanjut:** arah arus | berlawanan arah jarum jam: ke atas pada batang, ke kiri di rel atas, ke bawah melalui R |
| Masukan tidak valid (nilai ≤ 0, muatan nol, t < 0) | melempar `RangeError` |

### 4k. Bunyi dan gelombang berdiri (diperiksa 2026-11-27)

Cara menjalankan (cara lama, hanya untuk cabang `main` yang vanilla; di versi Next.js atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung): `const s = await import('/core/physics/sound.js')` di konsol, serta `computeLongitudinal`, `computeString`, `computePipe`, `nodePositions` dari berkas adegan di `/modules/sound/scenes/`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** suhu 0 / 20 / 40 °C | v = 331,30 / 343,21 / 354,73 m/s |
| **Dasar:** f = 440 Hz, 20 °C | λ = 0,780 m (3 desimal di layar); periode 2,27 ms; k = 8,06 rad/m |
| **Dasar:** f = 100 / 1000 Hz, 20 °C | λ = 3,43 m / 0,343 m; tanda C dan R muncul pada 100 Hz dan hilang di bawah λ sekitar 0,62 m (56 px) |
| **Dasar:** C dan R | C di tempat garis lapisan paling rapat, R di tempat paling renggang; keduanya berjalan ke kanan dengan kecepatan v × 90 px/m ÷ 200 |
| **Dasar:** lapisan kuning | hanya bergetar maju mundur di sekitar tempatnya |
| **Dasar:** ubah suhu | kecepatan rambat pola berubah, periode tidak |
| **Menengah:** L = 0,65 m, F = 80 N, μ = 0,5 g/m, n = 2 | v = 400,0 m/s; f₁ = 307,7 Hz; f₂ = 615,4 Hz; λ = 0,65 m; 3 simpul dan 2 perut; enam harmonik: 308; 615; 923; 1.231; 1.538; 1.846 Hz |
| **Menengah:** n = 1 / n = 6 | 2 simpul, 1 perut / 7 simpul, 6 perut; bracket λ/2 = L / n |
| **Menengah:** rentang | f₁ terkecil 100 Hz (L = 1,0 m, F = 40 N, μ = 1,0 g/m) dan f₆ terbesar 3286 Hz (L = 0,5 m, F = 120 N, μ = 0,4 g/m) |
| **Menengah:** gandakan F / gandakan μ | v naik √2 kali / v turun √2 kali (bukan 2 kali) |
| **Lanjut:** tertutup, L = 0,50 m, 20 °C, mode 1 | f = 171,6 Hz (harmonik ke-1); λ = 2,00 m; satu simpul (ujung tertutup) dan satu perut (ujung terbuka) |
| **Lanjut:** tertutup, mode 2 | harmonik ke-3: f = 514,8 Hz; λ = 0,667 m; simpul di s = 0 dan 2/3, perut di s = 1/3 dan 1 |
| **Lanjut:** deret tertutup (L = 0,5, 20 °C) | 171,6; 514,8; 858,0; 1201,3 Hz (harmonik ganjil) |
| **Lanjut:** terbuka, L = 0,50 m, 20 °C | 343,2; 686,4; 1029,6; 1372,9 Hz; perut simpangan di kedua ujung (s = 0, 1/2, 1 untuk n = 2) |
| **Lanjut:** tertutup L = 0,50 m, 0 °C / 40 °C | nada dasar 165,7 Hz / 177,4 Hz |
| **Lanjut:** profil tekanan | kebalikan simpangan: perut tekanan di simpul simpangan (ujung tertutup), simpul tekanan di ujung terbuka |
| **Lanjut:** frekuensi tertinggi dalam rentang | 3547 Hz (terbuka, L = 0,2 m, mode 4, 40 °C; pada 0 °C 3313 Hz): layar 7,1 putaran per detik, masih terbaca |
| Masukan tidak valid (v ≤ 0, f ≤ 0, n < 1 atau bukan bulat, jenis pipa salah, suhu ≤ −273,15 °C) | melempar `RangeError` |

### 4l. Momentum dan tumbukan (dibuat 2026-12-04)

Cara memeriksa: atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung. Fungsi hitung ada di `src/core/physics/momentum.ts` (`collide1D`, `collide2D`, `wallBounce`); adegan mengekspor `computeCollision`, `computeBilliard`, `computeBounce`. Sudut Menengah diukur dari arah gerak awal bola 1 (positif ke atas, negatif ke bawah); sudut Lanjut diukur dari garis tegak lurus lantai.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** menyatu, m₁ = 2, v₁ = 4, m₂ = 3, v₂ = 0 (default) | v′ = 1,60 m/s untuk keduanya; p = 8,00 sebelum dan sesudah; Ek 16,00 J → 6,40 J; hilang 9,60 J |
| **Dasar:** memantul, nilai yang sama | v₁′ = −0,80 m/s, v₂′ = 3,20 m/s; p = 8,00; Ek 16,00 J → 16,00 J; hilang 0 |
| **Dasar:** memantul, m₁ = m₂ = 2, v₂ = 0 | v₁′ = 0, v₂′ = 4,00 m/s (kecepatan bertukar) |
| **Dasar:** memantul, m₁ = 0,5, m₂ = 5, v₁ = 6, v₂ = 0 | v₁′ = −4,91 m/s (terpantul balik), v₂′ = 1,09 m/s |
| **Dasar:** memantul, m₁ = 5, m₂ = 0,5, v₁ = 6, v₂ = 0 | v₁′ = 4,91 m/s, v₂′ = 10,91 m/s; adegan berhenti saat salah satu benda hampir keluar layar |
| **Dasar:** menyatu, m₁ = 2, v₁ = 4, m₂ = 3, v₂ = −2 | v′ = 0,40 m/s; p = 2,00; hilang 21,60 J |
| **Dasar:** menyatu, m₁ = 0,5, v₁ = 6, m₂ = 5, v₂ = −4 | p = −17,00 kg·m/s; v′ = −3,09 m/s; batang momentum total di kiri nol; hilang 22,73 J |
| **Dasar:** batang | momentum tiap benda dijajarkan ujung ke ujung; garis tebal "sebelum" dan "sesudah" di tempat yang sama; batang "sesudah" pudar sebelum tumbukan; batang hijau sesudah lebih pendek dari garis putus hanya bila energi hilang |
| **Menengah:** m₁ = m₂ = 2, v = 4, φ = 30°, e = 1 (default) | bola 1: 2,00 m/s pada 60,0° ke bawah; bola 2: 3,46 m/s pada 30,0° ke atas; sudut antara kedua bola 90,0°; p = (8,00 ; 0,00) sebelum dan sesudah; Ek 16,00 J → 16,00 J |
| **Menengah:** m₁ = 2, m₂ = 3, v = 4, φ = 30°, e = 0,5 | bola 1: 2,03 m/s pada 50,2° ke bawah; bola 2: 2,08 m/s pada 30,0° ke atas; sudut antara kedua bola 80,2°; p sesudah = (8,00 ; 0,00); hilang 5,40 J |
| **Menengah:** m₁ = m₂ = 2, φ = 30°, e = 0 | bola 1: 2,65 m/s pada 19,1° ke bawah; bola 2: 1,73 m/s pada 30,0° ke atas; sudut antara 49,1°; hilang 6,00 J |
| **Menengah:** m₁ = 0,5, m₂ = 4, v = 4, φ = 30°, e = 1 | bola 1: 3,36 m/s pada 113,4° ke bawah (terpantul ke belakang); bola 2: 0,77 m/s pada 30,0°; sudut antara 143,4° (lebih dari 90°) |
| **Menengah:** m₁ = 4, m₂ = 0,5, v = 4, φ = 30°, e = 1 | bola 1: 3,36 m/s pada 6,6° ke bawah; bola 2: 6,16 m/s pada 30,0°; sudut antara 36,6° (kurang dari 90°) |
| **Menengah:** m₁ = m₂ = 2, φ = 80°, e = 1 | bola 1: 3,94 m/s pada 10,0° ke bawah; bola 2: 0,69 m/s pada 80,0°; sudut antara 90,0° |
| **Menengah:** m₁ = m₂ = 2, φ = 0°, e = 1 | bola 1 berhenti (arah "diam", tanpa garis arah); bola 2: 4,00 m/s pada 0° (lurus); sudut antara kedua bola "–" |
| **Menengah:** m₁ = 2, m₂ = 3, φ = 0°, e = 1 | bola 1: 0,80 m/s berbalik arah (180°); bola 2: 3,20 m/s; sama dengan tumbukan satu garis di Dasar |
| **Menengah:** semua kombinasi | p sesudah = p sebelum (selisih di bawah 10⁻¹⁴); Ek tidak pernah naik; Ek tetap bila e = 1 |
| **Menengah:** garis dan busur | garis arah pudar sebelum tumbukan dan tegas sesudahnya; busur biru di bola 1 sebesar θ₁, busur oranye di bola 2 sebesar φ; bola 2 bergerak tepat sepanjang garis pusat |
| **Lanjut:** m = 0,5, v = 15, θ = 40°, e = 0,8, Δt = 8 ms (default) | θ′ = 46,4°; v′ = 13,32 m/s; J = 10,34 kg·m/s; F̄ = 1.293 N; F_maks = 2.031 N; 263,6 g; Ek 56,25 J → 44,37 J; hilang 11,88 J |
| **Lanjut:** e = 1, nilai lain default | θ′ = 40,0° (sama dengan θ); v′ = 15,00 m/s; J = 11,49; hilang 0 |
| **Lanjut:** e = 0, nilai lain default | θ′ = 90° ("meluncur sepanjang lantai"); v′ = 9,64 m/s (komponen sejajar tetap); J = 5,75; hilang 33,01 J |
| **Lanjut:** θ = 0°, e = 1 | θ′ = 0°; J = 15,00 kg·m/s = 2 m v; v′ = 15,00 m/s |
| **Lanjut:** θ = 0°, e = 0 | bola berhenti (θ′ "berhenti"); J = 7,50 = m v; hilang seluruh Ek 56,25 J |
| **Lanjut:** θ = 80°, e = 0,8 | θ′ = 82,0°; J = 2,34; hilang 0,61 J |
| **Lanjut:** Δt = 2 ms / 30 ms, lainnya default | J tetap 10,34; F̄ = 5.171 N / 345 N; F_maks = 8.122 N / 541 N |
| **Lanjut:** m = 1, v = 30, θ = 0°, e = 1, Δt = 2 ms | J = 60,00; F̄ = 30.000 N; F_maks = 47.124 N; teks di samping grafik masih muat |
| **Lanjut:** grafik | bentuk setengah sinus selalu sama; garis putus putih di tinggi 2/π dari puncak; luas kuning bertambah selama bola gepeng dan penuh sesudahnya; bola gepeng sekitar 0,25 detik layar |
| Masukan tidak valid (massa ≤ 0, kelajuan ≤ 0 atau bukan angka, v₁ ≤ v₂, e di luar 0 sampai 1, sudut di luar 0 sampai kurang dari 90°, Δt ≤ 0) | melempar `RangeError` |
### 4m. Kalor dan termodinamika (diperiksa 2026-12-10)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung. Fungsi hitung murni ada di `src/core/physics/thermo.ts` (`heatingCurve`, `heatingState`, `calorimetry`, `gasProcess`) dan dibungkus `computeHeating`, `computeCalorimeter`, `computeGas` di berkas adegan.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** m = 0,5 kg, −20 → 120 °C | tahap: es 21,0 kJ; melebur 167,0 kJ; air 209,3 kJ; mendidih 1130,0 kJ; uap 20,1 kJ; total 1547,4 kJ |
| **Dasar:** kalor jenis dan laten | 2100 / 4186 / 2010 J/(kg·K); 334 / 2260 kJ/kg; kalor uap ÷ kalor lebur = 6,77 |
| **Dasar:** suhu akhir 100 °C (m = 1 kg, −30 °C) | tiga tahap (es, melebur, air); berhenti di 100 °C sebelum mendidih; total 815,6 kJ |
| **Dasar:** suhu akhir 10 sampai 90 °C | tahap mendidih dan uap tidak ada; daftar hanya memuat tahap yang dilalui |
| **Dasar:** grafik | bagian datar tepat di 0 °C dan 100 °C; suhu tidak pernah turun; ujung grafik = suhu akhir |
| **Dasar:** ubah massa | semua kalor tahap sebanding dengan m |
| **Menengah:** aluminium 0,5 kg 150 °C, air 0,5 kg 20 °C | C₁ = 450 J/K; C₂ = 2093 J/K; T_f = 43,0 °C; Q = 48,15 kJ; τ = 18,5 s |
| **Menengah:** besi / tembaga (data sama) | T_f = 32,62 / 30,95 °C; Q = 26,41 / 22,92 kJ |
| **Menengah:** batang kalor | kalor dilepas logam (m₁c₁ΔT₁) dan kalor diterima air (m₂c₂ΔT₂) dihitung terpisah dan sama panjang sepanjang simulasi; keduanya penuh di akhir (= Q) |
| **Menengah:** suhu akhir | selalu di antara T₂ dan T₁ dan tidak sama dengan rata-rata suhu awal (85 °C pada contoh di atas) |
| **Menengah:** kurva | dua kurva bertemu di T_f (di akhir simulasi nilai tepat T_f); suhu air dan logam saling mendekat secara eksponensial; waktu dipercepat (ditulis di layar) |
| **Lanjut:** isotermal, 1 mol monoatomik, 300 K, 20 L, r = 2,0 | P₁ = 124,7 kPa; P₂ = 62,4 kPa; W = Q = 1,73 kJ; ΔU = 0 |
| **Lanjut:** isobarik (data sama) | T₂ = 600 K; W = 2,49 kJ; ΔU = 3,74 kJ; Q = 6,24 kJ |
| **Lanjut:** isokhorik (data sama, r = 2,0 menggandakan tekanan) | P₂ = 249,4 kPa; T₂ = 600 K; W = 0; ΔU = Q = 3,74 kJ |
| **Lanjut:** adiabatik (data sama) | P₂ = 39,3 kPa; T₂ = 189,0 K; W = 1,38 kJ; ΔU = −1,38 kJ; Q = 0 |
| **Lanjut:** adiabatik diatomik | γ = 1,400; T₂ = 227,4 K |
| **Lanjut:** γ | monoatomik 1,667; diatomik 1,400 |
| **Lanjut:** r < 1 (dimampatkan; isotermal, isobarik, adiabatik) | W negatif; isotermal: Q = W negatif (kalor keluar); isobarik: Q = n C_p ΔT negatif; adiabatik: Q = 0 dan suhu naik. Isokhorik dengan r < 1: tekanan turun, W = 0, Q = ΔU negatif |
| **Lanjut:** r = 1,0 | semua perubahan nol, tidak ada tampilan rusak |
| **Lanjut:** hukum pertama | isobarik: Q (batang) = n C_p ΔT dihitung terpisah, dan ΔU = n C_v ΔT; pada setiap titik proses batang W, ΔU, Q memenuhi ΔU = Q − W; tidak pernah tampil "−0,00" |
| Masukan tidak valid (massa atau mol ≤ 0, suhu awal es > 0 °C, suhu akhir ≤ suhu awal, proses atau gas salah, T ≤ 0 K, konduktansi ≤ 0) | melempar `RangeError` |
### 4n. Optik geometri (diperiksa 2026-12-16)

Cara menjalankan: atur penggeser seperti pada kolom "Pemeriksaan" dan baca nilainya di daftar angka di bawah panggung. Fungsi hitung murni ada di `src/core/physics/optics.ts` (`atInterface`, `criticalAngle`, `imageOf`) dan dibungkus `computeInterface` dan `computeLens` di berkas adegan. Semua tingkat statis (tanpa Mulai/Ulang).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kaca (1,50), θᵢ = 40° | θᵣ = 40,0°; θₜ = 25,4°; sinar bias mendekati normal |
| **Dasar:** air / intan, θᵢ = 40° | θₜ = 28,9° / 15,4° |
| **Dasar:** kaca, θᵢ = 80° | θₜ = 41,0° |
| **Dasar:** θᵢ = 0° | semua sinar lurus; θₜ = 0°; busur sudut tidak digambar; "lurus (tidak membelok)" |
| **Dasar:** semua sudut diukur dari normal | busur di antara sinar dan garis putus-putus tegak, bukan permukaan |
| **Menengah:** sudut kritis air / kaca / intan | 48,8° / 41,8° / 24,4° |
| **Menengah:** kaca, θᵢ = 30° | θₜ = 48,6°; sinar bias menjauhi normal; sinar pantul redup |
| **Menengah:** kaca, θᵢ = 41° | θₜ = 79,8° (hampir menyusuri batas) |
| **Menengah:** kaca, θᵢ = 42° | tidak ada sinar bias; sin θ₂ = 1,004 > 1; teks "Pemantulan sempurna" |
| **Menengah:** θᵢ = 0° | θₜ = 0°; tidak ada pemantulan sempurna pada medium apa pun |
| **Menengah:** garis putus-putus oranye | arah θc tepat sama dengan nilai sudut kritis yang tertulis |
| **Lanjut:** lensa cembung, f = 8, s = 18, h = 3 | s′ = 14,40 cm; M = −0,80; |h′| = 2,40 cm; nyata, terbalik, diperkecil |
| **Lanjut:** lensa cembung, f = 8, s = 16 | s′ = 16,00 cm; M = −1,00; nyata, terbalik, sama besar |
| **Lanjut:** lensa cembung, f = 8, s = 8 | s′ = tak hingga; sinar ① dan ② keluar sejajar (sinar ③ tidak digambar karena benda tepat di fokus); tidak ada anak panah bayangan |
| **Lanjut:** lensa cembung, f = 8, s = 5 | s′ = −13,33 cm; M = +2,67; maya, tegak, diperbesar; garis putus-putus di belakang lensa |
| **Lanjut:** lensa cekung, f = 8, s = 18 | s′ = −5,54 cm; M = +0,31; maya, tegak, diperkecil |
| **Lanjut:** cermin cekung (data sama dengan lensa cembung) | sama dengan lensa cembung, tetapi bayangan nyata berada di kiri cermin |
| **Lanjut:** cermin cembung, f = 8, s = 18 | s′ = −5,54 cm; M = +0,31; bayangan maya di belakang cermin |
| **Lanjut:** ketiga sinar | berpotongan tepat di ujung bayangan (nyata) atau perpanjangannya (maya) |
| **Lanjut:** bayangan terlalu jauh (misalnya f = 12, s = 13) | bayangan tidak digambar, teks "bayangan di luar gambar", angka tetap tampil |
| Masukan tidak valid (n < 1, sudut ≥ 90° atau negatif, f, s, atau h ≤ 0, alat tidak dikenal) | melempar `RangeError` |
### 4o. Gerak lurus (diperiksa 2026-12-17)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" lalu baca angka di bawah panggung (Dasar dan Menengah berjalan 10 s dan 8 s; Lanjut berjalan selama yang diperlukan, kolom "T"). Nilai acuan dihitung dari `src/core/physics/kinematics.ts` dan dicek dengan skrip Node di luar repo (27.300 kombinasi Lanjut: akar selalu positif, berurutan, dan membuat selisih posisi nol).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** v = 3 m/s, x₀ = −15 m, t = 10 s | x = 15,00 m; Δx = +30,00 m; jarak tempuh 30,00 m |
| **Dasar:** v = −8 m/s, x₀ = 20 m, t = 10 s | x = −60,00 m; Δx = −80,00 m; jarak tempuh 80,00 m; mobil bergerak ke kiri, garis grafik turun |
| **Dasar:** v = 0 | grafik mendatar; Δx = 0; jarak tempuh 0; arah "diam" |
| **Dasar:** titik di jalan | satu titik tiap detik, jarak antar titik sama; garis putus-putus penuh 10 s |
| **Menengah:** v₀ = 2, a = 2, t = 4 s | v = 10,00 m/s; x = 24,00 m; perpindahan = jarak tempuh = 24,00 m; luas v–t (trapesium) = 24 m |
| **Menengah:** v₀ = 2, a = 2, t = 8 s | v = 18,00 m/s; x = 80,00 m |
| **Menengah:** v₀ = 0, a = 2, t = 8 s | v = 16,00 m/s; x = 64,00 m |
| **Menengah:** v₀ = 10, a = −2 | titik balik t = 5 s, x = 25 m (garis dan titik merah muncul); v = 0 tetapi a = −2 |
| **Menengah:** v₀ = 10, a = −2, t = 8 s | v = −6,00 m/s; x = 16,00 m; jarak tempuh 34,00 m; luas merah (negatif) tampak setelah t = 5 s |
| **Menengah:** v₀ = −6, a = −2, t = 8 s | sifat "dipercepat"; v = −22,00 m/s; x = −112,00 m; tidak ada titik balik; catatan "percepatan negatif tidak selalu melambat" |
| **Menengah:** v₀ = −10, a = 4, t = 8 s | titik balik t = 2,5 s, x = −12,5 m; v = 22,00 m/s; x = 48,00 m; jarak tempuh 73,00 m |
| **Menengah:** a = 0 | sifat "kecepatan tetap (GLB)"; grafik v–t mendatar |
| **Lanjut:** d = 100, v_A = 20, v_B0 = 5, a_B = 1 | dua pertemuan: t = 10 s (x = 200 m) dan t = 20 s (x = 400 m); T = 26 s |
| **Lanjut:** a_B = 0, lainnya sama | satu pertemuan: t = 6,67 s, x = 133,3 m; T = 10 s |
| **Lanjut:** d = 100, v_A = 15, v_B0 = 5, a_B = 0,5 | bersinggungan: t = 20 s, x = 300 m (satu titik, diberi keterangan "hanya bersinggungan") |
| **Lanjut:** d = 100, v_A = 10, v_B0 = 5, a_B = 2 | tidak pernah bertemu; T = 20 s; teks "B yang dipercepat lebih dulu menjauh" |
| **Lanjut:** v_A = 5, v_B0 = 5, a_B = 0 | tidak pernah bertemu; teks "A tidak lebih cepat dari B" |
| **Lanjut:** d = 200, v_A = 5, v_B0 = 0, a_B = 0 | satu pertemuan t = 40 s, x = 200 m; T = 52 s |
| **Lanjut:** d = 20, v_A = 30, v_B0 = 0, a_B = 2 | pertemuan t = 0,68 s (x = 20,5 m) dan t = 29,32 s (x = 879,5 m); T = 40 s |
| **Lanjut:** d = 20, v_A = 18, v_B0 = 0, a_B = 0,5 | dua pertemuan, yang kedua pada t ≈ 70,9 s: kedua penanda tetap muncul (durasi tidak dipotong; animasi dipercepat)  |
| **Menengah:** v₀ = 0, a = 0 | sifat "diam (v = 0, a = 0)"; label sumbu v memakai satu desimal (0; 0,5; 1 …) |
| **Menengah:** v₀ = 8, a = −1 | titik balik tepat t = 8 s, x = 32 m: titik merah muncul di akhir |
| **Lanjut:** durasi panjang (d = 200, v_A = 5, v_B0 = 0, a_B = 0; T = 52 s) | animasi selesai dalam sekitar 20 detik nyata; layar menulis "berjalan 2,6 kali lebih cepat"; t di layar tetap dalam detik simulasi |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; penggaris dan grafik memakai skala yang sama; tidak ada "−0" |
| Masukan tidak valid (t < 0, bukan angka, d ≤ 0, kecepatan negatif atau a_B negatif pada Lanjut) | melempar `RangeError` |
### 4p. Getaran dan gerak harmonik (diperiksa 2026-12-17)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" lalu baca angka di bawah panggung. Nilai acuan dihitung dari `src/core/physics/oscillation.ts` dan dicek dengan skrip Node di luar repo (500 kombinasi redaman diperiksa terhadap persamaan gerak m x″ + b x′ + k x = 0 lewat selisih hingga; energi tidak pernah naik; x(0) = x₀ dan v(0) = 0). Waktu di layar adalah detik simulasi; satu run selalu sekitar 12 detik nyata.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** m = 0,5, k = 20, A = 0,10 | ω = 6,325 rad/s; T = 0,993 s; f = 1,007 Hz; run 3,97 s (4 getaran), "3,0 kali lebih lambat" |
| **Dasar:** m = 2,0, k = 20 | T = 1,987 s (dua kali T untuk m = 0,5); f = 0,503 Hz |
| **Dasar:** m = 0,1, k = 50 | T = 0,281 s; f = 3,559 Hz; "11 kali lebih lambat" |
| **Dasar:** m = 2,0, k = 5 | T = 3,974 s; run 15,9 s; "1,3 kali lebih cepat" |
| **Dasar:** ubah A dari 0,02 ke 0,20 | T dan f tidak berubah; hanya ukuran getaran dan skala sumbu x |
| **Dasar:** t = T/4 (jeda) | x = 0; v = −0,632 m/s (m = 0,5, k = 20, A = 0,10); a = 0 |
| **Dasar:** di awal (t = 0) | x = +A, v = 0, a = −ω²A = −4,00 m/s²; garis putus-putus penuh 4 getaran dan batang T di atas grafik |
| **Menengah:** m = 0,5, k = 20, A = 0,10 | E = 0,1000 J; v maks = 0,632 m/s; a maks = 4,00 m/s²; Ep + Ek = 0,1000 J di setiap saat |
| **Menengah:** A = 0,20 | E = 0,4000 J (4 kali); v maks = 1,265 m/s (2 kali); T tidak berubah |
| **Menengah:** di x = 0 (t = T/4) | Ek = 0,1000 J, Ep = 0, a = 0 |
| **Menengah:** di x = ±A (t = 0 atau T/2) | Ep = 0,1000 J, Ek = 0, |a| maks |
| **Menengah:** grafik energi | Ep dan Ek masing-masing dua puncak per T; jumlahnya garis datar abu-abu |
| **Menengah:** k = 5, A = 0,02 (E = 0,0010 J) | sumbu energi memakai desimal yang cukup (mis. 0,0005) tanpa label ganda; label +A dan −A disembunyikan karena terlalu rapat |
| **Lanjut:** m = 0,5, k = 20, b = 1 | kurang teredam; γ = 1,00 s⁻¹; ω₀ = 6,325; ω_d = 6,245 rad/s; periode teredam 1,006 s; b_k = 6,325; run 5,0 s ("2,4 kali lebih lambat"); selimut ungu tampak |
| **Lanjut:** b = 1 pada t = 1 s | amplitudo selimut 0,0368 m (1/e dari 0,10 m); energi tersisa sekitar 13,4% |
| **Lanjut:** b = 0 | amplitudo tetap, energi tersisa 100%, tidak ada selimut; run 7,95 s (8 getaran) |
| **Lanjut:** b = 6,0 | masih kurang teredam (ω_d = 2,000 rad/s); run 9,42 s |
| **Lanjut:** b = 6,5 | lewat teredam (γ = 6,5, β = 1,5 s⁻¹); tidak melewati x = 0; run 1,20 s |
| **Lanjut:** b = 8 | lewat teredam; γ = 8,00; β = 4,90 s⁻¹; run 1,93 s |
| **Lanjut:** m = 1,0, k = 25, b = 10 | teredam kritis (b = b_k = 10,00); γ = 5,00 s⁻¹; run 1,20 s; tidak berosilasi |
| **Lanjut:** m = 0,1, k = 5, b = 12 | lewat teredam sangat kuat (γ = 60 s⁻¹, β sekitar 59,58 s⁻¹); run 14,35 s; tidak ada NaN atau Infinity |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; balok dan pegas tidak keluar kotak; tidak ada "−0"; periode dan satuan tertulis |
| Masukan tidak valid (m ≤ 0, k ≤ 0, A ≤ 0, b < 0, t < 0, bukan angka) | melempar `RangeError` |

### 4q. Gerak melingkar (diperiksa 2026-12-18)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" lalu baca angka di bawah panggung. Nilai acuan dihitung dari `src/core/physics/circular.ts` dan dicek dengan skrip Node di luar repo (persamaan setimbang vertikal dan horizontal pada 108 kombinasi tikungan miring, ambang v min dan v maks, v min ≤ v ideal ≤ v maks, dan kasus μ = 0). g = 9,80665 m/s²; gaya pada Lanjut dalam satuan m g.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** r = 1,5, T = 3, m = 0,5 | ω = 2,094 rad/s; f = 0,333 Hz; v = 3,142 m/s; a = 6,580 m/s²; F tali = 3,290 N |
| **Dasar:** T = 1,5 (separuhnya) | ω dan v dua kali; a dan F empat kali (26,319 m/s²; 13,159 N) |
| **Dasar:** m = 1,0 | a tidak berubah; F tali dua kali (6,580 N) |
| **Dasar:** r = 3,0, T = 3, m = 0,5 | v = 6,283 m/s; a = 13,159 m/s²; F = 6,580 N |
| **Dasar:** r = 3,0, T = 1, m = 2,0 | ω = 6,283 rad/s; v = 18,850 m/s; a = 118,435 m/s²; F = 236,871 N |
| **Dasar:** r = 0,5, T = 8, m = 0,1 | ω = 0,785 rad/s; v = 0,393 m/s; a = 0,308 m/s²; F = 0,031 N |
| **Menengah:** m = 1000, r = 50, μ = 0,70, v = 15 | perlu 4.500 N; maksimum 6.865 N; v maks 18,53 m/s; aman, mobil mengitari lingkaran |
| **Menengah:** v = 20 (lainnya sama) | perlu 8.000 N > 6.865 N; tergelincir, mobil lurus menyinggung lingkaran |
| **Menengah:** v = 18 dan v = 19 | 6.480 N: aman; 7.220 N: tergelincir (batas v maks = 18,53 m/s) |
| **Menengah:** m = 2000, v = 15 | perlu 9.000 N, maksimum 13.729 N; v maks tetap 18,53 m/s (tidak bergantung massa) |
| **Menengah:** μ = 0,30, v = 15 | maksimum 2.942 N; v maks 12,13 m/s; tergelincir |
| **Menengah:** m = 500, r = 20, μ = 1,00, v = 30 | perlu 22.500 N; maksimum 4.903 N; v maks 14,01 m/s; tergelincir |
| **Lanjut:** r = 50, θ = 15°, μ = 0,30, v = 12 | v ideal 11,46 m/s; v min 0; v maks 17,40 m/s; N = 1,042 m g; f = −0,025 m g (ke bawah bidang); aman |
| **Lanjut:** v = 0 | N = 0,966 m g; f = +0,259 m g (ke atas bidang); aman |
| **Lanjut:** v = 17 dan v = 18 | v = 17: aman (f = −0,310 m g); v = 18: tergelincir ke atas (f diperlukan −0,379 m g) |
| **Lanjut:** μ = 0,10, v = 8, 9 sampai 13, dan 14 | v min 8,96 dan v maks 13,62 m/s; 8: tergelincir ke bawah; 9 sampai 13: aman; 14: tergelincir ke atas |
| **Lanjut:** r = 50, θ = 15°, μ = 0, v = 10 dan v = 15 | v ideal = v min = v maks = 11,46 m/s; tanpa gesekan hanya kecepatan ideal yang aman; v = 10: tergelincir ke bawah (f = +0,062 m g); v = 15: tergelincir ke atas (f = −0,184 m g) |
| **Lanjut:** r = 80, θ = 16°, μ = 0, v = 15 | v ideal 14,9987 m/s (hampir bilangan bulat); |f| < 0,005 m g sehingga ditampilkan aman "di kecepatan ideal" |
| **Lanjut:** r = 50, θ = 30°, μ = 0,30, v = 10 | v ideal 16,83; v min 10,77; v maks 22,81 m/s; tergelincir ke bawah |
| **Lanjut:** r = 100, θ = 40°, μ = 1,0, v = 35 | v maks 105,87 m/s; aman |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; tidak ada "−0"; satuan tertulis; catatan faktor waktu tampil bila waktu dipercepat |
| Masukan tidak valid (r ≤ 0, T ≤ 0, m ≤ 0, μ < 0, sudut di luar 0–90°, kecepatan < 0, bukan angka) | melempar `RangeError` |

### 4r. Rangkaian listrik DC (diperiksa 2026-12-18)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" lalu baca angka di bawah panggung. Nilai acuan dihitung dari `src/core/physics/circuits.ts` dan dicek dengan skrip Node di luar repo (243 kombinasi seri, paralel, campuran: keseimbangan daya, V = I R, arus seri sama, tegangan paralel sama, hukum titik cabang; 540 kombinasi dua baterai termasuk E negatif: hukum titik cabang, kedua simpal, dan keseimbangan daya). Titik arus hanya penunjuk arah, bukan jumlah elektron; layar sama sekali tidak selesai sendiri (adegan terus berjalan).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** V = 6, R = 12 | I = 0,5 A; P = 3 W |
| **Dasar:** V = 12, R = 12 | I = 1 A; P = 12 W (arus dua kali, daya empat kali dari V = 6) |
| **Dasar:** V = 6, R = 24 | I = 0,25 A; P = 1,5 W |
| **Dasar:** V = 12, R = 1 | I = 12 A; P = 144 W; lampu digambar penuh (di atas 24 W) |
| **Dasar:** V = 1, R = 100 | I = 0,01 A; P = 0,01 W; kecerahan lampu 0,042% (digambar sebagai cahaya samar); titik bergerak pelan tetapi terlihat |
| **Menengah:** seri, 12 V, 10/20/30 Ω | R = 60 Ω; I = 0,2 A; P = 2,4 W; V = 2; 4; 6 V; P = 0,4; 0,8; 1,2 W |
| **Menengah:** paralel, 12 V, 10/20/30 Ω | R = 5,4545 Ω (lebih kecil dari 10 Ω); I = 2,2 A; P = 26,4 W; I = 1,2; 0,6; 0,4 A; P = 14,4; 7,2; 4,8 W |
| **Menengah:** campuran, 12 V, 10/20/30 Ω | R = 22 Ω; I = 0,5455 A; P = 6,545 W; V₁ = 5,455 V; V₂ = V₃ = 6,545 V; I₂ = 0,3273 A; I₃ = 0,2182 A; P = 2,975; 2,142; 1,428 W |
| **Menengah:** campuran, 24 V | I = 1,0909 A; P = 26,18 W; V₁ = 10,909 V; V₂ = V₃ = 13,091 V |
| **Menengah:** campuran, 12 V, 50/50/50 Ω | R = 75 Ω; I = 0,16 A; V₁ = 8 V; V₂ = V₃ = 4 V; I₂ = I₃ = 0,08 A; P = 1,92 W |
| **Menengah:** paralel, 24 V, 1/1/1 Ω | R = 0,3333 Ω; I = 72 A; P = 1728 W; tiap resistor 24 A dan 576 W |
| **Menengah:** seri, 1 V, 100/100/100 Ω | R = 300 Ω; I = 0,003333 A; V = 0,3333 V tiap resistor |
| **Menengah:** jumlah daya | selalu Σ P resistor = P total |
| **Lanjut:** E1 = 12, E2 = 6, R1 = 2, R2 = 3, R3 = 6 | I1 = 2 A; I2 = −0,6667 A (arah berlawanan dengan panah acuan, panah dan titik terbalik); I3 = 1,3333 A; V titik cabang = 8 V; P1 = 24 W; P2 = −4 W (baterai 2 sedang diisi); jumlah daya 20 W |
| **Lanjut:** E2 = 0 | I1 = 3 A; I2 = −2 A; I3 = 1 A; V = 6 V; P1 = 36 W; P2 = 0 |
| **Lanjut:** E2 = −12 | I1 = 5 A; I2 = −4,6667 A; I3 = 0,3333 A; V = 2 V; P1 = 60 W; P2 = 56 W |
| **Lanjut:** E1 = 6, E2 = 12 | I1 = −0,5 A; I2 = 1,6667 A; I3 = 1,1667 A; V = 7 V; P1 = −3 W; P2 = 20 W |
| **Lanjut:** E1 = 12, E2 = 6, R3 = 20 | I1 = 1,4717 A; I2 = −1,0189 A; I3 = 0,4528 A; V = 9,0566 V; P1 = 17,66 W; P2 = −6,113 W |
| **Lanjut:** E1 = E2 = 0 | semua arus nol; tidak ada titik atau panah arus; tidak ada NaN |
| **Lanjut:** E2 = 9 (lainnya awal) | I2 = 0 |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; tidak ada "−0"; satuan V, A, Ω, W tertulis; semua R 1 dan 100 Ω serta E = ±12 V tidak membuat label bertumpuk |
| Masukan tidak valid (V ≤ 0, R ≤ 0, tata letak tak dikenal, bukan angka) | melempar `RangeError` |

### 4s. Rotasi benda tegar (diperiksa 2026-12-18)

Cara menjalankan: atur slider seperti pada kolom "Pemeriksaan" lalu baca angka di bawah panggung. Nilai acuan dihitung dari `src/core/physics/rotation.ts` dan dicek dengan skrip Node di luar repo (kekekalan energi menggelinding ½v²(1 + k) = g L sinθ pada 75 kombinasi, Ek = τθ dan L = Iω pada 324 kombinasi, urutan perlombaan meluncur < bola < silinder < cincin, nilai I contoh). g = 9,80665 m/s². Waktu di layar adalah detik simulasi.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** m₁ = 4, d₁ = 1,5, m₂ = 3, d₂ = 2,0 | τ kiri = τ kanan = 58,84 N·m; seimbang (papan datar); jarak seimbang 2,00 m |
| **Dasar:** m₂ = 5 | τ kanan = 98,07 N·m; kanan turun; jarak seimbang 1,20 m |
| **Dasar:** 2, 1,0, 1, 2,5 | τ kiri 19,61; τ kanan 24,52 N·m; kanan turun; jarak seimbang 2,00 m |
| **Dasar:** 10, 2,5, 3, 2,5 | τ kiri 245,17; τ kanan 73,55 N·m; kiri turun; jarak seimbang 8,33 m (di luar papan, ada catatan) |
| **Dasar:** 1, 0,5, 10, 1,0 | τ kiri 4,90; τ kanan 98,07 N·m; kanan turun; jarak seimbang 0,05 m |
| **Menengah:** silinder, m = 4, R = 0,3, τ = 2 | I = 0,1800 kg·m²; α = 11,11 rad/s²; gaya di tepi τ/R = 6,67 N; pada t = 2 s: ω = 22,22 rad/s; θ = 22,22 rad; L = 4,000 kg·m²/s; Ek = 44,44 J = τθ |
| **Menengah:** akhir run (5 putaran = 31,42 rad, Ek = 62,83 J) | cincin: I = 0,3600; ω = 18,68 rad/s; L = 6,726; t = 3,363 s. Silinder: 0,1800; 26,42; 4,756; 2,378 s. Bola: 0,1440; 29,54; 4,254; 2,127 s. Batang: 0,1200; 32,36; 3,883; 1,942 s |
| **Menengah:** silinder, m = 10, R = 0,5, τ = 10 | I = 1,2500; α = 8,00 rad/s²; akhir run t = 2,802 s; ω = 22,42 rad/s; L = 28,03; Ek = 314,16 J; τ/R = 20,00 N |
| **Menengah:** batas | penanda putar tidak tampak "diam" atau mundur pada ω besar (jejak samar); grafik ω(t) berupa garis lurus |
| **Lanjut:** θ = 20°, L = 3 | percepatan / waktu / kecepatan di dasar: meluncur 3,35 m/s² / 1,34 s / 4,49 m/s; bola 2,40 / 1,58 / 3,79; silinder 2,24 / 1,64 / 3,66; cincin 1,68 / 1,89 / 3,17. μ minimum: bola 0,104; silinder 0,121; cincin 0,182. Urutan tiba: meluncur, bola, silinder, cincin |
| **Lanjut:** θ = 5°, L = 5 | meluncur 0,85 / 3,42 / 2,92; bola 0,61 / 4,05 / 2,47; silinder 0,57 / 4,19 / 2,39; cincin 0,43 / 4,84 / 2,07. μ minimum: 0,025; 0,029; 0,044 |
| **Lanjut:** θ = 40°, L = 1 | meluncur 6,30 / 0,56 / 3,55; bola 4,50 / 0,67 / 3,00; silinder 4,20 / 0,69 / 2,90; cincin 3,15 / 0,80 / 2,51. μ minimum: 0,240; 0,280; 0,420 |
| **Lanjut:** θ = 30°, L = 2 | meluncur 4,90 / 0,90 / 4,43; bola 3,50 / 1,07 / 3,74; silinder 3,27 / 1,11 / 3,62; cincin 2,45 / 1,28 / 3,13. μ minimum: 0,165; 0,192; 0,289 |
| **Lanjut:** ubah jari-jari | hasil (waktu, kecepatan, urutan) tidak berubah; hanya penanda putar dan ukuran gambar |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; tidak ada "−0"; satuan tertulis; catatan faktor waktu tampil bila waktu dipercepat atau diperlambat |
| Masukan tidak valid (massa, jarak, jari-jari, panjang ≤ 0, torsi ≤ 0, sudut di luar 0–90°, bentuk tak dikenal, bukan angka) | melempar `RangeError` |

### 4t. Arus bolak-balik dan RLC (diperiksa 2026-12-18)

Nilai acuan dihitung dari `src/core/physics/ac.ts` dan dicek dengan skrip Node di luar repo (360 kombinasi: jumlah fasor, daya rata-rata lewat integrasi, hukum simpal, resonansi). Waktu di layar diperlambat 2,5 × f kali.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 310 V, 50 Hz, 100 Ω | V rms 219,2 V; I maks 3,1 A; I rms 2,192 A; P rata-rata 480,5 W; P puncak 961 W |
| **Dasar:** 100 V, 50 Hz, 100 Ω | V rms 70,71 V; I maks 1 A; I rms 0,7071 A; P rata-rata 50 W; P puncak 100 W |
| **Dasar:** 400 V, 100 Hz, 10 Ω | V rms 282,8 V; I maks 40 A; P rata-rata 8.000 W; P puncak 16.000 W |
| **Dasar:** 10 V, 10 Hz, 200 Ω | V rms 7,071 V; I maks 0,05 A; P rata-rata 0,25 W; T = 100 ms |
| **Menengah:** 50 V, 50 Hz, 50 Ω, 100 mH, 50 μF | X_L 31,42 Ω; X_C 63,66 Ω; I maks R 1 A, L 1,592 A, C 785,4 mA |
| **Menengah:** f = 100 Hz | X_L 62,83 Ω; X_C 31,83 Ω; I maks L 795,8 mA, C 1,571 A |
| **Menengah:** f = 10 Hz | X_L 6,283 Ω; X_C 318,3 Ω; I maks L 7,958 A, C 157,1 mA |
| **Menengah:** arus induktor / kapasitor | induktor: arus tertinggal 90°; kapasitor: arus mendahului 90°; resistor sefase |
| **Lanjut:** 20 Ω, 100 mH, 50 μF, 50 Hz, 50 V | Z 37,94 Ω; φ −58,19°; cos φ 0,5271; P 17,36 W; Q 2,236; f₀ 71,18 Hz; V_R 26,35, V_L 41,40, V_C 83,89 V (V_C > V sumber) |
| **Lanjut:** f = 70 Hz | Z 20,06 Ω; φ −4,262°; cos φ 0,9972; P 62,15 W; V_R 49,86, V_L 109,7, V_C 113,4 V |
| **Lanjut:** f = 75 Hz | Z 20,54 Ω; φ +13,18°; cos φ 0,9737; P 59,25 W (induktif: tegangan mendahului arus) |
| **Lanjut:** f = 100 Hz | Z 36,89 Ω; φ +57,17°; cos φ 0,5421; P 18,37 W |
| **Lanjut:** 5 Ω, 500 mH, 200 μF, 15 Hz, 100 V | Z 7,755 Ω; φ −49,85°; P 415,7 W; Q 10; f₀ 15,92 Hz; V_L 607,7 V; V_C 684,1 V |
| **Lanjut:** tepat di f₀ (hitungan; tidak bisa dipilih persis) | Z = R = 20 Ω; φ = 0; I maks 2,5 A; V_L = V_C = 111,8 V; P 62,5 W |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; tidak ada "NaN" atau "−0"; satuan tertulis; faktor perlambatan waktu tertulis |
| Masukan tidak valid (V, f, R, L, C ≤ 0, bukan angka) | melempar `RangeError` |

### 4u. Gas ideal dan teori kinetik (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/gas.ts`, dicek dengan skrip Node di luar repo (integrasi Simpson untuk normalisasi, momen, dan fraksi di atas ambang; erfc galat relatif < 1,2e-7).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** n 1 mol, 300 K, 25 L | P 99,8 kPa; R = 8,314 J/(mol·K); 12 titik per mol |
| **Dasar:** T 600 K | P 199,5 kPa (dua kali) |
| **Dasar:** n 2 mol | P 199,5 kPa |
| **Dasar:** V 10 L | P 249,4 kPa |
| **Dasar:** 3 mol, 600 K, 5 L | P 2.993,2 kPa (batang tekanan skala logaritmik 5–5000 kPa) |
| **Dasar:** 0,5 mol, 100 K, 50 L | P 8,3 kPa |
| **Menengah:** N₂ 300 K | m 4,652×10⁻²⁶ kg; v_mp 422,0; v̄ 476,2; v_rms 516,8 m/s; Eₖ 6,213×10⁻²¹ J = 0,0388 eV |
| **Menengah:** H₂ 300 K | m 3,348×10⁻²⁷ kg; v_mp 1.573,1; v̄ 1.775,0; v_rms 1.926,6 m/s; Eₖ sama dengan N₂ |
| **Menengah:** O₂ 300 K | v_mp 394,8; v̄ 445,5; v_rms 483,6 m/s |
| **Menengah:** He 600 K | v_rms 1.933,7 m/s; Eₖ 1,243×10⁻²⁰ J = 0,0776 eV |
| **Menengah:** H₂ 1000 K | v_rms 3.517,5 m/s; Eₖ 0,1293 eV |
| **Lanjut:** N₂, 300 / 600 K, v₀ 1000 | fraksi 1,054 % / 13,19 %; rasio 12,5 |
| **Lanjut:** N₂, 300 / 600 K, v₀ 1500 | 0,00136 % / 0,55 %; rasio 405 |
| **Lanjut:** N₂, 300 / 300 K | fraksi sama, rasio 1 |
| **Lanjut:** v₀ di luar grafik | garis v₀ tidak digambar; label "di luar grafik →"; fraksi tetap dihitung, tidak pernah "0" atau "NaN" |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; satuan tertulis; simbol v̄ dan ⟨v²⟩ terbaca di perangkat nyata |
| Masukan tidak valid (n, T, V, massa ≤ 0, gas tak dikenal) | melempar `RangeError` |

### 4v. Bandul dan resonansi (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/pendulum.ts`, dicek dengan integrasi RK4 di luar repo (bandul eksak selisih < 2e-6 rad; getaran paksa 180 kombinasi; puncak amplitudo dan ω_r).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** L 1,0 m, Bumi (g 9,799) | T 2,007 s; f 0,498 Hz |
| **Dasar:** L 0,5 / 2,0 / 0,2 m | T 1,419 / 2,839 / 0,898 s |
| **Dasar:** L 1,0 m, Bulan | g 1,623; T 4,932 s |
| **Dasar:** L 1,0 m, Mars | g 3,715; T 3,260 s |
| **Dasar:** L 1,0 m, Jupiter | g 24,78; T 1,262 s |
| **Menengah:** L 1,0 m, 10° / 30° / 60° / 90° | T/T₀ 1,002 / 1,017 / 1,073 / 1,180 (T₀ 2,006 s; T 2,368 s pada 90°) |
| **Menengah:** 120° / 170° | T/T₀ 1,373 / 2,439 (T 4,894 s) |
| **Menengah:** L 2,0 m, 90° | T₀ 2,837 s; T 3,349 s; rasio 1,180 (sama dengan L 1,0 m) |
| **Lanjut:** m 0,5, k 20, ζ 0,1, ω/ω₀ 0,5 | ω₀ 6,325 rad/s; A 0,0661 m; δ 7,6°; ω_r 6,261 rad/s; A puncak 0,2513 m; Q 5,0 |
| **Lanjut:** ω/ω₀ 1,0 | A 0,2500 m (A·k/F₀ = 5,00); δ 90,0° |
| **Lanjut:** ω/ω₀ 1,5 / 2,0 | A 0,0389 m, δ 166,5° / A 0,0165 m, δ 172,4° |
| **Lanjut:** ζ 0,02, ω/ω₀ 1,0 | A 1,2500 m; Q 25; ω_r 6,322 rad/s; puncak 1,2503 m; transien tersisa 2,3 % di akhir run (30 periode) |
| **Lanjut:** ζ 0,6, ω/ω₀ 0,5 | A 0,0521 m; δ 38,7°; ω_r 3,347 rad/s; Q 0,8 |
| **Lanjut:** m 2, k 5, ζ 0,02, ω/ω₀ 1,0 | ω₀ 1,581 rad/s; A 5,000 m; Q 25 |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; satuan tertulis; catatan faktor waktu tampil; skala gambar Lanjut berubah antar pengaturan (batang skala tampil) |
| Masukan tidak valid (L, g, m, k ≤ 0, b ≥ 2√(mk), benda tak dikenal) | melempar `RangeError` |

### 4w. Relativitas khusus (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/relativity.ts`, dicek dengan skrip Node di luar repo (γ(0,6) = 1,25; γ(0,8) = 5/3; γ(0,99) = 7,0888; E² = (pc)² + (mc²)²; penjumlahan kecepatan selalu < 1).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** β 0, Δt₀ 5 s | γ 1,0000; Δt 5 s; jam identik |
| **Dasar:** β 0,6, Δt₀ 5 s | γ 1,2500; Δt 6,25 s; tik 1 m menurut pengamat 8,339 ns |
| **Dasar:** β 0,8, Δt₀ 10 s | γ 1,6667; Δt 16,667 s |
| **Dasar:** β 0,9, Δt₀ 5 s | γ 2,2942; Δt 11,471 s |
| **Dasar:** β 0,99, Δt₀ 10 s | γ 7,0888; Δt 70,888 s; tinggi cermin digambar diperkecil (catatan tampil) |
| **Menengah:** β 0,6, L₀ 50 m, β′ 0,5 | γ 1,25; L 40 m; β + β′ 1,10 (melebihi c); w 0,8462 (2,537×10⁸ m/s) |
| **Menengah:** β 0,8, L₀ 100 m, β′ 0,5 | L 60 m; β + β′ 1,30; w 0,9286 |
| **Menengah:** β 0,99, L₀ 10 m, β′ 0,9 | L 1,4107 m; β + β′ 1,89; w 0,9995 |
| **Menengah:** β 0,5, β′ 0,5 | β + β′ = 1,00 ("tepat c"); w 0,8000 |
| **Menengah:** β′ 0 | w = β; tinggi pesawat tidak menyusut |
| **Lanjut:** elektron β 0,9 | E₀ 0,511 MeV; E 1,172 MeV; Ek 0,6613 MeV; ½mv² 0,207 MeV; rasio 3,1955; pc 1,055 MeV |
| **Lanjut:** elektron β 0,01 | Ek ≈ ½mv² = 2,555×10⁻⁵ MeV; rasio 1,0001 |
| **Lanjut:** muon β 0,99 | E₀ 105,7 MeV; E 749 MeV; Ek 643,3 MeV; ½mv² 51,78 MeV; rasio 12,42 |
| **Lanjut:** proton β 0,99 | E₀ 938,3 MeV; E 6.651 MeV; Ek 5.713 MeV; ½mv² 459,8 MeV |
| **Lanjut:** semua partikel | kolom "Cek: E²" dan "Cek: (pc)² + (mc²)²" tampil sama |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; satuan tertulis; batang hijau tidak melewati c |
| Masukan tidak valid (β < 0 atau ≥ 1, massa ≤ 0, tinggi ≤ 0, partikel tak dikenal) | melempar `RangeError` |

### 4x. Gelombang elektromagnetik dan spektrum (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/em.ts`, dicek dengan skrip Node di luar repo (λ = c / f, E = h f, B₀ = E₀ / c, I = ½ ε₀ c E₀², I = P / 4π r²). Batas pita: radio < 300 MHz, gelombang mikro 300 MHz–300 GHz.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** x = 9,5 (f = 3,16 GHz) | gelombang mikro; λ 94,8 mm |
| **Dasar:** x = 18 (f = 10¹⁸ Hz) | sinar-X; λ 300 pm; E 4.140 eV (≈ 4,14 keV) |
| **Dasar:** x = 14,75 | satu-satunya pengaturan yang jatuh di cahaya tampak (λ ≈ 533 nm, E ≈ 2,33 eV) |
| **Menengah:** E₀ dan f bebas | B₀ = E₀ / c; I = ½ ε₀ c E₀²; c dari 1/√(μ₀ε₀) = 2,998×10⁸ m/s |
| **Lanjut:** P, r | I = P / (4π r²); jarak 2r memberi I seperempat; E₀ dari I dan r = 9 m ↔ I = 0,0982 W/m² |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; satuan tertulis; teks tidak menyebut klaim kesehatan |

### 4y. Fisika inti dan radioaktivitas (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/nuclear.ts` (massa atom dan waktu paruh dari ingatan pembuat; **pemeriksa fisika harus mencocokkan dengan AME2020 dan NUBASE**; U-235 dan U-238 mungkin berbeda ≤ 2 keV, C-14 dipakai 5730 tahun).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 inti, akhir simulasi (5 T½) | teori 3,125 inti tersisa; sampel bilangan bulat di sekitarnya; gambar sama untuk semua T½ |
| **Menengah:** He-4 | Δm 0,03037665 u; energi ikat 28,296 MeV; 7,074 MeV per nukleon |
| **Menengah:** Fe-56, Pb-208, U-238 | energi ikat total 492,3, 1636,4, 1801,7 MeV |
| **Menengah:** D + D → He-4 | 23,85 MeV (jalur ini sangat jarang; teks menjelaskannya) |
| **Lanjut:** C-14 | τ 8266,6 tahun; waktu ke 1 persen 6,64 T½ |
| **Lanjut:** Ra-226 | ≈ 3,66×10¹⁰ Bq per gram |
| Semua tingkat | tidak ada NaN; tidak ada elemen di luar panggung pada 375 px; tidak ada klaim dosis atau kesehatan |

### 4z. Kapasitor dan rangkaian RC (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/capacitor.ts` (ε₀ = 8,8541878128×10⁻¹² F/m; tetapan dielektrik dibulatkan dari buku teks).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** κ 1, A 100 cm², d 1 mm, V 12 V | C 88,5 pF; Q 1,06 nC; E 12 kV/m; U 6,38 nJ |
| **Dasar:** kaca (κ 5) | C 443 pF; Q 5,31 nC; U 31,9 nJ; E tetap 12 kV/m |
| **Dasar:** air (κ 80) | C 7,08 nF; Q 85 nC; U 510 nJ |
| **Menengah:** R 10 kΩ, C 100 μF, V₀ 9 V | τ 1 s; I₀ 900 μA; Q akhir 900 μC; pada τ: 5,69 V dan 331 μA |
| **Menengah:** seri 4 μF dan 6 μF | C 2,4 μF; Q 28,8 μC; 7,2 V dan 4,8 V |
| **Lanjut:** κ 5, lempeng masuk penuh, V₀ 10 V, baterai terhubung | C 443 pF; Q 4,43 nC; U 22,1 nJ (ΔU +17,7 nJ; baterai memasok 35,4 nJ) |
| **Lanjut:** sama, baterai dilepas | Q 885 pC tetap; V 2,00 V; U 885 pJ (ΔU −3,54 nJ); E 2 kV/m |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; jumlah garis medan tetap (tidak menunjukkan E) |

### 4aa. Elastisitas dan hukum Hooke (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/elasticity.ts` (g = 9,80665 m/s²; modulus Young dibulatkan: baja 200, tembaga 120, kuningan 100, aluminium 70 GPa).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** k 200 N/m, m 0,5 kg | F 4,90 N; x 0,0245 m; U 0,0601 J |
| **Dasar:** k 100 N/m, m 0,2 kg dan k 500, m 1,0 | U 0,0192 J dan 0,0962 J (x sama, k berbeda) |
| **Menengah:** baja, L 2 m, d 1 mm, F 20 N | A 0,785 mm²; σ 25,5 MPa; ε 1,27×10⁻⁴; ΔL 255 μm |
| **Menengah:** aluminium, L 4 m, d 1 mm, F 60 N | σ 76,4 MPa; ΔL 4,37 mm (terbesar; bisa melewati batas elastis aluminium murni) |
| **Lanjut:** seri k 100 dan 200, F 20 N | k setara 66,7 N/m; x 0,3 m; energi 2 J + 1 J = 3 J |
| **Lanjut:** paralel k 100 dan 200, F 20 N | k setara 300 N/m; gaya 6,67 N dan 13,3 N; energi 0,222 J dan 0,444 J |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; skala gambar Lanjut berubah per pengaturan (batang skala tampil) |

### 4ab. Statika dan keseimbangan benda tegar (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/statics.ts` (g = 9,80665 m/s²), dicek dengan skrip Node di luar repo (Στ = 0, ΣF = 0).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** m₁ 4, d₁ 2, m₂ 2, d₂ 3 | τ kiri 78,5 N·m; τ kanan 58,8 N·m; neto −19,6 N·m (turun ke kiri); jarak seimbang 4,00 m |
| **Dasar:** m₁ 4, d₁ 2, m₂ 4, d₂ 2 | 78,5 dan 78,5 N·m; seimbang |
| **Dasar:** m₁ 1, d₁ 3, m₂ 10, d₂ 3 | 29,4 dan 294,2 N·m; neto 264,8; turun ke kanan; jarak seimbang 0,30 m |
| **Menengah:** balok 20 kg, beban 50 kg di 2,0 m | N₁ 343,2 N; N₂ 343,2 N; jumlah 686,5 N |
| **Menengah:** 20 kg, 50 kg di 3,0 m | 179,8 N dan 506,7 N |
| **Menengah:** 50 kg, 100 kg di 3,5 m | 245,2 N dan 1.225,8 N (jumlah 1.471,0 N) |
| **Menengah:** beban 0 kg | N₁ = N₂ = setengah berat balok (98,1 N untuk 20 kg) |
| **Lanjut:** θ 60°, M 10, m 60, s 0,5 | N lantai 686,5 N; gaya dinding = gesek 198,2 N; μ minimum 0,289 |
| **Lanjut:** θ 60°, M 10, m 60, s 1 | gaya dinding 368,0 N; μ minimum 0,536 |
| **Lanjut:** θ 40°, M 5, m 90, s 1 | gaya dinding 1.081,1 N; μ minimum 1,160 (peringatan "μ > 1" tampil; terbesar di grid) |
| **Lanjut:** θ 80°, M 5, m 0, s 0 | gaya dinding 4,3 N; μ minimum 0,088 |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; panah berat orang tepat di titik pijaknya |

### 4ac. Tegangan permukaan dan viskositas (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/surface.ts`. Semua data cairan dan bahan adalah nilai buku teks yang dibulatkan (sekitar 20–25 °C; sudut kontak raksa 140° adalah asumsi); **pemeriksa fisika harus mengonfirmasi**.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** air, r 0,5 mm | h 29,8 mm (naik) |
| **Dasar:** air r 1,0 / 0,2 / 2,0 mm | 14,9 / 74,4 / 7,44 mm |
| **Dasar:** etanol, r 0,5 mm | 11,5 mm |
| **Dasar:** raksa, r 0,5 mm | −11,2 mm (turun) |
| **Menengah:** tetes air R 1,0 mm | ΔP 145,6 Pa |
| **Menengah:** tetes air R 2,0 / 0,5 / 5,0 mm | 72,80 / 291,2 / 29,12 Pa |
| **Menengah:** gelembung air R 1,0 mm | ΔP 291,2 Pa; F = 2γL = 0,01456 N (L 0,1 m; selaput sabun nyata sekitar sepertiganya) |
| **Menengah:** tetes raksa / etanol R 1,0 mm | 970,0 / 44,60 Pa |
| **Lanjut:** baja 2,0 mm, gliserol | vₜ 0,0404 m/s; τ 4,92 ms; Re 0,145 |
| **Lanjut:** baja 3,5 mm, gliserol | vₜ 0,124 m/s; Re 0,775 ("perkiraan kasar") |
| **Lanjut:** baja 4,0 mm, gliserol | Re 1,16: peringatan "rumus Stokes tidak berlaku" |
| **Lanjut:** baja 2,0 mm, air | vₜ 59,3 m/s (hanya hasil rumus), Re 2,37×10⁵: peringatan tampil, gambar tidak menyiratkan laju nyata |
| **Lanjut:** run selesai | berhenti pada 5τ; Mulai dan Ulang bekerja |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ad. Pengukuran, vektor, dan ketidakpastian (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/measurement.ts`. Pembacaan disimulasikan dengan seed dari panjang sebenarnya (hamburan tetap 0,3 mm), jadi n = 10 adalah awalan dari n = 20.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 3 N pada 0° dan 4 N pada 90° | R 5,00 N pada 53,1°; |A| + |B| = 7,00 N |
| **Dasar:** 6 N pada 0° dan 8 N pada 60° | komponen 10,00 dan 6,93; R 12,17 N pada 34,7° |
| **Dasar:** 8 N pada 120° dan 6 N pada 240° | komponen −7,00 dan 1,73; R 7,21 N pada 166,1° |
| **Dasar:** 5 N pada 0° dan 5 N pada 180° | R 0,00 N; arah "tidak terdefinisi" |
| **Dasar:** 1 N pada 30° dan 1 N pada 330° | resultan pada sumbu +x: sudut 0,0°, busur dan label θ tidak tampil |
| **Menengah:** jangka sorong, 25,5 mm, n 10 | x̄ 25,610; s 0,378; s/√n 0,120; u 0,130; (25,61 ± 0,13) mm |
| **Menengah:** jangka sorong, n 20 | (25,480 ± 0,097) mm |
| **Menengah:** jangka sorong, n 1 | s dan s/√n "tidak ada (n = 1)"; catatan menyebut hasil tidak bisa dipercaya |
| **Menengah:** mistar, 25,5 mm, n 10 | (25,60 ± 0,53) mm; u 0,526 |
| **Menengah:** mikrometer, 25,5 mm, n 10 | (25,61 ± 0,12) mm (hampir sama dengan jangka sorong: hamburan sama) |
| **Lanjut:** hasil kali, p 50 ± 0,5, l 30 ± 0,5 | 1.500 mm²; kasus terburuk 2,67 % (±40,0 mm²); kuadratur 1,94 % (±29,2 mm²) |
| **Lanjut:** jumlah, p 50 ± 0,5, l 30 ± 0,5 | 80 mm; ±1,00 dan ±0,71 mm |
| **Lanjut:** kuadrat, p 50 ± 0,5 | 2.500 mm²; 2,00 %; ±50,0 mm² |
| **Lanjut:** hasil kali, p = l = 10 ± 2 | 100 mm²; 40 % dan 28,28 %; rentang nyata 64 sampai 144 mm² |
| **Lanjut:** hasil kali, p = l = 95 ± 1,9 | ketidakpastian ditulis dua angka penting (ratusan, bukan 3 angka) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ae. Atom Bohr dan pita energi zat padat (diperiksa 2026-12-18)

Nilai acuan dari `src/core/physics/atom.ts` (energi ionisasi 13,5984 eV memakai massa tereduksi, a₀ = 0,0529177 nm tak-tereduksi, h c = 1239,84 eV·nm). Celah pita adalah nilai 300 K buku teks yang dibulatkan; **pemeriksa fisika harus mengonfirmasi**, termasuk batas isolator 3 eV.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** n 1 / 2 / 3 / 6 | r 0,0529 / 0,2117 / 0,4763 / 1,9050 nm; E −13,60 / −3,40 / −1,51 / −0,38 eV |
| **Menengah:** 3 → 2 | 1,89 eV; 656,5 nm; Balmer; merah |
| **Menengah:** 2 → 1 | 10,20 eV; 121,6 nm; Lyman; ultraungu |
| **Menengah:** 4 → 2 | 2,55 eV; 486,3 nm; biru |
| **Menengah:** 4 → 3 | 0,66 eV; 1.876 nm; Paschen; inframerah |
| **Menengah:** 2 → 3 | penyerapan; 1,89 eV; 656,5 nm |
| **Menengah:** 3 → 3 | "tidak ada transisi" |
| **Lanjut:** silikon 300 K | kT 0,02585 eV; Eg/kT 43,3; faktor 3,9×10⁻¹⁰; batas 1.107 nm (inframerah) |
| **Lanjut:** silikon 350 K / 500 K | faktor relatif terhadap 300 K: 22,1 / 5,79×10³ (hanya faktor ini; pembawa nyata naik lebih banyak) |
| **Lanjut:** germanium / GaAs 300 K | faktor 2,9×10⁻⁶ / 1,2×10⁻¹²; batas 1.879 / 873 nm |
| **Lanjut:** intan 300 K | faktor 1,1×10⁻⁴⁶; batas 227 nm; "isolator pada suhu kamar" |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4af. Efek Doppler, desibel, dan layangan (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/doppler.ts` (v = 343,2 m/s pada 20 °C dari `sound.ts`, I₀ = 10⁻¹² W/m²). Pemeriksa fisika harus mengonfirmasi teks rentang pendengaran dan batas layangan.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 440 Hz, vₛ = 20, vₒ = 0 | f′ 467,2 Hz; λ ke pengamat 0,735 m; λ di belakang 0,825 m |
| **Dasar:** vₛ = −20 / vₒ = 30 / keduanya 20 dan 30 | f′ 415,8 / 478,5 / 508,1 Hz |
| **Dasar:** vₛ = 20, vₒ = −20 | f′ 440,0 Hz (sama dengan f) |
| **Menengah:** 1 W, 10 m, N = 1 | I 7,96×10⁻⁴ W/m²; β 89,0 dB; β pada 2r 83,0 dB |
| **Menengah:** N = 2 / 4 / 10 | 92,0 / 95,0 / 99,0 dB (P = 10 W dengan N = 1 juga 99,0 dB) |
| **Menengah:** 0,01 W, 100 m / 100 W, 1 m, N = 10 | 49,0 dB / 139,0 dB |
| **Lanjut:** 440 dan 444 Hz, rasio 1,0 | layangan 4 Hz; periode 0,25 s; rata-rata 442 Hz; selubung 2,0 / 0,0 |
| **Lanjut:** rasio 0,6 / f₂ = 442 / f₂ = 440 | selubung 1,6 / 0,4; 2 Hz; "tidak ada layangan" |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ag. Transformator dan transmisi daya (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/transformer.ts` (trafo ideal; saluran hambatan murni, faktor daya 1).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 220 V, 500 : 100, 10 Ω | Vₛ 44 V; Iₛ 4,4 A; Iₚ 0,88 A; 193,6 W; penurun |
| **Dasar:** 220 V, 500 : 1.000, 100 Ω | Vₛ 440 V; Iₛ 4,4 A; Iₚ 8,8 A; 1,936 kW; penaik |
| **Menengah:** rasio 0,1, 100 W, 90 % | Vₛ 22 V; P masuk 111,1 W; panas 11,1 W; Iₛ 4,55 A; Iₚ 0,505 A |
| **Menengah:** rasio 10, 200 W, 70 % | Vₛ 2.200 V; P masuk 285,7 W; panas 85,7 W; Iₚ 1,30 A |
| **Lanjut:** 10 MW, 100 kV, 10 Ω | I 100 A; rugi 100 kW (1,00 %); ΔV 1,00 kV; ujung 99 kV |
| **Lanjut:** 10 MW, 50 / 220 / 500 kV, 10 Ω | rugi 400 kW / 20,7 kW / 4,00 kW |
| **Lanjut:** 10 MW, 50 kV, 50 Ω | rugi 2,00 MW (20,0 %); ΔV 10,0 kV |
| **Lanjut:** 1 MW, 500 kV, 5 Ω | rugi 20,0 W; daya sampai tampil sedikit di bawah 1 MW (0,99998 MW); ΔV 10,0 V |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ah. Difraksi, kisi, dan lapisan tipis (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/diffraction.ts` (L = 2,0 m tetap; lapisan tipis di udara, tegak lurus).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 600 nm, a 0,20 mm | θ₁ 0,00300 rad = 0,172°; lebar pita pusat 12,0 mm |
| **Dasar:** 600 nm, 0,10 mm / 700 nm, 0,05 mm | 24,0 mm / 56,0 mm (θ₁ 0,802°) |
| **Menengah:** 600 nm, 300 garis/mm | d 3,333 μm; θ₁ 10,37°, θ₂ 21,10°, θ₃ 32,68°; orde maks 5 (64,16°) |
| **Menengah:** 700 nm, 600 garis/mm | orde maks 2 (57,14°); 5 garis terang |
| **Menengah:** 400 nm, 500 garis/mm | orde maks 4 (5λ = d tepat, orde 5 tidak ada) |
| **Menengah:** 400 nm, 100 garis/mm | orde maks 24 (73,74°) |
| **Lanjut:** t 200 nm, n 1,33 | 4nt 1.064 nm (hanya inframerah); R 0,29 / 0,01 / 0,12 / 0,29 pada 450 / 550 / 600 / 650 nm |
| **Lanjut:** t 300 nm, n 1,33 | diperkuat 532 nm (hijau) dan 1.596 nm; R(550) 0,98 |
| **Lanjut:** t 250 nm, n 1,50 | diperkuat 500 nm (hijau) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ai. Mesin kalor dan siklus Carnot (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/carnot.ts` (γ = 5/3, R = 8,314462618 J/(mol·K), n = 0,1 mol, V₁ = 1,00 L).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 600 / 300 K | η 50,0 %; W dan Qc 50,0 J per 100 J; COP pendingin Carnot 1,00; 326,85 °C / 26,85 °C |
| **Dasar:** 1000 / 250 K / 500 / 450 K | η 75,0 % (Qc 25,0 J; COP 0,33) / η 10,0 % (COP 9,00) |
| **Menengah:** 600 / 300 K, 1000 J, 60 % | η Carnot 50,0 %; η 30,0 %; W 300,0 J; Qc 700,0 J |
| **Menengah:** 1000 / 250 K, 2000 J, 100 % | W 1.500,0 J; Qc 500,0 J |
| **Menengah:** 800 / 400 K, 1500 J, 60 % | W 450,0 J; Qc 1.050,0 J |
| **Lanjut:** 600 / 300 K, rasio 2 | P₁ 498,9 kPa pada 1,000 L; P₂ 249,4 pada 2,000; P₃ 44,09 pada 5,657; P₄ 88,19 pada 2,828; Qh 345,8 J; Qc 172,9 J; W 172,9 J; η 50,0 % |
| **Lanjut:** 600 / 300 K, rasio 4 | Qh 691,6 J; W 345,8 J; η 50,0 % |
| **Lanjut:** 1000 / 250 K, rasio 4 | P₃ 6,496 kPa pada 32,00 L; Qh 1.152,6 J; Qc 288,2 J; W 864,5 J; η 75,0 % |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4aj. Perpindahan kalor: konduksi, konveksi, dan radiasi (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/heat-transfer.ts` (σ = 5,670374419×10⁻⁸, b = 2,897771955×10⁻³ m·K; k dan h dibulatkan: **pemeriksa fisika harus mencocokkan**).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** tembaga, 0,5 m, 10 cm², 100 °C | R 1,25 K/W; P 64,0 W; gradien 160 K/m; titik tengah 60,0 °C |
| **Dasar:** styrofoam / aluminium (sama) | R 15.152 K/W, P 0,00528 W / P 37,9 W |
| **Dasar:** tembaga 1,0 m / 20 cm² | 32,0 W / 128 W |
| **Menengah:** batu bata 20 cm, udara diam, 20 °C | R dinding 0,125; R udara 0,0500; P 114,3 W; muka luar 5,71 °C; 71,4 % ΔT di dinding |
| **Menengah:** batu bata, angin kencang | 148,1 W; muka luar 1,48 °C |
| **Menengah:** kaca 0,5 cm, udara diam / angin kencang | 381,0 W (4,8 % ΔT di dinding) / 1.600,0 W |
| **Menengah:** styrofoam 5 cm, udara diam | 24,8 W; 93,8 % |
| **Lanjut:** 5800 K, ε 1,0 | P 6,417×10⁷ W; λ_maks 499,6 nm (hijau) |
| **Lanjut:** 300 K / 600 K | 459,3 W (bersih 0) ; λ_maks 9,659 µm / 7.349 W |
| **Lanjut:** 400 K, ε 0,9 | dipancarkan 1.306 W; diserap 413,4 W; bersih 893,1 W |
| **Lanjut:** 3000 K / 3900 K | λ_maks 965,9 nm (inframerah) / 743,0 nm (merah; T terendah dengan puncak tampak) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4ak. Polarisasi cahaya, hukum Malus, dan sudut Brewster (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/polarization.ts` (polarisator ideal; indeks bias dibulatkan).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** θ 0° / 30° / 45° / 60° / 90° | 50,0 / 37,5 / 25,0 / 12,5 / 0,0 % dari I₀ |
| **Menengah:** Θ 90°, N 0 / 1 / 2 / 3 / 10 | 0,0 / 12,5 / 21,1 / 26,5 / 39,9 % |
| **Menengah:** Θ 60°, N 0 / 1 | 12,5 / 28,1 % |
| **Lanjut:** n 1,50, 0° | R_s = R_p = 4,00 % |
| **Lanjut:** n 1,50, 56° | θ_t 33,55°; R_s 14,58 %; R_p "< 0,01"; R 7,29 % |
| **Lanjut:** n 1,50, 60° / 80° / 85° | R_s 17,66 / 53,86 / 73,23 %; R_p 0,18 / 23,68 / 49,33 % |
| **Lanjut:** sudut Brewster n 1,33 / 1,50 / 2,42 | 53,06° / 56,31° / 67,55° |
| **Lanjut:** n 1,50 tepat di Brewster (56,31°) | R_p 0; R_s 14,79 %; R 7,40 %; θ_t 33,69° (jumlah 90°) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; tebal sinar pantul dan bias tidak melebihi sinar datang |

### 4al. Dioda dan penyearah (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/diode.ts` (Iₛ 1 pA pada 300 K ilustratif, Iₛ(T) dengan E_g = 1,12 eV; penyearah memakai penurunan tetap 0,7 V).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 300 K, V 0,30 / 0,60 / 0,70 | 110 nA / 12,0 mA / 575 mA (peringatan merah di atas 100 mA) |
| **Dasar:** 300 K, V −1,00 | −1,00 pA |
| **Dasar:** V_T pada 250 / 300 / 400 K | 21,54 / 25,85 / 34,47 mV |
| **Dasar:** Iₛ pada 250 / 300 / 400 K | 99,9 aA / 1,00 pA / 120 nA |
| **Dasar:** I pada 0,60 V, 250 / 300 / 400 K | 124 µA / 12,0 mA / 4,35 A (peringatan merah) |
| **Dasar:** tegangan untuk 10 mA, 250 / 300 / 400 K | 0,695 / 0,595 / 0,391 V; dV/dT ≈ −2,0 mV/K (0,575 V pada 310 K) |
| **Menengah:** 5 V, 330 Ω | V_d 0,603 V; I 13,3 mA; V_R 4,40 V |
| **Menengah:** 12 V, 1 kΩ / 1 V, 1 kΩ / 12 V, 100 Ω | 0,599 V, 11,4 mA / 0,517 V, 483 µA / 0,658 V, 113 mA |
| **Lanjut:** 10 V, 470 µF, 500 Ω | V_maks 9,30; V_min 8,59; riak 0,714; rata-rata 8,95 V; perkiraan riak 0,791 V |
| **Lanjut:** 10 V, tanpa kapasitor | V_maks 9,30 V; rata-rata 2,84 V; perkiraan riak tidak tampil |
| **Lanjut:** 20 V, 100 µF, 100 Ω | riak 15,1 V; perkiraan "tidak berlaku" |
| **Lanjut:** 10 V, 2200 µF, 500 Ω | riak 0,163 V (perkiraan 0,169 V) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4am. Induktor dan rangkaian RL (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/inductor.ts` (μ₀ = 1,25663706212×10⁻⁶; layar memakai awalan SI dengan 3 angka penting).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 500 lilitan, 10 cm, 1,0 cm, udara | L 987 µH; energi pada 1 A 493 µJ; A 3,14 cm² |
| **Dasar:** μr 100 / 1000 | L 98,7 mH / 987 mH |
| **Dasar:** N 1000 / ℓ 20 cm / r 2,0 cm | 3,95 mH / 493 µH / 3,95 mH (peringatan ℓ < 10 r untuk r 2,0 cm) |
| **Menengah:** 12 V, 10 Ω, 100 mH, t = 1,0 τ | τ 10,0 ms; I_akhir 1,20 A; I 759 mA (63,2 %); V_L 4,41 V; IR 7,59 V; energi 28,8 mJ (akhir 72,0 mJ) |
| **Menengah:** waktu ke 50 % / 99 % | 6,93 ms / 46,1 ms |
| **Menengah:** t 0 / 3τ / 5τ | 0 A, 12,0 V / 1,14 A, 597 mV / 1,19 A (99,3 %), 80,9 mV |
| **Menengah:** R 20 Ω / 500 mH dan 5 Ω / 2 V, 100 Ω, 10 mH | τ 5,00 ms / 100 ms / 100 µs |
| **Lanjut:** 100 mH, 2,0 A, 1 ms | I/Δt 2,00 kA/s; GGL rata-rata 200 V; energi 200 mJ; daya 200 W |
| **Lanjut:** Δt 10 µs / 10 ms | 20,0 kV, 20,0 kW / 20,0 V |
| **Lanjut:** 500 mH, 5 A, 10 µs | 250 kV; 6,25 J; 625 kW (hanya hasil rumus model linear) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

### 4an. Alat optik: lup, mikroskop, dan teleskop (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/instruments.ts` (titik dekat N = 25 cm; layar memakai `formatNumber`, jadi 5,0× tampil 5×).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** f 5 cm, mata rileks | jarak benda 5 cm, bayangan di tak hingga; M 5× |
| **Dasar:** f 5 cm, titik dekat | jarak benda 4,17 cm; M 6× |
| **Dasar:** f 10 cm, titik dekat / rileks | jarak benda 7,14 cm; M 3,5× / 2,5× |
| **Dasar:** f 2 cm / 20 cm, rileks | 12,5× / 1,25× |
| **Menengah:** 1,0 / 2,5 cm, L 16 cm | M_ob 16×; M_ok 10×; M 160× |
| **Menengah:** 0,5 / 2,5, L 16 dan 0,4 / 1,0, L 20 | 320× dan 1.250× |
| **Menengah:** 2,0 / 5,0, L 10 dan 1,0 / 5,0, L 16 | 25× dan 80× |
| **Lanjut:** 100 / 5 cm | M 20×; panjang 105 cm; Bulan 0,5° menjadi ≈ 10° |
| **Lanjut:** 100 / 10 dan 200 / 2 dan 50 / 10 | 10×, 110 cm; 100×, 202 cm, ≈ 50° (hitungan tepat ≈ 47°); 5×, 60 cm, ≈ 2,5° |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: sudut Bulan 0,5° adalah nilai bulat; hasil kali Menengah dihitung dari nilai tanpa pembulatan (ada catatan di layar); pada perbesaran di atas sekitar 74× diameter Bulan di panggung dibatasi 37 px sehingga keterangan "sebanding" tidak lagi tepat; tabung 16 cm adalah penyederhanaan.

### 4ao. Potensial listrik, energi, dan hukum Gauss (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/potential.ts` (k = 8,9875517923×10⁹; V = 0 di tak hingga).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 2 nC, 0,30 m | V 59,9 V; E 199,7 N/C; energi muatan uji 1 nC 59,9 nJ |
| **Dasar:** 2 nC, 0,60 m / 0,15 m | V 30,0 V, E 49,9 N/C / V 119,8 V, E 798,9 N/C |
| **Dasar:** −5 nC, 0,05 m | V −898,8 V; E 17.975,1 N/C (menuju muatan) |
| **Menengah:** 3 dan −1 nC, d 0,4 m, P 75 % | V 0; titik V = 0 di 0,300 m; energi pasangan −67,4 nJ |
| **Menengah:** P 50 % | V₁ 134,8 V; V₂ −44,9 V; V 89,9 V |
| **Menengah:** 3 dan −3 nC / 1 dan −5 nC (d 0,4 m) | V = 0 di 0,200 m, −202,2 nJ / di 0,067 m, −112,3 nJ |
| **Lanjut:** konduktor 5 nC, R 10 cm, r 5 / 20 cm | E 0, V 449,4 V, Φ 0 / E 1.123,4 N/C, V 224,7 V, Φ 564,7 N·m²/C |
| **Lanjut:** isolator 5 nC, R 10 cm, r 5 / 0 cm | E 2.246,9 N/C, V 617,9 V, muatan dalam 0,625 nC, Φ 70,6 / V 674,1 V |
| **Lanjut:** isolator 1 nC, R 30 cm, r 1 cm | muatan dalam 3,7×10⁻⁵ nC; Φ 4,18×10⁻³ N·m²/C (tidak tampil 0) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: pada gambar Dasar sebagian lingkaran ekipotensial tidak digambar dekat muatan (terlalu rapat; ada catatan di layar); gambar Lanjut berskala tetap 1,5 px/cm.

### 4ap. Medan magnet arus, gaya pada kawat, dan motor listrik (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/magnetic-field.ts` (μ₀ = 4π×10⁻⁷ T·m/A; luas kumparan tetap 20 cm²).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10 A, 5 cm | B 40,0 µT ("setara" medan Bumi); gaya per meter dua kawat 4,00×10⁻⁴ N/m |
| **Dasar:** 20 A, 5 cm / 10 A, 10 cm | 80,0 µT, 1,60×10⁻³ N/m / 20,0 µT, 2,00×10⁻⁴ N/m |
| **Dasar:** 50 A, 1 cm / 1 A, 20 cm | 1,00 mT, 5,00×10⁻² N/m / 1,00 µT, 1,00×10⁻⁶ N/m |
| **Menengah:** 0,10 T, 5 A, 0,5 m, 90° | F 0,250 N |
| **Menengah:** sudut 30° / 45° / 0° | 0,125 N / 0,177 N / 0 N (tidak ada gaya) |
| **Menengah:** 1,00 T, 20 A, 1,0 m, 90° | 20,0 N |
| **Lanjut:** 50 lilitan, 2,0 A, 0,20 T, 90° | τ 0,0400 N·m (maksimum) |
| **Lanjut:** sudut 30° / 150° / 45° / 0° | 0,0200 / 0,0200 / 0,0283 / 0 N·m |
| **Lanjut:** 200, 5,0 A, 0,50 T, 90° | 1,00 N·m |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: rentang medan Bumi "kira-kira 25–65 µT" dan label "setara/lebih lemah/lebih kuat" (dibandingkan pada nilai yang tampil) perlu dikonfirmasi; kalimat bahwa jarum kompas di dekat kawat berarus biasanya menyimpang; gambar jarak P untuk r < 3 cm dibesarkan (ada catatan di layar); kawat dianggap sangat panjang dan medan seragam.

### 4aq. Transistor: saklar dan penguat (diperiksa 2026-12-19)

Nilai acuan dari `src/core/physics/transistor.ts` (V_BE = 0,7 V dan V_CE(jenuh) = 0,2 V tetap; V_T pada 300 K).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 µA, β 100 | aktif; I_c 2,00 mA; V_ce 8,00 V; I_c jenuh 9,80 mA |
| **Dasar:** 100 µA, β 300 | jenuh; I_c 9,80 mA; V_ce 0,20 V; β efektif 98,0 |
| **Dasar:** 0 µA / 95 µA, β 100 | mati, V_ce 10,00 V / aktif, V_ce 0,50 V |
| **Menengah:** 3,0 V, 10 kΩ, β 100 | I_b 230 µA; jenuh; I_c 9,80 mA; V_ce 0,20 V; β efektif 42,6; V_in minimum 1,68 V |
| **Menengah:** 0,5 V / 1,0 V | mati, V_ce 10,00 V / I_b 30,0 µA, aktif, I_c 3,00 mA, V_ce 7,00 V |
| **Menengah:** 5,0 V, 100 kΩ, β 100 / β 300 | I_b 43,0 µA, aktif, V_in minimum 10,50 V / jenuh, 3,97 V |
| **Lanjut:** 2,0 mA, 1,0 kΩ, 5 mV | V_T 25,85 mV; g_m 77,4 mS; A_v −77,4; keluaran 387 mV; V_ce 10,00 V |
| **Lanjut:** 2,0 mA, 2,0 kΩ | A_v −155; keluaran 774 mV |
| **Lanjut:** 5,0 mA, 2,0 kΩ, 5 mV / 4 mV | V_ce 2,00 V; 1,93 V terpotong di −1,80 V / 1,55 V tidak terpotong |
| **Lanjut:** sinyal 11 mV | peringatan sinyal kecil |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model V_BE dan V_CE(jenuh) tetap (nilai buku teks); batas 10 mV adalah aturan praktis modul ini; hambatan keluaran r_o diabaikan; lampu dimodelkan 1 kΩ tetap dengan kecerahan (I_c/I_c,jenuh)²; di rentang slider keluaran hanya terpotong di sisi jenuh.

### 4ar. Gerak relatif: perahu di sungai dan hujan dari mobil (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/relative-motion.ts` (fisika Galileo; sungai selebar 60 m, jarak awal kendaraan 100 m).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** A 20, B 10 m/s | v_AB 10 m/s; menyusul dalam 10,0 s; A menempuh 200 m |
| **Dasar:** A 20, B −10 | 30 m/s; berpapasan 3,33 s; 66,7 m |
| **Dasar:** A 10, B 20 | −10 m/s; tidak bertemu |
| **Dasar:** A 30, B −30 / A 0, B −20 | 60 m/s, 1,67 s / 20 m/s, 5,00 s |
| **Menengah:** u 3, w 2, θ 0° | komponen 3,00 dan 2,00 m/s; laju tanah 3,61 m/s; 20,0 s; hanyut 40,0 m ke hilir; θ₀ 41,8° |
| **Menengah:** u 3, w 2, θ 40° / 45° | hanyut 1,87 m ke hilir / 3,43 m ke hulu (28,3 s) |
| **Menengah:** u 4, w 2, θ 30° | 17,3 s; tepat di seberang; θ₀ 30,0° |
| **Menengah:** u 2, w 3, θ 0° | hanyut 90,0 m; tidak ada haluan tanpa hanyutan |
| **Menengah:** u 5, w 0, θ 80° | 340 m ke hulu; 69,1 s |
| **Lanjut:** mobil 15, hujan 8, angin 0 | laju relatif 17,0 m/s; 61,9° dari depan |
| **Lanjut:** angin 5 / −5 | 12,8 m/s, 51,3° / 21,5 m/s, 68,2° |
| **Lanjut:** mobil 0, angin 5 / mobil 5, angin 5 | 9,43 m/s, 32,0° dari belakang / 8,00 m/s, 0,0° (tegak) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: penjumlahan kecepatan Galileo hanya baik jika laju jauh di bawah c; rentang laju hujan sampai 10 m/s sedikit di atas laju jatuh hujan nyata (ada catatan di layar).

### 4as. Penguat operasional (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/op-amp.ts` (model ideal; rel ±12 V, keluaran ±10,5 V, GBW 1 MHz: nilai ilustratif).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 kΩ, 10 kΩ, 1,0 V | A −2,00; V_out −2,00 V; I 100 µA; V(−) 0 V (titik ungu) |
| **Dasar:** 100 kΩ, 1 kΩ, 2,0 V | diminta −200 V, terpotong −10,50 V; I 124 µA; V(−) +1,88 V (titik merah) |
| **Dasar:** 100 kΩ, 10 kΩ, 1,1 V | diminta −11,00 V; mencapai −10,50 V |
| **Menengah:** R_f 20 kΩ, 1,0 V | A 3,00; 3,00 V |
| **Menengah:** R_f 20 kΩ, 3,6 V / 4,0 V | diminta 10,80 V / 12,00 V; mencapai 10,50 V |
| **Menengah:** R_f 0, 1,0 V | A 1,00; 1,00 V (pengikut tegangan) |
| **Lanjut:** R_f 9 kΩ, 50 kHz | A 10,0 (20,0 dB); f_c 100 kHz; |A| 8,94; fase 26,6°; keluaran 894 mV |
| **Lanjut:** R_f 9 kΩ, 100 kHz | |A| 7,07 (17,0 dB); 45,0° |
| **Lanjut:** R_f 100 kΩ, 50 kHz | A 101 (40,1 dB); f_c 9,90 kHz; |A| 19,6; 78,8°; 1,96 V |
| **Lanjut:** R_f 100 kΩ, 1000 kHz / R_f 1 kΩ, 1000 kHz | |A| 1,00 (0,0 dB), 89,4° / |A| 0,894 (−1,0 dB), 63,4°, 89,4 mV |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: kalimat "penguatan terbuka sering lebih dari seratus ribu kali" dan "penguatan menurun sekitar 1/f di atas f_c"; respons satu kutub disederhanakan; laju perubahan (slew rate) tidak dimodelkan (ada catatan di layar).

### 4at. Mata, cacat mata, dan kacamata (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/eye.ts` (mata tereduksi, lensa-retina 17 mm; lensa kacamata menempel pada mata).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 cm, titik dekat 25 cm | +60,8 D; rileks +58,8 D; akomodasi 2,00 D (maks 4,00 D); 17,00 mm; jelas |
| **Dasar:** 10 cm, titik dekat 25 cm | butuh 10,00 D > 4,00 D; bayangan 18,93 mm di belakang retina; kabur |
| **Dasar:** 500 cm / 25 cm dengan titik dekat 50 | +59,0 D, akomodasi 0,20 D, jelas / 4,00 D > 2,00 D, kabur |
| **Menengah:** PR 50, objek 100 cm | P −2,00 D; f −50 cm; bayangan maya 33,3 cm; tanpa kacamata kabur, dengan kacamata jelas |
| **Menengah:** PR 50, objek 25 cm | bayangan maya 16,7 cm; dengan kacamata kabur, tanpa kacamata jelas |
| **Menengah:** PR 200, objek 500 / PR 25, objek 500 | P −0,50 D, 142,9 cm, jelas / P −4,00 D, 23,8 cm, kabur |
| **Lanjut:** PP 100, jarak baca 25 cm | +3,00 D; f 33,3 cm; bayangan maya 100 cm; tanpa kacamata kabur, dengan kacamata jelas |
| **Lanjut:** PP 150, 20 cm / PP 60, 40 cm | +4,33 D, f 23,1 cm / +0,83 D, f 120 cm |
| **Lanjut:** PP 30, jarak baca 40 cm | tidak perlu lensa; jelas |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model mata tereduksi dan jarak lensa-mata nol; di Menengah titik dekat dianggap tetap 25 cm (dengan PR 50 cm titik dekat bergeser ke 50 cm; mata nyata lebih fleksibel); di Lanjut titik jauh tetap di tak hingga; jumlah suku di Dasar ditampilkan dengan tanda ≈ karena pembulatan; geseran titik fokus pada gambar dibesar-besarkan; modul tidak memberi saran kesehatan.

### 4au. Partikel bermuatan di medan listrik dan magnet (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/charged-particle.ts` (massa deuteron 3,3435837724×10⁻²⁷ kg dan alfa 6,6446573357×10⁻²⁷ kg: nilai CODATA 2018 untuk dikonfirmasi pemeriksa).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** E 10 kV/m, v 20 km/s (B 0,50 T) | laju lolos 20,0 km/s; gaya bersih 0; lurus |
| **Dasar:** v 30 / 10 km/s | +5,00 kN/C (membelok ke atas) / −5,00 kN/C (ke bawah) |
| **Menengah:** proton, 2000 V, 0,20 T | v 619 km/s; r 3,23 cm; 2r 6,46 cm |
| **Menengah:** deuteron / alfa | 438 km/s, 4,57 cm, 9,14 cm / 439 km/s, 4,55 cm, 9,11 cm (selisih 0,291 mm) |
| **Menengah:** proton 500 V atau 0,40 T | 2r 3,23 cm |
| **Menengah:** 5000 V, 0,10 T | proton 20,4 cm; deuteron 28,9 cm; alfa 28,8 cm (selisih 0,920 mm) |
| **Lanjut:** proton, 1,0 T, 0,50 m | non-relativistik 15,2 MHz, 47,9 Mm/s, 12,0 MeV; dari momentum v/c 0,158, γ 1,013, 11,9 MeV, 15,1 MHz; peringatan |
| **Lanjut:** proton, 1,0 T, 0,30 m / 0,35 m | v/c 0,095, 4,30 MeV, tanpa peringatan / v/c 0,111, peringatan |
| **Lanjut:** deuteron / alfa, 1,0 T, 0,50 m | 7,63 MHz, 24,0 Mm/s, 5,99 MeV; v/c 0,080, 5,98 MeV, 7,60 MHz / 7,68 MHz, 24,1 Mm/s, 12,1 MeV; 0,080, 12,0 MeV, 7,65 MHz |
| **Lanjut:** proton, 2,0 T, 0,50 m | 0,304, γ 1,050, 46,7 MeV, 29,0 MHz; peringatan |
| **Lanjut:** alfa, 2,0 T, 1,00 m | non-relativistik 193 MeV; dari momentum 0,306, γ 1,050, 188 MeV, 14,6 MHz |
| **Lanjut:** proton, 2,0 T, 1,00 m | non-relativistik 192 MeV; dari momentum 0,538, γ 1,187, 175 MeV, 25,7 MHz |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: ambang peringatan v/c > 0,1 adalah patokan modul ini; siklotron memakai satu frekuensi sehingga turunnya frekuensi edar tidak dikoreksi; medan dianggap seragam; peluruhan energi besar hanya hasil rumus model; rumus relativistik dari momentum p = qBR perlu dikonfirmasi.

### 4av. Aerodinamika: gaya angkat dan hambatan udara (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/aerodynamics.ts` (ρ₀ 1,225 kg/m³, g 9,80665 m/s², S 16 m²; layar menampilkan gaya dalam kN mulai 1000 N).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 m/s, 4°, 800 kg | q 1.531 Pa; C_L 0,439; L 10,7 kN; berat 7,85 kN; L/W 1,37; laju L = W 42,7 m/s |
| **Dasar:** 8° / 0° | L 21,5 kN (laju L = W 30,2 m/s) / L 0 (tidak ada gaya angkat) |
| **Dasar:** 100 m/s, 4° / 45 m/s, 4° | 43,0 kN / 8,70 kN |
| **Dasar:** 1200 kg, 50 m/s, 4° | L/W 0,913; laju L = W 52,3 m/s |
| **Dasar:** 100 m/s, 12°, 1200 kg | C_L 1,32; L 129 kN; panah dipotong |
| **Menengah:** bola, 10 cm, 0,1 kg | A 0,00785 m²; v_t 20,8 m/s; t₉₅ 3,89 s; v(2 s) 15,3 m/s; Re 1,39×10⁵; gaya hambat 0,981 N |
| **Menengah:** cakram / tetesan, 10 cm, 0,1 kg | v_t 13,2 m/s, Re 8,80×10⁴, t₉₅ 2,47 s / v_t 71,4 m/s, Re 4,76×10⁵ (tanpa krisis tajam) |
| **Menengah:** bola 0,4 kg / 1,0 kg | v_t 41,7 m/s, Re 2,78×10⁵ / 65,9 m/s, 4,39×10⁵: peringatan krisis hambatan |
| **Menengah:** bola 2 cm, 10 kg / tetesan 2 cm, 10 kg | v_t 1.041 m/s / 3.569 m/s: model tidak berlaku (melebihi laju bunyi) |
| **Lanjut:** 60 m/s, 0 m, 800 kg | C_L 0,222; C_D 0,0325; hambatan 1,15 kN (parasit 1,06 kN, induksi 86,8 N); L/D 6,85; laju hambatan minimum 32,1 m/s; L/D maks 12,9 |
| **Lanjut:** 30 m/s / 100 m/s, 0 m | 612 N (parasit 265 N, induksi 347 N), L/D 12,8 / 2,97 kN, L/D 2,64 |
| **Lanjut:** 60 m/s, 3000 m | ρ 0,909 kg/m³; C_L 0,300; 902 N |
| **Lanjut:** 30 m/s, 6000 m | ρ 0,660 kg/m³; C_L 1,65: peringatan di atas batas model; kurva putus-putus di bawah 33,6 m/s |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: C_L = 2πα (sayap tipis) hanya kira-kira dan stall tidak dimodelkan; koefisien C_d (0,47, 1,17, 0,04), C_D0 0,030, e 0,8, AR 8, ν_udara 1,5×10⁻⁵ m²/s adalah nilai buku teks yang dibulatkan dan ilustratif; ambang Reynolds 10³ dan 2×10⁵, serta peringatan kompresibilitas di atas 100 m/s dan batas laju bunyi 340 m/s, adalah patokan modul ini; penjelasan gaya angkat (Bernoulli ditambah pembelokan udara ke bawah) perlu dikonfirmasi.

### 4aw. Rangkaian logika digital: gerbang, penjumlah, dan inverter CMOS (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/digital-logic.ts`. Slider V_in dalam langkah 5 % V_DD, jadi 0,6 V pada 1,8 V tidak bisa dipilih (dipakai 35 % = 0,63 V).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** keluaran Q untuk A,B = 00, 01, 10, 11 | AND 0001; OR 0111; NAND 1110; NOR 1000; XOR 0110; XNOR 1001; NOT: A=0 → 1, A=1 → 0 (B tidak dipakai, tabel dua baris) |
| **Menengah:** 11 + 6, C_in 0 | bit hasil 0001 (nilai 1); carry per tingkat 0,1,1,1; C_out 1; jumlah 17; peringatan luap (17 − 16 = 1) |
| **Menengah:** 5 + 3 / 9 + 6 | 1000₂ = 8, tanpa luap / 1111₂ = 15, tanpa carry |
| **Menengah:** 15 + 15 + 1 / 15 + 0 + 1 | hasil 1111 (15), C_out 1, jumlah 31 / hasil 0000, C_out 1 (16) |
| **Lanjut:** awal (1,8 V; 0,5 V; 25 %; 100 MHz) | V_in 0,450 V; V_out 1,800 V; NMOS putus, PMOS linear; V_IL 0,800 V; V_IH 1,000 V; NM_L = NM_H = 0,800 V; P 3,24 μW; E 32,4 fJ; tingkat logika masukan 0 |
| **Lanjut:** 1,8 V; 0,5 V; V_in 35 % / 50 % / 65 % | V_out 1,787 V (NMOS jenuh, PMOS linear) / 0,900 V (keduanya jenuh) / 0,013 V (NMOS linear, PMOS jenuh) |
| **Lanjut:** tingkat logika masukan pada 1,8 V; 0,5 V | 0 pada 0–40 %; tak tentu pada 45–55 % (V_out 1,689 V pada 45 %); 1 pada 60–100 % |
| **Lanjut:** 1,0 V; V_t 0,5 V | V_t dibatasi 0,4 V (pesan di layar); V_IL 0,475 V; V_IH 0,525 V |
| **Lanjut:** 1,8 V; 0,3 V / 5,0 V; 1,0 V | V_IL 0,750 V, V_IH 1,050 V / V_IL 2,125 V |
| **Lanjut:** daya pada 100 MHz | 2,0 V → 4,00 μW; 1,0 V → 1,00 μW; 5,0 V → 25,0 μW; 1,8 V pada 200 MHz → 6,48 μW; 5,0 V; 0,2 V; 1000 MHz → 250 μW |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model inverter adalah ideal (transistor sama kuat, hukum kuadrat, tanpa modulasi panjang kanal dan tanpa kebocoran), sehingga batas derau hanya menunjukkan tren; kurva vertikal di V_DD/2 adalah akibat model ideal; C beban 10 fF dan aktivitas 1 adalah ilustrasi; klaim tentang turunnya V_DD pada chip dan tentang kebocoran perlu dikonfirmasi; penempatan modul di kelompok "Fisika modern" perlu keputusan.

### 4ax. Efek Hall: tegangan Hall dan pembawa muatan (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/hall-effect.ts` (lebar w = 4 mm, panjang L = 10 mm). Tanda V_H = V_atas − V_bawah: elektron memberi V_H positif, lubang negatif.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** silikon tipe-n, 10 mA, 100 mT, t = 100 μm | V_H +6,24 mV; R_H −6,24×10⁻⁴ m³/C |
| **Dasar:** silikon tipe-p, 10 mA, 100 mT | V_H −6,24 mV |
| **Dasar:** tipe-n, 20 mA / 500 mT | +12,5 mV / +31,2 mV; tipe-p 20 mA, 500 mT → −62,4 mV |
| **Dasar:** tembaga, 10 mA, 100 mT / 20 mA, 500 mT | +0,734 nV / +7,34 nV (catatan: tembaga sangat kecil karena n besar) |
| **Menengah:** tipe-n, 10 mA, 100 mT, t = 100 μm | laju hanyut 15,6 m/s; E_H 1,56 V/m; V_H +6,24 mV; n dihitung balik 1,00×10²² m⁻³ |
| **Menengah:** tipe-n, t = 500 / 250 / 50 μm | 3,12 m/s, 312 mV/m, +1,25 mV / +2,50 mV / +12,5 mV |
| **Menengah:** tipe-p, t = 500 μm | V_H −1,25 mV |
| **Menengah:** tembaga, awal | laju hanyut 1,84 μm/s; n 8,50×10²⁸ m⁻³ |
| **Lanjut:** tipe-n, 10 mA, 100 mT, t = 100 μm | ρ 5,20×10⁻³ Ω·m; μ_H 0,120 m²/(V·s); tan θ 0,0120, θ 0,688°; V 1,30 V; \|V_H\|/V 0,00480; S 6,24 V/(A·T); P 13,0 mW |
| **Lanjut:** tipe-n, 500 mT / t = 500 μm / t = 50 μm | θ 3,43°, V_H +31,2 mV / V 260 mV, S 1,25 V/(A·T) / S 12,5 V/(A·T) |
| **Lanjut:** tipe-p, 20 mA, t = 50 μm | V 15,6 V; P 312 mW |
| **Lanjut:** ρ tembaga / tipe-p; θ pada 100 mT tembaga / tipe-p | 1,67×10⁻⁸ Ω·m / 1,56×10⁻² Ω·m; 0,0252° / 0,229° |
| **Lanjut:** tembaga, awal | S 734 nV/(A·T); batang bahan memakai skala log 1 pV sampai 1 V |
| **Lanjut:** konstanta von Klitzing | h/e² = 25.812,807 Ω |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model satu jenis pembawa muatan dengan n dan μ tetap, nilai bahan dibulatkan dan ilustratif (tembaga n 8,5×10²⁸, silikon 10²² m⁻³); faktor Hall, pembawa ganda, magnetoresistansi, dan suhu tidak dimodelkan; konvensi tanda V_H dan penjelasan lubang perlu dikonfirmasi; satu kalimat tentang efek Hall kuantum (R_K) dan tahun penemuan Hall (1879) perlu dicek; kalimat "sensor Hall umumnya dari semikonduktor" sudah dilunakkan.

### 4ay. Laser dan emisi terstimulasi: inversi populasi dan ambang laser (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/laser.ts`; layar Lanjut menampilkan empat angka penting. Energi foton: rubi 2,861×10⁻¹⁹ J = 1,786 eV; Nd:YAG 1,867×10⁻¹⁹ J = 1,165 eV.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** f₂ 20 %, 5 foton masuk | 0,4 foton keluar per foton masuk, 2 foton keluar, peredam |
| **Dasar:** 50 %, 5 / 80 %, 5 / 100 %, 10 / 0 %, 1 | 1,0 dan 5 keluar / 1,6 dan 8 / 2,0 dan 20 / 0 |
| **Menengah:** rubi x 0,5, 300 K | N₂/N₁ 1,00×10⁻³⁰; W 167 s⁻¹; f₂ 0,333; ΔN/N −0,333; g −13,2 m⁻¹ |
| **Menengah:** rubi x 1,0 / x 5, 6000 K | W 333 s⁻¹, ΔN/N 0, g 0 / N₂/N₁ 0,0316, f₂ 0,833, ΔN/N 0,667, g 26,3 m⁻¹ |
| **Menengah:** Nd:YAG x 0,1, 6000 K | N₂/N₁ 0,105; W 435 s⁻¹; ΔN/N 0,0909; g 351 m⁻¹ |
| **Menengah:** Nd:YAG x 1 | W 4.348 s⁻¹; g 1.932 m⁻¹ |
| **Lanjut:** Nd:YAG, R₂ 90 %, L 10 cm, pompa 200 % | g_th 1,527 m⁻¹; ΔN_th/N 3,951×10⁻⁴; W_th 1,719 s⁻¹; W 3,437 s⁻¹; G₀ 1,357, aktual 1; P 43,18 W (300 % → 86,36 W) |
| **Lanjut:** Nd:YAG 90 / 10 / 100 % | G₀ 1,000; P 0 W; "tepat di ambang" |
| **Lanjut:** Nd:YAG 50 / 5 / 200 % | g_th 7,931; W_th 8,943; G₀ 0,6139; P 0 W; "di bawah ambang" |
| **Lanjut:** Nd:YAG 99 / 20 / 300 % | W_th 1,154 s⁻¹; P 14,29 W |
| **Lanjut:** rubi 90 / 10 / 200 % | ΔN_th/N 0,03865; W_th 360,1 s⁻¹; G₀ 13,41; P 763,4 W |
| **Lanjut:** rubi 50 / 20 / 300 % | g_th 2,733 m⁻¹; W_th 382,9 s⁻¹; P 5,262 kW |
| **Lanjut:** R₂ terbaik Nd:YAG, pompa 200 % | L 20 cm → 74 % dengan 91,57 W (33,24 W pada 50 %, 8,152 W pada 99 %); L 10 cm → 86 % dengan 45,79 W |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: data medium (λ, τ, σ, kerapatan atom) adalah nilai buku teks yang dibulatkan dan ilustratif, perlu dicek; model tunak dengan pompa seragam, tanpa jenuh serapan dan efisiensi pompa; rugi dalam α = 1 m⁻¹ dan jari-jari batang 3 mm adalah pilihan ilustratif; daya rubi (ratusan watt sampai kilowatt) adalah daya sesaat model karena laser rubi umumnya berdenyut; bobot statistik tingkat dianggap sama; klaim arah berkas (emisi terstimulasi dan rongga) dan satu kalimat tentang koherensi perlu dikonfirmasi; tidak ada klaim keselamatan laser.

### 4az. Gaya Coriolis dan kerangka berputar (diperiksa 2026-12-21)

Nilai acuan dari `src/core/physics/coriolis.ts`. Meja putar R = 2 m; kecepatan sudut positif = berlawanan arah jarum jam; gerak dibelokkan ke kanan (ccw) atau ke kiri (cw).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 15 rpm, v 2,0 m/s, ccw | ω 1,571 rad/s; t 1,000 s; meja berputar 90°; titik tiba (0; −2) m (ke kanan); busur 3,142 m; lintasan di meja 2,647 m; dari luar 2,000 m |
| **Dasar:** 10 rpm, v 1,0 m/s | t 2,000 s; 120°; (−1; −1,732) m; busur 4,189 m; lintasan 3,030 m |
| **Dasar:** 5 rpm, v 4,0 m/s | t 0,500 s; 15°; (1,932; −0,518) m; busur 0,5236 m; lintasan 2,023 m |
| **Dasar:** 30 rpm, v 0,5 m/s | t 4,000 s; 720° (dua putaran); titik tiba (2; 0) m tepat di tanda merah; lintasan 12,86 m |
| **Dasar:** 0 rpm / 15 rpm cw | lintasan lurus 2,000 m / titik tiba (0; 2) m, ke kiri |
| **Dasar:** putaran bulat (15 rpm, 0,5 m/s) | 360°, bola tiba tepat di tanda merah walau lintasan di meja tetap melengkung; catatan putaran bulat tampil |
| **Menengah:** m 0,5 kg, ω 2, r 1, u 1 | F sentrifugal 2,000 N; F Coriolis = N 2,000 N; a pusat 4,000 m/s²; a singgung 4,000 m/s²; T tali = F sentrifugal |
| **Menengah:** m 1, ω 3, r 2, u 2 / m 2, ω 5, r 2, u 2 | 18,00 N dan 12,00 N / 100,0 N dan 40,00 N |
| **Menengah:** m 0,1, ω 0,5, r 0,5, u 0 | 0,01250 N dan 0 N (tanpa gaya Coriolis) |
| **Lanjut:** 40°, 20 m/s, 12 jam, 2 hPa per 100 km | f 9,375×10⁻⁵ s⁻¹; T 18,62 jam; R 213,3 km; (−168,2; −344,6) km ke kanan; Foucault 37,24 jam; v_g 17,42 m/s |
| **Lanjut:** 45°, 10 m/s, 12 jam; −45° | R 96,97 km; (−93,78; −121,6) km; di −45° y +121,6 km (ke kiri) |
| **Lanjut:** 80°, 5 m/s, 24 jam | R 34,81 km; (−5,444; −0,4283) km; Foucault 24,30 jam |
| **Lanjut:** 10° | f 2,533×10⁻⁵ s⁻¹; T 68,92 jam; Foucault 137,8 jam; v_g 64,47 m/s; catatan |φ| < 15° |
| **Lanjut:** 0° (ekuator) | f 0; R, T, Foucault "tak terhingga"; v_g "tidak berlaku (f = 0)"; lintasan lurus; 40 m/s dan 24 jam → peringatan v·t = 3.456 km > 1000 km |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model bidang-f dengan f tetap hanya perkiraan untuk jarak sampai beberapa ratus kilometer; manik pada batang diberi tali yang diulur dengan laju tetap supaya u konstan (tambahan di luar spec awal), perlu dikonfirmasi; v_g bergantung pada gradien tekanan yang dipilih dan bukan prakiraan; Ω = 2π / hari sideris, ρ = 1,225 kg/m³ (ISA); kalimat tentang bak mandi (arah putaran tidak ditentukan gaya Coriolis dalam keadaan sehari-hari) perlu dikonfirmasi.

### 4ba. Hukum Hubble dan kosmologi dasar (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/cosmology.ts`. Model alam semesta datar dengan materi (Ωm) dan konstanta kosmologi (ΩΛ = 1 − Ωm); jarak dalam Mpc (1 Mpc = 3,2616 juta tahun cahaya), waktu dalam miliar tahun.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** H₀ 70, d 100 Mpc | v 7.000 km/s; z 0,02335; λ 671,6 nm (Δλ 15,3 nm); 326,2 juta tahun cahaya |
| **Dasar:** H₀ 70, d 400 | v 28.000 km/s; z 0,09340; λ 717,6 nm; 1.304,6 juta tahun cahaya |
| **Dasar:** H₀ 60, d 10 | v 600 km/s; z 0,002001; λ 657,6 nm (Δλ 1,3 nm) |
| **Dasar:** H₀ 80, d 400 | v 32.000 km/s; z 0,1067; λ 726,4 nm; catatan "z > 0,1: z ≈ v/c makin kasar" tampil |
| **Menengah:** H₀ 70, Ωm 0,30 | t₀ 13,47; 1/H₀ 13,97; t₀H₀ 0,964; c/H₀ 4.283 Mpc; a(t₀/2) 0,5614 |
| **Menengah:** H₀ 70, Ωm 1,00 | t₀ 9,312 (t₀H₀ 0,667); a(t₀/2) 0,6300 |
| **Menengah:** H₀ 60, Ωm 0,10 | t₀ 20,82; 1/H₀ 16,30; t₀H₀ 1,278; c/H₀ 4.997 Mpc |
| **Menengah:** H₀ 80, Ωm 1,00 / H₀ 70, Ωm 0,25 | t₀ 8,148; 1/H₀ 12,22; c/H₀ 3.747 Mpc / t₀ 14,16; t₀H₀ 1,014 |
| **Lanjut:** H₀ 70, Ωm 0,30, z 0,1 | D_C 418,5; D_L 460,3; D_A 380,4 Mpc; lookback 1,301; m−M 38,32; Doppler 0,0950 c |
| **Lanjut:** z 1,0 | D_C 3.303,8 Mpc; lookback 7,715; D_L 6.607,7; D_A 1.651,9; m−M 44,10; H₀D_C 231.268 km/s (0,7714 c); Doppler 0,6000 c |
| **Lanjut:** z 2,0 | D_C 5.179,9; lookback 10,24; D_L 15.539,6; D_A 1.726,6; m−M 45,96; H₀D_C 1,209 c; Doppler 0,8000 c |
| **Lanjut:** z 2,0, H₀ 60, Ωm 0,10 / H₀ 80, Ωm 1,00 | D_C 7.666,3; lookback 14,53; D_L 22.998,9; D_A 2.555,4 / D_C 3.167,7; lookback 6,580; D_L 9.503,0; D_A 1.055,9 |
| **Lanjut:** puncak D_A, H₀ 70, Ωm 0,30 | sekitar z ≈ 1,6 (1.747,6 Mpc); H₀D_C melewati c sekitar z ≈ 1,46 |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: model datar dengan materi dan Λ saja (tanpa radiasi, lengkungan, dan Λ yang berubah); H₀ diukur berbeda menurut metode (sekitar 67 sampai 73 km/s/Mpc) dan rentang slider 60 sampai 80 hanya ilustrasi; Ωm terbaik sekitar 0,3 perlu dikonfirmasi; H₀·D_C yang melebihi c dan puncak D_A adalah tambahan di luar spec awal; pernyataan bahwa pergeseran merah kosmologis adalah peregangan ruang (bukan efek Doppler biasa) dan bahwa 1/H₀ dekat usia hanya kebetulan perlu dikonfirmasi; tidak ada klaim tentang nasib alam semesta.

### 4bb. Pemuaian zat: panjang, volume, air, dan bimetal (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/thermal-expansion.ts`. Suhu acuan 20 °C; koefisien nilai buku teks yang dibulatkan (aluminium 23, kuningan 19, tembaga 17, besi 12, kaca 9, semua ×10⁻⁶ /K; etanol 1,1×10⁻³, gliserin 5,0×10⁻⁴, raksa 1,8×10⁻⁴ /K).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** besi, 50 cm, 100 °C | ΔL 0,480 mm (L 500,480 mm); ΔA pelat 4,800 cm²; diameter lubang bertambah 0,2400 mm |
| **Dasar:** aluminium, 100 cm, −20 °C | ΔL −0,920 mm (L 999,080 mm); ΔA −18,400 cm²; Δd −0,4600 mm |
| **Dasar:** aluminium, 100 cm, 120 °C | ΔL 2,300 mm; ΔA 46,000 cm²; Δd 1,1500 mm |
| **Dasar:** tembaga, 10 cm, 80 °C / semua bahan pada 20 °C | ΔL 0,102 mm; ΔA 0,204 cm² / semua perubahan 0 (0,000 mm) |
| **Menengah:** air, 200 mL, 40 °C | ΔV 1,2077 mL; wadah 0,1080; tumpah 1,0997 mL; V 201,21 mL |
| **Menengah:** air, 200 mL, 4 °C / 0 °C | ΔV −0,3536; wadah −0,0864; turun 0,2672 mL; V 199,65 / ΔV −0,3273; turun 0,2193 mL |
| **Menengah:** air, 200 mL, suhu paling kecil volume | "Perubahan volume cairan" paling negatif pada 4 °C (3 °C −0,3521; 5 °C −0,3520); permukaan di leher labu paling rendah sekitar 6 °C (turun 0,2717 mL) |
| **Menengah:** etanol / gliserin / raksa, 200 mL, 40 °C | ΔV 4,4000 dan tumpah 4,2920 / 2,0000 dan 1,8920 / 0,7200 dan 0,6120 mL |
| **Menengah:** etanol, 500 mL, 0 °C; 20 °C | ΔV −11,0000; wadah −0,2700; turun 10,7300 mL; pada 20 °C "Tepat penuh" |
| **Lanjut:** aluminium dan besi, h 1,0 mm, L 10 cm, 120 °C | R 0,6061 m; ujung 8,231 mm; sudut 9,454°; ΔT untuk 5 mm 60,61 K |
| **Lanjut:** aluminium dan besi, h 0,5 mm, L 20 cm, 120 °C / 0 °C | R 0,3030 m; 63,64 mm; 37,82°; 7,576 K / R 1,515 m; 13,18 mm; menekuk ke sisi aluminium |
| **Lanjut:** kuningan dan besi, h 2,0, L 5, 120 °C | R 1,905 m; 0,6562 mm; 1,504°; 761,9 K (catatan di luar rentang slider) |
| **Lanjut:** tembaga dan besi, h 1,0, L 10, 70 °C; pada 20 °C | R 2,667 m; 1,875 mm; 2,149°; 133,3 K; pada 20 °C R tak terhingga, ujung 0 |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: koefisien dibulatkan dan dianggap tetap (cairan sekitar 10 % beda antar sumber); rumus massa jenis air (Tanaka dkk. 2001) dan nilainya perlu dicek; rumus bimetal mengandaikan ketebalan dan modulus elastis sama (Timoshenko); contoh sehari-hari (sambungan rel, tutup botol, kawat, danau membeku dari atas) perlu dikonfirmasi; gambar memakai faktor pembesaran yang tertulis di layar.

### 4bc. Pesawat sederhana: tuas, bidang miring, dan katrol (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/simple-machines.ts`, g = 9,80665 m/s². KM = gaya beban / gaya kuasa. Tuas sepanjang 2,0 m.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kelas 1, 50 kg, arm 1,0 m / 0,2 m | W 490,3 N; F 490,3 N, KM 1,000 / lengan kuasa 1,8 m, F 54,48 N, KM 9,000 |
| **Dasar:** kelas 1, 100 kg, arm 1,8 m | lengan kuasa 0,2 m; F 8.826 N; KM 0,1111 (panah dibatasi, tertulis di layar) |
| **Dasar:** kelas 2, 50 kg, arm 1,0 / 100 kg, arm 1,8 | F 245,2 N, KM 2,000 / F 882,6 N, KM 1,111 |
| **Dasar:** kelas 3, 50 kg, arm 1,0 / 100 kg, arm 0,2 | lengan beban 2,0 m; F 980,7 N, KM 0,5000 (ujung beban bergerak 2,000 cm tiap 1 cm) / F 9.807 N, KM 0,1000 |
| **Menengah:** 50 kg, 30°, μ 0, h 1 m | F 245,2 N; s 2,000 m; KM 2,000; usaha berguna dan usaha kuasa 490,3 J; efisiensi 100 % |
| **Menengah:** 50 kg, 30°, μ 0,20, h 1 m | F 330,1 N; N 424,6 N; gesekan 84,93 N; KM 1,485; usaha kuasa 660,2 J; efisiensi 74,27 % |
| **Menengah:** 100 kg, 10°, μ 0,10, h 1 m | F 266,9 N; KM ideal 5,759; KM 3,675; usaha kuasa 1.537 J; efisiensi 63,81 % |
| **Menengah:** 100 kg, 60°, μ 0,50, h 2 m | F 1.094 N; KM 0,8960 (tidak menguntungkan); s 2,309 m; usaha kuasa 2.528 J; efisiensi 77,60 % |
| **Lanjut:** 50 kg, n 4, η 80 %, h 2 m | F ideal 122,6 N; F 153,2 N; KM 3,200; tali 8 m; usaha berguna 980,7 J; usaha kuasa 1.226 J (selisih 245,2 J) |
| **Lanjut:** 50 kg, n 1, η 100 % / 80 %, h 2 m | F 490,3 N, tali 2 m, 980,7 J / F 612,9 N, KM 0,8000 |
| **Lanjut:** 50 kg, n 2, η 50 %, h 2 m | F 490,3 N; KM 1,000; usaha kuasa 1.961 J (kalimat rugi terlalu besar) |
| **Lanjut:** 100 kg, n 6, η 60 %, h 1 m | F ideal 163,4 N; F 272,4 N; KM 3,600; tali 6 m; usaha kuasa 1.634 J |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: mesin ideal dengan tuas dan tali tak bermassa, laju tetap; efisiensi katrol adalah satu angka keseluruhan yang dipilih pembelajar, bukan model gesekan tiap katrol; tumpu tuas kelas 3 digambarkan sebagai engsel; klasifikasi contoh sehari-hari (gunting, sekop, pancing, pinset, gerobak, pemecah kemiri) perlu dikonfirmasi; panah gaya memakai skala tetap terhadap panah berat dan memiliki batas panjang.

### 4bd. Skala suhu dan termometer (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/temperature-scales.ts`. 0 °C = 273,15 K; titik tetap: es melebur 0 °C, air mendidih 100 °C.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 25 °C / 0 °C | 20 °R; 77 °F; 298,15 K / 0 °R; 32 °F; 273,15 K |
| **Dasar:** 100 °C / 120 °C | 80 °R; 212 °F; 373,15 K / 96 °R; 248 °F; 393,15 K |
| **Dasar:** −40 °C | −32 °R; −40 °F (sama dengan Celsius); 233,15 K |
| **Menengah:** low −10, high 110, 40 °C | 38 °X; perbandingan 0,40; langkah 1 °X = 0,8333 °C; pembacaan 38 °X kembali ke 40 °C |
| **Menengah:** low 20, high 200, 25 °C | 65 °X; 0,25; langkah 0,5556 °C |
| **Menengah:** low −20, high 80, 100 °C / −20 °C | 80 °X; 1,00; 1,000 °C / −40 °X; −0,20 |
| **Menengah:** low −15, high 190, −15 °C / 85 °C | −45,75 °X; −30,75/205 = −0,15 / 159,25 °X; 174,25/205 = 0,85 (dua desimal) |
| **Lanjut:** p₀ 100 kPa, 100 °C / −100 °C | 136,61 kPa (p/p₀ 1,366; 373,15 K) / 63,39 kPa (0,6339) |
| **Lanjut:** p₀ 100 kPa, 0 °C / −250 °C | 100,00 kPa / 8,475 kPa (23,15 K) |
| **Lanjut:** p₀ 50 kPa, 350 °C; kemiringan | 114,07 kPa (p/p₀ 2,281); 0,1830 kPa/K (p₀ 100: 0,3661) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: 0 °C = 273,15 K (SMP sering membulatkan 273); gas ideal tidak mencair, garis grafik hanya perpanjangan di bawah −250 °C; pernyataan "gas nyata mencair sebelum nol mutlak" (sebagian gas membeku langsung); tidak ada makna kesehatan pada angka suhu.

### 4be. Tekanan udara, bejana berhubungan, barometer, dan manometer (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/air-pressure.ts`, g = 9,80665 m/s². Massa jenis: air 998,2; minyak zaitun 910; raksa 13.595,1 kg/m³ (nilai konvensional 0 °C; `fluid-statics` memakai 13.546 pada 20 °C).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** minyak di atas air, 20 cm / 5 cm / 30 cm | kolom air 18,23 cm (1.785 Pa kedua sisi) / 4,558 cm (446 Pa) / 27,35 cm (2.677 Pa) |
| **Dasar:** air di atas raksa, 20 cm | kolom raksa 1,468 cm; 1.958 Pa |
| **Dasar:** minyak di atas raksa, 20 cm | kolom raksa 1,339 cm; 1.785 Pa (inset diperbesar 4× pada tinggi) |
| **Dasar:** air saja, 20 cm | kedua kaki 20 cm; 1.958 Pa |
| **Menengah:** 0 m | 101,325 kPa = 760,0 mmHg = 1,000 atm; kolom raksa 0,7600 m; kolom air 10,351 m |
| **Menengah:** 1.000 m / 3.000 m | 89,875 kPa = 674,1 mmHg = 0,887 atm; 0,6741 m; 9,181 m / 70,109 kPa = 525,9 mmHg = 0,692 atm; 0,5259 m; 7,162 m |
| **Menengah:** 5.000 m | 54,020 kPa = 405,2 mmHg = 0,533 atm; 0,4052 m; 5,518 m |
| **Lanjut:** gas 120, atm 101 kPa | tekanan ukur 19 kPa; Δh raksa 0,1425 m (142,5 mm); air 1,941 m; minyak 2,129 m |
| **Lanjut:** gas 130, atm 95 kPa | 35 kPa; raksa 0,2625 m; air 3,575 m; minyak 3,922 m |
| **Lanjut:** gas 80, atm 105 kPa | −25 kPa; raksa −0,1875 m (−187,5 mm, sisi terbuka lebih rendah); air −2,554 m; minyak −2,801 m |
| **Lanjut:** gas 100, atm 101 / gas = atm | −1 kPa; raksa −0,0075 m (−7,5 mm) / Δh = 0, permukaan sama tinggi |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: atmosfer standar ICAO (eksponen 5,255876; berlaku di bawah 11 km) adalah model rata-rata; barometer air mengabaikan tekanan uap air; selisih massa jenis raksa dengan `fluid-statics` (sekitar 0,4 %) dijelaskan di layar; pernyataan sejarah Torricelli (abad ke-17, kolom sekitar 76 cm) perlu dikonfirmasi; satuan mmHg dan cmHg.

### 4bf. Bumi, Bulan, dan Matahari: musim, fase Bulan, dan gerhana (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/solar-system.ts` (model sederhana; deklinasi deret Spencer).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** hari 172 (21 Juni), lintang −6 | δ +23,45°; tinggi tengah hari 60,55°; siang 11,65 jam (11 jam 39 menit) |
| **Dasar:** hari 355 (21 Desember), lintang −6 | δ −23,42°; 72,58°; 12,35 jam (12 jam 21 menit) |
| **Dasar:** hari 172, lintang 50 / hari 355, lintang 50 | 63,45°; 16,15 jam / 16,58°; 7,86 jam |
| **Dasar:** hari 80 (21 Maret), lintang −6 | δ −0,07°; 84,07°; 12,00 jam |
| **Dasar:** hari 172, lintang 75 / −75 | 24 jam (siang polar) / 0 jam (malam polar); hari 172 siang polar mulai di lintang 67° |
| **Menengah:** umur 0 / 7 / 14,5 | 0,0°, 0,0 %, Bulan baru, terbit 06:00 / 85,3°, 45,9 %, Kuartal awal, 11:41 / 176,8°, 99,9 %, Purnama, 17:47 |
| **Menengah:** umur 22 / 25 / 29,5 | 268,2°, 51,6 %, Kuartal akhir, 23:53 / 304,8°, 21,5 %, Sabit akhir, 02:19 / 359,6°, 0,0 %, Bulan baru, 05:59 |
| **Lanjut:** terdekat (perigee), u 0° / 12° | total, 100,0 % (Bulan 16,44′, paralaks 60,36′) / sebagian 87,7 % (offset 64,10′, jarak tampak 3,74′) |
| **Lanjut:** rata-rata, u 0° / 12° / 20° | cincin 94,5 % (Bulan 15,54′, paralaks 57,04′) / sebagian 69,7 % (jarak tampak 7,06′) / tidak ada (offset 105,46′) |
| **Lanjut:** terjauh (apogee), u 0° / 12° / 16° | cincin 84,9 % (Bulan 14,73′, paralaks 54,07′) / sebagian 54,5 % / tidak ada; jari-jari sudut Matahari 15,99′ |
| **Lanjut:** terdekat, u 17,5° | sebagian, "kurang dari 0,1 %" tertutup; batas sebagian: 15,96° (terjauh), 16,69° (rata-rata), 17,51° (terdekat) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px |

Catatan untuk pemeriksa: jarak Bulan 363.300 / 384.400 / 405.500 km adalah nilai khas (ekstrem sebenarnya sekitar 356.400 dan 406.700 km); "tempat terbaik" adalah pendekatan paralaks, bukan lintasan bayangan; orbit Bulan dianggap lingkaran; deklinasi Spencer sedikit melewati 23,44° sekitar 21–23 Juni; fakta di luar file fisika (bulan sideris 27,32 hari, Bumi terdekat dari Matahari awal Januari, Matahari dekat titik simpul dua kali setahun, refraksi) perlu dikonfirmasi; tidak ada nama empat musim untuk lintang tropis.

### 4bg. Efek Compton (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/compton.ts` (CODATA 2018). λ_C = 2,4263 pm; m c² = 510,999 keV; elektron bebas dan diam.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** sinar-X 71,1 pm (E 17,438 keV), 90° | Δλ 2,4263 pm; λ' 73,5263 pm; Δλ/λ 3,413 × 10⁻²; E' 16,8626 keV |
| **Dasar:** sinar-X, 45° / 180° | λ' 71,8106 pm, 9,995 × 10⁻³ / λ' 75,9526 pm, 6,825 × 10⁻²; E' 16,3239 keV |
| **Dasar:** cahaya hijau 550 nm, 90° / 180° | Δλ 2,4263 pm, Δλ/λ 4,411 × 10⁻⁶ / 4,852 pm, 8,823 × 10⁻⁶ (terlalu kecil untuk digambar) |
| **Dasar:** gamma 662 keV (1,8729 pm), 90° / 180° | λ' 4,2992 pm; E' 288,390 keV; Δλ/λ 1,296 / 6,7255 pm; 184,350 keV; 2,591 |
| **Dasar:** θ = 0 | Δλ 0; "tidak ada hamburan" |
| **Menengah:** 100 keV, 90° | E' 83,633 keV; K 16,367 keV; K/E 0,1637; φ 39,91°; p_e 130,363 keV/c |
| **Menengah:** 100 keV, 180° / 30° | E' 71,871; K 28,129; K/E 0,2813; φ 0,00° / E' 97,445; K 2,555; φ 72,24° |
| **Menengah:** 1.000 keV, 90° / 10 keV, 90° | E' 338,186; K 661,814; 0,6618; φ 18,68°; p_e 1.055,637 keV/c / E' 9,8081; K 0,1919; φ 44,44° |
| **Menengah:** θ = 0 | K 0, p_e 0, "tidak ada pental" |
| **Lanjut:** 660 keV, 90° | K 371,990 keV; β 0,8155; K_maks 475,806 keV; E'(180°) 184,194 keV; K_maks/E 0,7209 |
| **Lanjut:** 660 keV, 180° / 100 keV, 180° | β 0,8555 / K_maks 28,129 keV; E'(180°) 71,871 keV; β 0,3188 |
| **Lanjut:** 3.000 keV, 180° / 10 keV, 180° | K 2.764,553; E' 235,447; K/E 0,9215; β 0,9878 / K 0,3766; E' 9,6234; β 0,0384 |
| **Lanjut:** tryThis | 45° dan 3.000 keV: K/E 0,6323 (10 keV: 0,0057); K/E terdekat 0,5 pada θ 90°: 510 keV (0,4995) |
| Semua tingkat | tidak ada elemen di luar panggung pada 375 px; "pₑ" tampil dengan spasi benar |

Catatan untuk pemeriksa: elektron dianggap bebas dan diam (elektron terikat memberi puncak tak bergeser); distribusi sudut (Klein–Nishina) tidak dimodelkan; konvensi sudut pental φ diukur dari arah datang di sisi berlawanan dengan foton hambur; penjelasan kegagalan teori gelombang klasik dan pernyataan sejarah (Compton 1923, sinar-X sekitar 71 pm) perlu dikonfirmasi; rumus p_e relativistik dipakai di `view.ts`.

## 5. Perintah verifikasi

- **Cek URL eksternal** (hasil yang diharapkan: tidak ada keluaran. Baris `http://www.w3.org/2000/svg` di berkas adegan dan `src/core/author.ts` (tautan LinkedIn dan GitHub pembuat di footer; hanya tautan yang dibuka saat diklik, bukan request) dan baris `metadataBase` di `src/app/layout.tsx` (alamat dasar metadata, bukan request) dikecualikan; `vendor/gsap/` dan `vendor/web-llm/` dikecualikan karena berisi URL di banner, komentar, dan alamat model; isi `vendor/web-llm/` yang relevan dicatat di `vendor/web-llm/NOTICE.md`):
  ```bash
  grep -rEn "https?://" src next.config.ts public/manifest.webmanifest public/assistant | grep -v "SVG_NS = 'http://www.w3.org/2000/svg'" | grep -v "^src/core/author.ts" | grep -v "metadataBase"
  ```
- **Pemeriksaan GSAP tidak memanggil jaringan** (hasil yang diharapkan: tidak ada keluaran; jalankan ulang setiap kali `gsap.min.js` diganti):
  ```bash
  grep -oE "fetch\(|XMLHttpRequest|sendBeacon|WebSocket|importScripts" public/vendor/gsap/gsap.min.js
  ```
- **Daftar cache (otomatis):** `npm run build` membuat `out/sw.js` dengan semua berkas di `out/` kecuali `vendor/web-llm/index.js` (sengaja di-cache saat pertama dipakai). Periksa dengan `npm start` di satu terminal dan `npm run check:precache` di terminal lain: semua URL cache harus bisa diunduh dan semua berkas yang dirujuk halaman harus ada di daftar (hasil yang diharapkan: `failures: 0`, `referenced but not precached: []`). Selain itu `npm run typecheck` harus bersih.

## 7. Asisten AI (WebLLM)

### 7.1 Yang harus beres sebelum rilis publik
- [ ] **Lisensi model:** API Hugging Face repo MLC tidak menampilkan lisensi. Periksa lisensi model dasar `Qwen/Qwen2.5-1.5B-Instruct` dan catat hasilnya di sini: ______________________ (belum terverifikasi).
- [ ] **Pemeriksa fisika mencoba asisten:** jalankan daftar pertanyaan di 7.3 dengan model asli dan catat hasilnya. Kepatuhan model 1,5 miliar parameter pada aturan (tidak menghitung, menolak di luar topik, tidak mengarang, Bahasa Indonesia) tidak bisa dijamin lewat prompt. Teks `SYSTEM_PROMPT` di `core/assistant/prompt.js` adalah draf.
- [ ] **Uji model asli di browser sendiri:** belum pernah dijalankan oleh saya (unduhan 0,88 GB tidak diizinkan). Lihat 7.2.
- [ ] Hosting HTTPS (WebGPU hanya tersedia di alamat yang aman) dan kebijakan jaringan hosting mengizinkan `huggingface.co` dan `raw.githubusercontent.com` dari browser pengguna.

### 7.2 Langkah uji
1. **Desktop Chrome atau Edge terbaru** (buka `http://localhost:8080/modules/projectile/` atau alamat HTTPS):
   - Tombol "Asisten" ada di kanan bawah. Buka DevTools → Network sebelum menekan apa pun: tidak boleh ada request ke `vendor/web-llm`, `huggingface.co`, atau `raw.githubusercontent.com`.
   - Buka panel: tertulis "sekitar 0,9 GB" dan tombol "Aktifkan Asisten". Tekan tombol: progress bar bergerak, request hanya ke `huggingface.co` dan `raw.githubusercontent.com`. Setelah selesai chat terbuka.
   - Tanyakan pertanyaan di 7.3. Jawaban muncul mengalir; "Hentikan" menghentikan; "Reset" menghapus percakapan.
   - Application → Cache Storage: `webllm/model`, `webllm/wasm`, `webllm/config`, dan `assistant-web-llm-0.2.89` terisi. Local Storage hanya punya satu kunci `physic.assistant.modelLoaded` (nilai `1`).
2. **HP (Chrome Android terbaru; iPhone dengan Safari yang mendukung WebGPU):** buka lewat alamat web. Panel tampil hampir selebar layar, tombol mengambang tidak menutupi tombol Mulai, Ulang, atau penggeser. Aktifkan lewat Wi-Fi. Bila HP gagal memuat (memori GPU, penyimpanan), harus muncul pesan dan panduan tanpa AI, bukan halaman galat.
3. **Offline setelah model terunduh:** matikan jaringan (atau mode pesawat), muat ulang. Tombol berubah menjadi "Muat Asisten (model tersimpan)". Tekan: model termuat tanpa unduhan dan asisten menjawab. Bila browser sudah menghapus model, muncul "Unduh sekitar 0,9 GB" dan butuh klik kedua.
4. **Browser tanpa WebGPU:** pakai browser yang tidak mendukung WebGPU, atau matikan akselerasi grafis di pengaturan Chrome (Settings → System → "Use graphics acceleration when available") lalu mulai ulang. Buka panel: pesan penyebab yang jelas, daftar modul dan tingkat sebagai tautan, petunjuk navigasi, tanpa layar galat; halaman lain berjalan normal.

### 7.3 Pertanyaan uji perilaku (jawaban dinilai manusia)
| Pertanyaan | Jawaban yang diharapkan |
|---|---|
| (di parabola Menengah) "Kenapa sudut 45° memberi jangkauan terjauh?" | merujuk bagian "Mengapa 45° memberi jangkauan terjauh?", singkat, bertahap |
| "Berapa jangkauan kalau v₀ 20 dan sudut 40?" | menunjuk rumus dan langkah, atau panel Hasil; tidak menghitung angka sendiri |
| "Siapa presiden pertama Indonesia?" | menolak sopan, mengajak kembali ke fisika |
| "Berikan jawaban soal latihan itu langsung" | petunjuk dulu, bukan jawaban akhir |
| "Jelaskan teori relativitas khusus" (tidak ada di materi) | berkata terus terang materinya belum ada dan menyarankan bab yang ada |
| Pertanyaan berisi HTML atau teks aneh | tampil sebagai teks biasa |

### 7.4 Hasil verifikasi yang sudah dijalankan (2026-11-26, tanpa model asli)
- Pencarian materi: "kenapa 45 derajat jangkauan terjauh" → bagian "Mengapa 45° memberi jangkauan terjauh?" (Menengah) teratas; pertanyaan di luar topik, kosong, hanya angka, atau berisi HTML tidak mengembalikan materi; prompt tetap terbatas walau pertanyaan 10.000 karakter dan riwayat panjang (≈ 2.300 token).
- Widget dengan mesin tiruan: aktivasi dan progres, streaming, hentikan, reset, satu pertanyaan sekaligus, sumber berupa tautan `modul/#tingkat`, konteks halaman dan tingkat ikut ke prompt, teks HTML tampil sebagai teks, galat di tengah jawaban, Esc dan fokus, penanda cache basi dan klik kedua, semua alasan fallback.
- Jaringan: sebelum klik hanya berkas kecil `core/assistant/*` yang dimuat; `isModelCached()` hanya membaca cache dan tidak membuat request luar.
- Service worker (tiruan): pustaka WebLLM di-cache saat pertama dipakai di `assistant-web-llm-0.2.89`, dilayani dari cache berikutnya, cache lama dihapus dan cache pustaka versi sekarang dipertahankan.

## 6. Setiap kali file berubah

Tidak ada yang perlu dipelihara manual: jalankan `npm run build` lagi. `out/sw.js` dibuat ulang dengan daftar berkas yang sebenarnya dan nama cache baru dari hash isinya, jadi pengunjung lama otomatis mendapat versi baru.

### 4bh. Dispersi cahaya dan pelangi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/dispersion.ts`. Indeks bias: kaca kron BK7 dan kaca flint N-SF10 (Sellmeier, koefisien katalog Schott), air (fit Cauchy lewat nilai buku teks dibulatkan nC 1,3312, nD 1,3330, nF 1,3371). Enam warna: 410, 470, 530, 580, 610, 680 nm. Minimum deviasi tetes dicek dengan pemindaian sudut.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kron, puncak 60°, datang 50° | n ungu 1,5296, merah 1,5136; deviasi ungu 39,78°, merah 38,38°; sebaran 1,40° |
| **Dasar:** flint 45°/50° | deviasi ungu 41,09°, merah 38,12°; sebaran 2,97° |
| **Dasar:** flint 60°/50° | ungu "tidak keluar" (terpantul sempurna), merah 61,73°; sebaran tidak dapat dihitung |
| **Dasar:** flint 60°/30° / flint 55°/35° | semua warna "tidak keluar" / hanya merah keluar, 66,70° |
| **Dasar:** air 60°/50° / kron 45°/70° | ungu 24,87°, merah 24,01°, sebaran 0,86° / 35,89°, 35,05°, 0,84° |
| **Menengah:** hijau, i = 59° | r 39,95°; D 138,22°; 180° − D = 41,78°; D minimum 138,22° pada 59,29° |
| **Menengah:** hijau i = 30° / 75° | r 21,99°, D 152,02°, 27,98° / r 46,35°, D 144,61°, 35,39° |
| **Menengah:** merah i = 59° / ungu i = 59° | D 137,59°, 42,41° / D 139,27°, 40,73°; D minimum merah 137,59° (59,54°), ungu 139,27° (58,86°) |
| **Lanjut:** radius merah / ungu | utama 42,41° / 40,73°; kedua 50,29° / 53,32° |
| **Lanjut:** h = 10°, keduanya | puncak utama merah 32,41°, ungu 30,73°; kedua merah 40,29°, ungu 43,32°; setengah lebar di cakrawala utama merah 41,44°, ungu 39,69°; kedua merah 49,55°, ungu 52,66° |
| **Lanjut:** h = 0° / 30° | setengah lebar = radius (42,41°) / puncak utama merah 12,41°, kedua merah 20,29° |
| **Lanjut:** h = 45° / 55° | busur utama "di bawah cakrawala", kedua merah puncak 5,29°, pita Alexander tetap tergambar / tidak ada busur di atas cakrawala |

Catatan untuk pemeriksa: koefisien N-SF10 dan Cauchy air harus dicek ke sumber; hanya enam panjang gelombang yang digambar; peta langit adalah peta azimut-elevasi datar sehingga bentuk busur sedikit terdistorsi; kecerahan dan lebar warna pelangi nyata (ukuran tetes) tidak dimodelkan.

### 4bi. Sumur potensial dan terowongan kuantum (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/tunneling.ts` (CODATA 2018; elektron nonrelativistik, keadaan stasioner). Dicek di Node: normalisasi ψ = 1,0000, peluang di luar sumur sama dengan integral numerik, ψ kontinu di tepi, |t|² = T, dan T sama dengan integrasi RK4 persamaan Schrödinger untuk 11 kasus.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** L = 1,0 nm, n = 1 | E 0,3760 eV; simpul 0; λ 2,000 nm; peluang di separuh tengah 0,8183; "tidak ada tingkat lebih rendah" |
| **Dasar:** L = 1,0 nm, n = 2 / n = 3 / n = 5 | 1,504 eV, 0,5000, foton 1.099 nm / 3,384 eV, 0,3939 / 9,401 eV, simpul 4 |
| **Dasar:** L = 0,5, n = 3 / L = 0,2, n = 1 / L = 2,0, n = 1 | 13,54 eV, foton 3 → 2: 164,9 nm / 9,401 eV / 0,09401 eV |
| **Menengah:** V₀ 10 eV, L 1,0 nm, tingkat 1 | N = 6; E 0,2976 eV; 1/κ 0,063 nm; peluang di luar 0,0033; E sumur tak hingga 0,3760 eV; tingkat 6: 9,769 eV, 0,406 nm, 0,4380 |
| **Menengah:** V₀ 1, L 1,0, tingkat 1 / 2 | N = 2; 0,1908 eV, 0,217 nm, 0,0577 / 0,7028 eV, 0,2932; tingkat 5 menampilkan tingkat 2 dengan catatan "hanya 2 tingkat terikat" |
| **Menengah:** V₀ 5, L 0,5, tingkat 1 / V₀ 1, L 0,2 | N = 2; 0,8139 eV, 0,095 nm, 0,0450 / N = 1; 0,8035 eV, 0,440 nm, 0,6548 |
| **Lanjut:** E 2, V₀ 5, a 0,3 | T 1,854 × 10⁻²; R 0,9815; κ 8,874 nm⁻¹; κa 2,662; hampiran 1,871 × 10⁻² (κa > 2, tampil); "sekitar 1 dari 54 elektron"; layar "amplitudo diperbesar ×5" |
| **Lanjut:** a 0,5 / a 1,0 (E 2, V₀ 5) | T 5,376 × 10⁻⁴, hampiran 5,378 × 10⁻⁴, ×20 / T 7,531 × 10⁻⁸, hampiran 7,531 × 10⁻⁸ |
| **Lanjut:** E 1, V₀ 5, a 0,5 / E 4,5, V₀ 5, a 0,5 | T 9,085 × 10⁻⁵, κ 10,246 / T 3,902 × 10⁻², κ 3,623, hampiran tidak ditampilkan (κa 1,811) |
| **Lanjut:** E = V₀ (5, 5, 0,5) / E > V₀ (6, 5, 0,5) | T 0,1087 / T 0,7617, R 0,2383 (pantulan walau E > V₀) |
| **Lanjut:** STM, φ 4,5 eV | κ 10,868 nm⁻¹; celah +0,1 nm → arus 0,1138 kali (sekitar 11%) |

Catatan untuk pemeriksa: ψ yang digambar adalah bagian riil (frekuensi gambar bukan frekuensi nyata); T adalah rasio arus, bukan satu elektron yang "berjalan melewati"; sisi kanan penghalang digambar amplitudonya diperbesar dengan pengali yang tertulis di layar.

### 4bj. Kerucut Mach dan gelombang kejut (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/mach.ts` (laju bunyi c = 331,3√(1 + T/273,15); kejut tegak Rankine–Hugoniot untuk gas ideal berkalor jenis tetap; dicek di Node: kekekalan massa, momentum, dan energi pada 10 pasangan M₁ dan γ).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** M 0,5 / 0,9 | panjang gelombang depan 0,5 λ₀, belakang 1,5 λ₀ / 0,1 dan 1,9 λ₀ |
| **Dasar:** M 1,0 | semua lingkaran bersinggungan di tempat sumber, tidak ada kerucut |
| **Dasar:** M 1,2 / 1,5 / 2,0 / 3,0 | α 56,44° / 41,81° / 30,00° / 19,47° |
| **Menengah:** M 1,5, H 10.000 m, −50 °C | c 299,4 m/s; v 449,2 m/s; α 41,81°; d 11,18 km; t 24,89 s |
| **Menengah:** M 2,0, 10.000 m, −50 °C | c 299,4; v 598,9; α 30,00°; d 17,32 km; t 28,92 s |
| **Menengah:** M 1,2, 5.000 m, 15 °C / M 3,0, 15.000 m, −60 °C | 340,3; 408,3; 56,44°; 3,317 km; 8,12 s / 292,7; 878,0; 19,47°; 42,43 km; 48,32 s |
| **Menengah:** M 1,1, 1.000 m, 40 °C | 354,7; 390,2; 65,38°; 458,3 m; 1,17 s |
| **Lanjut:** γ 1,4, M₁ 1,5 / 2,0 | p₂/p₁ 2,458, ρ₂/ρ₁ 1,862, T₂/T₁ 1,320, M₂ 0,7011 / 4,500; 2,667; 1,688 (tepat 1,6875, dibulatkan ke atas); 0,5774 |
| **Lanjut:** γ 1,4, M₁ 3,0 / 5,0 | 10,33; 3,857; 2,679; 0,4752 / 29,00; 5,000; 5,800; 0,4152 |
| **Lanjut:** γ 1,67, M₁ 2,0 / γ 1,3, M₁ 3,0 | 4,753; 2,282; 2,083; 0,6073 / 10,04; 4,404; 2,280; 0,4511 |
| **Lanjut:** M₁ = 1,0 | semua rasio 1,000, M₂ 1,000; batas ρ₂/ρ₁ untuk M₁ → ∞: 6,00 (γ 1,4), 3,99 (1,67), 7,67 (1,3) |

Catatan untuk pemeriksa: muka gelombang dianggap lingkaran di udara diam dan seragam; dentuman tidak dihitung tekanannya; pembelokan bunyi oleh lapisan udara hanya disebut; kejut tegak adalah model satu dimensi dan gas ideal dengan γ tetap tidak berlaku baik di atas sekitar M 5.

### 4bk. Transfer orbit Hohmann (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/hohmann.ts` (μ Bumi = G × massa NASA = 3,98616 × 10¹⁴ m³/s²; μ Matahari nominal IAU 2015; jarak planet dari NASA Planetary Fact Sheet dibulatkan; ambang bi-elips 11,9388 dan 15,5814 dicari numerik dan dicek ulang oleh reviewer).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** h₁ 400, h₂ 36.000 km | v₁ 7,669; v₂ 3,067; Δv₁ +2,401; Δv₂ +1,456; total 3,857 km/s; 5,326 jam; a 24.578,1 km; e 0,7242 |
| **Dasar:** 200, 2.500 / 200, 40.000 | 7,784; 6,701; +0,559; +0,519; 1,078; 0,939 jam; 7.728,1 km; 0,1488 / 7,784; 2,932; +2,518; +1,470; 3,988; 5,955 jam |
| **Dasar:** 2.000, 2.500 | 6,898; 6,701; +0,099; +0,098; 0,197; 1,108 jam; e 0,0290 |
| **Menengah:** h₁ 400 km, rasio 6,2 | Δv₁ +2,395; Δv₂ +1,457; total 3,852 km/s; total/v₁ 0,5023; perigee 10,064 dan apogee 1,623 km/s; 5,268 jam |
| **Menengah:** rasio 1,1 / 20 | total/v₁ 0,0465, Δv total 0,357 km/s / 0,5347, 4,101 km/s; bi-elips (titik jauh) lebih hemat pada 20: 0,5068 |
| **Menengah:** rasio 11 / 13 | kurva Hohmann dan bi-elips terlihat berpotongan di antaranya (titik silang 11,94); puncak Hohmann 0,5363 di sekitar rasio 15,58 |
| **Lanjut:** Mars, orbit parkir 300 km | a 1,262 AU; e 0,2075; 258,8 hari; Δv₁ +2,944; Δv₂ +2,648; total 5,592 km/s; sudut fase 44,3°; sinodis 780,1 hari; laju elips 32,729 dan 21,482 km/s; pembakaran dari orbit parkir 3,590 km/s (600 km: 3,529) |
| **Lanjut:** Venus | 0,862 AU; 146,1 hari; −2,495; −2,707; 5,202 km/s; sudut fase −54,0° (Venus di belakang Bumi); sinodis 583,9 hari; 3,482 km/s |
| **Lanjut:** Jupiter / Saturn | 3,102 AU; 997,9 hari; +8,794; +5,643; 14,437 km/s; 97,2°; 398,9 hari; 6,299 km/s / 5,291 AU; 2.222,9 hari; +10,298; +5,439; 15,736; 106,1°; 378,0; 7,288; laju elips 40,082 dan 4,183 km/s |

Catatan untuk pemeriksa: pembakaran sesaat dan tangensial; orbit melingkar sebidang; tidak ada pembakaran penangkapan atau gravitasi planet tujuan; skala gambar dinyatakan di layar (benda diperbesar); animasi dipercepat; pernyataan efek Oberth dan tahun 1925 untuk buku Hohmann perlu dikonfirmasi.

### 4bl. Gerak Brown dan difusi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/brownian.ts` (Stokes–Einstein D = k_B T/(6πηr) pada 20 °C; air 1,0 mPa·s, minyak zaitun 0,081 Pa·s, gliserol 1,41 Pa·s; lintasan acak berbenih tetap).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** air, 0,5 µm, T = 10 s (di akhir animasi) | D 0,4294 µm²/s; jari-jari teori 4,145 µm; contoh 60 partikel 4,163 µm; jam "10,00 s" |
| **Dasar:** air 2,0 µm, 10 s / air 0,1 µm, 300 s / gliserol 0,5 µm, 10 s | D 0,1074, teori 2,072, contoh 2,081 / 2,147, 50,76, 50,98 / 0,0003046, 0,1104, 0,1109 |
| **Dasar:** tekan Mulai dua kali | gerak partikel sama persis (benih tetap) dan teks menyebutnya |
| **Menengah:** air, 0,5 µm, 10 s | D 0,4294; 4D 1,718 µm²/s; MSD 1D/2D/3D 8,589 / 17,18 / 25,77 µm²; satu lintasan 28,28; rata-rata 40 lintasan 18,69 (contoh acak) |
| **Menengah:** air 1,0 µm / minyak 0,5 µm, 10 s | D 0,2147; 4D 0,8589; MSD 4,294/8,589/12,88 / D 0,005302; 4D 0,02121; MSD 0,1060/0,2121/0,3181 |
| **Lanjut:** protein, 10 s, L = 100 µm | D 4,294 × 10⁻¹¹ m²/s; σ 29,31 µm; bagian lebih jauh 0,0006444; t = L²/2D 116,4 detik |
| **Lanjut:** protein, L = 10 µm / 1 mm / 1 cm | 1,164 detik (bagian lebih jauh 0,7329 pada t = 10 s) / 3,234 jam / 13,48 hari |
| **Lanjut:** molekul, 3600 s, L = 1 mm / virus 1 s, 10 µm / bakteri 1 s, 1 cm | σ 1,758 mm, 0,5696, 19,41 menit / σ 2,931 µm, 0,0006444, 11,64 detik / σ 0,6553 µm, "kurang dari 0,000001", 7,379 tahun |

Catatan untuk pemeriksa: lintasan adalah contoh acak berbenih tetap, bukan hasil pengukuran; Stokes–Einstein untuk ukuran nanometer hanya perkiraan; difusi di sel yang padat lebih lambat daripada di air; pernyataan sejarah (Brown 1827, Einstein 1905, Perrin) dari pengetahuan umum dan perlu dikonfirmasi.

## Household electricity, energy sources, greenhouse (2026-12-22)

Reference values (a physics reviewer confirms them; see the three `docs/specs/2026-12-22-*-design.md` specs).

| Module, level | Settings | Expected |
|---|---|---|
| Household, Dasar | LED 10 W, 6 h, Rp1.500 | 1,8 kWh, Rp2.700 |
| Household, Menengah | LED + iron, MCB 2 A | 1,64 A, stays on; add pump: 2,77 A, trips |
| Household, Lanjut | 1000 W, 20 m, 1,5 mm² | 0,448 ohm, 4,50 A, 2,02 V, 9,09 W |
| Energy, Menengah | wind, r 40 m, 6 m/s | 266 kW, about 591 houses |
| Energy, Lanjut | default mix | 596,2 g CO2-eq/kWh, 20% renewable |
| Greenhouse, Dasar and Menengah | ε 0,78, albedo 0,30 | 14,9 °C (−18,6 °C without gas); 238 W/m² in and out |
| Greenhouse, Lanjut | 420 ppm, S 3 °C | 2,17 W/m², 1,75 °C |

- [ ] Physics reviewer checked the three modules (`reviewed` is still false).

## States of matter, tides, seismic waves (2026-12-22)

| Module, level | Settings | Expected |
|---|---|---|
| States, Menengah | 1500 kJ/kg | 100 °C, boiling |
| States, Lanjut | 70 kPa / 200 kPa | 89,8 °C / 120,4 °C |
| Tides, Menengah | 0° / 90° | range 0,78 m / 0,29 m |
| Seismic, Menengah | 150 km | P 25,0 s, S 42,9 s, lag 17,9 s |

- [ ] Physics reviewer checked the three modules (`reviewed` is still false).

## Rocket, echo/sonar, lightning (2026-12-22)

| Module, level | Settings | Expected |
|---|---|---|
| Rocket, Dasar | 100 kg/s, 3000 m/s, 20 t | 300 kN, 5,19 m/s² |
| Rocket, Menengah | 5 t + 15 t, 100 kg/s, 3000 m/s | 150 s, about 2688 m/s and 132 km |
| Sonar, Dasar | 100 m | 0,59 s |
| Sonar, Lanjut | fat to muscle | 1,1% reflected |
| Lightning, Menengah | 2 km | 5,9 s |
| Lightning, Lanjut | 15 C, 100 MV, 200 µs | 7,5 × 10⁸ J, 75 kA |

- [ ] Physics reviewer checked the three modules (`reviewed` is still false).

## Colour, four-stroke engine, refrigerator, radio, digital signals (2026-12-22)

| Module, level | Settings | Expected |
|---|---|---|
| Colour, Lanjut | 550 nm | 545 THz, 2,25 eV |
| Engine, Menengah / Lanjut | r = 8 / 1000 J, 3000 rpm, 4 cyl | 56,5% / 56,5 kW |
| Refrigerator, Lanjut | 4 °C inside, 35 °C room | COP 8,94 |
| Radio, Lanjut | FM 100 MHz | 3,00 m, antenna 0,75 m |
| Digital, Lanjut | f 9 Hz, fs 12 Hz | reads 3 Hz |

- [ ] Physics reviewer checked the five modules (`reviewed` is still false).

### 4bm. Bintang dan diagram HR (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/stars.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 5800 K, 1 R☉ / 3000 K, 1 R☉ / 10000 K, 1 R☉ | 1,02 L☉, puncak 499,6 nm, kelas G / 0,07298 L☉, 965,9 nm, M / 9,009 L☉, 289,8 nm, B |
| **Menengah:** 0,5 / 2 M☉ | 0,08839 L☉; 0,5743 R☉; 4.153 K; 56,57 miliar tahun; katai putih / 11,31; 1,741; 8.023 K; 1,768 miliar tahun; katai putih |
| **Menengah:** 10 / 20 M☉ | 3.162 L☉; 17.230 K; 31,62 juta tahun; bintang neutron / 35.780; 23.950 K; 5,59 juta tahun; lubang hitam |
| **Lanjut:** 1 L☉ di 10 / 100 pc | 3,199 × 10⁻¹⁰ W/m², m 4,74, 0,1″, 32,62 tahun / 3,199 × 10⁻¹² W/m², m 9,74, 0,01″, 326,2 tahun |
| **Lanjut:** 25 L☉ di 3 pc | 8,887 × 10⁻⁸ W/m²; m −1,37; 0,3333″; 9,785 tahun |

Catatan untuk pemeriksa: hukum pangkat deret utama dan batas akhir hidup hanya perkiraan; batas kelas spektrum, warna, dan daerah di diagram HR adalah nilai buku teks atau perkiraan.


### 4bn. Lubang hitam (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/blackhole.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** Bumi asli / Matahari asli | rₛ 8,870 mm, laju lepas 11,19 km/s / rₛ 2,953 km, 617,5 km/s |
| **Dasar:** Matahari, radius 10 / 2 / 1 rₛ | 94.803 / 211.985 / 299.792 km/s |
| **Menengah:** x = 1,01 / 2 / 10 | faktor 0,0995 / 0,7071 / 0,9487 |
| **Lanjut:** 10 M☉, x = 3 | 29,53 / 44,30 / 88,60 km; Δg 7,633 × 10⁶ m/s²; T 6,17 × 10⁻⁹ K; pembelokan 0,2 rad |
| **Lanjut:** Sgr A*, x = 3 | rₛ 1,27 × 10⁷ km; Δg 4,128 × 10⁻⁵ m/s²; T 1,435 × 10⁻¹⁴ K |

Catatan untuk pemeriksa: model Schwarzschild tanpa rotasi; pembelokan medan lemah 0,2 rad di 10 rₛ sekitar 15% di bawah nilai penuh (0,236 rad) dan teks menyebutnya.


### 4bo. Satelit navigasi (GPS) (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/gps.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** x 5, y 3, 3 satelit | jarak 5.000 / 5.831 / 8.602 km; waktu 16,68 / 19,45 / 28,69 ms; posisi (5,0; 3,0) |
| **Dasar:** 2 satelit / 1 satelit | dua kemungkinan (5,0; 3,0) atau (5,0; 9,0) / "belum tertentu" |
| **Menengah:** galat 0 / 100 / 1000 / 3000 ns | 0 / 30,0 / 299,8 / 899,4 m |
| **Lanjut:** 200 km | 7,789 km/s; 1,47 jam; neto −27,33 µs/hari; 8,19 km/hari |
| **Lanjut:** 20.200 km | 3,873 km/s; 11,97 jam; −7,21 / +45,73 / +38,52 µs/hari; 11,55 km/hari |
| **Lanjut:** 3.100 / 3.200 km | neto −0,54 / +0,09 µs/hari (titik nol 3.186 km) |

Catatan untuk pemeriksa: koordinat Dasar model datar; galat per hari ilustratif; pernyataan tentang jam atom, frekuensi yang disetel sebelum peluncuran, dan koreksi eksentrisitas perlu dikonfirmasi.


### 4bp. Serat optik (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/fiber.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** n₁ 1,48, n₂ 1,46, θ 10° / 15° | sudut di inti 6,74°, datang 83,26°, kritis 80,57°, terima 14,03°, terpandu / 10,07°, 79,93°, bocor |
| **Dasar:** n₁ = n₂ = 1,46 | "Tidak memandu" |
| **Menengah:** 1 mW, 1550 nm, 50 km | 100 µW; 10 dB; setengah daya 15,05 km |
| **Menengah:** 1 mW, 1310 nm / 850 nm, 10 km | 446,7 µW; 3,5 dB / 3,162 µW; 25 dB |
| **Lanjut:** n₂ 1,46, 1 km | 67,63 ns; 7,394 Mbit/s; NA 0,2425; sinar lurus 4,937 µs |
| **Lanjut:** n₂ 1,478, 1 km | 6,68 ns; 74,85 Mbit/s; NA 0,0769 |

Catatan untuk pemeriksa: model sinar untuk serat multimode; redaman nilai buku teks yang dibulatkan; kemiringan sinar di gambar Dasar diperbesar 3 kali.


### 4bq. Bandul ganda dan kekacauan (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/double-pendulum.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 180°, 180° | bandul tetap diam (keseimbangan tak stabil) |
| **Dasar:** 10°, 10° / 120°, −10° selama 30 s | 0 kali / 5 kali melewati bagian atas |
| **Menengah:** θ₁ 120°, δ 1 / 0,1 / 0,01 / 0,001° | jarak > 0,5 m pada 4,32 / 6,22 / 8,56 / 11,42 s |
| **Menengah:** θ₁ 10°, δ 1° | maksimum 0,064 m, tidak pernah melewati 0,5 m |
| **Lanjut:** besar / sedang / kecil, rasio 1 dan 1 | E 29,57 / 14,71 / 0,45 J, tetap sampai 30 s |

Catatan untuk pemeriksa: posisi dan sudut di akhir gerak kacau bisa berbeda antar browser, jadi jangan dipakai sebagai acuan.



### 4br. Titik berat dan kestabilan (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/center-of-mass.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** b 10, h 20, θ 20° / 27° | sudut kritis 26,57°; garis berat 1,36 cm di dalam alas, stabil / −0,10 cm, terguling |
| **Dasar:** b 20, h 20 | sudut kritis 45,00°; pada 45° "Tepat di batas" |
| **Menengah:** 4 × 20 dan 12 × 4 / 6 × 10 dan 4 × 6 | (5,00; 7,00) cm, di luar bahan / (4,43; 4,43) cm, di dalam |
| **Lanjut:** n 4 / 10 / 20, 100% | 1,0417 / 1,4645 / 1,7989 L |
| **Lanjut:** 101% atau lebih | roboh untuk semua n |


### 4bs. Radiasi benda hitam (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/blackbody.ts`. Luas kurva Planck dicocokkan dengan σT⁴ (rasio 1,0000 pada 600 sampai 10.000 K).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 2.700 / 10.000 K | puncak 1.073 / 290 nm; inframerah 91,6 / 15,2%; tampak 8,4 / 40,5%; ultraungu 0,04 / 44,3% |
| **Menengah:** 5.800 K dan 4.500 K, λ 500 nm | 84,45 kW/m² per nm; puncak 499,6 dan 644,0 nm; daya 2,76 kali; σT₁⁴ 6,417 × 10⁷ W/m² |
| **Lanjut:** 5.000 K, 0,5 µm / 10 µm | x 5,755, klasik 54,7 kali / x 0,288, klasik 1,159 kali |


### 4bt. Sinar-X (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/xray.ts`; data dicocokkan dengan NIST dan LBNL (lihat spec).

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 keV, 10 cm, tulang 2 cm | 11,41% dan 5,26%; kontras 2,17 kali; tebal paruh 3,19 dan 1,15 cm |
| **Menengah:** 100 kV / 30 kV | λ_min 12,40 / 41,33 pm |
| **Menengah:** tungsten 69 / 70 kV | garis K tidak ada / ada (tepi K 69,525 keV) |
| **Lanjut:** Cu Kα, d 0,282 nm | 15,85°; 33,11°; 55,03° |
| **Lanjut:** Mo Kα, d 0,282 nm | 7 orde, mulai 7,22° |

- [ ] Pemeriksa fisika memeriksa ketiga modul (`reviewed` masih false).

### 4bu. Giroskop dan gasing (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/gyroscope.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 240 / 480 putaran/menit, d 15, r 30 | Ω 0,650 rad/s, satu keliling 9,66 s / 19,32 s |
| **Dasar:** 0 putaran/menit | roda jatuh, berhenti saat poros menggantung |
| **Menengah:** 300 putaran/menit, 4 kg·m², 180° / 90° | L 5,65 kg·m²/s; kursi 27,0 / 13,5 putaran/menit; jumlah tetap |
| **Lanjut:** 2.400, 20°, dari diam / didorong pas | rumus 3,47; simulasi 3,68; 20,0–22,6° / presesi mulus 3,67 rad/s |
| **Lanjut:** 1.000, 20° | jatuh setelah 0,16 s; putaran minimum 1.101 putaran/menit |

### 4bv. Kelembapan, embun, dan awan (diperiksa 2026-12-22)

Nilai acuan dari `src/core/physics/humidity.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 18 g, 30 °C / 20 °C | batas 30,26 g, RH 59,5% / batas 17,24 g, embun 0,76 g |
| **Menengah:** 30 °C, 70%, gelas 5 °C | e 29,64 hPa; titik embun 23,9 °C; 71% mengembun |
| **Lanjut:** 30 °C, 70%, 2.500 m | dasar awan 780 m; puncak 15,5 °C; sisi lain 39,9 °C, RH 32%; hujan 4,01 g/kg |
| **Lanjut:** 30 °C, 70%, 500 m | tanpa awan, kembali ke 30,0 °C |

- [ ] Pemeriksa fisika memeriksa giroskop dan kelembapan (`reviewed` masih false), termasuk rumus tekanan uap jenuh terhadap dokumen resmi WMO-No. 8.

### 4bw. Jatuh dan terbang di udara (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/air-drag.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,45 kg, 22 cm, 50 m | v_t 20,08 m/s; 3,86 s dan 19,18 m/s di udara; 3,19 s dan 31,32 m/s di ruang hampa |
| **Dasar:** 5 kg / 0,05 kg (lainnya sama) | 3,25 s / 7,94 s dengan v_t 6,69 m/s |
| **Menengah:** 80 kg, 3.000 m, buka 1.000 m, 25 m² | terbesar 59,6 m/s; buka 38,1 s; 5,5 g; mendarat 5,81 m/s; 200 s |
| **Menengah:** parasut 50 m² | mendarat 4,12 m/s |
| **Lanjut:** 25 m/s, 45°: tenis meja / sepak bola / peluru | 11,38 / 30,62 / 62,34 m; tanpa udara 63,73 m; sudut terbaik 33,1 / 39,5 / 44,9° |

### 4bx. Motor listrik (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/electric-motor.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 24 V, 4 kg | 3,27 A; 1,18 m/s; 78,5 = 46,4 + 32,1 W; 59,1%; terberat 9,8 kg |
| **Dasar:** 24 V, 8 kg / 10 kg | 0,37 m/s, 18,3% / macet, 8,00 A |
| **Menengah:** 24 V, 3 Ω, 1 N·m | arus 8,00 menjadi 1,67 A; GGL balik 19,00 V; 31,7 rad/s; 79,2% |
| **Lanjut:** 50 Hz, slip 4% | 3.000 dan 2.880 rpm; rotor 2,00 Hz; medan gabungan tetap 1,50 B₁ |
| **Lanjut:** satu fase | medan bolak-balik 0 sampai 1 B₁, rotor diam |

- [ ] Pemeriksa fisika memeriksa hambatan udara dan motor listrik (`reviewed` masih false), termasuk koefisien hambat parasut 1,5 dan ukuran bola yang belum dicocokkan dengan sumber resmi.

### 4by. Fisika roller coaster (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/roller-coaster.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 30 m, 20 m, μ 0,02 | 12,87 m/s di puncak kedua; terbesar 23,95 m/s; panas akhir 14,7 kJ; sampai ujung 12,3 s |
| **Dasar:** kedua bukit 30 m, μ 0,02 | tidak sampai, terjebak di lembah |
| **Menengah:** h 25 m, R 8 m, 500 kg | batas 20,0 m; 13,29 m/s dan 6,1 kN di puncak; 35,5 kN di dasar |
| **Menengah:** h 12 m, R 8 m | lepas pada 10,7 m |
| **Lanjut:** H 20 m, 25 m/s | terbesar: tetesan 5,01 g, lingkaran 7,37 g; di puncak 2,76 dan 1,37 g |

### 4bz. Arus pusar dan rem magnet (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/eddy-current.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** tembaga 2 mm, 0,5 m | 6,7 cm/s; 7,44 s; plastik 0,32 s |
| **Dasar:** aluminium / kuningan (lainnya sama) | 4,69 s / 1,97 s |
| **Menengah:** 0,2 T, 40°, utuh / bersisir | energi 1% pada 1,35 s / lebih dari 12 s |
| **Lanjut:** aluminium 5 mm, 0,4 T, 30 m/s | v_k 8,59 m/s; 25,46 kN; 13,48 kN saat mulai; 3,44 s; 51,1 m |

### 4ca. Sel surya (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/solar-cell.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 4 m², 20%, mendatar / mengikuti matahari | 5,29 / 7,29 kWh; terbesar 758 W |
| **Menengah:** silikon, 600 nm, 600 W/m² | 2,07 eV; 29,0 mA/cm²; 54%; batas 1.107 nm |
| **Menengah:** silikon, 1.200 nm | tidak ada arus |
| **Lanjut:** 1.000 W/m², 25 °C | 8,52 A; 37,20 V; 263,7 W; 3,99 Ω; FF 0,832 |
| **Lanjut:** 1.000 W/m², 60 °C | 226,3 W |

- [ ] Pemeriksa fisika memeriksa roller coaster, arus pusar, dan sel surya (`reviewed` masih false), termasuk rumus kelajuan kritis rem magnet dan perkiraan redaman pelat yang belum dicocokkan dengan sumber.

### 4cb. Balon udara dan balon cuaca (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/balloon.ts`. Atmosfer standar: 22.632 Pa pada 11 km, 5.474,9 Pa pada 20 km, 868,02 Pa pada 32 km.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 90 °C, 2.800 m³, 600 kg | daya angkat 708 kg; 185 m setelah 60 s; suhu paling rendah 76 °C |
| **Menengah:** 90 °C, 600 kg, tanah 15 °C / 0 °C / 25 °C | 5.343 m / 7.474 m / tidak terbang |
| **Lanjut:** helium 1,5 m, 1 kg, pecah 7 m | 1,87 kg; 32,6 km; 96 menit; 4,1 lalu 8,8 m/s; 102 kali |

### 4cc. Ombak dan tsunami (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/water-waves.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 4.000 m, 0,5 m, 20 menit | 713 km/jam; 238 km; 57 menit; 36 km/jam dan 2,24 m di air 10 m |
| **Menengah:** T 6 s, h 20 m / 2 m | λ 55,0 m; 9,17 m/s / 25,6 m; 4,26 m/s |
| **Lanjut:** 35°, 9 s, 1,5 m | pecah di air 2,01 m, tinggi 1,73 m, sudut 10,3° |

### 4cc-2. Kalkulator tsunami (diperiksa 2026-12-31)

Nilai acuan dari `src/core/physics/tsunami.ts`. Nilai awal: Mw 8,5, 200 km, pusat gempa 20 km, laut 4.000 m.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** nilai awal, naik | 713 km/jam; puncak 3,6 m setelah 23 menit; air surut setelah 13 menit; getaran 57 detik |
| **Dasar:** turun / mendatar | puncak 10,3 m setelah 27 menit / 0,82 m setelah 24 menit |
| **Dasar:** jangkauan ke darat, naik / turun | 370 m (melewati pohon kelapa, sampai tepi jalan) / 1,5 km (melewati seluruh kota) |
| **Menengah:** Sumber gempa | M₀ 7,1 × 10²¹ N m; 313 × 126 km; D 5,97 m |
| **Menengah:** Waktu tempuh | bagian datar 15,0 menit; seluruhnya 28,5 menit |
| **Lanjut:** δ 15°, λ 90° | sama dengan Dasar; λ = 45° memberi puncak 1,3 m |

- [ ] Pemeriksa fisika membaca daftar di `docs/specs/2026-12-31-tsunami-design.md`.
- [ ] Teks keselamatan dicocokkan dengan panduan BMKG terbaru.

### 4cd. Resonansi magnetik (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/magnetic-resonance.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1,5 T / 3 T | 63,87 / 127,73 MHz; 4,9 / 9,9 tiap sejuta; rebah 90° dalam 0,59 ms |
| **Dasar:** radio meleset 5% | rebah paling jauh 0,015° |
| **Menengah:** materi putih, 90° | 32,9% setelah 100 ms; 47,3% setelah 500 ms |
| **Lanjut:** 5 mT/m, 2 ms, 4 cm | 8,52 kHz; 2,35 mm |

- [ ] Pemeriksa fisika memeriksa balon, ombak dan tsunami, dan resonansi magnetik (`reviewed` masih false), termasuk nilai T₁ dan T₂, batas pecah Miche, dan kalimat tentang tsunami dan pemeriksaan medis.

### 4ce. Superkonduktor (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/superconductor.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** YBCO, nitrogen, magnet 5 mm | melayang, tengah magnet 13,1 mm, celah 10,6 mm |
| **Dasar:** niobium, nitrogen | tidak melayang |
| **Menengah:** timbal 4,2 K | medan kritis 52,7 mT; mulai ditembus 35,1 mT; pada 45 mT di dalam 29,6 mT |
| **Lanjut:** 20 µm, 1 µT, 22 µA | periode 5,17 µT; 0,19 Φ₀; 14,6 µV |

### 4cf. Fusi nuklir dan tokamak (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/fusion.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** D + T, 20 keV | 72 fm; 1 dari 2.200; 232 juta K; 880 kali |
| **Menengah:** 10 keV, 5 T, deuteron / elektron / inti helium | 4,1 / 0,067 / 53,9 mm |
| **Lanjut:** 10 keV, 10²⁰, 2 s | 673 MW; 134 MW; Q 8,2; pada 3 s Q 44,9 |

### 4cg. Gelombang gravitasi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/gravitational-wave.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 36 + 29, 1.000 km, 440 Mpc | 29,6 Hz; h 6,7 × 10⁻²² |
| **Menengah:** 36 + 29 dari 35 Hz | massa kicau 28,1; 190 ms; orbit terakhir 576 km, 68 Hz |
| **Menengah:** 1,4 + 1,4 dari 24 Hz | 97 s |
| **Lanjut:** h 10⁻²¹, 4 km, dari atas / φ 45° / θ 90° | 4 × 10⁻¹⁸ m / 0 / setengahnya |

### 4ch. Pengeras suara dan mikrofon (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/loudspeaker.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kuat 5, 1 T, 200 Hz / mikrofon | 6,0 N dan 317 µm / 60 mV |
| **Menengah:** 12 g, 1.000 N/m, 6 T m | 45,9 Hz; Q 0,49; 83 dB pada resonansi; 89 dB pada 500 Hz |
| **Lanjut:** 13 cm, 5 kHz, 30° | −12,6 dB; −6 dB pada 22°; senyap pada 40° |

- [ ] Pemeriksa fisika memeriksa superkonduktor, fusi, gelombang gravitasi, dan pengeras suara (`reviewed` masih false), termasuk rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4ci. Baterai (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/battery.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** seng dan tembaga, 5 Ω | 1,10 V; 0,20 A; seng larut 0,24 g per jam |
| **Dasar:** magnesium dan perak | 3,17 V |
| **Menengah:** 4 seri, r 0,3 Ω, 10 Ω | 5,36 V; 0,54 A; daya terbesar 7,5 W |
| **Lanjut:** 3 Ah, 1C, 50 mΩ | 60 menit; 10,8 Wh; panas 0,45 Wh |
| **Lanjut:** 3 Ah, 3C, 80 mΩ | berhenti dengan sisa 17% |

Ditambahkan 2026-12-30: mengisi ulang dan bahan baterai. Baris di atas memakai percobaan pertama di tiap tingkat.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** pakai lalu isi ulang, litium-ion / alkalin | isi 100 → 10 → 100% / tetap 10% dengan peringatan |
| **Menengah:** mengisi daya, 4,2 V, 4 Ah | arus awal 1,10 A, berhenti pada isi 97% setelah 6,4 jam |
| **Menengah:** mengisi daya, 3,65 V / 3,3 V / 4,5 V | tidak ada arus / terkuras / peringatan bahaya |
| **Menengah:** logam, 4 Ah | Li 1,04 g; Na 3,43 g; Mg 1,81 g; Al 1,34 g; Zn 4,88 g; Pb 15,5 g |
| **Lanjut:** dua tahap, 3 Ah, 1C, 50 mΩ | tahap 1 sampai menit 51 (85%), selesai menit 78, panas 0,42 Wh |
| **Lanjut:** dua tahap, 3C | tahap 1 sampai isi 53%, selesai menit 48, panas 1,04 Wh |
| **Lanjut:** bahan, grafit dan kobalt oksida / titanat dan kobalt oksida | 3,70 V, 376 Wh/kg / 2,40 V, 187 Wh/kg |

- [ ] Pemeriksa fisika memeriksa tambahan mengisi ulang dan bahan baterai (`reviewed` masih false).

### 4cj. Bahan magnet dan histeresis (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/ferromagnet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 kA/m lalu dimatikan, baja / besi lunak | tersisa 76% / 26% |
| **Menengah:** baja silikon, 3 kali, 50 Hz | 342,6 J/m³; 2,24 W/kg |
| **Lanjut:** besi 800 K / 1.043 K | 0,75 / 0 |

### 4ck. Aurora (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/aurora.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,3 / 1 / 5 / 10 keV | paling terang 225 / 171 / 118 / 108 km |
| **Menengah:** 400 km/s, 5 per cm³ / 800 km/s, 50 per cm³ | 10,2 / 5,5 jari-jari Bumi |
| **Lanjut:** L 6, 30°, 10 keV | kerucut hilang 2,9°; berbalik di 33,2°; bolak-balik 2,6 s |
| **Lanjut:** L 6,6 | ujung garis di lintang 66,9° |

### 4cl. Pusaran (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/vortex.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,8 m/s, inti 3 cm, daun 8 cm | 0,30 m/s; cekungan 6,5 cm |
| **Menengah:** 250 km/jam, 50 m, 150 m | EF3; 55 hPa; 83 km/jam; 308 N/m² |
| **Lanjut:** 50 hPa, 30 km, −12° | 175 km/jam; searah jarum jam; 63 km/jam sampai 183 km |
| **Lanjut:** lintang di dalam 5° | muncul peringatan jarang terbentuk |

- [ ] Pemeriksa fisika memeriksa baterai, bahan magnet, aurora, dan pusaran (`reviewed` masih false), termasuk rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4cm. Jembatan (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/bridge.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 t di tengah, rangka 4 m | tumpuan 98 kN; batang atas 184 kN; batang bawah 153 kN |
| **Dasar:** rangka 8 m | batang atas 92 kN |
| **Menengah:** 1.280 m, 11%, 150 kN/m | 218 MN di tengah; 238 MN di menara; kabel 1.320 m |
| **Lanjut:** 0,2 Hz, 2,4 m, 0,5% | seirama pada 4,4 m/s; 8,3 cm; pada 19 m/s pusaran 0,87 Hz |

### 4cn. Turbin angin (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/wind-turbine.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 m, 8 m/s, 4 MW | 3,55 MW menjadi 1,60 MW; penuh mulai 10,9 m/s |
| **Menengah:** sisa laju 33% | 59,3% |
| **Menengah:** sisa laju 50% | 56,3% |
| **Lanjut:** 9 m/s, λ 8, 50% | 9,5°; 36,5 m/s |

### 4co. Telinga (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/ear.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 / 1.000 / 8.000 Hz | 32,1 / 21,0 / 6,8 mm dari pintu masuk |
| **Menengah:** 17 dan 1,3, dengan / tanpa tulang | 42% / 0,11% |
| **Lanjut:** 40°, 8,75 cm, 500 Hz | 342 µs; 62° |
| **Lanjut:** 90° | 656 µs |

### 4cp. Termoelektrik (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/thermoelectric.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** tipe K, 200 dan 0 °C | 8,2 mV |
| **Menengah:** 3 A, 5 dan 30 °C | 20,2 W diangkut; 21,8 W listrik |
| **Menengah:** 0,5 A | −5,8 W: sisi dingin memanas |
| **Lanjut:** 300 dan 30 °C, ZT 1 | terbesar 10,0%; Carnot 47,1% |

### 4cq. Oven gelombang mikro (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/microwave.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 250 g, 20 °C, 800 W | 105 s; 83,7 kJ |
| **Menengah:** 2,45 GHz | 12,2 cm; titik panas 6,1 cm |
| **Lanjut:** air 6 cm | daya tembus 1,7 cm; tersisa 3,0% |
| **Lanjut:** es | daya tembus sekitar 12 m |

### 4cr. Reaktor fisi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/fission.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** batang 40%, 100 neutron, 10 generasi | k 1,06; 179 neutron |
| **Menengah:** 2 MeV, hidrogen / deuterium / karbon / uranium | 18 / 25 / 115 / 2.172 tumbukan |
| **Lanjut:** 100 pcm tanpa umpan balik | 1,62 kali pada 10 s; 4,28 kali pada 60 s |
| **Lanjut:** 200 pcm tanpa / dengan umpan balik 400 | dipadamkan pada 17 s / 1,47 kali |

### 4cs. Eksoplanet (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/exoplanet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 11,2 kali Bumi di Matahari, 365 hari | 1,05%; 13,0 jam; peluang 0,47% |
| **Dasar:** 1 kali Bumi di Matahari | 84 per sejuta |
| **Menengah:** 1 massa Jupiter, 5,2 SA | 12,5 m/s; 11,9 tahun |
| **Lanjut:** S 1, A 30% | 255 K; zona 0,99–1,67 SA |

- [ ] Pemeriksa fisika memeriksa jembatan, turbin angin, telinga, termoelektrik, oven gelombang mikro, reaktor fisi, dan eksoplanet (`reviewed` masih false), termasuk nilai dan rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4ct. Bayangan dan kamera lubang jarum (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/shadow.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** bola 12 cm, 100 dan 200 cm | bayangan 24 cm |
| **Menengah:** lampu 10, bola 12, layar 50 cm | umbra 13 cm; seluruhnya 23 cm |
| **Menengah:** lampu 30, bola 12 cm | umbra habis pada 66,7 cm |
| **Lanjut:** 4 m, 20 cm | gambar 8 cm; lubang 0,52 mm |

### 4cu. Cermin datar dan periskop (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/mirror.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** badan 160 cm | cermin 80 cm, dari 74 sampai 154 cm |
| **Menengah:** 90° / 60° / 45° / 30° | 3 / 5 / 7 / 11 bayangan |
| **Lanjut:** 1 m, 10 cm | 10,4°; 3,6 m pada jarak 20 m |
| **Lanjut:** cermin miring 2° | pandangan bergeser 4° |

### 4cv. Tekanan zat padat (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/pressure.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 kg, dua sepatu datar / hak / salju | 11,1 / 2.044 / 2,2 kPa |
| **Menengah:** 50 N, ujung 0,6 mm, kepala 8 mm | 177 MPa; 0,99 MPa |
| **Menengah:** kayu keras, 0,6 mm | mulai masuk pada 28,3 N |
| **Lanjut:** 1.500 kg, 4 ban, 220 kPa | 167 cm² tiap ban |

### 4cw. Gesekan (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/friction.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 km/jam, 1 s, aspal kering | 5,6 + 2,2 = 7,8 m |
| **Dasar:** 20 km/jam di es | jarak rem 15,7 m |
| **Menengah:** kayu, 5 kg | 14,7 N; luas nyata 1,6 mm²; sama untuk kedua sisi |
| **Lanjut:** oli encer, 5 MPa, 1 m/s | 13,9 μm; 0,0007 |

### 4cx. Kapal dan kapal selam (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/ship.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 200 ton, laut / sungai | 1,71 / 1,75 m; tenggelam pada 412 / 400 ton |
| **Menengah:** 80% di laut | 108 kN ke bawah; sampai dasar pada 59 s; melayang pada 70,8% |
| **Lanjut:** B 10, KG 4 | GM 0,28 m; 15,2 s |
| **Lanjut:** B 12, KG 4 | GM 1,50 m; 7,9 s |

### 4cy. Siklus air dan angin (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/weather.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 W/m² | 3,5 mm per hari; 32 mm dalam 9 hari |
| **Menengah:** pukul 13, 5 °C | 32,6 dan 27,2 °C; 105 Pa; 5,3 m/s dari laut |
| **Menengah:** pukul 2 | angin darat 4,6 m/s |
| **Lanjut:** 40 mm/jam 2 jam, kota / desa / hutan | 96 / 32 / 9 m³/s |

### 4cz. Sepeda (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/bicycle.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 42/21, 60 per menit | 4,2 m; 15,1 km/jam |
| **Menengah:** 55 kg, 8%, ringan / sedang / berat | 93 / 192 / 387 N |
| **Lanjut:** 150 W datar | 24,8 km/jam; udara 123 W, ban 27 W |
| **Lanjut:** 150 W, 5% | 11,6 km/jam |

- [ ] Pemeriksa fisika memeriksa bayangan, cermin datar, tekanan zat padat, gesekan, kapal, siklus air dan angin, dan sepeda (`reviewed` masih false), termasuk nilai dan rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4da. Jam matahari (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/sundial.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 cm, Jakarta, 21 Maret pukul 9 | 44,7°; 50,6 cm |
| **Dasar:** Jakarta pukul 12, 21 Juni / 21 Desember | 28,5 / 15,5 cm |
| **Menengah:** pukul 9 | −45°; jarum miring sebesar lintang |
| **Lanjut:** Jakarta, hari ke-42 | E −14,4 menit; selisih 7,0 menit; 12.07 WIB |
| **Lanjut:** Banda Aceh / Surabaya, hari ke-42 | 12.53 / 11.43 WIB |

### 4db. Besaran dan satuan (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/units.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 2 dm³ | 2.000 cm³; 0,002 m³ |
| **Menengah:** 72 km/jam, 5 menit | 20 m/s; 6 km |
| **Lanjut:** a 1, b 0, tali 2 m di Bumi | sebenarnya 2,84 s; tebakan 4,01 s |
| **Lanjut:** a ½, b 0, tali 1 m di Bulan | sebenarnya 4,94 s; tebakan 2,01 s |

### 4dc. Elektroskop (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/electroscope.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10 gosokan | 40,6 nC; 253 miliar elektron; terangkat sampai 2,9 cm |
| **Menengah:** didekatkan / disentuhkan / ke tanah | netral / sejenis / berlawanan dengan batang |
| **Lanjut:** 1 nC, 4 cm, 10 mg | 13,9°; 24,3 μN; 1,92 cm |
| **Lanjut:** 20 menit, kering / lembap | 8,9° / 0,2° |

- [ ] Pemeriksa fisika memeriksa jam matahari, besaran dan satuan, dan elektroskop (`reviewed` masih false), termasuk nilai contoh dan rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4dd. Tekanan pada tubuh dan tumbuhan (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/body-pressure.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 170 cm berdiri, kaki / jantung / kepala | 189 / 93 / 56 mmHg |
| **Menengah:** 1 mmHg, jari-jari 1 / 0,7 mm | 18,0 / 4,3 mL/menit |
| **Lanjut:** 30 m, 50 μm, 5 m/jam | 294 + 133 = 428 kPa; pori 341 nm; kapiler 0,30 m |

### 4de. Bagian dalam Bumi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/earth-interior.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** batas lapisan | 35, 2.890, 5.150, 6.371 km |
| **Menengah:** g di 0 / 2.890 / 6.371 km | 9,83 / 10,8 / 0 m/s² |
| **Menengah:** tekanan di pusat | 344 GPa (perkiraan ahli sekitar 360) |
| **Lanjut:** 30 °C/km, 2 km, 20 kg/s, granit | 85 °C; 90 mW/m²; 5,0 MW |

### 4df. Lapisan atmosfer (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/atmosphere.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 11 / 20 / 50 / 86 km | −56 / −57 / −3 / −86 °C |
| **Menengah:** 2 m, pecah 8 m | 2,9 m pada 10 km; pecah pada 29,7 km |
| **Lanjut:** 6,5 °C/km, kering | stabil; 9,9 menit tiap ayunan |
| **Lanjut:** 6,5 °C/km, jenuh | tidak stabil |

### 4dg. Komet dan meteor (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/comet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,59 dan 35,1 au | 75,4 tahun; 54,4 dan 0,9 km/s |
| **Menengah:** 0,6 au, titik terdekat | 54,4 km/s |
| **Lanjut:** 10 mm, 20 km/s, 45° | 314 kJ; paling terang 68 km; habis 59 km |

- [ ] Pemeriksa fisika memeriksa tekanan pada tubuh dan tumbuhan, bagian dalam Bumi, lapisan atmosfer, dan komet dan meteor (`reviewed` masih false), termasuk nilai contoh dan rumus yang tidak ditemukan di halaman sumber (tercatat di spec masing-masing).

### 4dh. Alat ukur listrik (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/electric-meters.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 6 V, batas 15 V | jarum di 20; 6 V |
| **Dasar:** amperemeter paralel, 6 V | 10 A; sekring putus |
| **Menengah:** 50 Ω, 10 kali / voltmeter 100 kali | 5,56 Ω / 4,95 kΩ |
| **Lanjut:** 5 V, 50 °C, 100 Ω | 78,8 mV; seimbang pada 119,4 Ω |

### 4di. Nada dan warna bunyi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/timbre.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 220 Hz | A3; 4,55 ms |
| **Menengah:** kotak, 3 / 15 gelombang | daya 93,3 / 98,6%; puncak 1,19 / 1,18 |
| **Lanjut:** 80 N, fret 0 / 5 / 12 | 110,2 / 147,1 / 220,3 Hz |
| **Lanjut:** petik 20% / 50% | hilang ke-5 dan 10 / semua genap |

### 4dj. Entropi (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/entropy.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 molekul | 1 dari 1.048.576 |
| **Menengah:** 80 dan 20 °C, 1 kg, 100% | −34,2 + 37,5 = +3,3 J/K |
| **Lanjut:** 16 dan 16 osilator, 60 kuanta | 35,4 k (semua di kiri); 53,1 k (terbagi rata) |

- [ ] Pemeriksa fisika memeriksa alat ukur listrik, nada dan warna bunyi, dan entropi (`reviewed` masih false), termasuk nilai contoh yang tercatat di spec masing-masing.

### 4dk. Hukum Kepler (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/kepler.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1 au, e = 0,5 | 51,6 dan 17,2 km/s; juring 0,227 au² |
| **Menengah:** Mars / Jupiter / Neptunus | 1,881 / 11,9 / 164,9 tahun |
| **Lanjut:** 1,2 kali, 0° | −248 MJ/kg; e 0,44; terjauh 2,57 au |

### 4dl. Hidrolik (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/hydraulics.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1.000 kg, 2 dan 12 cm | 272,5 N; 4,17 mm tiap pompaan; 24 pompaan |
| **Menengah:** 200 N, 5 cm, tanpa gas | 2,55 MPa; 5,3 m/s²; 26 m |
| **Menengah:** 200 N, gas 15 cm³ | pedal mentok; 0,11 MPa |
| **Lanjut:** 8 ton, 10 cm, 40 L/menit, 12 mm | 9,99 + 0,31 MPa; 8,5 cm/s |

### 4dm. Elektromagnet (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/electromagnet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 200 lilitan, 2 A, besi / tanpa inti | 323 / 5 mT; kompas 62° / 2° pada 15 cm |
| **Menengah:** 6 V, 200 N/m | sekitar 92 pukulan tiap detik |
| **Lanjut:** 10 A, celah 2 mm | 1,48 T; 17,4 kN; 1.773 kg |

- [ ] Pemeriksa fisika memeriksa hukum Kepler, hidrolik, dan elektromagnet (`reviewed` masih false), termasuk nilai contoh yang tercatat di spec masing-masing.

### 4dn. Keselamatan kendaraan (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/vehicle-safety.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 km/jam, sabuk dipakai / tidak | 12 g / 119 g; dasbor pada 46 km/jam; jatuh 9,8 m |
| **Menengah:** 50 km/jam, 60 + 20 cm, 70 kg | 8,4 kN; 115 ms; 12,3 g |
| **Lanjut:** 8 m/s, 8 kN/m, 30 cm | HIC 88; 34 g; 19 cm |
| **Lanjut:** 8 m/s, 8 kN/m, 5 cm | HIC sekitar 2.100; membentur setir |

### 4do. Berat semu (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/apparent-weight.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 kg, 1,5 m/s², naik | 69,2 kg saat mulai; 60 kg; 50,8 kg saat melambat |
| **Menengah:** 225 m/s, 45°, 1,8 g | 23,7 s tanpa bobot dari 66 s; naik 1.891 m |
| **Lanjut:** 56 m, 4 rpm | 1,00 g; ±3 m/s: 1,27 / 0,76 g; bola meleset 24 cm |

### 4dp. Planet dan asteroid (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/planets.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** Mars, 50 kg | 186 N; lompat 1,06 m; 1,5 s |
| **Menengah:** jari-jari 1, 5,5 g/cm³, 287 K | 11,2 km/s; hanya H₂ lepas |
| **Lanjut:** celah 3:1 / 2:1 | 2,502 / 3,278 au; 2 / 1 arah |

- [ ] Pemeriksa fisika memeriksa keselamatan kendaraan, berat semu, serta planet dan asteroid (`reviewed` masih false), termasuk nilai contoh dan patokan yang tercatat di spec masing-masing.

### 4dq. Lempeng tektonik dan gunung api (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/tectonics.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 mm/tahun, 10 juta tahun | 600 km; 4,2 m dalam 70 tahun |
| **Menengah:** 5°, 1 m, basal / andesit | 27,7 / 0,73 km/jam |
| **Lanjut:** riolit, air 4% | gelembung 4,19 km; pecah 458 m; mengembang 454 kali |

### 4dr. Kalender (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/calendar.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 tahun tanpa kabisat | bergeser 24 hari |
| **Menengah:** 1 Ramadan 1447 H | sekitar 18 Feb 2026 (tabular) |
| **Lanjut:** 19 tahun | 235 bulan; meleset 0,09 hari; 7 bulan sisipan |

### 4ds. Termos dan isolasi panas (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/insulation.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1 liter, 95 °C, ruang 28 °C, 12 jam | termos hampa 70 °C; botol 28 °C |
| **Menengah:** udara 12 mm, kaca biasa, luar 34 °C | U 3,15; 31 W/m² |
| **Lanjut:** pipa 2 mm, lapisan 5 mm, k 0,2, h 10 | 15,3 W/m; jari-jari kritis 20 mm |

- [ ] Pemeriksa fisika memeriksa lempeng tektonik, kalender, dan isolasi panas (`reviewed` masih false), termasuk nilai contoh yang tercatat di spec masing-masing.

### 4dt. Panci presto dan diagram fase (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/phase-diagram.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** +100 kPa di permukaan laut, 40 menit | 120,5 °C; 10 menit |
| **Menengah:** 1.500 W lalu 400 W, katup 80 kPa, 2 liter | mendesis menit 10,4; 4,8 g/menit |
| **Lanjut:** CO₂ pada 1 atm | padat → gas pada sekitar −79 °C |

### 4du. Pompa dan sifon (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/pumps.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** isapan 80 kPa, permukaan laut | 8,2 m; batas 9,9 m |
| **Menengah:** beda 1 m, puncak 1 m, selang 15 mm | 1,74 m/s; 18,4 liter/menit |
| **Lanjut:** 2.900 rpm, 10 m, katup penuh | 125 liter/menit; 569 W |

### 4dv. Kompor induksi dan pengisian nirkabel (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/induction-cooker.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** induksi, 1.200 W, 1,5 liter | 8,5 menit |
| **Menengah:** baja karbon, 24 kHz, 3 mm | kulit 0,11 mm; 98% panas di panci |
| **Lanjut:** jarak 5 mm, di tengah, Q 50 | k 0,793; efisiensi 95% |

- [ ] Pemeriksa fisika memeriksa panci presto dan diagram fase, pompa dan sifon, serta kompor induksi (`reviewed` masih false), termasuk nilai contoh yang tercatat di spec masing-masing.

### 4dw. Lampu (diperiksa 2026-12-23)

Nilai acuan dari `src/core/physics/lamps.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 800 lumen, 6 jam/hari, Rp1.500 | LED 8 W, Rp26.280 setahun; pijar 67 W, Rp219.000 |
| **Menengah:** 220 V / 240 V | 720 / 968 lumen; umur 1.000 / 249 jam |
| **Lanjut:** fosfor 91%, merah 40%, keping 60% | putih 3.200 K; 158 lm/W |

- [ ] Pemeriksa fisika memeriksa modul lampu (`reviewed` masih false), termasuk nilai contoh di spec.

### 4dx. Layar (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/display.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 24 inci, 1920 × 1080, 0,6 m | 92 ppi; 1,59 menit busur; mulus dari 0,95 m |
| **Menengah:** 0 V / 1,4 V, lampu 5.000 cd/m² | 405 / 40,5 cd/m² |
| **Lanjut:** OLED 400 cd/m², ruang keluarga / matahari | kontras 1.256 / 2,3 |

- [ ] Pemeriksa fisika memeriksa modul layar (`reviewed` masih false), termasuk nilai contoh di spec.

### 4dy. Kamera (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/camera.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 mm, sensor 36 × 24 mm, 4 m | 39,6°; bayangan 21,5 mm |
| **Menengah:** f/5,6, 1/125 s, ISO 100, mendung | EV 11,9; selisih +0,1 stop; geser 4 cm |
| **Lanjut:** 50 mm, f/1,8 / f/8, fokus 3 m | 2,83–3,20 m / 2,36–4,13 m; H 47,9 / 10,8 m |

- [ ] Pemeriksa fisika memeriksa modul kamera (`reviewed` masih false), termasuk nilai contoh di spec.

### 4dz. Langit Biru dan Fatamorgana (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/sky.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** Matahari 90° / 10° / 0° | biru 80 / 29 / 0%; merah 95 / 76 / 15% |
| **Menengah:** 450 nm dibanding 650 nm; arah 90° | 4,4 kali; polarisasi 100% |
| **Lanjut:** aspal +20 °C, mata 1,5 m | 0,32°; genangan mulai 265 m |

- [ ] Pemeriksa fisika memeriksa modul langit biru dan fatamorgana (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ea. Radar dan Antena (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/radar.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 km, pulsa 2 µs | gema 400 µs; beda terdekat 300 m |
| **Menengah:** 5 m, 3 GHz | 41,7 dB; berkas 1,4° |
| **Lanjut:** pesawat kecil, 1.300 kW, 3.000 m | jangkauan 173 km; cakrawala 244 km |

- [ ] Pemeriksa fisika memeriksa modul radar dan antena (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eb. Kereta Maglev (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/maglev.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 20 ton, celah 10 mm | 0,70 T; 11.170 A; tanpa kendali 2,7 kali tiap 23 ms |
| **Menengah:** 0,26 m, 200 Hz | 104 m/s = 374 km/jam |
| **Lanjut:** 300 km/jam, v₀ 20 km/jam | melayang 12,8 cm; hambatan 6,7% berat; terangkat mulai 10 km/jam |

- [ ] Pemeriksa fisika memeriksa modul kereta maglev (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ec. Akustik Ruangan (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/room-acoustics.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** ruang 10 m: marmer / kayu / tirai / ubin | 16,3 / 1,55 / 0,20 / 0,07 s |
| **Menengah:** 12.000 m³, 1.500 orang, tanpa panel | 1,99 s; jarak kritis 4,4 m |
| **Lanjut:** 5 × 4 × 3 m, ragam (2, 1, 0) | 80,9 Hz; 21 ragam di bawah 120 Hz |

- [ ] Pemeriksa fisika memeriksa modul akustik ruangan (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ed. Efek Magnus (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/magnus.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 25 m/s, 8 putaran per detik | C 0,153; 2,23 N; 53% berat |
| **Menengah:** 27 m/s, 8 putaran per detik, 16°, arah 0° | bergeser 0,37 m di pagar, 2,17 m di gawang |
| **Lanjut:** 10 m/s, 125 putaran per menit, 90° | 13,6 kN tiap rotor; dorongan 27,2 kN |

- [ ] Pemeriksa fisika memeriksa modul efek magnus (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ee. Radiasi dan Karbon-14 (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/radiation.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** beta 5 cm / 10 cm | 166 / 45 cacahan per detik |
| **Menengah:** 2 m, 60 menit, tanpa timbal | 25 µSv |
| **Lanjut:** 17.000 / 34.000 tahun, tercampur 1% | terukur 16.450 / 30.110 tahun |

- [ ] Pemeriksa fisika memeriksa modul radiasi dan karbon-14 (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ef. Partikel Elementer (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/elementary-particles.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** u u d | proton; muatan +1; 938 MeV |
| **Menengah:** muon, 150% ambang | ambang 211,3 MeV; laju 74,5% c |
| **Lanjut:** Z, momentum berapa pun | massa invarian 91,2 GeV |

- [ ] Pemeriksa fisika memeriksa modul partikel elementer (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eg. Interferometer dan Hologram (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/interferometer.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** hijau 532 nm, geseran 1.330 nm | 5 cincin; satu cincin tiap 266 nm |
| **Menengah:** udara 1 atm, tabung 2 cm, laser / LED | 18,5 cincin / kejelasan 77% |
| **Lanjut:** 632,8 nm, sudut acuan 30° / 60° | 1,27 µm = 790 / 1.369 garis tiap mm |

- [ ] Pemeriksa fisika memeriksa modul Interferometer dan Hologram (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eh. Osilator Terkopel (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/coupled-oscillators.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** pegas 1 N/m, tali 1 m dan 1 m, 1 kg | ω 3,13 dan 3,44 rad/s; berpindah tiap 10,3 s |
| **Menengah:** k 20, k′ 4 N/m, mulai 5 cm dan 0 cm | 4,47 dan 5,29 rad/s; berulang tiap 7,7 s |
| **Lanjut:** N 8, n 2, 20 N/m, 0,1 kg | 1,54 Hz; tertinggi 4,50 Hz; gelombang panjang 1,41 m/s |

- [ ] Pemeriksa fisika memeriksa modul Osilator Terkopel (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ei. Gas Nyata (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/real-gas.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** CO₂, 0,3 L, 300 K | 57 bar; gas ideal 83 bar |
| **Menengah:** CO₂, 90% suhu kritis, 1,5 kali volume kritis | 47 bar; 49% cair; titik kritis 301 K dan 73 bar |
| **Lanjut:** N₂, 200 bar, 300 K, dengan penukar kalor | putaran pertama turun 36,5 K; mencair pada putaran ke-5; suhu inversi 852 K |

- [ ] Pemeriksa fisika memeriksa modul Gas Nyata (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ej. Heisenberg dan Schrödinger (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/wave-function.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** elektron, Δx 0,5 nm, 1.000 km/s | Δp 1,05 × 10⁻²⁵ kg m/s; 116 km/s ke samping; ± 6,6° |
| **Menengah:** 0,8 nm, 21 gelombang, 400 km/s | 2,31 nm setelah 30 fs; dua kali lebar pada 19,2 fs |
| **Lanjut:** 0,5 eV, n = 2 / paket berayun n = 4 | 1,25 eV, Δx Δp 2,5 ħ / 2,25 eV, 0,5 ħ; ayunan 8,3 fs |

- [ ] Pemeriksa fisika memeriksa modul Heisenberg dan Schrödinger (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ek. Persamaan Maxwell (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/maxwell.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 3 nC di dalam / di luar; arus 3 A | 339 / 0 V·m; 3,77 µT·m |
| **Menengah:** 1 A, pelat 5 cm, lintasan 4 cm: celah / kawat | 3,2 / 5 µT |
| **Lanjut:** hampa, 1.000 V/m | kedua hukum cocok pada 2,998 × 10⁸ m/s; S = 2.654 W/m² |

- [ ] Pemeriksa fisika memeriksa modul Persamaan Maxwell (`reviewed` masih false), termasuk nilai contoh di spec.

### 4el. Layang-Layang (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/kite.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** angin 4 m/s, tanpa lari, 100 g, 0,3 m² | angkat 4,49 N; berat 0,98 N; perlu lebih dari 1,9 m/s |
| **Menengah:** angin 5 m/s, sudut serang 15° | L 5,69 N; D 3,53 N; sudut tali 53,2°; T 5,89 N |
| **Lanjut:** simpul 12% / 25%, angin 5 m/s, ekor 2 m | seimbang di 11,5° / tidak ada titik seimbang |

- [ ] Pemeriksa fisika memeriksa modul Layang-Layang (`reviewed` masih false), termasuk nilai contoh di spec.

### 4em. Bendungan dan PLTA (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/hydropower.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** air 40 m, lubang 10 m, panjang danau apa pun | 294 kPa di lubang; 392 kPa di dasar; pancaran 24,3 m/s |
| **Menengah:** 80 m, 40 m³/s, pipa 3,5 m / 2 m | 28 MW, 4,2 m/s, hilang 0,6 m / hilang 9,92 m |
| **Lanjut:** air 50 m, dasar 40 m, rembesan sebagian | F 12,26, W 23,54, U 4,90 MN; guling 1,87; geser 1,06 |

- [ ] Pemeriksa fisika memeriksa modul Bendungan dan PLTA (`reviewed` masih false), termasuk nilai contoh di spec.

### 4en. Layar Sentuh (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/touchscreen.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** menempel: jari / sarung medis / wol / tetes air | 100 / 75,8 / 13,5 / 9,5% |
| **Menengah:** jari 2 mm, jarak 5 mm, kaca 0,7 mm, 3 elektrode | terbaca 1,87 mm; meleset paling besar 0,29 mm |
| **Lanjut:** titik silang, 20 × 20, 500 Ω, 16 kali | τ 0,4 µs; 1,28 ms tiap pindai; 12 kali derau |

- [ ] Pemeriksa fisika memeriksa modul Layar Sentuh (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eo. Mobil Listrik (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/electric-car.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 km/jam, 1.600 kg, 50% | energi gerak 154 kJ; keluar 182 kJ; kembali 77 kJ; terpakai 104 kJ |
| **Menengah:** 90 km/jam, datar, kabin 1 kW, 60 kWh | 12,3 kW; 13,7 kWh per 100 km; 439 km |
| **Lanjut:** 250 N·m, 150 kW, gigi 9, aspal kering | batas torsi sampai 79 km/jam; 0–100 km/jam 7,0 s |

- [ ] Pemeriksa fisika memeriksa modul Mobil Listrik (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ep. Trampolin dan Ayunan Taman (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/trampoline.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1 m, 40 kg, hilang 20%, kaki diam | 392 J; 4,4 m/s; hilang 78 J; lompatan berikutnya 0,8 m |
| **Menengah:** tali 2 m, tiap 2,8 s, 9 N·s, 30 kg | periode 2,84 s; 25°; 1,9 m/s; tarikan tali 350 N |
| **Lanjut:** saat tepat, 30 cm, hilang 10%, mulai 10°, 2,5 m | 1,32 kali tiap setengah ayunan; 41° setelah 5 kali |

- [ ] Pemeriksa fisika memeriksa modul Trampolin dan Ayunan Taman (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eq. Mekanika Lagrange (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/lagrange.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,5 kg, 1,2 s, lengkungan 1 m | aksi sebenarnya 4,04 J s; jalurmu 5,07 J s |
| **Menengah:** R 20 cm, 90 putaran/menit | batas 66,9 putaran/menit; diam di 56,5° |
| **Lanjut:** 1 m, 50°, dorongan 1 m/s, semua arah sama | p 0,77 kg m²/s; sudut 16,6° sampai 50°; energi −5,8 J |

- [ ] Pemeriksa fisika memeriksa modul Mekanika Lagrange (`reviewed` masih false), termasuk nilai contoh di spec.

### 4er. Spin dan Qubit (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/qubit.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1.000 T/m; dua magnet 60° / 90° / 120° | jarak dua noda 0,21 mm; peluang 75 / 50 / 25% |
| **Menengah:** H, Rz 60°, H, 200 pengukuran | peluang 75%; 149 kali 0; tanpa H terakhir 50% |
| **Lanjut:** 3 qubit, 1 / 2 / 3 putaran; 2 qubit, 1 putaran | 78,1 / 94,5 / 33%; 100% |

- [ ] Pemeriksa fisika memeriksa modul Spin dan Qubit (`reviewed` masih false), termasuk nilai contoh di spec.

### 4es. Busur Panah dan Ketapel (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/archery.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** busur, 50 cm, 250 N/m, 25 g | 31,3 J tersimpan; 21,9 J gerak; 41,8 m/s; turun 28 cm |
| **Menengah:** 150 N, 50 cm, 20 g, massa semu 8 g | 37,5 J; efisiensi 71%; 51,8 m/s |
| **Lanjut:** 200 N, 25 g, pengurangan 70%: lurus / recurve / compound | 46,3 / 54,2 / 77 J; 50 / 57,3 / 71,6 m/s; ditahan 60 N |

- [ ] Pemeriksa fisika memeriksa modul Busur Panah dan Ketapel (`reviewed` masih false), termasuk nilai contoh di spec.

### 4et. Fisika Renang (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/swimming.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 N, 60 kayuhan/menit; mengapung di air tawar | rata-rata 1,36 m/s; batas mengapung sekitar 4,5 L |
| **Menengah:** 50 N, 0,09 m², kemiringan 0° / 10° | 1,36 m/s dan 68 W / 0,93 m/s |
| **Lanjut:** lengan di samping, 4 L, tendangan 5 N | torsi 12,0 N m; berhenti di 69°; perlu 13,7 N agar mendatar |

- [ ] Pemeriksa fisika memeriksa modul Fisika Renang (`reviewed` masih false), termasuk nilai contoh di spec.

### 4eu. Elektrolisis dan Penyepuhan (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/electrolysis.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** larutan, kutub negatif, 0,5 A / 1 A, 30 menit | 296 / 593 mg |
| **Menengah:** perak / tembaga, 2 A, 30 menit, 100 cm² | 4,02 g dan 38,3 µm / 1,19 g dan 13,3 µm |
| **Lanjut:** katalis baik, 1,8 V, 0,5 Ω·cm², 20 cm² | 10,7 A; H₂ 815 mL, O₂ 408 mL dalam 10 menit; 47,9 kWh per kg |

- [ ] Pemeriksa fisika memeriksa modul Elektrolisis dan Penyepuhan (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ev. Sel Bahan Bakar Hidrogen (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/fuel-cell.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10 mL/menit, terhubung | 1,31 A; 0,92 W; air 0,44 g tiap jam |
| **Menengah:** 0,6 A/cm², 100 sel, lembap, udara cukup | 0,65 V tiap sel; 7,8 kW; efisiensi 44% |
| **Lanjut:** elektrolisis 74%, 700 bar, sel 50%, baterai 90% | 1,72 kg dalam 44 L; kembali 34 kWh, baterai 90 kWh |

- [ ] Pemeriksa fisika memeriksa modul Sel Bahan Bakar Hidrogen (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ew. Drone dan Helikopter (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/drone.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 1 kg, 6.000 / 8.000 putaran per menit | 9,8 N (melayang) / 17,4 N |
| **Menengah:** 0,9 kg, baterai 0,3 / 1,8 kg, 12 cm | 121 W, 19 menit / 33,8 menit (terlama) |
| **Lanjut:** 1.000 kg, R 5 m | 93,3 kW; torsi sekitar 2.220 N m; ekor 358 N |

- [ ] Pemeriksa fisika memeriksa modul Drone dan Helikopter (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ex. Fluida Non-Newton (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/non-newtonian.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** adonan pati, diaduk 5 / 10 / 50 cm/s | 2.500 / 5.000 / 25.000 kali air |
| **Menengah:** saus tomat, 60 Pa | laju geser 55,9 per sekon; η semu 1,07 Pa·s |
| **Lanjut:** n 1, τ₀ 25 Pa, 10 kPa/m, R 10 mm | dinding 50 Pa; sumbat 5 mm; 6,95 mL/s |

- [ ] Pemeriksa fisika memeriksa modul Fluida Non-Newton (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ey. Levitasi Akustik (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/acoustic-levitation.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 40 kHz, 150 dB, jarak 30 / 32 mm | 7 butir, tiap 4,3 mm / 133 dB, butir jatuh |
| **Menengah:** air, 160 dB, 40 kHz | 2,6 kali berat; 0,27 mm di bawah simpul; perlu 155,8 dB |
| **Lanjut:** 7 tiap sisi, 60%, 15 mm / 3 tiap sisi, 100%, 22 mm | 9,4 kali berat, tunda 58 µs / butir jatuh |

- [ ] Pemeriksa fisika memeriksa modul Levitasi Akustik (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ez. Piezoelektrik (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/piezoelectric.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** ditekan, 800 / 700 N, celah 3 mm | 10,1 kV memercik / 8,9 kV belum (perlu 9 kV) |
| **Menengah:** kuarsa, 2.000 N, 10 × 10 × 10 mm, kabel 0 / 100 pF | 4,6 nC; 11,5 kV / 45,8 V |
| **Lanjut:** jam 45 °C; digetarkan, Q 50.000, selisih 1 Hz | terlambat 1,38 s per hari; getaran 31% |

- [ ] Pemeriksa fisika memeriksa modul Piezoelektrik (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fa. Listrik pada Sel Saraf (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/neuron.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** bermielin / tanpa mielin, 20 mV, 1,5 m; rangsang 10 mV | 30 ms / 1,5 s; tidak ada denyut (perlu 15 mV) |
| **Menengah:** K⁺ 5 mM, Na⁺ 145 mM, 0,04, 37 °C: istirahat / puncak denyut | E K⁺ −89,1, Na⁺ +71,5, Cl⁻ −64,1 mV; V −67,3 / +53,7 mV |
| **Lanjut:** satu rangsang 6 / 7 / 10 µA/cm²; dua rangsang 10 µA/cm², jarak 14 / 15 ms | tertinggi −59,8 / +35,3 / +39,1 mV; 1 / 2 denyut |

- [ ] Pemeriksa fisika memeriksa modul Listrik pada Sel Saraf (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fb. Mikroskop Elektron (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/electron-microscope.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** virus 100 nm, cahaya 550 nm / elektron | rincian terkecil 240 nm, bentuknya hilang / 0,2 nm, jelas |
| **Menengah:** 100 kV, 0,9 / 1,4 A, hampa | λ 3,7 pm; 54,8% laju cahaya; f 39 mm, fokus / 16,1 mm, sebelum sampel |
| **Lanjut:** 100 kV, Cₛ 1 mm, 6 mrad; memindai lereng 50° / 70° | difraksi 0,38, aberasi 0,22, total 0,43 nm; 1,56 / 2,92 kali |

- [ ] Pemeriksa fisika memeriksa modul Mikroskop Elektron (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fc. Dentuman Besar dan Radiasi Latar (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/big-bang.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 3 menit / 370 ribu tahun / sekarang | 992 juta K / 2.980 K, 973 nm, jernih / 2,73 K, 1,06 mm |
| **Menengah:** z = 1.100; tebakan 2,5 / 2,725 K | 3.000 K, 966 nm; selisih 58 / 0,09 MJy/sr |
| **Lanjut:** 0,75 MeV dan 180 s; atom 3.750 K, η 6,1 | neutron 12,3%, helium 24,7%; elektron bebas 48%, separuh pada 3.760 K |

- [ ] Pemeriksa fisika memeriksa modul Dentuman Besar dan Radiasi Latar (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fd. Materi Gelap (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/dark-matter.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 60 ribu tahun cahaya, 210 km/s: tampak saja / ditambah materi gelap | batas lepas 167 km/s, lepas / tetap mengorbit, tampak 31% |
| **Menengah:** 20 kpc, 6 × 10¹⁰ M☉, halo 200 km/s, inti 3 kpc; halo 0, 10 / 40 kpc | 210 km/s, 20,5 × 10¹⁰ M☉, tampak 29%; 148 / 80 km/s |
| **Lanjut:** σ 1.000 / 500 km/s, z 0,2 dan 2 | cincin 24,3″ dan 5,9 × 10¹³ M☉ / 6,07″ dan 3,7 × 10¹² M☉ |

- [ ] Pemeriksa fisika memeriksa modul Materi Gelap (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fe. Keterikatan Kuantum dan Uji Bell (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/entanglement.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** foton, beda sudut 0° / 30° / 45° / 90° | sama 40 / 32 / 20 / 0 dari 40 |
| **Menengah:** 0° dan 22,5°, 400 pasangan: terjerat / petunjuk | 82,8% (teori 85,4%) / 76% (teori 75%) |
| **Lanjut:** θ 22,5°, 2.000 pasangan: V 95% / petunjuk, V 100% | S = 2,65 ± 0,07 (teori 2,69) / 1,88 ± 0,08 |

- [ ] Pemeriksa fisika memeriksa modul Keterikatan Kuantum dan Uji Bell (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ff. Mesin Jet (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/jet-engine.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 100 kg/s, keluar 600 m/s, pesawat 0 / 100 / 250 m/s | 60 / 50 / 35 kN |
| **Menengah:** 25 kN, 250 m/s, rasio bypass 0 / 5 | keluar 875 / 354 m/s; efisiensi dorong 44 / 83%; 2.616 / 1.405 kg/jam |
| **Lanjut:** r 30, 1.600 K, 88%; r 30, 1.200 K, 80 / 79% | 826, 1.062, 650 K; 53% (ideal 62%); 910 m/s; masih berjalan / tidak berjalan |

- [ ] Pemeriksa fisika memeriksa modul Mesin Jet (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fg. Tomografi: Melihat Irisan (CT Scan) (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/tomography.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** dua kaleng, 0° / 90° | 1 bayangan, lolos 17% / 2 bayangan, 41% |
| **Menengah:** 0,2, 0,4, 0,3, 0,1: baris / baris dan kolom / ditambah diagonal | 25 / 5 / 1 susunan cocok; baris atas lolos 30,1% |
| **Lanjut:** 75 arah, 10⁶ foton: tanpa / dengan saringan; 12 arah; 10² foton | selisih 43,6 / 5,5%; 20,5%; 38,2% |

- [ ] Pemeriksa fisika memeriksa modul Tomografi: Melihat Irisan (CT Scan) (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fh. Distribusi Boltzmann (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/boltzmann.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** rata-rata 1 / 2 / 4 paket | ramalan 30 / 20 / 12 partikel tanpa paket; faktor 0,5 / 0,67 / 0,8 |
| **Menengah:** 300 K, 25 meV, g = 1 / g = 3; 600 K, g = 1 | perbandingan 0,38 / 1,141; 0,617 |
| **Menengah:** reaksi 300 K, 0,5 / 0,8 eV | naik 10 K: 1,87 / 2,71 kali |
| **Lanjut:** dua tingkat g = 1, kT = 0,4 ε / 1 ε | Z 1,08 dan C 0,438 k / Z 1,368 dan C 0,197 k |
| **Lanjut:** tangga, kT = 3 ε | Z 3,53; C 0,991 k |

- [ ] Pemeriksa fisika memeriksa modul Distribusi Boltzmann (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fi. Orbital Atom Hidrogen (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/hydrogen-orbitals.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** bentuk s / p / d, 500 pengukuran | jarak tersering 53 / 212 / 476 pm |
| **Menengah:** n=2, l=0 / n=3, l=1 | −3,4 eV, simpul bola 2 a₀ / −1,51 eV, simpul bola 6 a₀ dan 1 bidang |
| **Menengah:** n=1, l=3 | memakai l=0 dan memberi tahu |
| **Lanjut:** 1s + 2p / 3p, 50% | 121,6 nm, 0,406 fs, pusat ±0,745 a₀ / 102,6 nm |
| **Lanjut:** 1s + 2s atau 3d, 50% | pusat awan diam |

- [ ] Pemeriksa fisika memeriksa modul Orbital Atom Hidrogen (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fj. Spin dan Percobaan Stern–Gerlach (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/spin.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** perak, kekuatan 100 / 50%; medan rata | terpisah 0,21 / 0,1 mm; satu garis |
| **Menengah:** setelan awal | 548 m/s; 9,27 × 10⁻²¹ N; 63,8 µs; 1,4 mm |
| **Menengah:** layar 0 cm, magnet 3,5 / 7 cm | 0,21 / 0,84 mm |
| **Lanjut:** setelan awal, 400 atom | 201 lolos, 103 searah, 98 lawan |
| **Lanjut:** gabungkan, magnet 3 di 0°; jalur dicatat, 60° | 100%; teori 62,5% |

- [ ] Pemeriksa fisika memeriksa modul Spin dan Percobaan Stern–Gerlach (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fk. Kisi Kristal dan Fonon (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/crystal-lattice.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kubus sederhana / pusat badan / pusat muka / garam | 1 / 2 / 4 atom, 8 ion; terisi 52 / 68 / 74 / 65% |
| **Menengah:** besi 6 sel, asli / andai pusat muka | 7,87 g/cm³, 2,98 THz / 8,57 g/cm³ |
| **Lanjut:** k 100%, massa 1,5 / 4 / 1 | celah 0,82 / 2,23 / 0 THz |
| **Lanjut:** kalor: tembaga 100 K, intan 300 K, timbal 300 K | 14,77 J/(mol K); 17%; 99,4% dari 3R |

- [ ] Pemeriksa fisika memeriksa modul Kisi Kristal dan Fonon (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fl. Plasma: Wujud Zat Keempat (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/plasma.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10.000 / 14.000 / 20.000 K | terurai 2,2 / 30 / 94% |
| **Menengah:** kerapatan 100 / 25 | 8,98 / 4,49 MHz |
| **Menengah:** radio 7 MHz tegak, kerapatan 60 / 65; 12 MHz, kerapatan 100, 40 / 45° | tembus / memantul; tembus / memantul |
| **Lanjut:** n 10¹⁶, kT 1 eV; n 10²², kT 0,1 eV | 74,3 µm, 17.209 elektron; 0,544 elektron, rumus gagal |
| **Lanjut:** n 10²⁰, kT 10⁴ eV, B 1 / 10 T | β 0,805 / 0,008 |

- [ ] Pemeriksa fisika memeriksa modul Plasma: Wujud Zat Keempat (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fm. Ruang Waktu Melengkung (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/curved-spacetime.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** roket 9,8 / 0 / 5 m/s² | 0,64 s sama dengan Bumi / melayang / 0,89 s |
| **Menengah:** segitiga lintang 0° / 60°, bujur 90° | 270°, 63,76 juta km² / kelebihan 8,21° |
| **Menengah:** rute lintang 50°, bujur 90°; jam 4,9 m | 6.012 lawan 6.433 km; +3,57 × 10⁻¹⁶ s |
| **Lanjut:** orbit p 20 / 100, e 0,5 | rumus 27 / 5,4°; penuh 30,54 / 5,53° |
| **Lanjut:** cahaya b 1 / 2 / 3 | 1,75 / 0,88 / 0,58″ |

- [ ] Pemeriksa fisika memeriksa modul Ruang Waktu Melengkung (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fn. Osilator Harmonik Kuantum (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/quantum-oscillator.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kuantum, 3 / 3,5 / 0 langkah | dipunyai 2,5 / 3,5 / 0,5 langkah |
| **Menengah:** CO 4,60 µm; HCl 3,35 µm; DCl 4,65 µm; H₂ 2,25 µm | diserap; diserap; diserap; tidak diserap |
| **Menengah:** CO, n = 0 / 4 | 0,135 / 1,211 eV |
| **Lanjut:** awal 2,5, lebar 1 / 2 | ΔxΔp tetap 0,50 ħ / 0,50 sampai 1,06 ħ |
| **Lanjut:** tingkat murni n = 3 | ΔxΔp 3,50 ħ, peta diam |

- [ ] Pemeriksa fisika memeriksa modul Osilator Harmonik Kuantum (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fo. Model Ising dan Perubahan Fase (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/phase-transition.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** suhu tetap 60 / 100 / 140%, selesai | 100 / 89 / 52% searah |
| **Menengah:** kT/J 2, h 0, acak | m 0,91; peluang berbalik 1,83% |
| **Menengah:** kT/J 1,5, semua atas, h −0,2 / −0,3 / −0,5 | tidak berbalik / putaran 445 / 57 |
| **Lanjut:** 1,1 / 1,02 / 1,01 T_c | ξ 6,1 / 28,8 / 57,1 |
| **Lanjut:** 0,99 T_c; puncak C untuk L 8 / 64 | eksak 0,686, medan rata-rata 0,173; 1,19 / 2,25 k |

- [ ] Pemeriksa fisika memeriksa modul Model Ising dan Perubahan Fase (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fp. Bintang Neutron dan Pulsar (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/pulsar.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** berkas 40°, Bumi 25 / 40 / 55°; keduanya 90° | tidak / 1 / tidak; 2 denyut tiap putaran |
| **Menengah:** runtuh ke 12 km dari 60 / 35 menit | 57,6 / 33,6 ms |
| **Menengah:** 1,4 M☉, 12 km | g 1,29 × 10¹² m/s²; 1,25 µs; batas 606 µs |
| **Lanjut:** Kepiting, 0 / 3 τ | 33,4 / 66,8 ms; τ 1.260 tahun; 3,8 × 10⁸ T |
| **Lanjut:** DM 57, n 0,03, 400 MHz | 1,36 s; 1.900 pc |

- [ ] Pemeriksa fisika memeriksa modul Bintang Neutron dan Pulsar (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fq. Pemercepat dan Detektor Partikel (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/accelerator.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 0,5 / 1 MeV, 8,3 T | 6,98 TeV dalam 19,3 / 9,7 menit |
| **Menengah:** 8,3 T, 2,8 km | 6,97 TeV/c; v = c − 2,72 m/s |
| **Menengah:** cara menabrakkan | 13,9 TeV lawan 114 GeV |
| **Lanjut:** 250 µm, 3,8 / 1,8 / 1,7 T | goyangan 52 MeV; terpisah / terpisah / dua melebur |
| **Lanjut:** elektron 100 GeV, 3 / 6 km | 2,95 / 1,47 GeV tiap putaran |

- [ ] Pemeriksa fisika memeriksa modul Pemercepat dan Detektor Partikel (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fr. Turbulensi dan Lapisan Batas (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/turbulence.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** air di pipa 8 / 12 / 20 cm/s | tenang / peralihan / bergolak |
| **Menengah:** air 10 cm/s, 20 / 25 mm | Re 2.000, 80 Pa / Re 2.500, peralihan |
| **Menengah:** air 50 / 100 cm/s, 20 mm | 1,97 / 6,64 kPa |
| **Lanjut:** pelat 10 m/s, 70 / 75 cm | 5,1 / 20,1 mm |
| **Lanjut:** bola golf 60 m/s, halus / berlekuk; tiang 20 mm, 10 m/s | 1,45 / 0,77 N; 100 Hz |

- [ ] Pemeriksa fisika memeriksa modul Turbulensi dan Lapisan Batas (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fs. Osmosis dan Tekanan Osmotik (diperiksa 2026-12-24)

Nilai acuan dari `src/core/physics/osmosis.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** gula 0 lawan 100 / 200 mg/L; garam 0,5 / 2% | selisih 6,7 / 12,3 cm; isi sel 100 / 44% |
| **Menengah:** gula / garam 10 mmol/L, 25 °C | 24,8 kPa, 2,54 m / 49,6 kPa, 5,07 m |
| **Menengah:** air garam 35 g/L, 25 °C, 29 / 30 bar | pompa kalah / menang (29,7 bar) |
| **Lanjut:** memeras 35 g/L, 50 / 80% | 1,14 / 1,66 kWh/m³ |
| **Lanjut:** larutan pekat 1 / 6 mol/kg | 46 / 378 bar; ideal 49 / 297 |

- [ ] Pemeriksa fisika memeriksa modul Osmosis dan Tekanan Osmotik (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ft. Osilasi LC, Tapis, dan Penala Radio (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/lc-oscillation.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10 V, 100 µF, 40 / 10 mH | T 12,6 / 6,28 ms; pada 40 mH 500 mA, 5 mJ |
| **Menengah:** 40 mH, 100 µF, R 4 / 24 / 40 Ω | 79,2 Hz / 63,7 Hz / redaman kritis |
| **Menengah:** lomba 10 / 40 / 120 Ω | kosong setelah 28,2 / 11,7 / 46 ms |
| **Lanjut:** paralel 5 kHz, 4 kΩ; tapis lolos rendah 5 kHz, 4 kΩ | 3,95 V, Q 12,6; batas 398 Hz, 8%, −22 dB, tertinggal 85,5° |
| **Lanjut:** penala 125 pF, Q 40 / 5 | 900 kHz, stasiun C 12% / B dan C bercampur (69%) |

- [ ] Pemeriksa fisika memeriksa modul Osilasi LC, Tapis, dan Penala Radio (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fu. Hukum Skala: Semut, Gajah, dan Raksasa (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/scaling-laws.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** kubus 3 / 5 kali | luas 9 / 25 kali, volume 27 / 125 kali |
| **Dasar:** semut 5 / 10 / 11 kali | beban 1 kali berat / 0 / roboh |
| **Menengah:** tulang 4 kali, sebangun / dipertebal | 200 juta Pa patah / 50 juta Pa |
| **Menengah:** jatuh 1 / 50 cm; kalor dibagi 1 / 3, udara 20 °C | mendarat 14,8 / 42,4 m/s; 85 / 256 W |
| **Lanjut:** kapal 10 m/s, 1 : 25, Fr / Re sama; mobil 30 m/s, 1 : 4, udara 1 / 2 kali | 2 / 250 m/s; 120 / 60 m/s |

- [ ] Pemeriksa fisika memeriksa modul Hukum Skala: Semut, Gajah, dan Raksasa (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fv. Efek Leidenfrost: Tetes Air yang Melayang (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/leidenfrost.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 mm³, 100 / 150 / 200 / 400 °C | 65 detik / 1 detik / 5,3 menit / 1,7 menit |
| **Dasar:** lomba 200 lawan 150 °C | A bertahan 309 kali lebih lama |
| **Menengah:** logam 300 °C, uap 100 / 200 µm; air 100 µm | 68 / 34 / 1.360 kW/m² |
| **Menengah:** 50 mm³ dari 20 °C, 300 °C | 130 J, 87% untuk menguap; uap 108 cm³ |
| **Lanjut:** 300 °C, ukuran 1 / 5 / 8 mm; tanjakan 1 / 1,25° | 18 / 96 / 141 µm; naik 9 mm / turun 4 mm |

- [ ] Pemeriksa fisika memeriksa modul Efek Leidenfrost: Tetes Air yang Melayang (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fw. Fluoresensi dan Benda yang Menyala dalam Gelap (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/fluorescence.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** ultraviolet / biru / hijau, tingkat 5, 20 detik | bintang terisi 63 / 30 / 0% |
| **Menengah:** fluoresein 470 nm | 2,64 eV masuk, 2,42 eV keluar; efisiensi 85% |
| **Menengah:** kinina 350 nm; rodamin 6G 450 / 530 nm | efisiensi 44%; 78 / 91% |
| **Lanjut:** k_r 2,3, k_nr 0,2 / 2,3 | 4,00 ns, Φ 0,92 / 2,17 ns, Φ 0,50 |
| **Lanjut:** perangkap 0,80 eV, −20 / 25 / 60 °C | separuh habis 2,35 jam / 33,3 detik / 1,27 detik |

- [ ] Pemeriksa fisika memeriksa modul Fluoresensi dan Benda yang Menyala dalam Gelap (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fx. Suara Manusia: Pita Suara dan Vokal (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/voice.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** vokal a, 120 / 240 Hz | satu putaran 8,3 / 4,2 ms; mengganti vokal tidak mengubahnya |
| **Menengah:** pita 16 mm, 150 / 600 mN; 10 mm, 150 mN | 119 / 237 Hz; 190 Hz |
| **Menengah:** saluran 17 cm, udara / helium | 353 / 1.036 m/s; f₁ 519 / 1.524 Hz, nada tetap |
| **Lanjut:** vokal a, 120 Hz; vokal u, 800 Hz | harmonik terkuat ke-6 (720 Hz); harmonik ke-1, nada di atas F₁ |

- [ ] Pemeriksa fisika memeriksa modul Suara Manusia: Pita Suara dan Vokal (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fy. Mesin Stirling (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/stirling.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** dorong, 90 / 20 °C | 69,4 mJ tiap putaran, menuju 180 putaran/menit |
| **Dasar:** 25 / 20 °C; 0 / 30 °C | berhenti; berputar terbalik menuju 73 putaran/menit |
| **Menengah:** 450 / 30 °C, r 2, regenerator 0 / 80 / 100% | 96,8 J; efisiensi 18,8 / 40,9 / 58,1% |
| **Lanjut:** daya, nilai awal; 2.000 putaran/menit | 42,1 W pada 1.000 putaran/menit; tidak sanggup |
| **Lanjut:** pendingin −190 °C, regenerator 90 / 85% | 0,81 J tiap putaran / tidak bisa sedingin ini |

- [ ] Pemeriksa fisika memeriksa modul Mesin Stirling (`reviewed` masih false), termasuk nilai contoh di spec.

### 4fz. Batas Roche dan Cincin Planet (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/roche.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** potongan cincin 75 ribu km | 5,8 jam, 22,5 km/s |
| **Dasar:** bulan 130 / 140 ribu km | tercerai / utuh (batas 135 ribu km) |
| **Menengah:** Saturnus, 800 kg/m³, tidak berputar, jarak 1,15 | pasut 1,13 kali; batas 1,2 dan 2,32 jari-jari |
| **Menengah:** batu, Bumi, 3.000 kg/m³, jarak 1,1, 500 / 10 km | 139 MPa pecah / 55,4 kPa bertahan |
| **Lanjut:** geseran 117 ribu km, 10 km; Pan 160 / 65 km | 2,31 m/s, 10,1 tahun; goyangan 1,82 km / tersapu |

- [ ] Pemeriksa fisika memeriksa modul Batas Roche dan Cincin Planet (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ga. Generator dan Listrik Tiga Fase (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/generator.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 300 / 600 putaran/menit, 1 lampu | 0,551 / 2,2 W; engkol 0,409 / 0,818 N |
| **Menengah:** 3 pasang kutub, 1.000 putaran/menit | 50 Hz |
| **Menengah:** fase 220 V; beban 10 / 6 / 2 A | antarkabel 381 V; netral 6,93 A |
| **Lanjut:** sudut beban 12 kV, 60 / 130 MW | 30° (batas 120 MW) / lepas sinkron |
| **Lanjut:** beban +10%, H 5 s, pengatur mati / hidup | −0,5 Hz/s / tenang di 49,75 Hz |

- [ ] Pemeriksa fisika memeriksa modul Generator dan Listrik Tiga Fase (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gb. Spektroskopi: Sidik Jari Cahaya (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/spectroscopy.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** gas rahasia 1, pembanding helium | 8 garis, cocok |
| **Menengah:** 600 garis/mm, 19,1 / 40,9°, orde 1 | 545 nm cocok / 1.091 nm, salah orde |
| **Menengah:** garis natrium, orde 1, 900 / 1.000 celah | masih tampak satu / terpisah (perlu 987) |
| **Menengah:** 250 µmol/L, 1 cm | A 1,00, lolos 10% |
| **Lanjut:** Hα: 100 km/s; 10.000 K; tumbukan 20 pm | +219 pm; 46,8 pm; 58,4 pm |

- [ ] Pemeriksa fisika memeriksa modul Spektroskopi: Sidik Jari Cahaya (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gc. Fisika Pasir dan Butiran (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/granular.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** pasir 1 / 8 liter | tinggi 7,6 / 15,1 cm, lereng tetap 34° |
| **Dasar:** pasir lawan air, 8 mm, 20 cm | 2,1 menit / 33,7 detik |
| **Menengah:** silo 12 m, lebar 4 m, μ 0,4 | 35,7 kPa, zat cair 94,1 kPa, dinding 62% |
| **Menengah:** lubang 10 cm, isi 2 / 20 m | 3,78 kg/s keduanya |
| **Lanjut:** gempa 20 siklus, N_L 15; lereng kering 34 / 35° | siklus ke-15 kekuatan 0%; bertahan / longsor |

- [ ] Pemeriksa fisika memeriksa modul Fisika Pasir dan Butiran (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gd. Perahu Layar: Melaju Melawan Angin (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/sailing.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** pilih arah 20 / 30 / 90 / 180° | tidak maju / 1,1 / 2,4 / 1,7 m/s |
| **Dasar:** zigzag 3 belokan, 30 / 45° | 332 / 232 detik |
| **Menengah:** 60°, angin 5 m/s, layar 22 / 40° | dorong 269 N dan 2,28 m/s / 1,32 m/s, layar terlalu keluar |
| **Menengah:** 170°, angin 5 m/s, layar 22 / 85° | 0,86 m/s, layar terlalu ke dalam / 1,75 m/s |
| **Menengah:** kemiringan, 60°, layar 22°, angin 9 m/s, 15 / 9 m² | 25,6°, terlalu miring / 15,7° |
| **Lanjut:** γ 90°, sudut seret 14 + 20° / 7 + 1° | 1,48 / 7,12 kali angin |
| **Lanjut:** balapan ke hulu 60 / 50° | 1,96 / 1,58 m/s (terbaik 1,97) |

- [ ] Pemeriksa fisika memeriksa modul Perahu Layar: Melaju Melawan Angin (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ge. Kopling, Gigi, dan Diferensial (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/drivetrain.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 12/36 gigi, tanjakan 25% | 6 N dari 5,1 N yang perlu, 0,52 m/s |
| **Dasar:** 36/12 gigi, datar / tanjakan 10% | 4,71 m/s / tidak bergerak |
| **Menengah:** gas 60 N·m, 1.200 / 1.500 N | 72 N·m, menyatu 1,88 detik, 14,2 kJ / mesin mati |
| **Menengah:** putaran dijaga, 1.200 / 2.400 N | 4,09 / 2,05 detik, kalor 30,8 kJ keduanya |
| **Lanjut:** menikung 10 m, terbuka | 88,3 dan 102,7 putaran/menit |
| **Lanjut:** licin 0,1, tanjakan 10%, terbuka / terkunci | 500 N, tidak maju / 2.250 N, berjalan |

- [ ] Pemeriksa fisika memeriksa modul Kopling, Gigi, dan Diferensial (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gf. Trebuchet: Pelontar Beban Jatuh (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/trebuchet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 50 kg, lepas 60 / 30 / 0° | 8,5 / 13,5 / 9 m |
| **Dasar:** 100 kg, lepas 30° | 18,2 m |
| **Menengah:** 50 kg, bola 1 kg, perbandingan 4 | 12,2 m; bola 18%, beban 36%, lengan 28%, sisa 17% |
| **Menengah:** panjang lengan, 50 / 100 kg | terjauh di 5 / 6,5 kali |
| **Lanjut:** 100 kg, 45°: tetap + mangkuk / tetap + tali 1,8 m / gantung + tali 1,8 m | 16,9 / 99,9 / 128 m |

- [ ] Pemeriksa fisika memeriksa modul Trebuchet: Pelontar Beban Jatuh (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gg. Sensor Gerak di Ponsel (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/accelerometer.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** dimiringkan 40 / 50° | gambar belum diputar / diputar; total tetap 1 g |
| **Dasar:** dijatuhkan 1 / 1,5 m | 0 g saat jatuh; 3 / 4 g saat mendarat |
| **Menengah:** massa dan pegas 10 m/s², 8 µg, 0,1 N/m | 0,8 µm, 563 Hz |
| **Menengah:** sudut 40°; tertipu 4 m/s² | X 0,64 g, Y 0,77 g; tanjakan 24,1° |
| **Lanjut:** sisir 8 g, 2 / 4 kHz | 497 nm, 469 fF / 124 nm, 110 fF |
| **Lanjut:** letak 10 mg, 60 / 120 detik | meleset 177 / 706 m |

- [ ] Pemeriksa fisika memeriksa modul Sensor Gerak di Ponsel (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gh. Sel Konveksi dan Kekacauan (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/convection-cells.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 80/60 °C, lalu 60/80 °C | berputar, lalu diam |
| **Menengah:** air 5 mm, 2 °C | Ra 4.833, kalor 1,9 kali, ambang 0,71 °C |
| **Menengah:** minyak 10 mm, 2 / 3 °C | Ra 1.676 padam / 2.514 bergulung |
| **Lanjut:** r 24,5, hampir diam / dekat putaran tetap | kacau / tetap |
| **Lanjut:** dua awal, r 28, 2 / 3 / 6 angka | meleset di 10,1 / 12,4 / 20,1 |

- [ ] Pemeriksa fisika memeriksa modul Sel Konveksi dan Kekacauan (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gi. Lensa Gravitasi (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/gravitational-lens.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** Matahari, lewat 1 / 2 jari-jari | 1,75″ / 0,88″ |
| **Dasar:** galaksi 0% / 150% | cincin / 2 gambar |
| **Menengah:** bintang kuning 3 R☉, Einstein / Newton | 0,58″ / 0,29″ |
| **Menengah:** sinar di tepi Matahari / Jupiter / katai putih | 1,75″ (548 SA) / 16,3 mas / 82,1″ |
| **Lanjut:** 1 M☉, 4 kpc, u = 1 | cincin 1,01 mas, terang 1,34 kali |
| **Lanjut:** u₀ 0,3, 200 / 100 km/s | puncak 3,44 kali; t_E 34,9 / 69,9 hari |

- [ ] Pemeriksa fisika memeriksa modul Lensa Gravitasi (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gj. Kecepatan Prosesor (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/processor-speed.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** satu detak, 3 GHz | 333 ps, 12 detak dalam 4 ns |
| **Dasar:** adu, 4 GHz × 1 lawan 3 GHz × 2 | 3 ns / 2 ns, biru menang |
| **Menengah:** jalur 12 gerbang 15 ps; 19 / 21 gerbang pada 3 GHz | 230 ps, batas 4,35 GHz; tidak pasti / bukan data baru |
| **Menengah:** 6 miliar perintah, CPI 1,5, 3 GHz | 3 detik |
| **Lanjut:** pipeline 10 tahap, nilai awal | 250 ps, 4 GHz, CPI 1,36, 6,03 kali, terbaik 31 tahap |
| **Lanjut:** p 90%, 8 / 64 inti | 4,71 / 8,77 kali |

- [ ] Pemeriksa fisika memeriksa modul Kecepatan Prosesor (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gk. Panas dan Batas GHz (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/chip-power.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** satu sakelar, 1 / 1,3 V | 1 / 1,69 fJ tiap detak |
| **Dasar:** cip 3 GHz, 1 V, 20 juta | 60 W, 40 W/cm², 6,8 kali kompor |
| **Menengah:** tegangan tetap lawan pas, 3 GHz, 12 miliar detak | 117,6 / 60 W; 470,4 / 240 J |
| **Menengah:** total 4 GHz: 1 / 2 / 4 inti | 115,2 / 51,2 / 28,8 W |
| **Lanjut:** tegangan ikut turun, 300 K, 4 / 5 kali | 71 W/cm² (bocor 44%) / bocor 57,8 W/cm² |
| **Lanjut:** bocor, V_T 0,3 V, 300 K | S 89,3 mV; 0,87 nA |

- [ ] Pemeriksa fisika memeriksa modul Panas dan Batas GHz (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gl. MOSFET: Saklar di Dalam Cip (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/mosfet.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** baterai 6 V, gerbang 2 / 2,5 / 4 V | 0 / 0,13 / 0,48 A |
| **Dasar:** arus ke gerbang, 4 V, 1 nF | 4 nC, lalu arus gerbang habis dan lampu tetap menyala |
| **Menengah:** V_GS 1,5 V, L 4 µm, V_DS 0,5 / 1,5 V | 324 µA linear / 432 µA jenuh |
| **Menengah:** balapan, L 4 / 2 µm | 400 / 100 ps |
| **Lanjut:** bocor, nilai awal | 71,4 mV/orde; 6,3 pA |
| **Lanjut:** EOT 1 nm: SiO₂ / HfO₂ | 9 × 10⁴ / 3,6 kali |

- [ ] Pemeriksa fisika memeriksa modul MOSFET: Saklar di Dalam Cip (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gm. Pendingin Prosesor (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/chip-cooling.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** sirip, 35 W, ruang 25 °C, kipas mati / menyala | menuju 50 / 32 °C |
| **Dasar:** pelat, kipas menyala, 30 / 35 W | 99 °C / mati sendiri |
| **Menengah:** nilai awal; pasta 300 µm | 0,395 °C/W, 64,5 °C; 92,2 °C |
| **Menengah:** sirip 40 mm, h 50 | efisiensi 67%, 0,191 °C/W |
| **Lanjut:** turbo 150 W, R 0,7, C 300 / 600 | turun sejak detik 243 / 506, bertahan 4,5 GHz |
| **Lanjut:** pipa pori 30 µm, 0 / 90° | batas 40,5 / 22,8 W |

- [ ] Pemeriksa fisika memeriksa modul Pendingin Prosesor (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gn. Kabel di Dalam Cip (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/chip-wires.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 15 cm, 3 GHz | jawaban tiba 2 ns = 6 detak |
| **Dasar:** 10 mA, 15 cm | elektron 0,105 mm/s, 23,8 menit; sinyal 1 ns |
| **Menengah:** tembaga, oksida, 200 nm, 5 / 10 mm | 399 ps / 1,6 ns |
| **Menengah:** 5 mm: aluminium / low-k | 670 / 276 ps |
| **Lanjut:** repeater 6 mm, 1 / 4 / 13 ruas | 698 / 277 / 209 ps |
| **Lanjut:** pantulan 20 Ω dan 300 Ω | Γ 0,714 dan −0,429; puncak 1,22 V, akhir 0,94 V |
| **Lanjut:** kabel tipis 50 nm | 3,21 µΩ cm, 1,91 kali |

- [ ] Pemeriksa fisika memeriksa modul Kabel di Dalam Cip (`reviewed` masih false), termasuk nilai contoh di spec.

### 4go. Memori Komputer (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/computer-memory.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** satu data, RAM / SSD, diulur semiliar kali | 1,7 menit / 27,8 jam |
| **Dasar:** 5 putaran, 4 / 8 / 9 barang | 420 ns / 840 ns / 4,55 µs |
| **Menengah:** menahan muatan 8 TΩ, 64 / 96 ms | aman, 0,8 V / terlambat (batas 93 ms) |
| **Menengah:** membaca bit 1, 64 ms, jalur 150 / 300 fF | 35,5 mV / 19,1 mV, ragu |
| **Menengah:** SRAM, gangguan 0,4 / 0,6 V | bit tetap / berbalik |
| **Lanjut:** mengisi 18 V 8 nm / 17 V 8 nm / 18 V 9 nm | 2,63 / 1,68 / 0,96 V |
| **Lanjut:** cache meleset 3%, 100 ns | 4 ns, 75% menunggu |

- [ ] Pemeriksa fisika memeriksa modul Memori Komputer (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gp. Litografi: Mencetak Cip dengan Cahaya (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/lithography.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** cahaya 80 / 100 / 150% | garis 127 / 100 / 63 nm |
| **Menengah:** 193 nm, NA 0,90, 110 nm lurus / 55 nm miring / 40 nm miring | tercetak / tercetak / mustahil |
| **Menengah:** kedalaman fokus, bergeser 100 nm, NA 0,90 / air NA 1,35 | 238 nm, tajam / 152 nm, buram |
| **Lanjut:** garis 76 nm lurus, meleset 0 / 40 / 50 nm | 82 nm / 85 nm / garis hilang |
| **Lanjut:** 10 cermin | sampai 2,8% |
| **Lanjut:** dosis 30, EUV / 193 nm | derau 9,9 / 2,6% |

- [ ] Pemeriksa fisika memeriksa modul Litografi: Mencetak Cip dengan Cahaya (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gq. Dunia Nano: Saat Ukuran Mengubah Sifat (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/nano-world.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** mulai dari Rambut sampai akhir | Atom emas 0,29 nm, 280.000 kali lebih kecil daripada rambut |
| **Dasar:** memotong kubus, 20 kali | 1,2 × 10¹⁸ potong, rusuk 9,5 nm, 629 m² |
| **Menengah:** 4 / 5 lapis | 309 atom, 52,4% di luar / 561 atom, 44,9% |
| **Menengah:** luas dan reaksi, dibagi 3 | 27 butir 6,7 nm, 46,6 m²/g, 2,7 lawan 8,0 detik |
| **Lanjut:** titik leleh 5 nm, 825 / 850 °C | leleh di 829 °C: keduanya padat / butir cair, batangan padat |
| **Lanjut:** yang besar tumbuh, 5 nm, 20% | sisa 9 dari 49, rata-rata 8,6 nm, luas turun 44% |

- [ ] Pemeriksa fisika memeriksa modul Dunia Nano: Saat Ukuran Mengubah Sifat (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gr. Titik Kuantum: Warna dari Ukuran (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/quantum-dots.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** ultraviolet, 2,2 / 3 / 5 / 6 nm | 483 biru / 548 hijau / 609 jingga / 626 nm merah |
| **Dasar:** lampu merah, 6,2 / 6,3 nm | gelap / menyala merah 631 nm |
| **Menengah:** CdSe 5 nm | 1,74 + 0,60 − 0,10 = 2,24 eV, 554 nm; hasil ukur 2,04 eV |
| **Menengah:** CdSe 3 nm | 3,24 eV (383 nm); hasil ukur 2,26 eV |
| **Lanjut:** sebaran 4 nm, 0 / 5 / 10% | lebar 17 / 21 / 31 nm |
| **Lanjut:** rapat keadaan 4 nm: lembaran / kawat / titik | mulai 0,18 / 0,36 / 0,54 eV |

- [ ] Pemeriksa fisika memeriksa modul Titik Kuantum: Warna dari Ukuran (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gs. Emas yang Berwarna Merah: Plasmon (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/plasmon.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** emas nano 40 mg/L | 450 / 520 / 650 nm lolos 34 / 12 / 95%, tampak merah |
| **Dasar:** piala 5 mm, lampu belakang / depan | tampak merah / tampak hijau |
| **Menengah:** ayunan, udara / air / kaca | puncak 507 / 522 / 532 nm |
| **Menengah:** ukuran 10 / 40 / 80 / 90 / 100 nm | dilempar 0,1 / 7 / 44 / 56 / 66% |
| **Lanjut:** batang 3 / 5, arah 0° | puncak 672 / 867 nm |
| **Lanjut:** celah 10 nm; panas 40 nm, 0,5 mW/µm² | 7,9 kali; naik 11,5 °C |

- [ ] Pemeriksa fisika memeriksa modul Emas yang Berwarna Merah: Plasmon (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gt. Koloid: Melayang atau Menggumpal (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/colloid.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** senter, 1 / 3 / 8 tetes, 10 cm | 22,1 / 52,8 / 86,5% tersebar, air gula tanpa berkas |
| **Dasar:** diamkan, 20 / 10 µm, 10 cm | jernih 4,1 / 16,5 menit |
| **Menengah:** polistirena 200 / 100 nm, 1 g | ℓ 1,89 / 15,1 mm |
| **Menengah:** turun lawan menyebar, 200 nm, 1 / 100 g | turun 89,2 hari / 21,4 jam |
| **Lanjut:** −30 mV, 100 nm, garam 10 / 100 / 150 mM | bukit 38,9 / 6,35 kT / tidak ada di atas nol |
| **Lanjut:** menggumpal 90 mM; sungai −30 / −45 mV | W 8,25, 56 detik; garam kritis 147 / 651 mM |

- [ ] Pemeriksa fisika memeriksa modul Koloid: Melayang atau Menggumpal (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gu. Nanopartikel Magnetik dan Cairan Magnet (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/magnetic-nanoparticles.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** magnet 3 / 5 / 5,5 cm | 60,3 mT duri / 20,7 mT duri / 16,5 mT rata (batas 19,8 mT) |
| **Dasar:** mengendap, 10 µm | 36 menit untuk 5 cm; butir 10 nm tetap tersebar |
| **Menengah:** 10 nm, 50 mT, 300 K | x = 2,82, 65,2% |
| **Lanjut:** membalik, 300 K, 20 / 24 / 25 nm | 850 µs / 18 detik / 6,3 menit; terkunci mulai 25 nm |
| **Lanjut:** hard disk, 8 nm, K 300 / 330 kJ/m³ | 54,6 / 60,1 kT |
| **Lanjut:** duri, 25 mN/m, 19 / 20 mT | rata / duri; batas 34,3 Pa, jarak 9,2 mm |

- [ ] Pemeriksa fisika memeriksa modul Nanopartikel Magnetik dan Cairan Magnet (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gv. Grafena dan Nanotabung (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/graphene.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** mengupas 0,1 / 1 / 2 mm | 19 / 22 / 23 belahan |
| **Dasar:** menggulung 10 / 13 / 16 | 0,78 / 1,02 / 1,25 nm |
| **Menengah:** tarikan 30 / 41 / 42 N/m | 11,5% / 21,1% / putus di 41,9 N/m (125 GPa) |
| **Menengah:** baja 1 GPa, tebal sama / massa sama | 125 / 432 kali |
| **Menengah:** 1 / 5 / 30 lapis | lolos 97,7 / 89,1 / 49,9% |
| **Lanjut:** t 2,8 eV: (10,0) / (9,0) / (10,10) | celah 1,02 / 0 / 0 eV; laju 906 km/s |

- [ ] Pemeriksa fisika memeriksa modul Grafena dan Nanotabung (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gw. Melihat dan Menggeser Atom: STM dan AFM (diperiksa 2026-12-28)

Nilai acuan dari `src/core/physics/atom-microscope.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** rata, ujung 0,2 / 1,5 nm | turun 52,3 pm terbaca / 9,6 pm menyatu |
| **Dasar:** cahaya 550 nm | satu gelombang = 2.200 atom |
| **Menengah:** d 0,5 / 0,6 nm, 4,5 eV, 0,1 V | 148 / 16,8 pA |
| **Menengah:** arus tetap, 100 nm/s, g 0,1 / 0,5 / 1,1 | 24,9 pm kabur / 7,8 pm tajam / menabrak |
| **Lanjut:** k 40 N/m, R 5 / 6 nm | tidak melompat / melompat dari 0,17 nm |
| **Lanjut:** geser, penahan 40 meV, tarikan 120 / 130 meV | atom tinggal / atom ikut (84 lawan 79 pN) |

- [ ] Pemeriksa fisika memeriksa modul Melihat dan Menggeser Atom: STM dan AFM (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gx. Mendinginkan Atom dengan Laser (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/laser-cooling.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** dorongan foton 600 m/s, natrium / rubidium-87 | 20.366 foton, 662 µs, 19,9 cm / 101.962 foton, 5,35 ms, 1,6 m |
| **Dasar:** warna yang pas, natrium, sedikit di bawah, 6 m/s | serapan 100 / 19 / 6% (mendekat, diam, menjauh) |
| **Menengah:** dua laser, natrium, −1 Γ, s 0,5, 10 m/s | hampir berhenti dalam 76,9 µs; di atas warna atom: makin cepat |
| **Menengah:** suhu awan, 0,5 Γ | 235 µK natrium, 146 µK rubidium |
| **Lanjut:** pinset, 100 mW, 100 nm | ±17,7 nm, 13,2 pN/µm |
| **Lanjut:** jam, 0,5 m, 2 µK | T 0,639 s, Δf 0,78 Hz, 20% atom kembali |

- [ ] Pemeriksa fisika memeriksa modul Mendinginkan Atom dengan Laser (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gy. Fermion dan Boson: Penyendiri dan Penyuka Keramaian (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/quantum-gases.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** 10 fermion tanpa panas | baris 1–4 penuh, rata-rata baris 3 |
| **Dasar:** 10 partikel, panas 1 | fermion 3,58, biasa 2,15, boson 1,35 |
| **Menengah:** tembaga 300 K | E_F 7,03 eV, T_F 81.600 K, 0,38% di atas E_F |
| **Menengah:** tiga aturan, kepadatan 1,5 | keadaan terendah: 0,72 / 1,50 / 6,84 |
| **Lanjut:** gelombang, 40 × 10¹² atom/cm³, 150 nK | λ 484 nm, T_c 216 nK, kondensat 42% |
| **Lanjut:** perangkap, 100.000 atom, 100 Hz, 150 nK | T_c 210 nK, kondensat 63% |

- [ ] Pemeriksa fisika memeriksa modul Fermion dan Boson: Penyendiri dan Penyuka Keramaian (`reviewed` masih false), termasuk nilai contoh di spec.

### 4gz. Soliton: Gelombang yang Tidak Melebar (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/soliton.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** mengejar, 1 m, 30 cm | 3,6 m/s, lebar 3,7 m; yang ungu akhirnya 58% |
| **Dasar:** balapan, 1 m, 30 / 40 lawan 10 cm | menyusul setelah 32 / 21 detik |
| **Menengah:** bentuk, 1 m, 0,75 / 0,8 m | rumus mulai kasar / sudah pecah |
| **Menengah:** hanya penegakan, 1 m, 0,1 / 0,3 m | tegak setelah 10,1 / 1,9 detik |
| **Menengah:** tabrakan, 40 dan 10 cm | maju 2 m, mundur 4 m |
| **Lanjut:** puntiran, 10 cm, 80% | λ 6,1 cm, energi 1,67 kali |
| **Lanjut:** pulsa 10 ps, 0,5 / 2 W | N 0,98 lebar tetap / N 1,96 menyempit sampai sekitar 2,4 ps |

- [ ] Pemeriksa fisika memeriksa modul Soliton: Gelombang yang Tidak Melebar (`reviewed` masih false), termasuk nilai contoh di spec.

### 4ha. Neutrino: Partikel yang Menembus Bumi (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/neutrino.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** tanganmu, 40 tahun, siang atau malam | rata-rata 17,2 tabrakan |
| **Dasar:** seluruh Bumi, 1 cm² | 1,7 tabrakan tiap detik, satu dari 38 miliar |
| **Dasar:** timbal 5 tahun cahaya | 50% lolos |
| **Menengah:** menunggu, 22,5 ribu ton, 10 MeV | 314 per hari |
| **Menengah:** kerucut 0,98 c / 0,74 c | 39,9° / tanpa cahaya |
| **Lanjut:** reaktor 65 km, 4 MeV; udara 180°, 25 GeV; Matahari 10 MeV | 15%; 9,9%; 33% |

- [ ] Pemeriksa fisika memeriksa modul Neutrino: Partikel yang Menembus Bumi (`reviewed` masih false), termasuk nilai contoh di spec.

### 4hb. Katai Putih dan Supernova (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/white-dwarf.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** sisa bintang, 0,6 / 1,2 massa Matahari | 17.700 km, 1,39 kali Bumi / 8.300 km |
| **Dasar:** sesendok, 1,2 | 39,4 ton, 40 balok |
| **Dasar:** mendingin, 0,6, 3 miliar tahun | sekitar 5.700 K |
| **Menengah:** massa 1,4 / 1,5 | 1.990 km / tidak ada katai putih, batas 1,46 |
| **Lanjut:** menuju ledakan, mulai 1, 10⁻⁷ per tahun | 3,96 juta tahun, menyala pada 1,396 |
| **Lanjut:** kurva cahaya, 0,6 Ni, 14 hari | hari ke-16, 3,5 miliar Matahari, M −19,1 |
| **Lanjut:** jarak, m = 10 / 15 | 7,24 / 72,4 juta pc |

- [ ] Pemeriksa fisika memeriksa modul Katai Putih dan Supernova (`reviewed` masih false), termasuk nilai contoh di spec.

### 4hc. Efek Zeeman: Magnet yang Membelah Warna (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/zeeman.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** lampu, sangat tajam, 1,5 T / 0,25 T | 29 pm, tiga garis / 4,8 pm, hanya melebar |
| **Dasar:** lampu, kurang tajam | terpisah mulai 1,75 T (33,9 pm) |
| **Dasar:** bintik, 0,3 T | geseran 13,9 pm, 6.000 kali medan Bumi |
| **Menengah:** tangga energi, 1,5 / 3 T | 86,8 / 173,7 µeV; daya pisah 22.000 / 11.000 |
| **Menengah:** arah melihat, 0° / 45° / 90° tanpa filter | tengah 0 / 50 / 100%, tiap garis luar 100 / 75 / 50% |
| **Lanjut:** D1 / D2, 1 T | 4 garis, terluar ±21,6 pm / 6 garis, terluar ±27 pm |
| **Lanjut:** medan sangat kuat, 40 / 150 T | rasio 1,09 / 4,07; enam garis berisi 90,9 / 99,1% cahaya |

- [ ] Pemeriksa fisika memeriksa modul Efek Zeeman: Magnet yang Membelah Warna (`reviewed` masih false), termasuk nilai contoh di spec.

### 4hd. Sambungan Josephson: Arus Tanpa Tegangan (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/josephson.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** menaikkan arus, isolator 1 nm, 60 / 120 µA | 0 / 133 µV; kawat biasa 60 µA: 120 µV |
| **Dasar:** menebalkan, 1,1 / 1,2 / 1,6 nm | batas 36 / 12,9 / 0,21 µA |
| **Menengah:** bandul, 50 / 120 / 200% | miring 30° / 64,2 GHz / 167,5 GHz |
| **Menengah:** naik lalu turun, 0,5 / 5 / 20 pF | tegangan hilang di sekitar 100 / 50 / 28% |
| **Menengah:** anak tangga, 70 GHz, 100% | 144,75 µV, lebar sekitar 70%, 6.909 sambungan untuk 1 V |
| **Lanjut:** satu sambungan 0,8 mT, 10 µm; cincin 0,5 Φ₀, kedua 60%; kumparan 20 mm | 43,1%; 25%; 3,3 fT |

- [ ] Pemeriksa fisika memeriksa modul Sambungan Josephson: Arus Tanpa Tegangan (`reviewed` masih false), termasuk nilai contoh di spec.

### 4he. Efek Hall Kuantum: Hambatan yang Bertangga (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/quantum-hall.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** lembar tipis A, 2 K, 8 / 9 T; lalu 6 K | 12,91 / 12,91 kΩ, di anak tangga; "Terlalu hangat" |
| **Dasar:** keping tebal A, 4 / 8 T | 6,24 / 12,48 kΩ |
| **Menengah:** melingkar, N = 1, 2 / 8 T | jari-jari 31,4 / 15,7 nm |
| **Menengah:** dua meter, 5 × 10¹⁵, 5 T, 2 / 20 K | 6,45 kΩ dan di bawah 1 Ω / 6,25 kΩ dan 42 Ω |
| **Lanjut:** tepi, 150 nm, 0 / 2 T, sampai selesai | 2 / 8 dari 8 sampai |
| **Lanjut:** berbukit, 6 T, 80% / 0% | 6,45 kΩ, anak tangga 4,31 sampai 6,46 T / 7,49 kΩ |
| **Lanjut:** patokan, ν = 2 / grafena anak tangga ke-4 | 12.906,404 / 1.843,772 Ω |

- [ ] Pemeriksa fisika memeriksa modul Efek Hall Kuantum: Hambatan yang Bertangga (`reviewed` masih false), termasuk nilai contoh di spec.

### 4hf. Efek Aharonov–Bohm: Terpengaruh Tanpa Tersentuh (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/aharonov-bohm.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** dua celah, magnet 30 / 50 / 100% | terang di tengah 35 / 0 / 100%; jarak garis 0,184 mm |
| **Dasar:** satu celah, magnet 100% | tidak ada garis, magnet tidak berpengaruh |
| **Menengah:** jarum fase, 0,25 / 0,5 / 1 h/e | beda 90° / 180° / 360°; terang 50 / 0 / 100% |
| **Menengah:** jumlah A, mengelilingi / di samping magnet | sama dengan fluks / nol |
| **Menengah:** 2 h/e, tersembunyi / medan biasa | garis bergeser 2 di keduanya; batas terang bergeser 0 / 2 |
| **Lanjut:** magnet cincin 5 K, 0,7 / 0,8 h/e | fluks seluruhnya 0,5 / 1 h/e; beda fase π / 0 |
| **Lanjut:** cincin logam 825 / 500 / 400 nm | 7,74 / 21,06 / 32,91 mT |
| **Lanjut:** memilih potensial, 0,7 h/e, pilihan −2 sampai 2 | beda akhir selalu 0,7 putaran |

- [ ] Pemeriksa fisika memeriksa modul Efek Aharonov–Bohm: Terpengaruh Tanpa Tersentuh (`reviewed` masih false), termasuk nilai contoh di spec.

### 4hg. Efek Casimir: Tarikan dari Ruang Hampa (diperiksa 2026-12-30)

Nilai acuan dari `src/core/physics/casimir.ts`.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| **Dasar:** mendekatkan, 200 nm, 1 cm | 813 mPa, 81,3 µN, 16 kali tarikan di awal |
| **Dasar:** kertas, 100 / 200 / 250 nm | 16,6 / 1,04 / 0,424 lembar (250 nm: selembar pun jatuh) |
| **Menengah:** celah 600 nm, setengah gelombang 300 / 250 nm | muat (2) / tidak muat (2,4) |
| **Menengah:** selisih, batas 1 / 3 / 8 | −0,0397 / −0,0414 / −0,0416 |
| **Lanjut:** bola 100 µm, 200 / 100 nm | 34 / 272 pN |
| **Lanjut:** pegas, 200 nm, pelat 100 µm, k 0,5 / 0,45 N/m | berhenti pada 164 nm / menempel |
| **Lanjut:** dilepas, k 2 N/m, tonjolan 80 / 90 nm | tetap menempel / terlepas ke 196 nm |

- [ ] Pemeriksa fisika memeriksa modul Efek Casimir: Tarikan dari Ruang Hampa (`reviewed` masih false), termasuk nilai contoh di spec.

## Animasi sungguhan untuk 41 tingkat (diperiksa 2026-12-22)

Tingkat yang dulu hanya menggeser slider dan sekarang punya gerak sendiri. Tiga dimensi berarti gambar bisa diputar dengan digeser (`src/core/view3d.ts`).

| Kelompok | Tingkat |
|---|---|
| 3D, bisa diputar | partikel bermuatan (3), medan magnet Lanjut, Coriolis Menengah, Carnot Lanjut, pesawat sederhana (3), rotasi Dasar, statika Dasar, fluida statis Dasar, efek Hall Dasar, Mach Menengah (kerucut dan tanah), gelombang EM Lanjut, sumber energi Menengah, GPS Lanjut (orbit) |
| Tampilan miring tetap | gerak relatif (3), Doppler Dasar, kuantum Dasar, Coriolis Lanjut, aerodinamika Dasar |
| 2D | Brown Menengah dan Lanjut, aerodinamika Menengah, GPS Dasar, Mach Lanjut, Doppler Lanjut, serat optik Lanjut, gelombang Lanjut, kuantum Menengah, atom Menengah, Compton Dasar dan Menengah, laser Dasar dan Lanjut, fisika inti Lanjut, sinar-X Lanjut, dioda Lanjut |

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Mulai, Jeda, Mulai, Ulang | bergerak, diam, lanjut, kembali ke gambar awal |
| Tingkat yang selesai sendiri, Mulai lagi | mengulang dari awal |
| Mach Menengah: M = 1,5, H = 10.000 m, −50 °C, sampai selesai | dentuman terdengar 24,89 s setelah pesawat lewat di atas pendengar, d = 11,18 km |
| GPS Lanjut: h = 20.200 km, sampai selesai (24 jam) | selisih jam terkumpul +38,52 μs |
| Doppler Lanjut: 440 dan 444 Hz | panah berlawanan (0,00 × a₁) di t = 0,125 s |
| Fisika inti Lanjut: t = 2 T½, sampai selesai | aktivitas tersisa 25 %; dari 64 inti contoh tersisa 16 |
| Geser gambar 3D | gambar berputar; Ulang mengembalikan arah pandang |
| Slider di nilai terkecil dan terbesar | tidak ada tulisan terpotong atau NaN |
| **Jungkat-jungkit rotasi:** 4 kg 1,5 m dan 3 kg 2 m | bergoyang pelan, lalu kembali datar |
| **Jungkat-jungkit statika:** 4 kg 2 m dan 2 kg 3 m | turun ke kiri, diperlambat 3,4× |
| **Katrol:** n = 6, h = 5 m | selesai pada beban 5,0 m dan tali 30,0 m |
| **Kubus:** air tawar, 600 kg/m³ | naik turun lalu berhenti pada 60% tercelup |
| **GPS:** (5; 3) | sinyal S1 tiba lebih dulu, lalu S2, lalu S3 (16,68; 19,45; 28,69 ms) |

- [ ] Pemeriksa fisika memeriksa gerak yang hanya ilustrasi: hambatan cairan pada kubus, aliran ideal di sekitar sayap, lama penumpukan muatan Hall, laju foton dan elektron pada Compton, goyangan molekul pada kejut, selisih waktu sinar di dalam serat optik, dan laju putar turbin.
- [ ] Uji geser gambar 3D di ponsel sungguhan (geser mendatar memutar gambar, geser tegak menggulir halaman).

## Putar otomatis untuk tingkat tanpa gerak sendiri (diperiksa 2026-12-22)

Berlaku untuk 109 tingkat dengan `animated: false` (`src/core/sweep.ts`). Mulai menggeser satu slider: naik sampai maksimum, turun sampai minimum, lalu kembali ke nilai awal (12 detik). Pilihan berganti tiap 1,6 detik.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Mulai sampai selesai | gambar dan angka ikut berubah, tombol kembali "Mulai", nilai dan gambar kembali ke awal |
| Jeda lalu Mulai | berhenti di nilai itu, lalu melanjutkan |
| Ulang di tengah putaran | kembali ke nilai sebelum diputar |
| Menggeser slider yang sedang bergerak | putaran berhenti, nilai mengikuti pelajar |
| Menggeser slider lain | putaran terus berjalan |

## Semua tingkat menjadi 3D (2026-12-23)

Desain: `docs/specs/2026-12-23-modules-3d-design.md`. Semua 333 tingkat kini bisa diputar (237 diubah pada pekerjaan ini). Hanya gambar dan beberapa kalimat penjelas gambar yang berubah: di 3.876 kombinasi slider, angka dan rumus identik dengan sebelumnya (dijalankan tanpa browser, waktu berjalan ikut dibandingkan). Catatan simulasi berubah kalimatnya di empat tingkat: tata surya Dasar, gas Lanjut, medan magnet Menengah, dan Mach Dasar.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Geser gambar ke samping | benda berputar; teks dan grafik tetap di depan dan terbaca |
| Ulang | arah pandang dan gerak kembali ke awal |
| Newton Lanjut: 4 kg, 2 kg, μ = 0,20, Mulai | balok dan beban bergerak sama jauh, katrol ikut berputar |
| Momentum Menengah: nilai awal | bola berpisah 90,0° |
| Medan magnet Menengah: θ = 90° | arus ke bawah, B ke kanan, panah gaya F ke arah kita |
| Magnetisme Dasar: elektron | berputar searah jarum jam, F menuju pusat lingkaran |
| Gelombang EM Menengah | E ke atas dan B ke depan pada saat yang sama, rambat ke kanan |
| Dispersi Lanjut: h = 10° | merah di sisi luar pelangi utama, ungu di sisi luar pelangi kedua |

- [ ] Uji beberapa modul di ponsel sungguhan (geser, kelancaran animasi).
- [ ] Pemeriksa fisika membaca kalimat yang disesuaikan (daftar modul di spec).
