import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-seismic-design.md.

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
  scene: () => import('./scenes/waves'),
  sliders: [{ id: 'type', label: 'Jenis gelombang', kind: 'choice', options: [{ value: 'p', label: 'Gelombang P' }, { value: 's', label: 'Gelombang S' }], default: 'p' }],
  lesson: [
    {
      heading: 'Gempa mengirim gelombang',
      body: [
        'Gempa terjadi saat batuan tiba-tiba bergeser dan melepaskan energi. Energi itu merambat sebagai gelombang seismik.',
        'Gelombang P (primer) membuat batuan merapat dan merenggang searah rambatan. Gelombang ini paling cepat, jadi tiba lebih dulu. Gelombang S (sekunder) menggoyang tegak lurus arah rambatan, lebih lambat, dan tidak bisa merambat di zat cair.',
      ],
    },
    {
      heading: 'Saat terjadi gempa',
      body: [
        'Lindungi kepala, berlindung di bawah meja yang kuat, dan jauhi kaca. Bila berada di pantai dan guncangan kuat atau lama, segera menjauh ke tempat tinggi tanpa menunggu pengumuman. Ikuti informasi resmi BMKG.',
      ],
    },
  ],
  tryThis: [
    'Ikuti titik kuning. Apakah ia berpindah jauh?',
    'Mengapa gelombang S tidak bisa lewat inti luar Bumi yang cair?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/seismogram'),
  sliders: [range('distance', 'Jarak stasiun ke gempa', 'km', 20, 600, 10, 150)],
  lesson: [
    {
      heading: 'Membaca jarak dari selisih waktu',
      body: [
        'Kedua gelombang berangkat bersamaan, tetapi P lebih cepat. Makin jauh stasiun, makin besar selisih waktu tibanya.',
      ],
      formulas: [
        't<sub>P</sub> = d / v<sub>P</sub>',
        't<sub>S</sub> = d / v<sub>S</sub>',
        'd = Δt / (1/v<sub>S</sub> − 1/v<sub>P</sub>)',
      ],
    },
    {
      heading: 'Contoh',
      body: [
        'Pada jarak 150 km, P tiba setelah 25,0 s dan S setelah 42,9 s. Selisihnya 17,9 s. Cepat rambat 6 dan 3,5 km/s adalah contoh untuk kerak Bumi; nilai asli bergantung pada batuan.',
      ],
    },
  ],
  tryThis: [
    'Ubah jarak menjadi dua kali. Apa yang terjadi pada selisih S − P?',
    'Jika selisihnya 30 s, berapa jaraknya?',
    'Gelombang P bisa memberi peringatan beberapa detik. Mengapa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/locate'),
  sliders: [range('east', 'Posisi gempa ke timur', 'km', 20, 380, 10, 220), range('south', 'Posisi gempa ke selatan', 'km', 20, 250, 10, 130), range('magnitude', 'Magnitudo (M)', '', 3, 8, 0.1, 5)],
  lesson: [
    {
      heading: 'Tiga stasiun, satu titik',
      body: [
        'Satu stasiun hanya tahu jarak, sehingga gempa bisa berada di mana saja pada sebuah lingkaran. Dua lingkaran umumnya berpotongan di dua titik. Lingkaran ketiga memilih satu titik: episentrum, yaitu titik di permukaan tepat di atas sumber gempa.',
        'Model ini mengabaikan kedalaman sumber dan menganggap gelombang berjalan lurus dengan kecepatan tetap.',
      ],
    },
    {
      heading: 'Magnitudo dan energi',
      body: [
        'Skala magnitudo bersifat logaritmik. Naik satu angka berarti energi sekitar 32 kali lebih besar.',
      ],
      formulas: [
        'log₁₀E = 1,5 M + 4,8',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan lihat lingkaran membesar sampai bertemu.',
    'Bandingkan energi M 5 dan M 7.',
    'Pindahkan gempa dekat stasiun A. Lingkaran mana yang paling kecil?',
  ],
};

const manifest: ModuleManifest = {
  id: 'seismic',
  title: 'Gempa Bumi dan Gelombang Seismik',
  summary: 'Bandingkan gelombang P dan S, hitung jarak gempa dari seismogram, dan temukan episentrum dengan tiga stasiun.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
