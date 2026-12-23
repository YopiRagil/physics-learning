import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-vortex-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/drain'),
  sliders: [
    range('top', 'Laju air terbesar', 'm/s', 0.2, 1.2, 0.05, 0.8),
    range('core', 'Jari-jari inti (a)', 'cm', 1, 5, 0.5, 3),
    range('leaf', 'Jarak daun dari tengah (r)', 'cm', 1, 15, 0.5, 8),
  ],
  lesson: [
    {
      heading: 'Makin ke tengah makin cepat',
      body: [
        'Air yang bergerak menuju lubang berputar makin cepat, seperti penari yang menarik tangannya ke badan. Hasil kali laju dan jaraknya tetap.',
        'Tekan Mulai dan bandingkan bintik putih di dalam dan di luar.',
      ],
      formulas: ['di luar inti: v = v<sub>maks</sub> a / r'],
    },
    {
      heading: 'Inti yang berputar seperti roda',
      body: [
        'Laju tidak mungkin naik tanpa batas. Di bagian tengah, gesekan antarlapisan air membuat semuanya berputar bersama seperti roda, sehingga tepat di pusat lajunya nol.',
      ],
      formulas: ['di dalam inti: v = v<sub>maks</sub> r / a'],
    },
    {
      heading: 'Mengapa permukaannya cekung?',
      body: [
        'Air yang berputar harus didorong ke arah pusat. Dorongan itu datang dari air di luar yang permukaannya lebih tinggi. Makin cepat putarannya, makin dalam cekungannya.',
      ],
      formulas: ['kedalaman = v<sub>maks</sub>² / g'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Laju terbesar 0,8 m/s di tepi inti 3 cm. Daun berjarak 8 cm.',
      ],
      steps: [
        { text: 'Laju daun:', formula: '0,8 × 3 / 8 = 0,30 m/s' },
        { text: 'Sekali berputar:', formula: '2π × 0,08 / 0,30 = 1,68 s' },
        { text: 'Kedalaman cekungan:', formula: '0,8² / 9,81 = 0,065 m = 6,5 cm' },
      ],
    },
    {
      heading: 'Bagaimana dengan arah putarnya?',
      body: [
        'Sering dikatakan bahwa putaran Bumi menentukan arah pusaran wastafel. Pada ukuran sekecil itu pengaruhnya jauh terlalu lemah. Arahnya ditentukan oleh bentuk bak dan gerak air sebelumnya.',
      ],
    },
  ],
  tryThis: [
    'Geser daun dari 15 cm ke 1 cm. Di mana daun bergerak paling cepat?',
    'Naikkan laju terbesar dua kali lipat, dari 0,4 ke 0,8 m/s. Berapa kali cekungannya lebih dalam?',
    'Aduk teh di dalam gelas. Apakah permukaannya mirip bagian dalam atau bagian luar pusaran ini?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tornado'),
  sliders: [
    range('top', 'Angin terkencang', 'km/jam', 100, 480, 10, 250),
    range('core', 'Jari-jari inti (a)', 'm', 20, 300, 10, 50),
    range('distance', 'Jarak rumah dari tengah (r)', 'm', 10, 1000, 10, 150),
  ],
  lesson: [
    {
      heading: 'Pusaran yang sama, di udara',
      body: [
        'Tornado mengikuti pola yang sama dengan pusaran air: inti yang berputar bersama, dan angin yang melemah sebanding 1/r di luarnya. Lebar tornado biasanya sekitar 80 m, tetapi yang terbesar bisa lebih dari 3 km.',
        'Tekan Mulai untuk memutar corongnya.',
      ],
    },
    {
      heading: 'Tekanan rendah di tengah',
      body: [
        'Udara yang berputar butuh gaya ke arah pusat, dan gaya itu datang dari selisih tekanan. Untuk pusaran ini, tekanan di tengah turun sebesar ρ v².',
      ],
      formulas: ['Δp = ρ v<sub>maks</sub>²'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Angin terkencang 250 km/jam, inti 50 m, rumah berjarak 150 m, kerapatan udara 1,15 kg/m³.',
      ],
      steps: [
        { text: 'Angin terkencang dalam m/s:', formula: '250 / 3,6 = 69,4 m/s' },
        { text: 'Tekanan turun di tengah:', formula: '1,15 × 69,4² = 5.546 Pa = 55 hPa' },
        { text: 'Angin di rumah:', formula: '250 × 50 / 150 = 83 km/jam' },
        { text: 'Dorongannya tiap m² dinding:', formula: '½ × 1,15 × 23,1² = 308 N' },
      ],
    },
    {
      heading: 'Skala EF',
      body: [
        'Kekuatan tornado dinyatakan dari EF0 (mulai 105 km/jam) sampai EF5 (mulai 323 km/jam). Kelasnya ditentukan dari kerusakan yang ditinggalkan, karena angin di dalamnya sangat sulit diukur langsung.',
        'Di Indonesia, angin puting beliung adalah kejadian sejenis yang umumnya lebih lemah dan singkat.',
      ],
    },
  ],
  tryThis: [
    'Pindahkan rumah dari 150 m ke 300 m. Berapa kali dorongan pada dindingnya berkurang?',
    'Kelas EF berapa yang tekanan tengahnya turun sekitar 100 hPa?',
    'Perbesar inti menjadi 200 m tanpa mengubah angin terkencang. Mengapa rumahnya lebih berbahaya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cyclone'),
  sliders: [
    range('deficit', 'Tekanan di mata lebih rendah (Δp)', 'hPa', 10, 100, 5, 50),
    range('core', 'Jari-jari dinding mata', 'km', 15, 80, 5, 30),
    range('latitude', 'Lintang (utara positif)', '°', -25, 25, 1, -12),
  ],
  lesson: [
    {
      heading: 'Mesin yang digerakkan laut hangat',
      body: [
        'Siklon tropis tumbuh di atas laut yang hangat, umumnya paling sedikit 26–27 °C. Uap air naik, mengembun, dan melepas kalor, sehingga tekanan di pusatnya turun dan udara tersedot masuk.',
        'Tekan Mulai untuk memutar awannya.',
      ],
    },
    {
      heading: 'Bumi yang memberi arah',
      body: [
        'Udara yang menuju pusat dibelokkan oleh putaran Bumi: ke kanan di belahan utara, ke kiri di belahan selatan. Akibatnya siklon berputar berlawanan arah jarum jam di utara, dan searah jarum jam di selatan.',
      ],
      formulas: ['f = 2 Ω sin φ'],
    },
    {
      heading: 'Keseimbangan angin gradien',
      body: [
        'Selisih tekanan menarik udara ke pusat. Sebagian tarikan itu membelokkan udara menjadi lingkaran, sisanya diimbangi gaya Coriolis.',
      ],
      formulas: ['v² / r + f v = (1/ρ) dp/dr', 'v = −f r / 2 + √(f² r² / 4 + (r/ρ) dp/dr)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Tekanan mata 50 hPa lebih rendah, dinding mata 30 km. Untuk profil tekanan contoh ini, di dinding mata (r/ρ) dp/dr = 1,5 Δp / (ρ e).',
      ],
      steps: [
        { text: 'Bagian tekanannya:', formula: '1,5 × 5.000 / (1,15 × 2,718) = 2.399 m²/s²' },
        { text: 'Tanpa gaya Coriolis:', formula: 'v = √2.399 = 49 m/s = 176 km/jam' },
        { text: 'Dengan lintang 12°, f r / 2 = 0,45 m/s:', formula: 'v = 48,5 m/s = 175 km/jam' },
      ],
    },
    {
      heading: 'Mengapa Indonesia jarang dilewati?',
      body: [
        'Di dekat khatulistiwa, f hampir nol, sehingga udara langsung mengisi tekanan rendah sebelum sempat berputar. Siklon jarang terbentuk di dalam 5° dari khatulistiwa. Dampaknya tetap bisa terasa sebagai hujan lebat dan ombak tinggi.',
      ],
    },
  ],
  tryThis: [
    'Ubah lintang dari −12° ke 12°. Apa yang berubah, dan apa yang tetap?',
    'Naikkan Δp dua kali, dari 50 ke 100 hPa. Mengapa anginnya hanya menjadi sekitar 1,4 kali?',
    'Bandingkan peran gaya Coriolis di dinding mata dan pada 300 km. Di mana lebih penting?',
  ],
};


const manifest: ModuleManifest = {
  id: 'vortex',
  title: 'Pusaran: Air, Tornado, dan Siklon',
  summary: 'Putar air sampai permukaannya cekung, ukur angin dan tekanan tornado, lalu bangun siklon tropis di kedua belahan Bumi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
