import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-modulation-design.md.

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
  scene: () => import('./scenes/compare'),
  sliders: [{ id: 'type', label: 'Jenis modulasi', kind: 'choice', options: [{ value: 'am', label: 'AM' }, { value: 'fm', label: 'FM' }], default: 'am' }, range('message', 'Frekuensi pesan', '', 1, 4, 1, 2)],
  lesson: [
    {
      heading: 'Menitipkan pesan pada gelombang',
      body: [
        'Suara berfrekuensi rendah sulit dipancarkan jauh secara langsung. Karena itu ia dititipkan pada gelombang pembawa berfrekuensi tinggi. Cara menitipkannya disebut modulasi.',
        'AM mengubah amplitudo pembawa, FM mengubah frekuensinya. Gangguan listrik terutama mengubah amplitudo, sehingga FM umumnya lebih jernih.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan bentuk AM dan FM untuk pesan yang sama.',
    'Mengapa petir terdengar sebagai gangguan di radio AM?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/depth'),
  sliders: [range('depth', 'Indeks modulasi (m)', '', 0, 1.5, 0.05, 0.5), range('message', 'Frekuensi pesan', 'kHz', 1, 5, 0.5, 3)],
  lesson: [
    {
      heading: 'Kedalaman modulasi dan lebar pita',
      body: [
        'Indeks modulasi menyatakan seberapa kuat pesan mengubah amplitudo. Di atas 1, selubungnya terpotong dan pesan menjadi cacat.',
        'Gelombang AM terdiri atas pembawa dan dua pita sisi, sehingga lebar pitanya dua kali frekuensi pesan tertinggi.',
      ],
      formulas: [
        'BW = 2 f_pesan',
      ],
    },
  ],
  tryThis: [
    'Naikkan m di atas 1 dan amati garis kuning.',
    'Berapa lebar pita untuk pesan 4,5 kHz?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/broadcast'),
  sliders: [{ id: 'band', label: 'Pita', kind: 'choice', options: [{ value: 'fm', label: 'FM' }, { value: 'am', label: 'AM' }], default: 'fm' }, range('am', 'Frekuensi AM', 'kHz', 530, 1600, 10, 1000), range('fm', 'Frekuensi FM', 'MHz', 88, 108, 0.1, 100)],
  lesson: [
    {
      heading: 'Frekuensi, panjang gelombang, antena',
      body: [
        'Gelombang radio merambat secepat cahaya. Ukuran antena yang baik sebanding dengan panjang gelombangnya.',
      ],
      formulas: [
        'λ = c / f',
      ],
    },
  ],
  tryThis: [
    'Bandingkan panjang gelombang AM 1000 kHz dan FM 100 MHz.',
    'Mengapa menara pemancar AM sangat tinggi?',
  ],
};

const manifest: ModuleManifest = {
  id: 'modulation',
  title: 'Radio AM dan FM',
  summary: 'Lihat bagaimana suara dititipkan pada gelombang radio, dan hitung panjang gelombang siaran.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
