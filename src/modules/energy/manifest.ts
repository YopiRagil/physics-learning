import type { LevelConfig, ModuleManifest } from '@/core/types';

// Work and energy module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. No air drag, rigid blocks, ideal spring.
// g = 9.80665 m/s² (core/physics/constants.js).
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/slide'),
  sliders: [
    { id: 'mass', label: 'Massa bola', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 2 },
    { id: 'height', label: 'Tinggi awal', kind: 'range', unit: 'm', min: 1, max: 10, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Apa itu energi?',
      body: [
        'Energi adalah kemampuan untuk melakukan kerja, atau secara sederhana, "persediaan" yang membuat sesuatu bisa bergerak atau berubah. Satuan SI-nya joule (J). Energi tidak bisa muncul dari ketiadaan dan tidak bisa hilang; ia hanya berpindah dari satu benda ke benda lain atau berubah bentuk.',
        'Di modul ini kita bertemu dua bentuk energi mekanik: energi kinetik (karena bergerak) dan energi potensial (karena posisi).',
      ],
    },
    {
      heading: 'Energi kinetik',
      body: [
        'Benda bermassa m yang bergerak dengan kecepatan v punya energi kinetik. Kecepatan dikuadratkan, jadi kecepatan dua kali lebih besar membuat energi kinetiknya empat kali lebih besar.',
      ],
      formulas: ['E<sub>k</sub> = ½ · m · v²'],
      steps: [
        { text: 'Contoh: bola 2 kg bergerak 5 m/s.', formula: 'E<sub>k</sub> = ½ · 2 kg · (5 m/s)² = 25 J' },
      ],
    },
    {
      heading: 'Energi potensial gravitasi',
      body: [
        'Benda yang berada di ketinggian h di atas suatu acuan punya energi potensial karena bisa jatuh. Nilainya bergantung pada acuan yang dipilih: di simulasi, acuan h = 0 adalah dasar bidang miring.',
      ],
      formulas: ['E<sub>p</sub> = m · g · h'],
      steps: [
        { text: 'Contoh: bola 2 kg di ketinggian 5 m, dengan g = 9,80665 m/s².', formula: 'E<sub>p</sub> = 2 · 9,80665 · 5 = 98,07 J' },
      ],
    },
    {
      heading: 'Kekekalan energi mekanik',
      body: [
        'Bila tidak ada gesekan atau hambatan udara, jumlah energi potensial dan energi kinetik selalu tetap. Saat bola turun, Ep berkurang dan Ek bertambah dengan jumlah yang sama.',
      ],
      steps: [
        { text: 'Di puncak, bola diam: semua energi adalah energi potensial.', formula: 'E = m g h' },
        { text: 'Di dasar, h = 0: semua energi sudah menjadi energi kinetik.', formula: '½ m v² = m g h' },
        { text: 'Massa m muncul di kedua ruas sehingga bisa dicoret, jadi kecepatan di dasar tidak bergantung pada massa dan hanya bergantung pada tinggi:', formula: 'v = √(2 g h)' },
        { text: 'Contoh: h = 5 m memberi v = √(2 · 9,80665 · 5) = 9,90 m/s, sama untuk bola 1 kg maupun 10 kg.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Batang di atas gambar menunjukkan energi total, dibagi menjadi bagian biru (Ep) dan oranye (Ek). Panjang total batang tidak pernah berubah, hanya perbandingan kedua warna. Batang selalu digambar selebar penuh, jadi untuk membandingkan energi total antar pengaturan, bacalah angkanya dalam joule. Bola meluncur di bidang miring licin 30°; panjang lintasannya dua kali tinggi, dan skala gambar bidang menyesuaikan tinggi yang dipilih.',
      ],
    },
    {
      heading: 'Bagaimana kalau ada gesekan?',
      body: [
        'Dalam kehidupan nyata, gesekan dan hambatan udara mengubah sebagian energi mekanik menjadi panas. Energi total tetap kekal, tetapi energi mekanik (Ep + Ek) berkurang. Tingkat Menengah membahas kerja yang dilakukan gesekan.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan batang di atas. Apa yang terjadi pada bagian biru dan oranye? Apakah panjang total batang berubah?',
    'Ganti massa bola dari 1 sampai 10 kg dengan tinggi tetap. Apa yang terjadi pada energi total? Pada kecepatan di dasar?',
    'Gandakan tinggi awal dari 5 m menjadi 10 m. Energi total menjadi berapa kali? Kecepatan di dasar menjadi berapa kali? (Petunjuk: v sebanding dengan √h.)',
    'Pada tinggi berapa Ep sama dengan Ek saat bola meluncur? Hitung dari batang dan jarak yang sudah ditempuh.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/work'),
  sliders: [
    { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 2, max: 20, step: 1, default: 5 },
    { id: 'force', label: 'Gaya tarik', kind: 'range', unit: 'N', min: 0, max: 60, step: 5, default: 30 },
    { id: 'angle', label: 'Sudut gaya tarik di atas horizontal', kind: 'range', unit: '°', min: 0, max: 60, step: 5, default: 30 },
    { id: 'mu', label: 'Koefisien gesekan lantai (μ)', kind: 'range', unit: '', min: 0, max: 0.5, step: 0.05, default: 0.2 },
    { id: 'distance', label: 'Jarak tempuh', kind: 'range', unit: 'm', min: 1, max: 8, step: 1, default: 4 },
  ],
  lesson: [
    {
      heading: 'Kerja',
      body: [
        'Dalam fisika, kerja adalah cara energi dipindahkan oleh gaya: gaya melakukan kerja pada benda bila benda berpindah dan gaya punya komponen sepanjang perpindahan itu (searah: kerja positif, berlawanan: kerja negatif). Kerja adalah besaran skalar (tidak punya arah) dan satuannya joule: 1 J = 1 N · m.',
      ],
      formulas: ['W = F · d · cos θ'],
    },
    {
      heading: 'Arah gaya dan perpindahan',
      body: [
        'Sudut θ adalah sudut antara gaya dan perpindahan. Bila gaya searah perpindahan (θ = 0°), kerjanya paling besar dan positif. Bila gaya tegak lurus perpindahan (θ = 90°), kerjanya nol: gaya berat dan gaya normal pada balok yang bergerak mendatar tidak melakukan kerja. Bila gaya berlawanan arah (θ = 180°), kerjanya negatif: gesekan melakukan kerja negatif karena melawan gerak, mengambil energi dari balok.',
        'Pada gambar, gaya tarik membentuk sudut θ di atas horizontal, jadi hanya komponen mendatar F cos θ yang melakukan kerja. Komponen tegak F sin θ mengangkat sebagian berat balok, sehingga gaya normal menjadi N = m g − F sin θ dan gesekan menjadi lebih kecil.',
      ],
    },
    {
      heading: 'Teorema kerja-energi',
      body: [
        'Kerja total oleh semua gaya sama dengan perubahan energi kinetik benda. Kita turunkan untuk gaya total yang konstan.',
      ],
      steps: [
        { text: 'Hukum Newton II dan gerak dengan percepatan tetap, untuk benda yang menempuh jarak d:', formula: 'ΣF = m a,   v² = v<sub>0</sub>² + 2 a d' },
        { text: 'Kerja total adalah gaya total dikali jarak:', formula: 'W<sub>total</sub> = ΣF · d = m a d' },
        { text: 'Substitusi a d = (v² − v₀²) / 2:', formula: 'W<sub>total</sub> = ½ m v² − ½ m v<sub>0</sub>² = ΔE<sub>k</sub>' },
      ],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'Balok 5 kg ditarik gaya 30 N pada sudut 30° sejauh 4 m di lantai dengan μ = 0,2. Gaya normal dan gesekan (angka dihitung tanpa pembulatan perantara):', formula: 'N = 5 · 9,80665 − 30 · sin 30° = 34,03 N,   f = 0,2 · 34,03 = 6,81 N' },
        { text: 'Kerja oleh gaya tarik (positif) dan kerja gesekan (negatif):', formula: 'W<sub>F</sub> = 30 · 4 · cos 30° = 103,92 J,   W<sub>f</sub> = −6,807 · 4 = −27,23 J' },
        { text: 'Kerja total sama dengan energi kinetik akhir (balok mulai dari diam), dari situ kecepatannya:', formula: 'W<sub>total</sub> = 76,70 J = ½ · 5 · v² → v = 5,54 m/s' },
        { text: 'Gaya berat dan gaya normal tegak lurus perpindahan, jadi kerjanya nol.' },
      ],
    },
    {
      heading: 'Kapan balok diam atau terangkat?',
      body: [
        'Bila komponen mendatar F cos θ tidak melebihi gesekan μ N, balok tidak bergerak: tidak ada perpindahan, jadi tidak ada kerja dan energi kinetiknya tetap nol. Bila F sin θ mencapai berat balok m g, gaya normal menjadi nol dan balok terangkat dari lantai, sehingga model gesekan di lantai tidak berlaku lagi.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Balok tegar, tanpa hambatan udara, dengan satu koefisien gesekan μ untuk gesekan statis dan kinetis. Nilai μ adalah masukan, bukan nilai bahan tertentu. Energi yang diambil gesekan tidak lenyap, tetapi menjadi panas yang tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Setel sudut 0° dan perhatikan tiga batang. Mengapa kerja gesekan negatif? Bagaimana ΔEk berhubungan dengan dua batang lainnya?',
    'Naikkan sudut gaya dari 0° ke 60° dengan gaya tetap. Apa yang terjadi pada kerja oleh F dan pada kerja gesekan? Mengapa gesekan ikut berubah?',
    'Setel μ = 0. Berapa kerja gesekan? Bandingkan kerja total dengan kerja oleh F.',
    'Setel gaya 10 N, sudut 0°, dan μ = 0,5 untuk massa 5 kg. Mengapa balok tidak bergerak, dan berapa kerja totalnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spring'),
  sliders: [
    { id: 'k', label: 'Konstanta pegas (k)', kind: 'range', unit: 'N/m', min: 10, max: 200, step: 10, default: 50 },
    { id: 'mass', label: 'Massa', kind: 'range', unit: 'kg', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'amplitude', label: 'Amplitudo (A)', kind: 'range', unit: 'm', min: 0.1, max: 0.5, step: 0.05, default: 0.3 },
  ],
  lesson: [
    {
      heading: 'Hukum Hooke',
      body: [
        'Pegas yang diregangkan atau ditekan sejauh x dari panjang alaminya menarik atau mendorong kembali dengan gaya yang sebanding dengan x dan berlawanan arah dengannya. Konstanta pegas k (N/m) menyatakan kekakuan pegas. Hukum ini berlaku untuk simpangan yang tidak terlalu besar.',
      ],
      formulas: ['F = −k · x'],
    },
    {
      heading: 'Energi potensial pegas',
      body: [
        'Gaya pegas berubah selama pegas diregangkan, jadi kerjanya tidak bisa dihitung dengan F d langsung. Kita pakai gaya rata-rata.',
      ],
      steps: [
        { text: 'Untuk meregangkan pegas dari 0 sampai x pelan-pelan, gaya yang kita berikan naik dari 0 sampai k x. Gaya rata-ratanya:', formula: 'F<sub>rata-rata</sub> = ½ k x' },
        { text: 'Kerja yang kita lakukan, yang tersimpan sebagai energi potensial pegas:', formula: 'E<sub>p</sub> = F<sub>rata-rata</sub> · x = ½ k x²' },
        { text: 'Grafiknya parabola terhadap x, seperti kurva biru pada diagram energi di bawah gambar pegas.' },
      ],
    },
    {
      heading: 'Pertukaran energi',
      body: [
        'Massa dilepas dari simpangan maksimum x = A tanpa kecepatan, di lantai tanpa gesekan. Energi total tidak berubah, dan sama dengan energi pegas di ujung gerak. Diagram selalu diskalakan agar energi total setinggi gambar, jadi bandingkan energi antar pengaturan lewat angkanya dalam joule.',
      ],
      steps: [
        { text: 'Energi total, dari keadaan diam di x = A:', formula: 'E = ½ k A²' },
        { text: 'Di setiap posisi x, energi total terbagi menjadi energi pegas dan energi kinetik:', formula: '½ k x² + ½ m v² = ½ k A²' },
        { text: 'Kecepatan di posisi x, dengan ω = √(k / m):', formula: 'v = ± ω √(A² − x²)' },
        { text: 'Kecepatan maksimum di x = 0, ketika semua energi adalah energi kinetik, dan nol di x = ±A:', formula: 'v<sub>maks</sub> = ω · A' },
      ],
    },
    {
      heading: 'Gerak berulang',
      body: [
        'Hukum Newton II (m a = −k x) memberi gerak yang berulang dengan persamaan x = A cos(ω t) bila dilepas dari x = A. Periode, yaitu waktu satu getaran penuh, hanya bergantung pada k dan m, bukan pada amplitudo: pegas yang diregangkan lebih jauh bergerak lebih cepat sehingga waktunya sama.',
      ],
      formulas: ['T = 2π √(m / k)', 'x(t) = A cos(ω t)'],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'k = 50 N/m, m = 2 kg, A = 0,30 m:', formula: 'ω = √(50 / 2) = 5 rad/s,   T = 2π / 5 = 1,257 s' },
        { text: 'Energi total dan kecepatan maksimum:', formula: 'E = ½ · 50 · 0,30² = 2,25 J,   v<sub>maks</sub> = 5 · 0,30 = 1,5 m/s' },
        { text: 'Di x = 0,15 m (setengah amplitudo): Ep = ½ · 50 · 0,15² = 0,5625 J, jadi Ek = 2,25 − 0,5625 = 1,6875 J dan kecepatannya', formula: 'v = 5 · √(0,30² − 0,15²) = 1,30 m/s' },
      ],
    },
    {
      heading: 'Jembatan ke fisika kuantum',
      body: [
        'Energi potensial berbentuk parabola, ½ k x², muncul di banyak tempat: atom-atom di dalam molekul bergetar kira-kira seperti dua bola dengan pegas, karena energi potensialnya kira-kira parabola di dekat posisi setimbang. Pada skala atom, energi getaran seperti itu tidak bisa bernilai sembarang, melainkan terkuantisasi. Itu salah satu pintu masuk ke fisika kuantum di jenjang selanjutnya; di sini kita hanya memakai fisika klasik.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Pegas dianggap ideal: tak bermassa dan mengikuti hukum Hooke, tanpa gesekan atau hambatan udara. Pegas sungguhan kehilangan energi sedikit demi sedikit sehingga amplitudonya mengecil, dan hukum Hooke tidak lagi tepat untuk simpangan besar.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan titik di diagram energi. Di posisi mana energi pegas paling besar? Di posisi mana energi kinetik paling besar?',
    'Gandakan amplitudo dari 0,2 menjadi 0,4 m. Energi total menjadi berapa kali? Periode berubah atau tidak?',
    'Gandakan massa dengan k tetap. Periode menjadi berapa kali? Bandingkan dengan √2.',
    'Naikkan k dari 50 ke 200 N/m. Apa yang terjadi pada periode dan pada kecepatan maksimum?',
  ],
};

const manifest: ModuleManifest = {
  id: 'energy',
  title: 'Kerja dan Energi',
  summary: 'Lihat energi kinetik dan potensial saling bertukar, kerja oleh gaya dan gesekan, dan energi pada pegas yang bergetar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
