import type { LevelConfig, ModuleManifest } from '@/core/types';

// Heat engine and Carnot cycle module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Formulas come from core/physics/carnot.ts (monatomic ideal gas,
// gamma = 5/3, R from core/physics/thermo.ts). Numbers in the lessons match the screen (one decimal for percentages and joules,
// four significant figures for pressures and volumes). All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/efficiency'),
  sliders: [
    { id: 'hot', label: 'Suhu reservoir panas (Th)', kind: 'range', unit: 'K', min: 500, max: 1000, step: 50, default: 600 },
    { id: 'cold', label: 'Suhu reservoir dingin (Tc)', kind: 'range', unit: 'K', min: 250, max: 450, step: 10, default: 300 },
  ],
  lesson: [
    {
      heading: 'Apa itu mesin kalor?',
      body: [
        'Mesin kalor mengubah sebagian kalor menjadi kerja. Mesin mengambil kalor Qh dari tempat bersuhu tinggi (reservoir panas, suhu Th), memakai sebagian untuk melakukan kerja W, lalu membuang sisanya, Qc, ke tempat bersuhu rendah (reservoir dingin, suhu Tc). Contohnya mesin uap, mesin mobil, dan pembangkit listrik tenaga uap.',
        'Mesin bekerja dalam siklus: setelah satu putaran, zat kerjanya kembali ke keadaan awal, jadi energi dalamnya tidak berubah. Karena itu semua kalor yang masuk harus keluar lagi sebagai kerja atau sebagai kalor buang.',
      ],
      formulas: ['Q<sub>h</sub> = W + Q<sub>c</sub>', 'η = W / Q<sub>h</sub>'],
    },
    {
      heading: 'Batas efisiensi Carnot',
      body: [
        'Efisiensi η adalah bagian kalor masuk yang menjadi kerja. Sadi Carnot menunjukkan bahwa ada batas atas efisiensi untuk mesin yang bekerja di antara dua suhu tertentu. Batas ini dicapai oleh mesin ideal yang disebut mesin Carnot.',
        'Batas itu hanya bergantung pada kedua suhu, bukan pada zat kerjanya (gas, uap, atau yang lain). Makin besar selisih suhu dibanding suhu panas, makin tinggi batasnya.',
      ],
      formulas: ['η<sub>Carnot</sub> = 1 − T<sub>c</sub> / T<sub>h</sub>'],
    },
    {
      heading: 'Suhu harus dalam kelvin',
      body: [
        'Rumus Carnot hanya benar bila suhu ditulis dalam kelvin (suhu mutlak). Suhu dalam derajat Celsius harus diubah dulu dengan menambahkan 273,15.',
      ],
      formulas: ['T(K) = T(°C) + 273,15'],
      steps: [
        { text: 'Contoh: reservoir panas 100 °C dan reservoir dingin 27 °C. Ubah ke kelvin:', formula: 'T<sub>h</sub> = 373,15 K, T<sub>c</sub> = 300,15 K' },
        { text: 'Efisiensi Carnot:', formula: 'η = 1 − 300,15 / 373,15 = 19,56 %' },
        { text: 'Bila angka Celsius dipakai langsung, hasilnya 1 − 27/100 = 73 %, jauh terlalu besar. Itu salah.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: Th = 600 K dan Tc = 300 K.'],
      steps: [
        { text: 'Efisiensi Carnot:', formula: 'η = 1 − 300 / 600 = 50,0 %' },
        { text: 'Dari tiap 100 J kalor masuk, paling banyak 50,0 J menjadi kerja, dan sedikitnya 50,0 J dibuang ke reservoir dingin.' },
        { text: 'Pada Th = 1.000 K dan Tc = 250 K (selisih terbesar di simulasi):', formula: 'η = 1 − 250 / 1.000 = 75,0 %' },
        { text: 'Pada Th = 500 K dan Tc = 450 K (selisih terkecil):', formula: 'η = 1 − 450 / 500 = 10,0 %' },
      ],
    },
    {
      heading: 'Mengapa tidak bisa 100 persen?',
      body: [
        'Efisiensi 100 persen berarti Tc = 0 K, yaitu nol mutlak. Suhu itu tidak bisa dicapai, jadi setiap mesin kalor pasti membuang sebagian kalor. Kalor buang Qc tidak pernah nol.',
        'Mesin nyata selalu di bawah batas Carnot karena ada gesekan dan kalor yang mengalir tidak ideal. Batas Carnot adalah batas atas, bukan nilai yang dicapai mesin nyata.',
      ],
    },
    {
      heading: 'Kebalikannya: mesin pendingin',
      body: [
        'Mesin pendingin (misalnya lemari es) bekerja terbalik: kerja dipakai untuk memindahkan kalor dari tempat dingin ke tempat panas. Ukurannya disebut koefisien kinerja (COP), yaitu kalor yang diambil dari tempat dingin dibagi kerja yang diberikan. Untuk dua suhu tertentu, pendingin Carnot yang ideal memiliki COP terbesar.',
      ],
      formulas: ['COP<sub>ideal</sub> = T<sub>c</sub> / (T<sub>h</sub> − T<sub>c</sub>)'],
      steps: [
        { text: 'Contoh: bagian dalam 270 K dan udara luar 300 K:', formula: 'COP = 270 / (300 − 270) = 9,00' },
        { text: 'Artinya, secara ideal tiap 1 J kerja bisa memindahkan 9 J kalor dari dalam. Makin kecil selisih suhunya, makin besar COP. Pada pengaturan awal simulasi (600 K dan 300 K), COP ideal hanya 1,00.' },
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa efisiensi Carnot? Berapa joule kerja dari tiap 100 J kalor masuk?',
    'Cari pengaturan dengan efisiensi Carnot terbesar di simulasi. Berapa nilainya?',
    'Tetapkan Th = 600 K. Ubah Tc dari 250 K ke 450 K. Bagaimana efisiensi berubah?',
    'Berapa Tc yang membuat efisiensi tepat 50,0 % bila Th = 800 K? Apakah ada di penggeser?',
    'Sebuah mesin bekerja di antara 227 °C dan 27 °C. Ubah ke kelvin dan hitung efisiensi Carnotnya.',
    'Pada Th = 500 K dan Tc = 450 K, berapa COP pendingin ideal di bagian hasil?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'fraction',
  scene: () => import('./scenes/engine'),
  sliders: [
    { id: 'hot', label: 'Suhu reservoir panas (Th)', kind: 'range', unit: 'K', min: 500, max: 1000, step: 50, default: 600 },
    { id: 'cold', label: 'Suhu reservoir dingin (Tc)', kind: 'range', unit: 'K', min: 250, max: 450, step: 10, default: 300 },
    { id: 'heatIn', label: 'Kalor masuk per siklus (Qh)', kind: 'range', unit: 'J', min: 500, max: 2000, step: 100, default: 1000 },
    { id: 'fraction', label: 'Efisiensi mesin, persen dari batas Carnot', kind: 'range', unit: '%', min: 20, max: 100, step: 10, default: 60 },
  ],
  lesson: [
    {
      heading: 'Mesin nyata dan batas Carnot',
      body: [
        'Mesin nyata tidak pernah mencapai efisiensi Carnot. Di simulasi ini efisiensi mesin ditulis sebagai persentase dari batas Carnot: 60 persen berarti mesin ini hanya mencapai 0,6 kali batasnya. Nilai 100 persen adalah mesin Carnot ideal, yang tidak bisa dibuat secara nyata.',
      ],
      formulas: ['η<sub>Carnot</sub> = 1 − T<sub>c</sub> / T<sub>h</sub>', 'η = fraksi × η<sub>Carnot</sub>'],
    },
    {
      heading: 'Ke mana kalor pergi?',
      body: [
        'Dalam satu siklus energi dalam zat kerja kembali ke nilai awal. Menurut hukum pertama termodinamika, kalor masuk Qh terbagi dua: kerja W yang berguna dan kalor buang Qc ke reservoir dingin. Kerja tidak sama dengan kalor masuk, karena selalu ada kalor yang dibuang.',
        'Diagram di layar disebut diagram Sankey: lebar pita sebanding dengan banyaknya energi. Pita merah (kalor masuk) terbelah menjadi pita hijau (kerja) dan pita biru (kalor buang). Lebar hijau ditambah lebar biru sama dengan lebar merah.',
      ],
      formulas: ['W = η Q<sub>h</sub>', 'Q<sub>c</sub> = Q<sub>h</sub> − W'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: Th = 600 K, Tc = 300 K, Qh = 1.000 J, dan fraksi 60 persen.'],
      steps: [
        { text: 'Batas Carnot:', formula: 'η<sub>Carnot</sub> = 1 − 300 / 600 = 50,0 %' },
        { text: 'Efisiensi mesin:', formula: 'η = 0,60 × 50,0 % = 30,0 %' },
        { text: 'Kerja:', formula: 'W = 0,300 × 1.000 J = 300,0 J' },
        { text: 'Kalor buang:', formula: 'Q<sub>c</sub> = 1.000 − 300,0 = 700,0 J' },
        { text: 'Bila fraksi dinaikkan ke 100 persen (mesin Carnot), W = 500,0 J dan Qc = 500,0 J. Mesin nyata pada contoh ini kehilangan 200 J kerja dibanding batasnya.' },
      ],
    },
    {
      heading: 'Contoh kedua',
      body: ['Th = 800 K, Tc = 400 K, Qh = 1.500 J, fraksi 60 persen.'],
      steps: [
        { text: 'Batas Carnot sama seperti tadi, karena perbandingan suhunya sama:', formula: 'η<sub>Carnot</sub> = 1 − 400 / 800 = 50,0 %' },
        { text: 'Efisiensi mesin 30,0 %, jadi:', formula: 'W = 0,300 × 1.500 J = 450,0 J, Q<sub>c</sub> = 1.050,0 J' },
        { text: 'Yang menentukan batas Carnot adalah perbandingan Tc/Th, bukan selisihnya saja: 600 K dan 300 K memberi batas yang sama dengan 800 K dan 400 K.' },
      ],
    },
    {
      heading: 'Meningkatkan efisiensi',
      body: [
        'Ada dua cara menaikkan kerja dari kalor yang sama. Pertama, naikkan batas Carnot dengan menaikkan Th atau menurunkan Tc. Kedua, buat mesin lebih mendekati ideal (fraksi lebih besar). Cara pertama dibatasi oleh bahan yang tahan suhu tinggi dan suhu lingkungan sekitar.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa W dan Qc? Apakah W + Qc sama dengan Qh?',
    'Naikkan fraksi ke 100 %. Berapa kerja sekarang? Apakah Qc menjadi nol?',
    'Cari pengaturan dengan kerja terbesar di simulasi. Berapa W dan Qc?',
    'Atur Th = 800 K, Tc = 400 K, Qh = 1.500 J, fraksi 60 %. Bandingkan dengan contoh di pelajaran.',
    'Dengan Qh dan fraksi tetap, mana yang menaikkan kerja lebih banyak: Th naik 100 K atau Tc turun 100 K? Coba keduanya mulai dari Th = 600 K dan Tc = 350 K.',
    'Pada Th = 500 K dan Tc = 450 K dengan fraksi 20 %, berapa persen kalor masuk yang menjadi kerja?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/cycle'),
  sliders: [
    { id: 'hot', label: 'Suhu reservoir panas (Th)', kind: 'range', unit: 'K', min: 500, max: 1000, step: 50, default: 600 },
    { id: 'cold', label: 'Suhu reservoir dingin (Tc)', kind: 'range', unit: 'K', min: 250, max: 450, step: 10, default: 300 },
    {
      id: 'ratio',
      label: 'Rasio ekspansi isoterm (V₂/V₁)',
      kind: 'choice',
      options: [
        { value: '1.5', label: '1,5' },
        { value: '2', label: '2' },
        { value: '3', label: '3' },
        { value: '4', label: '4' },
      ],
      default: '2',
    },
  ],
  lesson: [
    {
      heading: 'Siklus Carnot',
      body: [
        'Mesin Carnot adalah mesin ideal yang bekerja lewat empat proses yang sangat lambat dan tanpa gesekan (reversibel). Zat kerjanya di sini 0,1 mol gas ideal monoatomik (γ = 5/3) di dalam silinder, mulai dari volume V₁ = 1,000 L pada suhu Th.',
      ],
      steps: [
        { text: '1 ke 2, pemuaian isotermal pada Th: gas menyentuh reservoir panas, menyerap kalor Qh, dan memuai. Suhunya tetap.' },
        { text: '2 ke 3, pemuaian adiabatik: gas dilepas dari reservoir dan terus memuai tanpa pertukaran kalor, sehingga suhunya turun dari Th ke Tc.' },
        { text: '3 ke 4, pemampatan isotermal pada Tc: gas menyentuh reservoir dingin, dimampatkan, dan membuang kalor Qc. Suhunya tetap.' },
        { text: '4 ke 1, pemampatan adiabatik: gas dimampatkan tanpa pertukaran kalor sampai suhunya naik kembali ke Th dan kembali ke keadaan 1.' },
      ],
    },
    {
      heading: 'Kurva pada diagram P–V',
      body: [
        'Pada isoterm berlaku hukum gas ideal dengan suhu tetap, jadi P V tetap dan kurvanya menurun landai. Pada adiabat berlaku T V pangkat (γ − 1) tetap, jadi suhu turun saat gas memuai dan kurvanya lebih curam daripada isoterm.',
        'Siklus berjalan searah jarum jam. Gas melakukan kerja positif saat memuai (1→2→3) dan menerima kerja saat dimampatkan (3→4→1). Selisihnya, kerja bersih W, sama dengan luas daerah di dalam siklus. Pada Th/Tc besar, isoterm Tc hampir menempel sumbu V; baca P₃ dan P₄ di bagian hasil.',
      ],
      formulas: ['P V = n R T', 'T V<sup>γ − 1</sup> = tetap'],
    },
    {
      heading: 'Kalor pada isoterm',
      body: [
        'Pada isoterm energi dalam gas ideal tidak berubah, jadi kalor yang masuk sama dengan kerja yang dilakukan gas. Pada adiabat tidak ada kalor. Rumus kerja isoterm, n R T ln(V akhir / V awal), dipakai di sini tanpa diturunkan.',
      ],
      formulas: ['Q<sub>h</sub> = n R T<sub>h</sub> ln(V<sub>2</sub> / V<sub>1</sub>)', 'Q<sub>c</sub> = n R T<sub>c</sub> ln(V<sub>3</sub> / V<sub>4</sub>)'],
    },
    {
      heading: 'Mengapa η = 1 − Tc/Th?',
      body: ['Kedua adiabat menghubungkan suhu yang sama, Th dan Tc. Dari T V pangkat (γ − 1) tetap, volume pada suhu Tc selalu sama dengan volume pada Th dikali faktor yang sama.'],
      steps: [
        { text: 'Faktor volume adiabat:', formula: 'V<sub>3</sub> / V<sub>2</sub> = V<sub>4</sub> / V<sub>1</sub> = (T<sub>h</sub> / T<sub>c</sub>)<sup>1/(γ − 1)</sup>' },
        { text: 'Akibatnya kedua isoterm memiliki rasio volume yang sama:', formula: 'V<sub>3</sub> / V<sub>4</sub> = V<sub>2</sub> / V<sub>1</sub>' },
        { text: 'Faktor ln dalam Qh dan Qc sama, sehingga:', formula: 'Q<sub>c</sub> / Q<sub>h</sub> = T<sub>c</sub> / T<sub>h</sub>' },
        { text: 'Jadi efisiensinya:', formula: 'η = W / Q<sub>h</sub> = 1 − Q<sub>c</sub> / Q<sub>h</sub> = 1 − T<sub>c</sub> / T<sub>h</sub>' },
        { text: 'Hasil ini tidak bergantung pada rasio ekspansi, jumlah gas, maupun jenis gasnya.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: Th = 600 K, Tc = 300 K, V₂/V₁ = 2, n = 0,1 mol, R = 8,3145 J/(mol·K).'],
      steps: [
        { text: 'Keadaan 1:', formula: 'P<sub>1</sub> = 0,1 × 8,3145 × 600 / 0,001000 = 498,9 kPa pada 1,000 L' },
        { text: 'Keadaan 2 (volume dua kali, tekanan setengah):', formula: 'P<sub>2</sub> = 249,4 kPa pada 2,000 L' },
        { text: 'Faktor adiabat (600/300) pangkat 1,5 = 2,828, jadi:', formula: 'V<sub>3</sub> = 5,657 L (P<sub>3</sub> = 44,09 kPa), V<sub>4</sub> = 2,828 L (P<sub>4</sub> = 88,19 kPa)' },
        { text: 'Kalor masuk:', formula: 'Q<sub>h</sub> = 0,1 × 8,3145 × 600 × ln 2 = 345,8 J' },
        { text: 'Kalor keluar:', formula: 'Q<sub>c</sub> = 0,1 × 8,3145 × 300 × ln 2 = 172,9 J' },
        { text: 'Kerja bersih dan efisiensi:', formula: 'W = 345,8 − 172,9 = 172,9 J, η = 50,0 %' },
        { text: 'Dengan V₂/V₁ = 4, Qh menjadi 691,6 J dan W menjadi 345,8 J, tetapi η tetap 50,0 %. Siklus lebih lebar, kerja per siklus lebih besar, efisiensi sama.' },
      ],
    },
    {
      heading: 'Membaca diagram',
      body: [
        'Kurva merah adalah isoterm Th dan kurva biru adalah isoterm Tc; garis tipis dengan warna yang sama menunjukkan kelanjutan isoterm itu. Kurva ungu putus-putus adalah adiabat. Titik kuning bernomor adalah keempat keadaan sudut, dan daerah hijau adalah kerja bersih.',
        'Kedua sumbu mulai dari nol dan skalanya berubah mengikuti pengaturan, karena volume dan tekanan bisa berbeda puluhan kali. Bandingkan siklus lewat angka pada sumbu dan nilai di bagian hasil, bukan lewat besar gambarnya saja. Entropi, besaran yang menjelaskan mengapa batas Carnot berlaku untuk semua mesin, dibahas di jenjang pelajaran yang lebih lanjut.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa Qh, Qc, dan W? Periksa bahwa W/Qh = 1 − Tc/Th.',
    'Ganti V₂/V₁ dari 2 ke 4. Apa yang berubah dan apa yang tetap?',
    'Atur Th = 1.000 K dan Tc = 250 K. Berapa volume terbesar dalam siklus (keadaan 3)? Mengapa sebesar itu?',
    'Atur Th = 500 K dan Tc = 450 K. Mengapa luas siklus menjadi sangat sempit? Berapa efisiensinya?',
    'Pada isoterm mana gas menyerap kalor, dan pada isoterm mana gas membuang kalor? Bagaimana dengan adiabat?',
    'Tunjukkan dengan angka di layar bahwa V₃/V₄ sama dengan V₂/V₁.',
  ],
};

const manifest: ModuleManifest = {
  id: 'carnot',
  title: 'Mesin Kalor dan Siklus Carnot',
  summary:
    'Batas efisiensi mesin kalor η = 1 − Tc/Th dalam kelvin, aliran energi mesin nyata (kerja dan kalor buang), dan siklus Carnot gas ideal pada diagram P–V.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
