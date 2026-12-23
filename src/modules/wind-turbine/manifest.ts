import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-wind-turbine-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/rotor'),
  sliders: [
    range('wind', 'Laju angin (v)', 'm/s', 0, 28, 0.5, 8),
    range('blade', 'Panjang bilah (R)', 'm', 20, 115, 5, 60),
    range('rated', 'Daya generator', 'MW', 1, 15, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Angin membawa energi',
      body: [
        'Udara punya massa. Udara yang bergerak membawa energi gerak, dan bilah turbin mengambil sebagian. Bilah memutar generator, dan generator menghasilkan listrik.',
        'Tekan Mulai untuk menaikkan angin dari tenang sampai badai.',
      ],
    },
    {
      heading: 'Pangkat tiga laju angin',
      body: [
        'Angin yang dua kali lebih cepat membawa udara dua kali lebih banyak tiap detik, dan tiap kilogramnya menyimpan energi empat kali. Dayanya menjadi delapan kali.',
      ],
      formulas: ['P = ½ ρ A v³ C<sub>p</sub>'],
    },
    {
      heading: 'Empat keadaan turbin',
      body: [
        'Di bawah 3 m/s turbin diam. Setelah itu dayanya naik cepat sampai generator penuh. Bila angin makin kencang, bilah diputar pada porosnya supaya sebagian angin lewat begitu saja. Pada 25 m/s turbin dihentikan.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bilah 60 m, angin 8 m/s, dan turbin mengambil 45% daya angin.',
      ],
      steps: [
        { text: 'Luas sapuan:', formula: 'π × 60² = 11.310 m²' },
        { text: 'Daya angin:', formula: '½ × 1,225 × 11.310 × 8³ = 3,55 MW' },
        { text: 'Daya listrik:', formula: '0,45 × 3,55 = 1,60 MW' },
      ],
    },
  ],
  tryThis: [
    'Turunkan angin dari 8 ke 4 m/s. Menjadi berapa bagian dayanya?',
    'Panjangkan bilah dari 40 m ke 80 m pada angin 6 m/s. Berapa kali dayanya bertambah?',
    'Mengapa turbin tidak dibiarkan bekerja saat badai, padahal anginnya sangat kuat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/betz'),
  sliders: [
    range('rest', 'Sisa laju angin di belakang (x)', '%', 15, 95, 1, 33),
    range('wind', 'Laju angin (v)', 'm/s', 4, 15, 0.5, 8),
    range('blade', 'Panjang bilah (R)', 'm', 20, 115, 5, 60),
  ],
  lesson: [
    {
      heading: 'Tidak bisa diambil semua',
      body: [
        'Bila turbin mengambil seluruh energi angin, udara akan berhenti tepat di belakangnya dan menghalangi udara berikutnya. Udara harus tetap mengalir pergi, jadi selalu ada energi yang lolos.',
        'Tekan Mulai untuk mengerem angin makin kuat.',
      ],
    },
    {
      heading: 'Tabung yang melebar',
      body: [
        'Udara di belakang turbin lebih lambat. Karena jumlah udara yang lewat tiap detik sama, tabung alirannya melebar. Di turbin, laju udaranya adalah rata-rata laju di depan dan di belakang.',
      ],
      formulas: ['v<sub>turbin</sub> = v (1 + x) / 2'],
    },
    {
      heading: 'Batas Betz',
      body: [
        'Daya yang diambil adalah aliran massa dikali energi gerak yang hilang.',
      ],
      formulas: ['C<sub>p</sub> = ½ (1 + x)(1 − x²)', 'paling besar pada x = 1/3: C<sub>p</sub> = 16/27 = 59,3%'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Sisa laju sepertiga (x = 1/3).',
      ],
      steps: [
        { text: 'Bagian pertama:', formula: '1 + 1/3 = 4/3' },
        { text: 'Bagian kedua:', formula: '1 − 1/9 = 8/9' },
        { text: 'Bagian daya yang diambil:', formula: '½ × 4/3 × 8/9 = 16/27 = 59,3%' },
      ],
    },
    {
      heading: 'Turbin sungguhan',
      body: [
        'Gesekan bilah, pusaran di ujung bilah, dan putaran udara di belakang mengurangi hasilnya. Turbin besar mencapai 75–80% dari batas Betz, atau sekitar 45% daya angin.',
      ],
    },
  ],
  tryThis: [
    'Pada sisa laju 50%, berapa persen daya yang diambil? Bandingkan dengan 33%.',
    'Cari dua nilai sisa laju yang sama-sama mengambil sekitar 56%.',
    'Apakah batas Betz berubah bila anginnya lebih kencang atau bilahnya lebih panjang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/blade'),
  sliders: [
    range('wind', 'Laju angin (v)', 'm/s', 4, 14, 0.5, 9),
    range('ratio', 'Laju ujung dibagi laju angin (λ)', '×', 3, 10, 0.5, 8),
    range('station', 'Letak pada bilah', '% panjang', 15, 100, 1, 50),
  ],
  lesson: [
    {
      heading: 'Bilah merasakan angin yang lain',
      body: [
        'Bilah bergerak menyamping memotong angin. Bagi bilah, udara datang dari gabungan angin dan geraknya sendiri. Ujung bilah bergerak jauh lebih cepat daripada pangkalnya, jadi arah udaranya pun berbeda.',
        'Tekan Mulai untuk menelusuri bilah dari pangkal ke ujung.',
      ],
    },
    {
      heading: 'Sudut angin',
      body: [
        'Pada keadaan terbaik menurut Betz, udara di turbin sudah melambat menjadi 2/3 laju angin.',
      ],
      formulas: ['tan φ = (2/3) v / (λ v r / R)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Angin 9 m/s, λ = 8, di tengah bilah (r / R = 0,5).',
      ],
      steps: [
        { text: 'Udara yang menembus turbin:', formula: '2/3 × 9 = 6 m/s' },
        { text: 'Laju bagian bilah itu:', formula: '8 × 9 × 0,5 = 36 m/s' },
        { text: 'Udara yang dirasakan:', formula: '√(6² + 36²) = 36,5 m/s' },
        { text: 'Sudutnya:', formula: 'tan φ = 6 / 36, φ = 9,5°' },
      ],
    },
    {
      heading: 'Karena itu bilahnya dipuntir',
      body: [
        'Supaya tiap bagian bertemu udara pada sudut yang tepat, pangkal bilah dipuntir kuat dan ujungnya hampir rata. Gaya angkat sebanding dengan kuadrat laju udara, jadi ujung bilah bekerja paling keras dan cukup dibuat ramping.',
      ],
    },
    {
      heading: 'Mengapa tidak berputar lebih cepat?',
      body: [
        'Ujung bilah yang terlalu cepat menjadi bising dan menuntut bilah yang lebih kuat. Karena itu turbin besar berputar pelan, walaupun ujungnya melaju ratusan km/jam.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan sudut angin di 20% dan di 100% panjang bilah. Berapa selisihnya?',
    'Turunkan λ dari 8 ke 5. Apakah bilah butuh puntiran lebih besar atau lebih kecil?',
    'Pada λ = 8, naikkan angin dari 9 ke 12 m/s. Mengapa sudutnya tidak berubah?',
  ],
};


const manifest: ModuleManifest = {
  id: 'wind-turbine',
  title: 'Turbin Angin: Dari Hembusan ke Listrik',
  summary: 'Jalankan turbin dari angin tenang sampai badai, temukan batas Betz, dan lihat mengapa bilahnya dipuntir.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
