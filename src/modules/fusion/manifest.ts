import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-fusion-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/barrier'),
  sliders: [
    {
      id: 'reaction',
      label: 'Reaksi',
      kind: 'choice',
      options: [
        { value: 'dt', label: 'D + T' },
        { value: 'dd', label: 'D + D' },
        { value: 'pb', label: 'p + boron' },
      ],
      default: 'dt',
    },
    range('energy', 'Energi tumbukan (E)', 'keV', 5, 100, 5, 20),
  ],
  lesson: [
    {
      heading: 'Menggabungkan, bukan membelah',
      body: [
        'Fusi menggabungkan inti ringan menjadi inti yang lebih berat dan melepas energi. Matahari bersinar karena fusi. Deuterium (D) dan tritium (T) adalah hidrogen dengan satu dan dua neutron.',
        'Tekan Mulai dan lihat dua inti bertumbukan.',
      ],
    },
    {
      heading: 'Dinding tolakan',
      body: [
        'Kedua inti bermuatan positif, jadi saling menolak makin kuat saat mendekat. Gaya inti yang menyatukan mereka baru bekerja pada jarak beberapa femtometer (1 fm = 10⁻¹⁵ m).',
      ],
      formulas: ['E<sub>tolak</sub> = Z₁ Z₂ e² / (4πε₀ r)'],
    },
    {
      heading: 'Menembus dinding',
      body: [
        'Pada energi yang bisa dicapai, inti berbalik jauh sebelum bersentuhan. Fusi tetap terjadi karena efek terowongan: sesekali inti muncul di balik dinding tanpa pernah melewati puncaknya. Peluangnya naik sangat cepat dengan energi.',
      ],
      formulas: ['peluang ≈ e<sup>−√(E<sub>G</sub> / E)</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'D + T dengan energi 20 keV.',
      ],
      steps: [
        { text: 'Jarak balik tanpa efek kuantum:', formula: '1.440 / 20 = 72 fm' },
        { text: 'Dinding pada jarak 4 fm:', formula: '1.440 / 4 = 360 keV, jauh di atas 20 keV' },
        { text: 'Peluang menembus (E_G = 1.182 keV):', formula: 'e^(−√(1.182 / 20)) = 1 dari 2.200' },
        { text: 'Energi yang dilepas:', formula: '17,6 MeV = 880 kali energi tumbukannya' },
      ],
    },
    {
      heading: 'Mengapa harus sangat panas?',
      body: [
        'Energi 10 keV setara dengan suhu lebih dari 100 juta kelvin. Pada suhu itu semua atom terurai menjadi inti dan elektron bebas, yaitu plasma.',
      ],
    },
  ],
  tryThis: [
    'Turunkan energi dari 20 keV ke 10 keV. Berapa kali peluangnya mengecil?',
    'Mengapa proton dan boron jauh lebih sulit digabungkan? Perhatikan muatan boron.',
    'Bandingkan energi yang dibawa neutron dan inti helium pada D + T. Mana yang bergerak lebih cepat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tokamak'),
  sliders: [
    {
      id: 'particle',
      label: 'Partikel',
      kind: 'choice',
      options: [
        { value: 'deuteron', label: 'Deuteron' },
        { value: 'electron', label: 'Elektron' },
        { value: 'alpha', label: 'Inti helium' },
      ],
      default: 'deuteron',
    },
    range('field', 'Medan magnet (B)', 'T', 1, 8, 0.5, 5),
    range('temperature', 'Suhu plasma (kT)', 'keV', 1, 20, 1, 10),
  ],
  lesson: [
    {
      heading: 'Wadah dari medan magnet',
      body: [
        'Plasma fusi terlalu panas untuk disentuhkan ke dinding. Karena partikelnya bermuatan, medan magnet bisa menahannya: partikel berputar mengelilingi garis medan dan hanya bebas bergerak di sepanjang garis itu.',
        'Tekan Mulai dan ikuti jejak kuningnya.',
      ],
      formulas: ['r = m v / (q B)'],
    },
    {
      heading: 'Mengapa berbentuk donat?',
      body: [
        'Pada tabung lurus, partikel lolos di kedua ujungnya. Bila tabung dilengkungkan menjadi cincin, tidak ada ujung lagi. Bentuk ini dipakai tokamak.',
      ],
    },
    {
      heading: 'Mengapa garis medannya terpilin?',
      body: [
        'Medan di sisi dalam donat lebih kuat daripada di sisi luar, sehingga partikel perlahan bergeser ke atas atau ke bawah. Bila garis medan juga berpilin mengelilingi tabung, pergeseran di bagian atas dan bawah saling menghapus. Pada tokamak, pilinan itu dibuat oleh arus besar di dalam plasma.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Deuteron 10 keV di medan 5 T.',
      ],
      steps: [
        { text: 'Kelajuannya:', formula: 'v = √(2E / m) = 979 km/s' },
        { text: 'Jari-jari putarnya:', formula: '3,34 × 10⁻²⁷ × 9,79 × 10⁵ / (1,60 × 10⁻¹⁹ × 5) = 4,1 mm' },
        { text: 'Dibandingkan jari-jari tabung 2 m:', formula: '2.000 / 4,1 = sekitar 490 kali' },
      ],
    },
  ],
  tryThis: [
    'Berapa kali lebih kecil jari-jari putar elektron pada energi yang sama?',
    'Inti helium hasil fusi harus tetap di dalam plasma. Pada 1 T, seberapa besar jari-jari putarnya?',
    'Naikkan medan dua kali lipat. Apa yang terjadi pada jari-jari dan jumlah putaran tiap detik?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [
    range('temperature', 'Suhu (T)', 'keV', 5, 30, 1, 10),
    range('density', 'Kerapatan (n)', '×10²⁰/m³', 0.3, 3, 0.1, 1),
    range('confinement', 'Waktu kurung energi (τ)', 's', 0.5, 5, 0.1, 2),
  ],
  lesson: [
    {
      heading: 'Anggaran energi plasma',
      body: [
        'Pada fusi D + T, neutron membawa 14,1 MeV dan langsung keluar. Inti helium membawa 3,5 MeV dan tertahan medan, sehingga memanaskan plasma. Di sisi lain, plasma terus kehilangan panas.',
        'Bila pemanasan dari inti helium menutup semua kehilangan, plasma menyala sendiri.',
      ],
      formulas: ['P<sub>fusi</sub> = ¼ n² ⟨σv⟩ E V', 'P<sub>bocor</sub> = 3 n T V / τ'],
    },
    {
      heading: 'Hasil kali tiga',
      body: [
        'Tiga hal harus cukup besar sekaligus: kerapatan, suhu, dan waktu kurung energi. Hasil kalinya dibandingkan dengan syarat Lawson. Titik terendah kurva hijau, sekitar 3 × 10²¹ keV s/m³, ada di dekat 14 keV.',
      ],
      formulas: ['n T τ ≥ 12 T² / (E<sub>He</sub> ⟨σv⟩)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: 10 keV, 10²⁰ per m³, 2 s, volume 840 m³. Pada 10 keV, ⟨σv⟩ = 1,14 × 10⁻²² m³/s.',
      ],
      steps: [
        { text: 'Daya fusi:', formula: '¼ × 10⁴⁰ × 1,14 × 10⁻²² × 17,6 MeV × 840 = 673 MW' },
        { text: 'Bagian inti helium:', formula: '673 × 3,5 / 17,6 = 134 MW' },
        { text: 'Panas yang hilang (bocor dan pancaran):', formula: '202 + 14 = 216 MW' },
        { text: 'Pemanas yang dibutuhkan:', formula: '216 − 134 = 82 MW' },
        { text: 'Faktor penguatan:', formula: 'Q = 673 / 82 = 8,2' },
      ],
    },
    {
      heading: 'Arti Q',
      body: [
        'Q = 1 berarti daya fusi sama dengan daya pemanas. Pada Q = 5, inti helium sudah memanaskan sebesar pemanas luar. ITER dirancang untuk Q = 10. Q dihitung terhadap plasma saja, belum terhadap listrik yang dipakai seluruh pembangkit.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, berapa waktu kurung yang membuat plasma menyala sendiri? (3,4 s)',
    'Turunkan suhu menjadi 5 keV. Mengapa Q jatuh di bawah 1?',
    'Apakah suhu yang lebih tinggi selalu lebih baik? Bandingkan titik terendah kurva hijau.',
  ],
};


const manifest: ModuleManifest = {
  id: 'fusion',
  title: 'Fusi Nuklir dan Tokamak',
  summary: 'Dekatkan dua inti sampai menembus dinding tolakannya, kurung plasma dengan medan magnet, dan cari syarat agar fusi menyala sendiri.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
