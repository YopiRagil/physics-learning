import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-battery-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cell'),
  sliders: [
    {
      id: 'minus',
      label: 'Kutub negatif',
      kind: 'choice',
      options: [
        { value: 'magnesium', label: 'Magnesium' },
        { value: 'zinc', label: 'Seng' },
        { value: 'iron', label: 'Besi' },
      ],
      default: 'zinc',
    },
    {
      id: 'plus',
      label: 'Kutub positif',
      kind: 'choice',
      options: [
        { value: 'copper', label: 'Tembaga' },
        { value: 'silver', label: 'Perak' },
      ],
      default: 'copper',
    },
    range('load', 'Hambatan lampu (R)', 'Ω', 1, 20, 1, 5),
  ],
  lesson: [
    {
      heading: 'Dua logam yang berebut elektron',
      body: [
        'Sebagian logam lebih mudah melepas elektron daripada yang lain. Seng mudah melepasnya, tembaga lebih kuat menariknya. Bila keduanya dihubungkan kabel, elektron mengalir dari seng ke tembaga lewat lampu.',
        'Tekan Mulai dan ikuti elektron biru di kabel.',
      ],
    },
    {
      heading: 'Apa yang terjadi di dalam larutan?',
      body: [
        'Atom seng yang kehilangan elektron larut menjadi ion. Di sisi lain, ion tembaga menangkap elektron dan mengendap sebagai logam. Dinding berpori membiarkan ion lewat supaya muatannya tetap seimbang.',
      ],
      formulas: ['Zn → Zn²⁺ + 2e⁻', 'Cu²⁺ + 2e⁻ → Cu'],
    },
    {
      heading: 'Tegangan dari dua potensial',
      body: [
        'Setiap logam punya potensial baku. Tegangan baterai (GGL) adalah selisihnya, jadi hanya bergantung pada pasangan logamnya, bukan pada ukurannya.',
      ],
      formulas: ['ε = E°(+) − E°(−)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Seng dan tembaga dengan lampu 5 Ω. Hambatan di dalam baterainya 0,5 Ω.',
      ],
      steps: [
        { text: 'GGL-nya:', formula: '0,34 − (−0,76) = 1,10 V' },
        { text: 'Arusnya:', formula: '1,10 / (5 + 0,5) = 0,20 A' },
        { text: 'Seng yang larut dalam 1 jam:', formula: '0,20 × 3.600 × 65,4 / (2 × 96.485) = 0,24 g' },
      ],
    },
    {
      heading: 'Mengapa baterai bisa habis?',
      body: [
        'Energi listriknya berasal dari zat yang bereaksi. Bila sengnya habis atau ion tembaganya habis, arus berhenti.',
      ],
    },
  ],
  tryThis: [
    'Pasangan mana yang memberi tegangan paling besar? Berapa volt?',
    'Kecilkan hambatan lampu. Mengapa sengnya lebih cepat larut?',
    'Apakah tegangan menjadi dua kali bila elektrodanya dibuat dua kali lebih besar? Jelaskan dari rumusnya.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pack'),
  sliders: [
    {
      id: 'arrangement',
      label: 'Susunan',
      kind: 'choice',
      options: [
        { value: 'series', label: 'Seri' },
        { value: 'parallel', label: 'Paralel' },
      ],
      default: 'series',
    },
    range('count', 'Jumlah baterai', 'buah', 1, 6, 1, 4),
    range('internal', 'Hambatan dalam tiap baterai (r)', 'Ω', 0.1, 1, 0.1, 0.3),
    range('load', 'Hambatan lampu (R)', 'Ω', 0.5, 20, 0.5, 10),
  ],
  lesson: [
    {
      heading: 'Baterai punya hambatan sendiri',
      body: [
        'Arus juga harus melewati isi baterai. Sebagian tegangan hilang di sana, dan energinya memanaskan baterai. Makin besar arus, makin turun tegangan di kutubnya.',
        'Tekan Mulai untuk mengecilkan hambatan lampu dari 20 Ω sampai 0,5 Ω.',
      ],
      formulas: ['V = ε − I r', 'I = ε / (R + r)'],
    },
    {
      heading: 'Seri atau paralel?',
      body: [
        'Susunan seri menjumlahkan tegangan, tetapi juga menjumlahkan hambatan dalam. Susunan paralel tidak menaikkan tegangan, tetapi hambatan dalamnya mengecil, sehingga sanggup memberi arus besar.',
      ],
      formulas: ['seri: nε dan nr', 'paralel: ε dan r/n'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Empat baterai 1,5 V seri, r = 0,3 Ω tiap baterai, lampu 10 Ω.',
      ],
      steps: [
        { text: 'GGL dan hambatan dalam susunan:', formula: '4 × 1,5 = 6 V dan 4 × 0,3 = 1,2 Ω' },
        { text: 'Arusnya:', formula: '6 / (10 + 1,2) = 0,54 A' },
        { text: 'Tegangan pada lampu:', formula: '6 − 0,54 × 1,2 = 5,36 V' },
      ],
    },
    {
      heading: 'Daya paling besar',
      body: [
        'Lampu menerima daya terbesar saat hambatannya sama dengan hambatan dalam. Namun pada keadaan itu separuh energinya terbuang di dalam baterai, jadi alat biasa memakai beban yang jauh lebih besar.',
      ],
      formulas: ['P<sub>maks</sub> = ε² / (4 r)'],
    },
  ],
  tryThis: [
    'Pakai lampu 1 Ω dan empat baterai. Susunan mana yang memberi daya lebih besar?',
    'Dengan satu baterai (r = 0,5 Ω), cari hambatan lampu yang memberi daya terbesar.',
    'Tegangan baterai tua terukur normal tanpa beban, tetapi jatuh saat dipakai. Besaran apa yang berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lithium'),
  sliders: [
    range('capacity', 'Kapasitas', 'Ah', 1, 5, 0.5, 3),
    range('rate', 'Laju pengosongan (kali kapasitas per jam)', 'C', 0.2, 3, 0.2, 1),
    range('resistance', 'Hambatan dalam (R)', 'mΩ', 20, 80, 5, 50),
  ],
  lesson: [
    {
      heading: 'Ion yang berpindah rumah',
      body: [
        'Dalam baterai litium-ion tidak ada logam yang larut. Ion litium menyelip di antara lapisan grafit. Saat baterai dipakai, ion keluar dan menyelip di lapisan oksida logam, sedangkan elektronnya lewat kabel. Saat diisi, arahnya dibalik.',
        'Tekan Mulai untuk mengosongkan baterai.',
      ],
    },
    {
      heading: 'Tegangan turun perlahan',
      body: [
        'Tegangan tanpa arus bergantung pada banyaknya litium di tiap sisi, dari sekitar 4,2 V saat penuh sampai 3 V saat hampir kosong. Saat dipakai, tegangan turun lagi sebesar I R.',
      ],
      formulas: ['V = V<sub>diam</sub> − I R'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Kapasitas 3 Ah, laju 1C, hambatan 50 mΩ, isi tersisa separuh.',
      ],
      steps: [
        { text: 'Arus 1C berarti habis dalam satu jam:', formula: 'I = 1 × 3 = 3 A' },
        { text: 'Tegangan yang hilang:', formula: '3 × 0,050 = 0,15 V' },
        { text: 'Tegangan di kutub:', formula: '3,73 − 0,15 = 3,58 V' },
        { text: 'Panas selama satu jam:', formula: '3² × 0,050 × 1 = 0,45 Wh, dari 10,8 Wh yang keluar' },
      ],
    },
    {
      heading: 'Mengapa ponsel bisa mati sebelum 0%?',
      body: [
        'Alat berhenti saat tegangannya menyentuh batas bawah. Bila hambatan dalam naik karena baterai menua atau dingin, batas itu tercapai lebih awal, padahal litiumnya masih ada.',
      ],
    },
  ],
  tryThis: [
    'Naikkan laju dari 1C ke 3C. Berapa energi yang keluar sekarang, dan ke mana sisanya?',
    'Dengan 3C dan kapasitas 3 Ah, naikkan hambatan ke 80 mΩ. Berapa persen isi yang tertinggal?',
    'Mengapa panasnya menjadi jauh lebih besar dari dua kali bila arus dua kali lebih besar pada waktu yang sama?',
  ],
};


const manifest: ModuleManifest = {
  id: 'battery',
  title: 'Baterai: Dari Reaksi Kimia ke Arus',
  summary: 'Celupkan dua logam untuk membuat baterai, susun seri dan paralel, lalu kosongkan baterai litium dan lihat ionnya berpindah.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
