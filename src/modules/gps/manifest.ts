import type { LevelConfig, ModuleManifest } from '@/core/types';

// GPS module manifest: position from signal travel times on a flat model map, the effect of a receiver clock error, and the two
// relativistic clock offsets of a satellite. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Formulas come from core/physics/gps.ts (see
// docs/specs/2026-12-22-gps-design.md). Numbers in the lessons match the screen. Dasar and Lanjut (3D) are animated; Menengah is a static scene.

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/circles'),
  sliders: [
    { id: 'x', label: 'Posisi mendatar penerima (x)', kind: 'range', unit: 'ribu km', min: 2, max: 8, step: 0.5, default: 5 },
    { id: 'y', label: 'Posisi tegak penerima (y)', kind: 'range', unit: 'ribu km', min: 1, max: 5, step: 0.5, default: 3 },
    {
      id: 'satellites',
      label: 'Banyak satelit',
      kind: 'choice',
      options: [
        { value: '1', label: '1 satelit' },
        { value: '2', label: '2 satelit' },
        { value: '3', label: '3 satelit' },
      ],
      default: '3',
    },
  ],
  lesson: [
    {
      heading: 'Mengukur jarak dengan waktu',
      body: [
        'Satelit navigasi terus-menerus mengirim sinyal radio yang memuat waktu pengirimannya dan data orbitnya, sehingga penerima tahu di mana satelit itu berada. Penerima, misalnya ponsel, mencatat kapan sinyal itu tiba. Selisih kedua waktu adalah waktu tempuh sinyal.',
        'Sinyal radio merambat dengan laju cahaya, c = 299.792.458 m/s di ruang hampa. Jadi jarak ke satelit adalah laju cahaya dikali waktu tempuh. GPS adalah salah satu sistem satelit navigasi.',
      ],
      formulas: ['r = c t'],
    },
    {
      heading: 'Satu jarak berarti satu lingkaran',
      body: [
        'Bila kita hanya tahu jarak ke satu satelit, arahnya belum diketahui. Semua titik yang berjarak sama dari satelit membentuk lingkaran di bidang datar, dan penerima bisa berada di titik mana pun pada lingkaran itu.',
        'Jarak ke satelit kedua memberi lingkaran kedua. Kedua lingkaran di layar berpotongan di dua titik, jadi masih ada dua kemungkinan posisi.',
        'Lingkaran dari satelit ketiga hanya melewati salah satu dari kedua titik itu. Titik tempat ketiga lingkaran bertemu adalah posisi penerima. Cara ini disebut trilaterasi.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pada pengaturan awal, satelit S1 ada di (1; 6), S2 di (10; 6), dan S3 di (0; 10), semuanya dalam ribu km. Waktu tempuh sinyalnya 16,68 ms, 19,45 ms, dan 28,69 ms.'],
      steps: [
        { text: 'Ubah waktu tempuh dari S1 menjadi jarak:', formula: 'r<sub>1</sub> = 299.792.458 m/s × 0,01668 s ≈ 5,00 × 10<sup>6</sup> m = 5.000 km' },
        { text: 'Dengan cara yang sama:', formula: 'r<sub>2</sub> = 5.831 km; r<sub>3</sub> = 8.602 km' },
        { text: 'Tulis persamaan lingkaran S1 dan S2 (dalam ribu km):', formula: '(x − 1)<sup>2</sup> + (y − 6)<sup>2</sup> = 25<br>(x − 10)<sup>2</sup> + (y − 6)<sup>2</sup> = 34' },
        { text: 'Kurangkan kedua persamaan agar suku kuadrat hilang:', formula: '18x − 99 = −9 → x = 5' },
        { text: 'Masukkan x = 5 ke persamaan pertama:', formula: '(y − 6)<sup>2</sup> = 9 → y = 3 atau y = 9' },
        { text: 'Periksa dengan lingkaran S3, yang kuadrat jari-jarinya 74:', formula: 'y = 3: 5<sup>2</sup> + 7<sup>2</sup> = 74 (cocok)<br>y = 9: 5<sup>2</sup> + 1<sup>2</sup> = 26 (tidak cocok)' },
        { text: 'Jadi penerima berada di (5; 3) ribu km.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Tekan Mulai untuk melihat sinyal menyebar dari satelit, diperlambat 200 kali. Sinyal dari satelit yang lebih jauh tiba lebih lambat.',
        'Peta di layar adalah bidang datar dengan satelit yang diam, bukan geometri GPS sebenarnya. Di ruang tiga dimensi, jarak yang sama dari satu satelit membentuk bola, bukan lingkaran.',
        'Di tingkat ini semua jam dianggap tepat. Pengaruh galat jam dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, pilih 1 satelit. Apakah posisi penerima sudah bisa ditentukan? Mengapa?',
    'Pilih 2 satelit. Di titik mana saja kedua lingkaran berpotongan?',
    'Pilih 3 satelit. Titik mana yang dilewati ketiga lingkaran?',
    'Dengan 3 satelit dan y = 3 ribu km, cari x yang membuat jarak ke S1 dan S2 sama. Berapa jaraknya?',
    'Atur x = 8 dan y = 1 ribu km. Satelit mana yang paling jauh, dan berapa waktu tempuh sinyalnya?',
    'Atur x = 2 dan y = 5 ribu km. Hitung jarak ke S1 dari waktu tempuhnya, lalu cocokkan dengan layar.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/clock'),
  sliders: [{ id: 'error', label: 'Galat jam penerima (δt)', kind: 'range', unit: 'ns', min: 0, max: 3000, step: 50, default: 1000 }],
  lesson: [
    {
      heading: 'Galat waktu menjadi galat jarak',
      body: [
        'Jarak dihitung dari waktu tempuh, jadi jam yang salah membuat jarak ikut salah. Bila jam penerima maju sebesar δt, sinyal tampak tiba lebih lambat daripada sebenarnya. Waktu tempuh terukur menjadi terlalu besar δt, dan jarak terukur terlalu besar c·δt.',
        'Laju cahaya sangat besar, sehingga galat waktu yang sangat kecil pun berpengaruh. Satu nanosekon (ns) adalah sepersemiliar sekon, dan selama itu cahaya menempuh sekitar 0,3 m.',
      ],
      formulas: ['Δr = c δt', 'r<sub>terukur</sub> = r + c δt'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: jam penerima maju 1.000 ns, atau 1 μs.'],
      steps: [
        { text: 'Galat jaraknya:', formula: 'Δr = 299.792.458 m/s × 1,000 × 10<sup>−6</sup> s = 299,8 m' },
        { text: 'Jarak terukur ke S1:', formula: 'r<sub>terukur</sub> = 5.000,000 km + 0,300 km = 5.000,300 km' },
        { text: 'Jarak ke S2 dan S3 juga bertambah 299,8 m, karena ketiganya diukur dengan jam penerima yang sama.' },
      ],
    },
    {
      heading: 'Lingkaran yang tidak bertemu',
      body: [
        'Karena ketiga jarak terlalu besar, ketiga lingkaran melebar dan tidak lagi bertemu di satu titik. Pada peta di kiri, pergeseran beberapa ratus meter tidak terlihat dibanding jarak ribuan kilometer. Karena itu layar menampilkan perbesaran di sekitar penerima.',
        'Pada perbesaran itu lengkung lingkaran terlalu kecil untuk terlihat, sehingga lingkaran tampak seperti garis lurus. Garis putus-putus menunjukkan jarak sebenarnya dan garis penuh menunjukkan jarak terukur. Ketiga garis bergeser sama jauh, masing-masing menjauhi satelitnya. Untuk galat di bawah sekitar 200 ns, pergeserannya terlalu kecil untuk terlihat jelas di gambar.',
      ],
    },
    {
      heading: 'Mengapa perlu satelit keempat',
      body: [
        'Ketidakcocokan ini justru berguna. Galat jam penerima sama untuk semua satelit, jadi penerima dapat mencari satu nilai δt yang membuat semua jarak cocok di satu titik.',
        'Pada peta datar ini yang dicari hanya tiga: x, y, dan δt, jadi tiga satelit sebenarnya sudah cukup untuk menemukan galat jam sekaligus posisinya. Di ruang tiga dimensi ada empat hal yang belum diketahui: x, y, z, dan δt. Empat hal yang dicari memerlukan sedikitnya empat persamaan, jadi penerima nyata memakai sedikitnya empat satelit. Dengan cara ini penerima cukup memakai jam biasa, sedangkan satelit membawa jam atom.',
      ],
      formulas: ['r<sub>i, terukur</sub> = √((x − x<sub>i</sub>)<sup>2</sup> + (y − y<sub>i</sub>)<sup>2</sup> + (z − z<sub>i</sub>)<sup>2</sup>) + c δt,  i = 1, 2, 3, 4'],
    },
    {
      heading: 'Catatan model',
      body: ['Hanya galat jam penerima yang dimodelkan. Jam satelit dianggap tepat, dan pengaruh atmosfer serta pantulan sinyal diabaikan. Peta tetap berupa model datar.'],
    },
  ],
  tryThis: [
    'Atur galat jam ke 0 ns. Di mana ketiga garis jarak bertemu?',
    'Pada 1.000 ns, berapa galat jaraknya? Apakah sama untuk ketiga satelit?',
    'Naikkan galat jam ke 3.000 ns. Berapa galat jaraknya, dan berapa kali lipat dari 1.000 ns?',
    'Agar galat jarak tidak lebih dari sekitar 30 m, berapa galat jam terbesar yang boleh terjadi?',
    'Hitung galat jarak untuk 500 ns, lalu cocokkan dengan layar.',
    'Bandingkan jarak terukur dan jarak sebenarnya ke S3 pada 1.000 ns. Berapa meter selisihnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/relativity'),
  sliders: [{ id: 'altitude', label: 'Ketinggian orbit (h)', kind: 'range', unit: 'km', min: 200, max: 36000, step: 100, default: 20200 }],
  lesson: [
    {
      heading: 'Laju dan periode orbit',
      body: [
        'Pada orbit lingkaran, gaya gravitasi Bumi berperan sebagai gaya sentripetal. Dari situ diperoleh laju dan periode satelit, yang hanya bergantung pada jari-jari orbit r = R + h, dengan R = 6.371 km sebagai jari-jari Bumi. Pada rumus di bawah, G tetapan gravitasi 6,674 × 10⁻¹¹ N m²/kg², M massa Bumi.',
        'Makin tinggi orbitnya, makin kecil lajunya dan makin panjang periodenya. Satelit GPS mengorbit pada ketinggian sekitar 20.200 km dengan periode hampir 12 jam.',
        'Tekan Mulai untuk mempercepat satu hari menjadi 16 detik. Satelit mengorbit pada bidang yang miring 55° seperti satelit GPS, dan batang di kanan menunjukkan selisih jam yang sudah terkumpul. Geser gambar untuk melihatnya dari arah lain.',
      ],
      formulas: ['v = √(GM/r)', 'T = 2π √(r<sup>3</sup>/GM)'],
    },
    {
      heading: 'Dua pengaruh relativitas pada jam satelit',
      body: [
        'Menurut relativitas khusus, jam yang bergerak berdetak lebih lambat bila dibandingkan dengan jam yang diam. Karena laju orbitnya, jam satelit tertinggal, sehingga selisihnya negatif.',
        'Menurut relativitas umum, jam yang berada lebih tinggi di medan gravitasi berdetak lebih cepat daripada jam di permukaan. Karena ketinggiannya, jam satelit mendahului, sehingga selisihnya positif.',
        'Rumus di bawah memberi selisih per sekon untuk medan gravitasi lemah. Kalikan dengan 86.400 s untuk memperoleh selisih per hari.',
      ],
      formulas: ['karena laju: −v<sup>2</sup>/(2c<sup>2</sup>) = −GM/(2rc<sup>2</sup>)', 'karena gravitasi: (GM/c<sup>2</sup>)(1/R − 1/r)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal h = 20.200 km, jadi r = 26.571 km = 2,6571 × 10⁷ m. Untuk Bumi, GM = 3,986 × 10¹⁴ m³/s².'],
      steps: [
        { text: 'Laju orbit:', formula: 'v = √(3,986 × 10<sup>14</sup> / 2,6571 × 10<sup>7</sup>) = 3.873 m/s = 3,873 km/s' },
        { text: 'Selisih karena laju:', formula: '−(3.873)<sup>2</sup> / (2 × (2,998 × 10<sup>8</sup>)<sup>2</sup>) × 86.400 s = −7,21 × 10<sup>−6</sup> s = −7,21 μs' },
        { text: 'Selisih karena gravitasi, dengan GM/c² = 4,435 × 10⁻³ m dan 1/R − 1/r = 1,193 × 10⁻⁷ m⁻¹:', formula: '5,292 × 10<sup>−10</sup> × 86.400 s = +45,73 μs' },
        { text: 'Selisih neto per hari:', formula: '−7,21 + 45,73 = <b>+38,52 μs</b>' },
        { text: 'Galat jarak per hari bila tidak dikoreksi:', formula: 'c × 38,52 μs = 11,55 km' },
      ],
    },
    {
      heading: 'Ketinggian dengan selisih nol',
      body: [
        'Pada orbit rendah pengaruh laju lebih besar, sehingga jam satelit tertinggal. Pada orbit tinggi pengaruh gravitasi lebih besar, sehingga jam satelit mendahului. Di antara keduanya ada ketinggian tempat kedua pengaruh saling meniadakan.',
      ],
      steps: [
        { text: 'Samakan besar kedua pengaruh:', formula: 'GM/(2rc<sup>2</sup>) = (GM/c<sup>2</sup>)(1/R − 1/r)' },
        { text: 'Sederhanakan:', formula: '3/(2r) = 1/R → r = 1,5 R' },
        { text: 'Ketinggiannya setengah jari-jari Bumi:', formula: 'h = 0,5 R ≈ 3.186 km' },
      ],
    },
    {
      heading: 'Bagaimana koreksinya dilakukan',
      body: [
        'Pada GPS, frekuensi jam satelit diatur sedikit lebih rendah sebelum diluncurkan, sehingga di orbit jam itu berdetak seirama dengan jam di Bumi. Penerima juga menghitung koreksi kecil karena orbit yang sebenarnya tidak tepat lingkaran.',
        'Angka galat jarak per hari di layar adalah perkiraan ilustratif, yaitu laju cahaya dikali selisih jam neto. Angka itu bukan galat posisi yang sebenarnya, karena galat yang sama pada semua satelit sebagian besar akan terhitung sebagai galat jam penerima.',
      ],
    },
    {
      heading: 'Catatan model',
      body: ['Model ini memakai medan gravitasi lemah dan orbit lingkaran. Laju jam di permukaan akibat rotasi Bumi diabaikan, begitu pula bentuk Bumi yang tidak tepat bulat.'],
    },
  ],
  tryThis: [
    'Pada ketinggian 20.200 km, berapa selisih karena laju, karena gravitasi, dan neto?',
    'Turunkan ketinggian ke 400 km. Apakah jam satelit mendahului atau tertinggal, dan berapa selisih netonya per hari?',
    'Bandingkan selisih neto pada 3.100 km dan 3.200 km. Mengapa tandanya berubah?',
    'Cari ketinggian (kelipatan 100 km) dengan periode paling dekat dengan 23,93 jam, yaitu satu kali rotasi Bumi. Berapa laju orbitnya?',
    'Pada 20.200 km, hitung c dikali selisih neto, lalu cocokkan dengan galat jarak di layar.',
    'Naikkan ketinggian dari 200 km ke 36.000 km. Bagaimana perubahan besar selisih karena laju dan karena gravitasi?',
  ],
};

const manifest: ModuleManifest = {
  id: 'gps',
  title: 'Satelit Navigasi (GPS): Posisi, Waktu, dan Relativitas',
  summary:
    'Atur posisi penerima, galat jam, dan ketinggian orbit untuk melihat cara satelit navigasi menentukan posisi dari waktu tempuh sinyal, serta mengapa jam satelit harus dikoreksi menurut relativitas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
