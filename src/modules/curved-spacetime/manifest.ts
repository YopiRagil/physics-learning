import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-curved-spacetime-design.md. Numbers in the lessons match the screen.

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

const topic = (options: [string, string][]): Slider => ({
  id: 'topic',
  label: 'Percobaan',
  kind: 'choice',
  options: options.map(([value, label]) => ({ value, label })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/straight'),
  sliders: [
    topic([['room', 'Roket atau Bumi'], ['globe', 'Jalan lurus di bola']]),
    range('push', 'Percepatan roket', 'm/s²', 0, 20, 0.2, 9.8),
    range('gap', 'Jarak bujur dua orang', '°', 10, 90, 10, 40),
  ],
  lesson: [
    {
      heading: 'Ruang tanpa jendela',
      body: [
        'Bayangkan kamu bangun di ruang tertutup tanpa jendela. Kamu melepas bola dan bola itu jatuh. Apakah kamu di Bumi? Belum tentu.',
        'Bisa jadi ruang itu ada di roket yang jauh dari planet mana pun, dan mesinnya sedang mendorong. Lantai roket mengejar bola, sehingga dari dalam bola tampak jatuh.',
        'Bila roket dipercepat 9,8 m/s², bola di kedua ruang jatuh dengan cara yang sama persis. Einstein menjadikan kesamaan ini dasar teorinya. Namanya asas kesetaraan. Kesamaan ini tepat hanya untuk ruang yang kecil: di ruang yang sangat besar, arah dan kuat gravitasi Bumi sedikit berbeda dari satu tempat ke tempat lain.',
      ],
      steps: [
        { text: 'Dari tinggi 2 m, percepatan 9,8 m/s²:', formula: 't = √(2 × 2 / 9,8) = 0,64 s' },
        { text: 'Bila roket hanya 5 m/s²:', formula: 't = √(2 × 2 / 5) = 0,89 s' },
      ],
    },
    {
      heading: 'Cahaya pun ikut jatuh',
      body: [
        'Sekarang nyalakan senter dari dinding kiri. Selama cahaya menyeberang, lantai roket bergerak makin cepat ke atas. Dari dalam, jalan cahaya tampak melengkung ke bawah.',
        'Kalau roket dan Bumi tidak bisa dibedakan, cahaya di Bumi juga harus melengkung. Jadi gravitasi membelokkan cahaya.',
        'Lengkung aslinya sangat kecil, jauh lebih kecil daripada sebuah atom untuk ruang selebar 3 m. Karena itu gambarnya dibesar-besarkan.',
      ],
    },
    {
      heading: 'Berjalan lurus, tetapi bertemu',
      body: [
        'Pilih Jalan lurus di bola. Dua orang berangkat dari khatulistiwa, sama-sama tepat ke utara. Pada awalnya jalan mereka sejajar. Tidak ada yang berbelok, tetapi jarak mereka mengecil dan mereka bertemu di kutub.',
        'Tidak ada gaya yang menarik mereka. Penyebabnya adalah bentuk permukaan tempat mereka berjalan.',
        'Einstein memandang gravitasi dengan cara serupa. Benda jatuh hanya mengikuti jalan paling lurus. Yang melengkung adalah ruang dan waktu di sekitar benda bermassa.',
      ],
      steps: [
        { text: 'Selisih bujur 40°, jarak awal:', formula: '40/360 × 40.030 km = 4.448 km' },
        { text: 'Setelah masing-masing berjalan 5.000 km:', formula: 'jarak = 3.114 km' },
      ],
    },
    {
      heading: 'Hati-hati dengan gambar kain karet',
      body: [
        'Gravitasi sering digambarkan sebagai bola berat di atas kain karet yang cekung, lalu kelereng bergulir ke arahnya. Gambar itu mudah diingat, tetapi menyesatkan.',
        'Pertama, kelereng bergulir turun karena ada gravitasi Bumi di bawah kain. Jadi gravitasi dijelaskan dengan gravitasi. Kedua, kain itu hanya menunjukkan ruang. Untuk bola yang jatuh di Bumi, yang paling berperan justru lengkungan waktu.',
        'Bola dunia di sini juga hanya perumpamaan. Ia menunjukkan bahwa jalan lurus bisa saling mendekat, bukan bentuk ruang waktu yang sebenarnya.',
      ],
    },
  ],
  tryThis: [
    'Ubah percepatan roket menjadi 0 m/s². Apa yang terjadi pada bola dan cahaya? (Bola melayang dan cahaya lurus.)',
    'Cari percepatan roket agar bola sampai lantai dalam 0,5 s. (Sekitar 16 m/s².)',
    'Pilih Jalan lurus di bola dengan selisih bujur 90°. Berapa jarak awal keduanya? (10.008 km.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/surface'),
  sliders: [
    topic([['triangle', 'Segitiga di bola'], ['flight', 'Rute penerbangan'], ['clock', 'Jam yang dilempar']]),
    range('latitude', 'Lintang titik bawah (A dan B)', '°', 0, 80, 10, 0),
    range('wide', 'Selisih bujur', '°', 30, 120, 30, 90),
    range('top', 'Tinggi lemparan jam', 'm', 0, 9.8, 0.7, 4.9),
  ],
  lesson: [
    {
      heading: 'Segitiga yang sudutnya lebih dari 180°',
      body: [
        'Di permukaan melengkung, pengganti garis lurus disebut geodesik, yaitu jalan yang tidak berbelok ke kiri atau ke kanan. Di bola, geodesik adalah lingkaran besar.',
        'Buat segitiga dari kutub utara dan dua titik di khatulistiwa yang berselisih 90°. Ketiga sudutnya siku-siku, jadi jumlahnya 270°. Kelebihannya sebanding dengan luas segitiga.',
        'Segitiga kecil hampir tidak punya kelebihan. Itu sebabnya lantai rumah terasa datar walaupun Bumi bulat.',
      ],
      formulas: ['(A + B + C) − 180° = luas/R² (dalam radian, lalu diubah ke derajat)'],
      steps: [
        { text: 'Lintang 0°, selisih bujur 90°, luas:', formula: '63,76 juta km²' },
        { text: 'Kelebihan sudut:', formula: '63,76/40,59 = 1,5708 rad = 90°' },
        { text: 'Lintang 60°, selisih bujur 90°:', formula: '5,82 juta km², kelebihan 8,21°' },
      ],
    },
    {
      heading: 'Panah yang pulang dengan arah lain',
      body: [
        'Bawa sebuah panah mengelilingi segitiga dan jangan pernah memutarnya. Di setiap langkah arahnya dijaga sejajar dengan arah sebelumnya. Cara ini disebut geseran sejajar.',
        'Di kertas datar, panah pulang dengan arah semula. Di bola, arahnya berubah sebesar kelebihan sudut segitiga tadi. Dengan cara ini penghuni permukaan bisa tahu bahwa dunianya melengkung tanpa melihatnya dari luar.',
      ],
    },
    {
      heading: 'Mengapa rute pesawat tampak melengkung',
      body: [
        'Pilih Rute penerbangan dan pasang lintang 50°. Di peta datar, terbang sepanjang garis lintang tampak lurus. Di bola, rute itu sebenarnya terus berbelok. Rute lingkaran besar lebih pendek.',
      ],
      steps: [
        { text: 'Lintang 50°, selisih bujur 90°, garis lintang:', formula: '6.433 km' },
        { text: 'Lingkaran besar:', formula: '6.012 km, hemat 421 km' },
      ],
    },
    {
      heading: 'Gravitasi di Bumi terutama lengkungan waktu',
      body: [
        'Dalam teori Einstein, yang melengkung adalah ruang dan waktu bersama-sama. Di dekat Bumi, akibatnya paling terasa pada waktu: jam yang lebih rendah berjalan sedikit lebih lambat.',
        'Mengapa waktu lebih penting daripada ruang? Dalam 2 s, bola yang dilempar hanya bergerak beberapa meter di ruang. Dalam waktu yang sama cahaya menempuh sekitar 600.000 km. Dalam ukuran itu, bola hampir seluruhnya bergerak di arah waktu.',
      ],
      formulas: ['selisih laju jam ≈ gh/c²'],
      steps: [
        { text: 'Jam yang lebih tinggi 1 m:', formula: '9,81 × 1/c² = 1,09 × 10⁻¹⁶' },
        { text: 'Di puncak setinggi 8.848 m, selama satu tahun:', formula: 'unggul sekitar 30 µs' },
      ],
    },
    {
      heading: 'Jalan bebas adalah jalan dengan waktu terlama',
      body: [
        'Pilih Jam yang dilempar. Sebuah jam pergi ke atas dan harus kembali tepat 2 s kemudian. Makin tinggi, jamnya makin cepat. Tetapi agar bisa sampai tinggi ia harus bergerak cepat, dan jam yang bergerak berjalan lebih lambat.',
        'Keuntungan terbesar ada pada tinggi 4,9 m. Itulah tinggi lemparan biasa yang kembali dalam 2 s, tanpa bantuan tangan atau mesin. Jadi benda bebas mengikuti jalan yang membuat jamnya mencatat waktu paling lama. Itulah geodesik di ruang waktu.',
      ],
      steps: [
        { text: 'Tinggi lemparan bebas selama 2 s:', formula: 'gT²/8 = 9,81 × 2²/8 = 4,9 m' },
        { text: 'Untung dari tinggi, rugi dari gerak:', formula: '(7,13 − 3,56) × 10⁻¹⁶ s = 3,57 × 10⁻¹⁶ s' },
        { text: 'Lemparan 2,1 m:', formula: 'unggul 2,4 × 10⁻¹⁶ s' },
        { text: 'Lemparan 7,7 m:', formula: 'unggul 2,41 × 10⁻¹⁶ s' },
      ],
    },
  ],
  tryThis: [
    'Pada Segitiga di bola, cari selisih bujur di lintang 0° yang membuat jumlah sudutnya 300°. (120°.)',
    'Pada Rute penerbangan dengan selisih bujur 120°, di lintang berapa penghematannya paling besar? (50°, sekitar 1.054 km.)',
    'Pada Jam yang dilempar, bandingkan 4,2 m dan 5,6 m. Mengapa hasilnya hampir sama? (Keduanya sama jauh dari lemparan bebas 4,9 m, unggulnya 3,5 × 10⁻¹⁶ s.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/orbit'),
  sliders: [
    topic([['orbit', 'Orbit yang bergeser'], ['light', 'Cahaya di dekat Matahari']]),
    range('size', 'Ukuran orbit p', 'rₛ', 10, 100, 5, 20),
    range('e', 'Eksentrisitas e', '', 0.1, 0.8, 0.1, 0.5),
    range('b', 'Jarak lewat cahaya b', 'R☉', 1, 5, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Jalan paling lurus di sekitar massa',
      body: [
        'Ruang waktu di luar benda bulat yang tidak berputar digambarkan oleh metrik Schwarzschild. Planet bebas mengikuti geodesiknya. Dengan u = 1/r, bentuk orbitnya memenuhi satu persamaan.',
        'Dua suku pertama sama dengan orbit Newton dan menghasilkan elips yang menutup. Suku terakhir berasal dari relativitas. Karena suku ini, planet kembali ke titik terdekat setelah berputar sedikit lebih dari 360°.',
        'Di sini h adalah momentum sudut per massa dan rₛ = 2GM/c² adalah jari-jari Schwarzschild. Untuk Matahari rₛ sekitar 2,95 km.',
      ],
      formulas: ['d²u/dφ² + u = GM/h² + 3GMu²/c²'],
    },
    {
      heading: 'Berapa besar pergeserannya',
      body: [
        'Bila orbit jauh lebih besar daripada rₛ, pergeseran per putaran bisa dihitung dengan rumus pendek. Besaran p = a(1 − e²) menyatakan ukuran orbit.',
        'Simulasi menghitung persamaan penuh langkah demi langkah, lalu membandingkannya dengan rumus. Pada orbit yang sangat dekat rumus itu terlalu kecil. Makin jauh orbitnya, keduanya makin cocok.',
      ],
      formulas: ['Δφ ≈ 6πGM/(c²a(1 − e²)) = 3πrₛ/p'],
      steps: [
        { text: 'p = 20 rₛ, menurut rumus:', formula: '3π/20 = 0,4712 rad = 27°' },
        { text: 'p = 20 rₛ dan e = 0,5, persamaan penuh:', formula: '30,54°' },
        { text: 'p = 100 rₛ dan e = 0,5:', formula: 'rumus 5,4°, persamaan penuh 5,53°' },
      ],
    },
    {
      heading: 'Teka-teki Merkurius',
      body: [
        'Titik terdekat Merkurius ke Matahari bergeser sekitar 574 detik busur setiap abad. Tarikan planet lain menjelaskan sekitar 532 detik busur. Sisanya, sekitar 43, membingungkan astronom sejak abad ke-19.',
        'Pada tahun 1915 Einstein menghitung sisa itu dari teorinya tanpa menambahkan angka penyesuai. Satu detik busur adalah 1/3.600 derajat.',
      ],
      steps: [
        { text: 'Merkurius, a = 57,909 juta km dan e = 0,2056, per putaran:', formula: '0,10352″' },
        { text: 'Dalam 100 tahun ada 415,2 putaran:', formula: '0,10352″ × 415,2 = 42,98″' },
        { text: 'Venus:', formula: '8,62″ per abad' },
        { text: 'Bumi:', formula: '3,84″ per abad' },
      ],
    },
    {
      heading: 'Belokan cahaya: separuh waktu, separuh ruang',
      body: [
        'Pilih Cahaya di dekat Matahari. Bila hanya lengkungan waktu yang dihitung, cahaya yang menyerempet Matahari membelok 0,88″. Nilai ini sama dengan hitungan lama yang memakai gravitasi Newton.',
        'Cahaya bergerak sangat cepat, sehingga lengkungan ruang ikut berperan sama besar. Hasil seluruhnya dua kali lipat, 1,75″. Pengamatan gerhana 29 Mei 1919 oleh Eddington dan rekan-rekannya mendukung nilai yang besar.',
        'Untuk planet yang lambat, lengkungan ruang hanya memberi koreksi kecil. Itulah sebabnya hukum Newton bekerja sangat baik di tata surya.',
      ],
      formulas: ['α = 4GM/(c²b)'],
      steps: [
        { text: 'b = 1 jari-jari Matahari:', formula: '1,75″' },
        { text: 'b = 2 jari-jari Matahari:', formula: '1,75″/2 = 0,88″' },
      ],
    },
  ],
  tryThis: [
    'Dengan e = 0,5, cari ukuran orbit terkecil yang gesernya kurang dari 10° per putaran. (60 rₛ.)',
    'Pada p = 20 rₛ, ubah e dari 0,1 ke 0,8. Apakah gesernya banyak berubah? (Hampir tidak, dari 30,48° ke 30,64°, karena p yang menentukan.)',
    'Pada Cahaya di dekat Matahari, cari jarak lewat yang membuat belokannya 0,58″. (3 jari-jari Matahari.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'curved-spacetime',
  title: 'Ruang Waktu Melengkung',
  summary: 'Lihat mengapa gravitasi bisa dipandang sebagai jalan lurus di ruang waktu yang melengkung, dari roket sampai orbit Merkurius.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
