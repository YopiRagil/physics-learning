import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-aurora-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/curtain'),
  sliders: [
    range('energy', 'Energi elektron (E)', 'keV', 0.3, 30, 0.1, 5),
    range('strength', 'Banyaknya elektron', 'dari 10', 1, 10, 1, 6),
  ],
  lesson: [
    {
      heading: 'Langit yang menyala',
      body: [
        'Aurora muncul saat elektron cepat dari ruang di sekitar Bumi jatuh ke atmosfer dan menabrak atom serta molekul udara. Atom yang tertabrak menyimpan energi sebentar, lalu melepasnya sebagai cahaya.',
        'Tekan Mulai dan lihat elektron turun di dalam tirai.',
      ],
    },
    {
      heading: 'Mengapa warnanya berbeda?',
      body: [
        'Oksigen memancarkan cahaya hijau (557,7 nm) dan merah (630,0 nm). Nitrogen memberi warna biru dan ungu.',
        'Atom oksigen butuh waktu sampai sekitar dua menit untuk memancarkan cahaya merah. Di udara yang lebih rapat, atom itu keburu ditabrak dan energinya hilang. Karena itu merah hanya muncul di tempat tinggi, tempat udaranya sangat renggang.',
      ],
    },
    {
      heading: 'Lebih cepat, lebih dalam',
      body: [
        'Elektron berenergi besar menembus lebih banyak udara sebelum berhenti, sehingga cahayanya muncul lebih rendah.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Elektron 5 keV.',
      ],
      steps: [
        { text: 'Energinya dalam joule:', formula: '5.000 × 1,60 × 10⁻¹⁹ = 8,0 × 10⁻¹⁶ J' },
        { text: 'Kelajuannya:', formula: 'sekitar 42 juta m/s, atau 14% laju cahaya' },
        { text: 'Paling terang pada ketinggian:', formula: 'sekitar 118 km, sepuluh kali tinggi terbang pesawat' },
      ],
    },
    {
      heading: 'Mengapa hanya di dekat kutub?',
      body: [
        'Garis medan magnet Bumi menuntun elektron ke dua cincin di sekitar lintang magnet 67°, utara dan selatan. Indonesia berada di dekat khatulistiwa magnet, jadi aurora tidak terlihat dari sini.',
      ],
    },
  ],
  tryThis: [
    'Cari energi elektron yang membuat aurora berwarna merah.',
    'Naikkan energi dari 1 keV ke 10 keV. Berapa kilometer cahayanya turun?',
    'Apakah menambah banyaknya elektron mengubah warna auroranya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shield'),
  sliders: [
    range('speed', 'Laju angin Matahari (v)', 'km/s', 250, 800, 10, 400),
    range('density', 'Kerapatan angin (n)', 'proton/cm³', 1, 50, 1, 5),
  ],
  lesson: [
    {
      heading: 'Angin dari Matahari',
      body: [
        'Matahari terus meniupkan proton dan elektron ke segala arah. Medan magnet Bumi membelokkannya, sehingga terbentuk rongga yang disebut magnetosfer. Sisi siangnya tertekan, sisi malamnya tertarik menjadi ekor panjang.',
        'Tekan Mulai dan lihat angin jingga mengalir mengelilingi perisai.',
      ],
    },
    {
      heading: 'Dua tekanan yang seimbang',
      body: [
        'Tepi perisai berada di tempat tekanan angin sama dengan tekanan medan magnet. Medan dipol melemah dengan pangkat tiga jarak, sehingga tekanannya melemah dengan pangkat enam.',
      ],
      formulas: ['ρ v² = (2B)² / (2 μ₀)', 'r = R (2 B₀² / (μ₀ ρ v²))<sup>1/6</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Angin 400 km/s dengan 5 proton tiap cm³. Medan di khatulistiwa B₀ = 3,12 × 10⁻⁵ T.',
      ],
      steps: [
        { text: 'Kerapatan massanya:', formula: '5 × 10⁶ × 1,67 × 10⁻²⁷ = 8,4 × 10⁻²¹ kg/m³' },
        { text: 'Tekanannya:', formula: '8,4 × 10⁻²¹ × (4 × 10⁵)² = 1,34 nPa' },
        { text: 'Jarak perisainya:', formula: '(1,16 × 10⁶)^(1/6) = 10,2 jari-jari Bumi' },
      ],
    },
    {
      heading: 'Badai geomagnet',
      body: [
        'Letusan di Matahari mengirim angin yang lebih rapat dan cepat. Karena pangkat seperenam, perisai tidak mudah tertekan, tetapi badai kuat bisa mendorongnya ke dalam orbit satelit geostasioner. Pada saat seperti itu aurora terlihat lebih jauh dari kutub.',
      ],
    },
  ],
  tryThis: [
    'Naikkan laju angin dua kali, dari 400 ke 800 km/s. Mengapa jarak perisai hanya berkurang sekitar seperlima?',
    'Cari pengaturan yang membuat satelit TV keluar dari perisai.',
    'Berapa hari peringatan yang kita punya sebelum angin 800 km/s tiba?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/mirror'),
  sliders: [
    range('shell', 'Jarak garis medan di khatulistiwa (L)', 'jari-jari Bumi', 2, 8, 0.2, 6),
    range('pitch', 'Sudut pilin di khatulistiwa (α)', '°', 1, 85, 1, 30),
    range('energy', 'Energi elektron', 'keV', 1, 100, 1, 10),
  ],
  lesson: [
    {
      heading: 'Berpilin mengikuti garis medan',
      body: [
        'Partikel bermuatan berputar mengelilingi garis medan sambil bergerak di sepanjang garis itu. Sudut antara arah geraknya dan garis medan disebut sudut pilin.',
        'Tekan Mulai dan ikuti jejak kuningnya.',
      ],
    },
    {
      heading: 'Cermin magnet',
      body: [
        'Mendekati kutub, garis medan merapat dan medan menguat. Nilai sin² α / B tetap, jadi sudut pilin membesar sampai 90°. Di sana gerak majunya habis dan partikel berbalik.',
      ],
      formulas: ['sin² α / B = tetap', 'berbalik bila B = B<sub>khatulistiwa</sub> / sin² α'],
    },
    {
      heading: 'Kerucut hilang',
      body: [
        'Partikel yang sejak awal hampir searah garis medan baru berbalik jauh di dalam. Sebelum sempat berbalik, partikel itu sudah menabrak udara. Partikel lain terperangkap dan membentuk sabuk radiasi Van Allen.',
      ],
      formulas: ['sin² α<sub>hilang</sub> = B<sub>khatulistiwa</sub> / B<sub>udara</sub>', 'B / B<sub>khatulistiwa</sub> = √(1 + 3 sin² λ) / cos⁶ λ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Garis medan L = 6, cahaya muncul di ketinggian 100 km.',
      ],
      steps: [
        { text: 'Garis medan masuk ke udara di lintang:', formula: 'cos² λ = 1,016 / 6, λ = 65,7°' },
        { text: 'Perbandingan medannya:', formula: '√(1 + 3 × 0,831) / 0,169³ = sekitar 385' },
        { text: 'Kerucut hilangnya:', formula: 'sin α = √(1 / 385), α = 2,9°' },
        { text: 'Untuk α = 30°, berbalik saat medannya:', formula: '1 / sin² 30° = 4 kali, di lintang 33°' },
      ],
    },
  ],
  tryThis: [
    'Untuk L = 6, cari sudut pilin terbesar yang masih menghasilkan aurora.',
    'Garis medan mana yang berujung di lintang 67°, pusat zona aurora?',
    'Naikkan energi dari 10 ke 40 keV. Mengapa waktu bolak-baliknya hanya menjadi sekitar separuh, dan apakah tempat berbaliknya berubah?',
  ],
};


const manifest: ModuleManifest = {
  id: 'aurora',
  title: 'Aurora dan Medan Magnet Bumi',
  summary: 'Jatuhkan elektron ke atmosfer sampai langit menyala, lihat perisai magnet Bumi menahan angin Matahari, dan ikuti partikel yang terperangkap.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
