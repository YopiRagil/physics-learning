import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Temperature scales module manifest: four scales side by side, a thermometer with its own scale calibrated at two fixed points, and
// the constant-volume gas thermometer with absolute zero. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Formulas come from core/physics/temperature-scales.ts (see
// docs/specs/2026-12-22-temperature-scales-design.md). Numbers in the lessons match the screen. All levels are static scenes.

const celsius: Slider = { id: 'celsius', label: 'Suhu (C)', kind: 'range', unit: '°C', min: -40, max: 120, step: 1, default: 25 };
const low: Slider = { id: 'low', label: 'Angka X saat es melebur', kind: 'range', unit: '°X', min: -20, max: 20, step: 5, default: -10 };
const high: Slider = { id: 'high', label: 'Angka X saat air mendidih', kind: 'range', unit: '°X', min: 80, max: 200, step: 10, default: 110 };
const calibrationCelsius: Slider = { id: 'celsius', label: 'Suhu (C)', kind: 'range', unit: '°C', min: -20, max: 120, step: 5, default: 40 };
const p0: Slider = { id: 'p0', label: 'Tekanan gas pada 0 °C (p₀)', kind: 'range', unit: 'kPa', min: 50, max: 150, step: 10, default: 100 };
const gasTemperature: Slider = { id: 'temperature', label: 'Suhu gas (T)', kind: 'range', unit: '°C', min: -250, max: 350, step: 10, default: 100 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/convert'),
  sliders: [celsius],
  lesson: [
    {
      heading: 'Suhu dan termometer',
      body: [
        'Suhu menyatakan seberapa panas atau dingin suatu benda. Tangan kita bisa merasakan panas dan dingin, tetapi tidak bisa memberi angka yang tepat. Karena itu kita memakai termometer.',
        'Termometer di layar berisi cairan di dalam tabung kaca sempit. Saat suhu naik, cairan memuai dan permukaannya naik. Saat suhu turun, permukaannya turun. Angka di samping tabung disebut skala.',
      ],
    },
    {
      heading: 'Dua titik tetap',
      body: [
        'Untuk membuat skala, kita perlu dua keadaan yang mudah diulang. Yang dipakai di sini adalah es yang sedang melebur dan air yang sedang mendidih pada tekanan atmosfer standar. Keduanya disebut titik tetap: titik es dan titik didih.',
        'Celsius memberi angka 0 dan 100 pada dua titik itu. Skala lain memberi angka yang berbeda, padahal suhunya sama.',
      ],
      formulas: [
        'Es melebur: 0 °C = 0 °R = 32 °F = 273,15 K',
        'Air mendidih: 100 °C = 80 °R = 212 °F = 373,15 K',
      ],
    },
    {
      heading: 'Mengubah Celsius ke skala lain',
      body: [
        'Dari titik es ke titik didih ada 100 langkah Celsius, 80 langkah Reamur, dan 180 langkah Fahrenheit. Dari sinilah angka 4/5 (80 : 100) dan 9/5 (180 : 100) berasal. Fahrenheit masih ditambah 32 karena titik esnya 32, bukan 0.',
      ],
      formulas: ['R = 4/5 × C', 'F = 9/5 × C + 32', 'K = C + 273,15'],
      steps: [
        { text: 'Contoh 25 °C ke Reamur:', formula: 'R = 4/5 × 25 = 20 °R' },
        { text: 'Ke Fahrenheit:', formula: 'F = 9/5 × 25 + 32 = 45 + 32 = 77 °F' },
        { text: 'Ke Kelvin:', formula: 'K = 25 + 273,15 = 298,15 K' },
        { text: 'Jadi 25 °C, 20 °R, 77 °F, dan 298,15 K adalah suhu yang sama.' },
      ],
    },
    {
      heading: 'Mengubah kembali ke Celsius',
      body: ['Kerjakan rumusnya dari belakang. Untuk Fahrenheit, kurangi 32 dulu, baru kalikan 5/9.'],
      formulas: ['C = 5/4 × R', 'C = 5/9 × (F − 32)', 'C = K − 273,15'],
      steps: [
        { text: 'Contoh 68 °F ke Celsius:', formula: 'C = 5/9 × (68 − 32) = 5/9 × 36 = 20 °C' },
        { text: 'Contoh 48 °R ke Celsius:', formula: 'C = 5/4 × 48 = 60 °C' },
      ],
    },
    {
      heading: 'Skala Kelvin: langkahnya sama dengan Celsius',
      body: [
        'Kelvin (K) adalah satuan suhu dalam Sistem Internasional (SI). Satu langkah kelvin sama besar dengan satu langkah Celsius. Yang berbeda hanya letak angka nolnya.',
        'Kelvin ditulis K saja, tanpa tanda derajat. Di sekolah, 273,15 sering dibulatkan menjadi 273.',
      ],
      steps: [
        { text: 'Suhu naik dari 20 °C ke 30 °C, yaitu naik 10 °C. Dalam kelvin:', formula: '303,15 K − 293,15 K = 10 K' },
        { text: 'Dalam Fahrenheit:', formula: '86 °F − 68 °F = 18 °F' },
        { text: 'Dalam Reamur:', formula: '24 °R − 16 °R = 8 °R' },
        { text: 'Untuk kenaikan suhu, 32 dan 273,15 tidak ikut dihitung karena saling menghilangkan.' },
      ],
    },
    {
      heading: 'Suhu dengan angka yang sama',
      body: ['Ada satu suhu saat Celsius dan Fahrenheit menunjukkan angka yang sama, yaitu −40.'],
      steps: [
        { text: 'Hitung −40 °C ke Fahrenheit:', formula: 'F = 9/5 × (−40) + 32 = −72 + 32 = −40 °F' },
        { text: 'Pada suhu lain, angka Celsius dan Fahrenheit selalu berbeda.' },
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (25 °C), baca angka di keempat termometer. Mana yang angkanya paling besar?',
    'Geser ke 0 °C, lalu ke 100 °C. Cocokkan angka keempat skala dengan dua garis kuning.',
    'Geser dari 50 °C ke 60 °C. Berapa kenaikannya dalam Fahrenheit? Berapa dalam kelvin?',
    'Cari suhu Celsius yang sama dengan 68 °F. Periksa dengan rumus.',
    'Hitung dulu 80 °C dalam Reamur, Fahrenheit, dan Kelvin. Lalu geser ke 80 °C untuk memeriksa jawabanmu.',
    'Geser ke suhu paling rendah. Skala mana yang menunjukkan angka yang sama?',
    'Pada suhu berapa Celsius dan Reamur menunjukkan angka yang sama?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'celsius',
  scene: () => import('./scenes/calibrate'),
  sliders: [low, high, calibrationCelsius],
  lesson: [
    {
      heading: 'Membuat skala sendiri',
      body: [
        'Bayangkan sebuah termometer yang tabungnya belum diberi angka. Celupkan ke es yang sedang melebur, lalu tandai tinggi cairannya. Kemudian tempatkan di air yang sedang mendidih pada tekanan atmosfer standar, lalu tandai lagi. Dua tanda itu adalah titik tetap.',
        'Kita bebas memberi angka pada kedua tanda, lalu membagi jarak di antaranya sama rata. Memberi angka seperti ini disebut kalibrasi. Skala buatan kita dinamai X, dan satuannya ditulis °X.',
      ],
    },
    {
      heading: 'Perbandingan yang selalu sama',
      body: [
        'Tinggi cairan tidak bergantung pada angka yang kita tulis. Bila cairan berada di 40 % jarak dari titik es ke titik didih, letaknya 40 % juga pada skala apa pun.',
        'Pada rumus berikut, tanda kecil "es" berarti angka X saat es melebur, dan "didih" berarti angka X saat air mendidih.',
      ],
      formulas: [
        '(X − X<sub>es</sub>) / (X<sub>didih</sub> − X<sub>es</sub>) = C / 100',
        'X = X<sub>es</sub> + (X<sub>didih</sub> − X<sub>es</sub>) × C / 100',
      ],
      steps: [
        { text: 'Pengaturan awal: X menunjukkan −10 saat es melebur dan 110 saat air mendidih. Jarak kedua titik tetap:', formula: '110 − (−10) = 120 °X' },
        { text: 'Pembacaan X pada 40 °C:', formula: 'X = −10 + 120 × 40/100 = −10 + 48 = 38 °X' },
        { text: 'Periksa perbandingannya:', formula: '(38 − (−10)) / 120 = 48/120 = 0,40 = 40/100' },
      ],
    },
    {
      heading: 'Dari X kembali ke Celsius',
      body: ['Rumus yang sama bisa dibalik untuk mencari suhu Celsius dari angka X.'],
      formulas: ['C = 100 × (X − X<sub>es</sub>) / (X<sub>didih</sub> − X<sub>es</sub>)'],
      steps: [
        { text: 'Termometer X yang sama menunjukkan 80 °X:', formula: 'C = 100 × (80 − (−10)) / 120 = 100 × 90/120 = 75 °C' },
        { text: 'Kesalahan yang sering terjadi adalah lupa mengurangi dengan angka di titik es. Angka 80 °X harus dihitung dari −10, bukan dari 0.' },
      ],
    },
    {
      heading: 'Besar satu derajat X',
      body: [
        'Makin banyak langkah di antara dua titik tetap, makin kecil satu langkahnya. Karena itu langkah 1 °X belum tentu sama besar dengan langkah 1 °C.',
        'Yang dibandingkan di sini adalah besar langkahnya, bukan suhu saat termometer menunjukkan 1 °X.',
      ],
      formulas: ['Langkah 1 °X = 100 / (X<sub>didih</sub> − X<sub>es</sub>) °C'],
      steps: [
        { text: 'Dengan −10 dan 110:', formula: 'Langkah 1 °X = 100/120 °C = 0,8333 °C' },
        { text: 'Dengan 20 dan 200:', formula: 'Langkah 1 °X = 100/180 °C = 0,5556 °C' },
        { text: 'Dengan −20 dan 80:', formula: 'Langkah 1 °X = 100/100 °C = 1,000 °C' },
        { text: 'Pada contoh terakhir langkahnya sama besar dengan Celsius, tetapi angkanya selalu 20 lebih kecil. Kelvin mirip dengan ini: langkahnya sama, angkanya bergeser 273,15.' },
      ],
    },
    {
      heading: 'Satu gagasan untuk semua skala',
      body: ['Rumus Reamur, Fahrenheit, dan Kelvin berasal dari perbandingan yang sama. Kita hanya mengganti angka di dua titik tetap.'],
      formulas: ['C/100 = R/80 = (F − 32)/180 = (K − 273,15)/100'],
      steps: [
        { text: 'Pada 40 °C, R = 32, F = 104, dan K = 313,15:', formula: '40/100 = 32/80 = 72/180 = 40/100 = 0,40' },
        { text: 'Skala X dengan 0 di titik es dan 80 di titik didih sama persis dengan skala Reamur.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Di sini cairan dianggap naik merata terhadap suhu. Pada termometer nyata pemuaian cairan dan kaca tidak tepat merata, jadi angka di antara dua titik tetap bisa sedikit meleset. Titik didih air juga bergantung pada tekanan udara.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (−10, 110, 40 °C), hitung sendiri angka X, lalu cocokkan dengan layar.',
    'Dengan −10 dan 110, geser suhu sampai termometer X menunjukkan 80 °X. Berapa suhu Celsiusnya?',
    'Dengan −10 dan 110, cari suhu saat angka X dan angka Celsius sama.',
    'Atur titik es 20 °X, titik didih 200 °X, dan suhu 25 °C. Berapa angka X? Berapa besar langkah 1 °X?',
    'Atur titik es 0 °X dan titik didih 80 °X. Skala apa yang kamu dapatkan? Periksa pada 40 °C.',
    'Atur titik es −20 °X dan titik didih 80 °X, lalu turunkan suhu ke −20 °C. Berapa angka X?',
    'Naikkan angka di titik didih saja. Apakah langkah 1 °X menjadi lebih besar atau lebih kecil?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'temperature',
  scene: () => import('./scenes/gas'),
  sliders: [p0, gasTemperature],
  lesson: [
    {
      heading: 'Termometer dari tekanan gas',
      body: [
        'Termometer tidak harus memakai cairan. Sifat apa pun yang berubah secara teratur terhadap suhu bisa dipakai. Pada termometer gas volume tetap, sifat itu adalah tekanan gas di dalam wadah kaku.',
        'Jumlah gas dan volumenya tetap. Saat suhu naik, partikel gas bergerak lebih cepat, menumbuk dinding lebih sering dan lebih kuat, sehingga tekanannya naik.',
      ],
    },
    {
      heading: 'Tekanan sebanding dengan suhu mutlak',
      body: [
        'Untuk gas ideal dengan jumlah dan volume tetap, tekanan sebanding dengan suhu mutlak, yaitu suhu dalam kelvin. Hubungan ini dikenal sebagai hukum Gay-Lussac (disebut juga hukum Amontons).',
        'Tekanan pada 0 °C ditulis p₀. Tekanan yang dimaksud adalah tekanan mutlak, bukan selisihnya terhadap tekanan udara luar.',
      ],
      formulas: ['p / T<sub>K</sub> = tetap', 'T<sub>K</sub> = T + 273,15', 'p = p<sub>0</sub> × (T + 273,15) / 273,15'],
      steps: [
        { text: 'Pengaturan awal: p₀ = 100 kPa, dipanaskan ke 100 °C.', formula: 'p = 100 kPa × 373,15 K / 273,15 K = 136,61 kPa' },
        { text: 'Didinginkan ke −100 °C:', formula: 'p = 100 kPa × 173,15 K / 273,15 K = 63,39 kPa' },
        { text: 'Didinginkan ke −250 °C:', formula: 'p = 100 kPa × 23,15 K / 273,15 K = 8,475 kPa' },
      ],
    },
    {
      heading: 'Membaca suhu dari tekanan',
      body: ['Bila p₀ sudah diketahui, tekanan yang terukur langsung memberi suhunya.'],
      formulas: ['T = 273,15 °C × p / p<sub>0</sub> − 273,15 °C'],
      steps: [
        { text: 'Misalkan p₀ = 100 kPa dan tekanannya terbaca 173,22 kPa:', formula: 'T = 273,15 °C × 1,7322 − 273,15 °C = 200 °C' },
      ],
    },
    {
      heading: 'Garis lurus menuju nol mutlak',
      body: [
        'Grafik p terhadap T berupa garis lurus. Kemiringannya menyatakan kenaikan tekanan untuk setiap kenaikan suhu 1 K. Karena satu langkah Celsius sama dengan satu langkah kelvin, nilainya sama bila suhu ditulis dalam °C.',
        'Bila garis diperpanjang ke kiri, tekanannya mencapai nol. Suhu di titik itu disebut nol mutlak, yaitu 0 K. Ini batas suhu terendah.',
      ],
      formulas: ['kemiringan = p<sub>0</sub> / 273,15 K'],
      steps: [
        { text: 'Untuk p₀ = 100 kPa:', formula: 'kemiringan = 100 kPa / 273,15 K = 0,3661 kPa/K' },
        { text: 'Mulai dari 100 kPa pada 0 °C, suhu harus turun sebanyak:', formula: '100 kPa / 0,3661 kPa/K ≈ 273,15 K' },
        { text: 'Untuk p₀ = 50 kPa, garisnya lebih landai:', formula: 'kemiringan = 50 kPa / 273,15 K = 0,1830 kPa/K' },
        { text: 'Tekanan awalnya setengah dan penurunannya per kelvin juga setengah, jadi garis tetap sampai di −273,15 °C. Titik temunya tidak bergantung pada p₀.' },
      ],
    },
    {
      heading: 'Mengapa harus memakai kelvin',
      body: [
        'Kata "dua kali lebih panas" tidak bisa dihitung dari angka Celsius, karena 0 °C hanyalah suhu es melebur, bukan suhu terendah. Skala Kelvin dimulai dari nol mutlak, jadi perbandingan tekanan mengikuti suhu dalam kelvin.',
      ],
      steps: [
        { text: 'Dari 100 °C ke 200 °C, angka Celsius menjadi dua kali. Tekanan untuk p₀ = 100 kPa:', formula: '173,22 kPa / 136,61 kPa = 473,15 K / 373,15 K = 1,268' },
        { text: 'Jadi tekanannya hanya naik sekitar 27 %.' },
        { text: 'Agar tekanan menjadi dua kali p₀, suhu mutlaknya harus dua kali 273,15 K:', formula: '2 × 273,15 K = 546,30 K = 273,15 °C' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Garis di layar berlaku untuk gas ideal, yang tidak pernah mencair. Gas nyata menyimpang pada suhu sangat rendah dan mencair sebelum mencapai nol mutlak. Karena itu −273,15 °C diperoleh dengan memperpanjang garis dari pengukuran pada suhu yang lebih tinggi. Pemuaian wadah juga diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (p₀ = 100 kPa, 100 °C), berapa tekanan gas dan berapa p/p₀?',
    'Geser suhu ke 0 °C. Mengapa tekanannya sama dengan p₀?',
    'Turunkan suhu ke −250 °C. Berapa kelvin suhu ini? Berapa tekanannya?',
    'Kembali ke 100 °C, lalu ubah p₀ menjadi 50 kPa dan 150 kPa. Apakah p/p₀ berubah? Apakah titik temu garis berubah?',
    'Dengan p₀ = 100 kPa, bandingkan tekanan pada 100 °C dan 200 °C. Apakah menjadi dua kali lipat?',
    'Cari suhu saat p/p₀ paling dekat dengan 2. Mengapa suhunya sekitar 273 °C?',
    'Bandingkan kemiringan garis untuk p₀ = 50 kPa dan p₀ = 100 kPa. Berapa kali lipat?',
  ],
};

const manifest: ModuleManifest = {
  id: 'temperature-scales',
  title: 'Skala Suhu dan Termometer: Celsius, Reamur, Fahrenheit, dan Kelvin',
  summary:
    'Ubah suhu untuk membandingkan empat skala termometer, buat skala sendiri dari dua titik tetap, dan temukan nol mutlak dari tekanan gas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
