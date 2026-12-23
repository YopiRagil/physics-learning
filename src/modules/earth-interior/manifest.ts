import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-earth-interior-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/layers'),
  sliders: [
    range('depth', 'Kedalaman', 'km', 0, 6371, 1, 1000),
  ],
  lesson: [
    {
      heading: 'Empat lapisan',
      body: [
        'Bumi berlapis seperti telur: kerak yang tipis, mantel yang tebal, inti luar yang cair, dan inti dalam yang padat. Jarak dari permukaan ke pusat sekitar 6.371 km.',
        'Tekan Mulai untuk turun dari permukaan sampai pusat Bumi.',
      ],
    },
    {
      heading: 'Kerak sangat tipis',
      body: [
        'Kerak benua tebalnya sekitar 35 km, dan kerak samudra hanya 5–10 km. Bila Bumi sebesar apel, kerak kira-kira setipis kulitnya.',
      ],
      steps: [
        { text: 'Bagian kerak dari jari-jari Bumi:', formula: '35 / 6.371 = 0,5%' },
      ],
    },
    {
      heading: 'Mantel padat yang mengalir',
      body: [
        'Mantel mencapai kedalaman 2.890 km. Batuannya padat, tetapi dalam waktu jutaan tahun bisa mengalir. Aliran ini ikut menggerakkan lempeng, yang menyebabkan gempa dan gunung api.',
      ],
    },
    {
      heading: 'Inti luar cair, inti dalam padat',
      body: [
        'Inti sebagian besar besi. Inti luar, sampai 5.150 km, berupa logam cair yang bergerak dan membuat medan magnet Bumi. Inti dalam lebih panas lagi, tetapi padat karena tekanannya sangat besar.',
      ],
    },
    {
      heading: 'Dari mana kita tahu?',
      body: [
        'Belum ada yang turun ke sana. Lubang bor terdalam hanya sekitar 12 km. Pengetahuan ini berasal dari gelombang gempa: gelombang S tidak bisa merambat dalam zat cair, dan bayangan gelombang itu menunjukkan bahwa inti luar cair.',
      ],
    },
  ],
  tryThis: [
    'Lapisan mana yang paling tebal? Bandingkan dengan jarak Jakarta ke Tokyo, sekitar 5.800 km.',
    'Turun ke 12 km, kedalaman lubang bor terdalam. Berapa persen perjalanan ke pusat Bumi?',
    'Di grafik, di mana suhu naik paling cepat? Lapisan apa yang berbatasan di sana?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gravity'),
  sliders: [
    range('depth', 'Kedalaman', 'km', 0, 6371, 1, 1000),
    range('mass', 'Massa benda', 'kg', 1, 100, 1, 50),
  ],
  lesson: [
    {
      heading: 'Hanya bagian bawah yang menarik',
      body: [
        'Bila kamu berada di dalam Bumi, bagian kulit di atasmu menarik ke segala arah dan hasilnya saling meniadakan. Yang tersisa hanyalah tarikan bola di bawahmu.',
        'Tekan Mulai untuk menurunkan benda ke pusat Bumi.',
      ],
      formulas: ['g = G M<sub>dalam</sub> / r<sup>2</sup>'],
    },
    {
      heading: 'Bila Bumi seragam',
      body: [
        'Bila massa jenisnya sama di mana-mana, massa di bawahmu sebanding dengan r³, sehingga g turun merata sampai nol. Garis abu-abu di grafik menunjukkannya.',
      ],
      formulas: ['M<sub>dalam</sub> ∝ r<sup>3</sup>, jadi g ∝ r'],
    },
    {
      heading: 'Bumi yang sebenarnya',
      body: [
        'Inti jauh lebih rapat daripada mantel. Saat turun di mantel, kamu makin dekat ke inti yang berat, dan ini mengimbangi massa yang berkurang. Jadi g tetap sekitar 10 m/s² sampai batas inti.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Benda 50 kg di batas inti, 2.890 km di bawah permukaan. Massa di bawahnya 1,96 × 10²⁴ kg.',
      ],
      steps: [
        { text: 'Jarak ke pusat:', formula: '6.371 − 2.890 = 3.481 km' },
        { text: 'Percepatan gravitasi:', formula: '6,674 × 10<sup>−11</sup> × 1,96 × 10<sup>24</sup> / (3,481 × 10<sup>6</sup>)<sup>2</sup> = 10,8 m/s<sup>2</sup>' },
        { text: 'Berat:', formula: '50 × 10,8 = 539 N, lebih besar daripada di permukaan (492 N)' },
      ],
    },
    {
      heading: 'Tekanan terus bertambah',
      body: [
        'Berat menjadi nol di pusat, tetapi tekanannya justru paling besar, karena seluruh batuan di atasnya menekan. Besarnya lebih dari 3 juta kali tekanan udara.',
      ],
    },
  ],
  tryThis: [
    'Di kedalaman berapa g paling besar?',
    'Berapa berat benda 50 kg di pusat Bumi? Berapa massanya?',
    'Bandingkan garis merah muda dan abu-abu pada 2.890 km. Berapa selisih g-nya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/heat'),
  sliders: [
    range('gradient', 'Kenaikan suhu', '°C/km', 20, 60, 1, 30),
    range('depth', 'Kedalaman sumur', 'km', 0.5, 3, 0.1, 2),
    range('flow', 'Aliran air', 'kg/s', 5, 80, 5, 20),
    {
      id: 'rock',
      label: 'Batuan',
      kind: 'choice',
      options: [
        { value: 'granite', label: 'Granit' },
        { value: 'sandstone', label: 'Batu pasir' },
        { value: 'clay', label: 'Batu lempung' },
      ],
      default: 'granite',
    },
  ],
  lesson: [
    {
      heading: 'Makin dalam makin panas',
      body: [
        'Di kerak benua, suhu naik sekitar 25–30 °C tiap kilometer. Di dekat gunung api kenaikannya bisa jauh lebih besar, dan Indonesia punya banyak tempat seperti itu.',
        'Tekan Mulai untuk mengalirkan air dingin ke bawah dan air panas ke atas.',
      ],
    },
    {
      heading: 'Panas merambat ke atas',
      body: [
        'Panas mengalir dari batuan panas ke batuan dingin. Besarnya sebanding dengan daya hantar batuan k dan kenaikan suhunya (hukum Fourier).',
      ],
      formulas: ['q = k ΔT / Δz'],
      steps: [
        { text: 'Granit dengan 30 °C/km:', formula: '3,0 × 0,030 = 0,090 W/m<sup>2</sup> = 90 mW/m<sup>2</sup>' },
        { text: 'Dibandingkan sinar Matahari terik:', formula: 'sekitar 1.000 W/m<sup>2</sup>, 11.000 kali lebih besar' },
      ],
    },
    {
      heading: 'Panas dari sebuah sumur',
      body: [
        'Air yang turun 2 km menjadi sepanas batuannya, 85 °C. Bila 20 kg air naik tiap detik lalu dipakai sampai dingin kembali ke 25 °C:',
      ],
      formulas: ['P = (m / t) c ΔT'],
      steps: [
        { text: 'Daya panas:', formula: '20 × 4.186 × (85 − 25) = 5,0 × 10<sup>6</sup> W = 5,0 MW' },
      ],
    },
    {
      heading: 'Terbarukan bila diambil perlahan',
      body: [
        'Daya 5,0 MW setara dengan aliran panas alami dari tanah seluas 56 km². Sumur mengambil panas yang tersimpan di batuan, jauh lebih cepat daripada panas itu datang dari bawah. Karena itu lapangan panas bumi harus dikelola supaya tidak mendingin.',
        'Dari daya panas ini, hanya sebagian yang bisa menjadi listrik. Batasnya dijelaskan di modul Mesin Carnot.',
      ],
    },
  ],
  tryThis: [
    'Dengan kenaikan 60 °C/km, berapa kedalaman yang memberi suhu 150 °C?',
    'Ganti granit dengan batu lempung. Apa yang berubah: suhu, aliran panas, atau daya sumur?',
    'Gandakan aliran air. Apakah dayanya juga berlipat dua?',
  ],
};

const manifest: ModuleManifest = {
  id: 'earth-interior',
  title: 'Bagian Dalam Bumi',
  summary: 'Turun menembus kerak, mantel, dan inti, timbang bendamu di perjalanan, lalu ambil panas Bumi lewat sumur.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
