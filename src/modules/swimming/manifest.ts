import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-swimming-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/stroke'),
  sliders: [
    {
      id: 'show',
      label: 'Percobaan',
      kind: 'choice',
      options: [
        { value: 'swim', label: 'Mengayuh' },
        { value: 'float', label: 'Mengapung' },
      ],
      default: 'swim',
    },
    {
      id: 'water',
      label: 'Air',
      kind: 'choice',
      options: [
        { value: 'fresh', label: 'Air tawar' },
        { value: 'sea', label: 'Air laut' },
      ],
      default: 'fresh',
    },
    range('force', 'Mengayuh: gaya dorong tangan', 'N', 40, 200, 10, 100),
    range('rate', 'Mengayuh: kayuhan tiap menit', '', 30, 90, 5, 60),
    range('air', 'Mengapung: udara di paru-paru', 'L', 1, 6, 0.1, 5.5),
  ],
  lesson: [
    {
      heading: 'Maju dengan mendorong ke belakang',
      body: [
        'Di dalam air tidak ada lantai untuk dipijak. Perenang mendorong air ke belakang dengan tangannya. Air membalas dengan gaya yang sama besar ke arah depan. Gaya balasan itulah yang memajukan badan. Ini hukum ketiga Newton.',
        'Tekan Mulai untuk melihat badan maju setiap kali tangan mendorong.',
      ],
    },
    {
      heading: 'Mendorong, lalu meluncur',
      body: [
        'Saat tangan mendorong, badan makin cepat. Saat tangan kembali ke depan, tidak ada dorongan dan air memperlambat badan. Karena itu grafik lajunya bergerigi.',
      ],
      steps: [
        { text: 'Gaya 100 N, 60 kayuhan tiap menit:', formula: 'rata-rata 1,36 m/s, 1,36 m tiap kayuhan' },
        { text: 'Gaya 100 N, 30 kayuhan tiap menit:', formula: 'rata-rata 0,95 m/s, 1,90 m tiap kayuhan' },
      ],
    },
    {
      heading: 'Tangan dibuka, bukan dikepal',
      body: [
        'Telapak yang terbuka mendorong lebih banyak air daripada kepalan. Lengan yang kembali ke depan lewat di atas air, karena udara jauh lebih mudah dilewati daripada air.',
      ],
    },
    {
      heading: 'Mengapa badan bisa mengapung?',
      body: [
        'Pilih "Mengapung". Badan mengapung bila massa jenisnya lebih kecil daripada massa jenis air. Badan manusia hampir sama padatnya dengan air, jadi sedikit perubahan saja sudah menentukan.',
      ],
      formulas: ['massa jenis = massa / volume'],
    },
    {
      heading: 'Paru-paru sebagai pelampung',
      body: [
        'Menarik napas membuat dada mengembang. Volume bertambah, tetapi massanya hampir tetap, sehingga massa jenis badan turun.',
      ],
      steps: [
        { text: 'Badan contoh 70 kg dengan 6 L udara:', formula: '980 kg/m³, mengapung di air tawar' },
        { text: 'Dengan 2 L udara:', formula: '1.038 kg/m³, tenggelam' },
        { text: 'Batasnya di air tawar:', formula: 'sekitar 4,5 L' },
      ],
    },
    {
      heading: 'Lebih mudah di laut',
      body: [
        'Air laut mengandung garam sehingga lebih padat, sekitar 1.025 kg/m³. Badan contoh ini sudah mengapung dengan 2,9 L udara. Setiap orang berbeda, tergantung lemak, otot, dan tulangnya.',
        'Jangan pernah berenang sendirian, dan jangan berlomba menahan napas di dalam air.',
      ],
    },
  ],
  tryThis: [
    'Naikkan gaya dorong dari 100 menjadi 200 N. Apakah laju rata-ratanya juga menjadi dua kali?',
    'Pilih Mengapung di air tawar, lalu kurangi udaranya sedikit demi sedikit. Kapan badan mulai tenggelam?',
    'Dengan 4 L udara, bandingkan air tawar dan air laut. Mengapa hasilnya berbeda?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/race'),
  sliders: [
    range('thrust', 'Dorongan rata-rata F', 'N', 10, 150, 5, 50),
    range('tilt', 'Kemiringan badan (kaki turun)', '°', 0, 30, 1, 10),
    range('area', 'Luas badan lurus dari depan A₀', 'm²', 0.07, 0.12, 0.01, 0.09),
  ],
  lesson: [
    {
      heading: 'Dua perenang, dorongan yang sama',
      body: [
        'Perenang di lintasan jauh selalu lurus mendatar. Perenang di lintasan dekat memakai kemiringan yang kamu pilih. Keduanya mendorong air sama kuat.',
        'Tekan Mulai dan lihat siapa yang lebih dulu menempuh 25 m.',
      ],
    },
    {
      heading: 'Hambatan air',
      body: [
        'Air menahan badan yang bergerak. Pada laju renang, gaya hambatnya sebanding dengan kuadrat laju dan dengan luas badan yang terlihat dari depan.',
      ],
      formulas: ['F<sub>hambat</sub> = ½ ρ C<sub>d</sub> A v²'],
    },
    {
      heading: 'Laju yang tetap',
      body: [
        'Mula-mula dorongan lebih besar daripada hambatan, jadi perenang makin cepat. Hambatannya ikut naik sampai sama besar dengan dorongan. Sejak itu lajunya tetap, seperti laju akhir penerjun payung.',
      ],
      formulas: ['F = ½ ρ C<sub>d</sub> A v²  →  v = √[2F / (ρ C<sub>d</sub> A)]'],
      steps: [
        { text: 'Badan lurus, A = 0,09 m², F = 50 N:', formula: 'v = √[2 × 50 / (1.000 × 0,6 × 0,09)] = 1,36 m/s' },
        { text: 'Waktu 50 m pada laju tetap itu:', formula: '50 / 1,36 = 36,7 s' },
      ],
    },
    {
      heading: 'Kaki yang turun itu mahal',
      body: [
        'Badan yang miring memperlihatkan perut dan paha ke arah air yang datang. Luas tambahannya kira-kira luas sisi badan dikali sin kemiringannya.',
      ],
      formulas: ['A = A₀ + 0,6 sin α'],
      steps: [
        { text: 'Kemiringan 10°:', formula: 'A = 0,09 + 0,6 × 0,174 = 0,194 m²' },
        { text: 'Dengan dorongan 50 N yang sama:', formula: 'v = 0,93 m/s, hanya 68% dari badan lurus' },
      ],
    },
    {
      heading: 'Daya tumbuh dengan pangkat tiga',
      body: [
        'Daya adalah gaya dikali laju. Karena gayanya sebanding dengan v², dayanya sebanding dengan v³. Dua kali lebih cepat berarti delapan kali daya.',
      ],
      formulas: ['P = F v = ½ ρ C<sub>d</sub> A v³'],
      steps: [
        { text: 'Badan lurus, 25 N:', formula: '0,96 m/s, 24 W' },
        { text: 'Badan lurus, 100 N:', formula: '1,92 m/s, 192 W' },
      ],
    },
    {
      heading: 'Melawan tenaga atau melawan hambatan?',
      body: [
        'Memperkecil hambatan sering lebih menguntungkan daripada mendorong lebih keras. Karena itu perenang meluruskan badan, menunduk melihat dasar kolam, dan merapatkan kaki.',
        'Tenaga ototnya jauh lebih besar daripada daya yang dihitung di sini. Sebagian terpakai untuk melempar air ke belakang, dan sebagian besar menjadi panas tubuh.',
      ],
    },
  ],
  tryThis: [
    'Setel kemiringan 0°, lalu naikkan dorongan dari 25 menjadi 100 N. Menjadi berapa kali laju dan dayanya?',
    'Pada kemiringan 10°, berapa dorongan yang dibutuhkan agar secepat badan lurus dengan 50 N?',
    'Pada 50 N dan 0°, ubah A₀ dari 0,12 menjadi 0,07 m². Berapa detik yang dihemat untuk 50 m?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [
    {
      id: 'arms',
      label: 'Letak lengan',
      kind: 'choice',
      options: [
        { value: 'down', label: 'Di samping badan' },
        { value: 'front', label: 'Lurus ke depan' },
      ],
      default: 'down',
    },
    range('air', 'Udara di paru-paru', 'L', 1, 6, 0.5, 4),
    range('kick', 'Tendangan ke atas rata-rata', 'N', 0, 20, 1, 5),
    range('foam', 'Pelampung busa di antara paha', 'L', 0, 3, 0.5, 0),
  ],
  lesson: [
    {
      heading: 'Mengapa kaki tenggelam?',
      body: [
        'Banyak orang bisa mengapung, tetapi kakinya biasanya turun. Penyebabnya bukan berat badan seluruhnya, melainkan letak dua titik: titik berat dan titik apung.',
        'Tekan Mulai untuk melihat badan yang semula mendatar.',
      ],
    },
    {
      heading: 'Dua titik yang berbeda',
      body: [
        'Berat bekerja di titik berat. Gaya apung bekerja di titik pusat air yang dipindahkan badan. Dada berisi udara: volumenya besar, massanya kecil. Kaki berisi otot dan tulang yang lebih padat. Karena itu titik apung sedikit lebih dekat ke kepala.',
      ],
      steps: [
        { text: 'Badan contoh, 4 L udara, titik berat:', formula: '72,2 cm dari puncak kepala' },
        { text: 'Titik apung:', formula: '70,4 cm dari puncak kepala' },
      ],
    },
    {
      heading: 'Torsinya',
      body: [
        'Gaya apung ke atas dan berat ke bawah tidak segaris, jadi keduanya memutar badan. Lengannya mengecil saat badan makin tegak.',
      ],
      formulas: ['τ = F<sub>apung</sub> d cos θ'],
      steps: [
        { text: 'Saat mendatar:', formula: 'τ = 681 N × 0,0176 m = 12,0 N m' },
        { text: 'Tanpa bantuan apa pun, putarannya berhenti saat:', formula: 'θ = 90°, titik apung tepat di atas titik berat' },
      ],
    },
    {
      heading: 'Tendangan sebagai penahan',
      body: [
        'Tendangan mendorong kaki ke atas dengan lengan yang panjang, hampir 88 cm dari titik berat. Jadi gaya yang kecil sudah cukup.',
      ],
      formulas: ['F<sub>kaki</sub> l ≥ F<sub>apung</sub> d'],
      steps: [
        { text: 'Agar tetap mendatar:', formula: 'F = 12,0 / 0,878 = 13,7 N' },
        { text: 'Bila hanya 5 N, kaki turun sampai:', formula: 'cos θ = 4,39 / 11,99, θ = 69°' },
      ],
    },
    {
      heading: 'Lengan ke depan',
      body: [
        'Lengan sedikit lebih padat daripada air. Bila dijulurkan ke depan kepala, beratnya mengimbangi berat kaki, dan kedua titik saling mendekat. Torsinya turun dari 12,0 menjadi 8,0 N m, dan tendangan 8,5 N sudah cukup.',
      ],
    },
    {
      heading: 'Napas penuh justru menurunkan kaki',
      body: [
        'Udara tambahan mengangkat dada, bukan kaki. Dengan 6 L udara, torsinya menjadi 17,9 N m. Badan lebih mudah mengapung, tetapi lebih sulit mendatar.',
        'Pelampung busa di antara paha bekerja sebaliknya: gaya apung ditambahkan di belakang titik berat.',
      ],
    },
    {
      heading: 'Yang tidak dihitung',
      body: [
        'Saat berenang cepat, air yang mengalir di bawah badan ikut mengangkat kaki. Bagian badan yang keluar dari air juga mengubah gaya apungnya. Keduanya tidak ada di model ini.',
        'Kaki yang turun menambah hambatan, seperti di tingkat Menengah. Jadi keseimbangan ikut menentukan laju.',
      ],
    },
  ],
  tryThis: [
    'Dengan lengan di samping dan 4 L udara, cari tendangan terkecil yang menjaga badan tetap mendatar.',
    'Tanpa tendangan, bandingkan pelampung 0 L dan 3 L. Mengapa turunnya jauh lebih lambat, dan mengapa tetap turun?',
    'Pada tendangan 5 N, ubah udara dari 4 menjadi 1 L. Apa yang terjadi, dan apa ruginya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'swimming',
  title: 'Fisika Renang',
  summary: 'Dorong air ke belakang agar badan maju, kurangi hambatan supaya lebih cepat, lalu cari tahu mengapa kaki biasanya tenggelam lebih dulu.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
