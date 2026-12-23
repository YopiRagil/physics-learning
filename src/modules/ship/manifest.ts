import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-ship-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({
  id,
  label,
  kind: 'range',
  unit,
  min,
  max,
  step,
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/barge'),
  sliders: [
    range('cargo', 'Muatan', 'ton', 0, 450, 10, 200),
    {
      id: 'water',
      label: 'Air',
      kind: 'choice',
      options: [
        { value: 'sea', label: 'Air laut' },
        { value: 'river', label: 'Air tawar' },
      ],
      default: 'sea',
    },
  ],
  lesson: [
    {
      heading: 'Besi yang terapung',
      body: [
        'Sebatang besi tenggelam, tetapi kapal besi terapung. Kapal itu berongga, sehingga badannya mendorong banyak air ke samping. Air membalas dengan gaya ke atas sebesar berat air yang terdorong.',
        'Tekan Mulai untuk memuat peti satu per satu.',
      ],
    },
    {
      heading: 'Berapa dalam lambungnya?',
      body: [
        'Kapal turun sampai berat air yang terdorong sama dengan berat kapal dan muatannya.',
      ],
      formulas: ['m = ρ × panjang × lebar × d'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Tongkang 20 × 8 m bermassa 80 ton membawa 200 ton di air laut (1.025 kg/m³).',
      ],
      steps: [
        { text: 'Massa seluruhnya:', formula: '80 + 200 = 280 ton' },
        { text: 'Dalam lambung:', formula: '280.000 / (1.025 × 20 × 8) = 1,71 m' },
        { text: 'Sisa di atas air:', formula: '3 − 1,71 = 1,29 m' },
      ],
    },
    {
      heading: 'Garis di lambung kapal',
      body: [
        'Kapal sungguhan punya tanda Plimsoll di lambungnya. Tanda itu menunjukkan batas muatan yang aman. Tanda untuk air tawar dipasang lebih tinggi karena air tawar lebih ringan, sehingga kapal masuk lebih dalam.',
      ],
    },
  ],
  tryThis: [
    'Berapa muatan yang membuat tongkang tenggelam di air laut?',
    'Pindahkan tongkang bermuatan 200 ton dari laut ke sungai. Berapa cm lambungnya turun?',
    'Mengapa kapal yang penuh berbahaya saat ombak, walaupun belum tenggelam?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/submarine'),
  sliders: [
    range('ballast', 'Isi tangki pemberat', '%', 0, 100, 1, 80),
    {
      id: 'water',
      label: 'Air',
      kind: 'choice',
      options: [
        { value: 'sea', label: 'Air laut' },
        { value: 'river', label: 'Air tawar' },
      ],
      default: 'sea',
    },
  ],
  lesson: [
    {
      heading: 'Menyelam dengan air',
      body: [
        'Kapal selam tidak bisa mengubah besar badannya. Yang diubah adalah massanya. Untuk menyelam, air laut dimasukkan ke tangki pemberat. Untuk naik, udara bertekanan mendorong air itu keluar.',
        'Tekan Mulai untuk melihat 90 detik geraknya.',
      ],
    },
    {
      heading: 'Tenggelam, melayang, terapung',
      body: [
        'Bila beratnya lebih besar dari gaya apung, kapal turun. Bila lebih kecil, kapal naik. Bila sama besar, kapal melayang di kedalaman berapa pun.',
      ],
      formulas: ['ΣF = m g − ρ V g'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Massa kosong 940 ton, volume 1.000 m³, dan tangki 120 ton yang terisi 80%.',
      ],
      steps: [
        { text: 'Massa kapal:', formula: '940 + 0,8 × 120 = 1.036 ton' },
        { text: 'Massa air yang terdorong:', formula: '1.025 × 1.000 = 1.025 ton' },
        { text: 'Selisihnya:', formula: '11 ton × 9,81 = 108 kN ke bawah' },
        { text: 'Supaya melayang:', formula: '(1.025 − 940) / 120 = 70,8%' },
      ],
    },
    {
      heading: 'Melayang itu rapuh',
      body: [
        'Di kedalaman, badan kapal sedikit termampatkan sehingga gaya apungnya berkurang. Karena itu awak kapal terus menyesuaikan isi tangki, dan sirip kemudi membantu menjaga kedalaman.',
      ],
    },
  ],
  tryThis: [
    'Cari isi tangki yang membuat kapal hampir tidak bergerak di air laut.',
    'Dengan isi 60%, ke mana kapal bergerak?',
    'Kapal yang melayang di laut masuk ke muara sungai yang airnya tawar. Apa yang terjadi?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/stability'),
  sliders: [
    range('width', 'Lebar kapal (B)', 'm', 7, 12, 0.5, 10),
    range('gravity', 'Tinggi titik berat dari lunas (KG)', 'm', 2, 5, 0.1, 4),
    range('heel', 'Kemiringan awal', '°', 5, 30, 1, 20),
  ],
  lesson: [
    {
      heading: 'Mengapa kapal tegak lagi?',
      body: [
        'Saat kapal miring, bentuk bagian yang terendam berubah. Titik apung bergeser ke sisi yang lebih dalam. Gaya apung di titik itu dan berat di titik berat membentuk pasangan yang memutar kapal.',
        'Tekan Mulai untuk melepaskan kapal dari posisi miring.',
      ],
    },
    {
      heading: 'Metasenter',
      body: [
        'Tarik garis tegak dari titik apung yang baru. Garis itu memotong sumbu kapal di metasenter M. Bila M di atas titik berat G, kapal kembali tegak. Bila M di bawah G, kapal makin miring.',
      ],
      formulas: ['GM = KB + BM − KG', 'BM = B² / (12 d)', 'lengan pemulih = sin φ (GM + ½ BM tan² φ)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Lambung kotak selebar 10 m, 3 m di dalam air, dan titik berat 4 m dari lunas.',
      ],
      steps: [
        { text: 'Titik apung dari lunas:', formula: '3 / 2 = 1,5 m' },
        { text: 'BM:', formula: '10² / (12 × 3) = 2,78 m' },
        { text: 'GM:', formula: '1,5 + 2,78 − 4 = 0,28 m' },
        { text: 'Waktu ayunan kecil:', formula: '2π × 4 / √(9,81 × 0,28) = 15,2 s' },
      ],
    },
    {
      heading: 'Lebar sangat menolong',
      body: [
        'BM sebanding dengan kuadrat lebar kapal. Karena itu perahu lebar terasa mantap. Tetapi GM yang terlalu besar membuat kapal mengayun cepat dan tidak nyaman bagi penumpang.',
      ],
    },
    {
      heading: 'Muatan di atas geladak',
      body: [
        'Menumpuk barang atau penumpang di atas menaikkan titik berat. Banyak kecelakaan kapal terjadi karena itu, atau karena air yang bergerak bebas di dalam lambung.',
      ],
    },
  ],
  tryThis: [
    'Turunkan titik berat dari 4 m ke 3 m. Menjadi berapa waktu ayunannya?',
    'Pada lebar 10 m, titik berat berapa yang membuat GM menjadi nol?',
    'Lebarkan kapal dari 10 m ke 12 m. Menjadi berapa GM-nya?',
  ],
};


const manifest: ModuleManifest = {
  id: 'ship',
  title: 'Kapal dan Kapal Selam',
  summary: 'Muat tongkang sampai hampir tenggelam, selamkan kapal selam dengan air, dan cari kapal yang tidak mudah terbalik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
