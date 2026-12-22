import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-lightning-design.md.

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
  scene: () => import('./scenes/charge'),
  sliders: [{ id: 'stage', label: 'Mulai dari tahap', kind: 'choice', options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }], default: '1' }],
  lesson: [
    {
      heading: 'Listrik statis raksasa',
      body: [
        'Di dalam awan badai, butiran es dan air saling bertumbukan sehingga muatan terpisah. Bagian bawah awan umumnya bermuatan negatif, dan tanah di bawahnya terinduksi positif.',
        'Bila medan listriknya cukup kuat, udara yang biasanya isolator menjadi penghantar. Muatan mengalir cepat, udara memanas, memancarkan cahaya (kilat), dan memuai mendadak (guntur).',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan sebutkan urutan tahapnya.',
    'Apa persamaannya dengan percikan saat memegang gagang pintu di udara kering?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/thunder'),
  sliders: [range('distance', 'Jarak petir', 'km', 0.3, 10, 0.1, 2)],
  lesson: [
    {
      heading: 'Kilat lebih dulu daripada guntur',
      body: [
        'Cahaya jauh lebih cepat daripada bunyi. Dengan menghitung detik antara kilat dan guntur, jarak petir bisa diperkirakan: sekitar 3 detik untuk tiap kilometer.',
      ],
      formulas: [
        'd = v × t',
      ],
    },
    {
      heading: 'Keselamatan',
      body: [
        'Bila guntur terdengar, petir sudah cukup dekat untuk berbahaya. Masuklah ke bangunan atau mobil beratap logam. Hindari lapangan terbuka, pohon tunggal, kolam, dan pantai.',
      ],
    },
  ],
  tryThis: [
    'Selang 6 s: berapa jarak petirnya?',
    'Mengapa bunyi guntur bisa terdengar panjang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rod'),
  sliders: [range('charge', 'Muatan (Q)', 'C', 1, 30, 1, 15), range('voltage', 'Beda potensial (V)', 'MV', 50, 500, 10, 100), range('duration', 'Lama aliran (Δt)', 'µs', 50, 500, 10, 200)],
  lesson: [
    {
      heading: 'Penangkal petir',
      body: [
        'Batang logam runcing di tempat tinggi dihubungkan dengan penghantar tebal ke tanah. Bila terjadi sambaran, muatan cenderung lewat jalur itu, bukan lewat bangunan. Penangkal petir tidak mencegah petir.',
      ],
    },
    {
      heading: 'Orde besaran',
      body: [
        'Arus petir bisa puluhan ribu ampere, tetapi berlangsung sangat singkat.',
      ],
      formulas: [
        'E ≈ ½ Q V',
        'I = Q / Δt',
      ],
    },
  ],
  tryThis: [
    'Bandingkan energinya dengan pemakaian listrik rumah sebulan.',
    'Mengapa penghantar penangkal petir harus tebal dan lurus ke tanah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'lightning',
  title: 'Petir: Muatan, Guntur, dan Penangkal',
  summary: 'Ikuti pemisahan muatan di awan, hitung jarak petir dari guntur, dan lihat kerja penangkal petir.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
