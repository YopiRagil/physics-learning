import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-water-waves-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/tsunami'),
  sliders: [
    range('ocean', 'Kedalaman laut lepas (h)', 'm', 1000, 6000, 500, 4000),
    range('height', 'Tinggi gelombang di laut lepas', 'm', 0.3, 1, 0.1, 0.5),
    range('period', 'Periode gelombang', 'menit', 10, 30, 1, 20),
  ],
  lesson: [
    {
      heading: 'Tsunami bukan ombak biasa',
      body: [
        'Ombak biasa digerakkan angin. Tsunami muncul saat dasar laut bergerak tiba-tiba, misalnya karena gempa, sehingga seluruh air dari permukaan sampai dasar ikut bergerak.',
        'Tekan Mulai dan ikuti satu puncak dari laut lepas sampai ke dekat pantai.',
      ],
    },
    {
      heading: 'Makin dangkal, makin lambat',
      body: [
        'Panjang gelombang tsunami jauh lebih besar daripada kedalaman laut. Untuk gelombang seperti ini, kelajuannya hanya bergantung pada kedalaman.',
      ],
      formulas: ['v = √(g h)'],
    },
    {
      heading: 'Mengapa makin tinggi?',
      body: [
        'Bagian depan melambat lebih dulu, sehingga bagian belakang menyusul dan gelombangnya memendek. Energinya terkumpul di air yang lebih sedikit, jadi gelombangnya meninggi. Aturan ini disebut hukum Green.',
      ],
      formulas: ['H = H₀ (h₀ / h)<sup>1/4</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Laut lepas 4.000 m, tinggi 0,5 m, periode 20 menit, lalu air sedalam 10 m.',
      ],
      steps: [
        { text: 'Kelajuan di laut lepas:', formula: '√(9,81 × 4.000) = 198 m/s = 713 km/jam' },
        { text: 'Panjang gelombangnya:', formula: '198 m/s × 1.200 s = 238 km' },
        { text: 'Kelajuan di air sedalam 10 m:', formula: '√(9,81 × 10) = 9,9 m/s = 36 km/jam' },
        { text: 'Tinggi di sana:', formula: '0,5 × (4.000 / 10)^(1/4) = 2,2 m' },
      ],
    },
    {
      heading: 'Bila berada di pantai',
      body: [
        'Gambar ini model belajar, bukan alat peringatan. Informasi dan arahan resmi tentang tsunami di Indonesia berasal dari BMKG dan pemerintah daerah.',
      ],
    },
  ],
  tryThis: [
    'Berapa lama tsunami menempuh 500 km bila laut lepasnya sedalam 6.000 m, dan bila hanya 1.000 m?',
    'Kapal di laut lepas sering tidak merasakan tsunami. Bandingkan tinggi dan panjang gelombangnya untuk menjelaskan mengapa.',
    'Ubah periodenya. Besaran mana yang berubah dan mana yang tetap?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/orbits'),
  sliders: [
    range('depth', 'Kedalaman air (h)', 'm', 1, 60, 1, 20),
    range('period', 'Periode ombak (T)', 's', 4, 14, 1, 6),
    range('height', 'Tinggi ombak (H)', 'm', 0.5, 3, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Ombaknya berjalan, airnya tidak',
      body: [
        'Tekan Mulai dan ikuti satu titik kuning. Puncak ombak terus maju, tetapi air di satu tempat hanya berputar dan hampir kembali ke tempat semula.',
        'Di air dalam lintasannya lingkaran yang makin kecil ke bawah. Di air dangkal lintasannya pipih, dan air di dasar bergerak bolak-balik.',
      ],
    },
    {
      heading: 'Satu rumus untuk semua kedalaman',
      body: [
        'Panjang gelombang λ terikat pada periode dan kedalaman. Rumusnya tidak bisa diselesaikan langsung, jadi komputer mencarinya dengan menghitung berulang.',
      ],
      formulas: ['ω² = g k tanh(k h)', 'k = 2π / λ', 'ω = 2π / T'],
    },
    {
      heading: 'Dua keadaan ujung',
      body: [
        'Air dalam (h lebih dari λ/2): dasar tidak terasa, dan ombak berperiode panjang lebih cepat. Air dangkal (h kurang dari λ/20): semua ombak sama cepat, hanya bergantung kedalaman.',
      ],
      formulas: ['dalam: c = g T / 2π', 'dangkal: c = √(g h)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Ombak berperiode 6 s.',
      ],
      steps: [
        { text: 'Di air dalam:', formula: 'λ = 9,81 × 6² / 2π = 56,2 m' },
        { text: 'Di air sedalam 2 m (dari rumus lengkap):', formula: 'λ = 25,6 m' },
        { text: 'Kelajuannya di sana:', formula: 'c = 25,6 / 6 = 4,26 m/s' },
        { text: 'Rumus air dangkal memberi:', formula: '√(9,81 × 2) = 4,43 m/s, selisih 4%' },
      ],
    },
    {
      heading: 'Energi berjalan lebih lambat',
      body: [
        'Di air dalam, energi hanya berjalan setengah kelajuan puncak. Karena itu puncak ombak muncul di belakang rombongan dan hilang di depannya.',
      ],
      formulas: ['c<sub>g</sub> = ½ c [1 + 2kh / sinh(2kh)]'],
    },
  ],
  tryThis: [
    'Dengan periode 12 s dan kedalaman 2 m, bandingkan kelajuannya dengan √(g h).',
    'Pada kedalaman berapa ombak berperiode 6 s mulai tergolong air dalam?',
    'Buat ombak setinggi 2 m di air sedalam 2 m. Mengapa ombak ini tidak mungkin bertahan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/beach'),
  sliders: [
    range('angle', 'Sudut datang di laut dalam (θ₀)', '°', 0, 60, 5, 35),
    range('period', 'Periode ombak (T)', 's', 5, 14, 1, 9),
    range('height', 'Tinggi di laut dalam (H₀)', 'm', 0.5, 3, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Mengapa ombak datang hampir sejajar pantai?',
      body: [
        'Ombak datang miring, tetapi ujung yang lebih dulu sampai di air dangkal melambat lebih dulu. Ujung lainnya menyusul, sehingga garis puncaknya berputar makin sejajar pantai.',
        'Tekan Mulai dan lihat garis terang yang membelok.',
      ],
      formulas: ['sin θ / c = tetap'],
    },
    {
      heading: 'Tiga hal mengubah tinggi ombak',
      body: [
        'Energi yang berjalan lebih lambat membuat ombak meninggi. Pembelokan menyebarkan energi pada garis puncak yang lebih panjang, sehingga ombak sedikit merendah. Terakhir, ombak yang terlalu tinggi akan pecah.',
      ],
      formulas: ['H = H₀ √(c<sub>g0</sub> / c<sub>g</sub>) √(cos θ₀ / cos θ)'],
    },
    {
      heading: 'Kapan ombak pecah?',
      body: [
        'Ombak pecah saat terlalu curam untuk panjang dan kedalamannya. Batas teorinya diberikan kriteria Miche.',
      ],
      formulas: ['H<sub>maks</sub> = 0,142 λ tanh(2π h / λ)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: 35°, periode 9 s, tinggi 1,5 m. Ombak pecah di air sedalam 2,01 m, tempat λ = 39,3 m.',
      ],
      steps: [
        { text: 'Panjang gelombang di laut dalam:', formula: 'λ₀ = 9,81 × 9² / 2π = 126,4 m' },
        { text: 'Periode tetap, jadi c sebanding dengan λ:', formula: 'sin θ = sin 35° × 39,3 / 126,4 = 0,178' },
        { text: 'Sudut saat pecah:', formula: 'θ = 10,3°' },
        { text: 'Tinggi saat pecah:', formula: '0,142 × 39,3 × tanh(0,321) = 1,73 m' },
      ],
    },
  ],
  tryThis: [
    'Naikkan tinggi ombak menjadi 3 m. Apakah ia pecah lebih jauh dari pantai?',
    'Bandingkan sudut saat pecah untuk periode 6 s dan 14 s. Ombak mana yang lebih membelok?',
    'Ubah sudut menjadi 0°. Bagian rumus mana yang tidak berpengaruh lagi?',
  ],
};


const manifest: ModuleManifest = {
  id: 'water-waves',
  title: 'Ombak dan Tsunami',
  summary: 'Lihat tsunami melambat dan meninggi menuju pantai, air yang berputar di bawah ombak, dan ombak yang membelok lalu pecah.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
