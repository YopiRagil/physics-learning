import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-planets-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/compare'),
  sliders: [
    {
      id: 'world',
      label: 'Pilih benda langit',
      kind: 'choice',
      options: [
        { value: 'mercury', label: 'Merkurius' },
        { value: 'venus', label: 'Venus' },
        { value: 'earth', label: 'Bumi' },
        { value: 'moon', label: 'Bulan' },
        { value: 'mars', label: 'Mars' },
        { value: 'jupiter', label: 'Jupiter' },
        { value: 'saturn', label: 'Saturnus' },
        { value: 'uranus', label: 'Uranus' },
        { value: 'neptune', label: 'Neptunus' },
      ],
      default: 'mars',
    },
    range('mass', 'Massa badan', 'kg', 20, 120, 1, 50),
  ],
  lesson: [
    {
      heading: 'Dua keluarga planet',
      body: [
        'Merkurius, Venus, Bumi, dan Mars kecil dan berbatu. Jupiter, Saturnus, Uranus, dan Neptunus jauh lebih besar dan sebagian besar terdiri dari gas dan zat cair. Garis tengah Jupiter 11 kali Bumi.',
        'Tekan Mulai untuk membandingkan lompatan di dua tempat.',
      ],
    },
    {
      heading: 'Massa tetap, berat berubah',
      body: [
        'Massamu sama di mana-mana. Beratmu bergantung pada gravitasi setempat.',
      ],
      formulas: ['W = m g'],
      steps: [
        { text: '50 kg di Bumi:', formula: '50 × 9,81 = 491 N' },
        { text: '50 kg di Mars:', formula: '50 × 3,71 = 186 N' },
      ],
    },
    {
      heading: 'Lompatan di tempat lain',
      body: [
        'Dengan tolakan yang sama, lompatan 0,4 m di Bumi menjadi 1,06 m di Mars dan 2,4 m di Bulan. Waktu melayangnya juga lebih lama.',
      ],
      formulas: ['h = v<sup>2</sup> / 2g'],
    },
    {
      heading: 'Besar tidak selalu berarti berat',
      body: [
        'Saturnus 95 kali lebih berat daripada Bumi, tetapi gravitasinya hanya sedikit lebih besar. Puncak awannya sangat jauh dari pusat, dan massa jenisnya rendah, 0,7 g/cm³. Itu lebih kecil daripada air.',
      ],
    },
    {
      heading: 'Asteroid dan planet kerdil',
      body: [
        'Asteroid adalah batu sisa pembentukan tata surya. Sebagian besar berada di antara Mars dan Jupiter. Yang terbesar, Ceres, bergaris tengah sekitar 950 km dan termasuk planet kerdil.',
      ],
    },
  ],
  tryThis: [
    'Di benda langit mana kamu bisa melompat paling tinggi?',
    'Planet mana yang gravitasinya paling dekat dengan Bumi? Jawabannya mungkin mengejutkan.',
    'Bandingkan lama satu putaran Jupiter dan Venus.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/air'),
  sliders: [
    range('radius', 'Jari-jari planet', '× Bumi', 0.1, 11, 0.01, 1),
    range('density', 'Massa jenis', 'g/cm³', 0.7, 8, 0.1, 5.5),
    range('temperature', 'Suhu', 'K', 50, 800, 1, 287),
  ],
  lesson: [
    {
      heading: 'Laju untuk lepas',
      body: [
        'Benda yang dilempar cukup cepat tidak pernah jatuh kembali. Batasnya disebut laju lepas. Bagi Bumi, sekitar 11,2 km/s.',
        'Tekan Mulai untuk melihat gas yang tertahan dan yang lepas.',
      ],
      formulas: ['v<sub>lepas</sub> = √(2 G M / R)'],
    },
    {
      heading: 'Molekul juga bergerak cepat',
      body: [
        'Molekul gas bergerak makin cepat bila panas, dan molekul ringan lebih cepat daripada molekul berat.',
      ],
      formulas: ['v = √(3 k T / m)'],
      steps: [
        { text: 'H<sub>2</sub> pada 287 K:', formula: '1,88 km/s' },
        { text: 'N<sub>2</sub> pada 287 K:', formula: '0,51 km/s' },
      ],
    },
    {
      heading: 'Patokan enam kali',
      body: [
        'Laju tadi hanya rata-rata. Sebagian kecil molekul jauh lebih cepat dan terus bocor sedikit demi sedikit. Sebagai patokan kasar, gas bertahan miliaran tahun bila laju lepas lebih dari 6 kali laju molekulnya.',
      ],
      steps: [
        { text: 'H<sub>2</sub> di Bumi:', formula: '6 × 1,88 = 11,3 km/s, di atas 11,2, jadi lepas' },
        { text: 'N<sub>2</sub> di Bumi:', formula: '6 × 0,51 = 3,0 km/s, jadi tertahan' },
      ],
    },
    {
      heading: 'Mengapa Bulan tidak berudara',
      body: [
        'Laju lepas Bulan hanya 2,4 km/s, dan siang harinya sangat panas. Jupiter sebaliknya: laju lepasnya hampir 60 km/s dan suhunya rendah, sehingga hidrogen pun tertahan.',
      ],
    },
    {
      heading: 'Yang tidak dihitung',
      body: [
        'Lapisan udara teratas lebih panas daripada permukaan, dan angin matahari mengikis udara planet yang tidak punya medan magnet. Mars kehilangan sebagian besar udaranya, walaupun patokan ini menyebut karbon dioksida tertahan.',
      ],
    },
  ],
  tryThis: [
    'Naikkan suhu Bumi sampai 800 K. Gas apa lagi yang lepas?',
    'Buat planet dengan jari-jari 0,27 dan massa jenis 3,3, lalu naikkan suhunya. Kapan semua gas lepas?',
    'Berapa jari-jari terkecil yang menahan uap air pada 287 K dengan massa jenis 5,5?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/belt'),
  sliders: [
    range('a', 'Jarak asteroid dari Matahari', 'au', 2, 3.4, 0.005, 2.77),
  ],
  lesson: [
    {
      heading: 'Sabuk yang hampir kosong',
      body: [
        'Ada banyak sekali asteroid di antara Mars dan Jupiter, tetapi jarak antarasteroid rata-rata sekitar satu juta kilometer. Massa semuanya hanya sekitar 3% massa Bulan.',
        'Tekan Mulai untuk melihat asteroid menyusul Jupiter.',
      ],
    },
    {
      heading: 'Celah Kirkwood',
      body: [
        'Pada jarak tertentu hampir tidak ada asteroid. Di sana periodenya membentuk perbandingan sederhana dengan periode Jupiter.',
      ],
      formulas: ['a = a<sub>J</sub> (q / p)<sup>2/3</sup>'],
      steps: [
        { text: '3:1', formula: '5,203 × (1/3)<sup>2/3</sup> = 2,50 au' },
        { text: '5:2', formula: '2,82 au' },
        { text: '7:3', formula: '2,96 au' },
        { text: '2:1', formula: '3,28 au' },
      ],
    },
    {
      heading: 'Mengapa perbandingan sederhana penting',
      body: [
        'Tarikan Jupiter paling kuat saat keduanya bertemu pada arah yang sama. Pada resonansi p:q, pertemuan selalu terjadi di p − q arah yang sama. Dorongannya menumpuk, seperti mendorong ayunan pada saat yang tepat. Lama-kelamaan orbitnya makin lonjong, lalu asteroid itu keluar dari celah.',
      ],
    },
    {
      heading: 'Waktu antarpertemuan',
      body: [
        'Selang antarpertemuan mengikuti selisih laju sudut keduanya.',
      ],
      formulas: ['1 / S = 1 / T − 1 / T<sub>J</sub>'],
      steps: [
        { text: 'a = 2,77 au, tempat Ceres:', formula: 'T = 4,61 tahun, S = 7,5 tahun' },
        { text: 'Resonansi 2:1:', formula: 'S = 11,9 tahun, sama dengan periode Jupiter' },
      ],
    },
    {
      heading: 'Resonansi tidak selalu mengusir',
      body: [
        'Pada resonansi 3:2 di 3,97 au justru ada kelompok asteroid Hilda yang orbitnya terlindung. Pengaruh resonansi bergantung pada susunan orbitnya, jadi pola pertemuan saja belum menjelaskan semuanya.',
      ],
    },
  ],
  tryThis: [
    'Cari celah 3:1. Berapa arah pertemuannya?',
    'Geser sedikit dari 2,50 ke 2,54 au. Apa yang terjadi pada titik-titik di grafik?',
    'Pada resonansi mana Jupiter dan asteroid selalu bertemu di satu arah saja?',
  ],
};

const manifest: ModuleManifest = {
  id: 'planets',
  title: 'Planet dan Asteroid',
  summary: 'Bandingkan ukuran dan gravitasi planet, rancang planet yang bisa menahan udara, dan cari celah di sabuk asteroid.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
