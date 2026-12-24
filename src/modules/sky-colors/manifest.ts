import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-sky-colors-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/day'),
  sliders: [
    range('altitude', 'Tinggi Matahari', '°', 0, 90, 1, 50),
  ],
  lesson: [
    {
      heading: 'Cahaya Matahari berisi semua warna',
      body: [
        'Cahaya Matahari tampak putih karena berisi semua warna. Di perjalanan, cahaya itu menabrak molekul udara dan sebagian terhambur ke segala arah.',
        'Tekan Mulai untuk melihat cahaya biru, hijau, dan merah melewati udara.',
      ],
    },
    {
      heading: 'Mengapa langit biru?',
      body: [
        'Molekul udara menghamburkan biru jauh lebih kuat daripada merah. Ke mana pun kita melihat, ada cahaya biru yang datang dari hamburan itu. Ungu terhambur lebih kuat lagi, tetapi mata kita kurang peka terhadap ungu.',
      ],
    },
    {
      heading: 'Mengapa senja merah?',
      body: [
        'Saat Matahari rendah, cahayanya menembus udara jauh lebih panjang. Birunya sudah habis terhambur di jalan, dan yang tersisa kuning sampai merah.',
      ],
      steps: [
        { text: 'Matahari di atas kepala:', formula: 'biru 80% sampai, merah 95%' },
        { text: 'Matahari 10° di atas ufuk:', formula: 'udara 5,6 kali, biru 29%, merah 76%' },
        { text: 'Tepat di ufuk:', formula: 'udara 38 kali, biru hampir 0%, merah 15%' },
      ],
    },
    {
      heading: 'Jangan menatap Matahari',
      body: [
        'Matahari tetap berbahaya bagi mata, juga saat redup atau tertutup awan tipis. Nikmati warna langitnya, bukan Mataharinya, dan jangan pernah melihatnya lewat teropong atau kamera tanpa filter khusus.',
      ],
    },
  ],
  tryThis: [
    'Pada tinggi berapa derajat cahaya biru yang sampai tinggal separuh?',
    'Turunkan Matahari dari 90° ke 30°. Berapa kali lintasan udaranya bertambah?',
    'Lihat langit di dekat ufuk dan di atas kepala. Mana yang lebih pucat? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/scatter'),
  sliders: [
    {
      id: 'kind',
      label: 'Yang ditabrak cahaya',
      kind: 'choice',
      options: [
        { value: 'air', label: 'Molekul udara' },
        { value: 'drop', label: 'Tetes awan' },
      ],
      default: 'air',
    },
    range('wave', 'Panjang gelombang', 'nm', 400, 700, 10, 450),
    range('angle', 'Arah pengamat', '°', 0, 180, 5, 90),
  ],
  lesson: [
    {
      heading: 'Hamburan Rayleigh',
      body: [
        'Molekul udara jauh lebih kecil daripada panjang gelombang cahaya. Dalam keadaan ini, kuat hamburannya naik tajam untuk gelombang pendek.',
        'Tekan Mulai untuk melihat cahaya terhambur.',
      ],
      formulas: ['hamburan ∝ 1 / λ<sup>4</sup>'],
      steps: [
        { text: 'Biru 450 nm dibanding merah 650 nm:', formula: '(650 / 450)<sup>4</sup> = 4,4 kali' },
      ],
    },
    {
      heading: 'Ke mana cahayanya pergi?',
      body: [
        'Udara menghamburkan ke depan dan ke belakang sama kuat, dan setengahnya ke samping.',
      ],
      formulas: ['kuat ∝ 1 + cos² θ'],
    },
    {
      heading: 'Mengapa awan putih?',
      body: [
        'Tetes awan kira-kira sebesar panjang gelombang cahaya atau lebih besar. Semua warna terhambur hampir sama kuat, jadi campurannya tetap putih. Ini disebut hamburan Mie. Awan tebal tampak kelabu dari bawah karena sedikit cahaya yang menembusnya.',
      ],
    },
    {
      heading: 'Langit terpolarisasi',
      body: [
        'Cahaya yang terhambur ke samping bergetar pada satu arah. Karena itu bagian langit yang tegak lurus terhadap Matahari menggelap bila dilihat lewat kacamata terpolarisasi yang diputar.',
      ],
      formulas: ['P = (1 − cos² θ) / (1 + cos² θ)'],
      steps: [
        { text: 'θ = 90°:', formula: 'P = 100% untuk satu kali hamburan' },
        { text: 'θ = 45°:', formula: 'P = 0,5 / 1,5 = 33%' },
      ],
    },
  ],
  tryThis: [
    'Berapa kali cahaya 400 nm terhambur dibanding 700 nm?',
    'Dari arah mana polarisasinya nol?',
    'Ganti ke tetes awan dan ubah warnanya. Apakah kuat hamburannya berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/mirage'),
  sliders: [
    range('hotter', 'Aspal lebih panas dari udara', '°C', 0, 40, 1, 20),
    range('eye', 'Tinggi mata', 'm', 0.5, 3, 0.1, 1.5),
    range('car', 'Jarak mobil', 'm', 150, 1000, 10, 500),
  ],
  lesson: [
    {
      heading: 'Genangan yang selalu menjauh',
      body: [
        'Di jalan panas sering tampak genangan air di kejauhan. Saat didekati, genangan itu mundur. Yang kita lihat sebenarnya adalah langit.',
        'Tekan Mulai untuk mengikuti cahayanya.',
      ],
    },
    {
      heading: 'Udara panas lebih renggang',
      body: [
        'Udara di dekat aspal panas lebih renggang, jadi indeks biasnya lebih kecil. Cahaya yang datang sangat landai dibelokkan ke arah udara yang lebih rapat, yaitu ke atas.',
      ],
      formulas: ['n = 1 + 0,000293 × 273 / T'],
    },
    {
      heading: 'Sudut terbesar yang masih membelok',
      body: [
        'Hukum Snell untuk lapisan mendatar menyatakan n cos θ tetap, dengan θ diukur dari bidang datar. Sinar masih berbalik bila sudutnya lebih kecil dari:',
      ],
      formulas: ['θ = √(2 Δn / n)'],
      steps: [
        { text: 'Udara 33 °C, aspal 20 °C lebih panas:', formula: 'Δn = 1,60 × 10<sup>−5</sup>' },
        { text: 'Sudutnya:', formula: '√(3,2 × 10<sup>−5</sup>) = 0,00566 rad = 0,32°' },
      ],
    },
    {
      heading: 'Di mana genangannya mulai?',
      body: [
        'Dari tinggi mata h, sinar dengan sudut itu menyentuh jalan pada jarak:',
      ],
      formulas: ['jarak = h / θ'],
      steps: [
        { text: 'Mata 1,5 m:', formula: '1,5 / 0,00566 = 265 m' },
      ],
    },
    {
      heading: 'Bayangan terbalik',
      body: [
        'Mobil yang lebih jauh terlihat dua kali: langsung, dan lewat sinar yang membelok. Bayangan kedua terbalik seperti di permukaan air. Jarak genangannya jauh lebih kecil bila mata lebih rendah.',
      ],
    },
    {
      heading: 'Pembiasan, bukan cermin',
      body: [
        'Cahayanya membelok sedikit demi sedikit di udara yang suhunya berubah terus-menerus. Bila udara dingin berada di bawah udara hangat, cahaya membelok ke bawah dan benda jauh bisa tampak terangkat. Itu fatamorgana atas.',
      ],
    },
  ],
  tryThis: [
    'Turunkan mata dari 1,5 m ke 0,5 m. Berapa jarak genangannya sekarang?',
    'Pada jarak mobil 500 m, berapa beda suhu paling kecil agar genangannya mulai di depan mobil?',
    'Setel beda suhu 0 °C. Mengapa genangannya hilang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'sky-colors',
  title: 'Langit Biru, Senja Merah, dan Fatamorgana',
  summary: 'Turunkan Matahari sampai memerah, bandingkan hamburan udara dan awan, dan temukan genangan palsu di jalan panas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
