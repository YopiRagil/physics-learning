import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-electric-meters-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/reading'),
  sliders: [
    range('volts', 'Tegangan baterai', 'V', 1.5, 12, 0.5, 6),
    range('ohms', 'Hambatan resistor', 'Ω', 10, 100, 5, 20),
    {
      id: 'meter',
      label: 'Alat dan cara pasang',
      kind: 'choice',
      options: [
        { value: 'volt', label: 'Voltmeter paralel' },
        { value: 'amp', label: 'Amperemeter seri' },
        { value: 'wrong', label: 'Amperemeter paralel (salah)' },
      ],
      default: 'volt',
    },
    {
      id: 'span',
      label: 'Batas ukur',
      kind: 'choice',
      options: [
        { value: 'small', label: 'Kecil (5 V / 0,25 A)' },
        { value: 'large', label: 'Besar (15 V / 1,5 A)' },
      ],
      default: 'large',
    },
  ],
  lesson: [
    {
      heading: 'Dua alat, dua cara pasang',
      body: [
        'Voltmeter mengukur tegangan, yaitu beda antara dua titik. Karena itu ia dipasang paralel, di samping resistor. Amperemeter mengukur arus yang lewat. Karena itu ia dipasang seri, sehingga semua arus melewatinya.',
        'Tekan Mulai untuk melihat arah arus di rangkaian.',
      ],
    },
    {
      heading: 'Membaca jarum',
      body: [
        'Skala alat ini dari 0 sampai 50, sedangkan batas ukurnya bisa dipilih. Jadi angka pada jarum harus diubah dulu.',
      ],
      formulas: ['hasil = (angka jarum / angka penuh) × batas ukur'],
      steps: [
        { text: 'Jarum di 20, batas ukur 15 V:', formula: '(20 / 50) × 15 = 6 V' },
      ],
    },
    {
      heading: 'Memilih batas ukur',
      body: [
        'Bila batas ukur terlalu kecil, jarum mentok dan alat bisa rusak. Bila terlalu besar, jarum hampir tidak bergerak dan sulit dibaca. Mulailah dari batas terbesar, lalu kecilkan sampai jarum berada di bagian kanan skala.',
      ],
    },
    {
      heading: 'Jangan pasang amperemeter paralel',
      body: [
        'Hambatan amperemeter sangat kecil. Bila dipasang langsung pada kedua kutub baterai, arusnya sangat besar: hubungan pendek. Pada contoh ini sekringnya putus.',
      ],
      steps: [
        { text: 'Baterai 6 V, hambatan total 0,6 Ω:', formula: '6 / 0,6 = 10 A' },
      ],
    },
    {
      heading: 'Keselamatan',
      body: [
        'Simulasi ini memakai baterai kecil. Jangan mencoba mengukur stopkontak atau kabel listrik rumah. Tegangannya bisa mematikan.',
      ],
    },
  ],
  tryThis: [
    'Dengan resistor 20 Ω dan baterai 6 V, ganti ke amperemeter seri. Di angka berapa jarumnya, dan berapa arusnya?',
    'Kecilkan batas ukur voltmeter saat baterainya 6 V. Apa yang terjadi?',
    'Cari tegangan dan hambatan yang membuat amperemeter batas 0,25 A menunjuk tepat di ujung skala.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/range'),
  sliders: [
    {
      id: 'kind',
      label: 'Alat yang dibuat',
      kind: 'choice',
      options: [
        { value: 'amp', label: 'Amperemeter' },
        { value: 'volt', label: 'Voltmeter' },
      ],
      default: 'amp',
    },
    range('times', 'Batas ukur diperbesar', 'kali', 2, 100, 1, 10),
    range('coil', 'Hambatan kumparan', 'Ω', 20, 200, 10, 50),
    range('load', 'Nilai yang diukur', '% batas ukur', 0, 100, 5, 80),
  ],
  lesson: [
    {
      heading: 'Satu kumparan kecil, banyak alat',
      body: [
        'Alat ukur jarum berisi kumparan di dalam medan magnet. Kumparan contoh ini sudah menyimpang penuh pada 1 mA. Agar bisa mengukur nilai yang lebih besar, sebagian besar arus atau tegangan harus dialihkan.',
        'Tekan Mulai untuk melihat arus terbagi.',
      ],
    },
    {
      heading: 'Amperemeter: hambatan paralel (shunt)',
      body: [
        'Untuk memperbesar batas n kali, kumparan hanya boleh dilewati 1/n bagian arus. Sisanya, n − 1 bagian, lewat shunt. Tegangan keduanya sama.',
      ],
      formulas: ['I<sub>g</sub> R<sub>g</sub> = (n − 1) I<sub>g</sub> R<sub>sh</sub>', 'R<sub>sh</sub> = R<sub>g</sub> / (n − 1)'],
      steps: [
        { text: 'Kumparan 50 Ω, n = 10:', formula: '50 / 9 = 5,56 Ω' },
      ],
    },
    {
      heading: 'Voltmeter: hambatan seri',
      body: [
        'Pada voltmeter, arusnya sama di mana-mana, jadi tegangannya yang dibagi. Kumparan menanggung 1/n bagian, resistor seri menanggung sisanya.',
      ],
      formulas: ['R<sub>s</sub> = (n − 1) R<sub>g</sub>'],
      steps: [
        { text: 'Kumparan 50 Ω menyimpang penuh pada:', formula: '0,001 × 50 = 0,05 V = 50 mV' },
        { text: 'Agar menjadi 5 V, n = 100:', formula: '(100 − 1) × 50 = 4.950 Ω' },
      ],
    },
    {
      heading: 'Mengapa hambatannya harus begitu',
      body: [
        'Alat ukur tidak boleh mengubah yang diukurnya. Shunt membuat hambatan amperemeter menjadi Rg/n, sangat kecil, sehingga arus rangkaian hampir tidak berkurang. Resistor seri membuat hambatan voltmeter menjadi n Rg, sangat besar, sehingga hampir tidak ada arus yang dicuri.',
      ],
    },
  ],
  tryThis: [
    'Berapa shunt yang diperlukan agar kumparan 50 Ω menjadi amperemeter 100 mA?',
    'Ganti ke voltmeter. Apakah resistor serinya lebih besar atau lebih kecil daripada kumparan?',
    'Gandakan hambatan kumparan. Apa yang terjadi pada shunt?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bridge'),
  sliders: [
    range('temperature', 'Suhu sensor', '°C', -50, 200, 5, 50),
    range('knob', 'Resistor putar', 'Ω', 80, 180, 0.1, 100),
    range('supply', 'Tegangan sumber', 'V', 1, 10, 0.5, 5),
  ],
  lesson: [
    {
      heading: 'Mengukur dengan mencari nol',
      body: [
        'Voltmeter biasa sulit membedakan 5,00 V dari 5,01 V. Jembatan Wheatstone membandingkan dua cabang, sehingga perbedaan kecil di antara keduanya muncul sendiri. Bila kedua cabang sama, jarum menunjuk nol.',
        'Tekan Mulai untuk memutar resistor dari 80 sampai 180 Ω.',
      ],
    },
    {
      heading: 'Syarat seimbang',
      body: [
        'Pada jembatan ini kedua resistor di kiri sama, 1 kΩ. Jadi tegangan tengah nol tepat saat resistor putar sama dengan sensor.',
      ],
      formulas: ['R<sub>1</sub> / R<sub>x</sub> = R<sub>2</sub> / R<sub>p</sub>', 'U = V [R<sub>x</sub> / (R<sub>1</sub> + R<sub>x</sub>) − R<sub>p</sub> / (R<sub>2</sub> + R<sub>p</sub>)]'],
    },
    {
      heading: 'Sensor suhu platina',
      body: [
        'Hambatan logam naik bila dipanaskan. Sensor Pt100 berhambatan tepat 100 Ω pada 0 °C dan naik sekitar 0,385 Ω tiap derajat.',
      ],
      formulas: ['R = 100 (1 + A T + B T<sup>2</sup>), A = 3,9083 × 10<sup>−3</sup>, B = −5,775 × 10<sup>−7</sup>'],
      steps: [
        { text: 'Pada 50 °C:', formula: '100 × (1 + 0,19542 − 0,00144) = 119,4 Ω' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Sumber 5 V, sensor 50 °C, dan resistor putar masih 100 Ω.',
      ],
      steps: [
        { text: 'Titik tengah cabang sensor:', formula: '5 × 119,4 / 1.119,4 = 0,5333 V' },
        { text: 'Titik tengah cabang putar:', formula: '5 × 100 / 1.100 = 0,4545 V' },
        { text: 'Selisihnya:', formula: '0,0788 V = 78,8 mV' },
      ],
    },
    {
      heading: 'Dipakai di mana-mana',
      body: [
        'Timbangan digital, sensor tekanan, dan sensor regangan pada jembatan memakai rangkaian ini. Hambatan sensornya hanya berubah sedikit, tetapi jembatan membuat perubahan itu terbaca. Keseimbangannya juga tidak bergantung pada tegangan sumber.',
      ],
    },
  ],
  tryThis: [
    'Putar resistor sampai seimbang pada 50 °C. Berapa nilainya?',
    'Gandakan tegangan sumber. Apakah titik seimbangnya bergeser?',
    'Setel resistor ke 138,5 Ω, lalu ubah suhunya sampai seimbang. Berapa suhunya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electric-meters',
  title: 'Alat Ukur Listrik',
  summary: 'Pasang voltmeter dan amperemeter dengan benar, perbesar batas ukurnya, dan ukur suhu dengan jembatan Wheatstone.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
