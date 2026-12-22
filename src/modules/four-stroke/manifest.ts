import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-four-stroke-design.md.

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
  scene: () => import('./scenes/strokes'),
  sliders: [range('speed', 'Kecepatan animasi', '×', 0.25, 3, 0.25, 1), { id: 'start', label: 'Mulai dari langkah', kind: 'choice', options: [{ value: '0', label: 'Isap' }, { value: '1', label: 'Kompresi' }, { value: '2', label: 'Usaha' }, { value: '3', label: 'Buang' }], default: '0' }],
  lesson: [
    {
      heading: 'Empat langkah',
      body: [
        'Isap: katup isap terbuka, piston turun. Kompresi: kedua katup tertutup, piston naik. Usaha: busi memantik, gas panas mendorong piston. Buang: katup buang terbuka, gas sisa didorong keluar.',
        'Hanya langkah usaha yang menghasilkan tenaga. Langkah lain digerakkan oleh roda gila dan silinder lain.',
      ],
    },
  ],
  tryThis: [
    'Pada langkah mana kedua katup tertutup?',
    'Berapa kali poros berputar dalam satu siklus?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/otto'),
  sliders: [range('ratio', 'Rasio kompresi (r)', '', 4, 12, 0.5, 8)],
  lesson: [
    {
      heading: 'Siklus Otto ideal',
      body: [
        'Siklus ideal terdiri dari kompresi adiabatik, pemanasan pada volume tetap, pemuaian adiabatik, dan pelepasan kalor pada volume tetap. Luas di dalam kurva menyatakan usaha bersih.',
      ],
      formulas: [
        'η = 1 − r^(1−γ)',
      ],
    },
    {
      heading: 'Batas kompresi',
      body: [
        'Menaikkan rasio kompresi menaikkan efisiensi, tetapi campuran bisa menyala sendiri sebelum waktunya (knocking). Bensin beroktan lebih tinggi lebih tahan.',
      ],
    },
  ],
  tryThis: [
    'Naikkan r dari 6 ke 12. Berapa selisih efisiensinya?',
    'Mengapa mesin tidak bisa memakai r = 30?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/power'),
  sliders: [range('heat', 'Kalor per siklus per silinder (Q)', 'J', 200, 2000, 50, 1000), range('ratio', 'Rasio kompresi (r)', '', 4, 12, 0.5, 8), range('rpm', 'Putaran', 'rpm', 800, 6000, 100, 3000), { id: 'cylinders', label: 'Jumlah silinder', kind: 'choice', options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '4', label: '4' }, { value: '6', label: '6' }], default: '4' }],
  lesson: [
    {
      heading: 'Dari usaha ke daya',
      body: [
        'Tiap silinder empat langkah melakukan satu langkah usaha setiap dua putaran. Daya adalah usaha tiap detik.',
      ],
      formulas: [
        'P = W × (rpm / 2 / 60) × jumlah silinder',
      ],
    },
  ],
  tryThis: [
    'Gandakan putaran. Apa yang terjadi pada daya?',
    'Bandingkan 1 silinder dan 4 silinder.',
  ],
};

const manifest: ModuleManifest = {
  id: 'four-stroke',
  title: 'Mesin Bensin Empat Langkah',
  summary: 'Ikuti gerak piston dan katup, lihat siklus Otto, dan hitung daya mesin.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
