import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-pressure-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/shoes'),
  sliders: [
    {
      id: 'shoe',
      label: 'Alas kaki',
      kind: 'choice',
      options: [
        { value: 'heel', label: 'Hak runcing' },
        { value: 'flat', label: 'Sepatu datar' },
        { value: 'snow', label: 'Sepatu salju' },
      ],
      default: 'flat',
    },
    {
      id: 'feet',
      label: 'Berdiri dengan',
      kind: 'choice',
      options: [
        { value: 'two', label: 'Dua kaki' },
        { value: 'one', label: 'Satu kaki' },
      ],
      default: 'two',
    },
    range('mass', 'Massa badan (m)', 'kg', 30, 90, 5, 50),
  ],
  lesson: [
    {
      heading: 'Berat yang sama, jejak yang berbeda',
      body: [
        'Orang yang sama bisa terbenam di lumpur atau berjalan di atasnya. Beratnya tidak berubah. Yang berubah adalah luas alas kakinya.',
        'Tekan Mulai untuk menurunkan orangnya ke tanah lembek.',
      ],
    },
    {
      heading: 'Tekanan',
      body: [
        'Tekanan adalah gaya tekan yang dibagi luas bidang tekannya. Satuannya pascal (Pa): 1 newton pada tiap meter persegi.',
      ],
      formulas: ['p = F / A'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Massa badan 50 kg berdiri dengan dua sepatu datar, masing-masing seluas 220 cm².',
      ],
      steps: [
        { text: 'Berat badan:', formula: '50 × 9,81 = 491 N' },
        { text: 'Luas kedua alas:', formula: '2 × 220 cm² = 0,044 m²' },
        { text: 'Tekanan:', formula: '491 / 0,044 = sekitar 11.100 Pa = 11,1 kPa' },
      ],
    },
    {
      heading: 'Memperbesar dan memperkecil tekanan',
      body: [
        'Pisau diasah dan jarum dibuat runcing supaya luasnya kecil dan tekanannya besar. Tali ransel dibuat lebar supaya tekanannya di bahu kecil. Kaki bebek yang lebar membuatnya tidak mudah terbenam di lumpur.',
      ],
    },
  ],
  tryThis: [
    'Berdirilah dengan satu kaki. Menjadi berapa kali tekanannya?',
    'Ganti sepatu datar dengan hak runcing. Berapa kali tekanannya bertambah?',
    'Seseorang terjebak di lumpur. Mengapa lebih baik berbaring daripada berdiri?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/nail'),
  sliders: [
    {
      id: 'board',
      label: 'Papan',
      kind: 'choice',
      options: [
        { value: 'card', label: 'Kardus tebal' },
        { value: 'soft', label: 'Kayu lunak' },
        { value: 'hard', label: 'Kayu keras' },
      ],
      default: 'soft',
    },
    range('force', 'Gaya tekan (F)', 'N', 5, 100, 5, 50),
    range('tip', 'Lebar ujung paku', 'mm', 0.2, 3, 0.1, 0.6),
    range('head', 'Lebar kepala paku', 'mm', 4, 14, 1, 8),
  ],
  lesson: [
    {
      heading: 'Satu gaya, dua tekanan',
      body: [
        'Ibu jari menekan kepala paku payung dengan gaya F. Gaya yang sama diteruskan ke ujungnya. Kepala yang lebar membuat tekanan di ibu jari kecil. Ujung yang runcing membuat tekanan di papan sangat besar.',
        'Tekan Mulai untuk menekan pakunya.',
      ],
      formulas: ['p = F / (¼ π d²)'],
    },
    {
      heading: 'Kapan paku masuk?',
      body: [
        'Paku mulai masuk bila tekanan di ujungnya melebihi kekuatan bahan papan. Gaya yang dibutuhkan sebanding dengan kuadrat lebar ujungnya.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Gaya 50 N, ujung 0,6 mm, dan kepala 8 mm.',
      ],
      steps: [
        { text: 'Luas ujung:', formula: '¼ × π × 0,6² = 0,283 mm²' },
        { text: 'Tekanan ujung:', formula: '50 / 0,283 = 177 MPa' },
        { text: 'Tekanan di ibu jari:', formula: '50 / 50,3 = 0,99 MPa' },
        { text: 'Perbandingannya:', formula: '(8 / 0,6)² = 178 kali' },
      ],
    },
    {
      heading: 'Berbaring di atas paku',
      body: [
        'Pesulap bisa berbaring di atas ratusan paku karena beratnya dibagi ke semua ujung paku. Berdiri di atas satu paku sangat berbahaya. Jangan mencobanya.',
      ],
    },
  ],
  tryThis: [
    'Tumpulkan ujung paku dari 0,6 mm ke 1,2 mm. Menjadi berapa bagian tekanannya?',
    'Cari gaya terkecil supaya paku berujung 0,6 mm masuk ke kayu keras.',
    'Mengapa ujung paku yang sangat runcing mudah bengkok?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tyre'),
  sliders: [
    {
      id: 'ground',
      label: 'Tanah',
      kind: 'choice',
      options: [
        { value: 'mud', label: 'Lumpur' },
        { value: 'soil', label: 'Tanah sawah kering' },
        { value: 'road', label: 'Jalan aspal' },
      ],
      default: 'soil',
    },
    range('mass', 'Massa kendaraan (m)', 'kg', 500, 20000, 500, 1500),
    range('tyres', 'Banyak ban (n)', 'ban', 4, 12, 2, 4),
    range('air', 'Tekanan ban (p)', 'kPa', 60, 900, 10, 220),
  ],
  lesson: [
    {
      heading: 'Udara yang menahan mobil',
      body: [
        'Dinding ban lentur. Yang menahan beban adalah udara di dalamnya. Ban menjadi pipih di bagian bawah sampai tekanan udara dikali luas sentuhnya sama dengan beban ban itu.',
        'Tekan Mulai untuk menggelindingkan rodanya.',
      ],
      formulas: ['m g / n = p A'],
    },
    {
      heading: 'Tekanan ban menjadi tekanan di tanah',
      body: [
        'Akibatnya, tekanan pada tanah kira-kira sama dengan tekanan ban, berapa pun berat kendaraannya. Kendaraan yang lebih berat hanya memakai bidang sentuh yang lebih luas.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Mobil 1.500 kg dengan 4 ban bertekanan 220 kPa.',
      ],
      steps: [
        { text: 'Beban tiap ban:', formula: '1.500 × 9,81 / 4 = 3.679 N' },
        { text: 'Luas sentuh:', formula: '3.679 / 220.000 = 0,0167 m² = 167 cm²' },
      ],
    },
    {
      heading: 'Mengempiskan ban di lumpur',
      body: [
        'Tanah lembek hanya tahan tekanan kecil. Pengemudi di lumpur atau pasir mengurangi tekanan ban supaya bidang sentuhnya melebar. Traktor memakai ban besar bertekanan rendah, dan tank memakai roda rantai.',
      ],
    },
    {
      heading: 'Mengapa truk punya banyak ban?',
      body: [
        'Ban truk bertekanan tinggi supaya mampu menahan beban. Banyak ban membagi bebannya, sehingga ban dan jalan tidak cepat rusak.',
      ],
    },
  ],
  tryThis: [
    'Kempiskan ban dari 220 ke 110 kPa. Menjadi berapa luas sentuhnya?',
    'Bawa truk 20.000 kg dengan 10 ban bertekanan 800 kPa ke tanah sawah. Apa yang terjadi?',
    'Mengapa ban sepeda balap harus dipompa sangat keras?',
  ],
};


const manifest: ModuleManifest = {
  id: 'pressure',
  title: 'Tekanan Zat Padat',
  summary: 'Bandingkan hak runcing dengan sepatu salju, tekan paku ke papan, dan atur tekanan ban di tanah lembek.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
