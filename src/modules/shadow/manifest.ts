import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-shadow-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/point'),
  sliders: [
    range('near', 'Jarak bola ke lampu (a)', 'cm', 40, 180, 5, 100),
    range('object', 'Lebar bola (D)', 'cm', 6, 16, 1, 12),
    range('total', 'Jarak layar ke lampu (L)', 'cm', 190, 210, 5, 200),
  ],
  lesson: [
    {
      heading: 'Cahaya merambat lurus',
      body: [
        'Cahaya dari lampu merambat lurus ke segala arah. Bila ada bola yang menghalangi, cahaya itu tidak sampai ke layar. Daerah gelap di layar itulah bayangan.',
        'Tekan Mulai untuk menggeser bola dari dekat layar ke dekat lampu.',
      ],
    },
    {
      heading: 'Mengapa bayangan bisa sangat besar?',
      body: [
        'Makin dekat bola ke lampu, makin banyak cahaya yang terhalang. Garis cahaya yang menyentuh tepi bola terus melebar sampai ke layar.',
      ],
      formulas: ['lebar bayangan = D × L / a'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bola selebar 12 cm berada 100 cm dari lampu. Layarnya 200 cm dari lampu.',
      ],
      steps: [
        { text: 'Jarak layar dibagi jarak bola:', formula: '200 / 100 = 2' },
        { text: 'Lebar bayangan:', formula: '12 × 2 = 24 cm' },
      ],
    },
    {
      heading: 'Bayangan di sekitar kita',
      body: [
        'Tanganmu di depan lampu bisa membuat bayangan binatang sebesar dinding. Matahari sangat jauh, sehingga cahayanya hampir sejajar dan bayangan tanganmu di tanah hampir sebesar tangan aslinya.',
      ],
    },
  ],
  tryThis: [
    'Pindahkan bola dari 100 cm ke 50 cm dari lampu. Menjadi berapa kali lebar bayangannya?',
    'Di mana bola harus diletakkan supaya bayangannya hampir sebesar bolanya?',
    'Mengapa bayanganmu di sore hari panjang, padahal tinggimu tetap?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/penumbra'),
  sliders: [
    range('source', 'Lebar lampu (s)', 'cm', 1, 30, 1, 10),
    range('object', 'Lebar bola (D)', 'cm', 6, 16, 1, 12),
    range('far', 'Jarak bola ke layar (b)', 'cm', 10, 100, 5, 50),
  ],
  lesson: [
    {
      heading: 'Lampu yang lebar',
      body: [
        'Lampu sungguhan bukan satu titik. Tiap bagian lampu membuat bayangannya sendiri, dan semua bayangan itu bertumpuk.',
        'Tekan Mulai untuk menjauhkan layar dari bola.',
      ],
    },
    {
      heading: 'Umbra dan penumbra',
      body: [
        'Umbra adalah bagian yang gelap penuh karena seluruh lampu tertutup. Di sekelilingnya ada penumbra: hanya sebagian lampu yang tertutup, sehingga terangnya berangsur naik.',
      ],
      formulas: ['umbra = D (1 + b/a) − s b/a', 'seluruh bayangan = D (1 + b/a) + s b/a'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Lampu 10 cm, bola 12 cm, a = 100 cm, dan b = 50 cm.',
      ],
      steps: [
        { text: 'Bayangan bila lampunya satu titik:', formula: '12 × (1 + 0,5) = 18 cm' },
        { text: 'Lebar tepi kabur:', formula: '10 × 0,5 = 5 cm' },
        { text: 'Umbra:', formula: '18 − 5 = 13 cm' },
        { text: 'Seluruh bayangan:', formula: '18 + 5 = 23 cm' },
      ],
    },
    {
      heading: 'Gerhana memakai aturan yang sama',
      body: [
        'Matahari jauh lebih besar daripada Bulan, sehingga umbra Bulan mengecil dan akhirnya habis. Orang di dalam umbra melihat gerhana total. Orang di penumbra melihat gerhana sebagian. Bila umbranya habis sebelum sampai ke Bumi, tampak gerhana cincin.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan lampu dari 10 cm ke 1 cm. Apa yang terjadi pada tepi bayangannya?',
    'Pakai lampu 30 cm dan bola 12 cm. Pada jarak berapa umbranya habis?',
    'Mengapa lampu operasi dibuat dari banyak lampu yang tersebar?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pinhole'),
  sliders: [
    range('hole', 'Lebar lubang (d)', 'mm', 0.1, 3, 0.1, 0.5),
    range('depth', 'Panjang kotak (f)', 'cm', 5, 40, 1, 20),
    range('distance', 'Jarak pohon ke lubang', 'm', 2, 10, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Kamera tanpa lensa',
      body: [
        'Buat lubang kecil di dinding kotak yang gelap. Cahaya dari puncak pohon masuk lewat lubang dan mengenai bagian bawah layar. Cahaya dari pangkal pohon mengenai bagian atas. Gambarnya terbalik.',
        'Tekan Mulai untuk melihat cahaya bersilangan di lubang.',
      ],
      formulas: ['tinggi gambar = tinggi pohon × f / jarak'],
    },
    {
      heading: 'Lubang besar membuat kabur',
      body: [
        'Lewat lubang yang lebar, satu titik pohon menjadi bintik selebar lubangnya. Bintik dari titik-titik yang berdekatan bertumpuk, sehingga gambarnya kabur.',
      ],
    },
    {
      heading: 'Lubang terlalu kecil juga kabur',
      body: [
        'Cahaya adalah gelombang. Saat lewat lubang yang sangat kecil, cahaya menyebar (difraksi). Gambarnya juga redup karena sedikit cahaya yang masuk.',
      ],
      formulas: ['kabur = d (1 + f / jarak) + 2,44 λ f / d', 'd<sub>baik</sub> = √(2,44 λ f)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pohon 1,6 m berjarak 4 m, panjang kotak 20 cm, dan cahaya hijau 550 nm.',
      ],
      steps: [
        { text: 'Tinggi gambar:', formula: '1,6 × 0,20 / 4 = 0,08 m = 8 cm' },
        { text: 'Lubang yang disarankan:', formula: '√(2,44 × 550 × 10⁻⁹ × 0,20) = 0,52 mm' },
      ],
    },
    {
      heading: 'Beberapa sumber, beberapa angka',
      body: [
        'Angka di depan λ f berbeda-beda menurut cara mengukur ketajaman. Petzval memakai 2, Young memakai 2,44, dan Rayleigh memakai 4. Semuanya memberi lubang sekitar setengah milimeter untuk kotak sepanjang 20 cm.',
      ],
    },
  ],
  tryThis: [
    'Besarkan lubang dari 0,5 mm ke 2 mm. Berapa kali cahaya yang masuk, dan apa yang terjadi pada gambarnya?',
    'Kecilkan lubang ke 0,1 mm. Sebab kabur mana yang sekarang lebih besar?',
    'Gandakan panjang kotak dari 20 ke 40 cm. Menjadi berapa tinggi gambarnya?',
  ],
};


const manifest: ModuleManifest = {
  id: 'shadow',
  title: 'Bayangan dan Kamera Lubang Jarum',
  summary: 'Geser bola di depan lampu, lihat bayangan yang tepinya kabur, dan buat kamera dari kotak berlubang kecil.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
