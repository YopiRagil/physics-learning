import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-blackbody-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/glow'),
  sliders: [range('temperature', 'Suhu benda (T)', 'K', 500, 10000, 100, 2700)],
  lesson: [
    {
      heading: 'Semua benda memancarkan radiasi',
      body: [
        'Besi yang dipanaskan mula-mula merah, lalu jingga, lalu putih kekuningan. Benda dingin pun memancarkan gelombang, hanya saja berupa inframerah yang tidak terlihat mata. Benda mulai tampak berpijar pada sekitar 800 K.',
      ],
    },
    {
      heading: 'Apa itu benda hitam?',
      body: [
        'Benda hitam adalah benda ideal yang menyerap semua cahaya yang mengenainya. Benda seperti itu juga pemancar terbaik, dan pancarannya hanya bergantung pada suhunya. Walaupun namanya hitam, ia menyala terang bila cukup panas. Matahari cukup mirip dengan benda hitam.',
      ],
      formulas: ['λ<sub>maks</sub> = b / T, dengan b = 2,898 × 10<sup>−3</sup> m·K'],
    },
    {
      heading: 'Contoh: lampu pijar',
      body: [
        'Kawat lampu pijar bersuhu sekitar 2.700 K. Puncak pancarannya di 1.073 nm, yaitu inframerah. Hanya sekitar 8,4% dayanya berupa cahaya tampak, sisanya terutama terasa sebagai panas. Itu sebabnya lampu pijar boros.',
      ],
    },
  ],
  tryThis: [
    'Naikkan suhu dari 500 K. Pada suhu berapa benda mulai tampak berpijar?',
    'Atur suhu ke 5.800 K, kira-kira suhu permukaan Matahari. Berapa persen berupa cahaya tampak?',
    'Pada suhu berapa ultraungu lebih banyak daripada inframerah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/planck'),
  sliders: [
    range('temperature', 'Suhu pertama (T₁)', 'K', 3000, 10000, 100, 5800),
    range('other', 'Suhu pembanding (T₂)', 'K', 3000, 10000, 100, 4500),
    range('wavelength', 'Panjang gelombang yang dibaca (λ)', 'nm', 200, 3000, 10, 500),
  ],
  lesson: [
    {
      heading: 'Kurva pancaran',
      body: [
        'Benda panas memancar pada semua panjang gelombang, tetapi tidak sama kuat. Kurva Planck menunjukkan berapa daya yang dipancarkan tiap meter persegi pada tiap panjang gelombang.',
        'Bila suhu naik, seluruh kurva naik dan puncaknya bergeser ke kiri, ke panjang gelombang yang lebih pendek. Kurva benda yang lebih panas selalu berada di atas kurva benda yang lebih dingin.',
      ],
      formulas: ['M<sub>λ</sub> = (2πhc² / λ<sup>5</sup>) × 1 / (e<sup>hc/λkT</sup> − 1)'],
    },
    {
      heading: 'Dua hukum dari satu kurva',
      body: ['Letak puncak kurva memberi hukum pergeseran Wien. Luas di bawah kurva memberi hukum Stefan-Boltzmann.'],
      formulas: ['λ<sub>maks</sub> T = 2,898 × 10<sup>−3</sup> m·K', 'M = σ T<sup>4</sup>, σ = 5,670 × 10<sup>−8</sup> W/(m²·K<sup>4</sup>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: T₁ = 5.800 K dan T₂ = 4.500 K.'],
      steps: [
        { text: 'Puncak pertama:', formula: 'λ<sub>maks</sub> = 2,898 × 10<sup>−3</sup> / 5.800 = 499,6 nm' },
        { text: 'Puncak kedua:', formula: 'λ<sub>maks</sub> = 2,898 × 10<sup>−3</sup> / 4.500 = 644,0 nm' },
        { text: 'Perbandingan daya total:', formula: '(5.800 / 4.500)<sup>4</sup> = 2,76 kali' },
      ],
    },
  ],
  tryThis: [
    'Buat T₁ dua kali T₂. Berapa kali daya totalnya?',
    'Geser λ sampai pancaran T₁ mencapai 100% dari puncaknya. Cocokkan dengan hukum Wien.',
    'Bisakah kamu menemukan panjang gelombang di mana kurva yang lebih dingin berada di atas?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'wavelength',
  scene: () => import('./scenes/catastrophe'),
  sliders: [range('temperature', 'Suhu (T)', 'K', 1000, 6000, 100, 5000), range('wavelength', 'Panjang gelombang (λ)', 'µm', 0.2, 20, 0.1, 0.5)],
  lesson: [
    {
      heading: 'Bencana ultraungu',
      body: [
        'Fisika klasik memberi setiap ragam getaran cahaya energi rata-rata kT. Karena jumlah ragam terus bertambah pada panjang gelombang pendek, rumus Rayleigh-Jeans meramalkan pancaran tak terbatas di ultraungu. Kenyataannya pancaran justru turun menuju nol.',
      ],
      formulas: ['M<sub>klasik</sub> = 2πckT / λ<sup>4</sup>'],
    },
    {
      heading: 'Gagasan Planck (1900)',
      body: [
        'Planck menganggap energi hanya dapat bertukar dalam paket sebesar hf. Bila hf jauh lebih besar daripada kT, paket itu terlalu mahal dan hampir tidak pernah terpancar. Rumusnya cocok dengan percobaan dan menjadi awal fisika kuantum.',
      ],
      formulas: ['E = hf = hc/λ', 'energi rata-rata = hf / (e<sup>hf/kT</sup> − 1)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: T = 5.000 K dan λ = 0,5 µm.'],
      steps: [
        { text: 'Bandingkan energi kuanta dengan energi termal:', formula: 'x = hc / λkT = 5,755' },
        { text: 'Rumus klasik terlalu besar sebanyak:', formula: '(e<sup>5,755</sup> − 1) / 5,755 = 54,7 kali' },
        { text: 'Pada λ = 10 µm, x hanya 0,288 dan perbandingannya 1,159. Di sini rumus klasik hampir benar.' },
      ],
    },
    {
      heading: 'Batas klasik',
      body: ['Untuk x yang sangat kecil, eˣ − 1 mendekati x, sehingga rumus Planck berubah menjadi rumus Rayleigh-Jeans. Teori baru tetap memuat teori lama sebagai batasnya.'],
    },
  ],
  tryThis: [
    'Perbesar λ sampai kedua rumus berbeda kurang dari 10%. Berapa nilai x saat itu?',
    'Turunkan suhu pada λ = 0,5 µm. Mengapa rumus klasik makin meleset?',
    'Bandingkan hf dan kT di puncak kurva hijau.',
  ],
};

const manifest: ModuleManifest = {
  id: 'blackbody',
  title: 'Radiasi Benda Hitam dan Hukum Planck',
  summary: 'Panaskan benda sampai berpijar, bandingkan kurva Planck pada dua suhu, dan lihat mengapa fisika klasik gagal di ultraungu.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
