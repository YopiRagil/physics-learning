import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-weather-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cycle'),
  sliders: [
    range('power', 'Energi matahari untuk menguapkan', 'W/m²', 20, 200, 10, 100),
    range('days', 'Lama air di udara', 'hari', 1, 14, 1, 9),
  ],
  lesson: [
    {
      heading: 'Air yang berputar',
      body: [
        'Matahari memanaskan laut, dan sebagian airnya menguap. Uap naik, mendingin, lalu mengembun menjadi titik-titik air yang kita lihat sebagai awan. Bila titiknya cukup besar, air turun sebagai hujan dan mengalir kembali ke laut.',
        'Tekan Mulai untuk mengikuti satu putaran penuh.',
      ],
    },
    {
      heading: 'Hujan dimulai dari energi',
      body: [
        'Menguapkan air butuh banyak energi: sekitar 2,45 juta joule untuk tiap kilogram. Energi itu datang dari Matahari.',
      ],
      formulas: ['penguapan = P × 86.400 / L'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Rata-rata 100 W/m² dipakai untuk menguapkan air.',
      ],
      steps: [
        { text: 'Energi sehari tiap m²:', formula: '100 × 86.400 = 8.640.000 J' },
        { text: 'Air yang menguap:', formula: '8.640.000 / 2.450.000 = 3,5 kg, setebal 3,5 mm' },
        { text: 'Selama 9 hari:', formula: '9 × 3,5 = 32 mm' },
      ],
    },
    {
      heading: 'Laut adalah sumber utamanya',
      body: [
        'Sekitar 86% penguapan di Bumi berasal dari laut. Rata-rata air berada di udara sekitar 9 hari sebelum turun lagi. Garam tidak ikut menguap, sehingga hujan berair tawar.',
      ],
    },
  ],
  tryThis: [
    'Gandakan energinya dari 100 ke 200 W/m². Menjadi berapa penguapannya?',
    'Berapa meter kubik air yang menguap tiap hari dari laut seluas 1 km² pada 100 W/m²?',
    'Mengapa jemuran lebih cepat kering di siang yang cerah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/breeze'),
  sliders: [
    range('hour', 'Pukul', 'jam', 0, 24, 0.5, 13),
    range('swing', 'Naik turun suhu darat', '°C', 2, 10, 1, 5),
    range('cloud', 'Awan', '%', 0, 100, 10, 0),
  ],
  lesson: [
    {
      heading: 'Darat dan laut tidak sama cepat',
      body: [
        'Matahari menyinari darat dan laut bersama-sama. Darat cepat panas dan cepat dingin. Laut berubah pelan karena kalor jenis air besar dan panasnya tersebar ke air yang lebih dalam.',
        'Tekan Mulai untuk melihat satu hari penuh.',
      ],
    },
    {
      heading: 'Angin laut dan angin darat',
      body: [
        'Siang hari, udara di atas darat yang panas memuai dan naik. Udara yang lebih sejuk dari laut mengalir menggantikannya: itulah angin laut. Malam hari darat lebih dingin daripada laut, dan anginnya berbalik menjadi angin darat.',
      ],
      formulas: ['Δp = ρ g h ΔT / T'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pukul 13 suhu darat 32,6 °C dan laut 27,2 °C. Tebal udara yang bergerak dianggap 500 m.',
      ],
      steps: [
        { text: 'Beda suhu:', formula: '32,6 − 27,2 = 5,4 °C' },
        { text: 'Beda tekanan:', formula: '1,2 × 9,81 × 500 × 5,4 / 300 = sekitar 105 Pa' },
        { text: 'Laju angin dalam model ini:', formula: '0,4 × √(2 × 105 / 1,2) = 5,3 m/s' },
      ],
    },
    {
      heading: 'Nelayan memakai angin ini',
      body: [
        'Nelayan perahu layar berangkat pada malam hari dengan angin darat dan pulang siang hari dengan angin laut. Angin laut juga membawa uap air, sehingga awan sering tumbuh di atas daratan pada siang hari.',
      ],
    },
  ],
  tryThis: [
    'Cari pukul berapa pada malam hari angin mulai berbalik menjadi angin darat.',
    'Tutupi langit dengan awan 100%. Apa yang terjadi pada angin pukul 13?',
    'Mengapa angin lebih lemah saat matahari baru terbenam?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/runoff'),
  sliders: [
    {
      id: 'land',
      label: 'Permukaan tanah',
      kind: 'choice',
      options: [
        { value: 'forest', label: 'Hutan' },
        { value: 'village', label: 'Desa dan kebun' },
        { value: 'city', label: 'Kota beton' },
      ],
      default: 'city',
    },
    range('rain', 'Lebat hujan (i)', 'mm/jam', 5, 100, 5, 40),
    range('lasting', 'Lama hujan', 'jam', 0.5, 6, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Ke mana air hujan pergi?',
      body: [
        'Sebagian air hujan meresap ke tanah atau tertahan di daun. Sisanya mengalir di permukaan menuju sungai. Beton dan aspal hampir tidak meresapkan air.',
        'Tekan Mulai untuk menurunkan hujan.',
      ],
      formulas: ['Q<sub>terbesar</sub> = C i A'],
    },
    {
      heading: 'Cepat atau lambat',
      body: [
        'Bukan hanya jumlahnya yang penting, tetapi juga waktunya. Hutan menahan air lalu melepaskannya pelan-pelan. Kota mengirim semuanya ke sungai hampir bersamaan, sehingga puncaknya tinggi.',
      ],
      formulas: ['Q(t) = C i A (1 − e<sup>−t/τ</sup>) selama hujan'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Hujan 40 mm/jam selama 2 jam di kota seluas 10 km², dengan C = 0,9 dan τ = 0,6 jam.',
      ],
      steps: [
        { text: 'Air hujan tiap detik:', formula: '0,040 × 10.000.000 / 3.600 = 111 m³/s' },
        { text: 'Yang mengalir paling banyak:', formula: '0,9 × 111 = 100 m³/s' },
        { text: 'Puncak setelah 2 jam:', formula: '100 × (1 − e^(−2/0,6)) = 96 m³/s' },
      ],
    },
    {
      heading: 'Mengurangi banjir',
      body: [
        'Taman, sumur resapan, kolam penampung, dan pohon memperkecil C atau memperbesar τ. Keduanya menurunkan puncak aliran.',
      ],
    },
    {
      heading: 'Batas model ini',
      body: [
        'Hutan yang tanahnya sudah jenuh air juga bisa mengirim banyak air. Di lereng yang curam alirannya lebih cepat. Angka di sini adalah contoh, bukan perhitungan banjir untuk tempat tertentu.',
      ],
    },
  ],
  tryThis: [
    'Ganti kota dengan hutan pada hujan yang sama. Menjadi berapa puncak debitnya?',
    'Berapa lebat hujan 2 jam yang mulai membuat sungai di kota meluap?',
    'Mengapa sungai di daerah hutan tetap berair lama setelah hujan berhenti?',
  ],
};


const manifest: ModuleManifest = {
  id: 'weather',
  title: 'Siklus Air dan Angin',
  summary: 'Ikuti air dari laut ke gunung, lihat angin berbalik saat malam, dan bandingkan hujan di hutan dan di kota.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
