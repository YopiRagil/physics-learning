import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-bicycle-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/gears'),
  sliders: [
    range('front', 'Gigi gir depan', 'gigi', 28, 52, 1, 42),
    range('rear', 'Gigi gir belakang', 'gigi', 11, 34, 1, 21),
    range('cadence', 'Putaran pedal', 'per menit', 30, 100, 5, 60),
  ],
  lesson: [
    {
      heading: 'Rantai menghubungkan dua gir',
      body: [
        'Pedal memutar gir depan. Rantai membawa putaran itu ke gir belakang yang menempel pada roda. Tiap gigi gir depan menarik satu mata rantai, dan tiap mata rantai memutar satu gigi gir belakang.',
        'Tekan Mulai untuk mengayuh.',
      ],
    },
    {
      heading: 'Rasio gir',
      body: [
        'Bila gir depan punya gigi dua kali lebih banyak, roda belakang berputar dua kali untuk tiap kayuhan.',
      ],
      formulas: ['putaran roda = gigi depan / gigi belakang'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Gir 42 dan 21, keliling roda 2,1 m, dan 60 kayuhan tiap menit.',
      ],
      steps: [
        { text: 'Putaran roda tiap kayuhan:', formula: '42 / 21 = 2 kali' },
        { text: 'Jarak tiap kayuhan:', formula: '2 × 2,1 = 4,2 m' },
        { text: 'Jarak tiap menit:', formula: '60 × 4,2 = 252 m, atau 15,1 km/jam' },
      ],
    },
    {
      heading: 'Cepat atau ringan, tidak bisa keduanya',
      body: [
        'Gir berat membuat sepeda melaju jauh tiap kayuhan, tetapi pedalnya berat. Gir ringan membuat pedalnya ringan, tetapi sepeda maju sedikit. Aturan yang sama berlaku untuk pengungkit dan katrol.',
      ],
    },
  ],
  tryThis: [
    'Ganti gir belakang dari 21 ke 11 gigi. Berapa laju sepedanya pada 60 kayuhan tiap menit?',
    'Cari gir yang membuat roda berputar tepat sekali tiap kayuhan.',
    'Naikkan jumlah gigi gir depan. Apakah rantai bergerak lebih cepat atau lebih lambat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/climb'),
  sliders: [
    {
      id: 'gear',
      label: 'Gir',
      kind: 'choice',
      options: [
        { value: 'light', label: 'Ringan 28/34' },
        { value: 'middle', label: 'Sedang 34/20' },
        { value: 'heavy', label: 'Berat 48/14' },
      ],
      default: 'middle',
    },
    range('slope', 'Kemiringan jalan', '%', 0, 15, 1, 8),
    range('mass', 'Massa pengendara', 'kg', 30, 90, 5, 55),
  ],
  lesson: [
    {
      heading: 'Berat yang menarik ke belakang',
      body: [
        'Di tanjakan, sebagian berat badan dan sepeda menarik ke belakang. Pada kemiringan 8%, jalan naik 8 m tiap 100 m mendatar.',
        'Tekan Mulai untuk menanjak.',
      ],
      formulas: ['F<sub>jalan</sub> = m g (sin α + 0,005 cos α)'],
    },
    {
      heading: 'Kerja di pedal sama dengan kerja di jalan',
      body: [
        'Sekali kayuh, kaki menempuh satu keliling engkol (1,07 m). Roda menempuh jarak yang diatur gir. Karena kerjanya sama, jarak roda yang pendek berarti gaya kaki yang kecil.',
      ],
      formulas: ['F<sub>kayuh</sub> × 1,07 m × 0,97 = F<sub>jalan</sub> × jarak roda'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengendara 55 kg dan sepeda 12 kg di tanjakan 8% dengan gir 34/20.',
      ],
      steps: [
        { text: 'Gaya yang dilawan:', formula: '67 × 9,81 × (0,0797 + 0,005) = 55,7 N' },
        { text: 'Jarak roda tiap kayuhan:', formula: '2,1 × 34 / 20 = 3,57 m' },
        { text: 'Gaya kayuh:', formula: '55,7 × 3,57 / 1,07 / 0,97 = 192 N' },
      ],
    },
    {
      heading: 'Tidak ada tenaga gratis',
      body: [
        'Gir ringan mengurangi gaya, tetapi kayuhannya lebih banyak. Kerja untuk naik ke puncak tetap sama. Jalan berkelok di gunung bekerja dengan cara yang sama: lebih panjang, tetapi lebih landai.',
      ],
    },
  ],
  tryThis: [
    'Di tanjakan 8%, ganti gir sedang dengan gir ringan. Menjadi berapa gaya kayuhnya?',
    'Pakai gir berat di tanjakan 12%. Bandingkan gaya kayuhnya dengan berat badan.',
    'Mengapa sebaiknya mengganti gir sebelum tanjakan dimulai?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/power'),
  sliders: [
    range('power', 'Daya kayuh (P)', 'W', 50, 400, 10, 150),
    range('slope', 'Kemiringan jalan', '%', -5, 10, 1, 0),
    range('wind', 'Angin dari depan (w)', 'm/s', -5, 10, 1, 0),
  ],
  lesson: [
    {
      heading: 'Tiga lawan pengendara sepeda',
      body: [
        'Tenagamu habis untuk mendorong udara, membuat ban terus berubah bentuk, dan mengangkat badan di tanjakan.',
        'Tekan Mulai untuk melaju. Pita warna menunjukkan pembagian dayanya.',
      ],
      formulas: ['P<sub>udara</sub> = ½ ρ C<sub>d</sub>A (v + w)² v', 'P<sub>ban</sub> = C<sub>rr</sub> m g v', 'P<sub>naik</sub> = m g v sin α'],
    },
    {
      heading: 'Udara naik dengan pangkat tiga',
      body: [
        'Tanpa angin, daya untuk melawan udara sebanding dengan pangkat tiga laju. Menggandakan tenaga menambah laju kurang dari sepertiganya.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengendara 65 kg dan sepeda 12 kg di jalan datar dengan daya 150 W. Lajunya 24,8 km/jam (6,88 m/s).',
      ],
      steps: [
        { text: 'Melawan udara:', formula: '½ × 1,225 × 0,6 × 6,88³ / 0,97 = 123 W' },
        { text: 'Melawan gesekan ban:', formula: '0,005 × 77 × 9,81 × 6,88 / 0,97 = 27 W' },
        { text: 'Jumlahnya:', formula: '123 + 27 = 150 W' },
      ],
    },
    {
      heading: 'Di tanjakan ceritanya berbeda',
      body: [
        'Pada tanjakan 5% dengan daya yang sama, lajunya turun menjadi 11,6 km/jam. Sekitar 83% dayanya dipakai untuk mengangkat badan dan sepeda. Di sana sepeda dan badan yang ringan lebih menolong daripada bentuk yang ramping.',
      ],
    },
    {
      heading: 'Menghemat tenaga',
      body: [
        'Menunduk memperkecil luas hambat. Bersepeda tepat di belakang orang lain juga mengurangi hambatan udara. Orang yang tidak berlatih sanggup sekitar 1 sampai 2 W tiap kilogram massa badan selama satu jam.',
      ],
    },
  ],
  tryThis: [
    'Gandakan daya dari 150 ke 300 W di jalan datar. Menjadi berapa lajunya?',
    'Bandingkan angin 5 m/s dari depan dan dari belakang pada 150 W.',
    'Cari kemiringan yang membuat daya untuk menanjak mulai lebih besar daripada daya melawan udara.',
  ],
};


const manifest: ModuleManifest = {
  id: 'bicycle',
  title: 'Sepeda dan Roda Gigi',
  summary: 'Ganti gir depan dan belakang, taklukkan tanjakan, dan lihat ke mana tenagamu pergi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
