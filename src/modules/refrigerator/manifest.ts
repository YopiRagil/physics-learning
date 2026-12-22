import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-refrigerator-design.md.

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
  scene: () => import('./scenes/cycle'),
  sliders: [{ id: 'focus', label: 'Sorot bagian', kind: 'choice', options: [{ value: '0', label: 'Kompresor' }, { value: '1', label: 'Kondensor' }, { value: '2', label: 'Katup ekspansi' }, { value: '3', label: 'Evaporator' }], default: '0' }],
  lesson: [
    {
      heading: 'Memindahkan kalor',
      body: [
        'Kalor secara alami mengalir dari panas ke dingin. Kulkas memindahkannya ke arah sebaliknya, dan untuk itu perlu kerja dari kompresor.',
        'Zat pendingin menguap di dalam kulkas (menyerap kalor) dan mengembun di luar (melepas kalor).',
      ],
    },
  ],
  tryThis: [
    'Mengapa bagian belakang kulkas terasa hangat?',
    'Di bagian mana zat pendingin paling dingin?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/energy'),
  sliders: [range('work', 'Daya listrik kompresor (W)', 'W', 50, 300, 10, 100), range('cop', 'Koefisien performa (COP)', '', 1, 5, 0.1, 2.5)],
  lesson: [
    {
      heading: 'Kekekalan energi',
      body: [
        'Kalor yang dibuang ke ruangan sama dengan kalor yang diambil dari dalam ditambah kerja kompresor. Koefisien performa (COP) adalah kalor yang diambil dibagi kerja.',
      ],
      formulas: [
        'Q_h = Q_c + W',
        'COP = Q_c / W',
      ],
    },
  ],
  tryThis: [
    'Bisakah pintu kulkas yang dibuka mendinginkan dapur? Lihat Qh.',
    'Naikkan COP pada daya tetap. Apa yang berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/limit'),
  sliders: [range('cold', 'Suhu di dalam (Tc)', '°C', -30, 10, 1, 4), range('hot', 'Suhu ruangan (Th)', '°C', 20, 45, 1, 35)],
  lesson: [
    {
      heading: 'Batas Carnot',
      body: [
        'Hukum kedua termodinamika membatasi COP. Makin besar beda suhu, makin kecil COP maksimumnya. Suhu dalam rumus ini harus dalam kelvin.',
      ],
      formulas: [
        'COP_maks = T_c / (T_h − T_c)',
      ],
    },
  ],
  tryThis: [
    'Mengapa mengatur kulkas terlalu dingin memboroskan listrik?',
    'Bandingkan COP pada ruangan 25 °C dan 40 °C.',
  ],
};

const manifest: ModuleManifest = {
  id: 'refrigerator',
  title: 'Kulkas dan Pompa Kalor',
  summary: 'Ikuti zat pendingin mengelilingi kulkas, hitung aliran energinya, dan temukan batas efisiensinya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
