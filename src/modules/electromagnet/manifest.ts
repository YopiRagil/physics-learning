import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-electromagnet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/coil'),
  sliders: [
    range('turns', 'Banyak lilitan', 'lilitan', 50, 500, 10, 200),
    range('current', 'Arus (negatif = dibalik)', 'A', -3, 3, 0.1, 2),
    range('distance', 'Jarak kompas dari tengah batang', 'cm', 14, 30, 1, 15),
    {
      id: 'core',
      label: 'Inti',
      kind: 'choice',
      options: [
        { value: 'iron', label: 'Besi' },
        { value: 'air', label: 'Tanpa inti' },
      ],
      default: 'iron',
    },
  ],
  lesson: [
    {
      heading: 'Magnet yang bisa dimatikan',
      body: [
        'Arus listrik menghasilkan medan magnet. Bila kawat dililitkan, medan tiap lilitan saling menguatkan. Lilitkan pada paku besi, dan pakunya menjadi magnet selama arus mengalir.',
        'Tekan Mulai untuk melihat arus bergerak di kawat.',
      ],
    },
    {
      heading: 'Tiga cara menguatkannya',
      body: [
        'Tambah lilitan, tambah arus, atau pakai inti besi. Di dalam besi, magnet kecil yang tadinya acak menjadi searah dan menambah medan kumparan.',
      ],
      formulas: ['tanpa inti: B = μ<sub>0</sub> N I / L'],
      steps: [
        { text: '200 lilitan, 2 A, panjang 10 cm:', formula: '4π × 10<sup>−7</sup> × 200 × 2 / 0,1 = 5,03 mT' },
        { text: 'Dengan inti besi:', formula: 'sekitar 323 mT, 64 kali lebih kuat' },
      ],
    },
    {
      heading: 'Kutubnya bisa ditukar',
      body: [
        'Balik arah arus, dan kutub utara menjadi selatan. Genggam kumparan dengan tangan kanan, jari mengikuti arah arus. Ibu jari menunjuk kutub utara.',
      ],
    },
    {
      heading: 'Kompas sebagai penguji',
      body: [
        'Jarum kompas mengikuti jumlah medan Bumi dan medan kumparan. Di sini medan Bumi mendatar dianggap 40 μT ke utara, dan medan kumparan ke arah timur atau barat.',
      ],
      formulas: ['tan θ = B<sub>kumparan</sub> / B<sub>Bumi</sub>'],
    },
    {
      heading: 'Mencoba sendiri',
      body: [
        'Kamu bisa mencobanya dengan paku, kawat berlapis email, dan satu baterai AA. Sambungkan sebentar saja, karena kawat dan baterainya cepat panas. Jangan pernah memakai stopkontak.',
      ],
    },
  ],
  tryThis: [
    'Setel arus ke 0. Ke mana kompas menunjuk?',
    'Lepas inti besinya. Berapa kali medannya melemah?',
    'Jauhkan kompas dari 15 cm menjadi 30 cm. Berapa kali medan di kompas mengecil?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bell'),
  sliders: [
    range('volts', 'Tegangan baterai', 'V', 3, 12, 0.5, 6),
    range('spring', 'Kekakuan pegas', 'N/m', 100, 400, 10, 200),
  ],
  lesson: [
    {
      heading: 'Saklar yang membuka dirinya sendiri',
      body: [
        'Saat tombol bel ditekan, arus mengalir lewat kumparan dan kontak. Magnet menarik lengan besi ke arah lonceng. Gerak itu membuka kontak, arusnya putus, dan pegas menarik lengan kembali. Kontak menutup lagi, dan semuanya berulang.',
        'Tekan Mulai untuk melihatnya 40 kali lebih lambat.',
      ],
    },
    {
      heading: 'Urutannya',
      body: [
        'Ikuti titik kontak di gambar dan garis arus di grafik.',
      ],
      steps: [
        { text: 'Kontak tertutup:', formula: 'arus naik, magnet menarik lengan' },
        { text: 'Lengan bergeser 0,5 mm:', formula: 'kontak terbuka, arus turun' },
        { text: 'Lengan bergeser 2 mm:', formula: 'pemukul mengenai lonceng' },
        { text: 'Pegas menarik kembali:', formula: 'kontak tertutup lagi' },
      ],
    },
    {
      heading: 'Mengapa tidak berhenti di tengah?',
      body: [
        'Kumparan melawan perubahan arus. Arus baru naik setelah beberapa milidetik, dan tidak langsung hilang saat kontak terbuka. Jadi lengan mendapat dorongan lebih banyak saat maju daripada saat kembali. Kelebihan itulah yang mengganti energi yang hilang di setiap pukulan.',
      ],
      formulas: ['V = I R + L (dI/dt)'],
      steps: [
        { text: 'Tetapan waktu kumparan:', formula: 'L / R = 0,02 / 8 = 2,5 ms' },
      ],
    },
    {
      heading: 'Pegas dan tegangan harus cocok',
      body: [
        'Pegas yang terlalu kaku atau baterai yang terlalu lemah membuat pemukul tidak sampai ke lonceng. Pada 6 V dan 200 N/m, bel ini memukul sekitar 92 kali tiap detik.',
      ],
    },
    {
      heading: 'Saudaranya: relai',
      body: [
        'Relai memakai bagian yang sama, tetapi kontaknya berada di rangkaian lain. Arus kecil di kumparan menyalakan arus besar di rangkaian itu. Relai dipakai pada lampu mobil, pompa, dan mesin cuci.',
      ],
    },
  ],
  tryThis: [
    'Turunkan tegangan menjadi 3 V. Apa yang terjadi pada lengan?',
    'Pada 12 V, ubah kekakuan pegas. Apakah bunyinya masih banyak berubah?',
    'Cari tegangan terkecil yang membunyikan bel dengan pegas 400 N/m.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/crane'),
  sliders: [
    range('current', 'Arus kumparan', 'A', 1, 20, 0.5, 10),
    range('gap', 'Celah di tiap kutub', 'mm', 0.1, 10, 0.1, 2),
    range('load', 'Massa beban', 'kg', 100, 2000, 50, 800),
  ],
  lesson: [
    {
      heading: 'Rangkaian magnet',
      body: [
        'Garis medan membentuk lingkaran tertutup lewat inti, celah, dan beban. Seperti arus dalam rangkaian listrik, medan lebih mudah lewat besi daripada lewat udara. Lilitan kali arus, N I, berperan seperti tegangan.',
        'Tekan Mulai untuk menurunkan magnet dan mengangkat beban.',
      ],
      formulas: ['N I = B L / (μ<sub>r</sub> μ<sub>0</sub>) + B × 2g / μ<sub>0</sub>'],
    },
    {
      heading: 'Celah kecil, pengaruh besar',
      body: [
        'Besi di sini 2.000 kali lebih mudah dilewati medan daripada udara. Jadi celah udara sepanjang 0,25 mm sama beratnya dengan 50 cm besi. Lapisan cat atau karat pun terasa.',
      ],
      steps: [
        { text: 'Dengan celah 2 mm di dua kutub:', formula: '4 mm udara melawan 0,25 mm setara besi' },
        { text: 'Bagian N I yang habis di celah:', formula: '4 / 4,25 = 94%' },
      ],
    },
    {
      heading: 'Gaya angkat',
      body: [
        'Gayanya sebanding dengan kuadrat medan.',
      ],
      formulas: ['F = B<sup>2</sup> A / (2 μ<sub>0</sub>) untuk tiap kutub'],
      steps: [
        { text: '500 lilitan, 10 A, celah 2 mm:', formula: 'B = 4π × 10<sup>−7</sup> × 5.000 / 0,00425 = 1,48 T' },
        { text: 'Dua kutub 100 cm<sup>2</sup>:', formula: '1,48<sup>2</sup> × 0,01 / (4π × 10<sup>−7</sup>) = 17,4 kN' },
        { text: 'Setara massa:', formula: '17.400 / 9,81 = 1.773 kg (dari angka sebelum dibulatkan)' },
      ],
    },
    {
      heading: 'Jenuh',
      body: [
        'Di atas 1,6 T, hampir semua magnet kecil di dalam besi sudah searah. Menambah arus hanya menambah panas. Karena itu tekanan magnet pada besi terbatas, sekitar 1 MPa atau 10 kali tekanan udara.',
      ],
      formulas: ['B<sup>2</sup> / (2 μ<sub>0</sub>) = 1,6<sup>2</sup> / (2 × 4π × 10<sup>−7</sup>) = 1,02 MPa'],
    },
    {
      heading: 'Bila listrik padam',
      body: [
        'Beban langsung jatuh saat arus mati. Karena itu derek magnet memakai baterai cadangan, dan tidak ada orang yang boleh berada di bawahnya.',
      ],
    },
  ],
  tryThis: [
    'Setel celah 1 mm. Apakah menambah arus dari 10 ke 20 A menambah gaya?',
    'Pada 10 A, berapa celah terbesar yang masih mengangkat 800 kg?',
    'Gandakan celah dari 4 menjadi 8 mm. Berapa kali gayanya mengecil?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electromagnet',
  title: 'Elektromagnet: Bel dan Derek Magnet',
  summary: 'Ubah paku menjadi magnet, lihat bel memutus arusnya sendiri, dan angkat besi tua dengan derek magnet.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
