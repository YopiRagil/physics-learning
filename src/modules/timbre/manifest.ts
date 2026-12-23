import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-timbre-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/waves'),
  sliders: [
    {
      id: 'instrument',
      label: 'Alat musik',
      kind: 'choice',
      options: [
        { value: 'fork', label: 'Garpu tala' },
        { value: 'flute', label: 'Seruling' },
        { value: 'clarinet', label: 'Klarinet' },
        { value: 'violin', label: 'Biola' },
      ],
      default: 'violin',
    },
    range('frequency', 'Frekuensi', 'Hz', 110, 880, 10, 220),
    range('loudness', 'Kuat bunyi', '%', 20, 100, 5, 70),
  ],
  lesson: [
    {
      heading: 'Tiga sifat bunyi musik',
      body: [
        'Bunyi alat musik punya tinggi nada, kuat bunyi, dan warna bunyi. Tinggi nada ditentukan frekuensi, kuat bunyi ditentukan amplitudo, dan warna bunyi ditentukan bentuk gelombangnya.',
        'Tekan Mulai untuk melihat gelombangnya merambat.',
      ],
    },
    {
      heading: 'Tinggi nada',
      body: [
        'Frekuensi adalah banyaknya getaran tiap detik. Makin besar frekuensinya, makin pendek periodenya, dan makin tinggi nadanya. Naik satu oktaf berarti frekuensinya dua kali lipat.',
      ],
      formulas: ['T = 1 / f'],
      steps: [
        { text: 'Nada A3, 220 Hz:', formula: '1 / 220 = 0,00455 s = 4,55 ms' },
      ],
    },
    {
      heading: 'Warna bunyi',
      body: [
        'Biola dan seruling bisa memainkan nada yang sama dengan kuat yang sama, tetapi kita tetap bisa membedakannya. Periodenya sama, bentuk gelombangnya berbeda. Perbedaan itu disebut warna bunyi atau timbre.',
      ],
    },
    {
      heading: 'Dari mana bentuk itu berasal',
      body: [
        'Alat musik tidak hanya bergetar pada satu frekuensi. Bersama nada dasarnya ikut berbunyi nada harmonik: dua kali, tiga kali, empat kali frekuensi dasar, dan seterusnya. Campuran tiap alat berbeda. Pada klarinet, harmonik ganjil jauh lebih kuat. Garpu tala hampir hanya punya nada dasar.',
      ],
    },
  ],
  tryThis: [
    'Naikkan frekuensi dari 220 ke 440 Hz. Apa yang terjadi pada periodenya?',
    'Kecilkan kuat bunyi. Apakah bentuk gelombangnya berubah?',
    'Bandingkan klarinet dan seruling pada nada yang sama. Mana yang paling mirip garpu tala?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/harmonics'),
  sliders: [
    {
      id: 'shape',
      label: 'Bentuk tujuan',
      kind: 'choice',
      options: [
        { value: 'square', label: 'Kotak' },
        { value: 'saw', label: 'Gergaji' },
        { value: 'triangle', label: 'Segitiga' },
      ],
      default: 'square',
    },
    range('count', 'Banyaknya gelombang sinus', 'gelombang', 1, 15, 1, 3),
  ],
  lesson: [
    {
      heading: 'Semua gelombang berulang tersusun dari sinus',
      body: [
        'Joseph Fourier menemukan bahwa gelombang berulang apa pun bisa disusun dari gelombang sinus yang frekuensinya kelipatan bulat frekuensi dasar.',
        'Tekan Mulai untuk melihat gelombang penyusun dan jumlahnya bergerak bersama.',
      ],
    },
    {
      heading: 'Resep gelombang kotak',
      body: [
        'Gelombang kotak hanya memakai harmonik ganjil. Kekuatannya turun seperti 1/n: harmonik ke-3 sepertiga, harmonik ke-5 seperlima.',
      ],
      formulas: ['y = (4/π) [sin θ + (1/3) sin 3θ + (1/5) sin 5θ + …]'],
      steps: [
        { text: 'Tinggi harmonik pertama:', formula: '4 / π = 1,27' },
        { text: 'Tinggi harmonik ke-3:', formula: '1,27 / 3 = 0,42' },
      ],
    },
    {
      heading: 'Berapa banyak yang dibutuhkan?',
      body: [
        'Daya tiap harmonik sebanding dengan kuadrat tingginya. Pada gelombang kotak, harmonik pertama saja sudah membawa 81% daya, dan tiga gelombang membawa 93%.',
      ],
      formulas: ['P<sub>n</sub> ∝ b<sub>n</sub><sup>2</sup> / 2'],
      steps: [
        { text: 'Harmonik pertama:', formula: '1,273<sup>2</sup> / 2 = 0,81' },
      ],
    },
    {
      heading: 'Lonjakan yang tidak mau hilang',
      body: [
        'Di dekat loncatan, jumlahnya selalu melewati tujuan. Menambah gelombang membuat puncak itu makin sempit, tetapi tingginya menetap di sekitar 9% dari besar loncatan. Ini disebut fenomena Gibbs. Gelombang kotak meloncat dari −1 ke 1, jadi puncaknya sekitar 1,18.',
      ],
    },
    {
      heading: 'Dipakai untuk apa',
      body: [
        'Penyintesis musik membuat bunyi dari resep seperti ini. Kebalikannya, memecah bunyi menjadi harmonik, dipakai untuk mengenali suara dan memampatkan berkas musik.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan ketiga bentuk dengan 3 gelombang. Mana yang paling cepat mendekati tujuannya?',
    'Pada gelombang kotak, naikkan dari 3 ke 15 gelombang. Apakah puncaknya turun mendekati 1?',
    'Bentuk mana yang juga memakai harmonik genap? Lihat batang di grafik.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pluck'),
  sliders: [
    range('place', 'Tempat petikan dari jembatan', '% panjang', 5, 50, 1, 20),
    range('fret', 'Fret yang ditekan', 'fret', 0, 12, 1, 0),
    range('tension', 'Tegangan senar', 'N', 50, 120, 1, 80),
  ],
  lesson: [
    {
      heading: 'Senar yang dipetik',
      body: [
        'Saat dipetik, senar ditarik menjadi segitiga lalu dilepas. Bentuk itu pecah menjadi dua lekukan yang berjalan berlawanan arah dan memantul di kedua ujung.',
        'Tekan Mulai untuk melihat geraknya dengan sangat lambat.',
      ],
    },
    {
      heading: 'Nada dasarnya',
      body: [
        'Frekuensi dasar bergantung pada panjang L, gaya tegang F, dan massa tiap meter μ.',
      ],
      formulas: ['f = (1 / 2L) √(F / μ)'],
      steps: [
        { text: 'Laju gelombang di senar:', formula: '√(80 / 0,0039) = 143 m/s' },
        { text: 'Senar 65 cm:', formula: '143 / (2 × 0,65) = 110 Hz, nada A2' },
      ],
    },
    {
      heading: 'Fret',
      body: [
        'Menekan satu fret memendekkan senar sehingga nadanya naik setengah nada. Dua belas setengah nada menjadi satu oktaf, jadi tiap fret mengalikan frekuensi dengan akar pangkat dua belas dari 2.',
      ],
      formulas: ['f<sub>k</sub> = f<sub>0</sub> × 2<sup>k/12</sup>'],
      steps: [
        { text: 'Fret 5:', formula: '110,2 × 2<sup>5/12</sup> = 147,1 Hz, nada D3' },
        { text: 'Fret 12:', formula: '110,2 × 2 = 220,3 Hz, senarnya tinggal separuh' },
      ],
    },
    {
      heading: 'Tempat petikan menentukan warna',
      body: [
        'Harmonik yang simpulnya tepat di tempat petikan tidak ikut bergetar. Bila p adalah letak petikan sebagai bagian dari panjang senar:',
      ],
      formulas: ['b<sub>n</sub> ∝ sin(n π p) / n<sup>2</sup>'],
      steps: [
        { text: 'Petik di 20% = 1/5:', formula: 'sin(5 π / 5) = 0, harmonik ke-5 hilang' },
        { text: 'Petik di tengah = 1/2:', formula: 'semua harmonik genap hilang' },
      ],
    },
    {
      heading: 'Mendengarnya sendiri',
      body: [
        'Petik senar gitar di dekat jembatan, lalu di tengah. Di dekat jembatan bunyinya tajam karena harmonik tinggi kuat. Di tengah bunyinya lembut. Nadanya tetap sama.',
      ],
    },
  ],
  tryThis: [
    'Petik di 25%. Harmonik mana yang hilang?',
    'Di fret berapa nadanya menjadi E3 (sekitar 165 Hz)?',
    'Berapa tegangan senar agar nadanya turun menjadi sekitar 98 Hz (G2)?',
  ],
};

const manifest: ModuleManifest = {
  id: 'timbre',
  title: 'Nada dan Warna Bunyi Alat Musik',
  summary: 'Bandingkan nada yang sama dari empat alat musik, susun gelombang kotak dari gelombang sinus, dan petik senar gitar di tempat berbeda.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
