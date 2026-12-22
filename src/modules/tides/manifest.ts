import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-tides-design.md.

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
  scene: () => import('./scenes/bulge'),
  sliders: [range('hour', 'Waktu awal', 'jam', 0, 24, 0.5, 0)],
  lesson: [
    {
      heading: 'Mengapa laut naik dan turun',
      body: [
        'Gravitasi Bulan menarik sisi Bumi yang dekat sedikit lebih kuat daripada pusat Bumi, dan pusat Bumi lebih kuat daripada sisi yang jauh. Akibatnya air cenderung menonjol di dua sisi: yang menghadap Bulan dan yang membelakanginya.',
        'Saat Bumi berotasi, suatu pantai melewati kedua tonjolan itu. Karena Bulan juga bergerak mengelilingi Bumi, satu putaran terhadap Bulan memakan waktu sekitar 24 jam 50 menit. Itu sebabnya jadwal pasang mundur sekitar 50 menit setiap hari.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai. Berapa kali pantai mengalami pasang dalam satu putaran?',
    'Pada jam berapa air paling surut jika jam ke-0 adalah pasang?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spring'),
  sliders: [range('angle', 'Sudut Matahari–Bulan', '°', 0, 180, 15, 0)],
  lesson: [
    {
      heading: 'Purnama dan perbani',
      body: [
        'Matahari juga menimbulkan pasang, tetapi lebih kecil. Saat Matahari, Bumi, dan Bulan segaris (bulan baru atau purnama), kedua pengaruh saling menambah: pasang purnama. Saat membentuk sudut siku-siku (bulan seperempat), keduanya saling mengurangi: pasang perbani.',
      ],
    },
    {
      heading: 'Angka model',
      body: [
        'Pada model Bumi tertutup air ini, selisih pasang dan surut sekitar 0,78 m saat segaris dan 0,29 m saat siku-siku. Di pantai asli selisihnya bisa jauh lebih besar atau lebih kecil, karena bentuk pantai dan dasar laut.',
      ],
    },
  ],
  tryThis: [
    'Geser sudut ke 90°. Bagaimana bentuk tonjolan air?',
    'Apa persamaan dan beda sudut 0° dan 180°?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/force'),
  sliders: [range('distance', 'Jarak Bulan (kali jarak rata-rata)', '×', 0.8, 1.2, 0.01, 1)],
  lesson: [
    {
      heading: 'Gaya pasang surut adalah selisih gravitasi',
      body: [
        'Yang meregangkan lautan bukan gravitasi Bulan itu sendiri, melainkan selisih gravitasi antara suatu titik dan pusat Bumi. Selisih itu sebanding dengan 1/d³.',
      ],
      formulas: [
        'a ≈ 2 G M R / d³',
      ],
    },
    {
      heading: 'Matahari dan Bulan',
      body: [
        'Matahari jauh lebih berat daripada Bulan, tetapi jaraknya sekitar 390 kali lebih jauh. Karena pangkat tiga pada jarak, pengaruh pasang surut Matahari hanya sekitar 46% pengaruh Bulan.',
      ],
    },
  ],
  tryThis: [
    'Dekatkan Bulan ke 0,8 kali jarak. Berapa kali lipat percepatannya?',
    'Jika jarak Bulan menjadi dua kali, berapa sisa pengaruhnya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'tides',
  title: 'Pasang Surut Air Laut',
  summary: 'Lihat dua tonjolan air karena Bulan, gabungkan dengan Matahari, dan pahami mengapa jarak sangat menentukan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
