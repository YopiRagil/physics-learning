import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-display-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/pixels'),
  sliders: [
    range('diagonal', 'Ukuran layar', 'inci', 5, 85, 1, 24),
    {
      id: 'format',
      label: 'Banyak piksel',
      kind: 'choice',
      options: [
        { value: 'hd', label: '1280 × 720' },
        { value: 'fhd', label: '1920 × 1080' },
        { value: 'uhd', label: '3840 × 2160' },
      ],
      default: 'fhd',
    },
    range('distance', 'Jarak mata', 'm', 0.2, 5, 0.1, 0.6),
    {
      id: 'color',
      label: 'Warna gambar',
      kind: 'choice',
      options: [
        { value: 'white', label: 'Putih' },
        { value: 'yellow', label: 'Kuning' },
        { value: 'magenta', label: 'Magenta' },
        { value: 'orange', label: 'Jingga' },
      ],
      default: 'white',
    },
  ],
  lesson: [
    {
      heading: 'Gambar dari titik-titik kecil',
      body: [
        'Layar tersusun dari jutaan piksel. Tiap piksel punya tiga titik: merah, hijau, dan biru. Titik lain tidak ada, bahkan untuk putih.',
        'Tekan Mulai untuk melihat cahayanya berjalan ke mata.',
      ],
    },
    {
      heading: 'Mata yang mencampur',
      body: [
        'Bila merah, hijau, dan biru menyala bersama, mata melihat putih. Merah dan hijau saja tampak kuning. Bila hijaunya diredupkan, warnanya menjadi jingga.',
      ],
    },
    {
      heading: 'Kerapatan piksel',
      body: [
        'Kerapatan piksel dihitung dari banyaknya piksel sepanjang diagonal dibagi panjang diagonal layar.',
      ],
      formulas: ['ppi = √(lebar² + tinggi²) / diagonal'],
      steps: [
        { text: 'Layar 24 inci, 1920 × 1080:', formula: '2.203 / 24 = 92 piksel per inci' },
        { text: 'Ukuran satu piksel:', formula: '25,4 mm / 92 = 0,277 mm' },
      ],
    },
    {
      heading: 'Kapan kotaknya tidak terlihat?',
      body: [
        'Mata normal bisa membedakan dua titik bila sudutnya sekitar 1 menit busur, yaitu 1/60 derajat. Makin jauh kita duduk, makin kecil sudut tiap piksel.',
      ],
      steps: [
        { text: 'Piksel 0,277 mm dari 0,6 m:', formula: 'sekitar 1,6 menit busur, masih bisa terlihat' },
        { text: 'Mulai mulus dari jarak:', formula: '0,95 m' },
      ],
    },
  ],
  tryThis: [
    'Berapa jarak paling dekat agar TV 55 inci 1920 × 1080 tampak mulus? Bagaimana bila 3840 × 2160?',
    'Pilih warna kuning. Titik mana yang padam?',
    'Setel layar 6 inci dan jarak 0,3 m. Perlukah 3840 × 2160 di ponsel?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lcd'),
  sliders: [
    range('volts', 'Tegangan piksel', 'V', 0, 3, 0.1, 0),
    {
      id: 'filter',
      label: 'Filter warna',
      kind: 'choice',
      options: [
        { value: 'red', label: 'Merah' },
        { value: 'green', label: 'Hijau' },
        { value: 'blue', label: 'Biru' },
      ],
      default: 'green',
    },
    range('lamp', 'Terang lampu latar', 'cd/m²', 1000, 10000, 500, 5000),
  ],
  lesson: [
    {
      heading: 'Lampu yang selalu menyala',
      body: [
        'LCD tidak membuat cahaya sendiri. Di belakangnya ada lampu latar yang terus menyala, dan setiap piksel bekerja seperti keran cahaya.',
        'Tekan Mulai untuk mengikuti gelombangnya.',
      ],
    },
    {
      heading: 'Dua polarisator bersilang',
      body: [
        'Polarisator pertama hanya meloloskan satu arah getar. Polarisator kedua dipasang tegak lurus, jadi tanpa kristal cair di antaranya semua cahaya tertahan.',
      ],
    },
    {
      heading: 'Kristal cair yang terpilin',
      body: [
        'Tanpa tegangan, molekul kristal cair tersusun seperti tangga putar 90°. Arah getar cahaya ikut berputar 90°, sehingga lolos dari polarisator kedua.',
        'Bila diberi tegangan, molekulnya berdiri searah medan listrik. Pilinannya hilang, arah getar tidak berputar, dan pikselnya gelap.',
      ],
      steps: [
        { text: 'Pada 0,9 V:', formula: 'molekul mulai bergerak' },
        { text: 'Pada 1,4 V:', formula: 'cahaya yang lolos dari sel tinggal 10%' },
      ],
    },
    {
      heading: 'Banyak cahaya yang hilang',
      body: [
        'Polarisator dan filter warna menyerap sebagian besar cahaya. Dengan nilai contoh di simulasi ini:',
      ],
      steps: [
        { text: 'Polarisator × filter × bukaan:', formula: '0,45 × 0,30 × 0,60 = 0,081' },
        { text: 'Lampu latar 5.000 cd/m²:', formula: '5.000 × 0,081 = 405 cd/m²' },
      ],
    },
    {
      heading: 'OLED berbeda',
      body: [
        'Pada OLED, setiap titik memancarkan cahayanya sendiri. Piksel hitam berarti titiknya padam, jadi tidak perlu lampu latar.',
      ],
    },
  ],
  tryThis: [
    'Berapa tegangan agar cahaya yang lolos tinggal sekitar separuh?',
    'Naikkan tegangan ke 3 V. Apakah lampu latarnya ikut padam?',
    'Berapa terang lampu latar agar pikselnya 810 cd/m²?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/contrast'),
  sliders: [
    {
      id: 'panel',
      label: 'Jenis layar',
      kind: 'choice',
      options: [
        { value: 'oled', label: 'OLED' },
        { value: 'lcd', label: 'LCD' },
      ],
      default: 'oled',
    },
    {
      id: 'place',
      label: 'Tempat',
      kind: 'choice',
      options: [
        { value: 'dark', label: 'Ruang gelap' },
        { value: 'living', label: 'Ruang keluarga' },
        { value: 'office', label: 'Kantor' },
        { value: 'cloudy', label: 'Luar, mendung' },
        { value: 'sun', label: 'Sinar matahari' },
      ],
      default: 'living',
    },
    range('white', 'Terang putih layar', 'cd/m²', 100, 1500, 50, 400),
    range('reflect', 'Pantulan kaca', '%', 0.5, 10, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Apa itu kontras?',
      body: [
        'Kontras adalah perbandingan terang putih dengan terang hitam. Makin besar, makin jelas gambarnya.',
        'Tekan Mulai untuk melihat cahaya ruangan jatuh ke layar.',
      ],
      formulas: ['kontras = L<sub>putih</sub> / L<sub>hitam</sub>'],
    },
    {
      heading: 'Di ruang gelap',
      body: [
        'Lampu latar LCD sedikit bocor lewat piksel yang tertutup, jadi hitamnya masih abu-abu gelap. Pada contoh ini kontrasnya 1.000 : 1. Titik OLED yang padam hampir tidak bercahaya, contohnya 1.000.000 : 1.',
      ],
    },
    {
      heading: 'Cahaya ruangan ikut terlihat',
      body: [
        'Kaca memantulkan sebagian kecil cahaya ruangan. Terang pantulan itu menambah putih dan hitam sama banyak.',
      ],
      formulas: ['L<sub>pantul</sub> = ρ E / π'],
      steps: [
        { text: 'Ruang keluarga 50 lux, pantulan 2%:', formula: '0,02 × 50 / π = 0,32 cd/m²' },
        { text: 'Kontras OLED 400 cd/m²:', formula: '400,3 / 0,319 ≈ 1.256' },
      ],
    },
    {
      heading: 'Di bawah matahari',
      body: [
        'Pada 50.000 lux, pantulannya sudah 318 cd/m², hampir seterang putihnya.',
      ],
      steps: [
        { text: 'Kontras:', formula: '(400 + 318) / 318 = 2,3' },
      ],
    },
    {
      heading: 'Cara memperbaikinya',
      body: [
        'Ada dua jalan: membuat layar lebih terang, atau membuat kaca memantulkan lebih sedikit. Jenis panelnya hampir tidak berpengaruh lagi di tempat yang sangat terang.',
      ],
    },
  ],
  tryThis: [
    'Pindahkan OLED dan LCD dari ruang gelap ke kantor. Berapa kontras masing-masing?',
    'Di sinar matahari, mana yang lebih menolong: terang dua kali lipat, atau pantulan setengahnya?',
    'Berapa pantulan kaca agar kontras OLED 400 cd/m² di kantor melebihi 300?',
  ],
};

const manifest: ModuleManifest = {
  id: 'display',
  title: 'Layar: Piksel, LCD, dan OLED',
  summary: 'Lihat titik merah, hijau, dan biru melebur menjadi gambar, atur kristal cair dengan tegangan, dan cari tahu mengapa layar sulit dibaca di bawah matahari.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
