import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-balloon-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/takeoff'),
  sliders: [
    range('inside', 'Suhu udara di dalam balon', '°C', 60, 120, 5, 90),
    range('volume', 'Volume balon (V)', 'm³', 1000, 4000, 100, 2800),
    range('mass', 'Beban seluruhnya', 'kg', 200, 1000, 20, 600),
  ],
  lesson: [
    {
      heading: 'Mengapa udara panas naik?',
      body: [
        'Udara yang dipanaskan mengembang, sehingga tiap meter kubiknya lebih ringan. Udara dingin di sekitarnya mendorong balon ke atas, sama seperti air mendorong pelampung.',
        'Tekan Mulai untuk melepas balon selama satu menit.',
      ],
    },
    {
      heading: 'Tiga berat yang dibandingkan',
      body: [
        'Menurut hukum Archimedes, gaya apung sama dengan berat udara yang digeser balon. Balon terbang bila udara yang digeser lebih berat daripada udara panas di dalamnya ditambah seluruh beban.',
      ],
      formulas: ['daya angkat = V (ρ<sub>luar</sub> − ρ<sub>dalam</sub>)', 'ρ = p / (R T)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: 2.800 m³, 90 °C di dalam, 15 °C di luar, beban 600 kg.',
      ],
      steps: [
        { text: 'Udara yang digeser:', formula: '2.800 × 1,225 = 3.430 kg' },
        { text: 'Udara panas di dalam balon:', formula: '2.800 × 0,972 = 2.722 kg' },
        { text: 'Daya angkat:', formula: '3.430 − 2.722 = 708 kg' },
        { text: 'Sisa untuk mempercepat balon ke atas:', formula: '708 − 600 = 108 kg' },
      ],
    },
    {
      heading: 'Mengapa balon harus besar?',
      body: [
        'Tiap meter kubik udara panas 90 °C hanya mengangkat sekitar seperempat kilogram. Untuk mengangkat beberapa orang, volumenya harus ribuan meter kubik.',
      ],
    },
  ],
  tryThis: [
    'Turunkan suhu dalam menjadi 75 °C. Apakah balon masih terbang?',
    'Pada 90 °C, berapa volume terkecil untuk membawa 600 kg? (2.400 m³ bila digeser per 100 m³)',
    'Naikkan suhu dari 90 °C ke 120 °C. Berapa kilogram tambahan daya angkatnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ceiling'),
  sliders: [
    range('inside', 'Suhu udara di dalam balon', '°C', 70, 110, 5, 90),
    range('mass', 'Beban seluruhnya', 'kg', 500, 1000, 20, 600),
    range('ground', 'Suhu udara di tanah', '°C', -5, 30, 1, 15),
  ],
  lesson: [
    {
      heading: 'Mengapa balon berhenti naik?',
      body: [
        'Makin tinggi, udara makin renggang. Udara yang digeser balon makin ringan, sehingga daya angkatnya berkurang. Balon berhenti naik saat daya angkat sama dengan beban.',
        'Tekan Mulai dan ikuti titik putih di grafik sampai bertemu garis merah.',
      ],
      formulas: ['V (p / R) (1/T<sub>luar</sub> − 1/T<sub>dalam</sub>) = m'],
    },
    {
      heading: 'Tekanan dan suhu terhadap ketinggian',
      body: [
        'Sampai sekitar 11 km, suhu rata-rata turun 6,5 °C tiap kilometer. Tekanan turun karena udara di atasnya makin sedikit.',
      ],
      formulas: ['T = T₀ − 6,5 °C/km × h', 'p = p₀ (T / T₀)<sup>5,26</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal, pada ketinggian 5.343 m.',
      ],
      steps: [
        { text: 'Suhu udara luar:', formula: '15 − 6,5 × 5,343 = −19,7 °C = 253,4 K' },
        { text: 'Tekanan:', formula: '101.325 × (253,4 / 288,15)^5,26 = 51.600 Pa' },
        { text: 'Daya angkat:', formula: '2.800 × 51.600 / 287 × (1/253,4 − 1/363,15) = 600 kg' },
      ],
    },
    {
      heading: 'Pagi lebih baik daripada siang',
      body: [
        'Yang menentukan adalah beda suhu di dalam dan di luar. Udara pagi yang dingin memberi daya angkat lebih besar dengan suhu dalam yang sama.',
      ],
    },
  ],
  tryThis: [
    'Naikkan suhu di tanah menjadi 25 °C. Mengapa balon tidak bisa terbang lagi?',
    'Berapa ketinggian tertinggi bila suhu di tanah 0 °C?',
    'Tambah beban 40 kg. Berapa meter ketinggian tertingginya turun?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/sounding'),
  sliders: [
    range('diameter', 'Garis tengah balon di tanah (d₀)', 'm', 1.2, 2.2, 0.1, 1.5),
    range('mass', 'Massa karet dan alat ukur', 'kg', 0.5, 3, 0.1, 1),
    range('burst', 'Garis tengah saat pecah', 'm', 5, 9, 0.5, 7),
    {
      id: 'gas',
      label: 'Gas pengisi',
      kind: 'choice',
      options: [
        { value: 'helium', label: 'Helium' },
        { value: 'hydrogen', label: 'Hidrogen' },
      ],
      default: 'helium',
    },
  ],
  lesson: [
    {
      heading: 'Balon yang mengembang',
      body: [
        'Balon cuaca membawa alat ukur suhu, tekanan, dan kelembapan. Karetnya lentur, jadi gas di dalamnya mengembang saat tekanan luar turun, sampai karetnya tidak kuat lagi dan pecah.',
        'Tekan Mulai untuk mengikuti seluruh perjalanannya.',
      ],
      formulas: ['d = d₀ (ρ₀ / ρ)<sup>1/3</sup>'],
    },
    {
      heading: 'Daya angkat tetap, tidak seperti balon udara panas',
      body: [
        'Volume gas bertambah persis sebanyak kerapatan udara berkurang. Massa udara yang digeser tetap, sehingga daya angkatnya juga tetap. Karena itu balon cuaca tidak punya ketinggian tertinggi; ia naik sampai pecah.',
      ],
      formulas: ['daya angkat = V₀ ρ₀ (1 − M<sub>gas</sub> / M<sub>udara</sub>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: helium, 1,5 m, beban 1 kg, pecah pada 7 m.',
      ],
      steps: [
        { text: 'Volume awal:', formula: 'V₀ = π × 1,5³ / 6 = 1,767 m³' },
        { text: 'Daya angkat helium:', formula: '1,767 × 1,225 × (1 − 4,003 / 28,96) = 1,87 kg' },
        { text: 'Kerapatan udara saat pecah:', formula: '1,225 × (1,5 / 7)³ = 0,0121 kg/m³' },
        { text: 'Atmosfer standar mencapai kerapatan itu pada:', formula: '32,6 km' },
      ],
    },
    {
      heading: 'Mengapa makin cepat?',
      body: [
        'Gaya angkat bersihnya tetap, tetapi udaranya makin renggang. Balon memang makin besar, namun hambatan pada kelajuan yang sama tetap berkurang, sehingga kelajuan naiknya bertambah pelan-pelan.',
      ],
      formulas: ['v = √(2 F / (ρ C<sub>d</sub> A)) ∝ ρ<sup>−1/6</sup>'],
    },
  ],
  tryThis: [
    'Isi balon lebih besar, 2 m. Mengapa ia pecah lebih rendah?',
    'Ganti helium dengan hidrogen. Berapa persen daya angkatnya bertambah, dan mengapa tidak dua kali lipat?',
    'Cari beban terbesar yang masih terangkat balon 1,5 m berisi helium. (1,8 kg)',
  ],
};


const manifest: ModuleManifest = {
  id: 'balloon',
  title: 'Balon Udara dan Balon Cuaca',
  summary: 'Terbangkan balon udara panas, cari ketinggian tertingginya, lalu ikuti balon cuaca sampai pecah di stratosfer.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
