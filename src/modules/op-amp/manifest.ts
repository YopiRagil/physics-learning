import type { LevelConfig, ModuleManifest } from '@/core/types';

// Op-amp module manifest (operational amplifier with negative feedback). Learner-facing text is a DRAFT: `reviewed` stays
// false per level until a physics reviewer has checked the physics and the wording. Model: ideal op-amp (infinite open-loop
// gain, no input current, virtual short) with the output limited to +/- 10.5 V (rails +/- 12 V), and a single-pole response
// with a gain-bandwidth product of 1 MHz on the Lanjut level. These limits are illustrative values, not a specific part.
// Every number in the lessons comes from core/physics/op-amp.ts and matches what the scenes show.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/inverting'),
  animated: false,
  play: 'voltage',
  sliders: [
    { id: 'feedback', label: 'Resistor umpan balik (R_f)', kind: 'range', unit: 'kΩ', min: 1, max: 100, step: 1, default: 20 },
    { id: 'input', label: 'Resistor masukan (R_in)', kind: 'range', unit: 'kΩ', min: 1, max: 20, step: 1, default: 10 },
    { id: 'voltage', label: 'Tegangan masukan (V_in)', kind: 'range', unit: 'V', min: -2, max: 2, step: 0.1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Apa itu op-amp?',
      body: [
        'Penguat operasional (op-amp) adalah komponen penguat dengan dua kaki masukan dan satu kaki keluaran. Kaki bertanda − disebut masukan membalik, kaki bertanda + disebut masukan tak membalik.',
        'Op-amp memperkuat selisih tegangan antara kedua masukannya dengan penguatan yang sangat besar, pada op-amp serbaguna sering lebih dari seratus ribu kali. Op-amp juga butuh catu daya; di simulasi catunya ±12 V (rel +12 V dan −12 V), sebuah nilai ilustratif.',
        'Penguatan sebesar itu sulit dipakai langsung. Karena itu sebagian keluaran dikembalikan ke kaki − lewat resistor. Cara ini disebut umpan balik negatif, dan dengan umpan balik negatif penguatan rangkaian hanya ditentukan oleh resistor-resistornya.',
      ],
    },
    {
      heading: 'Model ideal: dua aturan',
      body: [
        'Simulasi memakai model op-amp ideal. Aturan pertama: tidak ada arus yang masuk ke kedua kaki masukan.',
        'Aturan kedua: dengan umpan balik negatif, keluaran menyesuaikan diri sampai tegangan kaki − sama dengan tegangan kaki +. Kedua kaki seolah tersambung tanpa benar-benar tersambung, sehingga disebut hubung singkat maya.',
        'Pada penguat membalik, kaki + dihubungkan ke bumi (0 V). Menurut aturan kedua, kaki − juga bertegangan 0 V walaupun tidak tersambung ke bumi. Titik ini disebut bumi maya (ditandai ungu di gambar).',
      ],
    },
    {
      heading: 'Penguatan penguat membalik',
      body: [
        'Karena kaki − bertegangan 0 V, seluruh tegangan masukan berada pada R_in, sehingga arus yang lewat R_in adalah V_in dibagi R_in. Arus itu tidak bisa masuk ke op-amp (aturan pertama), jadi seluruhnya mengalir terus lewat R_f menuju keluaran.',
        'Tegangan keluaran sama dengan 0 V dikurangi tegangan pada R_f. Hasilnya, penguatan hanya bergantung pada perbandingan kedua resistor.',
      ],
      formulas: ['I = V<sub>in</sub> / R<sub>in</sub>', 'V<sub>out</sub> = 0 − I R<sub>f</sub> = −(R<sub>f</sub> / R<sub>in</sub>) V<sub>in</sub>', 'A = V<sub>out</sub> / V<sub>in</sub> = −R<sub>f</sub> / R<sub>in</sub>'],
      steps: [
        { text: 'Pengaturan awal, R_f = 20 kΩ, R_in = 10 kΩ, V_in = 1,0 V:', formula: 'I = 1,00 V / 10 kΩ = 100 μA' },
        { text: 'Tegangan keluaran:', formula: 'V<sub>out</sub> = −100 μA × 20 kΩ = −2,00 V' },
        { text: 'Penguatannya:', formula: 'A = −20 kΩ / 10 kΩ = −2,00' },
        { text: 'Keluaran dua kali lebih besar daripada masukan, dengan tanda berlawanan.' },
      ],
    },
    {
      heading: 'Tanda minus: keluaran terbalik',
      body: [
        'Tanda minus pada A berarti keluaran selalu berlawanan tanda dengan masukan. Masukan positif menghasilkan keluaran negatif, dan sebaliknya. Itulah sebabnya rangkaian ini disebut penguat membalik.',
        'Bila R_f = R_in, penguatannya −1: keluaran sama besar dengan masukan tetapi terbalik. Bila R_f lebih kecil dari R_in, besar keluaran malah lebih kecil daripada masukan.',
      ],
      steps: [
        { text: 'Dengan resistor awal dan V_in = −1,0 V:', formula: 'V<sub>out</sub> = −2,00 × (−1,00 V) = +2,00 V,  I = −1,00 V / 10 kΩ = −100 μA' },
        { text: 'Arus bertanda minus berarti arus mengalir dari keluaran ke arah sumber, berlawanan dengan panah pada pengaturan awal.' },
      ],
    },
    {
      heading: 'Batas keluaran (saturasi)',
      body: [
        'Keluaran op-amp tidak bisa melewati tegangan catunya. Di simulasi keluaran berhenti 1,5 V di bawah rel, yaitu di +10,5 V dan −10,5 V. Angka ini ilustratif: jarak ke rel berbeda-beda antarjenis op-amp, dan ada op-amp yang keluarannya bisa hampir mencapai rel.',
        'Bila rumus meminta keluaran di luar batas itu, keluaran tertahan di batas. Keadaan ini disebut terpotong atau saturasi. Saat itu op-amp tidak lagi mampu menyamakan kedua kaki masukannya, jadi bumi maya hilang dan rumus I = V_in / R_in tidak berlaku lagi.',
        'Arus tetap mengalir. Karena tidak ada arus yang masuk ke op-amp, R_in dan R_f menjadi pembagi tegangan biasa antara V_in dan keluaran yang tertahan. Tegangan kaki −, ditulis V(−), tidak lagi 0 V.',
      ],
      steps: [
        { text: 'Atur R_f = 100 kΩ, R_in = 1 kΩ, V_in = 2,0 V:', formula: 'A = −100,  A V<sub>in</sub> = −200,00 V' },
        { text: 'Keluaran tidak bisa sampai −200 V, jadi tertahan di −10,50 V.' },
        { text: 'Arus lewat R_in dan R_f:', formula: 'I = (V<sub>in</sub> − V<sub>out</sub>) / (R<sub>in</sub> + R<sub>f</sub>) = (2,00 V + 10,50 V) / 101 kΩ = 124 μA' },
        { text: 'Tegangan kaki −:', formula: 'V(−) = V<sub>in</sub> − I R<sub>in</sub> = 2,00 V − 124 μA × 1 kΩ = +1,88 V' },
        { text: 'Jadi V(−) jauh dari 0 V: bumi maya memang hilang.' },
        { text: 'Dengan penguatan −100, masukan terbesar yang belum terpotong:', formula: '10,5 V / 100 = 0,105 V' },
        { text: 'Pada penggeser, V_in = 0,1 V memberi −10,00 V, sedangkan 0,2 V sudah terpotong (rumus meminta −20,00 V).' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Di atas ada rangkaiannya: sumber V_in di kiri, resistor R_in, titik bumi maya ungu di kaki −, resistor umpan balik R_f di atas op-amp, dan kaki + yang dihubungkan ke bumi. Panah kuning menunjukkan arah arus I lewat R_in dan R_f. Bila keluaran terpotong, titik di kaki − berubah merah dan tegangannya V(−) ditulis di sampingnya.',
        'Di bawah ada garis tegangan dari −12 V sampai +12 V. Titik biru adalah V_in, titik oranye adalah V_out, dan pita merah di kedua ujung adalah tegangan yang tidak bisa dicapai keluaran. Bila keluaran terpotong, lingkaran atau panah abu-abu menunjukkan nilai yang diminta rumus.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (20 kΩ, 10 kΩ, 1,0 V), hitung I dan V_out dengan tangan, lalu cocokkan dengan layar (100 μA dan −2,00 V).',
    'Ganti R_f ke 50 kΩ. Berapa penguatan dan keluarannya? (−5,00 dan −5,00 V)',
    'Kembali ke pengaturan awal, lalu atur V_in = −1,0 V. Berapa V_out dan I? (+2,00 V dan −100 μA) Ke mana panah arus sekarang?',
    'Atur R_f = 10 kΩ, R_in = 10 kΩ, dan V_in = 1,5 V. Mengapa keluarannya −1,50 V?',
    'Atur R_f = 100 kΩ dan R_in = 10 kΩ. Bandingkan V_in = 1,0 V (−10,00 V) dengan V_in = 1,1 V. Mengapa keluaran 1,1 V hanya −10,50 V, bukan −11,00 V?',
    'Atur R_f = 100 kΩ, R_in = 1 kΩ, dan V_in = 2,0 V. Berapa I dan V(−)? (124 μA dan +1,88 V) Mengapa titik di kaki − berubah merah?',
    'Atur R_f = 1 kΩ, R_in = 20 kΩ, dan V_in = 2,0 V. Berapa penguatannya? (−0,050) Apakah penguat membalik bisa memperkecil tegangan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/noninverting'),
  animated: false,
  play: 'input',
  sliders: [
    { id: 'feedback', label: 'Resistor umpan balik (R_f), R_g = 10 kΩ tetap', kind: 'range', unit: 'kΩ', min: 0, max: 90, step: 10, default: 20 },
    { id: 'input', label: 'Tegangan masukan (V_in)', kind: 'range', unit: 'V', min: -5, max: 5, step: 0.1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Penguat tak membalik',
      body: [
        'Pada rangkaian ini tegangan masukan V_in langsung masuk ke kaki +. Keluaran dikembalikan ke kaki − lewat pembagi tegangan: R_f dari keluaran ke kaki −, lalu R_g = 10 kΩ dari kaki − ke bumi.',
        'Aturan model ideal sama seperti di tingkat Dasar. Karena hubung singkat maya, kaki − ikut bertegangan V_in. Tegangan pada R_g adalah V_in, sehingga arusnya V_in / R_g. Arus itu tidak masuk ke op-amp, jadi arus yang sama lewat R_f.',
        'Tegangan keluaran sama dengan tegangan di kaki − ditambah tegangan pada R_f.',
      ],
      formulas: ['V<sub>out</sub> = V<sub>in</sub> + (V<sub>in</sub> / R<sub>g</sub>) R<sub>f</sub> = (1 + R<sub>f</sub> / R<sub>g</sub>) V<sub>in</sub>', 'A = 1 + R<sub>f</sub> / R<sub>g</sub>'],
      steps: [
        { text: 'Pengaturan awal, R_f = 20 kΩ:', formula: 'A = 1 + 20 kΩ / 10 kΩ = 3,00' },
        { text: 'Dengan V_in = 1,0 V:', formula: 'V<sub>out</sub> = 3,00 × 1,00 V = 3,00 V' },
        { text: 'Keluaran searah dengan masukan (tidak terbalik), dan penguatannya tidak pernah kurang dari 1.' },
      ],
    },
    {
      heading: 'Pengikut tegangan',
      body: [
        'Bila R_f = 0, keluaran tersambung langsung ke kaki −. Penguatannya menjadi 1: keluaran mengikuti masukan persis, sehingga rangkaian ini disebut pengikut tegangan.',
        'Walaupun tidak memperbesar tegangan, pengikut tegangan berguna sebagai penyangga. Dalam model ideal, rangkaian ini tidak menarik arus dari sumber V_in, tetapi keluarannya bisa memberi arus ke rangkaian berikutnya.',
      ],
      formulas: ['A = 1 + 0 / R<sub>g</sub> = 1,  V<sub>out</sub> = V<sub>in</sub>'],
    },
    {
      heading: 'Grafik keluaran terhadap masukan',
      body: [
        'Grafik di kanan menggambarkan V_out untuk setiap V_in dari −5 V sampai +5 V. Selama tidak terpotong, grafik itu garis lurus yang melewati titik nol dengan kemiringan A.',
        'Keluaran tetap tidak bisa melewati ±10,5 V (nilai ilustratif, seperti di tingkat Dasar). Di batas itu garis menjadi datar: keluaran terpotong atau saturasi. Masukan terbesar yang belum terpotong adalah 10,5 V dibagi A.',
      ],
      formulas: ['V<sub>in,batas</sub> = 10,5 V / A'],
      steps: [
        { text: 'Untuk A = 3,00:', formula: 'V<sub>in,batas</sub> = 10,5 V / 3,00 = 3,50 V' },
        { text: 'V_in = 3,5 V memberi tepat 10,50 V. V_in = 3,6 V meminta 10,80 V, tetapi keluaran tertahan di 10,50 V.' },
        { text: 'Untuk R_f = 90 kΩ, A = 10,0 dan batasnya hanya 1,05 V. Makin besar penguatan, makin kecil masukan yang sudah membuat keluaran terpotong.' },
      ],
    },
    {
      heading: 'Mengapa saturasi perlu diperhatikan',
      body: [
        'Sinyal yang naik turun, misalnya sinyal suara, akan terpotong datar di puncaknya bila penguatannya terlalu besar. Bentuk gelombangnya berubah, seperti pada penguat transistor di modul Transistor.',
        'Saat terpotong, op-amp juga tidak lagi menyamakan kedua kaki masukannya, jadi rumus A = 1 + R_f / R_g tidak lagi menentukan keluaran.',
      ],
    },
    {
      heading: 'Membaca gambar dan batas model',
      body: [
        'Kiri: rangkaian dengan sumber V_in di kaki + serta R_f dan R_g di kaki −, dan di bawahnya angka penguatan, keluaran yang diminta rumus, dan keluaran yang tercapai. Kanan: garis hijau adalah keluaran yang tercapai, garis abu-abu putus-putus adalah A V_in tanpa batas, dan garis merah putus-putus adalah batas ±10,5 V. Titik kuning adalah keadaan sekarang; bila terpotong, titiknya merah dan lingkaran atau panah abu-abu menunjukkan nilai yang diminta rumus.',
        'Model ideal mengabaikan penguatan terbuka yang terbatas dan arus masukan yang sangat kecil pada op-amp nyata. Batas keluaran nyata juga bergantung pada jenis op-amp dan beban yang dipasang. Op-amp nyata juga tidak memperkuat sinyal yang sangat cepat sebesar sinyal lambat; hal ini dibahas di tingkat Lanjut.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (R_f = 20 kΩ, V_in = 1,0 V), hitung A dan V_out dengan tangan, lalu cocokkan dengan layar (3,00 dan 3,00 V).',
    'Atur R_f = 0, lalu geser V_in dari −5,0 V sampai 5,0 V. Mengapa keluaran selalu sama dengan masukan dan tidak pernah terpotong?',
    'Dengan R_f = 20 kΩ, bandingkan V_in = 3,5 V dan 3,6 V. Pada nilai mana keluaran mulai terpotong? (3,6 V: diminta 10,80 V, tercapai 10,50 V)',
    'Atur R_f = 40 kΩ. Berapa A? (5,00) Berapa V_in terbesar yang belum terpotong? (10,5 V / 5,00 = 2,10 V)',
    'Atur R_f = 90 kΩ dan V_in = −1,1 V. Berapa keluaran yang diminta dan yang tercapai? (−11,00 V dan −10,50 V)',
    'Atur R_f = 90 kΩ dan V_in = −5,0 V. Rumus meminta −50,00 V. Di mana titik merah berada pada grafik, dan ke mana panah abu-abu menunjuk?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bandwidth'),
  animated: false,
  play: 'frequency',
  sliders: [
    { id: 'feedback', label: 'Resistor umpan balik (R_f), R_g = 1 kΩ tetap', kind: 'range', unit: 'kΩ', min: 1, max: 100, step: 1, default: 9 },
    { id: 'frequency', label: 'Frekuensi sinyal (f)', kind: 'range', unit: 'kHz', min: 1, max: 1000, step: 1, default: 50 },
  ],
  lesson: [
    {
      heading: 'Penguatan yang turun di frekuensi tinggi',
      body: [
        'Model ideal menganggap penguatan terbuka op-amp tak hingga untuk sinyal secepat apa pun. Op-amp nyata tidak begitu: makin tinggi frekuensi sinyal, makin kecil penguatan terbukanya.',
        'Pada banyak op-amp serbaguna, di atas frekuensi yang cukup rendah penguatan terbuka turun kira-kira sebanding dengan 1/f. Akibatnya hasil kali penguatan dan frekuensi hampir tetap. Hasil kali ini disebut GBW (gain-bandwidth product). Simulasi memakai GBW = 1 MHz, nilai bulat ilustratif, bukan satu komponen tertentu.',
        'Rangkaiannya penguat tak membalik dari tingkat Menengah dengan R_g = 1 kΩ tetap, sehingga A = 1 + R_f / R_g. Sinyal masukan berupa gelombang sinus dengan amplitudo 0,1 V.',
      ],
    },
    {
      heading: 'Lebar pita: f_c = GBW / A',
      body: [
        'Dengan umpan balik, penguat bekerja dengan penguatan A yang tetap sampai frekuensi tertentu, lalu penguatannya mulai turun. Frekuensi itu disebut frekuensi sudut atau frekuensi −3 dB, f_c. Rentang dari frekuensi rendah sampai f_c disebut lebar pita.',
        'Karena hasil kali penguatan dan frekuensi tetap, lebar pita sama dengan GBW dibagi A. Penguatan besar dibayar dengan lebar pita yang sempit.',
      ],
      formulas: ['f<sub>c</sub> = GBW / A'],
      steps: [
        { text: 'Pengaturan awal, R_f = 9 kΩ:', formula: 'A = 1 + 9 kΩ / 1 kΩ = 10,0,  f<sub>c</sub> = 1 MHz / 10,0 = 100 kHz' },
        { text: 'Dengan R_f = 100 kΩ:', formula: 'A = 101,  f<sub>c</sub> = 1 MHz / 101 = 9,90 kHz' },
        { text: 'Penguatan sepuluh kali lebih besar membuat lebar pita kira-kira sepuluh kali lebih sempit.' },
      ],
    },
    {
      heading: 'Respons satu kutub',
      body: [
        'Simulasi memakai model sederhana yang disebut respons satu kutub. Penguatan pada frekuensi f dan keterlambatan fasenya dihitung dengan rumus di bawah.',
      ],
      formulas: ['|A(f)| = A / √(1 + (f / f<sub>c</sub>)²)', 'φ = arctan(f / f<sub>c</sub>)'],
      steps: [
        { text: 'Pengaturan awal, f = 50 kHz dan f_c = 100 kHz:', formula: 'f / f<sub>c</sub> = 0,500,  |A| = 10,0 / √1,25 = 8,94' },
        { text: 'Fase tertinggal dan amplitudo keluaran:', formula: 'φ = arctan 0,500 = 26,6°,  8,94 × 100 mV = 894 mV' },
        { text: 'Tepat pada f = f_c = 100 kHz:', formula: '|A| = 10,0 / √2 = 7,07,  φ = 45,0°' },
        { text: 'Jauh di bawah f_c penguatan hampir sama dengan A. Jauh di atas f_c penguatan mendekati GBW / f, dan fasenya mendekati 90°.' },
      ],
    },
    {
      heading: 'Desibel dan titik −3 dB',
      body: [
        'Penguatan sering ditulis dalam desibel (dB). Penguatan 10 sama dengan 20 dB, dan penguatan 100 sama dengan 40 dB.',
        'Pada f_c penguatan turun menjadi A / √2. Dalam desibel penurunan itu sekitar 3 dB (tepatnya 3,01 dB), karena itulah f_c disebut frekuensi −3 dB. Daya sinyal pada beban yang sama tinggal setengahnya.',
        'Sumbu frekuensi pada grafik memakai skala log: tiap garis tegak bernilai sepuluh kali garis sebelumnya. Jauh di atas f_c, kurva hijau mengikuti garis putus-putus GBW / f yang turun 20 dB setiap frekuensi naik sepuluh kali.',
      ],
      formulas: ['penguatan dalam dB = 20 log<sub>10</sub> |A|'],
      steps: [
        { text: 'Pengaturan awal:', formula: 'A = 10,0 → 20,0 dB,  |A(f<sub>c</sub>)| = 7,07 → 17,0 dB' },
        { text: 'Pada f = 300 kHz, tiga kali f_c, penguatan 3,16 (10,0 dB). Perkiraan GBW / f = 1 MHz / 300 kHz = 3,33 sudah cukup dekat.' },
      ],
    },
    {
      heading: 'Keluaran yang tertinggal',
      body: [
        'Gelombang bawah membandingkan masukan (biru) dan keluaran (oranye) dalam waktu yang sama. Garis abu-abu putus-putus adalah keluaran bila op-amp tidak punya batas lebar pita, yaitu A × 0,1 V tanpa keterlambatan.',
        'Garis tegak biru menandai puncak masukan, dan garis tegak oranye menandai puncak keluaran yang datang sesudahnya (bila keterlambatannya terlihat, yaitu paling sedikit 1°). Jarak keduanya adalah fase tertinggal. Dalam waktu, keterlambatannya sama dengan φ / 360° dikali periode sinyal.',
      ],
      steps: [
        { text: 'Pengaturan awal, f = 50 kHz:', formula: 'T = 1 / 50 kHz = 20 μs,  keterlambatan = 26,6° / 360° × 20 μs = 1,48 μs' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Respons satu kutub adalah penyederhanaan. Op-amp nyata punya lebih dari satu kutub, sehingga pada frekuensi tinggi penguatan dan fasenya bisa menyimpang dari rumus di atas. GBW juga berbeda-beda antarjenis op-amp.',
        'Laju perubahan keluaran (slew rate), yang membatasi sinyal besar pada frekuensi tinggi, tidak dimodelkan. Amplitudo keluaran di simulasi selalu kurang dari 10,1 V, masih di bawah batas keluaran 10,5 V, jadi tidak ada pemotongan di tingkat ini.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (R_f = 9 kΩ, f = 50 kHz), hitung f_c, |A|, fase tertinggal, dan amplitudo keluaran dengan tangan. Cocokkan dengan layar (100 kHz, 8,94, 26,6°, 894 mV).',
    'Atur f = 100 kHz. Periksa bahwa |A| = 7,07, yaitu 17,0 dB, dan fase tertinggal 45,0°.',
    'Atur R_f = 99 kΩ. Berapa A dan f_c? (100 dan 10,0 kHz) Lalu atur f = 10 kHz: berapa |A|? (70,7)',
    'Atur R_f = 19 kΩ. Periksa bahwa A × f_c = 20,0 × 50,0 kHz = 1 MHz, sama seperti 10,0 × 100 kHz pada pengaturan awal.',
    'Atur R_f = 1 kΩ dan f = 500 kHz. Berapa A, f_c, dan |A|? (2,00, 500 kHz, dan 1,41)',
    'Dengan R_f = 9 kΩ, atur f = 300 kHz. Berapa |A| dan fase tertinggalnya? (3,16 dan 71,6°)',
  ],
};

const manifest: ModuleManifest = {
  id: 'op-amp',
  title: 'Penguat Operasional (Op-Amp)',
  summary: 'Pelajari op-amp dengan umpan balik negatif: penguat membalik dengan bumi maya, penguat tak membalik dan pengikut tegangan yang terpotong di batas keluaran, serta lebar pita yang menyempit ketika penguatan diperbesar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
