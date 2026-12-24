import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-maglev-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/feedback'),
  sliders: [
    {
      id: 'control',
      label: 'Kendali arus',
      kind: 'choice',
      options: [
        { value: 'on', label: 'Menyala' },
        { value: 'off', label: 'Mati' },
      ],
      default: 'on',
    },
    range('gap', 'Celah tujuan', 'mm', 5, 20, 1, 10),
    range('error', 'Simpangan awal', 'mm', -3, 3, 0.5, 1),
    range('load', 'Beban', 'ton', 5, 40, 1, 20),
  ],
  lesson: [
    {
      heading: 'Kereta tanpa roda',
      body: [
        'Kereta maglev melayang karena gaya magnet, jadi tidak ada roda yang bergesekan dengan rel. Pada jenis ini lengan kereta memeluk jalurnya. Magnet di ujung lengan menarik rel dari bawah, sehingga keretanya terangkat.',
        'Tekan Mulai untuk melihat celahnya setelah kereta tersentak sedikit.',
      ],
    },
    {
      heading: 'Menarik saja tidak cukup',
      body: [
        'Makin dekat magnet ke rel, makin kuat tarikannya. Bila celahnya sedikit menyempit, magnet tertarik sampai menempel. Bila sedikit melebar, tarikannya melemah dan kereta jatuh. Dengan arus tetap, kereta tidak bisa melayang dengan stabil.',
      ],
    },
    {
      heading: 'Kendali yang bekerja terus',
      body: [
        'Sensor mengukur celahnya terus-menerus. Bila celah menyempit, arus dikurangi. Bila melebar, arus ditambah.',
      ],
      steps: [
        { text: 'Celah 10 mm, tanpa kendali:', formula: 'simpangan menjadi 2,7 kali lebih besar tiap 23 ms' },
        { text: 'Dengan kendali di simulasi:', formula: 'kembali ke 10 mm dalam kurang dari 0,1 s' },
      ],
    },
    {
      heading: 'Berapa kuat magnetnya?',
      body: [
        'Gaya tarik magnet sebanding dengan kuadrat medannya. Untuk luas kutub 1 m²:',
      ],
      formulas: ['F = B² A / (2 μ<sub>0</sub>)'],
      steps: [
        { text: 'Beban 20 ton:', formula: 'F = 196.000 N, jadi B = 0,70 T' },
        { text: 'Arus kali lilitan pada celah 10 mm:', formula: 'sekitar 11.200 A' },
      ],
    },
  ],
  tryThis: [
    'Matikan kendalinya, lalu setel simpangan awal −1 mm. Apa yang terjadi pada kereta?',
    'Matikan kendali dan setel simpangan 0. Mengapa keadaan ini tidak bisa dipakai pada kereta sungguhan?',
    'Lebarkan celah dari 10 menjadi 20 mm. Berapa kali lipat arus yang diperlukan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/propulsion'),
  sliders: [
    range('frequency', 'Frekuensi arus', 'Hz', 0, 250, 5, 200),
    range('pitch', 'Jarak antarkutub', 'm', 0.1, 0.4, 0.02, 0.26),
    range('angle', 'Sudut beban', '°', -90, 90, 5, 40),
  ],
  lesson: [
    {
      heading: 'Motor yang digelar lurus',
      body: [
        'Motor biasa memakai medan magnet yang berputar. Bila motornya dibuka dan digelar di sepanjang jalur, medan itu berjalan lurus. Kumparannya diam; yang berpindah hanya kutub magnetnya.',
        'Tekan Mulai untuk melihat kumparan jalur menyala bergantian mengikuti kereta.',
      ],
    },
    {
      heading: 'Laju gelombang',
      body: [
        'Dalam satu periode, gelombang maju dua jarak antarkutub: satu utara dan satu selatan.',
      ],
      formulas: ['v = 2 τ f'],
      steps: [
        { text: 'τ = 0,26 m, f = 200 Hz:', formula: 'v = 104 m/s = 374 km/jam' },
      ],
    },
    {
      heading: 'Kereta ikut berselancar',
      body: [
        'Magnet kereta dikunci oleh gelombang ini, jadi lajunya sama dengan laju gelombang. Untuk mempercepat kereta, frekuensinya dinaikkan pelan-pelan.',
        'Bila gelombang sedikit mendahului kereta, kereta ditarik maju. Selisihnya disebut sudut beban.',
      ],
      formulas: ['dorongan ∝ sin(sudut beban)'],
    },
    {
      heading: 'Mengerem sambil membuat listrik',
      body: [
        'Bila gelombangnya dibuat tertinggal, gayanya berbalik arah. Kereta melambat, dan energi geraknya kembali menjadi listrik.',
      ],
    },
    {
      heading: 'Seberapa cepat?',
      body: [
        'Kereta maglev di Shanghai pernah melaju 431 km/jam dalam pelayanan sehari-hari. Rekor dunianya 603 km/jam, dicapai kereta uji L0 di Jepang pada tahun 2015.',
      ],
    },
  ],
  tryThis: [
    'Dengan jarak antarkutub 0,26 m, frekuensi berapa yang memberi laju sekitar 430 km/jam?',
    'Jadikan sudut beban −40°. Ke mana arah gayanya?',
    'Gandakan jarak antarkutub dari 0,2 menjadi 0,4 m. Apa yang terjadi pada lajunya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/electrodynamic'),
  sliders: [
    range('speed', 'Laju kereta', 'km/jam', 0, 600, 5, 300),
    range('knee', 'Laju khas kumparan', 'km/jam', 10, 60, 5, 20),
  ],
  lesson: [
    {
      heading: 'Melayang karena induksi',
      body: [
        'Kereta jenis lain membawa magnet superkonduktor yang sangat kuat. Saat magnet itu lewat, timbul arus induksi di kumparan jalur, dan arus itu menolak magnetnya. Tidak perlu kendali: bila kereta turun, tolakannya menguat sendiri.',
        'Tekan Mulai untuk melihat kumparan menyala saat dilewati.',
      ],
    },
    {
      heading: 'Diam berarti jatuh',
      body: [
        'Tanpa gerak tidak ada perubahan fluks, jadi tidak ada arus dan tidak ada gaya angkat. Karena itu kereta ini tetap punya roda untuk berangkat dan berhenti.',
      ],
    },
    {
      heading: 'Hambatan melawan induktansi',
      body: [
        'Setiap kumparan punya hambatan R dan induktansi L. Pada laju rendah hambatan menentukan arusnya, pada laju tinggi induktansinya. Batasnya adalah laju khas v<sub>0</sub>, yang sebanding dengan R / L.',
      ],
      formulas: ['F<sub>angkat</sub> ∝ v² / (v² + v<sub>0</sub>²)', 'F<sub>hambat</sub> / F<sub>angkat</sub> = v<sub>0</sub> / v'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pada v<sub>0</sub> = 20 km/jam dan gaya angkat terbesar 5 kali berat:',
      ],
      steps: [
        { text: 'Mulai terangkat:', formula: 'v = 20 / √(5 − 1) = 10 km/jam' },
        { text: 'Hambatan magnet pada 300 km/jam:', formula: '20 / 300 = 6,7% dari berat' },
        { text: 'Hambatan magnet pada 20 km/jam:', formula: '100% dari berat' },
      ],
    },
    {
      heading: 'Aneh tetapi berguna',
      body: [
        'Hambatan magnetnya justru mengecil saat kereta makin cepat. Hambatan terbesar terjadi pada laju rendah. Pada laju tinggi yang menguras tenaga adalah hambatan udara, yang tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Turunkan laju perlahan dari 300 ke 0. Pada laju berapa keretanya kembali ke roda?',
    'Naikkan laju khas menjadi 60 km/jam. Berapa laju mulai terangkat dan hambatan magnetnya pada 300 km/jam?',
    'Bandingkan tinggi melayang pada 300 dan 600 km/jam. Mengapa hampir sama?',
  ],
};

const manifest: ModuleManifest = {
  id: 'maglev',
  title: 'Kereta Maglev',
  summary: 'Jaga celah magnet agar kereta melayang, jalankan gelombang magnet yang membawanya, dan temukan kelajuan saat kereta terangkat sendiri.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
