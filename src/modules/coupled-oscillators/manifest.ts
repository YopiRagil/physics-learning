import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-coupled-oscillators-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/exchange'),
  sliders: [
    range('spring', 'Kekuatan pegas', 'N/m', 0, 3, 0.25, 1),
    range('length', 'Panjang tali kanan', 'm', 0.5, 1.5, 0.05, 1),
    range('mass', 'Massa tiap beban', 'kg', 0.5, 2, 0.25, 1),
  ],
  lesson: [
    {
      heading: 'Ayunan yang berpindah',
      body: [
        'Dua bandul digantung berdampingan dan dihubungkan pegas yang lemah. Hanya bandul kiri yang ditarik lalu dilepas. Pelan-pelan bandul kanan ikut berayun, sedangkan bandul kiri makin pelan sampai hampir diam. Setelah itu semuanya berbalik.',
        'Tekan Mulai untuk melihat ayunannya berpindah.',
      ],
    },
    {
      heading: 'Dorongan kecil yang tepat waktu',
      body: [
        'Setiap ayunan, pegas mendorong dan menarik bandul kanan sedikit. Karena kedua bandul seirama, dorongannya selalu datang pada saat yang tepat, seperti orang yang mendorong ayunan. Dua benda yang bergetar dan saling memengaruhi seperti ini disebut osilator terkopel.',
      ],
    },
    {
      heading: 'Berapa lama berpindah?',
      body: [
        'Makin kuat pegasnya, makin cepat ayunan berpindah.',
      ],
      steps: [
        { text: 'Pegas 1 N/m, beban 1 kg, tali 1 m:', formula: 'berpindah dalam 10,3 s, atau sekitar 5 ayunan' },
        { text: 'Pegas 2 N/m:', formula: '5,4 s' },
      ],
    },
    {
      heading: 'Energinya tidak hilang',
      body: [
        'Energi yang keluar dari bandul kiri masuk ke bandul kanan, dan sedikit tersimpan sebentar di pegas. Jumlahnya tetap. Pada bandul sungguhan ayunannya lama-lama mengecil karena gesekan.',
      ],
    },
    {
      heading: 'Harus seirama',
      body: [
        'Bila panjang talinya berbeda, iramanya juga berbeda. Dorongan pegas kadang tepat dan kadang salah waktu, sehingga hanya sebagian energi yang berpindah.',
      ],
      steps: [
        { text: 'Tali kiri 1 m, tali kanan 0,8 m, pegas 1 N/m:', formula: 'paling banyak 45% energi yang berpindah' },
      ],
    },
  ],
  tryThis: [
    'Naikkan kekuatan pegas dari 1 ke 2 N/m. Berapa lama ayunannya berpindah sekarang?',
    'Setel pegas ke 0. Mengapa bandul kanan tetap diam?',
    'Ubah panjang tali kanan menjadi 0,8 m. Berapa persen energi terbanyak yang sampai ke bandul kanan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/modes'),
  sliders: [
    range('one', 'Simpangan awal kiri', 'cm', -5, 5, 1, 5),
    range('two', 'Simpangan awal kanan', 'cm', -5, 5, 1, 0),
    range('outer', 'Pegas luar k', 'N/m', 10, 40, 2, 20),
    range('middle', 'Pegas tengah k′', 'N/m', 2, 20, 1, 4),
  ],
  lesson: [
    {
      heading: 'Gerak rumit dari gerak sederhana',
      body: [
        'Dua balok dihubungkan tiga pegas. Geraknya bisa tampak rumit, tetapi selalu bisa diuraikan menjadi dua gerak yang sangat teratur. Gerak teratur itu disebut ragam normal: semua bagian bergetar dengan frekuensi yang sama.',
        'Tekan Mulai. Dua baris atas adalah ragamnya, dan baris bawah adalah gerak sebenarnya.',
      ],
    },
    {
      heading: 'Ragam serempak',
      body: [
        'Kedua balok bergerak ke arah yang sama sejauh jarak yang sama. Pegas tengah tidak meregang, jadi tidak ikut berpengaruh.',
      ],
      formulas: ['ω<sub>1</sub> = √(k / m)'],
      steps: [
        { text: 'k = 20 N/m, m = 1 kg:', formula: 'ω<sub>1</sub> = 4,47 rad/s, periodenya 1,40 s' },
      ],
    },
    {
      heading: 'Ragam berlawanan',
      body: [
        'Kedua balok saling mendekat lalu menjauh. Pegas tengah berubah dua kali lipat simpangan satu balok, sehingga gaya pemulihnya lebih besar dan getarannya lebih cepat.',
      ],
      formulas: ['ω<sub>2</sub> = √[(k + 2k′) / m]'],
      steps: [
        { text: 'k = 20 N/m, k′ = 4 N/m, m = 1 kg:', formula: 'ω<sub>2</sub> = √28 = 5,29 rad/s, periodenya 1,19 s' },
      ],
    },
    {
      heading: 'Berapa porsi tiap ragam?',
      body: [
        'Porsinya ditentukan oleh keadaan awal: setengah jumlah dan setengah selisih simpangannya.',
      ],
      formulas: ['serempak = (x<sub>1</sub> + x<sub>2</sub>) / 2', 'berlawanan = (x<sub>1</sub> − x<sub>2</sub>) / 2'],
      steps: [
        { text: 'Mulai dari 5 cm dan 0 cm:', formula: '2,5 cm serempak dan 2,5 cm berlawanan' },
      ],
    },
    {
      heading: 'Mengapa membesar dan mengecil?',
      body: [
        'Ragam berlawanan sedikit lebih cepat, jadi kedua ragam bergantian saling menguatkan dan melemahkan di tiap balok. Ini mirip layangan pada dua nada yang hampir sama.',
      ],
      formulas: ['waktu berulang = 2π / (ω<sub>2</sub> − ω<sub>1</sub>)'],
      steps: [
        { text: 'Dari dua frekuensi di atas:', formula: '6,283 / (5,292 − 4,472) = 7,7 s' },
      ],
    },
  ],
  tryThis: [
    'Setel simpangan awal 5 cm dan 5 cm. Ragam mana yang hilang?',
    'Setel simpangan awal 3 cm dan 1 cm. Berapa porsi serempak dan berlawanannya?',
    'Naikkan pegas tengah dari 4 ke 8 N/m. Berapa waktu berulangnya sekarang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chain'),
  sliders: [
    {
      id: 'way',
      label: 'Arah getar',
      kind: 'choice',
      options: [
        { value: 'across', label: 'Melintang' },
        { value: 'along', label: 'Membujur' },
      ],
      default: 'across',
    },
    range('count', 'Banyak beban N', '', 2, 16, 1, 8),
    range('mode', 'Nomor ragam n', '', 1, 16, 1, 2),
    range('spring', 'Kekuatan pegas', 'N/m', 5, 40, 5, 20),
    range('mass', 'Massa tiap beban', 'kg', 0.1, 0.5, 0.05, 0.1),
  ],
  lesson: [
    {
      heading: 'Sebanyak beban, sebanyak itu ragamnya',
      body: [
        'Dua beban punya dua ragam. Sederet N beban yang bergetar searah punya N ragam. Setiap ragam berbentuk gelombang berdiri: bebannya terletak pada lengkung sinus.',
        'Tekan Mulai untuk melihat ragam yang dipilih.',
      ],
      formulas: ['simpangan beban ke-j ∝ sin[n π j / (N + 1)]'],
    },
    {
      heading: 'Frekuensi tiap ragam',
      body: [
        'Frekuensinya bergantung pada beda fase antara beban yang bertetangga.',
      ],
      formulas: ['ω<sub>n</sub> = 2 √(k / m) sin[n π / (2N + 2)]'],
      steps: [
        { text: 'N = 8, n = 2, k = 20 N/m, m = 0,1 kg:', formula: 'ω<sub>2</sub> = 2 × 14,1 × sin 20° = 9,7 rad/s' },
        { text: 'Frekuensinya:', formula: '9,67 / 6,283 = 1,54 Hz' },
      ],
    },
    {
      heading: 'Ada frekuensi tertinggi',
      body: [
        'Tetangga paling banyak bisa bergerak tepat berlawanan. Pada tali yang mulus gelombang boleh sependek apa pun, tetapi di sini tidak ada yang lebih pendek dari dua kali jarak beban. Karena itu ada batas frekuensi, berapa pun banyaknya beban.',
      ],
      formulas: ['f<sub>maks</sub> = √(k / m) / π'],
      steps: [
        { text: 'k = 20 N/m, m = 0,1 kg:', formula: '14,14 / 3,142 = 4,5 Hz' },
      ],
    },
    {
      heading: 'Dispersi',
      body: [
        'Untuk gelombang panjang, grafiknya hampir lurus dan deretan ini bersifat seperti tali biasa. Untuk gelombang pendek, grafiknya mendatar. Cepat rambatnya jadi bergantung pada panjang gelombang. Gejala itu disebut dispersi, dan di dekat batas atas energinya hampir tidak merambat.',
      ],
      formulas: ['v<sub>panjang</sub> = a √(k / m)', 'v<sub>energi</sub> = a √(k / m) cos[n π / (2N + 2)]'],
      steps: [
        { text: 'a = 0,1 m:', formula: 'v<sub>panjang</sub> = 0,1 × 14,14 = 1,41 m/s' },
      ],
    },
    {
      heading: 'Dari pegas ke kristal',
      body: [
        'Atom dalam kristal terikat ke tetangganya, kira-kira seperti beban dan pegas ini. Ragam dengan gelombang panjang adalah bunyi yang merambat di dalam zat padat. Dalam fisika kuantum, energi tiap ragam hanya bisa bertambah sebesar ħω setiap kali. Satu tambahan itu disebut fonon.',
        'Kristal nyata bergetar ke tiga arah, dan yang atomnya lebih dari satu jenis punya cabang frekuensi lain. Keduanya tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Pilih n = 1 lalu n = 2 pada N = 8. Apakah frekuensinya tepat dua kali lipat?',
    'Naikkan massa dari 0,1 menjadi 0,4 kg. Berapa kali frekuensi tertingginya berubah?',
    'Setel N = 2 lalu bandingkan n = 1 dan n = 2. Ragam apa keduanya di tingkat Menengah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'coupled-oscillators',
  title: 'Osilator Terkopel',
  summary: 'Lihat dua bandul saling menitipkan ayunan lewat pegas, uraikan gerak rumit menjadi dua ragam sederhana, lalu getarkan sederet beban seperti atom dalam kristal.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
