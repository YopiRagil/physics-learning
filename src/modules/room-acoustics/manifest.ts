import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-room-acoustics-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/clap'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan semua dinding',
      kind: 'choice',
      options: [
        { value: 'marble', label: 'Marmer' },
        { value: 'wood', label: 'Kayu' },
        { value: 'curtain', label: 'Tirai tebal' },
        { value: 'tile', label: 'Ubin akustik' },
      ],
      default: 'wood',
    },
    range('length', 'Panjang ruangan', 'm', 5, 20, 1, 10),
  ],
  lesson: [
    {
      heading: 'Bunyi yang memantul-mantul',
      body: [
        'Saat kamu bertepuk tangan, bunyinya menyebar ke segala arah lalu memantul di dinding, lantai, dan langit-langit. Di setiap pantulan sebagian energinya diserap.',
        'Tekan Mulai untuk melihat satu tepukan menyebar.',
      ],
    },
    {
      heading: 'Bahan menentukan sisanya',
      body: [
        'Marmer menyerap hanya 1% tiap pantulan, jadi bunyinya bertahan lama. Tirai tebal menyerap sekitar 55% dan ubin akustik sekitar 90%, pada nada sedang.',
      ],
      steps: [
        { text: 'Kayu, 10 pantulan:', formula: '0,9<sup>10</sup> = 35% energi tersisa' },
        { text: 'Marmer, 10 pantulan:', formula: '0,99<sup>10</sup> = 90% energi tersisa' },
      ],
    },
    {
      heading: 'Waktu dengung',
      body: [
        'Waktu dengung adalah waktu sampai bunyi turun 60 dB, yaitu tinggal sepersejuta energinya. Di ruangan yang sama besar, bahannya sangat menentukan.',
      ],
      steps: [
        { text: 'Ruang 10 m dari marmer:', formula: '16 s' },
        { text: 'Ruang 10 m dari ubin akustik:', formula: '0,07 s' },
      ],
    },
    {
      heading: 'Gema atau gaung?',
      body: [
        'Bila pantulan datang lebih dari sekitar 0,05 s setelah bunyi asli, telinga mendengarnya sebagai ucapan kedua. Itu gema. Bila pantulannya rapat, semuanya menyatu menjadi dengung, yang juga disebut gaung.',
      ],
      steps: [
        { text: 'Dinding terdekat untuk gema:', formula: '343 m/s × 0,05 s / 2 = 8,6 m' },
      ],
    },
  ],
  tryThis: [
    'Pilih marmer, lalu ganti dengan tirai tebal pada ruang 10 m. Berapa waktu dengungnya sekarang?',
    'Pilih kayu, lalu besarkan ruangan dari 10 ke 20 m. Apa yang terjadi pada dengungnya?',
    'Mengapa kamar kosong terdengar lebih bergema daripada kamar yang berisi kasur dan tirai?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/design'),
  sliders: [
    {
      id: 'use',
      label: 'Dipakai untuk',
      kind: 'choice',
      options: [
        { value: 'speech', label: 'Ceramah' },
        { value: 'music', label: 'Orkestra' },
      ],
      default: 'speech',
    },
    range('volume', 'Isi ruangan', 'm³', 200, 12000, 100, 1000),
    range('panels', 'Dinding dan langit-langit berpanel', '%', 0, 60, 1, 10),
    range('seats', 'Kursi terisi', '%', 0, 100, 5, 50),
  ],
  lesson: [
    {
      heading: 'Dua kebutuhan yang berbeda',
      body: [
        'Ucapan memerlukan dengung pendek agar suku kata tidak bertumpuk. Musik orkestra justru terdengar kering bila dengungnya terlalu pendek. Gedung konser biasanya sekitar 1,5 sampai 2 s.',
        'Tekan Mulai untuk melihat bunyi menyebar dari panggung.',
      ],
    },
    {
      heading: 'Rumus Sabine dan Eyring',
      body: [
        'Makin besar ruangannya makin lama dengungnya, dan makin banyak peredamnya makin pendek. Rumus Sabine cocok untuk ruangan yang sedikit menyerap. Rumus Eyring juga cocok bila peredamnya banyak, dan itu yang dipakai di sini.',
      ],
      formulas: ['Sabine: T = 0,161 V / (S a)', 'Eyring: T = −0,161 V / [S ln(1 − a)]'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Gedung 1.000 m³ dengan 10% panel dan separuh kursi terisi:',
      ],
      steps: [
        { text: 'Penyerapan rata-rata:', formula: 'a = 0,156' },
        { text: 'Waktu dengung:', formula: 'T = 1,45 s' },
        { text: 'Yang disarankan untuk ceramah:', formula: '0,62–1,04 s' },
      ],
    },
    {
      heading: 'Penonton ikut meredam',
      body: [
        'Pakaian dan tubuh menyerap bunyi. Karena itu gedung yang kosong saat latihan lebih bergema daripada saat pertunjukan. Kursi berlapis kain dibuat agar perbedaannya kecil.',
      ],
    },
    {
      heading: 'Jarak kritis',
      body: [
        'Dekat pembicara, suara langsung lebih kuat. Lebih jauh dari jarak kritis, yang lebih kuat adalah pantulannya. Pengeras suara yang terarah memperbesar jarak ini.',
      ],
      formulas: ['d = 0,057 √(V / T)'],
    },
  ],
  tryThis: [
    'Dari setelan awal, berapa persen panel agar gedung itu cocok untuk ceramah?',
    'Pilih orkestra, 12.000 m³, semua kursi terisi, dan panel 0%. Berapa dengungnya?',
    'Kosongkan semua kursi pada gedung orkestra itu. Apa yang berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/modes'),
  sliders: [
    range('length', 'Panjang ruangan', 'm', 3, 10, 0.5, 5),
    range('width', 'Lebar ruangan', 'm', 3, 8, 0.5, 4),
    range('nx', 'Bilangan sepanjang panjang', '', 0, 4, 1, 2),
    range('ny', 'Bilangan sepanjang lebar', '', 0, 3, 1, 1),
  ],
  lesson: [
    {
      heading: 'Ruangan sebagai alat musik',
      body: [
        'Seperti pipa organa, ruangan punya frekuensi tempat bunyi membentuk gelombang berdiri. Pola itu disebut ragam ruangan. Bedanya, di sini polanya bisa ke tiga arah.',
        'Tekan Mulai untuk melihat tekanannya naik dan turun.',
      ],
    },
    {
      heading: 'Dinding selalu perut tekanan',
      body: [
        'Udara tidak bisa bergerak menembus dinding, jadi tekanan di sana berubah paling besar. Karena itu nada bas terdengar paling keras di sudut ruangan.',
      ],
    },
    {
      heading: 'Rumus frekuensi',
      body: [
        'Setiap bilangan menyatakan banyaknya garis simpul pada arah itu.',
      ],
      formulas: ['f = (c / 2) √[(n<sub>x</sub> / L)² + (n<sub>y</sub> / W)² + (n<sub>z</sub> / H)²]'],
      steps: [
        { text: 'Ruang 5 × 4 m, ragam (1, 0, 0):', formula: '343 / (2 × 5) = 34,3 Hz' },
        { text: 'Ragam (2, 1, 0):', formula: '171,5 × √(0,16 + 0,0625) = 80,9 Hz' },
      ],
    },
    {
      heading: 'Aksial, tangensial, dan oblik',
      body: [
        'Ragam aksial memantul di antara dua dinding dan biasanya paling kuat. Ragam tangensial melibatkan empat dinding, dan ragam oblik melibatkan keenam permukaan.',
      ],
    },
    {
      heading: 'Mengapa hanya masalah nada rendah?',
      body: [
        'Makin tinggi frekuensinya, makin rapat ragamnya sampai saling menutupi. Di atas frekuensi Schroeder, bunyi di ruangan sudah merata.',
      ],
      formulas: ['f<sub>S</sub> ≈ 2.000 √(T / V)'],
      steps: [
        { text: '60 m³, dengung 0,5 s:', formula: '2.000 × √(0,5 / 60) = 183 Hz' },
      ],
    },
  ],
  tryThis: [
    'Setel panjang dan lebar sama-sama 4 m. Bandingkan ragam (1, 0) dan (0, 1). Mengapa ruang bujur sangkar kurang baik?',
    'Pilih ragam (1, 0). Di mana sebaiknya kamu tidak duduk bila ingin mendengar nada itu?',
    'Perpanjang ruangan menjadi 10 m. Berapa frekuensi ragam terendahnya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'room-acoustics',
  title: 'Akustik Ruangan',
  summary: 'Tepuk tangan di ruang marmer dan ruang bertirai, rancang gedung untuk ceramah atau orkestra, dan cari tempat nada rendah menghilang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
