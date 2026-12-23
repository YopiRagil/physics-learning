import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-sundial-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/stick'),
  sliders: [
    range('stick', 'Tinggi tongkat', 'cm', 20, 100, 5, 50),
    range('hour', 'Jam matahari', 'jam', 6, 18, 0.5, 9),
    {
      id: 'place',
      label: 'Tempat',
      kind: 'choice',
      options: [
        { value: 'jakarta', label: 'Jakarta' },
        { value: 'tokyo', label: 'Tokyo' },
        { value: 'sydney', label: 'Sydney' },
      ],
      default: 'jakarta',
    },
    {
      id: 'date',
      label: 'Tanggal',
      kind: 'choice',
      options: [
        { value: 'mar', label: '21 Maret' },
        { value: 'jun', label: '21 Juni' },
        { value: 'des', label: '21 Desember' },
      ],
      default: 'mar',
    },
  ],
  lesson: [
    {
      heading: 'Bayangan sebagai penunjuk waktu',
      body: [
        'Matahari terbit di sekitar timur dan terbenam di sekitar barat. Bayangan selalu menjauhi Matahari, jadi pada pagi hari bayangan jatuh ke arah barat dan pada sore hari ke arah timur.',
        'Tekan Mulai untuk melihat bayangan dari pukul 6 sampai pukul 18.',
      ],
    },
    {
      heading: 'Mengapa panjangnya berubah',
      body: [
        'Saat Matahari rendah, sinarnya datang miring dan bayangan menjadi panjang. Saat Matahari tinggi, bayangan menjadi pendek. Bayangan terpendek terjadi pada tengah hari matahari.',
      ],
      formulas: ['panjang bayangan = tinggi tongkat / tan(tinggi Matahari)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Tongkat 50 cm di Jakarta, 21 Maret pukul 9 waktu matahari. Tinggi Matahari 44,7°.',
      ],
      steps: [
        { text: 'Tangen sudutnya:', formula: 'tan 44,7° = 0,99' },
        { text: 'Panjang bayangan:', formula: '50 / 0,99 = 50,6 cm' },
      ],
    },
    {
      heading: 'Tempat dan tanggal ikut berpengaruh',
      body: [
        'Pada 21 Juni, tengah hari di Jakarta, Matahari berada di langit utara dan bayangan tongkat 50 cm panjangnya 28,5 cm ke arah selatan. Pada 21 Desember, Matahari berada di langit selatan dan bayangannya 15,5 cm ke arah utara.',
        'Jadi, membaca waktu dari panjang bayangan saja tidak cukup. Arah bayangan lebih berguna, dan itulah yang dipakai jam matahari.',
      ],
    },
  ],
  tryThis: [
    'Cari jam ketika bayangan hampir sama panjang dengan tongkatnya, untuk Jakarta pada 21 Maret.',
    'Bandingkan bayangan tengah hari di Tokyo pada 21 Juni dan 21 Desember. Berapa kali lebih panjang?',
    'Pada pukul 7 tanggal 21 Desember di Tokyo, mengapa tidak ada bayangan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dial'),
  sliders: [
    range('latitude', 'Lintang (negatif = selatan)', '°', -40, 40, 1, -6),
    range('hour', 'Jam matahari', 'jam', 6, 18, 0.5, 9),
    range('day', 'Hari ke- dalam setahun', '', 1, 365, 1, 355),
  ],
  lesson: [
    {
      heading: 'Jarum sejajar sumbu Bumi',
      body: [
        'Bumi berputar satu kali tiap hari, sehingga Matahari tampak mengelilingi sumbu Bumi. Bila jarum jam matahari dibuat sejajar sumbu Bumi, bayangannya berputar dengan teratur sepanjang tahun.',
        'Supaya sejajar, jarum dimiringkan sebesar lintang tempat itu dari bidang datar. Di Jakarta sekitar 6°, di Tokyo sekitar 36°.',
        'Tekan Mulai untuk memutar bayangan dari pukul 6 sampai pukul 18.',
      ],
    },
    {
      heading: 'Lima belas derajat tiap jam',
      body: [
        'Satu putaran penuh adalah 360° dalam 24 jam. Pada piringan yang tegak lurus jarum, garis-garis jamnya berjarak sama.',
      ],
      formulas: ['sudut tiap jam = 360° / 24 = 15°', 'sudut bayangan = 15° × (jam − 12)'],
      steps: [
        { text: 'Pukul 9:', formula: '15° × (9 − 12) = −45°, artinya 45° sebelum garis 12' },
        { text: 'Pukul 14.30:', formula: '15° × (14,5 − 12) = 37,5°' },
      ],
    },
    {
      heading: 'Dua sisi piringan',
      body: [
        'Dari akhir Maret sampai akhir September, Matahari berada di utara khatulistiwa langit dan menyinari sisi utara piringan. Pada bulan-bulan lainnya, sisi selatan yang tersinari. Karena itu kedua sisinya perlu diberi garis jam.',
        'Di sekitar 21 Maret dan 23 September, sinar hanya menyusur piringan, jadi bayangannya sulit dibaca.',
      ],
    },
    {
      heading: 'Pelat mendatar',
      body: [
        'Jam matahari di taman sering memakai pelat mendatar. Jarumnya tetap sejajar sumbu Bumi, tetapi garis jamnya tidak berjarak sama. Garis jingga di grafik menunjukkannya.',
        'Di dekat khatulistiwa, jarumnya hampir rebah sehingga garis jam pada pelat mendatar berdesakan. Piringan miring lebih mudah dibaca di Indonesia.',
      ],
      formulas: ['tan(sudut garis) = sin(lintang) × tan(15° × (jam − 12))'],
    },
  ],
  tryThis: [
    'Pasang lintang kotamu. Berapa derajat jarumnya harus dimiringkan, dan ke arah mana?',
    'Geser hari sampai sisi piringan yang tersinari berganti. Pada tanggal berapa itu terjadi?',
    'Ubah lintang dari 6° ke 40°. Garis jingga di grafik mendekati garis biru atau menjauhinya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/equation'),
  sliders: [
    {
      id: 'place',
      label: 'Kota',
      kind: 'choice',
      options: [
        { value: 'aceh', label: 'Banda Aceh' },
        { value: 'jakarta', label: 'Jakarta' },
        { value: 'surabaya', label: 'Surabaya' },
        { value: 'makassar', label: 'Makassar' },
        { value: 'jayapura', label: 'Jayapura' },
      ],
      default: 'jakarta',
    },
    range('day', 'Hari ke- dalam setahun', '', 1, 365, 1, 42),
    range('clock', 'Jam arloji', 'jam', 10, 14, 0.5, 12),
  ],
  lesson: [
    {
      heading: 'Arloji dan Matahari tidak sama',
      body: [
        'Arloji berjalan rata dan memakai satu waktu untuk seluruh zona. Jam matahari mengikuti Matahari yang sebenarnya di tempatmu. Selisihnya punya dua sebab: letak kota dan gerak Bumi.',
        'Tekan Mulai untuk melihat Matahari pada jam arloji yang sama, dari Januari sampai Desember.',
      ],
    },
    {
      heading: 'Pengaruh bujur',
      body: [
        'WIB mengikuti bujur 105°, WITA 120°, dan WIT 135°. Bumi berputar 1° tiap 4 menit. Kota di sebelah barat bujur zonanya melihat Matahari mencapai puncak lebih lambat.',
      ],
      formulas: ['pengaruh bujur = 4 menit × (bujur zona − bujur kota)'],
      steps: [
        { text: 'Banda Aceh, bujur 95,32°:', formula: '4 × (105 − 95,32) = 38,7 menit terlambat' },
        { text: 'Surabaya, bujur 112,75°:', formula: '4 × (105 − 112,75) = −31 menit, jadi lebih cepat' },
      ],
    },
    {
      heading: 'Persamaan waktu',
      body: [
        'Orbit Bumi berbentuk elips dan sumbunya miring sekitar 23,4°. Keduanya membuat hari matahari sedikit lebih panjang atau lebih pendek dari 24 jam. Selisih yang menumpuk disebut persamaan waktu, E.',
        'Nilai E sekitar −14 menit pada pertengahan Februari dan sekitar +16 menit pada awal November.',
      ],
      formulas: ['E = waktu matahari sejati − waktu matahari rata-rata', 'selisih arloji dengan jam matahari = pengaruh bujur − E'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Jakarta (bujur 106,85°) pada hari ke-42, yaitu 11 Februari.',
      ],
      steps: [
        { text: 'Pengaruh bujur:', formula: '4 × (105 − 106,85) = −7,4 menit' },
        { text: 'Persamaan waktu:', formula: 'E = −14,4 menit' },
        { text: 'Selisih:', formula: '−7,4 − (−14,4) = 7,0 menit' },
        { text: 'Matahari tertinggi:', formula: 'pukul 12.07 WIB' },
      ],
    },
    {
      heading: 'Angka delapan di langit',
      body: [
        'Bila Matahari dicatat pada jam arloji yang sama sepanjang tahun, letaknya membentuk angka delapan yang disebut analema. Panjangnya berasal dari kemiringan sumbu Bumi, dan lebarnya dari persamaan waktu. Ujung bayangan tongkat menggambar bentuk yang serupa di tanah.',
      ],
    },
  ],
  tryThis: [
    'Pukul berapa Matahari mencapai titik tertinggi di Banda Aceh pada 11 Februari (hari ke-42)?',
    'Cari tanggal ketika jam matahari di Makassar hampir sama dengan arloji.',
    'Mengapa azan zuhur di Surabaya lebih awal daripada di Banda Aceh, padahal keduanya memakai WIB?',
  ],
};

const manifest: ModuleManifest = {
  id: 'sundial',
  title: 'Jam Matahari',
  summary: 'Baca waktu dari bayangan tongkat, miringkan jarum sesuai lintang kotamu, dan cari tahu mengapa hasilnya berbeda dari arloji.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
