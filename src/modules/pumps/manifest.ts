import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-pumps-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/suction'),
  sliders: [
    range('depth', 'Kedalaman air', 'm', 1, 12, 0.5, 6),
    range('suction', 'Kuat isapan', 'kPa', 10, 100, 5, 80),
    range('altitude', 'Ketinggian tempat', 'm', 0, 3000, 100, 0),
  ],
  lesson: [
    {
      heading: 'Pompa tidak menarik air',
      body: [
        'Pompa isap membuang udara dari pipa. Tekanan di dalam pipa turun, lalu udara luar yang menekan permukaan sumur mendorong air naik. Minum dengan sedotan bekerja dengan cara yang sama.',
        'Tekan Mulai untuk menggerakkan tuas pompa.',
      ],
    },
    {
      heading: 'Setiap 10 kPa mengangkat satu meter',
      body: [
        'Air naik sampai beratnya mengimbangi selisih tekanan.',
      ],
      formulas: ['h = Δp / (ρ g)'],
      steps: [
        { text: 'Isapan 80 kPa:', formula: '80.000 / (1.000 × 9,81) = 8,2 m' },
      ],
    },
    {
      heading: 'Ada batas yang tidak bisa dilewati',
      body: [
        'Udara luar hanya sanggup menahan kolom air setinggi sekitar 10 m. Bila isapannya lebih kuat, di atas air hanya terbentuk uap air. Pompa sekuat apa pun tidak mengubahnya.',
      ],
    },
    {
      heading: 'Dalam kenyataan sekitar 7 m',
      body: [
        'Katup dan piston sedikit bocor, jadi pompa tangan biasa hanya mengisap sampai sekitar 7 m. Di pegunungan udaranya lebih tipis, sehingga batasnya lebih kecil lagi.',
      ],
    },
    {
      heading: 'Sumur dalam',
      body: [
        'Untuk sumur yang lebih dalam, pompanya diturunkan ke dalam air. Pompa celup mendorong air dari bawah, dan mendorong tidak dibatasi oleh tekanan udara.',
      ],
    },
  ],
  tryThis: [
    'Air berada 9 m di bawah pompa. Isapan berapa yang dibutuhkan?',
    'Setel kedalaman 9 m, isapan 100 kPa, lalu naikkan ketinggian menjadi 2.000 m. Apakah airnya masih sampai?',
    'Mengapa kedalaman 12 m tidak pernah berhasil?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/siphon'),
  sliders: [
    range('drop', 'Beda tinggi permukaan dan ujung', 'm', 0.2, 3, 0.1, 1),
    range('crest', 'Tinggi puncak selang', 'm', 0.2, 11, 0.1, 1),
    range('diameter', 'Garis tengah selang', 'mm', 6, 25, 1, 15),
  ],
  lesson: [
    {
      heading: 'Air yang naik sendiri',
      body: [
        'Sifon adalah selang penuh air yang melewati tepi bak, lalu turun ke tempat yang lebih rendah. Airnya naik dulu tanpa pompa.',
        'Tekan Mulai untuk mengisi ember 10 liter.',
      ],
    },
    {
      heading: 'Yang menentukan adalah ujungnya',
      body: [
        'Energinya berasal dari beda tinggi antara permukaan bak dan ujung selang. Tinggi puncak tidak menambah energi; puncak yang tinggi hanya membuat selangnya lebih panjang.',
      ],
      formulas: ['v = √(2 g h) tanpa gesekan', 'v = √[2 g h / (1,5 + f L / D)] dengan gesekan'],
      steps: [
        { text: 'h = 1 m, L = 3 m, D = 15 mm:', formula: '√(19,6 / 6,5) = 1,74 m/s' },
        { text: 'Debitnya:', formula: '18 liter/menit' },
      ],
    },
    {
      heading: 'Tekanan di puncak',
      body: [
        'Di puncak, tekanannya paling rendah karena udara luar sudah dipakai untuk mengangkat air dan mempercepatnya.',
      ],
      formulas: ['p<sub>puncak</sub> = p<sub>0</sub> − ρ g h<sub>puncak</sub> − ½ ρ v<sup>2</sup> (1,5 + f L<sub>naik</sub> / D)'],
    },
    {
      heading: 'Kapan sifon putus',
      body: [
        'Bila tekanan di puncak turun sampai tekanan uap air, sekitar 4 kPa, airnya mendidih pada suhu kamar. Gelembung uap memutus kolom air. Karena itu puncak sifon tidak bisa lebih tinggi dari kira-kira 9 sampai 10 m.',
      ],
    },
    {
      heading: 'Sifon di sekitar kita',
      body: [
        'Kloset menyiram dengan sifon. Sifon juga dipakai untuk menguras akuarium dan mengalirkan air irigasi melewati tanggul. Jangan memulai sifon dengan mulut untuk bensin atau bahan kimia, karena cairannya bisa tertelan atau terhirup.',
      ],
    },
  ],
  tryThis: [
    'Naikkan puncak dari 1 m ke 5 m. Mengapa alirannya melambat?',
    'Dengan beda tinggi 1 m dan selang 15 mm, pada puncak berapa sifonnya putus?',
    'Gandakan garis tengah dari 10 mm menjadi 20 mm. Apakah debitnya tepat empat kali?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/centrifugal'),
  sliders: [
    range('rpm', 'Putaran', 'rpm', 1400, 3000, 20, 2900),
    range('height', 'Tinggi tangki', 'm', 2, 25, 1, 10),
    range('opening', 'Bukaan katup', '%', 20, 100, 5, 100),
  ],
  lesson: [
    {
      heading: 'Memberi air kecepatan, lalu tekanan',
      body: [
        'Pada pompa sentrifugal, baling-baling memutar air sehingga terlempar ke luar. Rumah pompa yang melebar memperlambat air itu dan mengubah kecepatannya menjadi tekanan.',
        'Tekan Mulai untuk menjalankan pompa.',
      ],
    },
    {
      heading: 'Dua kurva, satu titik kerja',
      body: [
        'Makin besar debitnya, makin kecil tinggi tekan yang sanggup diberikan pompa. Sebaliknya, pipa meminta tinggi tekan yang makin besar. Pompa bekerja di titik potongnya.',
      ],
      formulas: ['H<sub>pompa</sub> = H<sub>0</sub> − a Q<sup>2</sup>', 'H<sub>pipa</sub> = h + b Q<sup>2</sup>'],
      steps: [
        { text: 'H<sub>0</sub> = 32 m, a = 3,56, h = 10 m, b = 1,5:', formula: 'Q = √(22 / 5,06) = 2,09 liter/detik' },
      ],
    },
    {
      heading: 'Daya',
      body: [
        'Sebagian daya poros hilang sebagai pusaran dan gesekan di dalam pompa.',
      ],
      formulas: ['P = ρ g Q H / η'],
      steps: [
        { text: 'Pada titik kerja tadi:', formula: '9.807 × 0,00209 × 16,5 / 0,59 ≈ 570 W' },
      ],
    },
    {
      heading: 'Hukum afinitas',
      body: [
        'Untuk pompa yang sama, debit sebanding dengan putaran, tinggi tekan dengan kuadratnya, dan daya dengan pangkat tiganya.',
      ],
      formulas: ['Q ∝ n, &nbsp; H ∝ n<sup>2</sup>, &nbsp; P ∝ n<sup>3</sup>'],
    },
    {
      heading: 'Mengecilkan aliran dengan hemat',
      body: [
        'Untuk mendapat sekitar 90 liter/menit, katup bisa ditutup setengah atau putarannya diturunkan. Dengan katup setengah, dayanya 616 W. Dengan putaran 2.320 rpm dan katup terbuka penuh, hanya sekitar 310 W. Itulah keuntungan pompa dengan pengatur putaran.',
      ],
    },
  ],
  tryThis: [
    'Turunkan putaran sampai airnya tidak lagi mencapai tangki 10 m. Di sekitar berapa rpm?',
    'Tutup katup menjadi 50%. Berapa debit dan dayanya sekarang?',
    'Pada tinggi berapa pompa 2.900 rpm mengalirkan sekitar 70 liter/menit?',
  ],
};

const manifest: ModuleManifest = {
  id: 'pumps',
  title: 'Pompa dan Sifon',
  summary: 'Isap air dari sumur, alirkan air lewat selang sifon, dan cari titik kerja pompa listrik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
