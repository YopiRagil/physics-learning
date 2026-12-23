import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-roller-coaster-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/hills'),
  sliders: [
    range('first', 'Tinggi bukit pertama', 'm', 15, 40, 1, 30),
    range('second', 'Tinggi bukit kedua', 'm', 0, 35, 1, 20),
    range('friction', 'Koefisien gesek roda (μ)', '', 0, 0.05, 0.005, 0.02),
  ],
  lesson: [
    {
      heading: 'Mesinnya hanya di awal',
      body: [
        'Kereta ditarik rantai ke puncak bukit pertama. Setelah itu tidak ada mesin lagi: kereta memakai energi ketinggian yang sudah dikumpulkannya.',
        'Tekan Mulai dan perhatikan batang energi. Saat turun, energi ketinggian berubah menjadi energi gerak. Saat naik, energi gerak kembali menjadi energi ketinggian.',
      ],
      formulas: ['E<sub>p</sub> = m g h', 'E<sub>k</sub> = ½ m v²'],
    },
    {
      heading: 'Mengapa bukit pertama paling tinggi?',
      body: [
        'Gesekan mengubah sebagian energi menjadi panas, dan panas itu tidak kembali menjadi gerak. Karena itu energi geraknya makin berkurang, dan bukit berikutnya harus lebih rendah.',
      ],
      formulas: ['panas ≈ μ m g × jarak mendatar'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: bukit 30 m lalu 20 m, μ = 0,02, kereta dilepas dengan 1 m/s. Puncak bukit kedua berjarak 80 m mendatar.'],
      steps: [
        { text: 'Ketinggian yang hilang karena gesekan:', formula: 'μ × 80 m = 1,6 m' },
        { text: 'Sisa beda ketinggian di puncak kedua:', formula: '30 − 20 − 1,6 = 8,4 m' },
        { text: 'Kelajuannya:', formula: 'v = √(1² + 2 × 9,81 × 8,4) = 12,9 m/s' },
      ],
    },
    {
      heading: 'Massa tidak menentukan kelajuan',
      body: ['Kereta yang lebih berat punya energi lebih besar, tetapi juga butuh energi lebih besar untuk bergerak. Massa muncul di semua suku, sehingga saling menghapus.'],
    },
  ],
  tryThis: [
    'Samakan tinggi kedua bukit menjadi 30 m. Apa yang terjadi, dan mengapa?',
    'Hilangkan gesekan, lalu samakan lagi kedua bukit. Apa bedanya?',
    'Berapa bukit kedua tertinggi yang masih bisa dilewati dengan μ = 0,05? (26 m)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/loop'),
  sliders: [
    range('start', 'Tinggi awal (h)', 'm', 10, 40, 1, 25),
    range('radius', 'Jari-jari loop (R)', 'm', 4, 10, 0.5, 8),
    range('mass', 'Massa kereta (m)', 'kg', 200, 1000, 50, 500),
  ],
  lesson: [
    {
      heading: 'Mengapa tidak jatuh saat terbalik?',
      body: [
        'Untuk bergerak melingkar, kereta butuh gaya ke pusat lingkaran. Di puncak loop, berat dan gaya rel sama-sama mengarah ke pusat. Bila kereta cukup cepat, berat saja belum cukup untuk membelokkannya, sehingga rel masih harus menekan.',
        'Tekan Mulai dan perhatikan panah hijau, yaitu gaya rel. Selama panah itu ada, kereta menempel di rel.',
      ],
      formulas: ['di dasar: N − m g = m v² / R', 'di puncak: N + m g = m v² / R'],
    },
    {
      heading: 'Syarat paling lambat',
      body: ['Batasnya adalah saat gaya rel di puncak tepat nol: berat sendirian menjadi gaya sentripetal.'],
      formulas: ['v² = g R di puncak'],
      steps: [
        { text: 'Kekekalan energi dari tinggi h ke puncak 2R:', formula: '½ v² = g (h − 2 R)' },
        { text: 'Gabungkan dengan v² = g R:', formula: 'h = 5/2 R' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: h = 25 m, R = 8 m, m = 500 kg.'],
      steps: [
        { text: 'Tinggi awal paling rendah:', formula: '5/2 × 8 = 20 m, jadi 25 m aman' },
        { text: 'Kelajuan di puncak:', formula: 'v = √(2 × 9,81 × (25 − 16)) = 13,3 m/s' },
        { text: 'Gaya rel di puncak:', formula: 'N = m g (2 h / R − 5) = 1,25 m g = 6,1 kN' },
        { text: 'Gaya rel di dasar:', formula: 'N = m g (1 + 2 h / R) = 7,25 m g = 35,5 kN' },
      ],
    },
    {
      heading: 'Bila mulai terlalu rendah',
      body: [
        'Untuk h di antara R dan 5/2 R, kereta lepas dari rel sebelum puncak lalu bergerak parabola seperti bola yang dilempar. Untuk h kurang dari R, kereta tidak sampai setengah loop dan meluncur mundur dengan aman.',
        'Roller coaster sungguhan punya roda di bawah rel yang mengunci kereta, dan dirancang dengan cadangan kelajuan.',
      ],
    },
  ],
  tryThis: [
    'Turunkan tinggi awal menjadi 18 m lalu tekan Mulai. Pada ketinggian berapa kereta lepas?',
    'Atur h = 20 m dan R = 8 m. Berapa gaya rel di puncak?',
    'Ubah massa kereta. Apakah syarat amannya berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shapes'),
  sliders: [
    range('height', 'Tinggi loop (H)', 'm', 10, 25, 1, 20),
    range('speed', 'Kelajuan masuk (v₀)', 'm/s', 15, 30, 1, 25),
    {
      id: 'shape',
      label: 'Bentuk loop',
      kind: 'choice',
      options: [
        { value: 'clothoid', label: 'Tetesan air' },
        { value: 'circle', label: 'Lingkaran' },
      ],
      default: 'clothoid',
    },
  ],
  lesson: [
    {
      heading: 'Gaya g',
      body: [
        'Gaya g membandingkan gaya kursi pada penumpang dengan beratnya. Saat duduk diam nilainya 1 g. Nilai 3 g berarti kursi menekan tiga kali berat, dan 0 g berarti penumpang melayang.',
      ],
      formulas: ['gaya g = N / (m g) = v² / (g R) + cos θ'],
    },
    {
      heading: 'Masalah loop lingkaran',
      body: [
        'Pada lingkaran, R sama di semua tempat, padahal kereta paling cepat di dasar. Gayanya melompat dari 1 g ke nilai terbesar tepat saat kereta masuk loop.',
        'Bila kelajuan masuk tepat cukup untuk syarat puncak (0 g), gaya di dasar lingkaran selalu 6 g, berapa pun ukurannya.',
      ],
      steps: [
        { text: 'Di puncak:', formula: 'v² = g R' },
        { text: 'Di dasar, setelah turun 2R:', formula: 'v₀² = g R + 4 g R = 5 g R' },
        { text: 'Gaya g di dasar:', formula: '5 + 1 = 6 g' },
      ],
    },
    {
      heading: 'Klotoid: lengkungan yang tumbuh perlahan',
      body: [
        'Pada klotoid, kelengkungan 1/R sebanding dengan jarak yang sudah ditempuh. Di dasar, saat kereta cepat, lintasannya hampir lurus. Di puncak, saat kereta lambat, jari-jarinya kecil. Gayanya naik perlahan dan nilai terbesarnya lebih kecil.',
      ],
      formulas: ['1/R = k s', 'θ = ½ k s²'],
    },
    {
      heading: 'Contoh hasil: H = 20 m, v₀ = 25 m/s',
      steps: [
        { text: 'Lingkaran, R = 10 m, di dasar:', formula: '25² / (9,81 × 10) + 1 = 7,4 g' },
        { text: 'Lingkaran di puncak, v = 15,3 m/s:', formula: '233 / 98,1 − 1 = 1,4 g' },
        { text: 'Tetesan air: terbesar 5,0 g. Di puncak jari-jarinya hanya 6,3 m, sehingga gayanya 2,8 g.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Bentuk tetesan di sini klotoid murni yang simetris dan tanpa gesekan. Pada kelajuan tinggi, gaya di puncaknya justru bisa lebih besar daripada lingkaran. Perancang sungguhan menggabungkan beberapa bentuk lengkungan dan memeriksa batas gaya untuk tubuh manusia.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan kedua bentuk pada pengaturan awal. Kapan gaya terbesarnya terjadi?',
    'Turunkan kelajuan menjadi 20 m/s dengan loop 20 m. Mengapa gaya g di puncak negatif?',
    'Atur loop 10 m dan kelajuan 30 m/s. Bentuk mana yang gayanya lebih besar sekarang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'roller-coaster',
  title: 'Fisika Roller Coaster',
  summary: 'Turuni bukit, lewati loop tanpa jatuh, dan cari tahu mengapa loop roller coaster berbentuk tetesan air.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
