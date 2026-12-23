import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-ear-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cochlea'),
  sliders: [
    range('frequency', 'Frekuensi nada (f)', 'Hz', 50, 16000, 50, 1000),
    range('level', 'Taraf bunyi', 'dB', 20, 100, 5, 60),
  ],
  lesson: [
    {
      heading: 'Rumah siput di dalam telinga',
      body: [
        'Jauh di dalam telinga ada saluran berisi cairan yang melingkar seperti rumah siput, disebut koklea. Di sepanjangnya terbentang selaput tipis. Bunyi yang masuk membuat gelombang yang berjalan di selaput itu.',
        'Tekan Mulai dan ikuti gelombangnya.',
      ],
    },
    {
      heading: 'Tiap nada punya tempat',
      body: [
        'Di dekat pintu masuk, selaputnya sempit dan kaku, sehingga cocok untuk nada tinggi. Di ujung dalam, selaputnya lebar dan lentur, cocok untuk nada rendah. Sel rambut di tempat yang bergetar paling kuat mengirim tanda ke otak.',
      ],
    },
    {
      heading: 'Peta nada',
      body: [
        'Tiap jarak yang sama di selaput mengalikan frekuensi dengan angka yang hampir sama. Karena itu satu oktaf terasa sama lebar, baik pada nada rendah maupun tinggi.',
      ],
      formulas: ['f = 165,4 (10<sup>2,1 x</sup> − 0,88)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Nada 1.000 Hz.',
      ],
      steps: [
        { text: 'Bagi dengan 165,4 lalu tambah 0,88:', formula: '1.000 / 165,4 + 0,88 = 6,93' },
        { text: 'Ambil logaritmanya dan bagi 2,1:', formula: 'x = 0,84 / 2,1 = 0,40' },
        { text: 'Jarak dari pintu masuk:', formula: '(1 − 0,40) × 35 mm = 21 mm' },
      ],
    },
    {
      heading: 'Jangkauan pendengaran',
      body: [
        'Manusia umumnya mendengar 20 Hz sampai 20.000 Hz. Bunyi yang terlalu keras dapat merusak sel rambut. Bila ada keluhan pendengaran, periksakan ke dokter.',
      ],
    },
  ],
  tryThis: [
    'Di mana nada 100 Hz bergetar, dan di mana nada 10.000 Hz?',
    'Naikkan nada dari 2.000 ke 4.000 Hz, lalu dari 4.000 ke 8.000 Hz. Apakah letaknya bergeser sama jauh?',
    'Naikkan taraf bunyi 20 dB. Berapa kali tekanan bunyinya bertambah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/middle'),
  sliders: [
    {
      id: 'mode',
      label: 'Tulang pendengaran',
      kind: 'choice',
      options: [
        { value: 'bones', label: 'Ada' },
        { value: 'none', label: 'Tidak ada' },
      ],
      default: 'bones',
    },
    range('ratio', 'Luas gendang dibagi luas jendela oval', '×', 10, 25, 1, 17),
    range('lever', 'Pengungkit tulang', '×', 1, 2, 0.1, 1.3),
    range('level', 'Taraf bunyi', 'dB', 30, 90, 5, 60),
  ],
  lesson: [
    {
      heading: 'Bunyi sulit masuk ke cairan',
      body: [
        'Udara mudah digerakkan, cairan tidak. Bila bunyi di udara langsung mengenai cairan, hampir semuanya memantul. Itulah sebabnya suara dari tepi kolam hampir tidak terdengar saat kita menyelam.',
        'Tekan Mulai, lalu bandingkan dengan dan tanpa tulang pendengaran.',
      ],
      formulas: ['T = 4 Z₁ Z₂ / (Z₁ + Z₂)²'],
    },
    {
      heading: 'Dari luas ke sempit',
      body: [
        'Gendang telinga menangkap gaya di bidang yang luas. Tiga tulang kecil meneruskannya ke jendela oval yang jauh lebih sempit. Gaya yang hampir sama di bidang yang lebih kecil berarti tekanan yang lebih besar. Tulangnya juga bekerja sebagai pengungkit.',
      ],
      formulas: ['p₂ / p₁ = (A₁ / A₂) × tuas'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Perbandingan luas 17 dan pengungkit 1,3.',
      ],
      steps: [
        { text: 'Tekanan naik:', formula: '17 × 1,3 = 22 kali' },
        { text: 'Dalam desibel:', formula: '20 log 22 = 27 dB' },
        { text: 'Tanpa tulang, energi yang masuk:', formula: '4 × 413 / 1.500.000 = 0,11%' },
        { text: 'Dengan tulang, menurut model ini:', formula: '42%' },
      ],
    },
    {
      heading: 'Menyamakan impedans',
      body: [
        'Perbandingan tekanan dan laju gerak disebut impedans. Tulang pendengaran membuat cairan terasa jauh lebih ringan bagi udara. Cara yang sama dipakai transformator di rangkaian listrik dan corong pada pengeras suara.',
      ],
    },
  ],
  tryThis: [
    'Berapa kali energi yang masuk bertambah karena ada tulang pendengaran?',
    'Naikkan perbandingan luas dari 17 ke 25. Berapa persen energi yang masuk sekarang?',
    'Mengapa jendela oval yang sama luas dengan gendang telinga tidak akan banyak membantu?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/direction'),
  sliders: [
    range('angle', 'Arah bunyi (θ, kanan positif)', '°', -90, 90, 5, 40),
    range('radius', 'Jari-jari kepala (r)', 'cm', 5, 12, 0.25, 8.75),
    range('frequency', 'Frekuensi nada (f)', 'Hz', 100, 4000, 50, 500),
  ],
  lesson: [
    {
      heading: 'Dua telinga, dua waktu',
      body: [
        'Bunyi dari samping tiba lebih dulu di telinga yang dekat. Telinga yang jauh menunggu sampai bunyi mengelilingi kepala. Selisihnya kurang dari seperseribu detik, tetapi otak bisa mengukurnya.',
        'Tekan Mulai dan bandingkan kedua grafik.',
      ],
    },
    {
      heading: 'Lintasan tambahan',
      body: [
        'Lintasan ke telinga jauh terdiri atas bagian lurus r sin θ dan bagian lengkung r θ di permukaan kepala.',
      ],
      formulas: ['Δt = (r / v)(θ + sin θ)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bunyi dari 40° ke kanan, jari-jari kepala 8,75 cm.',
      ],
      steps: [
        { text: 'Sudut dalam radian:', formula: '40° = 0,70' },
        { text: 'Lintasan tambahan:', formula: '8,75 × (0,70 + 0,64) = 11,7 cm' },
        { text: 'Selisih waktu:', formula: '0,117 / 343 = 342 µs' },
        { text: 'Selisih fase pada 500 Hz:', formula: '360° × 500 × 0,000342 = 62°' },
      ],
    },
    {
      heading: 'Nada tinggi menjadi rancu',
      body: [
        'Bila selisih fase melewati 180°, otak tidak tahu telinga mana yang lebih dulu. Untuk kepala ini, hal itu mulai terjadi di atas sekitar 760 Hz bagi bunyi dari samping. Pada nada tinggi, kepala juga membuat bayangan bunyi, sehingga telinga jauh mendengar lebih lemah, dan perbedaan itu yang dipakai.',
      ],
    },
    {
      heading: 'Depan atau belakang?',
      body: [
        'Bunyi dari depan dan dari belakang bisa memberi selisih waktu yang sama. Bentuk daun telinga dan gerakan kepala membantu membedakannya.',
      ],
    },
  ],
  tryThis: [
    'Berapa selisih waktu terbesar untuk kepala ini, dan dari arah mana?',
    'Pada arah 90°, naikkan nada dari 500 ke 1.500 Hz. Kapan selisih fasenya melewati 180°?',
    'Hewan berkepala kecil punya selisih waktu yang lebih kecil. Coba r = 5 cm: nada setinggi apa yang masih jelas arahnya?',
  ],
};


const manifest: ModuleManifest = {
  id: 'ear',
  title: 'Telinga: Dari Getaran Udara ke Nada',
  summary: 'Lihat nada bergetar di tempatnya dalam rumah siput, bandingkan telinga dengan dan tanpa tulang pendengaran, dan tebak arah bunyi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
