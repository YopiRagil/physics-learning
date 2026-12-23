import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-mirror-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/image'),
  sliders: [
    range('distance', 'Jarakmu ke cermin', 'm', 0.5, 2.4, 0.1, 1.5),
    range('height', 'Tinggi badan', 'cm', 120, 190, 5, 160),
    range('mirror', 'Tinggi cermin', 'cm', 30, 100, 5, 80),
  ],
  lesson: [
    {
      heading: 'Bayangan di belakang cermin',
      body: [
        'Cahaya dari badanmu memantul di cermin lalu masuk ke mata. Otak mengira cahaya itu datang lurus, sehingga badanmu tampak berada di belakang cermin. Di sana tidak ada cahaya sungguhan, jadi bayangan ini disebut maya.',
        'Tekan Mulai untuk berjalan mendekati cermin.',
      ],
      formulas: ['jarak bayangan = jarak benda'],
    },
    {
      heading: 'Cukup setengah tinggi badan',
      body: [
        'Titik pantul untuk melihat kaki berada tepat di tengah antara mata dan kaki. Titik pantul untuk puncak kepala berada di tengah antara mata dan puncak kepala. Jarak kedua titik itu setengah tinggi badan.',
      ],
      formulas: ['tinggi cermin = ½ × tinggi badan'],
    },
    {
      heading: 'Mundur tidak membantu',
      body: [
        'Titik pantulnya tetap di tengah, berapa pun jarakmu. Jadi bila kakimu tidak terlihat, mundur tidak menolong. Yang menolong adalah cermin yang lebih panjang ke bawah.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Tinggi badan 160 cm dan mata 12 cm di bawah puncak kepala, jadi mata setinggi 148 cm.',
      ],
      steps: [
        { text: 'Tinggi cermin:', formula: '160 / 2 = 80 cm' },
        { text: 'Tepi bawahnya dari lantai:', formula: '148 / 2 = 74 cm' },
        { text: 'Tepi atasnya:', formula: '74 + 80 = 154 cm' },
      ],
    },
  ],
  tryThis: [
    'Pakai cermin 60 cm untuk badan 160 cm. Bagian mana yang tidak terlihat?',
    'Geser jaraknya dari 0,5 m ke 2,4 m. Apakah bagian yang terlihat berubah?',
    'Kamu berjalan 1 m mendekati cermin. Berapa meter kamu mendekati bayanganmu?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/two'),
  sliders: [
    {
      id: 'angle',
      label: 'Sudut antara dua cermin (θ)',
      kind: 'choice',
      options: [
        { value: 'a180', label: '180°' },
        { value: 'a90', label: '90°' },
        { value: 'a60', label: '60°' },
        { value: 'a45', label: '45°' },
        { value: 'a30', label: '30°' },
      ],
      default: 'a60',
    },
    range('place', 'Letak benda di antara cermin', '% sudut', 10, 90, 5, 40),
    range('distance', 'Jarak benda dari sudut cermin', 'cm', 5, 18, 1, 12),
  ],
  lesson: [
    {
      heading: 'Bayangan dari bayangan',
      body: [
        'Dua cermin yang membentuk sudut saling memantulkan bayangan. Bayangan di satu cermin menjadi benda bagi cermin yang lain. Semua bayangan terletak di satu lingkaran.',
        'Tekan Mulai untuk memutar panah dan lihat arah putar tiap bayangan.',
      ],
      formulas: ['banyak bayangan = 360° / θ − 1'],
    },
    {
      heading: 'Tertukar atau tidak',
      body: [
        'Sekali dipantulkan, kiri dan kanan tertukar. Dua kali dipantulkan, tertukar lagi sehingga kembali seperti aslinya. Pada dua cermin yang tegak lurus, bayangan di tengah menunjukkan wajahmu seperti yang dilihat orang lain.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Dua cermin dengan sudut 60°.',
      ],
      steps: [
        { text: 'Banyak bagian lingkaran:', formula: '360 / 60 = 6' },
        { text: 'Satu bagian berisi benda aslinya:', formula: '6 − 1 = 5 bayangan' },
      ],
    },
    {
      heading: 'Kaleidoskop',
      body: [
        'Kaleidoskop adalah tabung dengan dua atau tiga cermin dan potongan warna di ujungnya. Beberapa potongan yang acak menjadi pola yang teratur karena bayangannya berulang mengelilingi sudut cermin.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan sudut dari 90° ke 45°. Menjadi berapa bayangannya?',
    'Pada 90°, bayangan mana yang tidak tertukar kiri dan kanan?',
    'Geser benda sampai dekat salah satu cermin. Bayangan mana yang ikut mendekat?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/periscope'),
  sliders: [
    range('tall', 'Panjang tabung (h)', 'm', 0.4, 3, 0.1, 1),
    range('width', 'Lebar tabung (w)', 'cm', 5, 20, 1, 10),
    range('tilt', 'Kemiringan cermin atas yang salah (δ)', '°', -5, 5, 1, 0),
  ],
  lesson: [
    {
      heading: 'Dua belokan 90 derajat',
      body: [
        'Cermin yang miring 45° membelokkan cahaya 90°. Periskop memakai dua cermin seperti itu yang sejajar. Cahaya mendatar dibelokkan ke bawah, lalu dibelokkan mendatar lagi ke mata.',
        'Tekan Mulai untuk mengikuti cahayanya.',
      ],
    },
    {
      heading: 'Pandangannya sempit',
      body: [
        'Mata melihat lewat tabung yang panjang. Dengan dua cermin, hasilnya sama seperti melihat lewat tabung lurus sepanjang h + w.',
      ],
      formulas: ['sudut pandang = 2 arctan( w / (h + w) )'],
    },
    {
      heading: 'Cermin yang miring sedikit',
      body: [
        'Bila cermin diputar δ, sudut datang berubah δ dan sudut pantul juga berubah δ. Sinarnya berbelok 2δ.',
      ],
      formulas: ['belokan sinar = 2 δ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Tabung 1 m dengan lebar 10 cm. Yang dilihat berjarak 20 m.',
      ],
      steps: [
        { text: 'Sudut pandang:', formula: '2 arctan(0,10 / 1,10) = 10,4°' },
        { text: 'Lebar yang terlihat:', formula: '2 × 20 × 0,10 / 1,10 = 3,6 m' },
      ],
    },
    {
      heading: 'Lensa di kapal selam',
      body: [
        'Tabung periskop kapal selam panjang dan sempit. Dengan cermin saja, pandangannya terlalu sempit. Karena itu di dalamnya dipasang deretan lensa yang meneruskan gambar sepanjang tabung.',
      ],
    },
  ],
  tryThis: [
    'Panjangkan tabung dari 0,5 m ke 2 m. Menjadi berapa sudut pandangnya?',
    'Miringkan cermin atas 2°. Berapa derajat pandangannya bergeser?',
    'Mengapa gambar di periskop dua cermin tidak terbalik?',
  ],
};


const manifest: ModuleManifest = {
  id: 'mirror',
  title: 'Cermin Datar dan Periskop',
  summary: 'Berjalan ke arah cermin, lipat gandakan benda dengan dua cermin, dan mengintip melewati tembok.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
