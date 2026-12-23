import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-thermoelectric-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/couple'),
  sliders: [
    {
      id: 'pair',
      label: 'Pasangan kawat',
      kind: 'choice',
      options: [
        { value: 'k', label: 'Tipe K' },
        { value: 'j', label: 'Tipe J' },
        { value: 'e', label: 'Tipe E' },
      ],
      default: 'k',
    },
    range('hot', 'Suhu ujung panas', '°C', 0, 800, 10, 200),
    range('cold', 'Suhu ujung dingin', '°C', 0, 100, 5, 0),
  ],
  lesson: [
    {
      heading: 'Tegangan dari beda suhu',
      body: [
        'Di ujung logam yang panas, elektron bergerak lebih lincah dan menyebar ke ujung yang dingin. Akibatnya muncul tegangan kecil di antara kedua ujung. Gejala ini disebut efek Seebeck.',
        'Tekan Mulai untuk melihat elektronnya bergerak.',
      ],
    },
    {
      heading: 'Mengapa butuh dua logam?',
      body: [
        'Bila kedua kawat sama, tegangan di keduanya saling meniadakan. Dengan dua logam yang berbeda, ada sisa yang bisa diukur. Pasangan seperti ini disebut termokopel.',
      ],
      formulas: ['V = S (T<sub>panas</sub> − T<sub>dingin</sub>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Termokopel tipe K, 200 °C dan 0 °C. Kepekaannya sekitar 41 µV tiap derajat.',
      ],
      steps: [
        { text: 'Beda suhu:', formula: '200 − 0 = 200 °C' },
        { text: 'Tegangan:', formula: '41 × 200 = 8.200 µV = 8,2 mV' },
      ],
    },
    {
      heading: 'Termometer untuk tempat panas',
      body: [
        'Termokopel kecil, kuat, dan tahan suhu tinggi, sehingga dipakai di oven, mesin, dan tanur. Yang diukur adalah beda suhu, jadi suhu ujung dinginnya juga harus diketahui.',
      ],
    },
  ],
  tryThis: [
    'Pasangan mana yang paling peka?',
    'Samakan suhu kedua ujung pada 100 °C. Mengapa tegangannya nol walaupun keduanya panas?',
    'Tipe K menunjukkan 12,3 mV dengan ujung dingin 0 °C. Berapa suhu ujung panasnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/peltier'),
  sliders: [
    range('current', 'Arus (I)', 'A', 0, 10, 0.5, 3),
    range('cold', 'Suhu sisi dingin', '°C', -20, 30, 1, 5),
    range('hot', 'Suhu sisi panas', '°C', 20, 60, 1, 30),
  ],
  lesson: [
    {
      heading: 'Arus yang mengangkut kalor',
      body: [
        'Kebalikan efek Seebeck juga terjadi: arus yang melewati sambungan dua bahan membawa kalor dari satu sisi ke sisi lain. Ini disebut efek Peltier. Modulnya tidak punya bagian yang bergerak dan dipakai di kotak pendingin kecil.',
        'Tekan Mulai untuk menaikkan arus dari 0 ke 10 A.',
      ],
    },
    {
      heading: 'Tiga hal yang bersaing',
      body: [
        'Arus mengangkut kalor S I T dari sisi dingin. Tetapi hambatan modul menghasilkan panas I² R, dan separuhnya sampai ke sisi dingin. Selain itu, kalor bocor kembali dari sisi panas.',
      ],
      formulas: ['Q = S I T<sub>d</sub> − ½ I² R − K ΔT'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Arus 3 A, sisi dingin 5 °C (278 K), sisi panas 30 °C. Modul contoh: S = 0,05 V/K, R = 2 Ω, K = 0,5 W/K.',
      ],
      steps: [
        { text: 'Diangkut oleh arus:', formula: '0,05 × 3 × 278 = 41,7 W' },
        { text: 'Panas dari hambatan:', formula: '½ × 9 × 2 = 9 W' },
        { text: 'Bocor kembali:', formula: '0,5 × 25 = 12,5 W' },
        { text: 'Kalor yang terangkut:', formula: '41,7 − 9 − 12,5 = 20,2 W' },
      ],
    },
    {
      heading: 'Arus terbaik',
      body: [
        'Bagian yang mengangkut sebanding dengan I, sedangkan panas hambatan sebanding dengan I². Jadi ada arus terbaik. Lebih dari itu, menambah arus justru mengurangi pendinginan.',
      ],
      formulas: ['I<sub>terbaik</sub> = S T<sub>d</sub> / R'],
    },
    {
      heading: 'Mengapa kulkas tidak memakainya?',
      body: [
        'Modul ini memakai listrik jauh lebih banyak daripada kompresor untuk memindahkan kalor yang sama. Kelebihannya kecil, senyap, dan suhunya mudah diatur.',
      ],
    },
  ],
  tryThis: [
    'Cari arus yang mengangkut kalor paling banyak. Cocokkan dengan rumus arus terbaik.',
    'Kecilkan arus menjadi 0,5 A. Mengapa sisi dingin malah memanas?',
    'Samakan suhu kedua sisi pada 30 °C. Bagian mana dari rumus yang hilang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/generator'),
  sliders: [
    range('hot', 'Suhu sisi panas', '°C', 50, 700, 10, 300),
    range('cold', 'Suhu sisi dingin', '°C', 0, 40, 5, 30),
    range('zt', 'Angka mutu bahan (ZT)', '', 0.2, 3, 0.1, 1),
    range('ratio', 'Beban dibagi hambatan dalam', '×', 0.1, 5, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Listrik tanpa bagian yang bergerak',
      body: [
        'Modul yang sama bisa dibalik: beri beda suhu, dan modul menghasilkan listrik. Generator seperti ini dipakai pada wahana antariksa yang jauh dari Matahari, dengan panas dari bahan radioaktif.',
        'Tekan Mulai untuk melihat kalor mengalir dan lampunya menyala.',
      ],
    },
    {
      heading: 'Angka mutu ZT',
      body: [
        'Bahan yang baik punya tegangan Seebeck besar, menghantarkan listrik dengan baik, tetapi buruk menghantarkan kalor. Ketiganya digabung menjadi satu angka. Sulitnya, bahan yang baik menghantarkan listrik biasanya juga baik menghantarkan kalor.',
      ],
      formulas: ['ZT = σ S² T / κ'],
    },
    {
      heading: 'Efisiensi terbesar',
      body: [
        'Seperti semua mesin kalor, batasnya adalah efisiensi Carnot. ZT menentukan berapa bagian dari batas itu yang tercapai.',
      ],
      formulas: ['η = (ΔT / T<sub>p</sub>) (√(1 + ZT) − 1) / (√(1 + ZT) + T<sub>d</sub> / T<sub>p</sub>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        '300 °C ke 30 °C (573 K ke 303 K) dengan ZT = 1.',
      ],
      steps: [
        { text: 'Batas Carnot:', formula: '270 / 573 = 47,1%' },
        { text: 'Bagian dari bahan:', formula: '(1,414 − 1) / (1,414 + 303 / 573) = 0,213' },
        { text: 'Efisiensi terbesar:', formula: '47,1% × 0,213 = 10,0%' },
      ],
    },
    {
      heading: 'Menyesuaikan beban',
      body: [
        'Beban yang terlalu kecil membuat energi habis di dalam modul. Beban yang terlalu besar membuat arusnya terlalu sedikit, sementara kalor tetap bocor lewat. Yang terbaik adalah beban √(1 + ZT) kali hambatan dalam.',
      ],
    },
  ],
  tryThis: [
    'Geser beban ke nilai terbaik. Berapa banyak efisiensinya naik dibanding beban 1 kali?',
    'Naikkan ZT dari 1 ke 2,5. Apakah efisiensi terbesarnya menjadi 2,5 kali?',
    'Bandingkan efisiensi terbesar pada sisi panas 600 °C dan pada ZT = 2 (300 °C). Apakah hasilnya jauh berbeda?',
  ],
};


const manifest: ModuleManifest = {
  id: 'thermoelectric',
  title: 'Termoelektrik: Panas dan Listrik Bertukar',
  summary: 'Ukur suhu dengan dua kawat, pindahkan kalor dengan modul Peltier, dan buat listrik langsung dari beda suhu.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
