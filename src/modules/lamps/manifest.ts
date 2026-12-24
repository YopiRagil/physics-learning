import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-lamps-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/compare'),
  sliders: [
    {
      id: 'lamp',
      label: 'Jenis lampu',
      kind: 'choice',
      options: [
        { value: 'bulb', label: 'Pijar' },
        { value: 'halogen', label: 'Halogen' },
        { value: 'cfl', label: 'Hemat energi' },
        { value: 'led', label: 'LED' },
      ],
      default: 'led',
    },
    range('lumens', 'Terang yang dibutuhkan', 'lumen', 200, 1500, 50, 800),
    range('hours', 'Lama menyala', 'jam/hari', 1, 24, 1, 6),
    range('tariff', 'Tarif contoh per kWh', 'Rp', 400, 2000, 50, 1500),
  ],
  lesson: [
    {
      heading: 'Watt bukan ukuran terang',
      body: [
        'Terang lampu diukur dalam lumen. Watt hanya menunjukkan listrik yang dipakai. Dua lampu bisa sama terang walaupun wattnya jauh berbeda.',
        'Tekan Mulai untuk menghitung biaya selama setahun.',
      ],
    },
    {
      heading: 'Efikasi',
      body: [
        'Efikasi menyatakan berapa lumen yang didapat dari setiap watt.',
      ],
      formulas: ['P = lumen / efikasi'],
      steps: [
        { text: 'Lampu pijar, 800 lumen:', formula: '800 / 12 = 67 W' },
        { text: 'Lampu LED, 800 lumen:', formula: '800 / 100 = 8 W' },
      ],
    },
    {
      heading: 'Ke mana sisanya?',
      body: [
        'Energi yang tidak menjadi cahaya menjadi panas. Lampu pijar sebenarnya adalah pemanas yang sedikit bercahaya, sehingga kacanya terlalu panas untuk disentuh.',
      ],
    },
    {
      heading: 'Hitung setahun',
      body: [
        'Menyala 6 jam sehari dengan tarif contoh Rp1.500 per kWh.',
      ],
      steps: [
        { text: 'Lampu pijar:', formula: '0,0667 kW × 6 × 365 = 146 kWh, Rp219.000' },
        { text: 'Lampu LED:', formula: '0,008 kW × 6 × 365 = 17,5 kWh, Rp26.280' },
      ],
    },
    {
      heading: 'Membuang lampu',
      body: [
        'Lampu hemat energi berisi sedikit raksa, beberapa miligram. Jangan dipecahkan. Bila pecah, buka jendela, kumpulkan pecahannya tanpa disentuh, dan serahkan ke tempat pengumpulan limbah berbahaya.',
      ],
    },
  ],
  tryThis: [
    'Berapa watt lampu LED yang menggantikan lampu pijar 1.200 lumen?',
    'Berapa rupiah yang dihemat setahun bila lampu 800 lumen menyala 12 jam sehari?',
    'Pilih lampu pijar yang menyala 6 jam sehari. Kira-kira berapa kali harus diganti dalam setahun?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/filament'),
  sliders: [
    range('volts', 'Tegangan', 'V', 150, 260, 5, 220),
  ],
  lesson: [
    {
      heading: 'Kawat yang membara',
      body: [
        'Arus memanaskan kawat wolfram sampai sekitar 2.750 K. Benda sepanas itu memancarkan cahaya, tetapi puncak pancarannya masih di inframerah.',
        'Tekan Mulai untuk melihat pancarannya.',
      ],
      formulas: ['λ<sub>puncak</sub> = 2,898 × 10<sup>−3</sup> / T'],
      steps: [
        { text: 'T = 2.750 K:', formula: 'λ = 1.054 nm, di luar cahaya tampak' },
      ],
    },
    {
      heading: 'Sedikit lebih panas, jauh lebih terang',
      body: [
        'Bila tegangannya naik, kawatnya lebih panas dan bagian pancaran yang terlihat bertambah.',
      ],
      formulas: ['cahaya ∝ V<sup>3,4</sup>', 'daya ∝ V<sup>1,6</sup>', 'suhu ∝ V<sup>0,42</sup>'],
      steps: [
        { text: 'Dari 220 V ke 240 V:', formula: 'cahaya 1,34 kali, daya 1,15 kali' },
      ],
    },
    {
      heading: 'Harganya: umur',
      body: [
        'Makin panas, makin cepat wolfram menguap dan kawatnya menipis.',
      ],
      formulas: ['umur ∝ V<sup>−16</sup>'],
      steps: [
        { text: '240 V:', formula: 'umur 1.000 jam menjadi sekitar 250 jam' },
        { text: '200 V:', formula: 'sekitar 4.600 jam' },
      ],
    },
    {
      heading: 'Mengapa tidak dibuat lebih panas saja',
      body: [
        'Wolfram meleleh pada sekitar 3.695 K, jadi kawat tidak bisa sepanas permukaan Matahari. Itulah batas dasar lampu pijar.',
      ],
    },
    {
      heading: 'Halogen',
      body: [
        'Dalam lampu halogen, gasnya membawa wolfram yang menguap kembali ke kawat. Kawatnya boleh sedikit lebih panas tanpa cepat putus, jadi cahayanya lebih putih dan efikasinya sedikit lebih baik.',
      ],
    },
  ],
  tryThis: [
    'Turunkan tegangan 10% menjadi 200 V. Berapa persen cahaya yang hilang, dan berapa kali umurnya?',
    'Pada tegangan mana warna kawat paling putih? Berapa umurnya di sana?',
    'Mengapa lumen per watt turun saat lampu diredupkan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/led'),
  sliders: [
    range('share', 'Foton biru yang diserap fosfor', '%', 50, 100, 1, 91),
    range('red', 'Bagian yang menjadi merah', '%', 0, 60, 5, 40),
    range('wall', 'Efisiensi keping biru', '%', 30, 80, 5, 60),
  ],
  lesson: [
    {
      heading: 'Cahaya dari celah energi',
      body: [
        'Di dalam LED, elektron turun melewati celah energi dan melepaskan satu foton. Warnanya ditentukan oleh besar celah itu.',
        'Tekan Mulai untuk melihat foton keluar dari keping.',
      ],
      formulas: ['E = h c / λ'],
      steps: [
        { text: 'Biru, 450 nm:', formula: '1.240 / 450 = 2,76 eV' },
      ],
    },
    {
      heading: 'Tidak ada foton putih',
      body: [
        'Putih adalah campuran. Lapisan fosfor menyerap sebagian foton biru dan memancarkan foton kuning dan merah. Mata melihat campurannya sebagai putih.',
      ],
    },
    {
      heading: 'Harga perubahan warna',
      body: [
        'Foton kuning membawa energi lebih kecil daripada foton biru. Selisihnya menjadi panas di fosfor. Ini disebut rugi Stokes.',
      ],
      steps: [
        { text: 'Biru ke kuning 555 nm:', formula: '2,76 − 2,23 = 0,52 eV, sekitar 19%' },
      ],
    },
    {
      heading: 'Putih hangat dan putih dingin',
      body: [
        'Sedikit fosfor memberi putih dingin karena birunya masih banyak. Fosfor lebih banyak dengan tambahan merah memberi putih hangat sekitar 3.000 K. Merah menambah rugi Stokes, dan mata kurang peka terhadap merah, jadi lampu hangat biasanya sedikit kurang efisien.',
      ],
    },
    {
      heading: 'Lumen per watt',
      body: [
        'Mata paling peka pada 555 nm, dengan 683 lumen untuk setiap watt cahaya. Cahaya putih selalu lebih rendah karena berisi biru dan merah.',
      ],
      formulas: ['Φ = 683 ∫ P(λ) V(λ) dλ'],
    },
  ],
  tryThis: [
    'Setel merah 0% dan cari banyaknya foton yang diserap supaya cahayanya putih dingin. Berapa kelvin?',
    'Mengapa cahaya tanpa merah dan dengan fosfor 100% paling banyak lumennya, tetapi jarang dipakai di rumah?',
    'Naikkan efisiensi keping dari 40% ke 80%. Apa yang terjadi dengan panas di keping?',
  ],
};

const manifest: ModuleManifest = {
  id: 'lamps',
  title: 'Lampu: Pijar sampai LED',
  summary: 'Bandingkan biaya empat jenis lampu, naikkan tegangan kawat pijar, dan racik cahaya putih dari LED biru.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
