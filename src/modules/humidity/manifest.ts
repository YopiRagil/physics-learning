import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-humidity-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/air'),
  sliders: [range('temperature', 'Suhu udara', '°C', 5, 40, 1, 30), range('water', 'Air dalam 1 m³ udara', 'g', 2, 40, 1, 18)],
  lesson: [
    {
      heading: 'Air yang tidak terlihat',
      body: [
        'Udara di sekitar kita selalu mengandung uap air, yaitu air berwujud gas. Uap air tidak terlihat. Kabut dan awan yang terlihat adalah tetes air kecil, bukan uap.',
        'Tekan Mulai: titik biru muda adalah uap, dan tetes yang jatuh adalah embun.',
      ],
    },
    {
      heading: 'Ada batasnya',
      body: [
        'Pada suhu tertentu, uap air di udara hanya bisa sampai batas tertentu. Batas ini disebut jenuh. Udara hangat bisa mengandung jauh lebih banyak uap daripada udara dingin.',
        'Batas pada 20 °C sekitar 17 gram tiap meter kubik, dan pada 30 °C sekitar 30 gram. Bila airnya lebih dari batas, kelebihannya mengembun menjadi tetes.',
      ],
    },
    {
      heading: 'Kelembapan relatif',
      body: ['Kelembapan relatif (RH) menunjukkan seberapa dekat udara dengan jenuh. RH 100% berarti sudah jenuh.'],
      formulas: ['RH = uap di udara / batas jenuh × 100%'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: suhu 30 °C dengan 18 g air tiap m³.'],
      steps: [
        { text: 'Batas jenuh pada 30 °C adalah 30,26 g, jadi:', formula: 'RH = 18 / 30,26 × 100% = 59,5%' },
        { text: 'Dinginkan sampai 20 °C. Batasnya turun menjadi 17,24 g:', formula: 'embun = 18 − 17,24 = 0,76 g' },
      ],
    },
    {
      heading: 'Dalam kehidupan sehari-hari',
      body: [
        'Malam yang cerah mendinginkan rumput, sehingga pagi harinya muncul embun. Jemuran lama kering saat RH tinggi karena udara sudah hampir jenuh. Gerah terasa pada RH tinggi karena keringat sulit menguap.',
      ],
    },
  ],
  tryThis: [
    'Turunkan suhu pelan-pelan dari 30 °C. Pada suhu berapa embun mulai muncul? (20 °C)',
    'Tanpa mengubah jumlah air, naikkan suhu ke 40 °C. Mengapa kelembapannya turun?',
    'Cari jumlah air yang membuat udara 25 °C tepat hampir jenuh.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/glass'),
  sliders: [
    range('air', 'Suhu udara', '°C', 20, 38, 1, 30),
    range('humidity', 'Kelembapan relatif (RH)', '%', 30, 95, 1, 70),
    range('glass', 'Suhu gelas', '°C', 0, 35, 1, 5),
  ],
  lesson: [
    {
      heading: 'Dari mana air di luar gelas?',
      body: [
        'Gelas berisi es menjadi basah di bagian luarnya. Air itu bukan rembesan, melainkan uap air dari udara yang mengembun pada permukaan dingin.',
        'Tekan Mulai: titik kuning di grafik adalah udara di dekat gelas yang sedang mendingin.',
      ],
    },
    {
      heading: 'Titik embun',
      body: [
        'Banyaknya uap dapat dinyatakan dengan tekanan uapnya (e). Tekanan uap jenuh (eₛ) naik cepat bersama suhu; itulah kurva merah di grafik.',
        'Saat udara didinginkan, tekanan uapnya mula-mula tetap. Suhu ketika titiknya menyentuh kurva disebut titik embun. Di bawah suhu ini sebagian uap harus menjadi air.',
      ],
      formulas: ['e<sub>s</sub>(T) = 6,112 exp(17,62 T / (243,12 + T)) hPa, T dalam °C', 'e = RH × e<sub>s</sub>(T)', 'T<sub>d</sub> = 243,12 x / (17,62 − x), dengan x = ln(e / 6,112)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: udara 30 °C, RH 70%, gelas 5 °C.'],
      steps: [
        { text: 'Tekanan uap:', formula: 'e = 0,70 × 42,34 = 29,64 hPa' },
        { text: 'Titik embun:', formula: 'x = ln(29,64 / 6,112) = 1,579, jadi T<sub>d</sub> = 23,9 °C' },
        { text: 'Gelas 5 °C lebih dingin dari 23,9 °C, jadi berembun. Tekanan uap jenuh pada 5 °C hanya 8,72 hPa, sehingga 71% uap di dekat gelas mengembun.' },
      ],
    },
    {
      heading: 'Titik embun dan rasa gerah',
      body: [
        'Kelembapan relatif berubah sepanjang hari karena suhunya berubah, walaupun jumlah uapnya sama. Titik embun hanya bergantung pada jumlah uap, sehingga lebih cocok untuk membandingkan seberapa lembap udara di dua tempat.',
      ],
    },
  ],
  tryThis: [
    'Cari suhu gelas tertinggi yang masih membuat gelas berembun pada pengaturan awal. (23 °C)',
    'Turunkan RH sampai gelas 5 °C hampir tidak berembun. Apakah bisa pada udara 30 °C?',
    'Bandingkan titik embun udara 30 °C RH 40% dengan udara 20 °C RH 70%. Mana yang lebih banyak uapnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/mountain'),
  sliders: [
    range('temperature', 'Suhu udara di kaki gunung', '°C', 20, 35, 1, 30),
    range('humidity', 'Kelembapan relatif di kaki gunung', '%', 30, 95, 1, 70),
    range('top', 'Tinggi gunung', 'm', 500, 3500, 100, 2500),
  ],
  lesson: [
    {
      heading: 'Udara naik menjadi dingin',
      body: [
        'Tekanan udara berkurang dengan ketinggian. Udara yang naik mengembang dan melakukan usaha terhadap sekitarnya. Karena hampir tidak ada kalor yang masuk (adiabatik), suhunya turun.',
        'Tekan Mulai dan ikuti segumpal udara yang didorong angin melewati gunung.',
      ],
      formulas: ['Γ<sub>kering</sub> = g / c<sub>p</sub> = 9,81 / 1005 = 9,76 °C/km'],
    },
    {
      heading: 'Dasar awan',
      body: [
        'Saat udara mendingin sampai jenuh, uap mulai mengembun pada debu halus dan terbentuk awan. Ketinggian ini adalah dasar awan. Perkiraan cepatnya memakai selisih suhu dan titik embun di permukaan.',
      ],
      formulas: ['h ≈ 125 m/°C × (T − T<sub>d</sub>)'],
    },
    {
      heading: 'Di dalam awan pendinginannya lebih lambat',
      body: [
        'Pengembunan melepas kalor, jadi udara jenuh yang naik mendingin lebih lambat, sekitar 4 sampai 7 °C/km pada udara hangat dan lembap. Nilainya bergantung pada suhu dan tekanan. Di sini r adalah massa uap jenuh tiap massa udara kering, L kalor uap, dan ε = 0,622.',
      ],
      formulas: ['Γ<sub>jenuh</sub> = g (1 + L r / (R<sub>d</sub> T)) / (c<sub>p</sub> + ε L² r / (R<sub>d</sub> T²))'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 30 °C, RH 70%, gunung 2.500 m.'],
      steps: [
        { text: 'Titik embun 23,9 °C, perkiraan dasar awan:', formula: '125 × (30 − 23,9) ≈ 760 m; simulasi 780 m' },
        { text: 'Suhu di dasar awan:', formula: '30 − 0,78 × 9,76 = 22,4 °C' },
        { text: 'Di dalam awan rata-rata 4,02 °C/km:', formula: '22,4 − 1,72 × 4,02 = 15,5 °C di puncak' },
        { text: 'Turun tanpa awan, memanas dengan laju kering:', formula: '15,5 + 2,5 × 9,76 = 39,9 °C' },
      ],
    },
    {
      heading: 'Angin föhn dan bayangan hujan',
      body: [
        'Udara tiba di sisi lain 9,9 °C lebih hangat dengan RH 32%, karena airnya sudah jatuh sebagai hujan dan kalor pengembunannya tertinggal di udara. Angin kering seperti ini disebut angin föhn. Di Indonesia ada angin sejenis, misalnya angin bahorok di Sumatra Utara.',
        'Model ini memberi batas atas. Pada kenyataannya hanya sebagian air yang menjadi hujan, dan udara bercampur dengan sekitarnya.',
      ],
    },
  ],
  tryThis: [
    'Rendahkan gunung sampai 500 m. Mengapa suhu di kedua sisi menjadi sama?',
    'Naikkan kelembapan. Apa yang terjadi pada dasar awan dan suhu di balik gunung?',
    'Hitung dasar awan dengan rumus 125 × (suhu − titik embun), lalu cocokkan dengan layar.',
  ],
};

const manifest: ModuleManifest = {
  id: 'humidity',
  title: 'Kelembapan, Embun, dan Awan',
  summary: 'Dinginkan udara sampai uapnya mengembun, cari titik embun di gelas dingin, dan ikuti udara lembap melewati gunung.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
