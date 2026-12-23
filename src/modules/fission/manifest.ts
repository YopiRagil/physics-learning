import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-fission-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/chain'),
  sliders: [
    range('rods', 'Batang kendali masuk', '%', 0, 100, 1, 40),
    range('start', 'Neutron awal (N₀)', '', 20, 200, 20, 100),
    range('generations', 'Banyaknya generasi (n)', '', 4, 20, 1, 10),
  ],
  lesson: [
    {
      heading: 'Inti yang membelah',
      body: [
        'Inti uranium-235 yang menangkap neutron bisa membelah menjadi dua inti yang lebih kecil. Pembelahan itu melepas energi dan rata-rata 2,4 neutron baru. Neutron baru dapat membelah inti lain, sehingga terjadi reaksi berantai.',
        'Tekan Mulai dan ikuti jumlah neutronnya.',
      ],
    },
    {
      heading: 'Faktor pengali k',
      body: [
        'Dari neutron baru itu, sebagian lolos atau terserap. Rata-rata yang berhasil memicu pembelahan berikutnya disebut k. Bila k = 1 daya tetap (kritis), k < 1 padam (subkritis), dan k > 1 daya naik (superkritis).',
      ],
      formulas: ['N = N₀ kⁿ'],
    },
    {
      heading: 'Batang kendali',
      body: [
        'Batang kendali terbuat dari bahan yang menyerap neutron. Bila dimasukkan, k turun. Bila ditarik keluar, k naik. Dalam keadaan darurat semua batang dimasukkan sekaligus.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Mulai dari 100 neutron dengan k = 1,06 selama 10 generasi.',
      ],
      steps: [
        { text: 'Tiap generasi dikali 1,06:', formula: '100, 106, 112, 119, …' },
        { text: 'Setelah 10 generasi:', formula: '100 × 1,06¹⁰ = 179' },
      ],
    },
    {
      heading: 'Dari panas ke listrik',
      body: [
        'Energi pembelahan muncul sebagai panas. Panas itu mendidihkan air, dan uapnya memutar turbin, seperti pada pembangkit lain. Sisa pembelahannya radioaktif dan harus disimpan dengan aman dalam waktu yang sangat lama.',
      ],
    },
  ],
  tryThis: [
    'Cari letak batang kendali yang membuat reaktor tepat kritis.',
    'Masukkan batang sampai 60%. Berapa neutron yang tersisa setelah 10 generasi?',
    'Mengapa k harus dijaga tepat 1, bukan sedikit di atas 1, saat reaktor bekerja dengan daya tetap?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/moderator'),
  sliders: [
    {
      id: 'nucleus',
      label: 'Inti yang ditumbuk',
      kind: 'choice',
      options: [
        { value: 'hydrogen', label: 'Hidrogen (air)' },
        { value: 'deuterium', label: 'Deuterium (air berat)' },
        { value: 'carbon', label: 'Karbon (grafit)' },
        { value: 'uranium', label: 'Uranium' },
      ],
      default: 'hydrogen',
    },
    range('energy', 'Energi awal neutron (E₀)', 'MeV', 0.1, 5, 0.1, 2),
  ],
  lesson: [
    {
      heading: 'Neutron cepat sulit ditangkap',
      body: [
        'Neutron hasil pembelahan bergerak puluhan juta meter tiap detik. Uranium-235 jauh lebih mudah menangkap neutron yang lambat. Karena itu banyak reaktor memakai moderator, yaitu bahan yang memperlambat neutron.',
        'Tekan Mulai dan hitung tumbukannya.',
      ],
    },
    {
      heading: 'Tumbukan dengan inti ringan',
      body: [
        'Bola biliar yang menumbuk bola yang sama bisa berhenti sama sekali, sedangkan bola yang menumbuk dinding memantul dengan laju hampir tetap. Begitu juga neutron: inti yang massanya mirip mengambil energi paling banyak.',
      ],
      formulas: ['energi terbesar yang hilang = 4A / (A + 1)²'],
    },
    {
      heading: 'Menghitung banyaknya tumbukan',
      body: [
        'Tiap tumbukan mengurangi logaritma energi rata-rata sebesar ξ.',
      ],
      formulas: ['ξ = 1 − (A − 1)² / (2A) × ln((A + 1) / (A − 1))', 'n = ln(E₀ / E) / ξ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Dari 2 MeV sampai 0,025 eV, yaitu energi gerak atom pada suhu ruang.',
      ],
      steps: [
        { text: 'Logaritma perbandingannya:', formula: 'ln(2.000.000 / 0,025) = 18,2' },
        { text: 'Hidrogen, ξ = 1:', formula: '18,2 / 1 = 18 tumbukan' },
        { text: 'Karbon, ξ = 0,158:', formula: '18,2 / 0,158 = 115 tumbukan' },
        { text: 'Uranium, ξ = 0,0084:', formula: 'sekitar 2.170 tumbukan' },
      ],
    },
    {
      heading: 'Memilih moderator',
      body: [
        'Air biasa paling cepat memperlambat, tetapi ikut menyerap neutron, sehingga uraniumnya harus diperkaya. Air berat dan grafit butuh lebih banyak tumbukan, tetapi hampir tidak menyerap.',
      ],
    },
  ],
  tryThis: [
    'Mengapa neutron bisa kehilangan seluruh energinya saat menumbuk hidrogen, tetapi tidak saat menumbuk karbon?',
    'Naikkan energi awal dari 0,5 ke 5 MeV pada hidrogen. Mengapa tumbukannya hanya bertambah sekitar dua?',
    'Berapa perbandingan laju awal dan laju akhir neutron 2 MeV?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/control'),
  sliders: [
    range('rod', 'Reaktivitas dari batang kendali (ρ)', 'pcm', -300, 400, 50, 100),
    range('feedback', 'Umpan balik suhu', 'pcm tiap daya penuh', 0, 400, 50, 0),
  ],
  lesson: [
    {
      heading: 'Terlalu cepat untuk dikendalikan?',
      body: [
        'Satu generasi neutron hanya sekitar 0,0001 s. Dengan k = 1,001, daya akan naik lebih dari dua puluh ribu kali dalam satu detik. Tidak ada mesin yang bisa mengejarnya.',
        'Untungnya, sekitar 0,65% neutron datang terlambat.',
      ],
    },
    {
      heading: 'Neutron terlambat',
      body: [
        'Sebagian hasil pembelahan baru melepas neutronnya setelah beberapa detik sampai satu menit. Selama reaktor masih membutuhkan neutron itu untuk mencapai k = 1, daya hanya bisa berubah pelan.',
        'Tekan Mulai untuk menggeser batang kendali dan mengikuti dayanya selama satu menit.',
      ],
      formulas: ['ρ = (k − 1) / k', 'β = 0,0065 untuk U-235'],
    },
    {
      heading: 'Lompatan, lalu naik pelan',
      body: [
        'Begitu batang digeser, daya melompat sedikit, lalu berubah pelan mengikuti neutron yang terlambat. Bila ρ mencapai β, neutron terlambat tidak lagi dibutuhkan dan daya melonjak. Reaktor dirancang supaya keadaan itu tidak pernah terjadi.',
      ],
      formulas: ['lompatan ≈ β / (β − ρ)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Batang memberi ρ = 100 pcm = 0,001.',
      ],
      steps: [
        { text: 'Lompatan awal:', formula: '0,0065 / (0,0065 − 0,001) = 1,18 kali' },
        { text: 'Setelah 10 s, dari simulasi:', formula: '1,62 kali' },
        { text: 'Setelah 60 s, dari simulasi:', formula: '4,28 kali' },
      ],
    },
    {
      heading: 'Rem alami',
      body: [
        'Bahan bakar yang memanas menangkap lebih banyak neutron tanpa membelah, sehingga reaktivitasnya turun. Dengan umpan balik ini, daya berhenti naik dengan sendirinya. Sifat ini adalah syarat keselamatan yang penting.',
      ],
    },
  ],
  tryThis: [
    'Pada ρ = 200 pcm tanpa umpan balik, kapan pengaman bekerja?',
    'Masih pada 200 pcm, naikkan umpan balik ke 400 pcm. Di sekitar berapa kali daya awal reaktornya tenang?',
    'Masukkan batang sampai −300 pcm. Mengapa daya tidak langsung menjadi nol?',
  ],
};


const manifest: ModuleManifest = {
  id: 'fission',
  title: 'Reaktor Fisi dan Reaksi Berantai',
  summary: 'Atur batang kendali reaktor, perlambat neutron dengan air atau grafit, dan lihat mengapa neutron terlambat membuat reaktor bisa dikendalikan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
