import type { LevelConfig, ModuleManifest } from '@/core/types';

// Dispersion module manifest: white light through a prism, one ray in a water drop (the rainbow ray) and the primary and secondary
// rainbow in the sky. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the
// physics and the wording. Formulas and data come from core/physics/dispersion.ts (see docs/specs/2026-12-23-dispersion-design.md).
// Numbers in the lessons match the screen. All levels are static scenes.

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'incidence',
  scene: () => import('./scenes/prism'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan prisma',
      kind: 'choice',
      options: [
        { value: 'crown', label: 'Kaca kron (BK7)' },
        { value: 'flint', label: 'Kaca flint (N-SF10)' },
        { value: 'water', label: 'Air' },
      ],
      default: 'crown',
    },
    { id: 'apex', label: 'Sudut puncak prisma (A)', kind: 'range', unit: '°', min: 30, max: 60, step: 5, default: 60 },
    { id: 'incidence', label: 'Sudut datang (i)', kind: 'range', unit: '°', min: 30, max: 70, step: 5, default: 50 },
  ],
  lesson: [
    {
      heading: 'Apa itu dispersi?',
      body: [
        'Cahaya putih adalah campuran banyak warna. Tiap warna punya panjang gelombang sendiri: ungu pendek (di sini 410 nm), merah panjang (680 nm).',
        'Di ruang hampa semua warna merambat dengan laju yang sama. Di dalam kaca atau air lajunya sedikit berbeda untuk tiap warna, jadi indeks biasnya juga berbeda. Gejala ini disebut dispersi.',
        'Pada kaca dan air, indeks bias untuk ungu lebih besar daripada untuk merah. Selisihnya kecil, tetapi cukup untuk memisahkan warna.',
      ],
      formulas: [
        'kaca kron: n<sub>ungu</sub> = 1,5296,  n<sub>merah</sub> = 1,5136',
        'kaca flint: n<sub>ungu</sub> = 1,7731,  n<sub>merah</sub> = 1,7189',
        'air: n<sub>ungu</sub> = 1,3424,  n<sub>merah</sub> = 1,3307',
      ],
    },
    {
      heading: 'Mengapa ungu paling dibelokkan?',
      body: [
        'Pembelokan mengikuti hukum Snell. Makin besar indeks bias, makin kuat cahaya dibelokkan. Karena n ungu paling besar, ungu paling jauh menyimpang dari arah semula dan merah paling sedikit.',
        'Prisma membelokkan cahaya dua kali, saat masuk dan saat keluar. Pada pengaturan awal kedua pembelokan itu searah, menuju alas prisma, sehingga pemisahan warnanya mudah terlihat.',
        'Sudut total antara arah semula dan arah keluar disebut deviasi δ. Di sini i sudut datang, r₁ sudut bias di sisi pertama, r₂ sudut datang di sisi kedua, e sudut keluar, dan A sudut puncak prisma.',
      ],
      formulas: ['sin i = n sin r<sub>1</sub>', 'r<sub>2</sub> = A − r<sub>1</sub>', 'n sin r<sub>2</sub> = sin e', 'δ = i + e − A'],
    },
    {
      heading: 'Contoh: kaca kron, A = 60°, i = 50°',
      body: ['Hitung jalur ungu dan merah satu per satu, lalu bandingkan deviasinya. Angka sudut di bawah dibulatkan ke dua desimal.'],
      steps: [
        { text: 'Ungu, sisi pertama:', formula: 'sin r<sub>1</sub> = sin 50° / 1,5296 = 0,5008,  r<sub>1</sub> = 30,05°,  r<sub>2</sub> = 60° − 30,05° = 29,95°' },
        { text: 'Ungu, sisi kedua:', formula: 'sin e = 1,5296 × sin 29,95°,  e = 49,78°,  δ = 50° + 49,78° − 60° = <b>39,78°</b>' },
        { text: 'Merah, sisi pertama:', formula: 'sin r<sub>1</sub> = sin 50° / 1,5136 = 0,5061,  r<sub>1</sub> = 30,40°,  r<sub>2</sub> = 29,60°' },
        { text: 'Merah, sisi kedua:', formula: 'e = 48,38°,  δ = 50° + 48,38° − 60° = <b>38,38°</b>' },
        { text: 'Sebaran warna:', formula: 'δ<sub>ungu</sub> − δ<sub>merah</sub> = 39,78° − 38,38° = <b>1,40°</b>' },
        { text: 'Sebarannya jauh lebih kecil daripada deviasinya. Karena itu layar perlu cukup jauh dari prisma agar warna terlihat terpisah.' },
      ],
    },
    {
      heading: 'Bahan yang kuat dan lemah menguraikan warna',
      body: [
        'Kemampuan bahan menguraikan warna sering dinyatakan dengan bilangan Abbe V. Bilangan ini membandingkan kuat pembiasan (n − 1) dengan selisih indeks bias dua warna. Makin kecil V, makin kuat dispersinya.',
        'Huruf d, F, dan C menandai tiga panjang gelombang baku: 587,56 nm (kuning), 486,13 nm (biru), dan 656,27 nm (merah).',
        'Dengan data modul ini V kaca kron sekitar 64, air sekitar 56, dan kaca flint sekitar 29. Pada A = 45° dan i = 50°, sebaran kaca flint 2,97°, sedangkan kaca kron 0,81° dan air 0,59°. Air punya V lebih kecil daripada kaca kron, tetapi sebarannya tetap lebih kecil karena air membelokkan cahaya lebih lemah.',
      ],
      formulas: ['V = (n<sub>d</sub> − 1) / (n<sub>F</sub> − n<sub>C</sub>)'],
    },
    {
      heading: 'Bila ada warna yang tidak keluar',
      body: [
        'Di sisi kedua cahaya bergerak dari kaca ke udara. Bila r₂ lebih besar daripada sudut kritis, tidak ada cahaya yang keluar dari sisi itu: semuanya dipantulkan kembali ke dalam (pemantulan sempurna). Sudut kritis juga bergantung pada warna karena n berbeda.',
      ],
      formulas: ['sin θ<sub>kritis</sub> = 1 / n'],
      steps: [
        { text: 'Kaca flint, A = 60°, i = 50°, ungu:', formula: 'θ<sub>kritis</sub> = 34,33°,  r<sub>2</sub> = 34,40° → tidak keluar' },
        { text: 'Kaca flint, A = 60°, i = 50°, merah:', formula: 'θ<sub>kritis</sub> = 35,58°,  r<sub>2</sub> = 33,53° → keluar dengan δ = 61,73°' },
        { text: 'Jadi satu berkas putih yang sama bisa kehilangan ungunya, sementara lima warna lain tetap keluar.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Indeks bias kaca dihitung dengan persamaan Sellmeier memakai koefisien dari katalog kaca Schott. Indeks bias air dihitung dari nilai buku teks yang dibulatkan. Modul ini hanya menggambar enam panjang gelombang, padahal warna sebenarnya sinambung. Berkas dianggap sangat sempit dan serapan cahaya diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (kaca kron, A = 60°, i = 50°), berapa deviasi ungu, deviasi merah, dan sebarannya? (39,78°; 38,38°; 1,40°)',
    'Ganti bahan ke air tanpa mengubah sudut. Berapa sebarannya sekarang? (0,86°)',
    'Atur kaca flint, A = 45°, i = 50°. Berapa sebarannya, dan berapa kali lebih besar daripada kaca kron pada sudut yang sama? (2,97° dibanding 0,81°, sekitar 3,7 kali)',
    'Atur kaca flint, A = 60°, i = 50°. Warna apa yang tidak keluar? (ungu)',
    'Tetap pada kaca flint dengan A = 60°, turunkan sudut datang ke 40°. Adakah warna yang masih keluar? (tidak ada, semuanya terpantul sempurna)',
    'Atur kaca kron, A = 30°, i = 50°. Mengapa sudut keluar ungu bertanda negatif, −0,08°? (berkas keluar di seberang garis normal, hampir tegak lurus sisi kedua)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/drop'),
  sliders: [
    {
      id: 'colour',
      label: 'Warna sinar',
      kind: 'choice',
      options: [
        { value: 'violet', label: 'Ungu' },
        { value: 'green', label: 'Hijau' },
        { value: 'red', label: 'Merah' },
      ],
      default: 'green',
    },
    { id: 'incidence', label: 'Sudut datang pada tetes (i)', kind: 'range', unit: '°', min: 0, max: 85, step: 1, default: 59 },
  ],
  lesson: [
    {
      heading: 'Jalur sinar di dalam tetes',
      body: [
        'Pelangi terbentuk ketika cahaya Matahari mengenai banyak tetes air. Di tiap tetes yang bulat, sinar pelangi utama mengalami tiga peristiwa: membias saat masuk, memantul sekali di dinding dalam, lalu membias saat keluar.',
        'Sudut datang i diukur dari garis normal, yaitu garis dari pusat tetes ke titik masuk. Sinar yang tepat menuju pusat punya i = 0°, sedangkan sinar yang menyerempet tepi tetes punya i mendekati 90°.',
      ],
      formulas: ['sin i = n sin r'],
    },
    {
      heading: 'Menghitung deviasi total',
      body: [
        'Deviasi D adalah sudut belok total dari arah semula. Karena tetes berbentuk bola, sudut di dalam tetes selalu r di tiap titik, jadi ketiga pembelokan mudah dijumlahkan.',
      ],
      steps: [
        { text: 'Membias masuk membelokkan sinar sebesar:', formula: 'i − r' },
        { text: 'Memantul di dinding dalam membelokkan sinar sebesar:', formula: '180° − 2r' },
        { text: 'Membias keluar membelokkan sinar lagi sebesar:', formula: 'i − r' },
        { text: 'Jumlah ketiganya:', formula: 'D = 180° + 2i − 4r' },
      ],
    },
    {
      heading: 'Contoh: hijau (n = 1,3350)',
      body: [
        'Titik lawan Matahari adalah titik pada bola langit yang tepat berseberangan dengan Matahari. Saat Matahari di atas cakrawala, titik ini di bawah cakrawala (tepat di cakrawala bila tinggi Matahari h = 0°).',
        'Bandingkan dua sinar hijau dengan sudut datang berbeda. Di sini r ditulis tiga desimal agar hasil D tepat sampai dua desimal.',
      ],
      steps: [
        { text: 'i = 30°:', formula: 'r = 21,995°,  D = 180° + 60° − 4 × 21,995° = <b>152,02°</b>' },
        { text: 'i = 59°:', formula: 'r = 39,946°,  D = 180° + 118° − 4 × 39,946° = <b>138,22°</b>' },
        { text: 'Dilihat dari titik lawan Matahari, sinar kedua datang pada sudut:', formula: '180° − 138,22° = <b>41,78°</b>' },
      ],
    },
    {
      heading: 'Mengapa sinar menumpuk di dekat deviasi minimum?',
      body: [
        'Cahaya Matahari mengenai sisi tetes yang menghadap Matahari, jadi semua sudut datang dari 0° sampai 90° ada sekaligus. Pada grafik, D mula-mula turun, mencapai nilai terkecil, lalu naik lagi.',
        'Untuk hijau, mengubah i dari 15° ke 30° mengubah D dari 165,29° ke 152,02°, yaitu lebih dari 13°. Namun mengubah i dari 55° ke 65° hanya membuat D berkisar antara 138,22° dan 138,98°. Di sekitar minimum banyak sinar keluar ke arah yang hampir sama, sehingga cahaya di arah itu terang. Itulah sinar pelangi.',
        'Letak minimum dapat dihitung langsung dari indeks bias.',
      ],
      formulas: ['cos<sup>2</sup> i<sub>min</sub> = (n<sup>2</sup> − 1) / 3', 'hijau: i<sub>min</sub> = 59,29°,  D<sub>min</sub> = 138,22°'],
    },
    {
      heading: 'Asal angka 42 derajat',
      body: [
        'Titik lawan Matahari searah dengan bayangan kepala pengamat. Tetes yang mengirim sinar pelangi ke mata terlihat pada sudut 180° − D minimum dari titik itu.',
        'Karena n berbeda untuk tiap warna, sudutnya juga berbeda. Merah berada di 42,41° dan ungu di 40,73°, jadi merah di sisi luar pelangi utama. Mata menerima tiap warna dari tetes yang berbeda, bukan semua warna dari satu tetes.',
      ],
      steps: [
        { text: 'Merah (n = 1,3307, minimum pada i = 59,54°):', formula: '180° − 137,59° = <b>42,41°</b>' },
        { text: 'Ungu (n = 1,3424, minimum pada i = 58,86°):', formula: '180° − 139,27° = <b>40,73°</b>' },
        { text: 'Lebar pita dari ungu ke merah:', formula: '42,41° − 40,73° = 1,68°' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Tetes dianggap bola sempurna dan sinar Matahari sejajar. Indeks bias air dihitung dari nilai buku teks yang dibulatkan. Sifat gelombang cahaya, misalnya interferensi antarsinar yang keluar, tidak dimodelkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (hijau, i = 59°), berapa r, D, dan sudut dari titik lawan Matahari? (39,95°; 138,22°; 41,78°)',
    'Atur i = 0°. Ke mana sinar keluar? (D = 180°, kembali ke arah datangnya)',
    'Pada hijau, atur i = 30° lalu i = 75°. Berapa D masing-masing? (152,02° dan 144,61°, keduanya lebih besar daripada minimum)',
    'Bandingkan D pada i = 59° untuk ungu, hijau, dan merah. Warna mana yang paling dibelokkan? (139,27°; 138,22°; 137,59°; ungu)',
    'Untuk merah, geser i dari 55° ke 65°. Seberapa jauh D berubah? (nilainya hanya berkisar antara 137,59° dan 138,29°)',
    'Cari sudut terbesar dari titik lawan Matahari yang bisa dicapai sinar merah. (42,41°)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/sky'),
  sliders: [
    { id: 'sun', label: 'Tinggi Matahari (h)', kind: 'range', unit: '°', min: 0, max: 60, step: 5, default: 10 },
    {
      id: 'bow',
      label: 'Busur yang ditampilkan',
      kind: 'choice',
      options: [
        { value: 'primary', label: 'Pelangi utama' },
        { value: 'secondary', label: 'Pelangi kedua' },
        { value: 'both', label: 'Keduanya' },
      ],
      default: 'both',
    },
  ],
  lesson: [
    {
      heading: 'Mengapa pelangi berbentuk busur?',
      body: [
        'Semua tetes yang terlihat pada sudut yang sama dari titik lawan Matahari mengirim warna yang sama ke mata. Kumpulan arah dengan sudut tetap itu membentuk lingkaran dengan pusat di titik lawan Matahari.',
        'Ketika Matahari berada setinggi h di atas cakrawala, titik lawannya berada h di bawah cakrawala. Dari tanah datar kita hanya melihat bagian lingkaran yang ada di atas cakrawala, jadi tampak sebagai busur.',
      ],
    },
    {
      heading: 'Pelangi utama dan pelangi kedua',
      body: [
        'Pelangi utama berasal dari sinar dengan satu pantulan di dalam tetes. Pelangi kedua berasal dari sinar dengan dua pantulan. Untuk k pantulan, deviasi total dan letak minimumnya mengikuti rumus di bawah.',
        'Pada pelangi kedua sinar berbelok lebih dari 180°. Karena itu radiusnya dihitung sebagai D minimum dikurangi 180°. Pelangi kedua lebih redup, antara lain karena sebagian cahaya keluar dari tetes pada tiap pantulan.',
      ],
      formulas: [
        'D = k × 180° + 2i − 2(k + 1)r',
        'cos<sup>2</sup> i<sub>min</sub> = (n<sup>2</sup> − 1) / (k(k + 2))',
        'pelangi utama (k = 1): ρ = 180° − D<sub>min</sub>',
        'pelangi kedua (k = 2): ρ = D<sub>min</sub> − 180°',
      ],
    },
    {
      heading: 'Urutan warna yang terbalik',
      body: [
        'Pada kedua busur, ungu dibelokkan lebih kuat daripada merah. Pada pelangi utama, D yang lebih besar berarti radius lebih kecil, jadi ungu di dalam dan merah di luar. Pada pelangi kedua, D yang lebih besar berarti radius lebih besar, jadi merah di dalam dan ungu di luar.',
      ],
      steps: [
        { text: 'Pelangi utama:', formula: 'merah 180° − 137,59° = <b>42,41°</b>,  ungu 180° − 139,27° = <b>40,73°</b>' },
        { text: 'Pelangi kedua:', formula: 'merah 230,29° − 180° = <b>50,29°</b>,  ungu 233,32° − 180° = <b>53,32°</b>' },
        { text: 'Jadi sisi merah kedua busur saling berhadapan.' },
      ],
    },
    {
      heading: 'Pita gelap Alexander',
      body: [
        'Sinar merah dengan satu pantulan paling jauh keluar pada 42,41° dari titik lawan Matahari. Sinar merah dengan dua pantulan paling dekat keluar pada 50,29°. Di antara kedua sudut itu tidak ada sinar dengan satu atau dua pantulan yang sampai ke mata.',
        'Akibatnya langit di antara kedua busur tampak lebih gelap daripada di sekitarnya. Daerah ini disebut pita gelap Alexander. Pita ini tidak benar-benar hitam, karena masih ada cahaya lain di langit.',
      ],
      formulas: ['lebar pita = 50,29° − 42,41° = 7,88°'],
    },
    {
      heading: 'Tinggi dan lebar busur',
      body: [
        'Puncak busur berada sejauh ρ tepat di atas titik lawan Matahari. Karena titik itu h di bawah cakrawala, tinggi puncaknya ρ − h. Makin tinggi Matahari, makin rendah pelanginya.',
        'Setengah lebar busur di cakrawala, Δaz, adalah selisih azimut antara arah lawan Matahari dan kaki busur. Titik lawan Matahari, titik cakrawala di atasnya, dan kaki busur membentuk segitiga siku-siku di permukaan bola langit, sehingga berlaku rumus segitiga bola.',
      ],
      formulas: ['tinggi puncak = ρ − h', 'cos ρ = cos h cos Δaz'],
      steps: [
        { text: 'Pelangi utama, merah, h = 10°, tinggi puncak:', formula: '42,41° − 10° = <b>32,41°</b>' },
        { text: 'Setengah lebarnya:', formula: 'cos Δaz = cos 42,41° / cos 10° = 0,7383 / 0,9848 = 0,7497,  Δaz = <b>41,44°</b>' },
        { text: 'Pelangi kedua, merah, h = 10°:', formula: 'puncak 50,29° − 10° = <b>40,29°</b>,  Δaz = <b>49,55°</b>' },
        { text: 'Pada h = 0° titik lawan Matahari tepat di cakrawala. Busurnya setengah lingkaran, dan setengah lebarnya sama dengan radiusnya: 42,41° untuk merah pelangi utama.' },
      ],
    },
    {
      heading: 'Kapan pelangi tidak tampak?',
      body: [
        'Bila h lebih besar daripada radius busur, seluruh lingkaran berada di bawah cakrawala. Pada h = 45° pelangi utama sudah tidak tampak dari tanah datar, sedangkan merah pelangi kedua masih setinggi 5,29°. Di atas sekitar 53,3° (pada slider: mulai 55°) kedua busur berada di bawah cakrawala.',
        'Inilah sebabnya pelangi lebih mudah dilihat saat Matahari rendah, yaitu pagi atau sore.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Radius dihitung dari indeks bias air menurut nilai buku teks yang dibulatkan. Matahari dianggap titik, padahal piringannya punya lebar sudut sekitar setengah derajat yang membuat warna pelangi nyata sedikit bercampur. Ukuran tetes, kecerahan, dan busur tambahan akibat interferensi tidak dimodelkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (h = 10°, keduanya), berapa tinggi puncak merah pelangi utama dan pelangi kedua? (32,41° dan 40,29°)',
    'Atur h = 0°. Berapa setengah lebar merah pelangi utama di cakrawala? (42,41°, sama dengan radiusnya)',
    'Perhatikan urutan warna kedua busur. Warna apa yang berada di sisi dalam pelangi kedua? (merah)',
    'Naikkan h ke 30°. Berapa tinggi puncak merah kedua busur sekarang? (12,41° dan 20,29°)',
    'Atur h = 45°. Busur mana yang masih tampak, dan setinggi apa puncak merahnya? (pelangi kedua, 5,29°)',
    'Cari nilai h terkecil pada slider yang membuat kedua busur hilang. (55°)',
  ],
};

const manifest: ModuleManifest = {
  id: 'dispersion',
  title: 'Dispersi Cahaya dan Pelangi: Prisma, Tetes Air, dan Busur di Langit',
  summary:
    'Uraikan cahaya putih dengan prisma, ikuti satu sinar di dalam tetes air, lalu lihat bagaimana tinggi Matahari menentukan bentuk pelangi utama dan pelangi kedua.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
