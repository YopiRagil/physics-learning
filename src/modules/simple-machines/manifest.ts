import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Simple machines module manifest: the three lever classes, the inclined plane with friction, and pulley systems with an overall
// efficiency. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics
// and the wording. Formulas come from core/physics/simple-machines.ts (see docs/specs/2026-12-22-simple-machines-design.md).
// Numbers in the lessons match the screen. All levels are animated 3D scenes. No advice on the safe use of tools (spec non-goal).

const load: Slider = { id: 'load', label: 'Massa beban (m)', kind: 'range', unit: 'kg', min: 10, max: 100, step: 10, default: 50 };
const kind: Slider = {
  id: 'kind',
  label: 'Kelas tuas',
  kind: 'choice',
  options: [
    { value: '1', label: 'Kelas 1: tumpu di antara' },
    { value: '2', label: 'Kelas 2: beban di antara' },
    { value: '3', label: 'Kelas 3: kuasa di antara' },
  ],
  default: '1',
};
const arm: Slider = { id: 'arm', label: 'Lengan beban (kelas 1 dan 2) atau lengan kuasa (kelas 3)', kind: 'range', unit: 'm', min: 0.2, max: 1.8, step: 0.2, default: 1 };
const angle: Slider = { id: 'angle', label: 'Sudut kemiringan (θ)', kind: 'range', unit: '°', min: 5, max: 60, step: 5, default: 30 };
const friction: Slider = { id: 'friction', label: 'Koefisien gesek (μ)', kind: 'range', unit: '', min: 0, max: 0.5, step: 0.05, default: 0 };
const inclineHeight: Slider = { id: 'height', label: 'Tinggi (h)', kind: 'range', unit: 'm', min: 0.5, max: 2, step: 0.5, default: 1 };
const segments: Slider = { id: 'segments', label: 'Jumlah bagian tali penopang (n)', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 4 };
const efficiency: Slider = { id: 'efficiency', label: 'Efisiensi keseluruhan (η)', kind: 'range', unit: '%', min: 50, max: 100, step: 5, default: 80 };
const pulleyHeight: Slider = { id: 'height', label: 'Beban naik setinggi (h)', kind: 'range', unit: 'm', min: 1, max: 5, step: 1, default: 2 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/lever'),
  sliders: [kind, load, arm],
  lesson: [
    {
      heading: 'Apa itu pesawat sederhana?',
      body: [
        'Pesawat sederhana adalah alat yang mengubah besar atau arah gaya supaya pekerjaan lebih mudah. Contohnya tuas, bidang miring, dan katrol.',
        'Di tingkat ini kita belajar tuas. Tuas adalah batang yang bisa berputar pada satu titik.',
      ],
    },
    {
      heading: 'Bagian-bagian tuas',
      body: [
        'Titik tumpu adalah titik tempat tuas berputar.',
        'Beban adalah benda yang diangkat. Beratnya W, dalam newton (N).',
        'Kuasa adalah gaya yang kita berikan. Besarnya F, juga dalam newton.',
        'Lengan beban adalah jarak dari tumpu ke beban. Lengan kuasa adalah jarak dari tumpu ke kuasa.',
      ],
      formulas: ['W = m × g, dengan g = 9,80665 m/s<sup>2</sup>', 'beban 50 kg: W = 50 × 9,80665 = 490,3 N'],
    },
    {
      heading: 'Syarat tuas seimbang',
      body: [
        'Tuas seimbang bila gaya kuasa dikali lengan kuasa sama dengan berat beban dikali lengan beban. Jadi, untuk beban dan lengan beban yang sama, makin panjang lengan kuasa, makin kecil gaya yang kita perlukan.',
      ],
      formulas: ['F × lengan kuasa = W × lengan beban', 'F = W × lengan beban / lengan kuasa'],
      steps: [
        { text: 'Tuas kelas 1, beban 50 kg, lengan beban 1,0 m dan lengan kuasa 1,0 m:', formula: 'F = 490,3 × 1,0 / 1,0 = 490,3 N' },
        { text: 'Tumpu digeser mendekati beban. Lengan beban 0,2 m dan lengan kuasa 1,8 m:', formula: 'F = 490,3 × 0,2 / 1,8 = 54,48 N' },
        { text: 'Gaya kita sekarang hanya sepersembilan dari berat beban.' },
      ],
    },
    {
      heading: 'Keuntungan mekanis',
      body: [
        'Keuntungan mekanis (KM) menunjukkan berapa kali lipat berat beban dibandingkan dengan gaya kuasa. KM = 2 berarti gaya kuasa hanya setengah dari berat beban.',
        'KM lebih dari 1: gaya kuasa lebih kecil dari berat beban. Ini menguntungkan bila kita ingin menghemat gaya.',
        'KM sama dengan 1: tuas tidak mengubah besar gaya.',
        'KM kurang dari 1: gaya kuasa lebih besar dari berat beban, tetapi beban bergerak lebih jauh daripada titik kuasa.',
      ],
      formulas: ['KM = W / F = lengan kuasa / lengan beban'],
    },
    {
      heading: 'Tiga kelas tuas',
      body: [
        'Kelas 1: tumpu berada di antara beban dan kuasa. Contohnya gunting dan jungkat-jungkit. KM bisa lebih dari 1, sama dengan 1, atau kurang dari 1.',
        'Kelas 2: beban berada di antara tumpu dan kuasa. Contohnya gerobak dorong dan pemecah kemiri. Lengan kuasa selalu lebih panjang, jadi KM selalu lebih dari 1.',
        'Kelas 3: kuasa berada di antara tumpu dan beban. Contohnya sekop saat mengangkat tanah, pancing, dan pinset. Lengan kuasa selalu lebih pendek, jadi KM selalu kurang dari 1.',
      ],
      steps: [
        { text: 'Kelas 2, beban 50 kg, lengan beban 1,0 m, lengan kuasa 2,0 m:', formula: 'F = 490,3 × 1,0 / 2,0 = 245,2 N,  KM = 2,000' },
        { text: 'Kelas 3, beban 50 kg, lengan kuasa 1,0 m, lengan beban 2,0 m:', formula: 'F = 490,3 × 2,0 / 1,0 = 980,7 N,  KM = 0,5000' },
        { text: 'Tuas kelas 3 tetap berguna. Pada contoh ini, bila tangan bergerak 1 cm, beban bergerak 2 cm. Ujung pancing pun bergerak jauh walaupun tangan hanya bergerak sedikit.' },
      ],
    },
    {
      heading: 'Usaha tidak berkurang',
      body: [
        'Tuas bisa mengurangi gaya, tetapi tidak mengurangi usaha. Usaha adalah gaya dikali jarak. Bila gaya kita setengahnya, jarak gerak tangan kita dua kali lipat.',
      ],
      formulas: ['F × jarak kuasa = W × jarak beban'],
    },
    {
      heading: 'Catatan model',
      body: [
        'Tekan Mulai untuk melihat beban diangkat dan diturunkan lagi. Garis putus-putus menunjukkan jalan yang dilalui beban dan titik kuasa. Gambarnya tiga dimensi: geser untuk melihatnya dari arah lain.',
        'Tuas di layar panjangnya 2,0 m. Batangnya dianggap tidak bermassa, gaya kuasa tegak lurus pada tuas, dan tidak ada gesekan di tumpu. Alat nyata bentuk dan ukurannya berbeda-beda.',
        'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (kelas 1, 50 kg, lengan beban 1,0 m), berapa gaya kuasa dan KM-nya?',
    'Geser lengan beban ke 0,2 m. Berapa gaya kuasanya sekarang? Mengapa menjadi jauh lebih kecil?',
    'Masih di kelas 1, geser lengan beban ke 1,8 m. Apakah gaya kuasa lebih besar atau lebih kecil dari berat beban?',
    'Pilih kelas 2 dengan lengan beban 1,0 m. Berapa gaya kuasa dan KM-nya?',
    'Pilih kelas 2, lalu geser lengan beban dari 0,2 m sampai 1,8 m. Apakah KM pernah kurang dari 1?',
    'Pilih kelas 3 dengan lengan kuasa 1,0 m. Berapa gaya kuasanya? Bila titik kuasa bergerak 1 cm, berapa cm beban bergerak?',
    'Ubah massa beban dari 50 kg ke 100 kg. Apakah KM berubah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/incline'),
  sliders: [load, angle, friction, inclineHeight],
  lesson: [
    {
      heading: 'Mengapa memakai bidang miring?',
      body: [
        'Mengangkat beban 50 kg lurus ke atas dengan laju tetap memerlukan gaya sebesar beratnya, 490,3 N. Dengan papan miring, beban yang sama bisa didorong naik dengan gaya yang lebih kecil. Jalan yang ditempuh menjadi lebih panjang.',
        'Contoh bidang miring adalah papan untuk menaikkan barang ke truk dan jalan yang berkelok di pegunungan.',
      ],
    },
    {
      heading: 'Gaya pada bidang licin',
      body: [
        'Hanya sebagian berat yang menarik beban turun sepanjang bidang, yaitu W sin θ. Bila bidang licin dan laju beban tetap, gaya kuasa F tepat sebesar bagian itu. Di sini W berarti berat, bukan usaha.',
      ],
      formulas: ['F = W sin θ', 's = h / sin θ', 'KM ideal = s / h = 1 / sin θ'],
      steps: [
        { text: 'Beban 50 kg, θ = 30°, h = 1 m:', formula: 'F = 490,3 × sin 30° = 245,2 N' },
        { text: 'Panjang bidangnya:', formula: 's = 1 / sin 30° = 2,000 m,  KM ideal = 2,000' },
        { text: 'Bidang dibuat lebih landai, θ = 10°:', formula: 'F = 85,15 N,  s = 5,759 m,  KM ideal = 5,759' },
      ],
    },
    {
      heading: 'Usaha tidak berkurang',
      body: [
        'Usaha berguna adalah usaha untuk menaikkan beban setinggi h, yaitu W h. Usaha kuasa adalah gaya kuasa dikali panjang bidang, yaitu F s.',
        'Pada bidang licin keduanya sama. Untuk 50 kg dan h = 1 m, nilainya 490,3 J pada sudut berapa pun. Bidang yang landai membuat gaya kecil, tetapi jalannya panjang.',
      ],
      formulas: ['usaha berguna = W h', 'usaha kuasa = F s'],
    },
    {
      heading: 'Pengaruh gesekan',
      body: [
        'Bila bidang kasar, gaya gesek f melawan gerak beban. Karena beban bergerak naik, arah gesekan menuruni bidang, jadi gaya kuasa harus bertambah. Besar gesekan bergantung pada gaya normal N dan koefisien gesek kinetis μ.',
      ],
      formulas: ['N = W cos θ,  f = μ N', 'F = W (sin θ + μ cos θ)', 'KM nyata = W / F', 'efisiensi = W h / (F s) = sin θ / (sin θ + μ cos θ)'],
      steps: [
        { text: 'Beban 50 kg, θ = 30°, μ = 0,20, h = 1 m:', formula: 'N = 424,6 N,  f = 0,20 × 424,6 = 84,93 N' },
        { text: 'Gaya kuasa dan KM nyata:', formula: 'F = 330,1 N,  KM nyata = 490,3 / 330,1 = 1,485' },
        { text: 'Usaha kuasa dan efisiensi:', formula: 'F s = 330,1 × 2,000 = 660,2 J,  efisiensi = 490,3 / 660,2 = 74,27 %' },
        { text: 'Selisih 169,9 J adalah usaha untuk melawan gesekan. Energi itu berubah menjadi panas.' },
      ],
    },
    {
      heading: 'Landai belum tentu paling efisien',
      body: [
        'Pada bidang landai, gaya kuasa kecil. Namun jalan yang dilalui panjang, jadi usaha melawan gesekan lebih besar. Dengan tinggi dan μ yang sama (μ lebih dari 0), efisiensi bidang landai lebih rendah daripada bidang curam.',
        'Sebaliknya, bidang yang curam dan kasar bisa memerlukan gaya lebih besar dari berat beban.',
      ],
      steps: [
        { text: 'Beban 100 kg, θ = 10°, μ = 0,10, h = 1 m:', formula: 'F = 266,9 N,  KM nyata = 3,675,  efisiensi = 63,81 %' },
        { text: 'Beban 100 kg, θ = 60°, μ = 0,50, h = 2 m:', formula: 'F = 1.094 N,  KM nyata = 0,8960,  efisiensi = 77,60 %' },
        { text: 'Pada contoh kedua KM nyata kurang dari 1: gaya kuasa lebih besar dari berat beban, 980,7 N.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Tekan Mulai untuk mendorong beban dari kaki sampai puncak bidang; usaha kuasa dihitung sepanjang jalan. Geser gambar untuk melihatnya dari arah lain.',
        'Gaya kuasa sejajar dengan bidang dan laju beban tetap, jadi tidak ada percepatan. Gaya untuk mulai menggerakkan beban dari keadaan diam (gesekan statis) tidak dihitung.',
        'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (50 kg, 30°, μ = 0, h = 1 m), berapa gaya kuasa dan panjang bidangnya?',
    'Ubah sudut ke 10°. Berapa gaya kuasanya sekarang? Apakah usaha kuasanya berubah?',
    'Kembalikan sudut ke 30° dan atur μ = 0,20. Berapa gaya kuasa dan efisiensinya?',
    'Dengan μ = 0,20, bandingkan efisiensi pada sudut 10° dan 60°. Mana yang lebih tinggi?',
    'Atur sudut 60° dan μ = 0,50. Apakah gaya kuasa lebih kecil atau lebih besar dari berat beban?',
    'Ubah massa beban saja. Besaran mana saja yang tetap: gaya kuasa, KM, atau efisiensi?',
    'Ubah tinggi h saja. Apakah gaya kuasa berubah? Bagaimana dengan usaha kuasa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/pulley'),
  sliders: [load, segments, efficiency, pulleyHeight],
  lesson: [
    {
      heading: 'Katrol tetap dan katrol bergerak',
      body: [
        'Katrol tetap terpasang pada penyangga dan tidak ikut naik. Bila tidak ada rugi, katrol ini hanya mengubah arah gaya, bukan besarnya: kita menarik tali ke bawah, beban naik ke atas.',
        'Katrol bergerak ikut naik bersama beban. Beban ditopang oleh dua bagian tali di kiri dan kanan katrol, jadi tiap bagian menahan setengah berat beban.',
        'Katrol majemuk menggabungkan beberapa katrol tetap dan katrol bergerak dengan satu tali yang panjang.',
      ],
    },
    {
      heading: 'Menghitung bagian tali penopang',
      body: [
        'Balok bergerak adalah rangka yang memegang katrol bergerak dan ikut naik bersama beban.',
        'Kuncinya adalah n, jumlah bagian tali yang menopang balok bergerak dan beban. Di layar, bagian tali itu diberi nomor 1 sampai n. Ujung tali yang ditarik turun dari katrol tetap tidak dihitung, karena tidak menopang beban.',
        'Bila tidak ada rugi, tegangan tali sama di sepanjang tali, jadi berat beban terbagi rata pada n bagian tali.',
      ],
      formulas: ['n F<sub>ideal</sub> = W', 'F<sub>ideal</sub> = W / n', 'KM ideal = n'],
      steps: [
        { text: 'Beban 50 kg, n = 1 (satu katrol tetap), η = 100 %:', formula: 'F = 490,3 / 1 = 490,3 N,  KM = 1,000' },
        { text: 'n = 2 (satu katrol bergerak, ditambah satu katrol tetap supaya tali bisa ditarik ke bawah), η = 100 %:', formula: 'F = 490,3 / 2 = 245,2 N,  KM = 2,000' },
        { text: 'n = 4, η = 100 %:', formula: 'F = 490,3 / 4 = 122,6 N,  KM = 4,000' },
      ],
    },
    {
      heading: 'Gaya kecil dibayar dengan tarikan panjang',
      body: [
        'Supaya beban naik setinggi h, setiap bagian tali penopang harus memendek sepanjang h. Karena ada n bagian, tali harus ditarik sepanjang n h.',
        'Beban 50 kg yang naik 2 m menerima usaha berguna 980,7 J. Tanpa rugi, usaha kuasa juga 980,7 J, baik dengan n = 1 (tarikan 2 m) maupun n = 6 (gaya 81,72 N, tarikan 12 m).',
      ],
      formulas: ['jarak tarik = n h', 'usaha berguna = W h', 'usaha kuasa = F n h'],
    },
    {
      heading: 'Efisiensi',
      body: [
        'Pada katrol nyata ada gesekan di poros dan tali yang kaku, dan balok bergerak juga punya berat. Akibatnya gaya kuasa lebih besar dari nilai ideal. Semua rugi itu diringkas dalam satu angka, efisiensi η.',
      ],
      formulas: ['η = usaha berguna / usaha kuasa', 'F = W / (n η)', 'KM = n η'],
      steps: [
        { text: 'Beban 50 kg, n = 4, η = 80 %, h = 2 m:', formula: 'F = 490,3 / (4 × 0,80) = 153,2 N,  KM = 4 × 0,80 = 3,200' },
        { text: 'Jarak tarik dan usaha kuasa:', formula: 'n h = 4 × 2 = 8 m,  F n h = 153,2 × 8 = 1.226 J' },
        { text: 'Usaha berguna tetap 980,7 J. Sisanya, 245,2 J, tidak menjadi usaha berguna.' },
        { text: 'Beban 100 kg, n = 6, η = 60 %, h = 1 m:', formula: 'F<sub>ideal</sub> = 163,4 N,  F = 272,4 N,  KM = 3,600,  usaha kuasa = 1.634 J' },
      ],
    },
    {
      heading: 'Bila rugi besar',
      body: [
        'Katrol tetap tunggal (n = 1) dengan η kurang dari 100 % memerlukan gaya yang lebih besar dari berat beban. Untuk 50 kg dan η = 80 %, gaya kuasanya 612,9 N dan KM = 0,8000. Katrol itu tetap berguna karena mengubah arah tarikan.',
        'Pada n = 2 dan η = 50 %, KM = 1,000: gaya kuasa sama dengan berat beban, padahal tali ditarik dua kali lebih panjang.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Beban bergerak dengan laju tetap, dan tali digambar lurus tegak. Efisiensi adalah satu angka keseluruhan yang kamu pilih, bukan hasil hitungan gesekan tiap katrol. Pada sistem nyata, menambah katrol biasanya menurunkan efisiensi; di sini n dan η bisa diatur terpisah.',
        'Tekan Mulai untuk mengangkat beban. Pada gambar, ujung tali bergerak tepat n kali lebih jauh daripada beban. Geser gambar untuk melihatnya dari arah lain.',
        'Katrol di layar digambar berjajar supaya semua tali terlihat. Pada alat nyata, beberapa katrol sering dipasang pada satu poros.',
        'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (50 kg, n = 4, η = 80 %, h = 2 m), berapa gaya kuasa nyata dan jarak tariknya?',
    'Atur n = 1 dan η = 100 %. Berapa gaya kuasanya? Apa gunanya katrol ini?',
    'Dengan η = 100 %, ubah n dari 1 ke 2. Apa yang terjadi pada gaya kuasa dan jarak tarik?',
    'Atur η = 100 % dan n = 6. Berapa gaya kuasa dan jarak tariknya? Apakah usaha kuasanya berubah dibandingkan n = 1?',
    'Atur n = 2 dan η = 50 %. Berapa KM-nya? Apakah gaya kuasa lebih kecil dari berat beban?',
    'Atur beban 100 kg, n = 6, η = 60 %, h = 1 m. Berapa gaya kuasa nyata dan usaha kuasanya?',
    'Ubah h saja. Besaran mana yang tetap dan mana yang berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'simple-machines',
  title: 'Pesawat Sederhana: Tuas, Bidang Miring, dan Katrol',
  summary: 'Atur tuas, bidang miring, dan sistem katrol untuk melihat bagaimana gaya yang kecil dibayar dengan jarak yang lebih panjang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
