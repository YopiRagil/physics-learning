import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-electric-car-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/flow'),
  sliders: [
    range('speed', 'Laju tertinggi', 'km/jam', 20, 100, 5, 50),
    range('mass', 'Massa mobil dan isinya', 'kg', 1200, 2400, 50, 1600),
    range('share', 'Energi rem yang kembali', '%', 0, 70, 5, 50),
  ],
  lesson: [
    {
      heading: 'Dari baterai ke roda',
      body: [
        'Baterai mobil listrik biasanya dipasang di lantai mobil. Baterai menyimpan energi kimia dan mengeluarkannya sebagai listrik. Motor mengubah listrik itu menjadi gerak, lalu memutar roda.',
        'Tekan Mulai untuk melihat satu perjalanan: mobil berangkat, melaju, lalu berhenti.',
      ],
    },
    {
      heading: 'Energi gerak',
      body: [
        'Mobil yang melaju menyimpan energi gerak. Makin berat dan makin cepat mobilnya, makin besar energinya.',
      ],
      formulas: ['E<sub>k</sub> = ½ m v²'],
      steps: [
        { text: 'Mobil 1.600 kg pada 50 km/jam (13,89 m/s):', formula: '½ × 1.600 × 13,89² = 154 kJ' },
        { text: 'Diambil dari baterai, karena 15% menjadi panas:', formula: '154 / 0,85 = 182 kJ' },
      ],
    },
    {
      heading: 'Mengerem dengan motor',
      body: [
        'Rem biasa menjepit piringan. Energi gerak berubah menjadi panas dan terbuang.',
        'Motor listrik bisa bekerja terbalik. Saat mengerem, roda memutar motor, dan motor menjadi generator yang mengisi baterai. Cara ini disebut rem regeneratif.',
      ],
    },
    {
      heading: 'Berapa yang kembali?',
      body: [
        'Tidak semuanya bisa kembali. Sebagian tetap menjadi panas di kabel, motor, dan rem. Besarnya berbeda-beda untuk tiap mobil dan cara mengemudi. Di sini kita mulai dari separuhnya.',
      ],
      steps: [
        { text: 'Kembali ke baterai:', formula: '50% × 154 = 77 kJ' },
        { text: 'Yang benar-benar terpakai:', formula: '182 − 77 = 104 kJ (dibulatkan dari angka lengkap)' },
      ],
    },
    {
      heading: 'Rem biasa tetap ada',
      body: [
        'Mobil listrik tetap punya rem gesek. Rem itu dipakai untuk mengerem mendadak, untuk menahan mobil yang diam, dan saat baterai sudah penuh sehingga tidak bisa diisi lagi.',
      ],
    },
  ],
  tryThis: [
    'Turunkan energi rem yang kembali menjadi 0%. Berapa energi yang terpakai untuk sekali jalan dan berhenti?',
    'Naikkan laju dari 50 menjadi 100 km/jam. Menjadi berapa kali energi geraknya?',
    'Mengapa rem regeneratif lebih berguna di jalan kota yang macet daripada di jalan tol yang lancar?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/range'),
  sliders: [
    range('speed', 'Laju', 'km/jam', 20, 130, 5, 90),
    range('slope', 'Kemiringan jalan', '%', -3, 6, 0.5, 0),
    range('cabin', 'Daya kabin (AC, lampu)', 'kW', 0, 5, 0.5, 1),
    range('capacity', 'Isi baterai', 'kWh', 30, 100, 5, 60),
  ],
  lesson: [
    {
      heading: 'Laju tetap pun butuh energi',
      body: [
        'Pada laju tetap, gaya dorong roda sama dengan jumlah gaya yang melawan mobil: hambatan udara, hambatan gelinding ban, dan tanjakan.',
        'Tekan Mulai untuk melihat mobil melaju, dengan panah gaya di atasnya.',
      ],
      formulas: ['F = ½ ρ v² C<sub>d</sub> A + C<sub>rr</sub> m g cos θ + m g sin θ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Mobil contoh 1.600 kg pada 90 km/jam (25 m/s) di jalan datar, dengan daya kabin 1 kW:',
      ],
      steps: [
        { text: 'Hambatan udara:', formula: '½ × 1,225 × 25² × 0,27 × 2,2 = 227 N' },
        { text: 'Hambatan gelinding:', formula: '0,010 × 1.600 × 9,81 = 157 N' },
        { text: 'Daya di roda:', formula: '384 N × 25 m/s = 9,6 kW' },
        { text: 'Daya baterai:', formula: '9,6 / 0,85 + 1 = 12,3 kW' },
      ],
    },
    {
      heading: 'kWh per 100 km',
      body: [
        'Pemakaian mobil listrik ditulis dalam kWh per 100 km. Angka ini didapat dari daya dibagi laju. Jarak tempuhnya adalah isi baterai dibagi pemakaian.',
      ],
      steps: [
        { text: 'Pemakaian:', formula: '12,3 kW / 90 km/jam × 100 = 13,7 kWh per 100 km' },
        { text: 'Jangkauan baterai 60 kWh:', formula: '60 / 13,7 × 100 = sekitar 440 km' },
      ],
    },
    {
      heading: 'Terlalu cepat boros, terlalu pelan juga',
      body: [
        'Hambatan udara sebanding dengan kuadrat laju, jadi melaju kencang itu boros. Tetapi AC dan lampu memakai daya setiap detik. Bila mobil terlalu pelan, perjalanannya lama dan kabinnya memakan lebih banyak energi per kilometer.',
        'Karena itu ada laju yang paling hemat. Dengan daya kabin 1 kW, lajunya sekitar 38 km/jam.',
      ],
    },
    {
      heading: 'Tanjakan dan turunan',
      body: [
        'Kemiringan 5% berarti naik 5 m setiap 100 m mendatar. Untuk mobil ini gaya tambahannya 784 N, dua kali lipat semua hambatan lain pada 90 km/jam. Di turunan, gaya berat membantu. Bila cukup curam, motor menjadi generator dan baterainya terisi.',
      ],
    },
  ],
  tryThis: [
    'Naikkan laju dari 90 menjadi 130 km/jam. Berapa jangkauannya sekarang?',
    'Pada 20 km/jam, naikkan daya kabin dari 1 menjadi 5 kW. Apa yang terjadi pada jangkauannya?',
    'Setel kemiringan −3% pada 90 km/jam. Mengapa daya baterainya negatif?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/launch'),
  sliders: [
    range('torque', 'Torsi motor terbesar', 'N·m', 150, 500, 10, 250),
    range('power', 'Daya motor terbesar', 'kW', 60, 300, 10, 150),
    range('gear', 'Perbandingan roda gigi', '', 6, 14, 0.5, 9),
    {
      id: 'road',
      label: 'Permukaan jalan',
      kind: 'choice',
      options: [
        { value: 'dry', label: 'Aspal kering' },
        { value: 'wet', label: 'Aspal basah' },
        { value: 'snow', label: 'Salju' },
      ],
      default: 'dry',
    },
  ],
  lesson: [
    {
      heading: 'Dorongan penuh sejak diam',
      body: [
        'Mesin bensin harus berputar dulu agar bertenaga. Motor listrik bisa memberi torsi terbesarnya sejak diam. Karena itu banyak mobil listrik cukup memakai satu pasangan roda gigi tetap, tanpa memindahkan gigi.',
        'Tekan Mulai untuk memacu mobil dari diam sampai 100 km/jam.',
      ],
    },
    {
      heading: 'Batas pertama: torsi',
      body: [
        'Torsi motor sebanding dengan arus, dan arus dibatasi agar motor dan pengaturnya tidak terlalu panas. Selama torsinya tetap, gaya dorongnya juga tetap. Roda gigi memperbesar torsi i kali.',
      ],
      formulas: ['F = τ i / r'],
      steps: [
        { text: '250 N·m, i = 9, r = 0,33 m:', formula: 'F = 250 × 9 / 0,33 = 6.818 N' },
      ],
    },
    {
      heading: 'Batas kedua: daya',
      body: [
        'Makin cepat motor berputar, makin besar tegangan lawan yang dibangkitkannya. Pada laju tertentu tegangan baterai tidak cukup lagi untuk mempertahankan torsi. Pengatur lalu melemahkan medan magnet motor, sehingga motor bisa berputar lebih cepat dengan torsi yang lebih kecil. Dayanya kira-kira tetap.',
      ],
      formulas: ['v<sub>dasar</sub> = P r / (τ i)', 'F = P / v'],
      steps: [
        { text: '150 kW:', formula: 'v = 150.000 × 0,33 / (250 × 9) = 22 m/s = 79 km/jam' },
        { text: 'Dorongan pada 100 km/jam:', formula: '150.000 / 27,78 = 5.400 N' },
      ],
    },
    {
      heading: 'Batas ketiga: ban',
      body: [
        'Ban hanya bisa mendorong sebesar gesekannya dengan jalan. Bila dorongan motor lebih besar, roda akan selip, jadi mobil mengurangi torsinya. Di jalan licin, motor yang kuat tidak banyak menolong.',
      ],
      formulas: ['F<sub>maks</sub> = μ × (berat di poros penggerak)'],
      steps: [
        { text: 'Aspal kering, μ = 0,9:', formula: '0,9 × 0,55 × 1.600 × 9,807 = 7.767 N' },
      ],
    },
    {
      heading: 'Waktu 0–100 km/jam',
      body: [
        'Percepatannya berubah-ubah, jadi waktunya dijumlahkan sedikit demi sedikit oleh komputer.',
      ],
      formulas: ['a = (F − F<sub>hambat</sub>) / m'],
      steps: [
        { text: 'Mobil contoh:', formula: '7,0 s dan jarak 100 m' },
        { text: 'Pada aspal basah, μ = 0,5:', formula: '10,9 s' },
      ],
    },
  ],
  tryThis: [
    'Naikkan torsi dari 250 menjadi 500 N·m. Mengapa waktunya hanya turun dari 7,0 menjadi 6,3 s?',
    'Turunkan daya motor menjadi 60 kW. Pada laju berapa gaya dorongnya mulai turun?',
    'Pilih perbandingan roda gigi 14. Apa untung dan ruginya dibandingkan 9?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electric-car',
  title: 'Mobil Listrik',
  summary: 'Ikuti energi dari baterai ke roda dan kembali saat mengerem, hitung jarak tempuhnya, lalu pacu mobil sampai 100 km/jam.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
