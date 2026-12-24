import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-hydropower-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/wall'),
  sliders: [
    range('water', 'Tinggi air', 'm', 10, 50, 5, 40),
    range('hole', 'Tinggi lubang dari dasar', 'm', 5, 45, 5, 10),
    {
      id: 'lake',
      label: 'Panjang danau',
      kind: 'choice',
      options: [
        { value: '100', label: '100 m' },
        { value: '1000', label: '1 km' },
        { value: '10000', label: '10 km' },
      ],
      default: '1000',
    },
  ],
  lesson: [
    {
      heading: 'Air mendorong ke samping',
      body: [
        'Bendungan menahan air sungai sehingga terbentuk danau buatan yang disebut waduk. Air di waduk tidak hanya menekan dasar, tetapi juga mendorong dinding bendungan ke samping. Panah jingga menunjukkan kuat dorongannya.',
        'Tekan Mulai untuk melihat air memancar dari lubang di dinding.',
      ],
    },
    {
      heading: 'Makin dalam, makin kuat',
      body: [
        'Air di bagian bawah menanggung berat semua air di atasnya. Karena itu tekanannya bertambah sesuai kedalaman, dihitung dari permukaan air.',
      ],
      formulas: ['P = ρ × g × h'],
      steps: [
        { text: 'Lubang di kedalaman 30 m:', formula: 'P = 1000 × 9,81 × 30 ≈ 294.000 Pa = 294 kPa' },
        { text: 'Artinya pada setiap 1 m² dinding:', formula: 'dorongannya setara berat 30 ton' },
      ],
    },
    {
      heading: 'Mengapa kakinya tebal?',
      body: [
        'Dorongan terbesar ada di dasar, jadi bagian bawah bendungan dibuat jauh lebih tebal daripada puncaknya. Dinding yang tebal juga berat, sehingga tidak mudah terdorong.',
      ],
    },
    {
      heading: 'Danau panjang tidak menambah tekanan',
      body: [
        'Ubah panjang danau dari 100 m menjadi 10 km. Panah dan pancarannya tidak berubah. Tekanan air yang diam hanya bergantung pada kedalaman, bukan pada banyaknya air.',
      ],
    },
    {
      heading: 'Pancaran dari lubang',
      body: [
        'Air dari lubang yang dalam keluar lebih cepat. Tetapi lubang yang terlalu rendah tidak memberi waktu bagi air untuk terbang jauh. Pancaran terjauh berasal dari lubang di tengah kedalaman air.',
      ],
      steps: [
        { text: 'Lubang 30 m di bawah permukaan:', formula: 'laju 24,3 m/s, atau sekitar 87 km/jam' },
      ],
    },
  ],
  tryThis: [
    'Setel tinggi air 40 m dan lubang 10 m, lalu turunkan air menjadi 25 m. Berapa tekanan di lubang sekarang?',
    'Ubah panjang danau menjadi 10 km. Apakah tekanan di lubang berubah? Mengapa?',
    'Dengan tinggi air 50 m, cari tinggi lubang yang pancarannya jatuh paling jauh.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/plant'),
  sliders: [
    range('head', 'Tinggi jatuh (H)', 'm', 10, 400, 10, 80),
    range('flow', 'Debit (Q)', 'm³/s', 5, 60, 5, 40),
    range('diameter', 'Garis tengah pipa pesat', 'm', 2, 6, 0.5, 3.5),
  ],
  lesson: [
    {
      heading: 'Dari danau ke stopkontak',
      body: [
        'Air di waduk menyimpan energi potensial. Air itu turun lewat pipa besar yang disebut pipa pesat, lalu memutar turbin. Turbin memutar generator, dan generator menghasilkan listrik.',
        'Tekan Mulai untuk mengikuti air dari waduk sampai keluar ke sungai.',
      ],
    },
    {
      heading: 'Daya listrik',
      body: [
        'Setiap detik, air bermassa ρQ turun setinggi H. Sebagian energinya hilang di turbin dan generator, jadi hasilnya dikalikan efisiensi η.',
      ],
      formulas: ['P = η ρ g Q H'],
      steps: [
        { text: 'H = 80 m, Q = 40 m³/s, η = 0,9:', formula: 'P = 0,9 × 1000 × 9,81 × 40 × 80 ≈ 28,2 MW' },
        { text: 'Setelah dikurangi gesekan pipa:', formula: 'P ≈ 28,0 MW, cukup untuk sekitar 140.000 rumah' },
      ],
    },
    {
      heading: 'Pipa pesat jangan terlalu sempit',
      body: [
        'Untuk debit yang sama, pipa sempit memaksa air mengalir lebih cepat. Gesekan di pipa lalu mengurangi tinggi jatuh yang berguna. Kehilangannya sebanding dengan kuadrat laju air.',
      ],
      formulas: ['v = Q / A', 'h<sub>gesek</sub> = f (L / D) v² / (2g)'],
      steps: [
        { text: 'Pipa 3,5 m:', formula: 'v = 4,2 m/s, hilang 0,6 m' },
        { text: 'Pipa 2 m:', formula: 'v = 12,7 m/s, hilang 9,9 m' },
      ],
    },
    {
      heading: 'Memilih turbin',
      body: [
        'Turbin Kaplan mirip baling-baling kapal dan dipakai pada tinggi jatuh sekitar 2–70 m. Turbin Francis dipakai pada 10–300 m. Turbin Pelton, yang mangkuknya disemprot pancaran air, dipakai pada 80–1.600 m. Rentangnya saling tumpang tindih.',
      ],
    },
    {
      heading: 'Contoh: Waduk Jatiluhur',
      body: [
        'PLTA Jatiluhur di Purwakarta memakai enam turbin Francis berdaya 32,3 MW, dengan tinggi jatuh paling besar 80,2 m. Dengan rumus di atas, satu turbin memerlukan sekitar 46 m³ air tiap detik bila efisiensinya 90%.',
      ],
    },
  ],
  tryThis: [
    'Gandakan tinggi jatuh dari 80 menjadi 160 m. Berapa kali lipat dayanya?',
    'Setel debit 60 m³/s dan pipa 2 m. Berapa bagian tinggi jatuh yang hilang? Lebarkan pipanya menjadi 4 m dan bandingkan.',
    'Turbin apa yang cocok untuk tinggi jatuh 30 m, dan untuk 400 m?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/stability'),
  sliders: [
    range('water', 'Tinggi air (H)', 'm', 10, 50, 5, 50),
    range('base', 'Lebar dasar (B)', 'm', 15, 60, 5, 40),
    {
      id: 'uplift',
      label: 'Air yang merembes di bawah dasar',
      kind: 'choice',
      options: [
        { value: '0', label: 'Tidak ada' },
        { value: '0.5', label: 'Sebagian, ada drainase' },
        { value: '1', label: 'Penuh' },
      ],
      default: '0.5',
    },
    {
      id: 'rock',
      label: 'Dasar bendungan',
      kind: 'choice',
      options: [
        { value: 'flat', label: 'Rata di atas batuan' },
        { value: 'keyed', label: 'Dikunci ke batuan' },
      ],
      default: 'flat',
    },
  ],
  lesson: [
    {
      heading: 'Bertahan dengan berat sendiri',
      body: [
        'Bendungan gravitasi menahan air hanya dengan beratnya dan gesekan dengan batuan di bawahnya. Semua gaya di sini dihitung untuk satu meter lebar bendungan.',
        'Tekan Mulai untuk mengisi waduk dan melihat apakah bendungannya bertahan.',
      ],
    },
    {
      heading: 'Gaya dorong air',
      body: [
        'Tekanan bertambah dari nol di permukaan sampai ρgH di dasar, jadi rata-ratanya ½ρgH. Dikalikan luas H × 1 m, diperoleh gaya dorong yang bekerja pada ketinggian H/3.',
      ],
      formulas: ['F = ½ ρ g H²'],
      steps: [
        { text: 'H = 50 m:', formula: 'F = ½ × 1000 × 9,81 × 50² ≈ 12,3 MN' },
        { text: 'Air setengahnya, 25 m:', formula: 'F ≈ 3,1 MN, hanya seperempatnya' },
      ],
    },
    {
      heading: 'Berat dan gaya angkat',
      body: [
        'Penampangnya didekati dengan segitiga setinggi 50 m. Air yang merembes di bawah dasar menekan ke atas dan mengurangi berat efektif. Drainase mengurangi tekanan rembesan ini.',
      ],
      formulas: ['W = ½ ρ<sub>beton</sub> g B h<sub>bendungan</sub>', 'U = ½ c ρ g H B'],
      steps: [
        { text: 'B = 40 m:', formula: 'W ≈ 23,5 MN' },
        { text: 'Rembesan sebagian, c = 0,5:', formula: 'U ≈ 4,9 MN' },
      ],
    },
    {
      heading: 'Dua cara runtuh',
      body: [
        'Bendungan bisa tergeser bila gaya dorong melebihi gesekan, atau terguling pada kaki hilir bila torsi dorong dan angkat melebihi torsi berat. Faktor aman 1 berarti tepat di batas; perancang memerlukan cadangan di atas itu.',
      ],
      formulas: ['geser: μ (W − U) / F', 'guling: (W × 2B/3) / (F × H/3 + U × 2B/3)'],
      steps: [
        { text: 'Geser pada contoh ini:', formula: '0,7 × (23,5 − 4,9) / 12,3 ≈ 1,06' },
        { text: 'Guling pada contoh ini:', formula: '628 / (204 + 131) ≈ 1,87' },
      ],
    },
    {
      heading: 'Aturan sepertiga tengah',
      body: [
        'Gabungan semua gaya memotong dasar di satu titik. Selama titik itu berada di sepertiga tengah, seluruh dasar tetap tertekan. Bila titiknya keluar ke arah hilir, tumit bendungan cenderung terangkat dan retak, dan air makin mudah merembes.',
        'Pada bendungan gravitasi sungguhan, lebar dasarnya sekitar 70–85% dari tingginya. Untuk tinggi 50 m itu berarti sekitar 35–43 m.',
      ],
    },
  ],
  tryThis: [
    'Ubah rembesan menjadi penuh pada air 50 m dan dasar 40 m. Apa yang terjadi, dan pada tinggi air berapa?',
    'Pada rembesan sebagian dan air 50 m, berapa lebar dasar terkecil yang tidak tergeser?',
    'Kunci dasarnya ke batuan dan setel lebar dasar 20 m. Bagaimana bendungan ini runtuh sekarang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'hydropower',
  title: 'Bendungan dan PLTA',
  summary: 'Lihat mengapa kaki bendungan harus tebal, ubah air yang jatuh menjadi listrik, lalu uji apakah bendungannya tergeser atau terguling.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
