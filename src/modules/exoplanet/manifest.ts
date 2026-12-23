import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-exoplanet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/transit'),
  sliders: [
    {
      id: 'star',
      label: 'Bintang',
      kind: 'choice',
      options: [
        { value: 'sun', label: 'Matahari' },
        { value: 'peg', label: '51 Pegasi' },
        { value: 'trappist', label: 'TRAPPIST-1' },
      ],
      default: 'sun',
    },
    range('size', 'Jari-jari planet', '× Bumi', 0.5, 12, 0.1, 11.2),
    range('period', 'Lama satu putaran', 'hari', 1, 365, 1, 365),
  ],
  lesson: [
    {
      heading: 'Planet yang terlalu redup',
      body: [
        'Planet di bintang lain hampir selalu terlalu redup untuk dilihat langsung. Bila orbitnya kebetulan segaris dengan kita, planet itu lewat di depan bintangnya dan menutupi sedikit cahaya. Peristiwa ini disebut transit.',
        'Tekan Mulai dan lihat grafik cahayanya turun.',
      ],
    },
    {
      heading: 'Seberapa banyak cahaya yang hilang?',
      body: [
        'Bagian cahaya yang tertutup sama dengan perbandingan luas piringan planet dan piringan bintang.',
      ],
      formulas: ['penurunan = (R<sub>planet</sub> / R<sub>bintang</sub>)²'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Planet sebesar Jupiter (11,2 kali jari-jari Bumi) di depan Matahari (109 kali jari-jari Bumi).',
      ],
      steps: [
        { text: 'Perbandingan jari-jari:', formula: '11,2 / 109 = 0,103' },
        { text: 'Penurunan cahaya:', formula: '0,103² = 0,0105 = 1,05%' },
        { text: 'Untuk planet sebesar Bumi:', formula: '(1 / 109)² = 0,0084%' },
      ],
    },
    {
      heading: 'Harus terulang',
      body: [
        'Satu penurunan saja belum cukup, karena bintang juga bisa berbintik. Bila penurunannya terulang dengan selang waktu yang sama, selang itu adalah lama satu tahun di planet tersebut.',
      ],
    },
  ],
  tryThis: [
    'Ganti planet menjadi sebesar Bumi. Berapa per sejuta cahaya Matahari yang tertutup?',
    'Pindahkan planet sebesar Bumi ke TRAPPIST-1. Mengapa penurunannya jauh lebih besar?',
    'Pendekkan lama putaran ke 4 hari. Mengapa planet yang dekat bintangnya lebih mudah ditemukan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/wobble'),
  sliders: [
    {
      id: 'star',
      label: 'Bintang',
      kind: 'choice',
      options: [
        { value: 'sun', label: 'Matahari' },
        { value: 'peg', label: '51 Pegasi' },
        { value: 'trappist', label: 'TRAPPIST-1' },
      ],
      default: 'sun',
    },
    range('mass', 'Massa planet', '× Jupiter', 0.01, 5, 0.01, 1),
    range('orbit', 'Jarak planet', 'SA', 0.05, 5.5, 0.05, 5.2),
    range('tilt', 'Kemiringan orbit (i)', '°', 0, 90, 5, 90),
  ],
  lesson: [
    {
      heading: 'Bintang ikut bergerak',
      body: [
        'Planet menarik bintang sekuat bintang menarik planet. Karena itu keduanya mengitari satu titik, yaitu pusat massanya. Bintang jauh lebih berat, jadi lingkarannya kecil dan geraknya pelan.',
        'Tekan Mulai dan perhatikan garis gelap pada spektrum.',
      ],
    },
    {
      heading: 'Efek Doppler pada cahaya',
      body: [
        'Saat bintang mendekat, garis pada spektrumnya bergeser ke biru. Saat menjauh, ke merah. Dari geseran itu lajunya dapat dihitung.',
      ],
      formulas: ['Δλ / λ = v / c'],
    },
    {
      heading: 'Laju bintang',
      body: [
        'Momentum bintang dan planet sama besar dan berlawanan arah.',
      ],
      formulas: ['M v<sub>bintang</sub> = m v<sub>planet</sub>', 'K = v<sub>bintang</sub> sin i'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Jupiter mengelilingi Matahari dengan laju 13,1 km/s. Massa Matahari 1.048 kali Jupiter.',
      ],
      steps: [
        { text: 'Laju Matahari:', formula: '13.100 / 1.048 = 12,5 m/s' },
        { text: 'Geseran garis spektrumnya:', formula: '12,5 / 299.792.458 = sekitar 42 per semiliar' },
      ],
    },
    {
      heading: 'Planet pertama di bintang seperti Matahari',
      body: [
        'Pada 1995 ditemukan planet di 51 Pegasi. Massanya sekitar setengah Jupiter, tetapi satu putarannya hanya 4,2 hari. Bintangnya bergoyang sekitar 56 m/s.',
      ],
    },
  ],
  tryThis: [
    'Atur bintang 51 Pegasi dengan planet 0,45 massa Jupiter pada 0,05 SA. Apakah goyangannya mendekati 56 m/s?',
    'Lihat orbit dari atas (kemiringan 0°). Mengapa planetnya tidak bisa ditemukan dengan cara ini?',
    'Planet 0,01 massa Jupiter, sekitar tiga kali massa Bumi, berjarak 1 SA dari Matahari. Berapa goyangannya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/zone'),
  sliders: [
    {
      id: 'star',
      label: 'Bintang',
      kind: 'choice',
      options: [
        { value: 'sun', label: 'Matahari' },
        { value: 'peg', label: '51 Pegasi' },
        { value: 'trappist', label: 'TRAPPIST-1' },
      ],
      default: 'sun',
    },
    range('light', 'Cahaya yang diterima (S)', '× Bumi', 0.1, 4, 0.05, 1),
    range('albedo', 'Cahaya yang dipantulkan (A)', '%', 0, 80, 5, 30),
  ],
  lesson: [
    {
      heading: 'Tidak terlalu panas, tidak terlalu dingin',
      body: [
        'Kehidupan yang kita kenal membutuhkan air cair. Zona layak huni adalah daerah di sekitar bintang yang memungkinkan air cair di permukaan planet beratmosfer.',
        'Tekan Mulai untuk mengedarkan planetnya.',
      ],
    },
    {
      heading: 'Cahaya melemah dengan kuadrat jarak',
      body: [
        'Bintang yang redup punya zona yang jauh lebih dekat.',
      ],
      formulas: ['S = L / d²', 'd = √(L / S), dalam SA bila L dalam satuan Matahari'],
    },
    {
      heading: 'Suhu setimbang',
      body: [
        'Planet menyerap cahaya di satu sisi dan memancarkan panas ke segala arah. Suhunya menetap saat keduanya sama besar.',
      ],
      formulas: ['T = 278,3 K × [S (1 − A)]<sup>1/4</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bumi: S = 1 dan sekitar 30% cahaya dipantulkan.',
      ],
      steps: [
        { text: 'Yang diserap:', formula: '1 × 0,7 = 0,7' },
        { text: 'Pangkat seperempat:', formula: '0,7^0,25 = 0,915' },
        { text: 'Suhunya:', formula: '278,3 × 0,915 = 255 K = −19 °C' },
      ],
    },
    {
      heading: 'Atmosfer mengubah segalanya',
      body: [
        'Permukaan Bumi rata-rata sekitar 288 K karena efek rumah kaca. Venus memantulkan begitu banyak cahaya sehingga suhu setimbangnya lebih rendah daripada Bumi, tetapi atmosfernya yang tebal membuat permukaannya sangat panas. Berada di zona layak huni hanyalah syarat awal.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan lama satu tahun planet yang menerima cahaya sebanyak Bumi di Matahari dan di TRAPPIST-1.',
    'Venus menerima 1,9 kali cahaya Bumi dan memantulkan sekitar 75%. Berapa suhu setimbangnya?',
    'Berapa cahaya terkecil yang masih berada di zona hijau?',
  ],
};


const manifest: ModuleManifest = {
  id: 'exoplanet',
  title: 'Eksoplanet: Planet di Bintang Lain',
  summary: 'Temukan planet dari cahaya bintang yang meredup dan bintang yang bergoyang, lalu cari zona yang memungkinkan air cair.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
