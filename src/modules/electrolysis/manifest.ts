import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-electrolysis-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/plating'),
  sliders: [
    {
      id: 'liquid',
      label: 'Cairan',
      kind: 'choice',
      options: [
        { value: 'copper', label: 'Larutan tembaga sulfat' },
        { value: 'pure', label: 'Air murni' },
      ],
      default: 'copper',
    },
    {
      id: 'side',
      label: 'Sendok dipasang di',
      kind: 'choice',
      options: [
        { value: 'minus', label: 'Kutub negatif' },
        { value: 'plus', label: 'Kutub positif' },
      ],
      default: 'minus',
    },
    range('current', 'Setelan arus', 'A', 0.1, 1, 0.1, 0.5),
    range('minutes', 'Lama', 'menit', 10, 60, 10, 30),
  ],
  lesson: [
    {
      heading: 'Melapisi logam dengan listrik',
      body: [
        'Sendok yang tampak seperti perak sering kali hanya dilapisi perak tipis. Lapisan itu dibuat dengan arus listrik. Caranya disebut penyepuhan, dan peristiwanya disebut elektrolisis.',
        'Di sini sendok dilapisi tembaga. Tekan Mulai untuk mengalirkan arus.',
      ],
    },
    {
      heading: 'Ion: atom yang bermuatan',
      body: [
        'Tembaga sulfat yang larut dalam air terpecah menjadi ion. Ion tembaga kekurangan dua elektron, jadi bermuatan positif. Ion sulfat kelebihan dua elektron, jadi bermuatan negatif.',
        'Muatan yang berlawanan saling menarik. Ion tembaga menuju kutub negatif, dan ion sulfat menuju kutub positif.',
      ],
    },
    {
      heading: 'Apa yang terjadi di kedua kutub?',
      body: [
        'Di sendok, ion tembaga menerima dua elektron dan menjadi atom tembaga yang menempel. Di pelat tembaga terjadi kebalikannya: atom melepaskan dua elektron dan larut menjadi ion. Jadi pelat makin tipis, sedangkan jumlah ion di larutan tetap.',
      ],
    },
    {
      heading: 'Berapa banyak yang menempel?',
      body: [
        'Makin besar arusnya dan makin lama waktunya, makin banyak muatan yang mengalir, dan makin banyak tembaga yang menempel.',
      ],
      steps: [
        { text: 'Muatan pada 0,5 A selama 30 menit (1.800 s):', formula: '0,5 × 1.800 = 900 C' },
        { text: 'Tembaga yang menempel:', formula: '296 mg' },
        { text: 'Arus dua kali lipat, 1 A:', formula: '593 mg' },
      ],
    },
    {
      heading: 'Mengapa bukan air murni?',
      body: [
        'Elektron mengalir di kabel, tetapi di dalam cairan yang membawa muatan adalah ion. Air murni hampir tidak punya ion, jadi arusnya sangat kecil. Air keran, air laut, dan keringat mengandung ion, jadi bisa menghantarkan listrik. Karena itu jangan menyentuh alat listrik dengan tangan basah.',
      ],
    },
    {
      heading: 'Lakukan bersama guru',
      body: [
        'Larutan yang dipakai untuk penyepuhan bisa beracun atau merusak kulit. Percobaan sungguhan hanya dilakukan di laboratorium bersama guru.',
      ],
    },
  ],
  tryThis: [
    'Pindahkan sendok ke kutub positif. Di mana tembaganya menempel sekarang?',
    'Bandingkan 1 A selama 30 menit dengan 0,5 A selama 60 menit. Mengapa hasilnya sama?',
    'Ganti cairannya menjadi air murni. Apa yang hilang dari gambar?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/layer'),
  sliders: [
    {
      id: 'metal',
      label: 'Logam pelapis',
      kind: 'choice',
      options: [
        { value: 'silver', label: 'Perak' },
        { value: 'copper', label: 'Tembaga' },
        { value: 'gold', label: 'Emas' },
        { value: 'nickel', label: 'Nikel' },
        { value: 'zinc', label: 'Seng' },
      ],
      default: 'silver',
    },
    range('current', 'Arus', 'A', 0.5, 5, 0.5, 2),
    range('minutes', 'Lama', 'menit', 5, 60, 5, 30),
    range('area', 'Luas benda', 'cm²', 50, 300, 10, 100),
  ],
  lesson: [
    {
      heading: 'Menghitung atom dengan amperemeter',
      body: [
        'Setiap ion memerlukan sejumlah elektron yang pasti untuk menjadi atom. Jadi dengan mengukur muatan yang mengalir, kita tahu berapa atom yang menempel. Michael Faraday menemukan hubungan ini sebelum elektron dikenal.',
        'Tekan Mulai untuk menumbuhkan lapisannya di samping sehelai rambut.',
      ],
    },
    {
      heading: 'Hukum Faraday',
      body: [
        'Massa yang menempel sebanding dengan muatan I t dan massa molar M, dan berbanding terbalik dengan muatan ion z. F adalah muatan satu mol elektron.',
      ],
      formulas: ['m = I t M / (z F)', 'F = 96.485 C/mol'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Perak (M = 107,9 g/mol, z = 1) dengan arus 2 A selama 30 menit:',
      ],
      steps: [
        { text: 'Muatan:', formula: 'Q = 2 × 1.800 = 3.600 C' },
        { text: 'Banyak elektron dan atom perak:', formula: '3.600 / 96.485 = 0,0373 mol' },
        { text: 'Massa:', formula: '0,0373 × 107,9 = 4,02 g' },
      ],
    },
    {
      heading: 'Dari massa ke tebal',
      body: [
        'Massa dibagi massa jenis memberi volume. Volume dibagi luas benda memberi tebal lapisannya.',
      ],
      formulas: ['d = m / (ρ A)'],
      steps: [
        { text: 'Perak 4,02 g, ρ = 10,5 g/cm³, luas 100 cm²:', formula: 'd = 4,02 / (10,5 × 100) = 0,00383 cm = 38 µm' },
        { text: 'Sebagai pembanding:', formula: 'rambut kira-kira 75 µm' },
      ],
    },
    {
      heading: 'Mengapa tembaga lebih lambat?',
      body: [
        'Ion tembaga bermuatan 2+, jadi setiap atom memerlukan dua elektron. Muatan yang sama menghasilkan separuh jumlah atom. Atom tembaga juga lebih ringan daripada atom perak.',
      ],
      steps: [
        { text: 'Tembaga, 2 A, 30 menit, 100 cm²:', formula: '1,19 g, 13 µm' },
        { text: 'Emas dari larutan berisi ion Au⁺:', formula: '7,35 g, 38 µm' },
      ],
    },
    {
      heading: 'Arus besar tidak selalu baik',
      body: [
        'Lapisan tumbuh lebih cepat bila arusnya besar. Tetapi bila arus tiap cm² terlalu besar, ion di dekat benda habis lebih cepat daripada yang datang, dan lapisannya menjadi kasar. Bagian yang dekat dengan kutub positif juga cenderung terlapisi lebih tebal.',
      ],
    },
    {
      heading: 'Dipakai untuk apa?',
      body: [
        'Seng melindungi besi dari karat. Nikel membuat permukaan keras dan mengilap. Tembaga membentuk jalur di papan rangkaian elektronik. Dengan cara yang sama, tembaga kotor dimurnikan untuk kabel listrik.',
      ],
    },
  ],
  tryThis: [
    'Naikkan arus dari 2 ke 4 A dan perbesar luas dari 100 ke 200 cm². Apakah tebal peraknya berubah?',
    'Massa emas jauh lebih besar daripada perak, tetapi tebalnya hampir sama. Mengapa?',
    'Untuk tembaga, 2 A, dan 100 cm², berapa menit yang diperlukan agar tebalnya sekitar 20 µm?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/water'),
  sliders: [
    {
      id: 'electrode',
      label: 'Elektrode',
      kind: 'choice',
      options: [
        { value: 'good', label: 'Dengan katalis baik' },
        { value: 'plain', label: 'Logam biasa' },
      ],
      default: 'good',
    },
    range('voltage', 'Tegangan', 'V', 1.1, 2.2, 0.05, 1.8),
    range('resistance', 'Hambatan larutan', 'Ω·cm²', 0.2, 2, 0.1, 0.5),
    range('area', 'Luas elektrode', 'cm²', 10, 100, 10, 20),
  ],
  lesson: [
    {
      heading: 'Memecah air',
      body: [
        'Listrik bisa menguraikan air menjadi hidrogen dan oksigen. Di kutub negatif terbentuk hidrogen, di kutub positif oksigen.',
        'Tekan Mulai untuk mengumpulkan gasnya selama 10 menit.',
      ],
      formulas: ['2 H₂O → 2 H₂ + O₂'],
    },
    {
      heading: 'Dua banding satu',
      body: [
        'Setiap molekul hidrogen memerlukan dua elektron, dan setiap molekul oksigen empat. Arus di kedua kutub sama, jadi hidrogen yang terbentuk dua kali lebih banyak. Pada suhu dan tekanan yang sama, volumenya juga dua kali.',
      ],
      formulas: ['n<sub>H₂</sub> = I t / (2F), n<sub>O₂</sub> = I t / (4F)'],
      steps: [
        { text: '10,7 A selama 600 s:', formula: 'n = 6.431 / 192.971 = 0,0333 mol hidrogen' },
        { text: 'Volumenya pada 25 °C dan 1 atm:', formula: '0,0333 × 24,5 = 0,82 L, oksigennya 0,41 L' },
      ],
    },
    {
      heading: 'Tegangan terendah',
      body: [
        'Energi bebas yang diperlukan untuk menguraikan 1 mol air pada 25 °C adalah 237 kJ. Dibagi muatan 2F, hasilnya 1,23 V. Di bawah itu reaksinya tidak berjalan.',
      ],
      formulas: ['V<sub>min</sub> = ΔG / (2F) = 1,23 V'],
    },
    {
      heading: 'Mengapa perlu lebih?',
      body: [
        'Pada 1,23 V reaksinya hanya seimbang. Agar gas keluar cukup cepat, diperlukan tegangan lebih di permukaan elektrode, ditambah tegangan untuk melewati hambatan larutan. Tegangan lebih naik pelan: tiap arus menjadi sepuluh kali, bertambah kira-kira dalam jumlah yang sama. Ini disebut persamaan Tafel.',
      ],
      formulas: ['V = 1,23 + V<sub>lebih</sub> + j R', 'V<sub>lebih</sub> ≈ b log(j / j<sub>0</sub>)'],
      steps: [
        { text: 'Katalis baik, 1,8 V, R 0,5 Ω·cm²:', formula: '1,8 = 1,23 + 0,30 + 0,27, arus 0,54 A/cm²' },
        { text: 'Logam biasa, tegangan sama:', formula: 'arus hanya 0,14 A/cm²' },
      ],
    },
    {
      heading: 'Energi untuk 1 kg hidrogen',
      body: [
        'Jumlah muatannya selalu sama, jadi energi yang diperlukan hanya bergantung pada tegangan.',
      ],
      formulas: ['E = V × 2F / M'],
      steps: [
        { text: 'Pada 1,8 V:', formula: 'E = 47,9 kWh tiap kg' },
        { text: 'Pada 1,48 V:', formula: 'E = 39,4 kWh tiap kg' },
      ],
    },
    {
      heading: 'Batas 1,48 V',
      body: [
        'Energi total untuk menguraikan air setara 1,48 V. Di antara 1,23 dan 1,48 V, kekurangannya diambil sebagai kalor dari sekitar, jadi selnya cenderung mendingin. Di atas 1,48 V, kelebihannya menjadi panas. Pada 1,8 V, 18% energi listriknya menjadi panas.',
        'Angka 39,4 kWh itu juga energi yang dilepas 1 kg hidrogen saat dibakar, bila panas dari uap airnya ikut diambil. Karena itu hidrogen hanya menyimpan energi; ia bukan sumber energi baru.',
      ],
    },
    {
      heading: 'Berbahaya bila dicoba sendiri',
      body: [
        'Campuran hidrogen dan oksigen mudah meledak oleh percikan kecil. Bila elektrolitnya garam dapur, bisa terbentuk gas klorin yang beracun. Percobaan ini hanya untuk laboratorium bersama guru.',
      ],
    },
  ],
  tryThis: [
    'Naikkan tegangan dari 1,1 V sedikit demi sedikit. Pada setelan berapa gelembung pertama muncul, dan mengapa arusnya masih sangat kecil?',
    'Pada 1,8 V, ganti katalis baik dengan logam biasa. Apa yang berubah: arusnya, energi tiap kg, atau keduanya?',
    'Perbesar luas elektrode dari 20 ke 40 cm² pada 1,8 V. Menjadi berapa kali volume gasnya, dan apakah energi tiap kg berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electrolysis',
  title: 'Elektrolisis dan Penyepuhan',
  summary: 'Lapisi sendok dengan tembaga memakai arus listrik, hitung tebal lapisan emas atau perak, lalu uraikan air menjadi hidrogen dan oksigen.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
