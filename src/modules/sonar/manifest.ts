import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-sonar-design.md.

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
  scene: () => import('./scenes/echo'),
  sliders: [range('distance', 'Jarak ke dinding', 'm', 5, 700, 5, 100)],
  lesson: [
    {
      heading: 'Pemantulan bunyi',
      body: [
        'Bunyi dapat dipantulkan permukaan keras. Pantulan yang terdengar terpisah dari suara asli disebut gema. Bila datang terlalu cepat sehingga bercampur, disebut gaung.',
        'Telinga kira-kira perlu selang 0,1 detik untuk memisahkannya, artinya jarak minimal sekitar 17 m di udara.',
      ],
      formulas: [
        't = 2d / v',
      ],
    },
  ],
  tryThis: [
    'Cari jarak terkecil yang masih memberi gema terpisah.',
    'Jika gema terdengar setelah 2 s, berapa jarak tebingnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/seabed'),
  sliders: [range('position', 'Posisi kapal', '', 0, 100, 1, 30)],
  lesson: [
    {
      heading: 'Sonar',
      body: [
        'Kapal memancarkan pulsa bunyi ke bawah lalu mengukur waktu sampai pantulannya kembali. Dari waktu itu diperoleh kedalaman. Kelelawar dan lumba-lumba memakai cara serupa (ekolokasi).',
      ],
      formulas: [
        'kedalaman = v × t / 2',
      ],
    },
    {
      heading: 'Mengapa dibagi dua',
      body: [
        'Waktu yang diukur adalah perjalanan pergi dan pulang, sedangkan kedalaman hanya satu arah.',
      ],
    },
  ],
  tryThis: [
    'Geser kapal dan gambarkan bentuk dasar laut.',
    'Jika waktu pantul 0,8 s, berapa kedalamannya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ultrasound'),
  sliders: [{ id: 'boundary', label: 'Batas bahan', kind: 'choice', options: [{ value: 'fat', label: 'Lemak–otot' }, { value: 'bone', label: 'Otot–tulang' }, { value: 'air', label: 'Udara–kulit' }], default: 'fat' }, range('frequency', 'Frekuensi', 'MHz', 1, 15, 1, 5)],
  lesson: [
    {
      heading: 'Impedansi akustik',
      body: [
        'Di batas dua bahan, sebagian bunyi dipantulkan. Makin beda impedansi akustiknya, makin kuat pantulannya.',
        'Batas udara dan kulit memantulkan hampir seluruh bunyi. Karena itu pemeriksaan USG memakai gel supaya tidak ada udara di antara alat dan kulit.',
      ],
      formulas: [
        'R = ((Z₂ − Z₁)/(Z₂ + Z₁))²',
      ],
    },
    {
      heading: 'Frekuensi dan ketelitian',
      body: [
        'Frekuensi lebih tinggi berarti panjang gelombang lebih pendek sehingga detail lebih halus, tetapi bunyi lebih cepat melemah dan tidak menembus sedalam frekuensi rendah.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan pantulan ketiga batas. Mengapa gel diperlukan?',
    'Berapa panjang gelombang pada 2 MHz dan 10 MHz?',
  ],
};

const manifest: ModuleManifest = {
  id: 'sonar',
  title: 'Gema, Sonar, dan USG',
  summary: 'Ukur jarak dari pantulan bunyi: gema di tebing, sonar kapal, dan pantulan ultrasonik di dalam tubuh.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
