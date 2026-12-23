import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-comet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/orbit'),
  sliders: [
    range('near', 'Jarak terdekat ke Matahari', 'au', 0.3, 3, 0.01, 0.59),
    range('far', 'Jarak terjauh dari Matahari', 'au', 5, 36, 0.1, 35.1),
    range('place', 'Posisi di orbit (0° = terdekat)', '°', 0, 360, 1, 20),
  ],
  lesson: [
    {
      heading: 'Bola es berdebu',
      body: [
        'Inti komet adalah campuran es, debu, dan batu, biasanya kurang dari 10 km lebarnya. Jauh dari Matahari ia beku dan gelap. Saat mendekat, esnya menguap menjadi selubung gas dan ekor.',
        'Tekan Mulai untuk mengikuti satu putaran komet.',
      ],
    },
    {
      heading: 'Orbit yang sangat lonjong',
      body: [
        'Orbit planet hampir bundar, sedangkan orbit komet lonjong. Nilai awal di simulasi ini seperti Komet Halley: terdekat 0,59 au dan terjauh 35,1 au. Satu au adalah jarak rata-rata Bumi ke Matahari, sekitar 150 juta km.',
      ],
    },
    {
      heading: 'Berapa lama satu putaran?',
      body: [
        'Hukum ketiga Kepler menghubungkan setengah sumbu panjang a dengan periode T. Untuk benda yang mengelilingi Matahari, dengan a dalam au dan T dalam tahun, rumusnya sederhana.',
      ],
      formulas: ['T = a<sup>3/2</sup>'],
      steps: [
        { text: 'Setengah sumbu panjang:', formula: '(0,59 + 35,1) / 2 = 17,85 au' },
        { text: 'Periode:', formula: '17,85<sup>3/2</sup> = 75,4 tahun' },
      ],
    },
    {
      heading: 'Cepat saat dekat, lambat saat jauh',
      body: [
        'Di titik terdekat, komet ini melaju 54,4 km/s. Di titik terjauh hanya 0,9 km/s. Karena itu komet menghabiskan sebagian besar waktunya jauh dari Matahari, dan hanya beberapa bulan terlihat dari Bumi.',
        'Komet Halley terakhir mendekat pada tahun 1986 dan akan kembali pada tahun 2061.',
      ],
    },
    {
      heading: 'Komet atau meteor?',
      body: [
        'Komet tampak diam di antara bintang selama berhari-hari karena jauh sekali. Meteor melesat sekejap karena terjadi di atmosfer kita. Debu yang ditinggalkan komet bisa menjadi hujan meteor ketika Bumi melewatinya.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan jarak terjauh menjadi 5 au. Berapa lama satu putarannya sekarang?',
    'Pada posisi 90°, berapa tahun sudah lewat? Mengapa bukan seperempat periode?',
    'Berapa umurmu saat Komet Halley kembali pada tahun 2061?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tails'),
  sliders: [
    range('near', 'Jarak terdekat ke Matahari', 'au', 0.4, 1.5, 0.05, 0.6),
    range('day', 'Hari dari titik terdekat', 'hari', -60, 60, 1, 20),
    range('size', 'Diameter debu', 'μm', 1, 10, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Dua ekor, bukan satu',
      body: [
        'Ekor gas berisi ion yang diseret angin Matahari, jadi hampir lurus menjauhi Matahari. Ekor debu berisi butiran kecil yang didorong cahaya Matahari dengan pelan, jadi tertinggal dan melengkung.',
        'Tekan Mulai untuk mengikuti komet dari 60 hari sebelum sampai 60 hari sesudah titik terdekat.',
      ],
    },
    {
      heading: 'Ekor tidak menunjuk ke belakang',
      body: [
        'Di antariksa tidak ada udara yang meniup ekor ke belakang. Ekor selalu mengarah menjauhi Matahari. Sesudah melewati titik terdekat, ekor bahkan condong ke depan komet.',
      ],
    },
    {
      heading: 'Cahaya mendorong debu',
      body: [
        'Tekanan cahaya sebanding dengan luas butiran, sedangkan gravitasi sebanding dengan volumenya. Jadi butiran kecil lebih mudah terdorong. Perbandingannya disebut β.',
      ],
      formulas: ['β ≈ 0,57 / (ρ s), dengan ρ dalam g/cm<sup>3</sup> dan jari-jari s dalam μm'],
      steps: [
        { text: 'Debu berdiameter 2 μm:', formula: '0,57 / (1 × 1) = 0,57, gravitasi terasa tinggal 43%' },
        { text: 'Debu berdiameter 10 μm:', formula: '0,57 / (1 × 5) = 0,11, gravitasi terasa tinggal 89%' },
      ],
    },
    {
      heading: 'Mengapa melengkung',
      body: [
        'Butiran yang lepas bergerak dengan laju awal yang sama seperti komet. Karena terdorong keluar, ia pindah ke orbit yang lebih jauh dan tertinggal. Butiran yang lepas lebih dahulu sudah lebih jauh dan lebih tertinggal, sehingga semuanya membentuk lengkungan.',
      ],
    },
  ],
  tryThis: [
    'Besarkan diameter debu. Apa yang terjadi pada panjang ekor debu?',
    'Pada hari berapa sudut di antara kedua ekor paling besar?',
    'Geser hari ke +60. Ekornya ada di depan atau di belakang arah gerak komet?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/meteor'),
  sliders: [
    range('size', 'Diameter batu', 'mm', 1, 50, 1, 10),
    range('speed', 'Laju masuk', 'km/s', 11, 71, 1, 20),
    range('angle', 'Sudut masuk dari mendatar', '°', 30, 90, 5, 45),
  ],
  lesson: [
    {
      heading: 'Meteoroid, meteor, meteorit',
      body: [
        'Batu kecil di antariksa disebut meteoroid. Cahaya yang terlihat saat ia memasuki atmosfer disebut meteor. Bila ada sisa yang sampai ke tanah, sisanya disebut meteorit.',
        'Tekan Mulai untuk melihat batu masuk dengan gerak lambat.',
      ],
    },
    {
      heading: 'Sangat cepat, jadi energinya besar',
      body: [
        'Laju masuknya antara 11 dan sekitar 72 km/s. Batu 1 cm bermassa 1,57 g dengan laju 20 km/s membawa:',
      ],
      formulas: ['E = ½ m v<sup>2</sup>'],
      steps: [
        { text: 'Energi geraknya:', formula: '½ × 0,00157 × 20.000<sup>2</sup> = 314.000 J = 314 kJ' },
        { text: 'Tiap kilogram:', formula: '½ × 20.000<sup>2</sup> = 200 MJ, puluhan kali energi untuk menguapkan batu' },
      ],
    },
    {
      heading: 'Mengapa menyala',
      body: [
        'Udara di depan batu tertekan sangat cepat dan menjadi panas, lalu memanaskan permukaan batu sampai menguap. Atom batu dan udara yang bertumbukan memancarkan cahaya. Penyebab utamanya bukan gesekan biasa.',
      ],
    },
    {
      heading: 'Dua persamaan',
      body: [
        'Hambatan udara memperlambat batu, dan sebagian energi udara menghabiskan massanya.',
      ],
      formulas: ['m dv/dt = −½ C<sub>d</sub> ρ A v<sup>2</sup>', 'dm/dt = −Λ ρ A v<sup>3</sup> / (2 Q)'],
    },
    {
      heading: 'Di mana batunya habis',
      body: [
        'Batu 1 cm pada 20 km/s paling terang di sekitar 68 km dan habis di sekitar 59 km, di mesosfer. Batu yang lebih cepat menyala lebih tinggi karena udara tipis pun sudah cukup memanaskannya. Batu besar menembus lebih dalam.',
      ],
    },
  ],
  tryThis: [
    'Naikkan laju dari 20 menjadi 59 km/s, seperti meteor Perseid. Di mana sekarang batunya menyala?',
    'Batu 1 mm atau 50 mm: mana yang menembus lebih dalam? Mengapa?',
    'Gandakan laju dari 20 menjadi 40 km/s. Berapa kali energinya bertambah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'comet',
  title: 'Komet dan Meteor',
  summary: 'Ikuti komet mengelilingi Matahari, lihat dua ekornya berpisah, dan bakar batu kecil di atmosfer.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
