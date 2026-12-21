import type { LevelConfig, ModuleManifest } from '@/core/types';

// Relative motion module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Galilean velocity addition only (speeds far below the speed of light); uniform
// river and current; rain at a steady (terminal) falling speed. Numbers in the lessons come from
// core/physics/relative-motion.ts. All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/line'),
  sliders: [
    { id: 'speedA', label: 'Laju A (vA, ke kanan)', kind: 'range', unit: 'm/s', min: 0, max: 30, step: 1, default: 20 },
    { id: 'speedB', label: 'Kecepatan B (vB, negatif = berlawanan arah)', kind: 'range', unit: 'm/s', min: -30, max: 30, step: 1, default: 10 },
  ],
  lesson: [
    {
      heading: 'Gerak bergantung pada siapa yang melihat',
      body: [
        'Bayangkan kamu duduk di kereta yang melaju. Bagi penumpang di sebelahmu, kamu diam. Bagi orang di peron, kamu bergerak cepat. Keduanya benar: gerak selalu diukur terhadap sesuatu, yang disebut kerangka acuan.',
        'Biasanya kita memakai tanah sebagai kerangka acuan. Tetapi kadang lebih mudah memandang dari benda yang bergerak, misalnya dari mobil yang sedang kita kejar. Kecepatan yang diukur dari benda lain disebut kecepatan relatif.',
      ],
    },
    {
      heading: 'Kecepatan relatif di satu garis',
      body: [
        'Di simulasi ini dua mobil berada di jalan lurus. Arah ke kanan diberi tanda positif. Mobil A melaju ke kanan atau diam, dengan laju vA. Mobil B bisa ke kanan (kecepatan positif) atau ke kiri, menuju A (kecepatan negatif). Laju adalah besar kecepatan tanpa arah; kecepatan memuat arah, di sini lewat tandanya.',
        'Kecepatan A dilihat dari B adalah kecepatan A dikurangi kecepatan B. Dilihat dari B, B sendiri diam, dan A mendekat atau menjauh dengan kecepatan vAB.',
      ],
      formulas: ['v<sub>AB</sub> = v<sub>A</sub> − v<sub>B</sub>'],
    },
    {
      heading: 'Waktu sampai bertemu',
      body: [
        'A mula-mula 100 m di belakang B. Bila vAB positif, jarak itu berkurang sebesar vAB setiap detik, jadi waktu sampai bertemu cukup dihitung di kerangka B, seolah-olah B diam.',
      ],
      formulas: ['t = jarak / v<sub>AB</sub> (hanya bila v<sub>AB</sub> > 0)'],
    },
    {
      heading: 'Contoh: menyusul',
      body: ['Pengaturan awal: A melaju 20 m/s, B melaju 10 m/s searah.'],
      steps: [
        { text: 'Kecepatan relatif:', formula: 'v<sub>AB</sub> = 20 − 10 = 10 m/s' },
        { text: 'Waktu sampai A menyusul B:', formula: 't = 100 / 10 = 10,0 s' },
        { text: 'Dilihat dari tanah, dalam 10,0 s itu A menempuh 20 × 10,0 = 200 m, sedangkan B menempuh 100 m. Selisihnya tepat 100 m, jarak awal mereka.' },
      ],
    },
    {
      heading: 'Contoh: berpapasan',
      body: ['Sekarang B datang dari depan dengan kecepatan −10 m/s (laju 10 m/s ke kiri).'],
      steps: [
        { text: 'Kecepatan relatif:', formula: 'v<sub>AB</sub> = 20 − (−10) = 30 m/s' },
        { text: 'Waktu sampai berpapasan:', formula: 't = 100 / 30 = 3,33 s' },
        { text: 'Laju keduanya saling menambah, jadi mereka bertemu jauh lebih cepat. Saat itu A sudah menempuh 66,7 m dari posisi awalnya.' },
      ],
    },
    {
      heading: 'Kapan A tidak pernah menyusul?',
      body: [
        'Bila A melaju 10 m/s dan B 20 m/s searah, vAB = 10 − 20 = −10 m/s. Tanda negatif berarti jarak bertambah 10 m setiap detik: A tidak menyusul B. Bila vAB = 0, jaraknya tetap 100 m.',
      ],
    },
    {
      heading: 'Batas rumus ini',
      body: [
        'Rumus pengurangan kecepatan ini disebut penjumlahan kecepatan Galileo. Untuk mobil, kereta, perahu, dan pesawat hasilnya sangat tepat. Untuk laju yang mendekati laju cahaya, rumus ini tidak lagi berlaku; itu dibahas di modul Relativitas Khusus.',
      ],
    },
  ],
  tryThis: [
    'Atur A 30 m/s dan B 0 m/s (diam). Berapa lama A sampai di B? (Jawab: 3,33 s.)',
    'Atur A 25 m/s dan B 20 m/s. Berapa vAB dan berapa lama A menyusul? Berapa meter A menempuh jalan sampai saat itu? (Jawab: 5 m/s, 20,0 s, 500 m.)',
    'Atur A 30 m/s dan B −30 m/s. Berapa vAB dan waktu berpapasan? (Jawab: 60 m/s dan 1,67 s.)',
    'Atur A dan B sama-sama 15 m/s. Apa yang terjadi pada jaraknya, dan mengapa?',
    'Atur A 0 m/s dan B −20 m/s. Siapa yang bergerak, dan berapa lama sampai mereka bertemu? (Jawab: hanya B, 5,00 s.)',
    'Bandingkan panah A pada panel atas dan panel bawah untuk A 20 m/s dan B 10 m/s. Mengapa panjangnya berbeda?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/river'),
  sliders: [
    { id: 'boat', label: 'Laju perahu terhadap air (u)', kind: 'range', unit: 'm/s', min: 1, max: 5, step: 0.5, default: 3 },
    { id: 'river', label: 'Laju arus (w)', kind: 'range', unit: 'm/s', min: 0, max: 4, step: 0.5, default: 2 },
    { id: 'heading', label: 'Sudut haluan ke arah hulu (θ)', kind: 'range', unit: '°', min: 0, max: 80, step: 5, default: 0 },
  ],
  lesson: [
    {
      heading: 'Tiga kecepatan pada perahu',
      body: [
        'Sebuah perahu menyeberangi sungai selebar 60 m. Mesinnya mendorong perahu dengan laju u terhadap air, ke arah haluannya. Tetapi airnya sendiri mengalir ke hilir dengan laju w terhadap tanah. Orang di tepi sungai melihat gabungan keduanya.',
        'Jadi ada tiga kecepatan: kecepatan perahu terhadap air (u), kecepatan air terhadap tanah (w), dan kecepatan perahu terhadap tanah (v). Ketiganya vektor: punya besar dan arah. Kecepatan terhadap tanah adalah jumlah vektor dua yang lain.',
      ],
      formulas: ['<b>v</b> = <b>u</b> + <b>w</b>'],
    },
    {
      heading: 'Menguraikan ke dua arah',
      body: [
        'Sudut haluan θ diukur dari arah tegak lurus tepi, positif bila haluan diarahkan ke hulu (melawan arus). Kecepatan terhadap tanah diuraikan menjadi komponen yang menyeberang dan komponen sepanjang sungai.',
        'Hanya komponen menyeberang yang membawa perahu ke tepi seberang, jadi waktu menyeberang bergantung pada komponen itu saja. Selama waktu itu, komponen sepanjang sungai menggeser perahu ke hilir (atau ke hulu bila negatif). Pergeseran ini disebut hanyutan.',
      ],
      formulas: [
        'v<sub>seberang</sub> = u cos θ',
        'v<sub>sungai</sub> = w − u sin θ',
        't = lebar / (u cos θ)',
        'hanyutan = v<sub>sungai</sub> × t',
      ],
    },
    {
      heading: 'Contoh: haluan lurus ke seberang',
      body: ['Pengaturan awal: u = 3,0 m/s, w = 2,0 m/s, θ = 0°.'],
      steps: [
        { text: 'Komponen kecepatan terhadap tanah:', formula: 'v<sub>seberang</sub> = 3,0 × cos 0° = 3,00 m/s; v<sub>sungai</sub> = 2,0 − 0 = 2,00 m/s' },
        { text: 'Laju terhadap tanah:', formula: '|v| = √(3,00² + 2,00²) = 3,61 m/s' },
        { text: 'Waktu menyeberang:', formula: 't = 60 / 3,00 = 20,0 s' },
        { text: 'Hanyutan:', formula: 'hanyutan = 2,00 × 20,0 = 40,0 m ke hilir' },
        { text: 'Perahu menghadap lurus ke seberang, tetapi mendarat 40,0 m di hilir titik di depannya.' },
      ],
    },
    {
      heading: 'Haluan tanpa hanyutan',
      body: [
        'Agar perahu mendarat tepat di seberang, komponen sepanjang sungai harus nol: komponen kecepatan perahu ke hulu (u sin θ) harus sama dengan arus w. Ini hanya mungkin bila perahu lebih cepat dari arus (u > w); bila u ≤ w, berapa pun sudutnya perahu tetap hanyut ke hilir.',
      ],
      formulas: ['sin θ<sub>0</sub> = w / u'],
      steps: [
        { text: 'Untuk u = 3,0 m/s dan w = 2,0 m/s:', formula: 'θ<sub>0</sub> = arcsin(2,0 / 3,0) = 41,8°' },
        { text: 'Pada sudut itu laju terhadap tanah 2,24 m/s (semuanya menyeberang) dan waktunya 26,8 s, lebih lama daripada 20,0 s pada θ = 0°.' },
        { text: 'Penggeser sudut melangkah 5°, jadi 41,8° tidak bisa dipilih tepat. Pada θ = 40° perahu masih hanyut 1,87 m ke hilir; pada θ = 45° ia sudah bergeser 3,43 m ke hulu.' },
        { text: 'Pada u = 4,0 m/s dan w = 2,0 m/s, θ₀ = 30° tepat, dan hanyutannya 0 m.' },
      ],
    },
    {
      heading: 'Tercepat atau terpendek?',
      body: [
        'Waktu menyeberang paling singkat bila haluan lurus ke seberang (θ = 0°), karena seluruh laju u dipakai untuk menyeberang, dan arus tidak mengubah waktunya sama sekali. Lintasan terpendek (tanpa hanyutan, bila u > w) didapat dengan mengarahkan haluan ke hulu sebesar θ₀, tetapi penyeberangannya lebih lama. Sungai dianggap memiliki lebar dan arus yang seragam di seluruh bagian.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (u 3,0 m/s, w 2,0 m/s, θ 0°), berapa jauh perahu hanyut? (Jawab: 40,0 m ke hilir.)',
    'Tetap u 3,0 dan w 2,0 m/s. Coba θ 40° lalu 45°. Ke mana perahu bergeser pada masing-masing? (Jawab: 1,87 m ke hilir dan 3,43 m ke hulu.)',
    'Atur u 4,0 m/s dan w 2,0 m/s. Cari sudut yang membuat perahu mendarat tepat di seberang. Berapa waktunya? (Jawab: 30°, 17,3 s.)',
    'Atur u 2,0 m/s dan w 3,0 m/s. Mengapa tidak ada sudut tanpa hanyutan? Berapa hanyutan pada θ 0°? (Jawab: 90,0 m ke hilir.)',
    'Pada u 3,0 m/s dan θ 0°, ubah w dari 0 ke 4,0 m/s. Apakah waktu menyeberang berubah? Apa yang berubah?',
    'Atur u 5,0 m/s, w 0, dan θ 80°. Mengapa perahu mendarat jauh di hulu, dan berapa lama penyeberangannya? (Jawab: 340 m ke hulu, 69,1 s.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/rain'),
  sliders: [
    { id: 'car', label: 'Laju mobil', kind: 'range', unit: 'm/s', min: 0, max: 30, step: 1, default: 15 },
    { id: 'rain', label: 'Laju jatuh hujan', kind: 'range', unit: 'm/s', min: 4, max: 10, step: 1, default: 8 },
    { id: 'wind', label: 'Angin searah gerak mobil (negatif = berlawanan)', kind: 'range', unit: 'm/s', min: -5, max: 5, step: 1, default: 0 },
  ],
  lesson: [
    {
      heading: 'Hujan yang tampak miring',
      body: [
        'Saat hujan turun tegak dan kamu naik mobil, butiran hujan di kaca samping tampak miring, seolah datang dari depan. Hujannya tidak berubah; yang berubah adalah kerangka acuanmu. Di sini kita memakai kerangka mobil: mobil dianggap diam, dan tanah serta hujan bergerak terhadapnya.',
      ],
    },
    {
      heading: 'Kecepatan hujan terhadap mobil',
      body: [
        'Kecepatan hujan terhadap mobil adalah kecepatan hujan terhadap tanah dikurangi kecepatan mobil terhadap tanah, sebagai vektor. Ambil sumbu x searah gerak mobil dan sumbu y ke atas. Terhadap tanah, hujan bergerak mendatar mengikuti angin dan turun dengan laju jatuhnya. Mobil hanya bergerak mendatar.',
        'Komponen tegaknya tidak berubah: hujan tetap turun dengan laju yang sama. Yang berubah hanya komponen mendatar, sehingga arah hujan tampak miring dan lajunya terhadap mobil lebih besar atau lebih kecil.',
      ],
      formulas: [
        '<b>v</b><sub>hujan terhadap mobil</sub> = <b>v</b><sub>hujan</sub> − <b>v</b><sub>mobil</sub> = (angin − mobil, −hujan)',
        'laju = √((angin − mobil)² + hujan²)',
        'tan α = |angin − mobil| / hujan',
      ],
    },
    {
      heading: 'Contoh: angin tenang',
      body: ['Pengaturan awal: mobil 15 m/s, hujan jatuh 8 m/s, tanpa angin.'],
      steps: [
        { text: 'Komponen kecepatan hujan terhadap mobil:', formula: '(0 − 15, −8) = (−15, −8) m/s' },
        { text: 'Laju hujan terhadap mobil:', formula: '√(15² + 8²) = √289 = 17,0 m/s' },
        { text: 'Sudut dari vertikal:', formula: 'α = arctan(15 / 8) = 61,9°' },
        { text: 'Komponen mendatarnya negatif (ke belakang mobil), jadi dari dalam mobil hujan tampak datang dari depan, miring 61,9° dari vertikal. Dari tanah, hujan yang sama jatuh tegak dengan laju 8,00 m/s.' },
      ],
    },
    {
      heading: 'Pengaruh angin',
      body: [
        'Angin searah gerak mobil membuat hujan ikut bergerak ke depan, sehingga selisihnya dengan mobil mengecil. Angin berlawanan arah menambah selisih itu.',
      ],
      steps: [
        { text: 'Mobil 15 m/s, hujan 8 m/s, angin 5 m/s searah:', formula: '(5 − 15, −8) = (−10, −8) m/s; laju 12,8 m/s; α = 51,3°' },
        { text: 'Mobil 15 m/s, hujan 8 m/s, angin 5 m/s berlawanan (−5):', formula: '(−5 − 15, −8) = (−20, −8) m/s; laju 21,5 m/s; α = 68,2°' },
        { text: 'Bila laju mobil sama dengan angin searah (misalnya keduanya 5 m/s), komponen mendatarnya nol: dari dalam mobil hujan tampak jatuh tegak dengan laju 8,00 m/s.' },
        { text: 'Bila mobil lebih lambat dari angin searah, hujan tampak datang dari belakang. Contohnya mobil diam dan angin 5 m/s: dilihat dari tanah maupun dari mobil yang diam, hujan miring 32,0° dari vertikal, datang dari belakang, dengan laju 9,43 m/s.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Hujan dianggap jatuh dengan laju tetap (laju terminal, setelah gaya hambat udara mengimbangi beratnya) dan angin dianggap hanya mendatar dan seragam. Laju jatuh hujan di simulasi dipilih 4 sampai 10 m/s sebagai kisaran contoh, bukan data ukur; nilai teratasnya bisa melebihi laju jatuh hujan yang nyata. Penjumlahan kecepatan Galileo ini berlaku untuk laju yang jauh di bawah laju cahaya.',
      ],
    },
  ],
  tryThis: [
    'Atur mobil 0 m/s dan angin 0. Ke mana arah hujan di kedua panel, dan berapa lajunya terhadap mobil? (Jawab: tegak, sama dengan laju jatuhnya, misalnya 8,00 m/s.)',
    'Atur angin 3 m/s. Berapa laju mobil yang membuat hujan tampak jatuh tegak dari dalam mobil? (Jawab: 3 m/s.)',
    'Bandingkan sudut hujan untuk mobil 10 m/s dan 20 m/s (hujan 8 m/s, angin 0). (Jawab: 51,3° dan 68,2° dari vertikal, datang dari depan.)',
    'Atur mobil 30 m/s, hujan 4 m/s, angin −5 m/s. Berapa sudut dan laju hujan terhadap mobil? (Jawab: 83,5° dan 35,2 m/s.)',
    'Atur mobil 2 m/s, hujan 8 m/s, angin 5 m/s. Dari mana hujan tampak datang? (Jawab: dari belakang, 20,6° dari vertikal, laju 8,54 m/s.)',
    'Ubah laju mobil dan amati komponen tegak hujan terhadap mobil di layar. Mengapa nilainya tidak berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'relative-motion',
  title: 'Gerak Relatif',
  summary:
    'Kecepatan relatif dua kendaraan di satu garis, perahu yang menyeberangi sungai berarus, dan hujan yang tampak miring dari dalam mobil (penjumlahan kecepatan Galileo).',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
