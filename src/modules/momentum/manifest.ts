import type { LevelConfig, ModuleManifest } from '@/core/types';

// Momentum and collisions module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Ideal models: smooth bodies without friction or spin, no external force
// during the collision, a constant coefficient of restitution, and a rigid smooth floor.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/collision'),
  sliders: [
    {
      id: 'kind',
      label: 'Jenis tumbukan',
      kind: 'choice',
      options: [
        { value: 'menyatu', label: 'Menyatu (e = 0)' },
        { value: 'lenting', label: 'Memantul sempurna (e = 1)' },
      ],
      default: 'menyatu',
    },
    { id: 'm1', label: 'Massa benda 1 (m₁)', kind: 'range', unit: 'kg', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'm2', label: 'Massa benda 2 (m₂)', kind: 'range', unit: 'kg', min: 0.5, max: 5, step: 0.5, default: 3 },
    { id: 'v1', label: 'Kecepatan benda 1 (v₁)', kind: 'range', unit: 'm/s', min: 1, max: 6, step: 0.5, default: 4 },
    { id: 'v2', label: 'Kecepatan benda 2 (v₂)', kind: 'range', unit: 'm/s', min: -4, max: 0, step: 0.5, default: 0 },
  ],
  lesson: [
    {
      heading: 'Apa itu momentum?',
      body: [
        'Momentum adalah "jumlah gerak" sebuah benda: massa dikali kecepatan. Benda yang berat atau melaju cepat punya momentum besar, sehingga sulit dihentikan. Satuannya kg·m/s.',
        'Momentum adalah vektor, jadi punya arah. Di simulasi ini kanan bernilai positif dan kiri bernilai negatif.',
      ],
      formulas: ['p = m v'],
    },
    {
      heading: 'Momentum total kekal',
      body: [
        'Bila tidak ada gaya luar (di sini rel licin dan gesekan diabaikan), momentum total kedua benda sama sebelum dan sesudah tumbukan. Ini akibat hukum ketiga Newton: selama bersentuhan, benda 1 mendorong benda 2 dengan gaya sama besar tetapi berlawanan arah, selama waktu yang sama. Momentum yang diterima benda 2 persis sebesar momentum yang hilang dari benda 1.',
      ],
      formulas: ['m<sub>1</sub>v<sub>1</sub> + m<sub>2</sub>v<sub>2</sub> = m<sub>1</sub>v<sub>1</sub>′ + m<sub>2</sub>v<sub>2</sub>′'],
    },
    {
      heading: 'Dua jenis tumbukan',
      body: [
        'Menyatu (tidak lenting sama sekali, e = 0): kedua benda saling menempel dan bergerak dengan satu kecepatan. Memantul sempurna (lenting sempurna, e = 1): kedua benda saling menjauh sesudah bertumbukan dan kecepatan saling menjauh sama besar dengan kecepatan saling mendekat.',
      ],
      formulas: [
        'Menyatu: v′ = (m<sub>1</sub>v<sub>1</sub> + m<sub>2</sub>v<sub>2</sub>) / (m<sub>1</sub> + m<sub>2</sub>)',
        'Memantul: v<sub>1</sub>′ = ((m<sub>1</sub> − m<sub>2</sub>) v<sub>1</sub> + 2 m<sub>2</sub> v<sub>2</sub>) / (m<sub>1</sub> + m<sub>2</sub>),   v<sub>2</sub>′ = ((m<sub>2</sub> − m<sub>1</sub>) v<sub>2</sub> + 2 m<sub>1</sub> v<sub>1</sub>) / (m<sub>1</sub> + m<sub>2</sub>)',
      ],
      steps: [
        { text: 'Contoh dari simulasi: m₁ = 2 kg, v₁ = 4 m/s, m₂ = 3 kg diam. Momentum total sebelum:', formula: 'p = 2 · 4 + 3 · 0 = 8 kg·m/s' },
        { text: 'Bila menyatu, kecepatan bersama:', formula: 'v′ = 8 / (2 + 3) = 1,6 m/s' },
        { text: 'Bila memantul sempurna, benda 1 terpantul balik dan benda 2 melaju:', formula: 'v<sub>1</sub>′ = −0,8 m/s,   v<sub>2</sub>′ = 3,2 m/s' },
        { text: 'Periksa momentumnya: 2 · (−0,8) + 3 · 3,2 = 8 kg·m/s, sama dengan sebelum tumbukan.' },
      ],
    },
    {
      heading: 'Energi kinetik tidak selalu kekal',
      body: [
        'Momentum selalu kekal bila tidak ada gaya luar, tetapi energi kinetik hanya kekal pada tumbukan lenting sempurna. Pada tumbukan menyatu sebagian energi kinetik berubah menjadi panas, bunyi, dan kerusakan benda. Besarnya, dengan μ = m₁m₂ / (m₁ + m₂):',
      ],
      formulas: ['E<sub>hilang</sub> = ½ μ (v<sub>1</sub> − v<sub>2</sub>)²   (menyatu)'],
      steps: [
        { text: 'Contoh di atas: energi kinetik sebelum ½ · 2 · 4² = 16 J. Sesudah menyatu ½ · 5 · 1,6² = 6,4 J, jadi hilang 9,6 J.', formula: '½ · (2 · 3 / 5) · 4² = 9,6 J' },
        { text: 'Pada tumbukan memantul sempurna energi kinetik sesudah tetap 16 J. Tumbukan nyata ada di antara keduanya (0 < e < 1); tingkat Menengah memakai e yang bisa diatur.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Biru adalah benda 1 dan oranye benda 2; ukuran benda mengikuti massanya. Panah di atas benda menunjukkan kecepatan saat itu. Pada batang di bawah lantai, momentum tiap benda dijajarkan ujung ke ujung dari garis nol, dan garis tebal menunjukkan momentum total: letaknya sama pada batang "sebelum" dan "sesudah". Panjang batang disesuaikan agar muat di layar. Batang hijau di bawahnya adalah energi kinetik: garis putus menunjukkan nilai sebelum, dan bagian hijau nilai sesudah.',
        'Gerak digambar dengan kecepatan layar, bukan waktu sebenarnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rel dianggap licin, benda tidak berputar, dan tumbukan terjadi seketika. Tingkat ini hanya memakai e = 0 atau e = 1. Gaya selama tumbukan tidak dihitung (lihat tingkat Lanjut), dan tumbukan miring di bidang datar (dua dimensi) dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Pilih "menyatu" dengan m₁ = 2 kg, m₂ = 3 kg, v₂ = 0. Hitung dulu v′ dengan rumus, lalu cocokkan dengan layar.',
    'Bandingkan batang "sebelum" dan "sesudah". Apa yang sama dan apa yang berbeda, untuk momentum dan untuk energi kinetik?',
    'Pilih "memantul sempurna" dan buat benda ringan (0,5 kg) menumbuk benda berat (5 kg) yang diam. Ke arah mana benda 1 bergerak sesudahnya? Bagaimana bila benda berat menumbuk benda ringan?',
    'Pilih "memantul sempurna" dengan m₁ = m₂ dan v₂ = 0. Apa yang terjadi pada kecepatan kedua benda?',
    'Beri benda 2 kecepatan negatif (bergerak ke kiri). Apakah momentum total tetap kekal? Bisakah momentum total bernilai negatif?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/billiard'),
  sliders: [
    { id: 'm1', label: 'Massa bola 1 (m₁)', kind: 'range', unit: 'kg', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'm2', label: 'Massa bola 2 (m₂)', kind: 'range', unit: 'kg', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'speed', label: 'Kelajuan bola 1 (v)', kind: 'range', unit: 'm/s', min: 1, max: 6, step: 0.5, default: 4 },
    { id: 'contactAngle', label: 'Sudut kontak (φ)', kind: 'range', unit: '°', min: 0, max: 80, step: 5, default: 30 },
    { id: 'e', label: 'Koefisien lenting (e)', kind: 'range', unit: '', min: 0, max: 1, step: 0.1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Tumbukan di bidang',
      body: [
        'Pada tumbukan miring (seperti dua bola biliar), momentum tetap kekal, tetapi sebagai vektor: komponen x dan komponen y masing-masing kekal. Di simulasi ini bola 2 mula-mula diam dan bola 1 datang dari kiri sepanjang sumbu x. Pandangan dari atas, tanpa gesekan, dan bola tidak berputar.',
      ],
      formulas: ['p<sub>x</sub>: m<sub>1</sub>v = m<sub>1</sub>v<sub>1x</sub>′ + m<sub>2</sub>v<sub>2x</sub>′,   p<sub>y</sub>: 0 = m<sub>1</sub>v<sub>1y</sub>′ + m<sub>2</sub>v<sub>2y</sub>′'],
    },
    {
      heading: 'Sudut kontak',
      body: [
        'Saat kedua bola bersentuhan, tariklah garis dari pusat bola 1 ke pusat bola 2. Sudut antara arah gerak bola 1 dan garis ini adalah sudut kontak φ. Bila φ = 0° bola 1 menumbuk tepat di tengah bola 2 (tumbukan lurus). Makin besar φ, makin tipis bola 1 mengenai bola 2; mendekati 90° bola 1 hanya menyerempet.',
        'Jarak antara garis gerak bola 1 dan pusat bola 2 adalah (r₁ + r₂) sin φ. Sudut-sudut di simulasi diukur dari arah gerak awal bola 1; sudut ke atas dihitung positif dan ke bawah negatif, sedangkan layar menuliskannya sebagai "ke atas" atau "ke bawah".',
      ],
    },
    {
      heading: 'Gaya hanya sepanjang garis pusat',
      body: [
        'Bola licin hanya saling mendorong tegak lurus permukaan, yaitu sepanjang garis pusat. Dua akibatnya: bola 2 selalu bergerak tepat sepanjang garis itu (jadi arah geraknya adalah φ), dan komponen kecepatan bola 1 yang tegak lurus garis itu tidak berubah karena tidak ada gaya pada arah tersebut.',
      ],
    },
    {
      heading: 'Menghitung kecepatan sesudah tumbukan',
      body: [
        'Uraikan kecepatan bola 1 menjadi komponen sepanjang garis pusat (v cos φ) dan tegak lurus garis itu (v sin φ). Hanya komponen sepanjang garis yang berubah, dan persoalannya menjadi tumbukan satu garis seperti di tingkat Dasar.',
      ],
      formulas: [
        'm<sub>1</sub> v cos φ = m<sub>1</sub>u<sub>1</sub> + m<sub>2</sub>u<sub>2</sub>,   u<sub>2</sub> − u<sub>1</sub> = e v cos φ',
        'u<sub>2</sub> = (m<sub>1</sub> / (m<sub>1</sub> + m<sub>2</sub>)) (1 + e) v cos φ,   u<sub>1</sub> = ((m<sub>1</sub> − e m<sub>2</sub>) / (m<sub>1</sub> + m<sub>2</sub>)) v cos φ',
      ],
      steps: [
        { text: 'Bola 2 bergerak sepanjang garis pusat dengan kelajuan u₂ pada sudut φ. Bola 1 punya komponen u₁ sepanjang garis pusat dan komponen v sin φ yang tegak lurus.' },
        { text: 'Contoh dari simulasi: m₁ = m₂ = 2 kg, v = 4 m/s, φ = 30°, e = 1:', formula: 'u<sub>2</sub> = ½ · 2 · 4 · cos 30° = 3,46 m/s,   u<sub>1</sub> = 0' },
        { text: 'Bola 1 hanya punya komponen tegak lurus, yaitu v sin 30° = 2 m/s pada arah 30° − 90° = −60° (ke bawah). Bola 2 melaju 3,46 m/s pada 30° (ke atas).' },
      ],
    },
    {
      heading: 'Mengapa sering 90°?',
      body: [
        'Bila m₁ = m₂ dan e = 1, maka u₁ = 0: bola 1 hanya punya komponen tegak lurus garis pusat, sedangkan bola 2 bergerak sepanjang garis pusat. Kedua kecepatan akhir jadi saling tegak lurus, sehingga sudut di antara kedua bola tepat 90°. Itulah sebabnya bola biliar yang bertumbukan miring cenderung berpisah membentuk sudut siku, tepat sesaat sesudah tumbukan bila bola yang menumbuk meluncur tanpa berputar. Pada biliar nyata bola yang menggelinding lalu berbelok oleh gesekan meja, sehingga sudut akhirnya bisa jauh lebih kecil, dan e bola biliar sedikit di bawah 1.',
        'Secara umum, sudut di antara kedua bola kurang dari 90° bila m₁ > e m₂ (u₁ > 0), tepat 90° bila m₁ = e m₂ (u₁ = 0), dan lebih dari 90° bila m₁ < e m₂ (u₁ < 0, bola 1 terpantul ke belakang). Jadi dengan massa sama, e < 1 memberi sudut kurang dari 90°; dengan e = 1, bola 1 yang lebih berat memberi sudut kurang dari 90° dan bola 1 yang lebih ringan memberi sudut lebih dari 90°.',
      ],
    },
    {
      heading: 'Energi kinetik',
      body: [
        'Momentum selalu kekal, sedangkan energi kinetik hanya kekal bila e = 1. Untuk e < 1 selisihnya hilang menjadi panas dan bunyi; angkanya ditampilkan pada hasil di bawah simulasi.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Biru adalah bola 1 dan oranye bola 2; ukuran bola mengikuti massanya hanya sebagai gambaran; hasil tumbukan ditentukan oleh massa, kelajuan, e, dan sudut kontak φ, bukan oleh jari-jari bola. Garis putus yang pudar sebelum tumbukan dan tegas sesudahnya menunjukkan arah gerak kedua bola. Garis abu-abu putus-putus adalah acuan sejajar arah awal bola 1. Busur biru di bola 1 adalah sudut θ₁ dari arah awal, dan busur oranye di bola 2 adalah φ (sama dengan θ₂). Teks di bawah menunjukkan kelajuan, arah, dan sudut antara kedua bola. Panah menunjukkan kecepatan saat itu. Gerak digambar dengan kecepatan layar, bukan waktu sebenarnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Bola dianggap cakram licin yang tidak berputar. Gesekan antar bola, putaran bola, dan hambatan meja diabaikan. Bola 2 selalu diam di awal dan hanya ada satu tumbukan; e dianggap tetap padahal pada bola nyata bergantung pada kelajuan dan bahan.',
      ],
    },
  ],
  tryThis: [
    'Dengan nilai awal (massa sama, e = 1), geser φ dari 0° ke 80°. Apa yang terjadi pada sudut di antara kedua bola? Bagaimana kelajuan masing-masing bola berubah?',
    'Biarkan φ = 30° lalu turunkan e dari 1 ke 0. Sudut di antara kedua bola menjadi lebih besar atau lebih kecil dari 90°? Ke mana energi yang hilang pergi?',
    'Buat bola 1 ringan (0,5 kg) dan bola 2 berat (4 kg) dengan e = 1. Ke arah mana bola 1 bergerak sesudah tumbukan? Sekarang balikkan massanya.',
    'Pada φ = 0° dengan massa sama dan e = 1, apa yang terjadi pada bola 1? Bandingkan dengan tingkat Dasar.',
    'Periksa angkanya: apakah momentum total (px ; py) sesudah tumbukan sama dengan sebelumnya pada setiap pengaturan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bounce'),
  sliders: [
    { id: 'mass', label: 'Massa bola (m)', kind: 'range', unit: 'kg', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'speed', label: 'Kelajuan sebelum (v)', kind: 'range', unit: 'm/s', min: 5, max: 30, step: 1, default: 15 },
    { id: 'incidence', label: 'Sudut datang (θ)', kind: 'range', unit: '°', min: 0, max: 80, step: 5, default: 40 },
    { id: 'e', label: 'Koefisien lenting (e)', kind: 'range', unit: '', min: 0, max: 1, step: 0.1, default: 0.8 },
    { id: 'duration', label: 'Lama kontak (Δt)', kind: 'range', unit: 'ms', min: 2, max: 30, step: 1, default: 8 },
  ],
  lesson: [
    {
      heading: 'Impuls mengubah momentum',
      body: [
        'Gaya yang bekerja selama selang waktu tertentu mengubah momentum benda. Hasil kali gaya rata-rata dan lamanya disebut impuls, dan besarnya sama dengan perubahan momentum. Ini hukum kedua Newton dalam bentuk momentum (lihat modul Hukum Newton).',
      ],
      formulas: ['J = F̄ Δt = Δp = m (<b>v</b>′ − <b>v</b>)   (vektor)', 'Pada lantai: J = m (e v cos θ + v cos θ) = m v cos θ (1 + e)'],
    },
    {
      heading: 'Sudut datang dan sudut pantul',
      body: [
        'Lantai licin hanya mendorong tegak lurus lantai. Akibatnya komponen kecepatan sejajar lantai tidak berubah, sedangkan komponen tegak lurus lantai berbalik arah dan dikalikan e. Sudut diukur dari garis tegak lurus lantai: θ = 0° berarti jatuh lurus, dan θ mendekati 90° berarti bola nyaris menyerempet lantai.',
      ],
      formulas: ['v<sub>sejajar</sub>′ = v sin θ,   v<sub>tegak lurus</sub>′ = e v cos θ', 'tan θ′ = tan θ / e'],
      steps: [
        { text: 'Sudut pantul ditentukan oleh perbandingan kedua komponen sesudah tumbukan:', formula: 'tan θ′ = (v sin θ) / (e v cos θ) = tan θ / e' },
        { text: 'Bila e = 1 maka θ′ = θ, seperti cahaya yang dipantulkan cermin. Bila e < 1 dan θ > 0 maka θ′ > θ: bola memantul lebih landai. Bila e = 0 dan θ > 0 maka θ′ = 90°: bola tidak memantul dan meluncur sepanjang lantai. Bila e = 0 dan θ = 0° bola langsung berhenti.' },
        { text: 'Contoh dari simulasi: θ = 40°, e = 0,8:', formula: 'tan θ′ = tan 40° / 0,8 = 1,049 → θ′ = 46,4°' },
        { text: 'Kelajuan sesudah pada contoh itu, dengan v = 15 m/s:', formula: "v′ = v √(sin²θ + e² cos²θ) = 15 · 0,888 = 13,3 m/s" },
      ],
    },
    {
      heading: 'Impuls dan gaya dari lantai',
      body: [
        'Hanya komponen tegak lurus lantai yang berubah: dari v cos θ ke bawah menjadi e v cos θ ke atas. Selisihnya adalah impuls yang diberikan lantai.',
      ],
      formulas: ['J = m v cos θ (1 + e)', 'F̄ = J / Δt'],
      steps: [
        { text: 'Contoh: m = 0,5 kg, v = 15 m/s, θ = 40°, e = 0,8:', formula: 'J = 0,5 · 15 · cos 40° · 1,8 = 10,34 kg·m/s' },
        { text: 'Bila kontak berlangsung Δt = 8 ms = 0,008 s:', formula: 'F̄ = 10,34 / 0,008 ≈ 1.293 N' },
        { text: 'Pada contoh ini gaya itu jauh lebih besar daripada berat bola (0,5 · 9,81 ≈ 4,9 N), sehingga berat bola boleh diabaikan selama kontak. Bila gaya rata-rata hanya beberapa kali berat bola (lihat "Percepatan rata-rata (× g)" di hasil), berat bola tidak boleh diabaikan lagi.' },
        { text: 'Bila Δt diperpanjang dengan impuls yang sama, gaya rata-rata mengecil. Bahan lunak memperpanjang kontak sehingga gaya yang dirasakan benda lebih kecil.' },
      ],
    },
    {
      heading: 'Gaya puncak (model)',
      body: [
        'Gaya sebenarnya naik dari nol, mencapai puncak, lalu turun lagi. Di sini bentuknya dimodelkan sebagai setengah sinus, F(t) = F_maks sin(π t / Δt). Luas di bawah kurva sama dengan impuls J, sehingga gaya puncaknya π/2 (sekitar 1,57) kali gaya rata-rata. Pada contoh di atas F_maks ≈ 2.031 N. Bentuk denyut yang sebenarnya bergantung pada bola dan lantai; setengah sinus hanya model sederhana.',
      ],
      formulas: ['F<sub>maks</sub> = (π / 2) F̄'],
    },
    {
      heading: 'Energi yang hilang',
      body: [
        'Hanya komponen tegak lurus yang kehilangan energi kinetik; komponen sejajar lantai tidak berubah.',
      ],
      formulas: ['E<sub>hilang</sub> = ½ m v² cos²θ (1 − e²)'],
      steps: [
        { text: 'Contoh di atas: energi sebelum ½ · 0,5 · 15² = 56,25 J dan sesudah ≈ 44,37 J, sehingga hilang ≈ 11,88 J (panas dan bunyi).' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tampak samping. Garis putus tegak adalah garis tegak lurus lantai. Busur biru adalah sudut datang θ dan busur oranye adalah sudut pantul θ′, keduanya diukur dari garis itu. Panah biru menunjukkan kecepatan sesaat dan panah kuning J menunjukkan impuls dari lantai. Kontak yang sebenarnya hanya beberapa milidetik digambar jauh lebih lama (sekitar 0,25 detik layar), dan bola tampak gepeng sebentar. Selama bola gepeng, gerak sejajar lantai dibekukan di gambar agar kontak terlihat. Gerak sebelum dan sesudahnya digambar dengan kecepatan layar, bukan waktu sebenarnya.',
        'Grafik di bawah menunjukkan gaya dari lantai selama kontak (Δt sesungguhnya ditulis di bawah grafik). Luas yang terisi kuning bertambah selama kontak dan sama dengan impuls J. Garis putus putih adalah gaya rata-rata, yaitu tinggi persegi panjang dengan luas yang sama. Bentuk grafiknya selalu sama; yang berubah adalah angkanya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Lantai dianggap kaku dan licin, dan bola tidak berputar. Pada kenyataannya gesekan dan putaran bola ikut membelokkan arah pantulan. Gravitasi dan hambatan udara selama gerak diabaikan (lintasan lurus), dan e dianggap tetap padahal bergantung pada kelajuan dan bahan. Angka percepatan dalam g hanya hasil hitungan bola ini dan bukan batas aman bagi manusia.',
      ],
    },
  ],
  tryThis: [
    'Dengan e = 1, geser θ dari 0° ke 80°. Bandingkan θ dan θ′. Apa yang terjadi pada komponen kecepatan sejajar lantai?',
    'Turunkan e dari 1 ke 0 pada θ = 40°. Bagaimana θ′ berubah? Pada e = 0 ke mana bola bergerak?',
    'Perpanjang lama kontak Δt dari 2 ms ke 30 ms dengan pengaturan lain tetap. Apa yang berubah pada impuls J dan pada gaya rata-rata? Mengapa?',
    'Bandingkan gaya rata-rata dengan berat bola (m g) lewat nilai "× g". Pada pengaturan apa berat bola tidak lagi boleh diabaikan selama kontak?',
    'Pada θ = 0° dan e = 1, berapa impuls dibandingkan dengan m v? Mengapa dua kali, bukan satu kali?',
  ],
};

const manifest: ModuleManifest = {
  id: 'momentum',
  title: 'Momentum dan Tumbukan',
  summary: 'Lihat momentum yang kekal pada tumbukan satu garis, sudut arah dua bola biliar sesudah bertumbukan, dan sudut pantul serta gaya saat bola menumbuk lantai.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
