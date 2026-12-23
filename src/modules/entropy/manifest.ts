import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-entropy-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/spread'),
  sliders: [
    range('count', 'Banyak molekul', 'molekul', 2, 60, 1, 20),
    range('speed', 'Laju molekul', '× biasa', 0.5, 2, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Mengapa parfum menyebar?',
      body: [
        'Buka botol parfum, dan baunya memenuhi ruangan. Tidak ada yang mendorongnya, dan ia tidak pernah kembali sendiri ke botol. Mengapa selalu searah?',
        'Tekan Mulai. Sekatnya dibuka setelah 2 detik.',
      ],
    },
    {
      heading: 'Tidak ada aturan yang melarang',
      body: [
        'Tiap molekul hanya bergerak lurus dan memantul. Tidak ada hukum yang melarang semuanya kembali ke kiri. Hanya saja, kemungkinannya sangat kecil.',
      ],
    },
    {
      heading: 'Menghitung peluang',
      body: [
        'Setiap molekul bisa berada di kiri atau di kanan, dengan peluang sama. Peluang semuanya di kiri adalah setengah dikali setengah, sebanyak molekulnya.',
      ],
      formulas: ['peluang = (1/2)<sup>N</sup>'],
      steps: [
        { text: '2 molekul:', formula: '1 dari 4' },
        { text: '20 molekul:', formula: '1 dari 1.048.576' },
        { text: 'Udara di ruangan, sekitar 10<sup>27</sup> molekul:', formula: 'praktis tidak pernah' },
      ],
    },
    {
      heading: 'Entropi',
      body: [
        'Entropi mengukur banyaknya cara menyusun keadaan yang tampak sama dari luar. Tersebar rata punya jauh lebih banyak susunan daripada berkumpul di satu sisi. Karena itu benda yang dibiarkan cenderung menuju entropi yang lebih besar.',
      ],
    },
    {
      heading: 'Arah waktu',
      body: [
        'Putar rekaman gelas pecah secara terbalik, dan kamu langsung tahu itu terbalik. Gerak tiap molekul tidak punya arah waktu, tetapi kumpulannya punya: dari yang jarang ke yang sering.',
      ],
    },
  ],
  tryThis: [
    'Setel 2 molekul dan putar. Berapa kali keduanya berada di kiri lagi?',
    'Setel 60 molekul. Seberapa jauh garis di grafik menyimpang dari 50% setelah tersebar?',
    'Gandakan laju molekul. Apa yang berubah: hasil akhirnya, atau waktunya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/blocks'),
  sliders: [
    range('hot', 'Suhu balok panas', '°C', 50, 95, 1, 80),
    range('cold', 'Suhu balok dingin', '°C', 5, 40, 1, 20),
    range('hotMass', 'Massa balok panas', 'kg', 0.5, 3, 0.1, 1),
    range('coldMass', 'Massa balok dingin', 'kg', 0.5, 3, 0.1, 1),
    range('moved', 'Kalor yang sudah pindah', '% setimbang', 0, 150, 1, 40),
  ],
  lesson: [
    {
      heading: 'Kalor selalu ke yang dingin',
      body: [
        'Kekekalan energi tidak melarang kalor pindah dari yang dingin ke yang panas. Yang melarangnya adalah hukum kedua termodinamika: entropi total sistem yang terisolasi tidak pernah berkurang.',
        'Tekan Mulai untuk menyentuhkan kedua balok.',
      ],
    },
    {
      heading: 'Entropi dan suhu',
      body: [
        'Kalor yang sama menambah entropi lebih banyak pada benda yang dingin. Karena itu, saat kalor pindah dari panas ke dingin, tambahannya lebih besar daripada pengurangannya.',
      ],
      formulas: ['dS = dQ / T', 'ΔS = m c ln(T<sub>akhir</sub> / T<sub>awal</sub>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Dua balok tembaga 1 kg, 80 °C dan 20 °C, sampai keduanya 50 °C. Suhu harus dalam kelvin.',
      ],
      steps: [
        { text: 'Balok panas:', formula: '385 × ln(323,15 / 353,15) = −34,2 J/K' },
        { text: 'Balok dingin:', formula: '385 × ln(323,15 / 293,15) = +37,5 J/K' },
        { text: 'Jumlahnya:', formula: '+3,3 J/K' },
      ],
    },
    {
      heading: 'Mengapa berhenti di suhu yang sama',
      body: [
        'Geser kalor yang pindah melewati 100%. Entropi totalnya turun lagi, jadi itu tidak terjadi sendiri. Suhu yang sama adalah puncak entropi, dan di situlah kedua balok setimbang.',
      ],
    },
    {
      heading: 'Kulkas tidak melanggar',
      body: [
        'Kulkas memindahkan kalor dari dingin ke panas, tetapi memakai kerja listrik. Entropi yang dibuang ke dapur lebih besar daripada yang diambil dari dalam kulkas, jadi totalnya tetap naik.',
      ],
    },
  ],
  tryThis: [
    'Buat selisih suhu awalnya kecil, 50 dan 40 °C. Apakah entropi total masih naik?',
    'Setel kalor yang pindah 150%. Balok mana yang lebih panas sekarang?',
    'Jadikan balok dingin 3 kg. Ke arah mana suhu setimbangnya bergeser?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/quanta'),
  sliders: [
    range('left', 'Osilator di kiri', 'osilator', 4, 36, 1, 16),
    range('right', 'Osilator di kanan', 'osilator', 4, 36, 1, 16),
    range('quanta', 'Banyak kuanta energi', 'kuanta', 10, 150, 1, 60),
    range('start', 'Kuanta yang mulai di kiri', '%', 0, 100, 5, 100),
  ],
  lesson: [
    {
      heading: 'Energi berpindah acak',
      body: [
        'Dalam model Einstein, zat padat terdiri dari osilator kecil. Masing-masing menyimpan energi dalam paket yang sama besar, disebut kuanta. Dua zat padat yang bersentuhan bertukar kuanta secara acak.',
        'Tekan Mulai untuk membiarkan kuanta melompat dari osilator ke osilator.',
      ],
    },
    {
      heading: 'Menghitung susunan',
      body: [
        'Banyaknya cara membagikan q kuanta kepada N osilator:',
      ],
      formulas: ['Ω = (q + N − 1)! / [q! (N − 1)!]'],
      steps: [
        { text: '3 kuanta, 3 osilator:', formula: '5! / (3! × 2!) = 10 cara' },
      ],
    },
    {
      heading: 'Rumus Boltzmann',
      body: [
        'Susunan kedua zat padat dikalikan, sehingga logaritmanya dijumlahkan. Itulah entropi.',
      ],
      formulas: ['S = k ln Ω', 'S<sub>total</sub> = k ln Ω<sub>kiri</sub> + k ln Ω<sub>kanan</sub>'],
      steps: [
        { text: '60 kuanta, semuanya di kiri:', formula: 'S = 35,4 k' },
        { text: 'Terbagi rata, 30 dan 30:', formula: 'S = 53,1 k' },
        { text: 'Perbandingan banyak susunannya:', formula: 'e<sup>53,1 − 35,4</sup> ≈ 5 × 10<sup>7</sup> kali' },
      ],
    },
    {
      heading: 'Suhu dari entropi',
      body: [
        'Pada puncak kurva, memindahkan satu kuanta tidak lagi menambah entropi. Artinya kemiringan dS/dE kedua zat padat sama. Kemiringan inilah yang mendefinisikan suhu.',
      ],
      formulas: ['1 / T = dS / dE'],
    },
    {
      heading: 'Goyangan di sekitar puncak',
      body: [
        'Setelah setimbang, pembagiannya masih bergoyang. Pada contoh ini simpangannya sekitar 6 kuanta dari rata-rata 30. Pada benda sehari-hari dengan sekitar 10²³ osilator, goyangannya terlalu kecil untuk terlihat, sehingga hukum kedua tampak selalu berlaku.',
      ],
    },
  ],
  tryThis: [
    'Setel osilator kiri 8 dan kanan 24. Ke mana puncaknya bergeser? Bandingkan rata-rata kuanta tiap osilator.',
    'Mulai dari 50%. Apakah entropinya masih banyak berubah?',
    'Kurangi kuanta menjadi 10. Apakah goyangannya, dibandingkan jumlahnya, lebih besar atau lebih kecil?',
  ],
};

const manifest: ModuleManifest = {
  id: 'entropy',
  title: 'Entropi dan Arah Waktu',
  summary: 'Buka sekat dan lihat gas menyebar, sentuhkan balok panas dan dingin, lalu hitung banyaknya susunan energi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
