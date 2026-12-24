import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-acoustic-levitation-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/column'),
  sliders: [
    range('frequency', 'Frekuensi bunyi', 'kHz', 20, 50, 5, 40),
    range('gap', 'Jarak pemancar ke pemantul', 'mm', 10, 40, 0.5, 30),
    range('level', 'Kuat bunyi pada jarak yang pas', 'dB', 135, 160, 1, 150),
  ],
  lesson: [
    {
      heading: 'Bunyi bisa mendorong',
      body: [
        'Bunyi adalah getaran udara: udara termampat dan merenggang bergantian. Biasanya dorongannya terlalu lemah untuk terasa. Bila bunyinya sangat kuat, dorongannya cukup untuk menahan butir styrofoam di udara.',
        'Tekan Mulai untuk melihat udaranya bergetar dan butirnya melayang.',
      ],
    },
    {
      heading: 'Gelombang yang diam di tempat',
      body: [
        'Bunyi dari pemancar memantul di pelat atas lalu bertemu dengan bunyi yang baru datang. Bila jaraknya pas, keduanya membentuk gelombang berdiri. Ada lapisan yang tekanannya naik turun sangat kuat, disebut perut tekanan. Ada juga lapisan yang tekanannya hampir tidak berubah, disebut simpul tekanan.',
      ],
    },
    {
      heading: 'Butir berkumpul di simpul tekanan',
      body: [
        'Di simpul tekanan, udara bergerak bolak-balik paling cepat, dan tekanan rata-ratanya sedikit lebih rendah daripada di perut. Butir yang jauh lebih rapat daripada udara didorong dari perut ke simpul, dari atas maupun dari bawah. Karena beratnya, butir diam sedikit di bawah simpul.',
      ],
    },
    {
      heading: 'Berapa jarak antarbutir?',
      body: ['Jarak dua simpul yang berdekatan selalu setengah panjang gelombang.'],
      formulas: ['jarak = λ / 2 = v / (2 f)'],
      steps: [
        { text: 'Bunyi 40.000 Hz di udara 20 °C:', formula: 'λ = 343 / 40.000 = 0,0086 m = 8,6 mm' },
        { text: 'Jarak antarbutir:', formula: '8,6 / 2 = 4,3 mm' },
      ],
    },
    {
      heading: 'Jaraknya harus pas',
      body: [
        'Gelombang pantul hanya memperkuat bunyi bila jarak pemancar ke pemantul memuat setengah gelombang dalam jumlah bulat. Pada 40 kHz, jarak 30 mm memuat 7 setengah gelombang. Geser 1 mm saja, bunyinya melemah dan butirnya jatuh.',
      ],
    },
    {
      heading: 'Mengapa tidak terdengar?',
      body: [
        'Telinga manusia hanya mendengar sampai sekitar 20 kHz. Bunyi di atas itu disebut ultrasonik. Walaupun tidak terdengar, bunyi sekuat ini tetap berbahaya bagi telinga, jadi jangan dicoba tanpa pengaman dan pendamping.',
      ],
    },
  ],
  tryThis: [
    'Geser jarak pemantul dari 30 ke 32 mm. Mengapa butirnya jatuh? Cari jarak berikutnya yang membuat butir melayang lagi.',
    'Pada jarak 30 mm, turunkan kuat bunyinya perlahan. Pada berapa desibel butirnya jatuh?',
    'Ubah frekuensi menjadi 20 kHz dan jarak menjadi 34,5 mm. Berapa butir yang melayang, dan berapa jarak antarbutirnya?',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/force'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan butir',
      kind: 'choice',
      options: [
        { value: 'foam', label: 'Styrofoam' },
        { value: 'water', label: 'Air' },
        { value: 'aluminium', label: 'Aluminium' },
        { value: 'steel', label: 'Baja' },
      ],
      default: 'water',
    },
    range('level', 'Kuat bunyi di perut', 'dB', 135, 170, 1, 160),
    range('frequency', 'Frekuensi bunyi', 'kHz', 20, 50, 5, 40),
    range('radius', 'Jari-jari butir', 'mm', 0.2, 0.7, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Satu butir, dua gaya',
      body: [
        'Di sini kita memperbesar satu simpul tekanan. Berat menarik butir ke bawah. Gaya bunyi mendorongnya ke arah simpul: ke atas bila butir berada di bawah simpul, ke bawah bila di atasnya.',
        'Tekan Mulai untuk melepas butir dan melihatnya mencari tempat diam.',
      ],
    },
    {
      heading: 'Rumus gaya bunyi',
      body: [
        'Untuk butir yang jauh lebih kecil daripada panjang gelombang, gaya rata-ratanya bergantung pada letak z di bawah simpul. V adalah volume butir, k = 2π/λ, dan p adalah tekanan bunyi terbesar di perut.',
      ],
      formulas: ['F = 3 V Φ k E sin(2 k z)', 'E = p² / (4 ρ v²)'],
    },
    {
      heading: 'Faktor kontras',
      body: [
        'Φ membandingkan butir dengan udara: r adalah perbandingan massa jenisnya, dan s perbandingan kemudahannya dimampatkan. Bila Φ positif, butir didorong ke simpul tekanan. Bila negatif, seperti gelembung udara di dalam air, benda didorong ke perut.',
      ],
      formulas: ['Φ = ⅓ [(5 r − 2) / (2 r + 1) − s]'],
      steps: [{ text: 'Tetes air di udara: r = 831, s hampir nol:', formula: 'Φ = 0,83' }],
    },
    {
      heading: 'Contoh: tetes air pada 160 dB',
      body: ['Frekuensi 40 kHz, jadi k = 733 per meter:'],
      steps: [
        { text: 'Tekanan terbesar di perut:', formula: 'p = √2 × 20 µPa × 10<sup>8</sup> = 2.830 Pa' },
        { text: 'Rapat energi:', formula: 'E = p² / (4 × 1,204 × 343²) = 14,1 J/m³' },
        { text: 'Gaya terbesar tiap volume:', formula: '3 × 0,832 × 733 × 14,1 = 25.800 N/m³' },
        { text: 'Berat tiap volume:', formula: '1.000 × 9,81 = 9.810 N/m³' },
        { text: 'Perbandingannya:', formula: '2,6 kali berat, jadi tetesnya melayang' },
      ],
    },
    {
      heading: 'Ukuran tidak berpengaruh, massa jenis berpengaruh',
      body: [
        'Berat dan gaya bunyi sama-sama sebanding dengan volume, jadi ukuran butir tercoret. Yang menentukan adalah massa jenisnya. Karena gaya sebanding dengan p², setiap tambahan 6 dB membuat gayanya kira-kira empat kali lipat.',
      ],
      steps: [
        { text: 'Styrofoam pada 40 kHz perlu paling sedikit:', formula: '140,8 dB' },
        { text: 'Air:', formula: '155,8 dB' },
        { text: 'Aluminium:', formula: '160,1 dB' },
        { text: 'Baja:', formula: '164,7 dB' },
      ],
    },
    {
      heading: 'Selalu sedikit di bawah simpul',
      body: [
        'Tepat di simpul, gaya bunyinya nol, jadi butir turun sampai gayanya sama dengan berat. Gaya terbesar tersedia seperdelapan panjang gelombang di bawah simpul. Lewat dari sana gayanya melemah lagi, dan butir jatuh.',
      ],
      formulas: ['sin(2 k z) = berat / F<sub>maks</sub>'],
    },
    {
      heading: 'Batas rumusnya',
      body: [
        'Rumus ini berlaku bila jari-jari butir kurang dari kira-kira sepersepuluh panjang gelombang. Tetes air yang besar juga menjadi pipih karena tekanan bunyi, dan bunyi yang terlalu kuat bisa memecahnya. Keduanya tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Ganti air dengan baja pada 160 dB. Berapa dB yang diperlukan agar baja melayang?',
    'Ubah jari-jari tetes air dari 0,2 ke 0,7 mm. Mana yang berubah: beratnya, atau perbandingan gaya terhadap berat?',
    'Pada air 160 dB, turunkan frekuensi dari 40 ke 20 kHz. Mengapa tetesnya diam lebih jauh di bawah simpul?',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/array'),
  sliders: [
    range('side', 'Pemancar tiap sisi papan', '', 3, 9, 2, 7),
    range('x', 'Geser butir ke samping', 'mm', -25, 25, 1, 15),
    range('y', 'Geser butir ke atas', 'mm', -15, 15, 1, 0),
    range('power', 'Kekuatan pemancar', '%', 20, 100, 5, 60),
  ],
  lesson: [
    {
      heading: 'Banyak pemancar kecil',
      body: [
        'Pemantul dan jarak yang pas tidak selalu diperlukan. Dua papan berisi pemancar ultrasonik kecil yang saling berhadapan juga membentuk gelombang berdiri. Keuntungannya, tiap pemancar bisa diatur sendiri.',
        'Tekan Mulai untuk menggeser butir dari tengah ke tempat yang kamu pilih.',
      ],
    },
    {
      heading: 'Tiba bersamaan di satu titik',
      body: [
        'Pemancar yang jauh dari titik tujuan harus berbunyi lebih dulu, yang dekat menunggu. Bila tundanya tepat, semua gelombang tiba seirama di titik itu dan saling menguatkan. Titik itu disebut fokus.',
      ],
      formulas: ['tunda = (d<sub>terjauh</sub> − d) / v'],
      steps: [
        { text: 'Fokus 15 mm ke samping, pemancar terjauh pada baris tengah:', formula: 'd = 60,2 mm' },
        { text: 'Pemancar terdekat pada baris itu:', formula: 'd = 40,3 mm' },
        { text: 'Tundanya:', formula: '(60,2 − 40,3) mm / 343 m/s = 58 µs' },
      ],
    },
    {
      heading: 'Cukup mengatur fase',
      body: [
        'Pemancar berbunyi terus-menerus. Satu periode pada 40 kHz lamanya 25 µs, jadi menunda satu periode penuh tidak mengubah apa pun. Yang penting hanya sisanya, yaitu fase. Warna pemancar menunjukkan fasenya.',
      ],
      formulas: ['fase = 360° × f × tunda, diambil sisanya'],
    },
    {
      heading: 'Simpul di titik fokus',
      body: [
        'Bila kedua papan seirama di fokus, terbentuk perut tekanan, dan butir terdorong pergi. Karena itu papan atas diberi tambahan setengah periode. Di fokus, bunyi dari atas dan bawah saling meniadakan, dan terbentuk simpul tekanan tempat butir tertahan.',
      ],
    },
    {
      heading: 'Menggeser simpul naik turun',
      body: ['Bila hanya fase papan atas yang diubah sebesar φ, simpulnya bergeser tegak. Satu putaran penuh menggesernya setengah panjang gelombang.'],
      formulas: ['geseran = (φ / 360°) × λ / 2'],
      steps: [{ text: 'Untuk naik 1 mm pada 40 kHz:', formula: 'φ = 360° × 1 / 4,29 = 84°' }],
    },
    {
      heading: 'Gaya ke samping',
      body: [
        'Gelombang datar hanya menahan butir ke arah tegak. Bunyi yang difokuskan paling kuat di dekat sumbunya. Di simpul, udara paling cepat bergerak justru di tengah, dan butir yang rapat tertarik ke sana. Jadi butir juga tertahan ke samping.',
      ],
    },
    {
      heading: 'Batasnya',
      body: [
        'Makin jauh dari tengah, makin jauh pula sebagian pemancar, sehingga gayanya berkurang. Menambah pemancar menolong dua kali: tekanan bertambah sebanding dengan banyaknya, dan gaya sebanding dengan kuadrat tekanan. Dengan perangkat seperti ini orang memindahkan tetes cairan tanpa wadah untuk percobaan kimia.',
      ],
    },
  ],
  tryThis: [
    'Pilih 3 pemancar tiap sisi dan daya 100%, lalu geser butir makin jauh ke samping. Pada jarak berapa butirnya jatuh?',
    'Geser butir ke 0 mm lalu ke 25 mm. Pemancar mana yang tundanya paling besar pada tiap letak?',
    'Pada letak 0 mm, ubah daya dari 30% menjadi 60%. Menjadi berapa kali gayanya, dan mengapa bukan dua kali?',
  ],
};

const manifest: ModuleManifest = {
  id: 'acoustic-levitation',
  title: 'Levitasi Akustik',
  summary: 'Layangkan butir ringan dengan bunyi, cari kuat bunyi yang mengalahkan berat, lalu geser butirnya dengan mengatur tunda banyak pemancar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
