import type { LevelConfig, ModuleManifest } from '@/core/types';

// Transistor module manifest (NPN bipolar transistor in a common-emitter circuit). Learner-facing text is a DRAFT: `reviewed`
// stays false per level until a physics reviewer has checked the physics and the wording. Model: Vbe = 0.7 V and
// Vce(sat) = 0.2 V constant (typical textbook values), Ic = beta Ib in the active region, small-signal gain Av = -gm Rc with
// gm = Ic / VT at 300 K. Every number in the lessons comes from core/physics/transistor.ts and matches what the scenes show.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gain'),
  animated: false,
  sliders: [
    { id: 'base', label: 'Arus basis (I_b)', kind: 'range', unit: 'μA', min: 0, max: 100, step: 5, default: 20 },
    { id: 'beta', label: 'Penguatan arus (β)', kind: 'range', unit: '', min: 50, max: 300, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Apa itu transistor?',
      body: [
        'Transistor bipolar adalah komponen tiga kaki: basis (B), kolektor (C), dan emitor (E). Transistor NPN dibuat dari tiga lapisan silikon: tipe n, tipe p yang sangat tipis, lalu tipe n lagi, sehingga di dalamnya ada dua sambungan p-n seperti pada modul Dioda.',
        'Kegunaan utamanya: arus basis yang kecil mengatur arus kolektor yang jauh lebih besar. Karena itu transistor bisa dipakai sebagai saklar (tingkat Menengah) dan sebagai penguat sinyal (tingkat Lanjut).',
        'Simulasi memakai rangkaian emitor bersama: emitor dihubungkan ke titik nol (ground), arus basis masuk lewat kaki basis, dan kolektor dihubungkan ke baterai V_cc = 10 V lewat resistor R_c = 1 kΩ.',
      ],
    },
    {
      heading: 'Penguatan arus β',
      body: [
        'Selama transistor bekerja di daerah aktif, arus kolektor sebanding dengan arus basis. Faktor pembandingnya disebut penguatan arus β (juga ditulis h_FE). Untuk transistor sinyal kecil, β biasanya puluhan sampai beberapa ratus, dan nilainya berbeda-beda bahkan antara transistor yang jenisnya sama.',
        'Arus yang keluar dari emitor adalah jumlah keduanya, karena muatan yang masuk lewat basis dan kolektor sama-sama keluar lewat emitor.',
      ],
      formulas: ['I<sub>c</sub> = β I<sub>b</sub>', 'I<sub>e</sub> = I<sub>b</sub> + I<sub>c</sub>'],
      steps: [
        { text: 'Pengaturan awal, I_b = 20 μA dan β = 100:', formula: 'I<sub>c</sub> = 100 × 20,0 μA = 2,00 mA' },
        { text: 'Arus basis 20 μA mengatur arus kolektor yang 100 kali lebih besar.' },
      ],
    },
    {
      heading: 'Garis beban',
      body: [
        'Arus kolektor juga melewati R_c. Menurut hukum tegangan Kirchhoff, tegangan baterai terbagi menjadi tegangan pada R_c dan tegangan kolektor-emitor V_ce. Persamaannya (rumus di bawah) berupa garis lurus pada grafik I_c terhadap V_ce, yang disebut garis beban.',
        'Garis beban memotong sumbu V_ce di V_cc = 10 V (tanpa arus kolektor) dan memotong sumbu I_c di V_cc / R_c = 10 mA (bila V_ce nol). Apa pun yang terjadi di dalam transistor, titik kerja (V_ce, I_c) selalu berada di garis ini.',
      ],
      formulas: ['V<sub>ce</sub> = V<sub>cc</sub> − I<sub>c</sub> R<sub>c</sub>'],
      steps: [{ text: 'Pada pengaturan awal:', formula: 'V<sub>ce</sub> = 10 V − 2,00 mA × 1 kΩ = 10 V − 2,00 V = 8,00 V' }],
    },
    {
      heading: 'Tiga daerah kerja',
      body: [
        'Mati (cutoff): tanpa arus basis, tidak ada arus kolektor. Seluruh tegangan baterai berada pada transistor, V_ce = V_cc = 10 V.',
        'Aktif: I_c = β I_b, dan V_ce mengikuti garis beban. Inilah daerah yang dipakai penguat.',
        'Jenuh (saturation): bila β I_b lebih besar daripada arus yang diizinkan rangkaian, transistor tidak bisa menaikkan I_c lagi. V_ce turun sampai sekitar 0,2 V. Simulasi menganggap V_ce(jenuh) = 0,2 V konstan, nilai tipikal buku teks; transistor nyata berbeda-beda. Arus kolektor lalu ditentukan oleh baterai dan R_c saja.',
      ],
      formulas: ['I<sub>c,jenuh</sub> = (V<sub>cc</sub> − V<sub>ce(jenuh)</sub>) / R<sub>c</sub> = (10 V − 0,2 V) / 1 kΩ = 9,80 mA'],
      steps: [
        { text: 'Atur I_b = 100 μA dan β = 300. Arus yang "diminta" transistor:', formula: 'β I<sub>b</sub> = 300 × 100 μA = 30,0 mA' },
        { text: '30,0 mA lebih besar dari 9,80 mA, jadi transistor jenuh: I_c = 9,80 mA dan V_ce = 0,20 V.' },
        { text: 'Perbandingan I_c / I_b yang benar-benar tercapai disebut β efektif:', formula: 'β<sub>efektif</sub> = 9,80 mA / 100 μA = 98,0' },
        { text: 'Di daerah jenuh, β efektif selalu lebih kecil dari β: menambah arus basis tidak lagi menambah arus kolektor.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Di atas ada rangkaiannya: sumber arus basis di kiri (panah biru menunjukkan I_b), transistor NPN di tengah dengan panah emitor yang menunjuk keluar, dan resistor R_c oranye di antara baterai V_cc dan kolektor.',
        'Di bawah ada grafik I_c terhadap V_ce. Garis hijau adalah garis beban, garis biru putus-putus adalah I_c = β I_b, dan titik kuning adalah titik kerja. Pita merah muda tipis di kiri adalah daerah jenuh (V_ce di bawah 0,2 V), pita abu-abu di dasar adalah daerah mati (I_c = 0), dan nama daerah yang sedang berlaku ditulis tebal.',
        'Selama garis biru memotong garis beban, titik kerja ada di perpotongan itu (aktif). Bila garis biru berada di atas ujung kiri garis beban, titik kerja tertahan di tepi pita jenuh merah muda (V_ce = 0,2 V).',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model ini menyederhanakan: β dianggap tetap, padahal pada transistor nyata β berubah dengan arus kolektor dan suhu. Peralihan dari aktif ke jenuh pada transistor nyata juga berlangsung bertahap, tidak tajam seperti di simulasi, dan saat mati masih ada arus bocor yang sangat kecil.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (20 μA, β = 100), hitung I_c dan V_ce dengan tangan, lalu cocokkan dengan layar (2,00 mA dan 8,00 V).',
    'Atur I_b = 50 μA. Berapa I_c dan V_ce? (5,00 mA dan 5,00 V) Di mana titik kerja pada garis beban?',
    'Dengan β = 100, naikkan I_b sedikit demi sedikit. Pada 95 μA transistor masih aktif (V_ce = 0,50 V), pada 100 μA sudah jenuh. Hitung I_b tepat di batasnya: 9,80 mA / 100 = 98,0 μA.',
    'Atur I_b = 100 μA dan β = 300. Mengapa I_c hanya 9,80 mA, bukan 30,0 mA? Berapa β efektifnya? (98,0)',
    'Atur I_b = 0. Berapa I_c dan V_ce? (0 A dan 10,00 V) Mengapa seluruh tegangan baterai berada pada transistor?',
    'Dengan I_b = 100 μA, ganti β dari 300 ke 50. Daerah mana yang terjadi sekarang? (aktif, I_c = 5,00 mA)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/switch'),
  animated: false,
  sliders: [
    { id: 'input', label: 'Tegangan masukan (V_in)', kind: 'range', unit: 'V', min: 0, max: 5, step: 0.1, default: 3 },
    { id: 'resistor', label: 'Resistor basis (R_b)', kind: 'range', unit: 'kΩ', min: 1, max: 100, step: 1, default: 10 },
    { id: 'beta', label: 'Penguatan arus (β)', kind: 'range', unit: '', min: 50, max: 300, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Transistor sebagai saklar',
      body: [
        'Saklar elektronik harus punya dua keadaan yang jelas: terbuka (tidak ada arus) dan tertutup (arus mengalir dengan tegangan sekecil mungkin pada saklarnya). Transistor memberikan keduanya: daerah mati berperan sebagai saklar terbuka, daerah jenuh sebagai saklar tertutup.',
        'Di simulasi, lampu dipasang di kolektor sebagai beban. Lampu dimodelkan sebagai hambatan tetap R_c = 1 kΩ dengan V_cc = 10 V tetap. Tegangan kecil V_in, misalnya dari keluaran rangkaian logika, mengendalikan lampu lewat resistor basis R_b.',
      ],
    },
    {
      heading: 'Arus basis dari tegangan masukan',
      body: [
        'Sambungan basis-emitor berperilaku seperti dioda dalam arah maju. Seperti pada modul Dioda, tegangannya hampir tetap. Simulasi memakai V_be = 0,7 V konstan, nilai tipikal buku teks untuk transistor silikon. Sisa tegangan masukan berada pada R_b.',
        'Bila V_in tidak lebih dari 0,7 V, simulasi menganggap tidak ada arus basis, sehingga transistor mati dan lampu padam.',
      ],
      formulas: ['I<sub>b</sub> = (V<sub>in</sub> − V<sub>be</sub>) / R<sub>b</sub>,  V<sub>be</sub> = 0,7 V'],
      steps: [{ text: 'Pengaturan awal, V_in = 3,0 V dan R_b = 10 kΩ:', formula: 'I<sub>b</sub> = (3,0 V − 0,7 V) / 10 kΩ = 230 μA' }],
    },
    {
      heading: 'Syarat jenuh',
      body: [
        'Lampu menyala penuh bila transistor jenuh. Dari tingkat Dasar, arus kolektor jenuh untuk V_cc = 10 V dan R_c = 1 kΩ adalah 9,80 mA. Transistor jenuh bila β I_b paling sedikit sebesar itu.',
      ],
      formulas: ['β I<sub>b</sub> ≥ I<sub>c,jenuh</sub>  →  I<sub>b</sub> ≥ I<sub>c,jenuh</sub> / β'],
      steps: [
        { text: 'Untuk β = 100:', formula: 'I<sub>b</sub> ≥ 9,80 mA / 100 = 98,0 μA' },
        { text: 'Dengan R_b = 10 kΩ, tegangan masukan yang dibutuhkan:', formula: 'V<sub>in</sub> ≥ 0,7 V + 98,0 μA × 10 kΩ = 1,68 V' },
        { text: 'Pengaturan awal memberi I_b = 230 μA, lebih dari 98,0 μA, jadi transistor jenuh: I_c = 9,80 mA, V_ce = 0,20 V, dan lampu menyala penuh.' },
        { text: 'β efektif hanya 9,80 mA / 230 μA = 42,6. Arus basisnya sengaja lebih besar dari minimum, supaya transistor tetap jenuh walaupun β transistor yang dipakai lebih kecil dari perkiraan.' },
      ],
    },
    {
      heading: 'Di antara mati dan jenuh',
      body: ['Bila arus basis ada tetapi belum cukup, transistor berada di daerah aktif dan lampu menyala sebagian. Untuk saklar, keadaan ini tidak diinginkan.'],
      steps: [
        { text: 'Atur V_in = 1,0 V (R_b = 10 kΩ, β = 100):', formula: 'I<sub>b</sub> = (1,0 V − 0,7 V) / 10 kΩ = 30,0 μA,  I<sub>c</sub> = 100 × 30,0 μA = 3,00 mA' },
        { text: 'Tegangan pada transistor dan pada lampu:', formula: 'V<sub>ce</sub> = 10 V − 3,00 mA × 1 kΩ = 7,00 V,  V<sub>lampu</sub> = 3,00 V' },
        { text: 'Sebagian besar tegangan baterai berada pada transistor, bukan pada lampu. Saat jenuh, lampu mendapat 9,80 V dan transistor hanya 0,20 V.' },
      ],
    },
    {
      heading: 'Pengaruh R_b dan β',
      body: [
        'R_b yang besar membatasi arus basis. Dengan R_b = 100 kΩ dan V_in = 5,0 V, I_b = 43,0 μA. Untuk β = 100, β I_b = 4,30 mA, kurang dari 9,80 mA, sehingga transistor hanya aktif (V_ce = 5,70 V). Tegangan masukan yang dibutuhkan untuk jenuh adalah 10,50 V, di atas jangkauan penggeser.',
        'Dengan R_b dan V_in yang sama tetapi β = 300, β I_b = 12,9 mA dan transistor jenuh; V_in minimum untuk jenuh turun menjadi 3,97 V. Karena β transistor nyata berbeda-beda, rangkaian saklar yang baik tidak bergantung pada β yang kebetulan besar.',
      ],
    },
    {
      heading: 'Membaca gambar dan batas model',
      body: [
        'Di atas ada rangkaiannya: baterai V_in di kiri, resistor basis R_b oranye, transistor, dan lampu di antara V_cc dan kolektor. Grafik di bawah sama dengan tingkat Dasar: garis beban hijau, garis biru putus-putus I_c = β I_b, dan titik kerja kuning. Terang lampu di gambar mengikuti daya relatif (I_c / I_c,jenuh)².',
        'V_be dan V_ce(jenuh) dianggap konstan, padahal pada transistor nyata keduanya sedikit berubah dengan arus. Lampu pijar nyata juga tidak berhambatan tetap: hambatannya naik ketika filamennya panas.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (3,0 V, 10 kΩ, β = 100), hitung I_b dengan tangan dan periksa apakah transistor jenuh. Cocokkan β efektif dengan layar (42,6).',
    'Atur V_in = 0,5 V. Mengapa lampu padam dan V_ce = 10,00 V?',
    'Atur V_in = 1,0 V. Hitung I_b, I_c, dan V_ce (30,0 μA, 3,00 mA, 7,00 V). Berapa tegangan pada lampu?',
    'Dengan R_b = 10 kΩ dan β = 100, cari V_in terkecil pada penggeser yang membuat lampu menyala penuh. (1,6 V masih aktif dengan I_c = 9,00 mA; 1,7 V sudah jenuh; batas hitungannya 1,68 V.)',
    'Atur R_b = 100 kΩ dan V_in = 5,0 V. Bandingkan β = 100 dan β = 300. Pada β yang mana lampu menyala penuh?',
    'Atur R_b = 1 kΩ, β = 50, dan V_in = 1,0 V. Hitung I_b (300 μA). Apakah transistor jenuh? Berapa β efektifnya? (32,7)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/amplifier'),
  animated: false,
  play: 'signal',
  sliders: [
    { id: 'current', label: 'Arus kolektor bias (I_c)', kind: 'range', unit: 'mA', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'resistor', label: 'Resistor kolektor (R_c)', kind: 'range', unit: 'kΩ', min: 0.5, max: 2, step: 0.5, default: 1 },
    { id: 'signal', label: 'Amplitudo masukan (v_in)', kind: 'range', unit: 'mV', min: 1, max: 20, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Dari saklar ke penguat',
      body: [
        'Penguat memakai daerah aktif. Rangkaian bias (tidak digambar) memberi arus basis tetap sehingga transistor bekerja di satu titik kerja di tengah garis beban, dengan arus kolektor I_c. Penggeser I_c langsung mengatur arus bias ini; V_cc = 12 V tetap.',
        'Sinyal kecil v_in ditambahkan pada tegangan basis-emitor. Sinyal itu membuat arus kolektor naik turun sedikit di sekitar I_c, dan R_c mengubah perubahan arus itu menjadi perubahan tegangan kolektor yang jauh lebih besar daripada v_in. Huruf kecil (v_in, v_out) menandai bagian yang berubah-ubah, huruf besar (I_c, V_ce) menandai nilai bias yang tetap.',
      ],
    },
    {
      heading: 'Transkonduktansi g_m',
      body: [
        'Di tingkat Menengah, V_be dianggap tetap 0,7 V. Sebenarnya arus kolektor bergantung pada V_be secara eksponensial, seperti arus dioda: I_c sebanding dengan e pangkat V_be/V_T. Karena itu perubahan V_be beberapa milivolt saja sudah mengubah I_c cukup banyak.',
        'Untuk perubahan kecil, perbandingan perubahan arus kolektor terhadap perubahan V_be disebut transkonduktansi g_m. Untuk fungsi eksponensial, nilainya sama dengan I_c dibagi tegangan termal V_T. Pada 300 K, V_T = 25,85 mV.',
      ],
      formulas: ['g<sub>m</sub> = I<sub>c</sub> / V<sub>T</sub>,  V<sub>T</sub> = k T / q = 25,85 mV (300 K)'],
      steps: [{ text: 'Pengaturan awal, I_c = 2,00 mA:', formula: 'g<sub>m</sub> = 2,00 mA / 25,85 mV = 77,4 mS' }],
    },
    {
      heading: 'Penguatan tegangan',
      body: [
        'Perubahan arus kolektor g_m v_in melewati R_c. Bila arus kolektor naik, tegangan pada R_c naik, sehingga V_ce turun. Karena itu keluaran terbalik terhadap masukan, dan penguatannya bertanda minus.',
      ],
      formulas: ['v<sub>out</sub> = −g<sub>m</sub> R<sub>c</sub> v<sub>in</sub>,  A<sub>v</sub> = −g<sub>m</sub> R<sub>c</sub> = −I<sub>c</sub> R<sub>c</sub> / V<sub>T</sub>'],
      steps: [
        { text: 'Pengaturan awal (2,00 mA, 1,0 kΩ):', formula: 'A<sub>v</sub> = −77,4 mS × 1,0 kΩ = −77,4' },
        { text: 'Dengan v_in = 5 mV:', formula: 'amplitudo keluaran = 77,4 × 5,00 mV = 387 mV, terbalik' },
        { text: 'Bentuk kedua rumus A_v menunjukkan bahwa penguatan hanya bergantung pada tegangan DC di R_c dibagi V_T: 2,00 V / 25,85 mV = 77,4. Dengan 5,00 mA dan 2,0 kΩ, tegangan di R_c 10,0 V dan A_v = −387.' },
      ],
    },
    {
      heading: 'Batas sinyal kecil',
      body: [
        'Rumus g_m hanya berlaku bila v_in jauh lebih kecil dari V_T. Untuk sinyal yang lebih besar, sifat eksponensial membuat arus naik lebih banyak saat v_in positif daripada turunnya saat v_in negatif, sehingga keluaran nyata menjadi tidak simetris (cacat), walaupun belum terpotong.',
        'Layar memberi peringatan merah bila v_in lebih dari 10 mV. Batas 10 mV adalah aturan praktis modul ini, bukan aturan baku. Simulasi tetap menggambar keluaran menurut rumus sinyal kecil, jadi di atas batas itu gambarnya hanya perkiraan kasar.',
        'Hambatan keluaran transistor (r_o) diabaikan; pada transistor nyata penguatan sedikit lebih kecil.',
      ],
    },
    {
      heading: 'Ruang tegangan dan pemotongan',
      body: [
        'Tegangan kolektor tidak bisa naik melewati V_cc, karena di situ transistor mati, dan tidak bisa turun di bawah V_ce(jenuh) = 0,2 V (dianggap konstan). Jadi keluaran punya ruang naik V_cc − V_ce dan ruang turun V_ce − 0,2 V. Bila amplitudo |A_v| v_in melebihi salah satunya, puncak gelombang keluaran terpotong datar.',
      ],
      formulas: ['ruang naik = V<sub>cc</sub> − V<sub>ce</sub> = I<sub>c</sub> R<sub>c</sub>,  ruang turun = V<sub>ce</sub> − 0,2 V'],
      steps: [
        { text: 'Atur I_c = 5,0 mA dan R_c = 2,0 kΩ:', formula: 'V<sub>ce</sub> = 12 V − 5,00 mA × 2,0 kΩ = 2,00 V,  ruang turun = 1,80 V' },
        { text: 'Dengan v_in = 4 mV, amplitudo keluaran 1,55 V masih muat. Dengan v_in = 5 mV, amplitudo 1,93 V melebihi 1,80 V, sehingga bagian bawah keluaran terpotong.' },
        { text: 'Pada pengaturan awal justru ruang naik yang sempit: V_ce = 10,00 V, ruang naik hanya 2,00 V, ruang turun 9,80 V.' },
        { text: 'Namun ruang naik sama dengan I_c R_c, sedangkan amplitudo keluaran sama dengan I_c R_c × v_in / V_T. Karena v_in di simulasi ini (paling besar 20 mV) selalu lebih kecil dari V_T, keluaran di sini hanya bisa terpotong di sisi bawah, menuju jenuh.' },
        { text: 'Titik kerja di sekitar tengah garis beban memberi ruang yang hampir sama ke dua arah. Contohnya I_c = 4,0 mA dan R_c = 1,5 kΩ: V_ce = 6,00 V, ruang naik 6,00 V, ruang turun 5,80 V, dan A_v = −232.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Kiri atas: rangkaian dengan sumber sinyal (dan bias) di basis serta keluaran v_out di kolektor. Kanan atas: garis beban 12 V dengan titik kerja kuning; garis oranye tebal menunjukkan seberapa jauh titik kerja bergeser di sepanjang garis beban selama satu periode sinyal.',
        'Bawah: gelombang masukan biru (dalam milivolt) dan keluaran oranye (perubahan V_ce di sekitar nilai biasnya), digambar sejajar dalam waktu yang sama. Perhatikan bahwa puncak masukan bertemu lembah keluaran. Bila keluaran terpotong, gelombang ideal tanpa batas tampak sebagai garis abu-abu putus-putus, dan batasnya sebagai garis merah.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (2,0 mA, 1,0 kΩ, 5 mV), hitung g_m, A_v, dan amplitudo keluaran dengan tangan. Cocokkan dengan layar (77,4 mS, −77,4, 387 mV).',
    'Ganti R_c dari 1,0 kΩ ke 2,0 kΩ dengan I_c = 2,0 mA. Bagaimana A_v dan amplitudo keluaran berubah? (−155 dan 774 mV)',
    'Atur I_c = 1,0 mA dan R_c = 1,0 kΩ. Periksa bahwa A_v = −I_c R_c / V_T = −1,00 V / 25,85 mV = −38,7.',
    'Atur I_c = 5,0 mA dan R_c = 2,0 kΩ, lalu naikkan v_in dari 4 mV ke 5 mV. Mengapa keluaran mulai terpotong, dan di sisi mana?',
    'Pada pengaturan awal, naikkan v_in ke 11 mV. Mengapa layar memberi peringatan walaupun keluaran belum terpotong?',
    'Atur I_c = 4,0 mA dan R_c = 1,5 kΩ. Bandingkan ruang naik dan ruang turun (6,00 V dan 5,80 V). Mengapa titik kerja ini cocok untuk ayunan keluaran yang besar?',
  ],
};

const manifest: ModuleManifest = {
  id: 'transistor',
  title: 'Transistor: Saklar dan Penguat',
  summary: 'Lihat bagaimana arus basis kecil mengatur arus kolektor transistor NPN, kenali daerah mati, aktif, dan jenuh pada garis beban, nyalakan lampu dengan transistor sebagai saklar, dan perkuat sinyal kecil yang keluar terbalik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
