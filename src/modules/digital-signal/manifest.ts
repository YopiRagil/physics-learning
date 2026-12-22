import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-digital-signal-design.md.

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
  scene: () => import('./scenes/sampling'),
  sliders: [range('samples', 'Cuplikan per detik', '', 4, 48, 1, 16)],
  lesson: [
    {
      heading: 'Dari gelombang menjadi angka',
      body: [
        'Sinyal analog berubah secara mulus. Perangkat digital mengukurnya pada selang waktu tetap (mencuplik), lalu menyimpan hasilnya sebagai angka.',
      ],
    },
  ],
  tryThis: [
    'Kurangi cuplikan menjadi 6. Apakah bentuk gelombang masih bisa ditebak?',
    'Musik CD dicuplik 44.100 kali per detik. Berapa selangnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bits'),
  sliders: [range('bits', 'Jumlah bit (n)', 'bit', 1, 8, 1, 3)],
  lesson: [
    {
      heading: 'Kuantisasi',
      body: [
        'Tiap cuplikan dibulatkan ke salah satu tingkat yang tersedia. Dengan n bit ada 2 pangkat n tingkat. Selisih akibat pembulatan disebut galat kuantisasi.',
      ],
      formulas: [
        'tingkat = 2^n',
      ],
    },
  ],
  tryThis: [
    'Berapa tingkat pada 8 bit dan 16 bit?',
    'Mengapa gambar dengan bit sedikit tampak bergaris-garis warna?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/alias'),
  sliders: [range('signal', 'Frekuensi sinyal (f)', 'Hz', 1, 20, 1, 9), range('rate', 'Laju cuplik (fs)', 'Hz', 4, 48, 1, 12)],
  lesson: [
    {
      heading: 'Aliasing',
      body: [
        'Bila pencuplikan terlalu lambat, titik-titik yang diperoleh cocok dengan gelombang lain berfrekuensi lebih rendah. Itulah aliasing. Untuk menghindarinya, laju cuplik harus lebih dari dua kali frekuensi tertinggi.',
      ],
      formulas: [
        'f_s > 2 f_maks',
      ],
    },
  ],
  tryThis: [
    'Cari fs terkecil yang tidak menimbulkan aliasing untuk f = 9 Hz.',
    'Mengapa roda di film kadang tampak berputar mundur?',
  ],
};

const manifest: ModuleManifest = {
  id: 'digital-signal',
  title: 'Sinyal Analog dan Digital',
  summary: 'Cuplik gelombang, bulatkan ke bit, dan lihat apa yang terjadi bila pencuplikan terlalu lambat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
