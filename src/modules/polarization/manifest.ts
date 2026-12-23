import type { LevelConfig, ModuleManifest } from '@/core/types';

// Polarization module manifest (Malus's law, a chain of polarisers, Brewster angle). Learner-facing text is a DRAFT:
// `reviewed` stays false per level until a physics reviewer has checked the physics and the wording. Numbers in the lessons
// come from core/physics/polarization.ts (ideal lossless polarisers; Fresnel reflectance of a lossless dielectric, light
// coming from air). All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/malus'),
  sliders: [
    { id: 'angle', label: 'Sudut penganalisis (θ)', kind: 'range', unit: '°', min: 0, max: 90, step: 5, default: 45 },
  ],
  lesson: [
    {
      heading: 'Arah getar cahaya',
      body: [
        'Cahaya adalah gelombang elektromagnetik. Medan listriknya bergetar tegak lurus arah rambat, jadi cahaya termasuk gelombang transversal.',
        'Cahaya dari lampu atau Matahari terdiri atas sangat banyak gelombang yang arah getarnya acak ke segala arah tegak lurus arah rambat. Cahaya seperti ini disebut tak terpolarisasi. Bila semua gelombang bergetar pada satu arah saja, cahaya itu disebut terpolarisasi linear.',
        'Hanya gelombang transversal yang bisa dipolarisasi. Bunyi di udara adalah gelombang longitudinal, jadi tidak bisa dipolarisasi.',
      ],
    },
    {
      heading: 'Polarisator',
      body: [
        'Polarisator adalah lembaran yang hanya meneruskan getar sepanjang satu arah, yang disebut sumbu transmisi. Di gambar, polarisator dilihat dari depan dan garis-garisnya menunjukkan arah sumbu transmisi.',
        'Cahaya tak terpolarisasi yang melewati polarisator ideal keluar sebagai cahaya terpolarisasi searah sumbu, dan intensitasnya tinggal separuh. Separuh, karena arah getar yang acak dirata-rata memberi bagian yang sama besar pada arah sejajar dan tegak lurus sumbu.',
      ],
      formulas: ['I<sub>1</sub> = ½ I<sub>0</sub>'],
    },
    {
      heading: 'Hukum Malus',
      body: [
        'Polarisator kedua, yang disebut penganalisis, diputar sebesar θ terhadap sumbu polarisator pertama. Medan listrik E yang datang dapat diuraikan menjadi komponen sejajar sumbu penganalisis, E cos θ, dan komponen tegak lurus, E sin θ. Hanya komponen sejajar yang diteruskan.',
        'Intensitas sebanding dengan kuadrat amplitudo, jadi intensitas dikalikan cos²θ. Inilah hukum Malus.',
      ],
      formulas: ['I<sub>2</sub> = I<sub>1</sub> cos²θ = ½ I<sub>0</sub> cos²θ'],
      steps: [
        { text: 'Pengaturan awal θ = 45°: cos²45° = 0,500.', formula: 'I<sub>2</sub> = 50,0 % × 0,500 = 25,0 % dari I<sub>0</sub>' },
        { text: 'θ = 30°: cos²30° = 0,750, jadi I₂ = 50,0 % × 0,750 = 37,5 % dari I₀.' },
        { text: 'θ = 60°: cos²60° = 0,250, jadi I₂ = 12,5 % dari I₀.' },
        { text: 'θ = 90°: cos 90° = 0, jadi tidak ada cahaya yang lewat. Kedua polarisator disebut bersilang.' },
        { text: 'Penurunannya tidak sebanding dengan sudut: dari 0° ke 30° intensitas turun 12,5 poin persen, sedangkan dari 30° ke 60° turun 25,0 poin persen.' },
      ],
    },
    {
      heading: 'Contoh di sekitar kita',
      body: [
        'Banyak layar LCD memancarkan cahaya yang sudah terpolarisasi. Bila layar seperti itu dilihat melalui kacamata hitam berlensa polarisasi sambil kepala dimiringkan, layar bisa tampak meredup atau gelap. Ini hukum Malus dalam kehidupan sehari-hari.',
        'Fotografer juga memakai filter polarisasi yang bisa diputar untuk mengatur seberapa banyak cahaya terpolarisasi yang masuk ke kamera.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Polarisator di simulasi ideal: tanpa rugi, meneruskan seluruh komponen getar sejajar sumbu dan membuang tepat seluruh komponen tegak lurus. Polarisator nyata juga menyerap sebagian cahaya pada arah sumbunya, sehingga yang lewat sedikit kurang dari separuh.',
        'Panah pada berkas menunjukkan arah getar medan listrik, dan panjangnya sebanding dengan amplitudo. Batang menunjukkan intensitas sebagai persen dari intensitas cahaya datang I₀.',
        'Garis di gambar hanya penanda arah sumbu; pada polarisator kawat nyata, kawatnya justru tegak lurus sumbu transmisi.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (θ = 45°), berapa persen I₀ yang sampai ke detektor?',
    'Setel θ = 30°. Berapa cos²θ dan berapa intensitas akhirnya?',
    'Pada sudut berapa penganalisis menghalangi semua cahaya?',
    'Setel θ = 0°. Mengapa intensitas akhirnya 50,0 %, bukan 100 %?',
    'Cari sudut yang membuat intensitas akhir 12,5 % dari I₀.',
    'Bandingkan penurunan intensitas dari 0° ke 30° dengan dari 30° ke 60°. Mana yang lebih besar?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'steps',
  scene: () => import('./scenes/three'),
  sliders: [
    { id: 'total', label: 'Sudut polarisator terakhir (Θ)', kind: 'range', unit: '°', min: 30, max: 90, step: 10, default: 90 },
    { id: 'steps', label: 'Jumlah penyela (N)', kind: 'range', unit: '', min: 0, max: 10, step: 1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Dua polarisator bersilang',
      body: [
        'Polarisator pertama dipasang pada 0° dan polarisator terakhir pada sudut Θ. Bila Θ = 90° dan tidak ada apa-apa di antaranya, kedua polarisator bersilang: cahaya yang lolos dari polarisator pertama bergetar tegak lurus sumbu polarisator terakhir, sehingga tidak ada cahaya yang lewat.',
      ],
      formulas: ['I = ½ I<sub>0</sub> cos²90° = 0'],
    },
    {
      heading: 'Penyela membuat cahaya lewat lagi',
      body: [
        'Anehnya, menyisipkan polarisator ketiga di antara dua polarisator bersilang justru membuat cahaya lewat lagi. Penyela tidak menambah cahaya. Penyela meneruskan komponen getar sepanjang sumbunya, sehingga arah getar cahaya berputar. Arah getar yang baru ini punya komponen sepanjang sumbu polarisator terakhir.',
      ],
      steps: [
        { text: 'Θ = 90° dan satu penyela pada 45° (N = 1). Setelah polarisator pertama: 50,0 % dari I₀.' },
        { text: 'Setelah penyela:', formula: '50,0 % × cos²45° = 50,0 % × 0,500 = 25,0 %' },
        { text: 'Setelah polarisator terakhir:', formula: '25,0 % × cos²45° = 12,5 % dari I<sub>0</sub>' },
      ],
    },
    {
      heading: 'Rumus umum',
      body: [
        'Dengan N penyela yang jarak sudutnya sama, ada N + 1 langkah sudut yang masing-masing sebesar Θ / (N + 1). Setiap langkah mengalikan intensitas dengan cos² dari sudut langkah itu.',
      ],
      formulas: ['I<sub>akhir</sub> = ½ I<sub>0</sub> [cos²(Θ / (N + 1))]<sup>N+1</sup> = ½ I<sub>0</sub> cos<sup>2(N+1)</sup>(Θ / (N + 1))'],
      steps: [
        { text: 'Θ = 90°, N = 2: langkahnya 30° dan cos²30° = 0,750.', formula: 'I<sub>akhir</sub> = ½ × 0,750³ = 21,1 % dari I<sub>0</sub>' },
        { text: 'Θ = 90°, N = 3: langkahnya 22,5°, intensitas akhir 26,5 % dari I₀.' },
        { text: 'Θ = 90°, N = 10: langkahnya 8,2°, intensitas akhir 39,9 % dari I₀.' },
        { text: 'Makin banyak penyela, makin dekat intensitas akhir ke 50 %. Dengan sangat banyak polarisator ideal, arah getar cahaya bisa diputar 90° hampir tanpa kehilangan cahaya.' },
      ],
    },
    {
      heading: 'Sudut akhir yang lebih kecil',
      body: [
        'Bila Θ lebih kecil, setiap langkah sudutnya juga lebih kecil, jadi lebih banyak cahaya yang lewat.',
      ],
      steps: [
        { text: 'Θ = 30°, N = 0: hukum Malus biasa, ½ × cos²30° = 37,5 % dari I₀.' },
        { text: 'Θ = 60°, N = 0: ½ × cos²60° = 12,5 % dari I₀.' },
        { text: 'Θ = 60°, N = 1: dua langkah 30°, ½ × 0,750² = 28,1 % dari I₀, yaitu 2,25 kali hasil tanpa penyela.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Semua polarisator dianggap ideal (tanpa rugi). Pada polarisator nyata setiap lembar juga menyerap sebagian cahaya pada arah sumbunya, sehingga menambah banyak sekali penyela pada akhirnya justru mengurangi cahaya.',
        'Sudut setiap polarisator diukur dari polarisator pertama. Bila ada lebih dari tujuh polarisator, gambar hanya menuliskan sudut polarisator pertama dan terakhir serta besar langkahnya.',
      ],
    },
  ],
  tryThis: [
    'Setel Θ = 90° dan N = 0. Berapa intensitas akhirnya?',
    'Tambahkan satu penyela (N = 1). Berapa intensitas setelah tiap polarisator?',
    'Dengan Θ = 90°, berapa intensitas akhir untuk N = 2 dan N = 3?',
    'Naikkan N sampai 10 dengan Θ = 90°. Berapa intensitas akhirnya, dan ke nilai berapa hasilnya mendekat bila N terus ditambah?',
    'Setel Θ = 60° lalu bandingkan N = 0 dengan N = 1. Berapa kali lipat intensitas akhirnya naik?',
    'Setel Θ = 30° dan N = 0. Apakah hasilnya sama dengan penganalisis 30° di tingkat Dasar?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/brewster'),
  sliders: [
    { id: 'incidence', label: 'Sudut datang (θ)', kind: 'range', unit: '°', min: 0, max: 85, step: 1, default: 56 },
    {
      id: 'index',
      label: 'Indeks bias bahan (n₂)',
      kind: 'choice',
      options: [
        { value: '1.33', label: '1,33 (air)' },
        { value: '1.50', label: '1,50 (kaca)' },
        { value: '2.42', label: '2,42 (intan)' },
      ],
      default: '1.50',
    },
  ],
  lesson: [
    {
      heading: 'Pantulan memolarisasi cahaya',
      body: [
        'Cahaya yang dipantulkan permukaan bening seperti air atau kaca ternyata sebagian terpolarisasi. Untuk melihatnya, getar cahaya diuraikan menjadi dua komponen.',
        'Bidang datang adalah bidang yang memuat sinar datang dan garis normal; di simulasi, bidang ini digambar sebagai lembar tegak tembus pandang. Komponen s bergetar tegak lurus bidang datang, jadi sejajar permukaan (di gambar berwarna jingga). Komponen p bergetar di dalam bidang datang (di gambar berupa garis biru melintang sinar).',
      ],
    },
    {
      heading: 'Reflektansi Fresnel',
      body: [
        'Reflektansi R adalah bagian intensitas yang dipantulkan. Persamaan Fresnel memberi reflektansi yang berbeda untuk komponen s dan p. Sudut bias θt didapat dari hukum Snellius. Untuk cahaya tak terpolarisasi, reflektansinya rata-rata keduanya.',
      ],
      formulas: [
        'n<sub>1</sub> sin θ = n<sub>2</sub> sin θ<sub>t</sub>',
        'R<sub>s</sub> = ((n<sub>1</sub> cos θ − n<sub>2</sub> cos θ<sub>t</sub>) / (n<sub>1</sub> cos θ + n<sub>2</sub> cos θ<sub>t</sub>))²',
        'R<sub>p</sub> = ((n<sub>2</sub> cos θ − n<sub>1</sub> cos θ<sub>t</sub>) / (n<sub>2</sub> cos θ + n<sub>1</sub> cos θ<sub>t</sub>))²',
        'R = (R<sub>s</sub> + R<sub>p</sub>) / 2',
      ],
      steps: [
        { text: 'Datang tegak lurus (θ = 0°) dari udara ke kaca n₂ = 1,50: kedua komponen sama.', formula: 'R<sub>s</sub> = R<sub>p</sub> = ((1,00 − 1,50) / (1,00 + 1,50))² = 0,0400 = 4,00 %' },
        { text: 'θ = 60° pada kaca: sudut bias 35,26°, Rs = 17,66 %, Rp = 0,18 %. Getar s dipantulkan jauh lebih kuat.' },
        { text: 'θ = 80° pada kaca: Rs = 53,86 % dan Rp = 23,68 %. Mendekati sudut datang menyusur, kedua reflektansi naik ke arah 100 %.' },
      ],
    },
    {
      heading: 'Sudut Brewster',
      body: [
        'Ada satu sudut datang ketika Rp tepat nol, yaitu ketika sinar pantul dan sinar bias saling tegak lurus (θ + θt = 90°). Pada sudut ini cahaya pantul hanya bergetar s, jadi terpolarisasi penuh. Sudut ini disebut sudut Brewster θB.',
        'Dengan θt = 90° − θ, hukum Snellius menjadi n₁ sin θ = n₂ cos θ, sehingga tan θB = n₂ / n₁.',
      ],
      formulas: ['tan θ<sub>B</sub> = n<sub>2</sub> / n<sub>1</sub>'],
      steps: [
        { text: 'Kaca dari udara:', formula: 'θ<sub>B</sub> = arctan(1,50 / 1,00) = 56,31°,   θ<sub>t</sub> = 33,69°' },
        { text: 'Pada sudut itu Rs = 14,79 % dan Rp = 0, jadi cahaya tak terpolarisasi dipantulkan 7,40 % dan seluruhnya bergetar s.' },
        { text: 'Penggeser sudut hanya berupa bilangan bulat. Pada 56°, layar menunjukkan Rs = 14,58 % dan Rp < 0,01 %: kecil, tetapi tidak persis nol. Jumlah sudutnya 89,55°, hampir 90°.' },
        { text: 'Untuk air (n₂ = 1,33) θB = 53,06°, dan untuk intan (n₂ = 2,42) θB = 67,55°.' },
      ],
    },
    {
      heading: 'Penerapan',
      body: [
        'Silau dari permukaan mendatar seperti air atau jalan basah banyak mengandung getar s, yang arahnya mendatar. Kacamata hitam berlensa polarisasi memakai sumbu transmisi tegak, sehingga banyak cahaya silau itu tertahan. Fotografer memakai filter polarisasi dengan prinsip yang sama untuk mengurangi pantulan di kaca atau air.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Simulasi memakai permukaan rata dan bahan bening tanpa serapan, dengan cahaya datang dari udara (n₁ = 1,00). Karena cahaya masuk ke bahan yang lebih rapat, selalu ada sinar bias dan pantulan total tidak pernah terjadi.',
        'Indeks bias 1,33 (air), 1,50 (kaca), dan 2,42 (intan) adalah nilai buku teks yang dibulatkan; nilai sebenarnya sedikit bergantung pada warna cahaya dan jenis bahan. Ketebalan sinar pantul dan sinar bias di gambar mengikuti reflektansi, sedangkan ukuran titik dan garis pada tiap sinar menunjukkan perbandingan amplitudo s dan p pada sinar itu saja.',
      ],
    },
  ],
  tryThis: [
    'Setel n₂ = 1,50 dan θ = 0°. Berapa Rs dan Rp? Apakah cahaya pantulnya terpolarisasi?',
    'Dengan n₂ = 1,50, cari sudut datang bilangan bulat yang membuat Rp paling kecil. Berapa sudut biasnya dan berapa jumlah kedua sudut?',
    'Berapa sudut Brewster untuk air (1,33) dan intan (2,42)?',
    'Setel n₂ = 1,50 dan θ = 80°. Berapa Rs dan Rp?',
    'Bandingkan pantulan pada θ = 0° untuk air, kaca, dan intan. Bahan mana yang memantulkan paling banyak?',
    'Mengapa di simulasi ini tidak pernah terjadi pantulan total?',
  ],
};

const manifest: ModuleManifest = {
  id: 'polarization',
  title: 'Polarisasi Cahaya dan Sudut Brewster',
  summary:
    'Cahaya tak terpolarisasi melewati polarisator dan hukum Malus, rantai polarisator dengan penyela yang membuat cahaya lewat lagi, serta pantulan yang memolarisasi cahaya pada sudut Brewster.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
