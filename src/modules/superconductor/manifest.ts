import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-superconductor-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/levitation'),
  sliders: [
    {
      id: 'plate',
      label: 'Bahan pelat',
      kind: 'choice',
      options: [
        { value: 'ybco', label: 'YBCO' },
        { value: 'niobium', label: 'Niobium' },
      ],
      default: 'ybco',
    },
    {
      id: 'coolant',
      label: 'Pendingin',
      kind: 'choice',
      options: [
        { value: 'nitrogen', label: 'Nitrogen cair' },
        { value: 'helium', label: 'Helium cair' },
      ],
      default: 'nitrogen',
    },
    range('side', 'Sisi kubus magnet', 'mm', 3, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Hambatan yang benar-benar nol',
      body: [
        'Logam biasa makin baik menghantar saat didinginkan, tetapi hambatannya tidak pernah habis. Pada beberapa bahan, hambatan mendadak menjadi nol di bawah suhu tertentu. Bahan itu disebut superkonduktor, dan suhunya disebut suhu kritis.',
        'Tekan Mulai untuk mendinginkan pelat dari suhu kamar.',
      ],
      formulas: ['R = 0 bila T < T<sub>c</sub>'],
    },
    {
      heading: 'Mengapa magnetnya melayang?',
      body: [
        'Superkonduktor menolak medan magnet. Arus muncul di permukaan pelat dan membuat medan yang persis melawan medan magnet itu. Karena hambatannya nol, arus ini tidak pernah habis, dan magnet tetap tertahan di udara.',
      ],
    },
    {
      heading: 'Pendingin menentukan pilihan bahan',
      body: [
        'Helium cair (4,2 K) cukup dingin untuk niobium, tetapi mahal. YBCO sudah bekerja di dalam nitrogen cair (77 K) yang jauh lebih murah.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Seberapa dingin suhu-suhu itu dalam derajat Celsius?',
      ],
      steps: [
        { text: 'Suhu kritis YBCO:', formula: '92 − 273 = −181 °C' },
        { text: 'Nitrogen cair:', formula: '77 − 273 = −196 °C, cukup dingin' },
        { text: 'Suhu kritis niobium:', formula: '9,26 − 273 = −264 °C, nitrogen cair tidak cukup' },
      ],
    },
    {
      heading: 'Untuk apa?',
      body: [
        'Kumparan superkonduktor membawa arus sangat besar tanpa menjadi panas. Magnet pada mesin MRI dan pemercepat partikel memakainya.',
      ],
    },
  ],
  tryThis: [
    'Pasang niobium di nitrogen cair. Apa yang terjadi, dan mengapa?',
    'Ganti pendinginnya dengan helium. Bahan mana yang melayangkan magnet?',
    'Perbesar magnet dari 5 mm menjadi 10 mm. Apakah tinggi layangnya ikut menjadi dua kali?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/meissner'),
  sliders: [
    {
      id: 'metal',
      label: 'Logam',
      kind: 'choice',
      options: [
        { value: 'lead', label: 'Timbal' },
        { value: 'mercury', label: 'Raksa' },
        { value: 'tin', label: 'Timah' },
      ],
      default: 'lead',
    },
    range('temperature', 'Suhu akhir (T)', 'K', 1, 9, 0.2, 4.2),
    range('field', 'Medan magnet luar (B)', 'mT', 0, 100, 1, 30),
  ],
  lesson: [
    {
      heading: 'Bukan sekadar penghantar sempurna',
      body: [
        'Bayangkan penghantar tanpa hambatan yang didinginkan di dalam medan. Medan yang sudah ada di dalamnya akan terkunci di sana. Superkonduktor berbeda: saat melewati suhu kritis, ia mendorong medan itu keluar. Inilah efek Meissner.',
        'Tekan Mulai dan lihat garis medan keluar dari bola.',
      ],
    },
    {
      heading: 'Dua batas: suhu dan medan',
      body: [
        'Medan yang terlalu kuat merusak keadaan superkonduktor. Makin dekat ke suhu kritis, makin lemah medan yang bisa ditahan.',
      ],
      formulas: ['B<sub>c</sub>(T) = B<sub>c</sub>(0) [1 − (T / T<sub>c</sub>)²]'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Timbal pada 4,2 K: T_c = 7,19 K dan B_c(0) = 80 mT.',
      ],
      steps: [
        { text: 'Perbandingan suhu:', formula: '4,2 / 7,19 = 0,584' },
        { text: 'Medan kritisnya:', formula: '80 × (1 − 0,584²) = 52,7 mT' },
        { text: 'Medan luar 30 mT:', formula: '30 < 2/3 × 52,7 = 35,1, jadi seluruhnya terdorong keluar' },
      ],
    },
    {
      heading: 'Mengapa bola ditembus lebih awal?',
      body: [
        'Garis medan yang terdorong ke samping berdesakan di khatulistiwa bola, sehingga medan di sana 1,5 kali medan luar. Mulai dari 2/3 medan kritis, sebagian bola menjadi logam biasa dan medan masuk sebagian.',
      ],
      formulas: ['B<sub>dalam</sub> = 3B − 2B<sub>c</sub>, untuk 2/3 B<sub>c</sub> < B < B<sub>c</sub>'],
    },
  ],
  tryThis: [
    'Naikkan medan luar perlahan pada 4,2 K. Pada medan berapa bola timbal mulai ditembus, dan kapan ditembus penuh?',
    'Dengan medan 30 mT, berapa suhu tertinggi yang masih membuat timbal superkonduktor? (5,6 K bila digeser per 0,2 K)',
    'Mengapa raksa pada 4,2 K tidak pernah menjadi superkonduktor?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/squid'),
  sliders: [
    range('side', 'Sisi cincin', 'µm', 10, 50, 5, 20),
    range('field', 'Medan magnet (B)', 'µT', 0, 10, 0.1, 1),
    range('bias', 'Arus yang dialirkan (I)', 'µA', 20, 30, 1, 22),
  ],
  lesson: [
    {
      heading: 'Fluks magnet dalam satuan terkecil',
      body: [
        'Di dalam superkonduktor, semua elektron berpasangan dan bergerak sebagai satu gelombang. Gelombang itu harus menyambung dengan dirinya sendiri setelah sekali mengelilingi cincin. Akibatnya fluks magnet terkait dengan satu satuan terkecil, kuantum fluks.',
      ],
      formulas: ['Φ₀ = h / 2e = 2,068 × 10<sup>−15</sup> Wb'],
    },
    {
      heading: 'Dua jalan yang berinterferensi',
      body: [
        'Arus melewati cincin lewat dua sambungan lemah, mirip cahaya lewat dua celah. Medan magnet menggeser fase kedua jalan, sehingga arus terbesar yang bisa lewat tanpa tegangan naik turun secara berkala.',
        'Tekan Mulai untuk menaikkan medan dari 0 sampai 10 µT.',
      ],
      formulas: ['I<sub>c</sub> = 2 I₀ |cos(π Φ / Φ₀)|', 'V = (R / 2) √(I² − I<sub>c</sub>²)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Cincin 20 µm × 20 µm, medan 1 µT, arus 22 µA.',
      ],
      steps: [
        { text: 'Luas cincin:', formula: 'A = (20 × 10⁻⁶)² = 4 × 10⁻¹⁰ m²' },
        { text: 'Fluksnya:', formula: 'Φ = 10⁻⁶ × 4 × 10⁻¹⁰ = 4 × 10⁻¹⁶ Wb = 0,19 Φ₀' },
        { text: 'Arus terbesar tanpa tegangan:', formula: '20 × cos(0,19 π) = 16,4 µA' },
        { text: 'Tegangannya:', formula: '1 Ω × √(22² − 16,4²) = 14,6 µV' },
      ],
    },
    {
      heading: 'Pengukur medan yang sangat peka',
      body: [
        'Alat ini disebut SQUID. Perubahan kecil dari satu periode saja sudah mengubah tegangan, sehingga medan yang jauh lebih lemah daripada medan Bumi dapat diukur, misalnya medan dari kegiatan otak.',
      ],
    },
  ],
  tryThis: [
    'Berapa periode medannya untuk cincin 10 µm dan 50 µm? Mana yang lebih peka?',
    'Pada fluks berapa tegangannya paling besar?',
    'Naikkan arus menjadi 30 µA. Mengapa naik turunnya tegangan menjadi lebih kecil?',
  ],
};


const manifest: ModuleManifest = {
  id: 'superconductor',
  title: 'Superkonduktor',
  summary: 'Dinginkan pelat sampai magnet melayang, lihat medan terdorong keluar dari logam, dan ukur medan yang sangat lemah dengan cincin kuantum.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
