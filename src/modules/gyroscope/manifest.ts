import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-gyroscope-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/hanging'),
  sliders: [
    range('spin', 'Laju putar roda', 'putaran/menit', 0, 600, 120, 240),
    range('arm', 'Jarak roda dari tali (d)', 'cm', 5, 20, 1, 15),
    range('radius', 'Jari-jari roda (r)', 'cm', 25, 35, 1, 30),
  ],
  lesson: [
    {
      heading: 'Roda yang menolak jatuh',
      body: [
        'Gantung roda sepeda dengan tali di satu ujung porosnya saja. Bila roda diam, roda langsung jatuh. Bila roda berputar cepat, porosnya tetap mendatar dan malah berkeliling pelan mengitari tali.',
        'Gerak berkeliling itu disebut presesi. Tekan Mulai untuk melihatnya, lalu coba laju putar 0.',
      ],
    },
    {
      heading: 'Mengapa tidak jatuh?',
      body: [
        'Roda yang berputar punya momentum sudut (L), yaitu ukuran banyaknya putaran. Arahnya digambar sepanjang poros.',
        'Berat roda menimbulkan torsi terhadap tali. Torsi mengubah momentum sudut, dan perubahannya searah torsi. Di sini torsi mengarah mendatar ke samping, bukan ke bawah. Jadi ujung panah L bergeser ke samping, dan poros ikut berbelok.',
        'Tali tetap menahan seluruh berat roda. Presesi tidak menghilangkan gravitasi.',
      ],
    },
    {
      heading: 'Seberapa cepat presesinya?',
      body: ['Makin cepat roda berputar, makin besar L, dan makin sulit arahnya diubah. Jadi presesinya makin lambat.'],
      formulas: ['Ω = torsi / L = m g d / (I ω)', 'roda yang massanya di pelek: I = m r², jadi Ω = g d / (r² ω)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 240 putaran/menit, d = 15 cm, r = 30 cm.'],
      steps: [
        { text: 'Ubah laju putar:', formula: 'ω = 240 × 2π / 60 = 25,13 rad/s' },
        { text: 'Laju presesi:', formula: 'Ω = 9,81 × 0,15 / (0,30² × 25,13) = 0,650 rad/s' },
        { text: 'Waktu satu keliling:', formula: '2π / Ω = 9,66 s' },
      ],
    },
    {
      heading: 'Dalam kehidupan sehari-hari',
      body: [
        'Gasing tetap tegak karena berputar. Giroskop pada pesawat dan kapal memakai sifat yang sama: poros yang berputar cepat sulit dibelokkan, jadi dapat menjadi penunjuk arah. Poros Bumi juga berpresesi, sangat lambat, sekitar 26.000 tahun sekali keliling.',
      ],
    },
  ],
  tryThis: [
    'Pasang laju putar 0, lalu tekan Mulai. Apa bedanya dengan roda yang berputar?',
    'Naikkan laju putar dari 240 menjadi 480. Berapa waktu satu keliling sekarang? (19,32 s)',
    'Jauhkan roda dari tali. Mengapa presesinya makin cepat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chair'),
  sliders: [
    range('spin', 'Laju putar roda', 'putaran/menit', 100, 600, 50, 300),
    range('tilt', 'Poros dimiringkan sampai (θ)', '°', 0, 180, 10, 180),
    range('inertia', 'Momen inersia orang, kursi, dan roda', 'kg·m²', 2, 8, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Memutar kursi tanpa menyentuh lantai',
      body: [
        'Duduklah di kursi putar sambil memegang roda yang berputar dengan poros tegak. Kursi diam. Balikkan roda, dan kursi mulai berputar sendiri.',
        'Tekan Mulai: roda dimiringkan pelan-pelan, lalu lihat kapan kursi mulai berputar.',
      ],
    },
    {
      heading: 'Momentum sudut kekal',
      body: [
        'Kursi putar hampir tidak bisa memberi torsi terhadap sumbu tegak. Maka jumlah momentum sudut arah tegak tidak berubah.',
        'Mula-mula seluruhnya milik roda: L. Setelah poros miring θ, bagian tegak milik roda tinggal L cos θ. Sisanya harus diambil orang dan kursi.',
      ],
      formulas: ['L = L cos θ + I<sub>k</sub> Ω', 'Ω = L (1 − cos θ) / I<sub>k</sub>'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Roda 2 kg berjari-jari 30 cm, 300 putaran/menit, dibalik 180°. Momen inersia orang, kursi, dan roda 4 kg·m².'],
      steps: [
        { text: 'Momentum sudut roda:', formula: 'L = 2 × 0,30² × 31,42 = 5,65 kg·m²/s' },
        { text: 'Setelah dibalik, bagian roda menjadi −L, jadi orang dan kursi mendapat 2L:', formula: '2 × 5,65 = 11,31 kg·m²/s' },
        { text: 'Laju putar kursi:', formula: 'Ω = 11,31 / 4 = 2,83 rad/s = 27,0 putaran/menit' },
      ],
    },
    {
      heading: 'Mengarahkan satelit',
      body: [
        'Satelit tidak punya lantai untuk dipijak. Banyak satelit membawa roda yang diputar motor: roda dipercepat ke satu arah, badan satelit berputar ke arah lain. Stasiun luar angkasa memakai giroskop besar yang porosnya dimiringkan, mirip roda di kursi ini.',
      ],
    },
  ],
  tryThis: [
    'Miringkan poros hanya sampai 90°. Berapa laju kursi dibanding dibalik penuh? (setengahnya, 13,5 putaran/menit)',
    'Besarkan momen inersia orang dan kursi, seperti saat merentangkan kaki. Apa yang terjadi?',
    'Perhatikan batang "jumlah" saat roda dimiringkan. Mengapa tingginya tidak berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/top'),
  sliders: [
    range('spin', 'Laju putar gasing', 'putaran/menit', 600, 4000, 200, 2400),
    range('tilt', 'Kemiringan awal (θ₀)', '°', 10, 30, 1, 20),
    {
      id: 'start',
      label: 'Cara melepas',
      kind: 'choice',
      options: [
        { value: 'rest', label: 'Dilepas dari diam' },
        { value: 'steady', label: 'Didorong pas' },
      ],
      default: 'rest',
    },
  ],
  lesson: [
    {
      heading: 'Presesi dan nutasi',
      body: [
        'Gasing yang dilepas dari kemiringan tertentu tidak langsung berpresesi mulus. Porosnya jatuh sedikit, berbelok, naik lagi, dan seterusnya. Anggukan ini disebut nutasi.',
        'Tekan Mulai dan ikuti garis kuning yang digambar ujung atas gasing. Bila gasing didorong dengan laju presesi yang pas, garisnya menjadi lingkaran.',
      ],
    },
    {
      heading: 'Persamaan geraknya',
      body: [
        'Tanpa gesekan ada dua momentum sudut yang tetap: terhadap poros gasing (I₃ ω) dan terhadap garis tegak. Dari keduanya, laju presesi pada setiap kemiringan sudah tertentu, dan kemiringan mengikuti satu persamaan gerak.',
        'I₃ adalah momen inersia terhadap poros gasing, I₁ momen inersia terhadap garis melintang lewat ujungnya, dan l jarak titik berat dari ujung.',
      ],
      formulas: [
        'φ̇ = I₃ ω (cos θ₀ − cos θ) / (I₁ sin² θ), bila dilepas dari diam',
        'I₁ θ̈ = I₁ φ̇² sin θ cos θ − I₃ ω φ̇ sin θ + m g l sin θ',
      ],
    },
    {
      heading: 'Kapan rumus sederhana berlaku?',
      body: [
        'Pada presesi mulus θ tidak berubah, sehingga φ̇ = Ω memenuhi persamaan kuadrat. Untuk putaran cepat, akar yang lambat mendekati rumus yang sama dengan roda gantung.',
        'Persamaan kuadrat itu hanya punya jawaban bila putarannya cukup cepat. Di bawah batas ini presesi mulus tidak mungkin.',
      ],
      formulas: ['I₁ cos θ Ω² − I₃ ω Ω + m g l = 0', 'Ω ≈ m g l / (I₃ ω)', 'ω<sub>min</sub> = 2 √(m g l I₁ cos θ) / I₃'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Cakram 100 g, jari-jari 3 cm, titik berat 4 cm dari ujung, 2.400 putaran/menit, miring 20°.'],
      steps: [
        { text: 'Momen inersia:', formula: 'I₃ = ½ m r² = 4,5 × 10⁻⁵ kg·m², I₁ = ¼ m r² + m l² = 1,825 × 10⁻⁴ kg·m²' },
        { text: 'Rumus sederhana:', formula: 'Ω ≈ 0,0392 / (4,5 × 10⁻⁵ × 251,3) = 3,47 rad/s' },
        { text: 'Persamaan kuadrat memberi 3,67 rad/s. Rumus sederhana meleset sekitar 6% karena putarannya belum sangat cepat.' },
        { text: 'Dilepas dari diam, kemiringannya naik turun antara 20,0° dan 22,6°.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Ujung gasing di sini dipaku di satu titik dan tidak ada gesekan. Pada gasing sungguhan, gesekan di ujung yang tumpul dapat menegakkan gasing, gesekan udara melemahkan nutasi, dan putarannya pelan-pelan habis sampai gasing jatuh.',
      ],
    },
  ],
  tryThis: [
    'Turunkan putaran sampai gasing menyentuh lantai. Bandingkan dengan putaran minimum yang tertulis.',
    'Pilih "Didorong pas". Apa yang hilang dari jejaknya?',
    'Naikkan putaran ke 4.000. Seberapa dekat rumus sederhana dengan hasil simulasi? (2,08 dan 2,13 rad/s)',
  ],
};

const manifest: ModuleManifest = {
  id: 'gyroscope',
  title: 'Giroskop dan Gasing',
  summary: 'Gantung roda berputar di satu ujung porosnya, putar kursi dengan membalik roda, dan lihat gasing berpresesi sambil mengangguk.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
