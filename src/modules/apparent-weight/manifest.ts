import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-apparent-weight-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/lift'),
  sliders: [
    {
      id: 'trip',
      label: 'Perjalanan',
      kind: 'choice',
      options: [
        { value: 'up', label: 'Naik' },
        { value: 'down', label: 'Turun' },
        { value: 'fall', label: 'Jatuh bebas' },
      ],
      default: 'up',
    },
    range('mass', 'Massa badan', 'kg', 30, 100, 1, 60),
    range('a', 'Percepatan lift', 'm/s²', 0.5, 3, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Timbangan mengukur dorongan',
      body: [
        'Timbangan tidak mengukur gravitasi secara langsung. Timbangan mengukur seberapa kuat kakimu menekannya, dan itu sama dengan dorongan lantai ke atas. Dorongan inilah yang kamu rasakan sebagai berat. Namanya berat semu.',
        'Tekan Mulai untuk naik lift di atas timbangan.',
      ],
    },
    {
      heading: 'Saat lift mulai naik',
      body: [
        'Untuk mempercepatmu ke atas, lantai harus mendorong lebih kuat daripada gravitasi. Timbangan menunjuk lebih besar.',
      ],
      formulas: ['N = m (g + a)'],
      steps: [
        { text: '60 kg, a = 1,5 m/s<sup>2</sup>:', formula: 'N = 60 × 11,31 = 679 N' },
        { text: 'Timbangan menunjuk:', formula: '679 / 9,81 = 69,2 kg' },
      ],
    },
    {
      heading: 'Saat lift melaju tetap',
      body: [
        'Bila kecepatannya tetap, percepatannya nol. Timbangan menunjuk 60 kg seperti biasa, secepat apa pun lift bergerak.',
      ],
    },
    {
      heading: 'Yang penting percepatan, bukan arah gerak',
      body: [
        'Lift yang naik lalu melambat punya percepatan ke bawah, jadi kamu merasa lebih ringan. Lift yang turun lalu melambat membuatmu merasa lebih berat.',
      ],
    },
    {
      heading: 'Jatuh bebas',
      body: [
        'Bila lift jatuh bebas, lantai jatuh secepat kamu. Lantai tidak mendorong, dan timbangan menunjuk nol. Gravitasi masih ada, tetapi kamu tidak merasakannya. Lift sungguhan punya rem pengaman yang mencegah hal ini.',
      ],
    },
  ],
  tryThis: [
    'Pilih Turun. Pada bagian mana timbangan menunjuk lebih besar daripada massamu?',
    'Berapa percepatan yang membuat orang 60 kg terbaca 72 kg?',
    'Pada jatuh bebas, apa yang ditunjuk timbangan saat lift mengerem?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/parabola'),
  sliders: [
    range('speed', 'Laju awal', 'm/s', 180, 250, 5, 225),
    range('angle', 'Sudut naik', '°', 20, 45, 1, 45),
    range('load', 'Beban saat menarik', 'g', 1.5, 2.2, 0.1, 1.8),
  ],
  lesson: [
    {
      heading: 'Melayang tanpa ke luar angkasa',
      body: [
        'Astronaut berlatih di pesawat yang terbang mengikuti lintasan bola yang dilempar. Selama itu, pesawat dan semua isinya jatuh bersama, jadi tidak ada yang menekan lantai.',
        'Tekan Mulai untuk mengikuti satu parabola.',
      ],
    },
    {
      heading: 'Tiga bagian',
      body: [
        'Mula-mula pilot menarik hidung pesawat ke atas, dan semua orang terasa hampir dua kali lebih berat. Lalu mesin dikurangi sampai hanya mengimbangi hambatan udara, dan semuanya melayang. Terakhir, pesawat ditarik keluar dari tukikan, dan berat bertambah lagi.',
      ],
    },
    {
      heading: 'Berapa lama melayang?',
      body: [
        'Bagian melayang dimulai dan berakhir pada ketinggian yang hampir sama, seperti gerak parabola biasa.',
      ],
      formulas: ['t = 2 v sin θ / g'],
      steps: [
        { text: 'Laju saat mulai melayang:', formula: '165 m/s' },
        { text: 'Pada sudut 45°:', formula: '2 × 165 × 0,707 / 9,81 = 23,7 s' },
      ],
    },
    {
      heading: 'Melayang saat masih naik',
      body: [
        'Tubuh mulai melayang ketika pesawat masih bergerak naik. Tanpa bobot tidak berarti bergerak turun, tetapi berarti hanya gravitasi yang bekerja.',
      ],
    },
    {
      heading: 'Mirip stasiun luar angkasa',
      body: [
        'Stasiun luar angkasa juga jatuh terus-menerus, tetapi lajunya ke samping begitu besar sehingga selalu meleset dari Bumi. Pada ketinggian 400 km, gravitasi masih sekitar 89% dari yang di tanah.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan sudut menjadi 20°. Berapa detik melayangnya sekarang?',
    'Naikkan beban saat menarik. Mengapa waktu melayangnya bertambah?',
    'Di titik mana pesawat paling lambat?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/station'),
  sliders: [
    range('radius', 'Jari-jari cincin', 'm', 10, 150, 1, 56),
    range('rpm', 'Putaran', 'rpm', 1, 6, 0.1, 4),
    range('walk', 'Laju berjalan (negatif = melawan putaran)', 'm/s', -3, 3, 0.5, 0),
  ],
  lesson: [
    {
      heading: 'Gravitasi buatan',
      body: [
        'Di cincin yang berputar, lantai terus membelokkan penghuninya ke arah pusat. Dorongan lantai itu terasa seperti berat.',
        'Tekan Mulai untuk memutar stasiun sesuai waktu sebenarnya.',
      ],
      formulas: ['g<sub>semu</sub> = ω<sup>2</sup> r'],
      steps: [
        { text: 'r = 56 m, 4 rpm:', formula: 'ω = 0,419 rad/s' },
        { text: 'Laju lantai:', formula: '0,419 × 56 = 23,5 m/s' },
        { text: 'Berat semu:', formula: '0,419<sup>2</sup> × 56 = 9,83 m/s<sup>2</sup>, hampir tepat 1 g' },
      ],
    },
    {
      heading: 'Kepala lebih ringan daripada kaki',
      body: [
        'Berat semu sebanding dengan jarak dari pusat. Pada cincin 56 m, kepala merasakan 3% lebih ringan. Pada cincin 10 m, bedanya 17%.',
      ],
    },
    {
      heading: 'Berjalan mengubah berat',
      body: [
        'Berjalan searah putaran menambah laju melingkarmu, jadi kamu lebih berat. Berjalan melawan putaran membuatmu lebih ringan.',
      ],
      formulas: ['g<sub>semu</sub> = (ω r + u)<sup>2</sup> / r = ω<sup>2</sup> r + 2 ω u + u<sup>2</sup> / r'],
      steps: [
        { text: 'u = +3 m/s:', formula: '1,27 g' },
        { text: 'u = −3 m/s:', formula: '0,76 g' },
      ],
    },
    {
      heading: 'Bola yang jatuh miring',
      body: [
        'Setelah dilepas, bola bergerak lurus dengan laju tetap, sedangkan lantai terus melengkung. Dilihat dari dalam, bola tertinggal ke belakang putaran. Besarnya hanya bergantung pada jari-jari dan tinggi, bukan pada kecepatan putar.',
      ],
      formulas: ['s = r (tan φ − φ), dengan cos φ = (r − h) / r'],
      steps: [
        { text: 'r = 56 m, h = 1,5 m:', formula: '24 cm' },
      ],
    },
    {
      heading: 'Seberapa cepat masih nyaman?',
      body: [
        'Putaran yang cepat membuat kepala pusing setiap kali menoleh, karena efek Coriolis pada telinga bagian dalam. Pada 2 rpm atau kurang, efek itu diperkirakan tidak terasa. Akibatnya, stasiun 1 g yang nyaman harus besar: r = 224 m pada 2 rpm.',
      ],
    },
  ],
  tryThis: [
    'Pada 3 rpm, berapa jari-jari yang memberi 1 g?',
    'Berjalan melawan putaran 3 m/s di cincin 10 m dengan 6 rpm. Berapa berat semumu?',
    'Ubah putarannya. Apakah tempat jatuh bola berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'apparent-weight',
  title: 'Berat Semu: Lift, Pesawat, dan Stasiun Berputar',
  summary: 'Berdiri di timbangan dalam lift, melayang di pesawat parabola, dan rasakan gravitasi buatan di stasiun yang berputar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
