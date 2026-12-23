import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-solar-cell-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/day'),
  sliders: [
    range('tilt', 'Kemiringan panel (− timur, + barat)', '°', -60, 60, 5, 0),
    range('area', 'Luas panel (A)', 'm²', 1, 10, 1, 4),
    range('efficiency', 'Efisiensi panel (η)', '%', 10, 25, 1, 20),
    {
      id: 'mount',
      label: 'Dudukan panel',
      kind: 'choice',
      options: [
        { value: 'fixed', label: 'Tetap' },
        { value: 'track', label: 'Mengikuti matahari' },
      ],
      default: 'fixed',
    },
  ],
  lesson: [
    {
      heading: 'Dari cahaya menjadi listrik',
      body: [
        'Panel surya mengubah sebagian energi cahaya langsung menjadi listrik, tanpa bagian yang bergerak. Efisiensi 20% berarti seperlima energi cahaya menjadi listrik dan sisanya menjadi panas atau dipantulkan.',
        'Tekan Mulai untuk menjalankan satu hari dari pukul 6 sampai 18.',
      ],
      formulas: ['P = η G A cos θ'],
    },
    {
      heading: 'Mengapa arah panel penting?',
      body: [
        'Cahaya yang datang miring tersebar di permukaan yang lebih luas, sehingga tiap meter persegi panel menerima lebih sedikit. Sudut θ diukur dari garis yang tegak lurus panel. Pada 60° panel hanya menerima setengahnya.',
      ],
    },
    {
      heading: 'Mengapa pagi dan sore lebih redup?',
      body: [
        'Saat matahari rendah, cahayanya menempuh jalan lebih panjang di udara, jadi lebih banyak yang diserap dan dihamburkan. Pada langit cerah, cahaya langsung turun dari sekitar 950 W/m² di siang hari menjadi sekitar 330 W/m² pukul 6.30.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Panel mendatar 4 m² dengan efisiensi 20%.'],
      steps: [
        { text: 'Pukul 12, G = 947 W/m² dan θ = 0°:', formula: 'P = 0,2 × 947 × 4 = 758 W' },
        { text: 'Pukul 9, G = 862 W/m² dan θ = 45°:', formula: 'P = 0,2 × 862 × 4 × 0,71 = 487 W' },
        { text: 'Jumlah sehari 5,29 kWh. Bila panel mengikuti matahari, 7,29 kWh.' },
      ],
    },
  ],
  tryThis: [
    'Miringkan panel 30° ke barat. Pukul berapa dayanya paling besar sekarang?',
    'Pilih "Mengikuti matahari". Berapa persen energinya bertambah?',
    'Berapa luas panel mendatar yang memberi 10 kWh sehari dengan efisiensi 20%? (sekitar 8 m²)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/photons'),
  sliders: [
    range('wavelength', 'Panjang gelombang cahaya (λ)', 'nm', 300, 1400, 10, 600),
    range('intensity', 'Intensitas cahaya', 'W/m²', 100, 1000, 50, 600),
    {
      id: 'material',
      label: 'Bahan sel',
      kind: 'choice',
      options: [
        { value: 'si', label: 'Silikon' },
        { value: 'gaas', label: 'Galium arsenida' },
        { value: 'ge', label: 'Germanium' },
      ],
      default: 'si',
    },
  ],
  lesson: [
    {
      heading: 'Satu foton, satu elektron',
      body: [
        'Cahaya datang sebagai paket energi yang disebut foton. Di dalam semikonduktor, foton dengan energi cukup membebaskan satu elektron dan meninggalkan satu lubang (hole) yang berperilaku seperti muatan positif.',
        'Tekan Mulai dan ikuti foton masuk ke sel.',
      ],
    },
    {
      heading: 'Celah energi menentukan cahaya yang dipakai',
      body: [
        'Energi foton harus paling sedikit sama dengan celah energi bahannya. Bila kurang, cahaya menembus sel tanpa menghasilkan arus, seterang apa pun cahayanya. Bila lebih, kelebihannya menjadi panas.',
      ],
      formulas: ['E = h c / λ ≈ 1.240 eV·nm / λ', 'syarat: E ≥ E<sub>g</sub>'],
    },
    {
      heading: 'Sambungan p-n memisahkan muatan',
      body: [
        'Di batas lapisan n dan p ada medan listrik bawaan, sama seperti pada dioda. Medan ini mendorong elektron ke lapisan n dan lubang ke lapisan p, sehingga keduanya tidak langsung bertemu lagi. Elektron lalu kembali lewat rangkaian luar dan menyalakan lampu.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Cahaya jingga 600 nm, 600 W/m², pada silikon (celah 1,12 eV).'],
      steps: [
        { text: 'Energi foton:', formula: 'E = 1.240 / 600 = 2,07 eV' },
        { text: 'Bagian yang bisa dipakai, paling banyak:', formula: '1,12 / 2,07 = 54%' },
        { text: 'Arus terbesar, satu elektron tiap foton:', formula: '600 / 2,07 = 290 A/m² = 29,0 mA/cm²' },
        { text: 'Batas silikon:', formula: 'λ = 1.240 / 1,12 = 1.107 nm (inframerah)' },
      ],
    },
    {
      heading: 'Mengapa tidak bisa 100%?',
      body: [
        'Matahari memancarkan banyak warna sekaligus. Celah kecil menangkap lebih banyak foton tetapi membuang lebih banyak panas; celah besar sebaliknya. Karena itu ada celah terbaik di antaranya, dan sel berlapis memakai beberapa bahan sekaligus.',
      ],
    },
  ],
  tryThis: [
    'Pada silikon, naikkan panjang gelombang sampai arusnya hilang. Di berapa nanometer?',
    'Pada 1.200 nm, naikkan intensitas sampai 1.000 W/m². Apakah ada arus? Ganti bahannya menjadi germanium.',
    'Dengan intensitas sama, mengapa cahaya 900 nm memberi arus lebih besar daripada 450 nm?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/curve'),
  sliders: [
    range('light', 'Intensitas cahaya (G)', 'W/m²', 200, 1000, 50, 1000),
    range('temperature', 'Suhu sel', '°C', 0, 75, 5, 25),
    range('load', 'Hambatan beban (R)', 'Ω', 1, 30, 0.5, 8),
  ],
  lesson: [
    {
      heading: 'Dioda yang disinari',
      body: [
        'Sel surya adalah dioda. Cahaya menambahkan arus I_L yang mengalir berlawanan dengan arus maju dioda. Pada tegangan rendah hampir semua arus keluar ke beban; mendekati V_{oc}, dioda menghabiskan arusnya sendiri.',
      ],
      formulas: ['I = I<sub>L</sub> − I₀ (e<sup>q V / (N k T)</sup> − 1)', 'V<sub>oc</sub> = N (k T / q) ln(I<sub>L</sub> / I₀ + 1)'],
    },
    {
      heading: 'Titik daya terbesar',
      body: [
        'Daya adalah V × I, yaitu luas persegi panjang di bawah kurva. Pada hubung singkat V = 0 dan tanpa beban I = 0, jadi dayanya nol di kedua ujung. Di antaranya ada satu titik terbaik.',
        'Tekan Mulai untuk menyapu tegangan dari nol sampai V_{oc}. Di layar 3D, garis kuning menghubungkan titik terbaik untuk tiap kuat cahaya.',
      ],
      formulas: ['dP/dV = 0', 'FF = P<sub>maks</sub> / (V<sub>oc</sub> I<sub>sc</sub>)'],
    },
    {
      heading: 'Mengapa perlu MPPT?',
      body: [
        'Beban yang paling cocok berubah bersama cahaya dan suhu. Alat pelacak titik daya terbesar (MPPT) di inverter terus menyesuaikan tegangan panel supaya tetap di puncak.',
      ],
    },
    {
      heading: 'Contoh hasil: 60 sel, 1.000 W/m², 25 °C',
      steps: [
        { text: 'I_{sc} = 8,52 A dan V_{oc} = 37,2 V.' },
        { text: 'Titik terbaik:', formula: '32,4 V × 8,13 A = 263,7 W pada beban 3,99 Ω' },
        { text: 'Faktor isi:', formula: '263,7 / (37,2 × 8,52) = 0,832' },
        { text: 'Cahaya 500 W/m²: arus menjadi setengahnya, tegangan hanya turun ke 36,1 V, dan beban terbaik menjadi 7,74 Ω.' },
      ],
    },
    {
      heading: 'Panel tidak suka panas',
      body: [
        'Suhu tinggi menaikkan I₀ dengan sangat tajam, sehingga V_{oc} turun. Pada 60 °C daya terbesar panel contoh ini turun dari 264 W menjadi 226 W, sekitar 14%. Hari yang sejuk dan cerah justru paling baik.',
      ],
    },
  ],
  tryThis: [
    'Geser hambatan beban sampai mengambil 100% daya terbesar pada 1.000 W/m². Lalu turunkan cahaya ke 500 W/m² tanpa mengubah beban. Berapa persen sekarang?',
    'Naikkan suhu sel dari 25 °C ke 75 °C. Mana yang lebih berubah, arus atau tegangan?',
    'Bandingkan V_{oc} pada 200 dan 1.000 W/m². Mengapa bedanya kecil?',
  ],
};

const manifest: ModuleManifest = {
  id: 'solar-cell',
  title: 'Sel Surya',
  summary: 'Miringkan panel ke matahari, lihat foton membebaskan elektron, dan cari titik daya terbesar panel surya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
