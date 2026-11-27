import type { LevelConfig, ModuleManifest } from '@/core/types';

// Newton's laws module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Point masses and rigid blocks, no air drag,
// massless frictionless string and pulley. g = 9.80665 m/s² (core/physics/constants.js).
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/push'),
  sliders: [
    { id: 'force', label: 'Gaya dorong', kind: 'range', unit: 'N', min: 0, max: 40, step: 1, default: 10 },
    { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 2 },
    { id: 'v0', label: 'Kecepatan awal', kind: 'range', unit: 'm/s', min: 0, max: 3, step: 0.5, default: 0 },
  ],
  lesson: [
    {
      heading: 'Apa itu gaya?',
      body: [
        'Gaya adalah dorongan atau tarikan pada suatu benda. Gaya punya besar dan arah, jadi dua gaya yang sama besar tetapi berlawanan arah tidak sama. Satuannya newton (N): satu newton adalah gaya yang membuat benda bermassa 1 kg bergerak dengan percepatan 1 m/s².',
        'Pada gambar, panjang panah menunjukkan besar gaya dan arah panah menunjukkan arah gaya.',
      ],
    },
    {
      heading: 'Hukum Newton I: kelembaman',
      body: [
        'Benda yang diam akan tetap diam, dan benda yang bergerak akan terus bergerak lurus dengan kecepatan tetap, selama tidak ada gaya total yang bekerja padanya. Sifat benda yang mempertahankan keadaan geraknya ini disebut kelembaman (inersia).',
        'Itu sebabnya penumpang tampak terdorong ke depan ketika bus mengerem mendadak: badannya cenderung terus bergerak. Di simulasi, setel gaya dorong 0 dan beri kecepatan awal. Balok terus meluncur tanpa melambat karena lantainya licin dan tidak ada gaya yang menghentikannya.',
      ],
    },
    {
      heading: 'Hukum Newton II: gaya, massa, dan percepatan',
      body: [
        'Bila ada gaya total yang bekerja pada benda, kecepatan benda berubah. Percepatannya sebanding dengan gaya total dan berbanding terbalik dengan massa, dan arahnya sama dengan arah gaya total.',
      ],
      formulas: ['ΣF = m · a'],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'Balok 2 kg didorong dengan gaya 10 N di lantai licin. Percepatannya:', formula: 'a = ΣF / m = 10 N / 2 kg = 5 m/s²' },
        { text: 'Artinya setiap detik kecepatannya bertambah 5 m/s. Dari diam, setelah 1 detik:', formula: 'v = a · t = 5 m/s² · 1 s = 5 m/s' },
        { text: 'Bila massa digandakan menjadi 4 kg dengan gaya yang sama, percepatannya menjadi setengahnya, yaitu 2,5 m/s².' },
        { text: 'Yang dipakai adalah gaya total, yaitu jumlah semua gaya dengan memperhatikan arah. Di sini gaya berat W dan gaya normal N dari lantai sama besar dan berlawanan arah, jadi saling meniadakan dan tidak ikut menentukan gerak mendatar.' },
      ],
    },
    {
      heading: 'Hukum Newton III: aksi dan reaksi',
      body: [
        'Bila benda A memberi gaya pada benda B, maka B memberi gaya pada A yang sama besar dan berlawanan arah. Saat tangan mendorong balok, balok juga mendorong tangan dengan gaya yang sama (dua panah kuning pada gambar).',
        'Kesalahan umum: mengira kedua gaya itu saling meniadakan sehingga tidak ada yang bergerak. Pasangan aksi-reaksi bekerja pada benda yang berbeda (satu pada balok, satu pada tangan), jadi tidak bisa dijumlahkan menjadi nol. Balok tetap dipercepat oleh gaya dari tangan.',
        'Hati-hati juga dengan gaya berat W dan gaya normal N. Keduanya sama besar dan berlawanan arah, tetapi bukan pasangan aksi-reaksi karena bekerja pada balok yang sama. Reaksi dari W adalah tarikan balok pada Bumi, dan reaksi dari N adalah dorongan balok pada lantai.',
      ],
    },
    {
      heading: 'Massa dan berat',
      body: [
        'Massa adalah banyaknya zat dalam benda (kg) dan tidak berubah di mana pun. Berat adalah gaya tarik gravitasi pada benda (N), dihitung dengan W = m · g, dengan g = 9,80665 m/s² dekat permukaan Bumi. Balok 2 kg beratnya kira-kira 19,6 N.',
      ],
      formulas: ['W = m · g'],
    },
    {
      heading: 'Batas model',
      body: [
        'Lantai dianggap licin sempurna dan hambatan udara diabaikan. Pada benda sungguhan, gesekan dan hambatan udara memperlambat balok; gesekan dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Setel gaya dorong 0 dan kecepatan awal 2 m/s, lalu tekan Mulai. Apa yang terjadi pada kecepatan balok? Gaya apa yang menjelaskannya?',
    'Setel gaya 10 N dan massa 2 kg. Berapa percepatannya? Gandakan massa menjadi 4 kg. Apa yang terjadi pada percepatan?',
    'Gandakan gaya dorong dengan massa tetap. Apa yang terjadi pada percepatan dan pada waktu sampai di ujung lintasan?',
    'Perhatikan dua panah kuning (F pada balok dan F′ pada tangan). Mengapa panjangnya selalu sama? Mengapa keduanya tidak saling meniadakan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/friction'),
  sliders: [
    { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 1, max: 20, step: 1, default: 5 },
    { id: 'force', label: 'Gaya tarik sejajar lereng', kind: 'range', unit: 'N', min: 0, max: 100, step: 5, default: 20 },
    { id: 'angle', label: 'Sudut bidang', kind: 'range', unit: '°', min: 0, max: 40, step: 5, default: 20 },
    { id: 'muS', label: 'Koefisien gesekan statis (μs)', kind: 'range', unit: '', min: 0.1, max: 1, step: 0.05, default: 0.5 },
    { id: 'muK', label: 'Koefisien gesekan kinetis (μk)', kind: 'range', unit: '', min: 0.05, max: 1, step: 0.05, default: 0.35 },
  ],
  lesson: [
    {
      heading: 'Gesekan',
      body: [
        'Gesekan adalah gaya yang melawan gerak relatif antara dua permukaan yang bersentuhan. Ada dua macam. Gesekan statis bekerja pada benda yang diam dan mencegahnya mulai bergerak. Gesekan kinetis bekerja pada benda yang sedang meluncur.',
        'Model sederhana (model Coulomb) menyatakan besar gesekan lewat gaya normal N, yaitu gaya tegak lurus permukaan dari permukaan pada benda. Koefisien μ tidak punya satuan dan bergantung pada bahan kedua permukaan. Biasanya μk lebih kecil dari μs.',
      ],
      formulas: ['f<sub>s</sub> ≤ μ<sub>s</sub> · N', 'f<sub>k</sub> = μ<sub>k</sub> · N'],
    },
    {
      heading: 'Gesekan statis menyesuaikan diri',
      body: [
        'Gesekan statis tidak selalu bernilai μs N. Besarnya tepat sama dengan gaya yang mencoba menggerakkan benda, selama gaya itu belum melebihi batas maksimum μs N. Begitu batas itu terlewati, benda meluncur dan gesekan turun menjadi μk N yang lebih kecil.',
        'Arah gesekan selalu melawan kecenderungan gerak, atau gerak itu sendiri bila benda sudah meluncur.',
      ],
    },
    {
      heading: 'Bidang miring: menguraikan berat',
      body: [
        'Pada bidang miring bersudut θ, berat W = m g menarik lurus ke bawah. Kita uraikan menjadi dua arah: sejajar lereng (menarik benda menuruni lereng) dan tegak lurus lereng (ditahan gaya normal).',
      ],
      steps: [
        { text: 'Komponen sejajar lereng, ke bawah:', formula: 'W<sub>∥</sub> = m · g · sin θ' },
        { text: 'Komponen tegak lurus lereng. Benda tidak dipercepat tegak lurus lereng, jadi gaya normal menyeimbangkannya:', formula: 'N = m · g · cos θ' },
        { text: 'Dengan sumbu searah lereng ke atas dan gaya tarik F sejajar lereng ke atas, gaya penggerak sebelum gesekan:', formula: 'F − m · g · sin θ' },
      ],
    },
    {
      heading: 'Kapan balok diam, kapan meluncur?',
      steps: [
        { text: 'Balok diam bila gaya penggerak tidak melebihi gesekan statis maksimum. Gesekan statis kemudian sama besar dengan gaya penggerak:', formula: '|F − m g sin θ| ≤ μ<sub>s</sub> N → diam, f<sub>s</sub> = |F − m g sin θ|' },
        { text: 'Contoh dari simulasi: m = 5 kg, θ = 20°, F = 20 N, μs = 0,5. W∥ = 16,77 N dan N = 46,08 N, jadi μs N = 23,04 N. Gaya penggerak 20 − 16,77 = 3,23 N lebih kecil dari 23,04 N, jadi balok diam dan gesekan statisnya hanya 3,23 N ke bawah lereng (bukan 23,04 N).' },
        { text: 'Bila gaya penggerak melebihi batas, balok meluncur ke arah gaya penggerak dan gesekan kinetis melawannya:', formula: 'm · a = F − m g sin θ − μ<sub>k</sub> N  (meluncur naik)' },
        { text: 'Contoh: dengan F = 60 N dan μk = 0,35, gesekan kinetis 0,35 · 46,08 = 16,13 N, jadi ΣF = 60 − 16,77 − 16,13 = 27,10 N dan a = 27,10 / 5 = 5,42 m/s² ke atas lereng.' },
      ],
    },
    {
      heading: 'Meluncur sendiri menuruni lereng',
      body: [
        'Tanpa gaya tarik (F = 0), balok meluncur turun bila m g sin θ > μs m g cos θ. Massa m dan g saling menghilang, jadi syaratnya hanya bergantung pada sudut dan bahan: tan θ > μs.',
        'Contoh: pada θ = 40° (tan θ = 0,84) dan μs = 0,5, balok pasti meluncur turun dengan a ≈ −3,67 m/s² (tanda minus berarti ke bawah lereng) saat μk = 0,35. Pada θ = 20° (tan θ = 0,36) balok tetap diam.',
      ],
      formulas: ['tan θ > μ<sub>s</sub> → meluncur turun sendiri'],
    },
    {
      heading: 'Batas model',
      body: [
        'Model Coulomb menganggap μ tidak bergantung pada luas sentuh dan kecepatan, dan tidak ada hambatan udara. Nilai μ pada simulasi adalah masukan, bukan nilai bahan tertentu. Bila μk yang dipilih lebih besar dari μs, perhitungan memakai μk = μs.',
      ],
    },
  ],
  tryThis: [
    'Setel gaya tarik 20 N (nilai awal) dan perhatikan gesekan yang bekerja. Naikkan gaya sedikit demi sedikit. Bagaimana gesekan berubah sampai balok mulai meluncur?',
    'Setel gaya tarik 0 dan naikkan sudut bidang dari 0 sampai 40°. Pada sudut berapa balok mulai meluncur turun? Bandingkan dengan tan θ dan μs.',
    'Ganti massa balok dari 5 sampai 20 kg dengan sudut tetap, gaya tarik 0. Apakah syarat meluncur berubah? Mengapa?',
    'Bandingkan percepatan meluncur naik untuk μk = 0,1 dan μk = 0,5 pada gaya tarik 60 N.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/atwood'),
  sliders: [
    { id: 'm1', label: 'Massa balok di meja (m₁)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 4 },
    { id: 'm2', label: 'Massa beban menggantung (m₂)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 2 },
    { id: 'mu', label: 'Koefisien gesekan meja (μ)', kind: 'range', unit: '', min: 0, max: 0.6, step: 0.05, default: 0.2 },
  ],
  lesson: [
    {
      heading: 'Dua benda dihubungkan tali',
      body: [
        'Balok m₁ di meja dihubungkan tali melewati katrol ke beban m₂ yang menggantung. Kita anggap tali dan katrol tak bermassa, katrol licin, dan tali tidak mulur. Akibatnya dua hal: tegangan T sama di sepanjang tali, dan kedua benda punya besar percepatan yang sama.',
        'Gesekan meja pada m₁ memakai satu koefisien μ, baik statis maupun kinetis, untuk menyederhanakan.',
      ],
    },
    {
      heading: 'Menurunkan percepatan',
      body: [
        'Tiap benda ditinjau sendiri dengan Hukum Newton II. Ambil arah gerak (m₁ ke kanan, m₂ ke bawah) sebagai arah positif.',
      ],
      steps: [
        { text: 'Balok m₁ di meja: tali menariknya dengan T, gesekan melawan dengan μ m₁ g. Gaya berat dan gaya normal seimbang.', formula: 'T − μ · m<sub>1</sub> · g = m<sub>1</sub> · a' },
        { text: 'Beban m₂: berat menariknya ke bawah, tali menahannya ke atas.', formula: 'm<sub>2</sub> · g − T = m<sub>2</sub> · a' },
        { text: 'Jumlahkan kedua persamaan. T saling menghilang:', formula: 'm<sub>2</sub> g − μ m<sub>1</sub> g = (m<sub>1</sub> + m<sub>2</sub>) · a' },
        { text: 'Percepatan sistem, dan tegangan tali dari persamaan m₂:', formula: 'a = (m<sub>2</sub> g − μ m<sub>1</sub> g) / (m<sub>1</sub> + m<sub>2</sub>),   T = m<sub>2</sub> (g − a)' },
      ],
    },
    {
      heading: 'Kapan sistem bergerak?',
      body: [
        'Sistem hanya bergerak bila tarikan m₂ g mengalahkan gesekan maksimum μ m₁ g. Karena g muncul di kedua sisi, syaratnya cukup m₂ > μ m₁, tidak bergantung pada nilai g. Bila tidak terpenuhi, sistem diam, gesekan statis sebesar m₂ g menahan balok, dan tegangan tali T = m₂ g.',
      ],
      formulas: ['m<sub>2</sub> > μ · m<sub>1</sub> → bergerak'],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'm₁ = 4 kg, m₂ = 2 kg, μ = 0,2. Berat m₂ adalah 19,61 N dan gesekan maksimum 0,2 · 4 · 9,80665 = 7,85 N. Percepatan:', formula: 'a = (19,61 − 7,85) / (4 + 2) = 1,96 m/s²' },
        { text: 'Tegangan tali dari persamaan m₂. Sebagai pemeriksaan, persamaan m₁ memberi hasil yang sama: T = 4 · (1,96 + 0,2 · 9,80665) = 15,69 N.', formula: 'T = 2 · (9,80665 − 1,96) = 15,69 N' },
        { text: 'Dengan μ = 0,6, gesekan maksimum 23,54 N lebih besar dari berat m₂ (19,61 N), jadi sistem diam dan T = 19,61 N.' },
      ],
    },
    {
      heading: 'Kasus tanpa gesekan dan pasangan aksi-reaksi',
      body: [
        'Bila μ = 0, percepatan menjadi a = m₂ g / (m₁ + m₂), selalu lebih kecil dari g karena beban m₂ harus ikut menggerakkan m₁. Tegangan talinya T = m₁ m₂ g / (m₁ + m₂), lebih kecil dari berat m₂.',
        'Hukum III: tali menarik balok m₁ dengan gaya T, dan balok m₁ menarik tali dengan gaya T ke arah sebaliknya; hal yang sama berlaku di ujung m₂. Karena tali tak bermassa, tegangannya sama di kedua ujung.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Tali dan katrol dianggap tak bermassa dan licin. Pada katrol bermassa, tegangan di kedua sisi katrol berbeda dan perhitungannya melibatkan gerak berputar, yang tidak dibahas di sini. Hambatan udara diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Setel μ = 0 dan m₁ = m₂. Berapa percepatannya dibandingkan g? Mengapa tidak sama dengan g?',
    'Naikkan μ pelan-pelan dengan m₁ = 4 kg dan m₂ = 2 kg. Pada μ berapa sistem tidak lagi bergerak? Bandingkan dengan m₂ / m₁.',
    'Gandakan m₁ dan m₂ bersama-sama dengan μ tetap. Apa yang terjadi pada percepatan? Pada tegangan tali?',
    'Pada sistem yang diam, berapa tegangan tali dan gesekan statis? Bandingkan dengan berat m₂.',
  ],
};

const manifest: ModuleManifest = {
  id: 'newton',
  title: 'Hukum Newton',
  summary: 'Dorong balok dan lihat bagaimana gaya, massa, dan gesekan menentukan geraknya, dari lantai licin sampai dua benda bertali.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
