import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-microwave-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/heat'),
  sliders: [
    range('mass', 'Massa air (m)', 'g', 100, 1000, 50, 250),
    range('from', 'Suhu awal', '°C', 0, 40, 1, 20),
    range('power', 'Daya yang diserap air (P)', 'W', 300, 1200, 50, 800),
  ],
  lesson: [
    {
      heading: 'Memanaskan dengan gelombang',
      body: [
        'Oven ini memancarkan gelombang elektromagnetik, sejenis dengan gelombang Wi-Fi tetapi jauh lebih kuat. Dinding logamnya memantulkan gelombang, sehingga gelombang tetap di dalam dan akhirnya diserap makanan.',
        'Tekan Mulai untuk memanaskan airnya.',
      ],
    },
    {
      heading: 'Molekul air yang ikut berputar',
      body: [
        'Molekul air punya sisi positif dan sisi negatif. Medan listrik gelombang berbalik arah miliaran kali tiap detik, dan molekul air berusaha mengikutinya. Gerakannya terganggu oleh molekul di sekitarnya, sehingga energinya berubah menjadi panas.',
        'Frekuensinya tidak dipilih karena "resonansi air". Penyerapan air justru paling kuat pada frekuensi yang lebih tinggi.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        '250 g air dari 20 °C sampai 100 °C dengan daya 800 W.',
      ],
      formulas: ['t = m c ΔT / P'],
      steps: [
        { text: 'Kalor yang dibutuhkan:', formula: '0,25 × 4.186 × 80 = 83.720 J' },
        { text: 'Waktunya:', formula: '83.720 / 800 = 105 s' },
      ],
    },
    {
      heading: 'Aman dipakai',
      body: [
        'Lubang pada jaring di pintu jauh lebih kecil daripada panjang gelombangnya (12 cm), sehingga gelombang tidak bisa lewat, sedangkan cahaya bisa. Makanan tidak menjadi radioaktif.',
        'Air yang dipanaskan tanpa diusik bisa melewati 100 °C tanpa mendidih, lalu menyembur saat disentuh. Diamkan dulu dan masukkan sendok kayu sebelum mengangkatnya.',
      ],
    },
  ],
  tryThis: [
    'Gandakan massa air menjadi 500 g. Berapa kali waktunya?',
    'Berapa waktu yang dihemat bila airnya mulai dari 40 °C, bukan 20 °C?',
    'Mengapa listrik dari stopkontak lebih besar daripada daya yang diserap air?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pattern'),
  sliders: [
    {
      id: 'plate',
      label: 'Piring',
      kind: 'choice',
      options: [
        { value: 'still', label: 'Diam' },
        { value: 'turning', label: 'Berputar' },
      ],
      default: 'still',
    },
    {
      id: 'band',
      label: 'Frekuensi',
      kind: 'choice',
      options: [
        { value: 'home', label: '2,45 GHz (rumah)' },
        { value: 'factory', label: '915 MHz (pabrik)' },
      ],
      default: 'home',
    },
    range('seconds', 'Lama pemanasan', 's', 5, 50, 5, 40),
  ],
  lesson: [
    {
      heading: 'Gelombang yang terperangkap',
      body: [
        'Gelombang memantul bolak-balik di antara dinding logam. Gelombang yang datang dan yang memantul bergabung menjadi gelombang berdiri: ada tempat yang medannya selalu kuat dan ada yang selalu nol.',
        'Tekan Mulai, lalu bandingkan piring diam dan piring berputar.',
      ],
    },
    {
      heading: 'Jarak titik panas',
      body: [
        'Tempat yang medannya kuat berjarak setengah panjang gelombang.',
      ],
      formulas: ['λ = c / f', 'jarak titik panas = λ / 2'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Oven rumah bekerja pada 2,45 GHz.',
      ],
      steps: [
        { text: 'Panjang gelombang:', formula: '299.792.458 / 2.450.000.000 = 0,122 m' },
        { text: 'Jarak titik panas:', formula: '12,2 / 2 = 6,1 cm' },
      ],
    },
    {
      heading: 'Mengapa piringnya berputar?',
      body: [
        'Saat piring berputar, tiap bagian makanan melewati tempat panas dan tempat dingin bergantian. Pemanasannya menjadi rata di sepanjang lingkaran. Bagian tepat di tengah tidak ikut berpindah, jadi sebaiknya makanan diletakkan agak ke pinggir.',
      ],
    },
    {
      heading: 'Mengukur laju cahaya di dapur',
      body: [
        'Lelehkan cokelat di oven tanpa piring putar, lalu ukur jarak dua titik yang meleleh. Kalikan dua untuk mendapat panjang gelombang, lalu kalikan dengan frekuensi yang tertulis di oven. Hasilnya mendekati laju cahaya.',
      ],
    },
  ],
  tryThis: [
    'Pada piring diam, berapa derajat selisih antara bagian terpanas dan terdingin setelah 40 s? Bagaimana bila piringnya berputar?',
    'Ganti ke 915 MHz. Mengapa piring yang berputar pun belum merata?',
    'Dua titik cokelat yang meleleh berjarak 6 cm pada oven 2.450 MHz. Berapa laju cahaya yang didapat?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/depth'),
  sliders: [
    {
      id: 'food',
      label: 'Bahan',
      kind: 'choice',
      options: [
        { value: 'water', label: 'Air 25 °C' },
        { value: 'meat', label: 'Daging' },
        { value: 'oil', label: 'Minyak goreng' },
        { value: 'ice', label: 'Es' },
      ],
      default: 'water',
    },
    range('thickness', 'Tebal potongan (x)', 'cm', 0.5, 20, 0.5, 6),
  ],
  lesson: [
    {
      heading: 'Melemah di dalam makanan',
      body: [
        'Gelombang kehilangan daya sedikit demi sedikit saat menembus bahan. Pada daya tembus D, dayanya tinggal 37%.',
        'Tekan Mulai dan lihat gelombangnya mengecil di dalam potongan.',
      ],
      formulas: ['P = P₀ e<sup>−x/D</sup>'],
    },
    {
      heading: 'Dari sifat listrik bahan',
      body: [
        'Bahan digambarkan dengan dua angka: ε\' untuk kemampuan menyimpan energi listrik, dan ε\'\' untuk energi yang berubah menjadi panas. Makin besar ε\'\', makin cepat gelombang habis.',
      ],
      formulas: ['D = λ / (2π √(2ε\') √(√(1 + (ε\'\'/ε\')²) − 1))'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Air 25 °C: ε\' = 77 dan ε\'\' = 10. Karena ε\'\' jauh lebih kecil, rumusnya bisa disederhanakan.',
      ],
      formulas: ['D ≈ λ √ε\' / (2π ε\'\')'],
      steps: [
        { text: 'Daya tembus:', formula: '12,2 × √77 / (2π × 10) = 1,7 cm' },
        { text: 'Sisa daya setelah 6 cm:', formula: 'e^(−6 / 1,71) = 3%' },
      ],
    },
    {
      heading: 'Bukan memasak dari dalam',
      body: [
        'Gelombang mikro memanaskan lapisan luar setebal beberapa sentimeter sekaligus, bukan mulai dari tengah. Bagian yang lebih dalam menunggu rambatan kalor. Karena itu potongan besar perlu didiamkan sebentar sebelum dimakan.',
      ],
    },
    {
      heading: 'Mengapa mencairkan es itu sulit?',
      body: [
        'Molekul air di dalam es terkunci, sehingga es hampir tidak menyerap. Begitu ada bagian yang mencair, bagian itu menyerap jauh lebih kuat dan bisa mendidih sementara sekitarnya masih beku. Mode mencairkan menyalakan gelombang sebentar-sebentar supaya kalornya sempat menyebar.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan daya tembus air dan es. Berapa kali bedanya?',
    'Untuk daging, seberapa tebal potongan yang masih menerima sekitar 10% daya di sisi belakangnya?',
    'Mengapa minyak lebih lambat panas daripada air bila hanya dilihat dari penyerapan gelombangnya?',
  ],
};


const manifest: ModuleManifest = {
  id: 'microwave',
  title: 'Oven Gelombang Mikro',
  summary: 'Panaskan segelas air dengan gelombang, cari titik panas di piring, dan lihat seberapa dalam gelombang menembus makanan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
