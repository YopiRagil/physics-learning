import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-gravitational-wave-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/binary'),
  sliders: [
    range('m1', 'Massa benda pertama', 'massa Matahari', 5, 50, 1, 36),
    range('m2', 'Massa benda kedua', 'massa Matahari', 5, 50, 1, 29),
    range('separation', 'Jarak kedua benda (r)', 'km', 900, 3000, 50, 1000),
    range('distance', 'Jarak ke Bumi (d)', 'Mpc', 40, 1000, 20, 440),
  ],
  lesson: [
    {
      heading: 'Riak pada ruang',
      body: [
        'Menurut relativitas umum, massa melengkungkan ruang dan waktu. Bila massa besar bergerak bolak-balik dengan cepat, lengkungan itu merambat keluar sebagai gelombang dengan laju cahaya.',
        'Tekan Mulai dan lihat riak berbentuk spiral meninggalkan kedua benda.',
      ],
    },
    {
      heading: 'Ruang meregang dan menyusut',
      body: [
        'Saat gelombang lewat, jarak antara benda-benda bebas memanjang ke satu arah dan memendek ke arah tegak lurusnya, lalu berganti. Besarnya disebut regangan h: perubahan panjang dibagi panjangnya.',
      ],
      formulas: ['h = ΔL / L'],
    },
    {
      heading: 'Dua gelombang tiap putaran',
      body: [
        'Setelah setengah putaran, kedua benda bertukar tempat dan keadaannya tampak hampir sama. Karena itu frekuensi gelombangnya dua kali frekuensi mengitarinya.',
      ],
      formulas: ['f<sub>gelombang</sub> = 2 f<sub>orbit</sub>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: 36 dan 29 massa Matahari, berjarak 1.000 km, 440 Mpc dari Bumi.',
      ],
      steps: [
        { text: 'Mengitari tiap detik:', formula: '√(G M / r³) / 2π = 14,8 kali' },
        { text: 'Frekuensi gelombangnya:', formula: '2 × 14,8 = 29,6 Hz' },
        { text: 'Regangan di Bumi:', formula: 'h = 6,7 × 10⁻²²' },
        { text: 'Perubahan pada panjang 4 km:', formula: '6,7 × 10⁻²² × 4.000 = 2,7 × 10⁻¹⁸ m' },
      ],
    },
  ],
  tryThis: [
    'Dekatkan sumbernya dari 440 Mpc ke 220 Mpc. Apa yang terjadi pada regangannya?',
    'Perbesar jarak kedua benda. Besaran apa saja yang mengecil?',
    'Mengapa dua mobil yang saling mengitari tidak menghasilkan gelombang yang terukur?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chirp'),
  sliders: [
    range('m1', 'Massa benda pertama', 'massa Matahari', 1, 50, 0.2, 36),
    range('m2', 'Massa benda kedua', 'massa Matahari', 1, 50, 0.2, 29),
    range('start', 'Frekuensi awal', 'Hz', 10, 40, 1, 35),
  ],
  lesson: [
    {
      heading: 'Mengapa keduanya makin dekat?',
      body: [
        'Gelombang membawa pergi energi. Orbit yang kehilangan energi mengecil, dan pada orbit yang lebih kecil kedua benda bergerak lebih cepat. Gelombangnya menjadi lebih kuat, sehingga energi hilang lebih cepat lagi.',
        'Tekan Mulai dan ikuti pilinannya. Bila diubah menjadi bunyi, sinyal ini terdengar seperti kicauan yang naik.',
      ],
    },
    {
      heading: 'Satu massa yang menentukan',
      body: [
        'Laju naiknya frekuensi hanya bergantung pada satu gabungan massa, yaitu massa kicau. Dari bentuk sinyal, massa ini langsung dapat dihitung.',
      ],
      formulas: ['ℳ = (m₁ m₂)<sup>3/5</sup> / (m₁ + m₂)<sup>1/5</sup>', 'df/dt = (96/5) π<sup>8/3</sup> (Gℳ/c³)<sup>5/3</sup> f<sup>11/3</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Massa 36 dan 29 massa Matahari, seperti gelombang gravitasi pertama yang terukur (14 September 2015).',
      ],
      steps: [
        { text: 'Massa kicau:', formula: '(36 × 29)^(3/5) / 65^(1/5) = 28,1 massa Matahari' },
        { text: 'Lama dari 35 Hz sampai bertemu:', formula: '190 ms' },
        { text: 'Yang teramati:', formula: 'sekitar 0,2 s, dari 35 Hz naik ke 250 Hz' },
      ],
    },
    {
      heading: 'Akhir pilinan',
      body: [
        'Di dalam jarak 6GM/c² tidak ada lagi orbit yang stabil. Kedua benda jatuh bersama, bergabung, lalu benda barunya bergetar sebentar. Pada kejadian tahun 2015, sekitar 3 massa Matahari berubah menjadi gelombang.',
      ],
      formulas: ['r = 6 G M / c²'],
    },
  ],
  tryThis: [
    'Pasang 1,4 dan 1,4 massa Matahari (dua bintang neutron) mulai dari 24 Hz. Berapa lama sinyalnya? Kejadian tahun 2017 terukur sekitar 100 s.',
    'Mulai dari 10 Hz, bukan 35 Hz. Mengapa sinyalnya jauh lebih panjang?',
    'Bandingkan 36 + 29 dengan 50 + 21. Apakah massa kicaunya sama?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/detector'),
  sliders: [
    range('strain', 'Regangan gelombang (h)', '×10⁻²¹', 0.1, 5, 0.1, 1),
    range('arm', 'Panjang lengan (L)', 'km', 1, 10, 1, 4),
    range('polar', 'Sudut dari atas (θ)', '°', 0, 90, 5, 0),
    range('azimuth', 'Arah mendatar dari lengan 1 (φ)', '°', 0, 90, 5, 0),
  ],
  lesson: [
    {
      heading: 'Dua lengan yang dibandingkan',
      body: [
        'Sinar laser dibelah menuju dua lengan yang tegak lurus, memantul di cermin, lalu bertemu lagi. Bila kedua lengan sama panjang, cahayanya saling menghapus di detektor. Bila panjangnya berbeda sedikit saja, cahaya muncul.',
        'Tekan Mulai dan lihat satu lengan memanjang saat lengan lain memendek.',
      ],
      formulas: ['ΔL = F h L'],
    },
    {
      heading: 'Perubahan yang luar biasa kecil',
      body: [
        'Untuk regangan 10⁻²¹, lengan 4 km berubah ratusan kali lebih kecil daripada garis tengah proton. Cahaya dipantulkan bolak-balik berkali-kali di dalam lengan supaya pengaruhnya terkumpul.',
      ],
    },
    {
      heading: 'Kepekaan bergantung arah',
      body: [
        'Gelombang meregangkan ruang tegak lurus arah datangnya. Gelombang dari atas mengubah kedua lengan paling berlawanan. Dari arah 45° di antara kedua lengan, keduanya berubah sama besar, sehingga tidak ada selisih yang terukur.',
      ],
      formulas: ['F = ½ (1 + cos² θ) cos 2φ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'h = 10⁻²¹, lengan 4 km.',
      ],
      steps: [
        { text: 'Datang dari atas (F = 1):', formula: 'ΔL = 10⁻²¹ × 4.000 = 4 × 10⁻¹⁸ m' },
        { text: 'Dibanding garis tengah proton, 1,7 × 10⁻¹⁵ m:', formula: 'sekitar 420 kali lebih kecil' },
        { text: 'Datang mendatar sepanjang lengan 1 (θ = 90°, φ = 0°):', formula: 'F = ½, sinyalnya tinggal setengah' },
      ],
    },
  ],
  tryThis: [
    'Cari semua arah yang membuat detektor ini buta. Mengapa detektor kedua dengan arah berbeda membantu?',
    'Mengapa pada θ = 90° dan φ = 0° sinyalnya tinggal setengah? Lengan mana yang tidak berubah?',
    'Perpanjang lengan menjadi 10 km. Berapa kali sinyalnya membesar?',
  ],
};


const manifest: ModuleManifest = {
  id: 'gravitational-wave',
  title: 'Gelombang Gravitasi',
  summary: 'Lihat dua lubang hitam mengirim riak ruang, berpilin sampai bergabung, dan diukur oleh detektor berbentuk L.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
