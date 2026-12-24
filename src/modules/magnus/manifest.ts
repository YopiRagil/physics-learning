import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-magnus-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/ball'),
  sliders: [
    range('speed', 'Laju bola', 'm/s', 10, 35, 1, 25),
    range('spin', 'Putaran', 'putaran/s', -15, 15, 1, 8),
  ],
  lesson: [
    {
      heading: 'Bola yang berbelok sendiri',
      body: [
        'Bola yang berputar menyeret udara di dekat permukaannya. Akibatnya udara di belakang bola terlempar ke satu sisi, dan bolanya terdorong ke sisi yang lain. Gejala ini disebut efek Magnus.',
        'Tekan Mulai untuk melihat udara mengalir melewati bola.',
      ],
    },
    {
      heading: 'Aksi dan reaksi',
      body: [
        'Bola mendorong udara ke bawah, udara mendorong bola ke atas. Itu hukum III Newton. Bisa juga dilihat dari tekanan: di sisi yang permukaannya bergerak searah aliran, udara lebih cepat dan tekanannya lebih rendah.',
      ],
    },
    {
      heading: 'Arah gayanya',
      body: [
        'Putaran ke belakang (backspin) mengangkat bola, putaran ke depan (topspin) menekannya ke bawah, dan putaran menyamping membelokkannya ke samping. Pemain tenis meja, sepak bola, dan golf memakai semuanya.',
      ],
    },
    {
      heading: 'Seberapa besar?',
      body: [
        'Gayanya bertambah dengan laju dan dengan putaran.',
      ],
      formulas: ['F = ½ ρ v² A C'],
      steps: [
        { text: 'Bola sepak 25 m/s, 8 putaran per detik:', formula: 'laju permukaannya 22% dari laju bola' },
        { text: 'Koefisien C:', formula: '0,153' },
        { text: 'Gaya Magnus:', formula: '2,2 N, sekitar 53% dari berat bola' },
      ],
    },
  ],
  tryThis: [
    'Balik putarannya menjadi −8. Ke mana bolanya terdorong?',
    'Turunkan putaran ke 0. Mengapa gayanya hilang?',
    'Pada 8 putaran per detik, laju berapa yang membuat gaya Magnusnya sekitar 1,1 N?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kick'),
  sliders: [
    range('speed', 'Laju tendangan', 'm/s', 15, 35, 1, 27),
    range('spin', 'Putaran menyamping', 'putaran/s', -12, 12, 1, 8),
    range('aim', 'Arah tendangan', '°', -15, 15, 1, -12),
    range('rise', 'Sudut naik', '°', 5, 30, 1, 16),
  ],
  lesson: [
    {
      heading: 'Melewati pagar pemain',
      body: [
        'Pada tendangan bebas, lawan membuat pagar 9,15 m dari bola. Penendang bisa mengarahkan bola ke samping pagar, lalu putaran membelokkannya kembali ke gawang.',
        'Tekan Mulai untuk menendang.',
      ],
    },
    {
      heading: 'Belokan makin terasa di akhir',
      body: [
        'Gaya Magnus menyamping hampir tetap, jadi pergeserannya sebanding dengan kuadrat waktu. Saat melewati pagar belokannya masih kecil, tetapi di gawang sudah besar.',
      ],
      formulas: ['pergeseran ≈ ½ (F / m) t²'],
      steps: [
        { text: '27 m/s, 8 putaran per detik, di tempat pagar (0,38 s):', formula: 'sekitar 0,4 m' },
        { text: 'Di gawang (1,0 s):', formula: 'sekitar 2,2 m' },
      ],
    },
    {
      heading: 'Tiga gaya bekerja bersama',
      body: [
        'Gravitasi menarik ke bawah, hambatan udara memperlambat, dan gaya Magnus membelokkan. Simulasi menghitung ketiganya seribu kali tiap detik.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Putarannya dianggap tetap dan sumbunya tegak. Bola tanpa putaran sebenarnya bisa bergoyang tidak teratur karena olakan di belakangnya; itu tidak dihitung.',
      ],
    },
  ],
  tryThis: [
    'Dari setelan awal, ubah putaran menjadi 0. Apakah bolanya masih masuk?',
    'Cari sudut naik terkecil yang masih melewati pagar bila arahnya 0°.',
    'Cobalah membelokkan bola ke arah lain: arah 12° dan putaran −8. Apa yang terjadi?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rotor'),
  sliders: [
    range('wind', 'Laju angin', 'm/s', 4, 20, 1, 10),
    range('rpm', 'Putaran rotor', 'putaran/menit', 0, 200, 5, 125),
    range('angle', 'Arah angin dari haluan', '°', 0, 180, 5, 90),
  ],
  lesson: [
    {
      heading: 'Layar berupa silinder',
      body: [
        'Kapal rotor memakai silinder tegak yang diputar motor. Angin yang melewatinya dibelokkan, dan kapal terdorong tegak lurus terhadap angin. Gagasan ini diwujudkan Anton Flettner pada kapal Buckau pada tahun 1920-an.',
        'Tekan Mulai untuk memutar rotornya.',
      ],
    },
    {
      heading: 'Sirkulasi',
      body: [
        'Untuk udara ideal, gaya angkat tiap meter silinder ditentukan oleh sirkulasi, yaitu laju permukaan dikali kelilingnya. Rumus ini disebut Kutta–Joukowski.',
      ],
      formulas: ['Γ = 2π r × (ω r)', 'L = ρ v Γ × h'],
      steps: [
        { text: 'Rotor jari-jari 1,5 m, 125 putaran per menit:', formula: 'laju permukaan 19,6 m/s' },
        { text: 'Sirkulasi:', formula: '185 m²/s' },
      ],
    },
    {
      heading: 'Udara nyata tidak sebaik itu',
      body: [
        'Udara nyata terlepas dari permukaan dan bocor di ujung silinder. Simulasi memakai 40% dari nilai ideal sebagai contoh.',
      ],
      steps: [
        { text: 'Angin 10 m/s, tinggi 15 m:', formula: '0,4 × 1,225 × 10 × 185 × 15 = 13,6 kN tiap rotor' },
      ],
    },
    {
      heading: 'Paling baik dari samping',
      body: [
        'Gaya angkat selalu tegak lurus terhadap angin. Bila angin datang dari samping, seluruhnya menjadi dorongan ke depan. Bila angin datang dari depan, hanya hambatannya yang terasa.',
      ],
      formulas: ['dorongan = L sin θ − D cos θ'],
    },
    {
      heading: 'Menghemat bahan bakar',
      body: [
        'Rotor tidak menggantikan mesin sepenuhnya. Pada kapal modern penghematan bahan bakar yang dilaporkan sekitar 5 sampai 20%, bergantung pada angin dan rutenya.',
      ],
    },
  ],
  tryThis: [
    'Putar arah angin dari 90° ke 20°. Berapa dorongan yang tersisa?',
    'Dari arah berapa anginnya mulai tidak mendorong lagi?',
    'Hentikan rotornya pada arah angin 90°. Apakah kapalnya masih terdorong ke depan?',
  ],
};

const manifest: ModuleManifest = {
  id: 'magnus',
  title: 'Efek Magnus',
  summary: 'Putar bola agar udara membelokkannya, lengkungkan tendangan bebas melewati pagar, dan dorong kapal dengan silinder berputar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
