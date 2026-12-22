import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-color-light-design.md.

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
  scene: () => import('./scenes/mix'),
  sliders: [range('red', 'Lampu merah', '', 0, 255, 5, 255), range('green', 'Lampu hijau', '', 0, 255, 5, 255), range('blue', 'Lampu biru', '', 0, 255, 5, 255)],
  lesson: [
    {
      heading: 'Warna primer cahaya',
      body: [
        'Mata manusia memiliki sel kerucut yang peka terutama pada daerah merah, hijau, dan biru. Dengan mencampur ketiga cahaya itu, layar ponsel dapat menampilkan banyak warna.',
        'Merah + hijau tampak kuning, hijau + biru tampak sian, merah + biru tampak magenta. Ketiganya dengan kuat sama tampak putih.',
      ],
    },
  ],
  tryThis: [
    'Matikan biru. Warna apa yang muncul di tengah?',
    'Buat warna oranye. Berapa nilai merah dan hijau?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/object'),
  sliders: [{ id: 'object', label: 'Warna benda', kind: 'choice', options: [{ value: 'white', label: 'Putih' }, { value: 'red', label: 'Merah' }, { value: 'green', label: 'Hijau' }, { value: 'blue', label: 'Biru' }, { value: 'yellow', label: 'Kuning' }, { value: 'black', label: 'Hitam' }], default: 'red' }, { id: 'light', label: 'Warna lampu', kind: 'choice', options: [{ value: 'white', label: 'Putih' }, { value: 'red', label: 'Merah' }, { value: 'green', label: 'Hijau' }, { value: 'blue', label: 'Biru' }, { value: 'yellow', label: 'Kuning' }], default: 'white' }],
  lesson: [
    {
      heading: 'Mengapa benda berwarna',
      body: [
        'Benda yang tidak memancarkan cahaya terlihat karena memantulkannya. Apel merah memantulkan terutama cahaya merah dan menyerap yang lain.',
        'Di bawah lampu yang tidak mengandung warna yang dipantulkannya, benda tampak gelap. Benda putih memantulkan semua warna, benda hitam hampir menyerap semuanya.',
      ],
    },
  ],
  tryThis: [
    'Terangi apel merah dengan lampu hijau. Apa yang terlihat?',
    'Benda kuning diterangi lampu biru: mengapa gelap?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spectrum'),
  sliders: [range('wavelength', 'Panjang gelombang (λ)', 'nm', 380, 700, 5, 550)],
  lesson: [
    {
      heading: 'Spektrum tampak',
      body: [
        'Cahaya tampak adalah gelombang elektromagnetik dengan panjang gelombang kira-kira 380 sampai 700 nanometer. Ungu paling pendek, merah paling panjang.',
        'Frekuensi dan energi foton makin besar bila panjang gelombang makin pendek.',
      ],
      formulas: [
        'f = c / λ',
        'E = h f',
      ],
    },
  ],
  tryThis: [
    'Bandingkan energi foton merah dan biru.',
    'Mengapa sinar ultraungu lebih berbahaya bagi kulit daripada cahaya merah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'color-light',
  title: 'Warna dan Cahaya',
  summary: 'Campur cahaya merah, hijau, dan biru, lihat mengapa benda tampak berwarna, dan hubungkan warna dengan panjang gelombang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
