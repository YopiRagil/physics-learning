import type { LevelConfig, ModuleManifest } from '@/core/types';

// Alternating current module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Ideal source (no internal resistance), ideal inductor and capacitor (no
// wire resistance, no leakage), steady state only (no switch-on transient), a single frequency, series connection only.
// Real mains frequencies cannot be watched, so the scenes slow the clock and say by what factor; every number stays in real SI units.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/resistor'),
  sliders: [
    { id: 'vmax', label: 'Tegangan maksimum (V maks)', kind: 'range', unit: 'V', min: 10, max: 400, step: 10, default: 310 },
    { id: 'frequency', label: 'Frekuensi (f)', kind: 'range', unit: 'Hz', min: 10, max: 100, step: 10, default: 50 },
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'Ω', min: 10, max: 200, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Arus searah dan arus bolak-balik',
      body: [
        'Baterai menghasilkan arus searah (DC): arus mengalir ke satu arah dengan besar yang tetap. Listrik di rumah berbeda: tegangannya naik sampai puncak, turun, melewati nol, berbalik tanda, mencapai puncak di sisi sebaliknya, lalu kembali, terus-menerus. Arusnya pun berbalik arah berulang kali, sehingga disebut arus bolak-balik (AC, alternating current).',
        'Tegangan bolak-balik yang paling sederhana berbentuk gelombang sinus: v = V maks sin(ωt). V maks (tegangan maksimum, atau tegangan puncak) adalah nilai terbesarnya. Tanda negatif berarti polaritas sumber sedang terbalik. Sudut ωt dihitung dalam radian, dan satu siklus penuh selesai bila ωt bertambah 2π. Waktu satu siklus adalah periode T, dan banyaknya siklus tiap detik adalah frekuensi f (hertz, Hz). Listrik rumah di Indonesia umumnya berfrekuensi 50 Hz.',
      ],
      formulas: ['v = V<sub>maks</sub> sin(ω t),&nbsp; ω = 2π f', 'T = 1 / f'],
      steps: [{ text: 'Contoh: f = 50 Hz.', formula: 'T = 1 / 50 = 0,02 s = 20 ms,&nbsp; ω = 2π × 50 = 314,2 rad/s' }],
    },
    {
      heading: 'Nilai puncak dan nilai efektif (rms)',
      body: [
        'Tegangan yang terus berubah tidak punya satu nilai tunggal. Nilai puncak adalah yang terbesar, tetapi hanya tercapai sekejap. Untuk menyatakan "seberapa kuat" tegangan bolak-balik dipakai nilai efektif atau rms (root mean square, akar dari rata-rata kuadrat): nilai tegangan searah yang memberi daya rata-rata sama pada sebuah resistor. Untuk gelombang sinus, nilai itu adalah nilai puncak dibagi √2, kira-kira 0,707 kali nilai puncak. Hal yang sama berlaku untuk arus.',
        'Angka "220 V" pada colokan rumah dan label alat listrik adalah tegangan rms, bukan tegangan puncak. Tegangan puncaknya sekitar 311 V. Voltmeter AC pada umumnya juga menunjukkan nilai rms. Itu sebabnya penggeser V maks diawali dengan 310 V.',
      ],
      formulas: ['V<sub>rms</sub> = V<sub>maks</sub> / √2 ≈ 0,707 V<sub>maks</sub>', 'I<sub>rms</sub> = I<sub>maks</sub> / √2'],
      steps: [
        { text: 'Contoh: tegangan rumah 220 V (rms). Tegangan puncaknya:', formula: 'V<sub>maks</sub> = 220 × √2 = 311,1 V' },
        { text: 'Dengan V maks = 310 V (pengaturan awal) tegangan rms-nya:', formula: 'V<sub>rms</sub> = 310 / √2 = 219,2 V' },
      ],
    },
    {
      heading: 'Resistor pada sumber AC',
      body: [
        'Pada resistor, hukum Ohm berlaku pada setiap saat: i = v / R. Karena R tetap, arus naik dan turun tepat bersama tegangan. Keduanya mencapai puncak dan nol pada saat yang sama; ini yang disebut sefase. Arus puncaknya adalah tegangan puncak dibagi R.',
      ],
      formulas: ['i = v / R', 'I<sub>maks</sub> = V<sub>maks</sub> / R'],
      steps: [
        { text: 'Contoh: V maks = 310 V dan R = 100 Ω.', formula: 'I<sub>maks</sub> = 310 / 100 = 3,1 A,&nbsp; I<sub>rms</sub> = 3,1 / √2 = 2,192 A' },
        { text: 'Cek: arus efektif juga sama dengan tegangan efektif dibagi R.', formula: 'I<sub>rms</sub> = 219,2 / 100 = 2,192 A' },
      ],
    },
    {
      heading: 'Daya sesaat',
      body: [
        'Daya sesaat pada resistor adalah p = v i. Karena v dan i sefase, p = V maks I maks sin²(ωt). Kuadrat tidak pernah negatif, jadi p tidak pernah negatif: tidak peduli arus sedang ke arah mana, resistor selalu menerima energi dari sumber dan memanas. Daya mencapai puncak V maks I maks, dan karena sin² mencapai puncak dua kali tiap periode, kurva p berpuncak dua kali dalam satu periode tegangan.',
        'Dengan sin²(ωt) = (1 − cos 2ωt) / 2, dan karena cos 2ωt rata-ratanya nol selama satu periode penuh, daya rata-rata tepat setengah daya puncak. Hasilnya sama dengan perkalian nilai efektif.',
      ],
      formulas: ['p = v · i = V<sub>maks</sub> I<sub>maks</sub> sin²(ω t)', 'P<sub>rata-rata</sub> = ½ V<sub>maks</sub> I<sub>maks</sub> = V<sub>rms</sub> I<sub>rms</sub> = I<sub>rms</sub>² R = V<sub>rms</sub>² / R'],
      steps: [
        { text: 'Contoh: V maks = 310 V dan R = 100 Ω (I maks = 3,1 A). Daya puncak:', formula: 'V<sub>maks</sub> I<sub>maks</sub> = 310 × 3,1 = 961 W' },
        { text: 'Daya rata-rata, dihitung dengan tiga cara yang sama hasilnya:', formula: '½ × 961 = 480,5 W,&nbsp; 219,2 × 2,192 = 480,5 W,&nbsp; 2,192² × 100 = 480,5 W' },
      ],
    },
    {
      heading: 'Rata-rata arus nol, tetapi daya tidak nol',
      body: [
        'Selama satu periode, setengah siklus positif persis dibatalkan oleh setengah siklus negatif, sehingga rata-rata v dan rata-rata i keduanya nol. Salah bila dari sini disimpulkan bahwa daya rata-ratanya juga nol. Daya tidak dihitung dari rata-rata v dikali rata-rata i, melainkan p = v i dihitung pada setiap saat, baru kemudian dirata-ratakan. Karena p tidak pernah negatif, rata-ratanya pasti positif.',
        'Itulah alasan nilai efektif dihitung dari kuadrat: kuadrat membuang tanda, dan panas pada resistor tidak bergantung pada arah arus. Pemanas resistif pada 220 V rms menghasilkan panas yang sama seperti bila dipasang pada sumber searah 220 V.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Garis penunjuk menyapu dua periode, lalu mengulang. Grafik atas menunjukkan v (pita biru tebal) dan i (garis oranye tipis di atasnya): keduanya berimpit karena sefase dan digambar setinggi sama; sumbu kiri dalam volt dan sumbu kanan dalam ampere. Grafik bawah menunjukkan daya p, dengan garis putus-putus kuning di nilai rata-ratanya.',
        'Frekuensi 10 sampai 100 Hz terlalu cepat untuk dilihat, jadi waktu pada layar diperlambat dan faktor perlambatannya ditulis di bawah gambar. Semua angka tetap dalam waktu sebenarnya. Sumber dan resistor dianggap ideal (sumber tanpa hambatan dalam, nilai R tidak berubah oleh panas atau frekuensi), dan simulasi hanya menampilkan keadaan mantap, bukan saat saklar baru dinyalakan.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Garis penunjuk menyapu dua periode. Berapa periode (T) dan tegangan efektif yang tertulis? Cocokkah dengan T = 1 / f dan V rms = V maks / √2?',
    'Saat v mencapai puncak, berapa arus pada saat itu? Apa artinya "sefase"?',
    'Perhatikan grafik daya. Apakah p pernah negatif? Berapa kali p mencapai puncak dalam satu periode tegangan?',
    'Bandingkan daya rata-rata dan daya puncak. Berapa perbandingannya? Ubah V maks, f, dan R: apakah perbandingannya berubah?',
    'Naikkan frekuensi dari 50 menjadi 100 Hz. Apa yang berubah pada tegangan efektif, arus efektif, dan daya rata-rata? Mengapa pada resistor ideal?',
    'Gandakan R dari 100 menjadi 200 Ω dengan V maks tetap. Daya rata-rata menjadi berapa kali? Cocokkan dengan P = V rms² / R.',
    'Cari V maks yang membuat V rms mendekati 220 V. Mengapa jawaban sebenarnya (sekitar 311 V) ada di antara dua posisi penggeser?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/components'),
  sliders: [
    { id: 'vmax', label: 'Tegangan maksimum (V maks)', kind: 'range', unit: 'V', min: 10, max: 100, step: 10, default: 50 },
    { id: 'frequency', label: 'Frekuensi (f)', kind: 'range', unit: 'Hz', min: 10, max: 200, step: 10, default: 50 },
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'Ω', min: 10, max: 100, step: 10, default: 50 },
    { id: 'inductance', label: 'Induktansi (L)', kind: 'range', unit: 'mH', min: 10, max: 500, step: 10, default: 100 },
    { id: 'capacitance', label: 'Kapasitansi (C)', kind: 'range', unit: 'μF', min: 5, max: 200, step: 5, default: 50 },
  ],
  lesson: [
    {
      heading: 'Tiga komponen, satu sumber',
      body: [
        'Sumber yang sama, v = V maks sin(ωt), kini dihubungkan satu per satu ke tiga komponen: resistor, induktor (kumparan kawat), dan kapasitor (dua pelat logam yang dipisah bahan penyekat). Pada resistor, arus sefase dengan tegangan (i = v / R), seperti pada tingkat Dasar.',
        'Induktor dan kapasitor juga menahan arus bolak-balik, tetapi dengan cara yang berbeda: tidak mengubahnya menjadi panas, melainkan menggeser fase arus terhadap tegangan. Di tingkat ini keduanya dianggap ideal: kawat induktor tanpa hambatan dan kapasitor tanpa kebocoran.',
      ],
    },
    {
      heading: 'Reaktansi: hambatan dari induktor dan kapasitor',
      body: [
        'Perlawanan induktor dan kapasitor terhadap arus bolak-balik disebut reaktansi (X, satuan ohm), dan besarnya bergantung pada frekuensi. Reaktansi bukan hambatan biasa: ia tidak menghasilkan panas.',
        'Induktor: arus yang berubah menimbulkan gaya gerak listrik lawan dalam kumparan (induksi, lihat modul Medan Magnet dan Induksi), yang menentang perubahan arus itu. Makin cepat arus berubah (f makin besar), makin besar perlawanannya, jadi X_L naik bersama f. Pada arus searah (f = 0) induktor ideal hanya seperti kabel biasa.',
        'Kapasitor ideal selalu terisi sampai q = C v. Tiap setengah siklus muatan yang dipindahkan sama besar (2 C V maks), tetapi makin besar f makin singkat waktunya, sehingga arus (muatan per detik) makin besar: X_C turun bila f naik dan X_C besar bila f kecil. Pada arus searah kapasitor yang sudah terisi menahan arus sepenuhnya.',
        'Arus puncak pada masing-masing komponen adalah tegangan puncak dibagi hambatan atau reaktansinya. Hati-hati: rumus ini berlaku untuk nilai puncak (dan rms), tidak untuk tiap saat. Pada induktor dan kapasitor, v dan i tidak sefase, jadi v pada suatu saat tidak sama dengan i X pada saat yang sama.',
      ],
      formulas: ['X<sub>L</sub> = 2π f L', 'X<sub>C</sub> = 1 / (2π f C)', 'I<sub>maks</sub> = V<sub>maks</sub> / X'],
      steps: [
        { text: 'Contoh (pengaturan awal): V maks = 50 V, f = 50 Hz, R = 50 Ω, L = 100 mH = 0,1 H, C = 50 μF. Reaktansi:', formula: 'X<sub>L</sub> = 2π × 50 × 0,1 = 31,42 Ω,&nbsp; X<sub>C</sub> = 1 / (2π × 50 × 50×10<sup>−6</sup>) = 63,66 Ω' },
        { text: 'Arus puncak pada tiap komponen:', formula: 'R: 50 / 50 = 1 A,&nbsp; L: 50 / 31,42 = 1,592 A,&nbsp; C: 50 / 63,66 = 0,785 A' },
        { text: 'Gandakan frekuensi menjadi 100 Hz: X_L menjadi dua kali, X_C menjadi setengah.', formula: 'X<sub>L</sub> = 62,83 Ω,&nbsp; X<sub>C</sub> = 31,83 Ω,&nbsp; I<sub>L</sub> = 0,796 A,&nbsp; I<sub>C</sub> = 1,571 A' },
      ],
    },
    {
      heading: 'Induktor: arus tertinggal 90°',
      body: [
        'Tegangan pada induktor ideal sebanding dengan laju perubahan arus: v = L di/dt. Tegangan terbesar terjadi saat arus berubah paling cepat, yaitu saat grafik arus menyilang nol, dan tegangan nol saat arus sedang di puncak (pada saat itu arus sejenak berhenti berubah, di/dt = 0). Akibatnya puncak arus datang seperempat periode setelah puncak tegangan: arus tertinggal 90° dari tegangan, atau dikatakan tegangan mendahului arus 90°.',
        'Cek dengan kalkulus: bila i = −I maks cos(ωt) (yaitu I maks sin(ωt − 90°)), maka di/dt = I maks ω sin(ωt), sehingga v = L ω I maks sin(ωt). Tegangan puncaknya V maks = ω L I maks, yaitu I maks = V maks / X_L, sesuai rumus reaktansi di atas.',
      ],
      formulas: ['v = L · di/dt', 'i = I<sub>maks</sub> sin(ω t − 90°)'],
      steps: [
        { text: 'Contoh: pada f = 50 Hz, periode T = 20 ms. Seperempat periode adalah beda waktu antara puncak tegangan dan puncak arus:', formula: 'T / 4 = 20 / 4 = 5 ms  (= 90°)' },
      ],
    },
    {
      heading: 'Kapasitor: arus mendahului 90°',
      body: [
        'Muatan pada pelat kapasitor q = C v, dan arus adalah laju perubahan muatan: i = dq/dt = C dv/dt. Arus terbesar saat tegangan berubah paling cepat (v menyilang nol), dan arus nol saat tegangan di puncak. Jadi puncak arus datang seperempat periode sebelum puncak tegangan: arus mendahului tegangan 90°.',
        'Cek: bila v = V maks sin(ωt), maka i = ω C V maks cos(ωt) = I maks sin(ωt + 90°), dengan I maks = ω C V maks = V maks / X_C.',
      ],
      formulas: ['i = C · dv/dt', 'i = I<sub>maks</sub> sin(ω t + 90°)'],
    },
    {
      heading: 'Apakah arus melewati kapasitor?',
      body: [
        'Tidak ada muatan yang menembus bahan penyekat (dielektrik) di antara pelat. Yang terjadi: ketika tegangan sumber naik, sumber mendorong elektron ke satu pelat (pelat itu makin negatif) dan menarik elektron dari pelat lain (makin positif). Ketika tegangan sumber turun dan berbalik, aliran itu berbalik: pelat dikosongkan lalu diisi dengan polaritas sebaliknya. Arus di kabel adalah aliran muatan menuju dan meninggalkan pelat, yang terus-menerus diisi dan dikosongkan. Dilihat dari luar, tampak seolah arus "melewati" kapasitor.',
        'Pada tegangan searah, pengisian hanya terjadi sekali sampai tegangan pelat sama dengan sumber, lalu arus berhenti. Karena itu kapasitor menahan arus searah tetapi "meneruskan" arus bolak-balik.',
      ],
    },
    {
      heading: 'Daya pada induktor dan kapasitor',
      body: [
        'Daya sesaat tetap p = v i. Pada induktor, v dan i berselisih 90°, sehingga p = −½ V maks I maks sin(2ωt); pada kapasitor p = +½ V maks I maks sin(2ωt). Dalam kedua kasus p berosilasi antara positif dan negatif dengan frekuensi dua kali frekuensi sumber, dengan rata-rata nol selama satu periode.',
        'Saat v dan i bertanda sama (di grafik: kurva biru dan oranye sama-sama di atas atau sama-sama di bawah garis nol), p positif: komponen menerima energi dari sumber dan menyimpannya (di medan magnet pada induktor, di medan listrik pada kapasitor). Saat bertanda berlawanan, p negatif: komponen mengembalikan energi ke sumber. Jadi induktor dan kapasitor ideal tidak menyerap daya terus-menerus seperti resistor dan tidak memanas; mereka hanya menyimpan dan mengembalikan energi.',
      ],
      steps: [
        { text: 'Contoh (pengaturan awal): daya sesaat berosilasi antara −39,79 W dan +39,79 W pada induktor, dan antara −19,63 W dan +19,63 W pada kapasitor.', formula: '½ V<sub>maks</sub> I<sub>maks</sub> = ½ × 50 × 1,592 = 39,79 W,&nbsp; ½ × 50 × 0,785 = 19,63 W' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tiap baris menampilkan v (pita biru tebal) dan i (garis oranye) komponen itu, dengan satu garis penunjuk waktu yang menyapu dua periode. Kedua kurva digambar sama tinggi supaya beda fasenya mudah dibandingkan; tinggi sebenarnya ada pada angka I maks di sisi kiri tiap baris dan pada tabel di bawah gambar.',
        'Frekuensi 10 sampai 200 Hz terlalu cepat untuk dilihat, jadi waktu pada layar diperlambat dan faktor perlambatannya ditulis di bawah gambar; semua angka tetap dalam waktu sebenarnya. Komponen dianggap ideal. Induktor nyata punya hambatan kawat dan kapasitor nyata punya sedikit kebocoran, sehingga keduanya sedikit memanas dan beda fasenya tidak persis 90°.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai. Di baris induktor, saat v mencapai puncak, di mana posisi i? Bagaimana dengan baris kapasitor?',
    'Naikkan f dari 50 menjadi 100 Hz. Bagaimana X_L, X_C, dan I maks tiap baris berubah? Cocokkan dengan rumus.',
    'Atur f = 10 Hz (L dan C awal). Reaktansi mana yang besar, dan arus komponen mana yang kecil? Apa hubungannya dengan arus searah (f mendekati 0)?',
    'Atur f = 160 Hz, L = 100 mH, dan C = 10 μF. Bandingkan X_L dengan X_C dan I maks pada induktor dengan kapasitor. Lalu lihat fasenya: apa yang kamu perhatikan?',
    'Ubah R dari 50 menjadi 100 Ω. Baris mana yang berubah? Mengapa baris induktor dan kapasitor tidak?',
    'Pada baris induktor, kapan v dan i bertanda sama dan kapan berlawanan? Apa arti tiap keadaan bagi aliran energi?',
    'Pakai C = 10 μF. Hitung f yang membuat X_C = 100 Ω, lalu cari di penggeser. Mengapa tidak ada posisi yang persis?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rlc'),
  sliders: [
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'Ω', min: 5, max: 100, step: 5, default: 20 },
    { id: 'inductance', label: 'Induktansi (L)', kind: 'range', unit: 'mH', min: 10, max: 500, step: 10, default: 100 },
    { id: 'capacitance', label: 'Kapasitansi (C)', kind: 'range', unit: 'μF', min: 5, max: 200, step: 5, default: 50 },
    { id: 'frequency', label: 'Frekuensi (f)', kind: 'range', unit: 'Hz', min: 10, max: 300, step: 5, default: 50 },
    { id: 'vmax', label: 'Tegangan maksimum (V maks)', kind: 'range', unit: 'V', min: 10, max: 100, step: 10, default: 50 },
  ],
  lesson: [
    {
      heading: 'Rangkaian RLC seri',
      body: [
        'Pada rangkaian seri, resistor, induktor, dan kapasitor dilewati arus yang sama, i = I maks sin(ωt − φ). Menurut hukum simpal Kirchhoff, pada setiap saat tegangan sumber sama dengan jumlah tegangan sesaat ketiga komponen. Tiap komponen punya fase sendiri terhadap arus: tegangan di R sefase dengan arus, tegangan di L mendahului arus 90°, dan tegangan di C tertinggal 90° dari arus.',
        'Nilai puncak tegangan di tiap komponen mengikuti dari arus puncak dan hambatan atau reaktansinya.',
      ],
      formulas: ['v = v<sub>R</sub> + v<sub>L</sub> + v<sub>C</sub>&nbsp; (setiap saat)', 'V<sub>R</sub> = I<sub>maks</sub> R,&nbsp; V<sub>L</sub> = I<sub>maks</sub> X<sub>L</sub>,&nbsp; V<sub>C</sub> = I<sub>maks</sub> X<sub>C</sub>'],
    },
    {
      heading: 'Fasor: alat bantu, bukan vektor di ruang',
      body: [
        'Besaran bolak-balik sinus dapat digambarkan sebagai anak panah (fasor) yang berputar berlawanan arah jarum jam dengan laju sudut ω, satu putaran tiap periode. Panjang anak panah adalah nilai puncak, dan proyeksinya pada sumbu vertikal adalah nilai sesaat. Anak panah yang lebih maju sudutnya menggambarkan besaran yang mendahului.',
        'Perlu dipahami: fasor bukan vektor di ruang. Tidak ada benda yang berputar di dalam rangkaian, dan arah anak panah bukan arah gaya atau arah arus di kawat. Sudutnya mewakili waktu (fase), dan putarannya mewakili berjalannya waktu. Fasor hanyalah alat bantu hitung: jumlah dua gelombang sinus berfrekuensi sama adalah gelombang sinus berfrekuensi sama pula, dan puncaknya didapat dengan menjumlahkan anak panah ujung ke pangkal seperti vektor.',
      ],
    },
    {
      heading: 'Menjumlahkan tegangan: fasor, bukan angka biasa',
      body: [
        'Tegangan puncak V_R, V_L, dan V_C tidak boleh dijumlahkan sebagai angka biasa, karena puncaknya tidak terjadi pada saat yang sama. Dalam diagram fasor, V_R searah dengan arus, V_L 90° di depannya, dan V_C 90° di belakangnya. V_L dan V_C berlawanan arah (selisih 180°) sehingga saling mengurangi, sedangkan V_R tegak lurus terhadap selisih itu, jadi teorema Pythagoras berlaku.',
      ],
      formulas: ['V<sub>maks</sub> = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²)'],
      steps: [
        { text: 'Contoh (pengaturan awal): R = 20 Ω, L = 100 mH, C = 50 μF, f = 50 Hz, V maks = 50 V. Reaktansi:', formula: 'X<sub>L</sub> = 2π × 50 × 0,1 = 31,42 Ω,&nbsp; X<sub>C</sub> = 1 / (2π × 50 × 50×10<sup>−6</sup>) = 63,66 Ω' },
        { text: 'Impedansi dan arus puncak:', formula: 'Z = √(20² + (31,42 − 63,66)²) = 37,94 Ω,&nbsp; I<sub>maks</sub> = 50 / 37,94 = 1,318 A' },
        { text: 'Tegangan puncak tiap komponen:', formula: 'V<sub>R</sub> = 1,318 × 20 = 26,35 V,&nbsp; V<sub>L</sub> = 1,318 × 31,42 = 41,40 V,&nbsp; V<sub>C</sub> = 1,318 × 63,66 = 83,89 V' },
        { text: 'Jumlah angka biasa (26,35 + 41,40 + 83,89 = 151,6 V) jauh dari 50 V, dan V_C sendiri sudah lebih besar daripada sumber. Jumlah fasor yang benar:', formula: '√(26,35² + (41,40 − 83,89)²) = √(694,5 + 1805,5) = √2500 = 50,0 V' },
      ],
    },
    {
      heading: 'Impedansi dan sudut fase',
      body: [
        'Impedansi (Z, satuan ohm) adalah "hambatan" gabungan rangkaian untuk nilai puncak: I maks = V maks / Z. Sudut fase φ adalah berapa derajat tegangan sumber mendahului arus. Bila φ positif (X_L > X_C), rangkaian bersifat induktif dan tegangan mendahului arus. Bila φ negatif (X_C > X_L), rangkaian bersifat kapasitif dan arus mendahului tegangan.',
      ],
      formulas: ['Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)', 'tan φ = (X<sub>L</sub> − X<sub>C</sub>) / R', 'i = I<sub>maks</sub> sin(ω t − φ)'],
      steps: [
        { text: 'Pengaturan awal: X_L − X_C = −32,25 Ω, jadi rangkaian kapasitif dan arus mendahului tegangan:', formula: 'φ = atan(−32,25 / 20) = −58,19°,&nbsp; cos φ = R / Z = 20 / 37,94 = 0,527' },
      ],
    },
    {
      heading: 'Daya rata-rata dan faktor daya',
      body: [
        'Hanya resistor yang menyerap daya rata-rata; induktor dan kapasitor ideal hanya menyimpan dan mengembalikan energi, daya rata-ratanya nol. Maka daya rata-rata rangkaian sama dengan I rms² R, dan sama dengan V rms I rms cos φ. Faktor cos φ disebut faktor daya: bernilai 1 bila φ = 0, dan makin kecil bila fase makin bergeser. Bila faktor daya kecil, sumber harus mengalirkan arus yang lebih besar untuk daya yang sama, karena sebagian arus hanya bolak-balik menyimpan dan mengembalikan energi di L dan C.',
      ],
      formulas: ['P = V<sub>rms</sub> I<sub>rms</sub> cos φ = I<sub>rms</sub>² R'],
      steps: [
        { text: 'Pengaturan awal: I rms = 1,318 / √2 = 0,9318 A dan V rms = 50 / √2 = 35,36 V.', formula: 'P = 0,9318² × 20 = 17,36 W,&nbsp; 35,36 × 0,9318 × 0,527 = 17,36 W' },
      ],
    },
    {
      heading: 'Resonansi',
      body: [
        'Bila X_L = X_C, kedua reaktansi saling meniadakan: Z sekecil-kecilnya, yaitu R, dan arus puncak setinggi-tingginya, V maks / R. Fasenya nol (φ = 0, faktor daya 1). Frekuensi saat itu disebut frekuensi resonansi f₀. Pada f₀, V_L = V_C, dan besarnya Q kali tegangan sumber, dengan Q = (1 / R) √(L / C) adalah faktor kualitas rangkaian.',
        'Penggeser frekuensi melangkah 5 Hz, sehingga f₀ umumnya jatuh di antara dua posisi penggeser. Posisi terdekat memberi keadaan hampir resonansi.',
      ],
      formulas: ['f<sub>0</sub> = 1 / (2π √(L C))', 'Q = (1 / R) √(L / C)'],
      steps: [
        { text: 'Pengaturan awal (L = 0,1 H, C = 50 μF, R = 20 Ω):', formula: 'f<sub>0</sub> = 1 / (2π √(0,1 × 50×10<sup>−6</sup>)) = 71,18 Hz,&nbsp; Q = (1 / 20) √(0,1 / 50×10<sup>−6</sup>) = 2,236' },
        { text: 'Tepat di f₀: X_L = X_C = 44,72 Ω, sehingga Z = R = 20 Ω dan I maks = 50 / 20 = 2,5 A. Tegangan di L dan di C:', formula: 'V<sub>L</sub> = V<sub>C</sub> = 2,5 × 44,72 = 111,8 V = Q × 50 V' },
        { text: 'Pada f = 70 Hz (posisi penggeser terdekat di bawah f₀): φ = −4,26° (hampir sefase), I maks = 2,493 A, dan daya rata-rata 62,15 W, sedangkan pada f = 75 Hz φ = +13,18° dan I maks = 2,434 A.' },
      ],
    },
    {
      heading: 'Tegangan di komponen bisa lebih besar daripada sumber',
      body: [
        'Pada pengaturan di sekitar resonansi, V_L dan V_C bisa jauh lebih besar daripada tegangan sumber. Ini tidak melanggar hukum simpal dan tidak menciptakan energi: V_L dan V_C berlawanan fase, sehingga pada setiap saat v_L dan v_C hampir saling meniadakan dan jumlah ketiga tegangan sesaat tetap sama dengan tegangan sumber. Di sekitar resonansi, energi bolak-balik berpindah antara medan magnet induktor dan medan listrik kapasitor, sedangkan sumber hanya mengganti energi yang diubah menjadi panas di resistor.',
        'Makin kecil R (makin besar Q), makin besar tegangan di L dan C dibanding tegangan sumber.',
      ],
      steps: [
        { text: 'Contoh: R = 5 Ω, L = 500 mH, C = 200 μF, V maks = 100 V, f = 15 Hz (dekat f₀ = 15,92 Hz, Q = 10).', formula: 'V<sub>L</sub> = 607,7 V,&nbsp; V<sub>C</sub> = 684,1 V,&nbsp; yaitu 6,1 dan 6,8 kali tegangan sumber. Lebar pita hanya Δf = 1,59 Hz, jadi 15 Hz sudah di luar setengah lebar pita; tepat di f₀ keduanya akan Q × 100 = 1000 V, tetapi f₀ tidak bisa dipilih persis dengan langkah 5 Hz' },
      ],
    },
    {
      heading: 'Kurva resonansi dan faktor kualitas',
      body: [
        'Kurva di kanan atas menunjukkan I maks untuk setiap frekuensi (dengan R, L, C, dan V maks yang sama). Puncaknya tepat di f₀ dengan tinggi V maks / R. Makin kecil R, puncaknya makin tinggi dan makin sempit. Lebar puncak diukur pada titik arus turun menjadi 1/√2 kali puncaknya (daya setengah puncak). Untuk rangkaian RLC seri lebarnya R / (2π L), yang sama dengan f₀ / Q. Prinsip ini dipakai untuk memilih satu frekuensi tertentu, misalnya menala stasiun radio.',
      ],
      formulas: ['Δf = R / (2π L) = f<sub>0</sub> / Q'],
      steps: [
        { text: 'Pengaturan awal (L = 0,1 H): R = 20 Ω memberi lebar 31,83 Hz, sedangkan R = 5 Ω memberi lebar 7,96 Hz dan puncak 4 kali lebih tinggi.', formula: 'Δf = 20 / (2π × 0,1) = 31,83 Hz,&nbsp; 5 / (2π × 0,1) = 7,96 Hz' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Di kiri, fasor berputar berlawanan arah jarum jam; satu putaran sama dengan satu periode. Anak panah V_R (hijau), V_L (merah muda), V_C (ungu), dan V sumber (biru) semuanya berpangkal di pusat. Semua fasor tegangan memakai skala yang sama (panjang sebanding dengan nilai puncaknya), tetapi skalanya menyesuaikan diri agar yang terpanjang muat di lingkaran. Garis putus-putus abu-abu menghubungkan ujung V_R dengan ujung V sumber: itulah jumlah vektor V_L + V_C. Anak panah arus (oranye, tipis) digambar searah V_R dengan panjang tetap, karena satuannya ampere, bukan volt.',
        'Di kanan atas, titik kuning pada kurva resonansi menandai frekuensi sekarang dan garis putus-putus menandai f₀. Bila f₀ di luar 0 sampai 300 Hz, garis itu tidak digambar dan tulisan di bawah kurva menyebut nilainya. Di kanan bawah, v dan i digambar sama tinggi agar fasenya mudah dibandingkan.',
        'Frekuensi 10 sampai 300 Hz terlalu cepat untuk dilihat, jadi waktu pada layar diperlambat dan faktor perlambatannya ditulis di bawah gambar; semua angka tetap dalam waktu sebenarnya. Simulasi menampilkan keadaan mantap (setelah semua getaran awal mereda). Sumber, induktor, dan kapasitor dianggap ideal. Rangkaian paralel, transformator, dan listrik tiga fase tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Fasor mana yang paling panjang? Apakah V_C lebih besar daripada tegangan sumber, dan mengapa itu tidak melanggar hukum simpal?',
    'Naikkan f dari 50 menjadi 70 Hz, lalu 75 Hz. Perhatikan φ, Z, dan I maks. Apa yang terjadi pada tanda φ ketika f melewati f₀ = 71,2 Hz?',
    'Pada f = 70 Hz, bandingkan V_L dan V_C dengan tegangan sumber. Berapa kali lebih besar?',
    'Pada f = 70 Hz, turunkan R dari 20 menjadi 5 Ω. Apa yang terjadi pada tinggi dan lebar puncak kurva resonansi, dan pada Q?',
    'Atur R = 5 Ω, L = 500 mH, C = 200 μF, V maks = 100 V, dan f = 15 Hz. Berapa V_L dan V_C dibanding tegangan sumber?',
    'Atur L = 10 mH dan C = 5 μF sehingga f₀ di luar skala kurva. Apa yang tertulis di layar? Pada f = 300 Hz, rangkaian bersifat induktif atau kapasitif?',
    'Dengan pengaturan awal, hitung dengan tangan Z, I maks, φ, dan P, lalu cocokkan dengan layar. Periksa juga bahwa V_R² + (V_L − V_C)² = V maks².',
  ],
};

const manifest: ModuleManifest = {
  id: 'ac',
  title: 'Arus Bolak-Balik dan RLC',
  summary: 'Pelajari mengapa "220 V" bukan tegangan puncak, bagaimana induktor dan kapasitor menggeser fase arus, dan mengapa rangkaian RLC beresonansi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
