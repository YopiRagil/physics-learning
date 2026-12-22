import type { LevelConfig, ModuleManifest } from '@/core/types';

// Rotation module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Rigid bodies about a fixed axis through the centre (rod: centre, perpendicular
// to its length), uniform gravity g = 9.80665 m/s², a weightless seesaw plank, a constant torque, and rolling without
// slipping (or sliding without friction) on a straight incline.
const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/seesaw'),
  sliders: [
    { id: 'm1', label: 'Massa beban kiri (m₁)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 4 },
    { id: 'd1', label: 'Jarak beban kiri dari tumpuan (d₁)', kind: 'range', unit: 'm', min: 0.5, max: 2.5, step: 0.25, default: 1.5 },
    { id: 'm2', label: 'Massa beban kanan (m₂)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 3 },
    { id: 'd2', label: 'Jarak beban kanan dari tumpuan (d₂)', kind: 'range', unit: 'm', min: 0.5, max: 2.5, step: 0.25, default: 2 },
  ],
  lesson: [
    {
      heading: 'Torsi: ukuran kecenderungan memutar',
      body: [
        'Gaya biasa mendorong atau menarik benda lurus. Untuk memutar benda terhadap suatu sumbu, misalnya pintu terhadap engselnya atau papan jungkat-jungkit terhadap tumpuannya, yang menentukan bukan hanya besar gaya, tetapi juga seberapa jauh gaya itu bekerja dari sumbu dan ke arah mana gaya itu mendorong. Ukuran kecenderungan memutar ini disebut torsi (τ), satuannya newton meter (N·m).',
        'Dalam rumusnya, r adalah jarak dari sumbu ke titik tempat gaya bekerja, dan θ adalah sudut antara arah gaya dan garis lurus dari sumbu ke titik itu. Gaya yang tegak lurus (θ = 90°, sin θ = 1) paling efektif memutar; gaya yang searah garis itu (θ = 0°) tidak memutar sama sekali.',
      ],
      formulas: ['τ = F · r · sin θ'],
    },
    {
      heading: 'Torsi tidak hanya bergantung pada besar gaya',
      body: [
        'Dua dorongan dengan gaya yang sama bisa menghasilkan torsi yang sangat berbeda. Itulah sebabnya pintu terasa berat didorong di dekat engsel, dan ringan didorong di dekat gagangnya.',
      ],
      steps: [
        { text: 'Gaya F = 20 N mendorong tegak lurus pada jarak r = 0,5 m dari sumbu:', formula: 'τ = 20 × 0,5 × sin 90° = 10 N·m' },
        { text: 'Gaya dan jarak sama, tetapi arah dorongannya miring 30° terhadap garis dari sumbu: torsinya tinggal setengah.', formula: 'τ = 20 × 0,5 × sin 30° = 5 N·m' },
        { text: 'Gaya dan arah semula (tegak lurus), tetapi dorongan dipindah ke r = 1,0 m: torsinya dua kali lipat.', formula: 'τ = 20 × 1,0 × sin 90° = 20 N·m' },
      ],
    },
    {
      heading: 'Torsi pada jungkat-jungkit',
      body: [
        'Pada papan yang mendatar, gaya berat sebuah beban (w = m g) bekerja ke bawah, tegak lurus papan, jadi sin θ = 1 dan torsinya cukup τ = m g d, dengan d jarak beban ke tumpuan. Beban di sisi kiri cenderung memutar papan berlawanan arah jarum jam (sisi kiri turun), beban di sisi kanan searah jarum jam (sisi kanan turun).',
        'Sisi dengan torsi lebih besar menang: papan miring ke sisi itu. Bila kedua torsi sama besar, papan seimbang dan tidak berputar.',
      ],
      formulas: ['τ = m · g · d,  g = 9,80665 m/s²'],
      steps: [
        { text: 'Pengaturan awal simulasi: kiri 4 kg di 1,5 m, kanan 3 kg di 2,0 m.', formula: 'τ₁ = 4 × 9,80665 × 1,5 = 58,84 N·m,  τ₂ = 3 × 9,80665 × 2,0 = 58,84 N·m' },
        { text: 'Kedua torsi sama, jadi papan seimbang, meskipun beban kiri lebih berat. Beban kanan lebih ringan tetapi letaknya lebih jauh.' },
      ],
    },
    {
      heading: 'Syarat seimbang',
      body: [
        'Papan seimbang bila torsi yang memutar ke satu arah sama dengan torsi yang memutar ke arah sebaliknya. Karena percepatan gravitasi g sama untuk kedua beban, g saling meniadakan dan syaratnya cukup ditulis dengan massa dan jarak.',
      ],
      formulas: ['τ₁ = τ₂', 'm₁ d₁ = m₂ d₂', 'd₂ = m₁ d₁ / m₂'],
      steps: [
        { text: 'Naikkan massa kanan menjadi 5 kg, jarak kanan tetap 2,0 m:', formula: 'τ₂ = 5 × 9,80665 × 2,0 = 98,07 N·m, lebih besar dari τ₁ = 58,84 N·m, sehingga sisi kanan turun' },
        { text: 'Agar seimbang lagi, beban kanan 5 kg harus digeser mendekat ke tumpuan (penggeser berlangkah 0,25 m, jadi jarak tepat ini ada di antara dua posisi; kotak putus-putus di layar menunjukkannya):', formula: 'd₂ = (4 × 1,5) / 5 = 1,2 m' },
        { text: 'Periksa: pada jarak itu torsinya sama dengan sisi kiri.', formula: 'τ₂ = 5 × 9,80665 × 1,2 = 58,84 N·m' },
      ],
    },
    {
      heading: 'Beban ringan bisa mengalahkan beban berat',
      body: [
        'Berat saja tidak menentukan siapa yang turun. Letak beban sama pentingnya.',
      ],
      steps: [
        { text: 'Kiri 2 kg di 1,0 m dan kanan 1 kg di 2,5 m (ujung papan):', formula: 'τ₁ = 2 × 9,80665 × 1,0 = 19,61 N·m,  τ₂ = 1 × 9,80665 × 2,5 = 24,52 N·m' },
        { text: 'Beban 1 kg yang jauh dari tumpuan memutar papan lebih kuat daripada beban 2 kg yang dekat, sehingga sisi kanan turun. Inilah cara kerja tuas.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Ukuran kotak menunjukkan massa, dan garis berwarna di lantai menunjukkan jarak beban dari tumpuan (jarak diukur sepanjang papan, yang panjang tiap sisinya 2,5 m). Panah kuning adalah gaya berat; makin besar massa, makin panjang panahnya. Kotak putus-putus menunjukkan letak beban kanan agar papan seimbang; bila letaknya di luar papan, tulisan di bawah gambar memberi tahu.',
        'Papan dianggap tidak bermassa (atau seragam dengan tumpuan tepat di tengahnya, sehingga beratnya sendiri tidak menghasilkan torsi), dan perhitungan memakai papan yang mendatar. Tekan Mulai untuk melepas papan dari keadaan datar. Selisih torsi memutar papan makin cepat sampai ujungnya menyentuh lantai; makin besar selisihnya dibandingkan kelembaman kedua beban, makin cepat papan jatuh. Tulisan di atas papan memberi tahu berapa kali gerak itu diperlambat atau dipercepat. Papan yang seimbang tidak berputar sendiri: di layar ia hanya bergoyang karena disentuh pelan. Geser gambar untuk melihatnya dari arah lain.',
      ],
    },
  ],
  tryThis: [
    'Pakai pengaturan awal. Mengapa papan seimbang padahal beban kiri lebih berat? Hitung τ₁ dan τ₂ dan bandingkan dengan angka di layar.',
    'Naikkan massa kanan dari 3 kg menjadi 5 kg tanpa mengubah yang lain. Sisi mana yang turun? Berapa jarak d₂ yang membuat seimbang kembali, dan cocokkah dengan m₁ d₁ / m₂? (Penggeser berlangkah 0,25 m, jadi jarak tepatnya ada di antara dua posisi penggeser; kotak putus-putus menunjukkannya.)',
    'Atur kiri 2 kg di 1,0 m dan kanan 1 kg di 2,5 m. Beban yang lebih ringan menang. Mengapa?',
    'Letakkan kedua beban pada jarak yang sama dari tumpuan. Sekarang massa saja yang menentukan: sisi mana yang turun? Apa yang terjadi bila massanya juga sama?',
    'Atur kiri 10 kg di 2,5 m dan kanan 3 kg. Berapa jarak yang dibutuhkan agar seimbang? Apa yang dikatakan layar, dan apa yang bisa kamu ubah supaya seimbang?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spin'),
  sliders: [
    {
      id: 'shape',
      label: 'Bentuk benda',
      kind: 'choice',
      options: [
        { value: 'cincin', label: 'Cincin' },
        { value: 'silinder', label: 'Silinder pejal' },
        { value: 'bola', label: 'Bola pejal' },
        { value: 'batang', label: 'Batang tipis' },
      ],
      default: 'silinder',
    },
    { id: 'mass', label: 'Massa (m)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 4 },
    { id: 'radius', label: 'Jari-jari (R)', kind: 'range', unit: 'm', min: 0.1, max: 0.5, step: 0.05, default: 0.3 },
    { id: 'torque', label: 'Torsi (τ)', kind: 'range', unit: 'N·m', min: 0.5, max: 10, step: 0.5, default: 2 },
  ],
  lesson: [
    {
      heading: 'Dari F = m a ke τ = I α',
      body: [
        'Pada gerak lurus, gaya total menghasilkan percepatan: F = m a, dan massa m adalah ukuran kemalasan benda untuk berubah geraknya. Pada gerak putar, torsi total menghasilkan percepatan sudut α (satuan rad/s²), dan ukuran kemalasan benda untuk berputar disebut momen inersia I (satuan kg·m²).',
        'Hampir semua besaran gerak lurus punya padanan putar. Padanan ini yang akan membuat rumus-rumus di bawah terasa tidak asing:',
      ],
      formulas: ['F = m a   ↔   τ = I α', 'v = a t   ↔   ω = α t', 'x = ½ a t²   ↔   θ = ½ α t²', 'p = m v   ↔   L = I ω', 'E<sub>k</sub> = ½ m v²   ↔   E<sub>k</sub> = ½ I ω²'],
    },
    {
      heading: 'Momen inersia: massa dan letaknya',
      body: [
        'Momen inersia bergantung pada massa dan pada seberapa jauh massa itu dari sumbu putar: I = Σ m r², jumlah dari tiap potongan massa dikali kuadrat jaraknya ke sumbu. Massa yang jauh dari sumbu menyumbang jauh lebih banyak (jaraknya dikuadratkan) daripada massa dekat sumbu. Untuk bentuk sederhana, hasil penjumlahannya sudah dikenal dan ditulis I = k m R² dengan faktor k yang bergantung pada bentuk:',
        'Cincin (semua massa di tepi): k = 1. Silinder atau cakram pejal: k = 1/2. Bola pejal: k = 2/5. Batang tipis yang diputar pada pusatnya, tegak lurus panjangnya: I = (1/12) m L² = (1/3) m R² dengan R setengah panjang batang, jadi k = 1/3. Sumbu putar semuanya melewati pusat benda.',
      ],
      formulas: ['I = k · m · R²', 'cincin k = 1,  silinder k = 1/2,  bola k = 2/5,  batang k = 1/3'],
      steps: [
        { text: 'Massa m = 4 kg dan R = 0,3 m untuk keempat bentuk (m R² = 0,36 kg·m²):', formula: 'I<sub>cincin</sub> = 0,360,  I<sub>silinder</sub> = 0,180,  I<sub>bola</sub> = 0,144,  I<sub>batang</sub> = 0,120 kg·m²' },
        { text: 'Dengan torsi sama τ = 2 N·m, percepatan sudutnya α = τ / I:', formula: 'α<sub>cincin</sub> = 5,56,  α<sub>silinder</sub> = 11,11,  α<sub>bola</sub> = 13,89,  α<sub>batang</sub> = 16,67 rad/s²' },
        { text: 'Massa dan jari-jari sama, torsi sama, tetapi benda yang massanya terkumpul di tepi (cincin) paling sulit dipercepat dan batang paling mudah.' },
      ],
    },
    {
      heading: 'Pengaruh massa dan jari-jari',
      body: [
        'Karena I = k m R², massa dua kali lebih besar membuat I dua kali lebih besar, tetapi jari-jari dua kali lebih besar membuat I empat kali lebih besar. Jari-jari lebih berpengaruh daripada massa.',
      ],
      steps: [
        { text: 'Silinder 4 kg, R = 0,3 m: I = 0,5 × 4 × 0,3² = 0,18 kg·m². Gandakan R menjadi 0,6 m:', formula: 'I = 0,5 × 4 × 0,6² = 0,72 kg·m² (4 kali lipat)' },
        { text: 'Gandakan massa menjadi 8 kg dengan R tetap 0,3 m:', formula: 'I = 0,5 × 8 × 0,3² = 0,36 kg·m² (2 kali lipat)' },
      ],
    },
    {
      heading: 'Momen inersia bukan sifat benda saja',
      body: [
        'Momen inersia selalu bergantung pada sumbu putarnya, bukan hanya pada bendanya. Benda yang sama punya I berbeda bila diputar pada sumbu yang berbeda. Contohnya batang yang sama dengan massa m dan panjang L: diputar di pusatnya I = (1/12) m L², diputar di salah satu ujungnya I = (1/3) m L², empat kali lebih besar, sebab lebih banyak massa yang jauh dari sumbu.',
        'Hubungan ini bagian dari teorema sumbu sejajar, I = I<sub>pusat</sub> + m h², dengan h jarak antara kedua sumbu sejajar. Simulasi ini hanya memakai sumbu yang melewati pusat benda, jadi teorema itu cukup disebut sekilas.',
      ],
      steps: [
        { text: 'Batang 4 kg, R = 0,3 m, jadi panjangnya L = 0,6 m. Diputar di pusat:', formula: 'I = (1/12) × 4 × 0,6² = 0,12 kg·m²' },
        { text: 'Batang yang sama diputar di ujungnya:', formula: 'I = (1/3) × 4 × 0,6² = 0,48 kg·m² (4 kali lipat)' },
      ],
    },
    {
      heading: 'Dipercepat dari diam oleh torsi tetap',
      body: [
        'Bila benda diam diberi torsi tetap, percepatan sudutnya α = τ / I tetap, sehingga persamaannya persis seperti gerak lurus dipercepat beraturan. Sudut diukur dalam radian: satu putaran penuh = 2π rad = 6,283 rad.',
      ],
      formulas: ['α = τ / I', 'ω = α t', 'θ = ½ α t²'],
      steps: [
        { text: 'Pengaturan awal: silinder pejal, 4 kg, R = 0,3 m, τ = 2 N·m, jadi I = 0,18 kg·m² dan', formula: 'α = 2 / 0,18 = 11,11 rad/s²' },
        { text: 'Setelah t = 2 s:', formula: 'ω = 11,11 × 2 = 22,22 rad/s,  θ = ½ × 11,11 × 2² = 22,22 rad = 3,54 putaran' },
        { text: 'Dalam putaran per menit (rpm), 22,22 rad/s sama dengan 22,22 × 60 / 2π = 212 rpm.' },
        { text: 'Torsi itu setara dengan mendorong tepi cakram dengan gaya singgung F = τ / R:', formula: 'F = 2 / 0,3 = 6,67 N' },
      ],
    },
    {
      heading: 'Momentum sudut dan energi kinetik rotasi',
      body: [
        'Padanan momentum untuk gerak putar adalah momentum sudut L = I ω (kg·m²/s). Hukum kedua Newton untuk rotasi dapat ditulis τ = ΔL / Δt: torsi total sama dengan laju perubahan momentum sudut. Benda yang berputar juga menyimpan energi kinetik rotasi.',
        'Kerja yang dilakukan torsi tetap adalah W = τ θ (padanan W = F s). Menurut teorema kerja-energi, kerja itu menjadi energi kinetik rotasi benda yang mulai dari diam, sehingga Ek = ½ I ω² dan τ θ selalu bernilai sama.',
      ],
      formulas: ['L = I ω', 'τ = ΔL / Δt', 'E<sub>k</sub> = ½ I ω²', 'W = τ θ = E<sub>k</sub>'],
      steps: [
        { text: 'Data di atas pada t = 2 s (I = 0,18 kg·m², ω = 22,22 rad/s):', formula: 'L = 0,18 × 22,22 = 4,00 kg·m²/s' },
        { text: 'Periksa hukum kedua Newton untuk rotasi: ΔL / Δt = 4,00 / 2 = 2,00 N·m, sama dengan τ.' },
        { text: 'Energi kinetik rotasi:', formula: 'E<sub>k</sub> = ½ × 0,18 × 22,22² = 44,44 J' },
        { text: 'Kerja torsi:', formula: 'τ θ = 2 × 22,22 = 44,44 J (sama dengan E<sub>k</sub>)' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Benda digambar dari arah sumbunya (cincin, silinder, atau bola tampak sebagai lingkaran, batang tampak sebagai garis lurus). Titik dan garis terang pada benda menunjukkan sudutnya; garis putus-putus adalah arah awal. Panah melengkung menunjukkan arah putaran, dan jejak redup di belakang titik muncul bila putarannya cepat supaya gerakannya mudah diikuti. Gambar hanya bergantung pada sudut modulo satu putaran, jadi tetap benar berapa pun banyaknya putaran.',
        'Simulasi berjalan sampai benda berputar 5 kali. Bila waktu sebenarnya terlalu pendek atau panjang, waktu pada layar diperlambat atau dipercepat (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Untuk batang, R adalah setengah panjang batang. Gesekan dan hambatan udara diabaikan; torsinya dianggap tetap.',
      ],
    },
  ],
  tryThis: [
    'Pakai pengaturan awal dan tekan Mulai. Bandingkan Ek dengan kerja torsi τθ di akhir. Samakah, dan apakah itu kebetulan?',
    'Pilih keempat bentuk dengan massa, jari-jari, dan torsi yang sama. Urutkan dari I terkecil ke terbesar. Bentuk mana yang paling cepat mencapai 5 putaran, dan mengapa?',
    'Gandakan jari-jari dari 0,2 menjadi 0,4 m. I menjadi berapa kali? Lalu gandakan massanya dari 2 menjadi 4 kg. Mana yang lebih berpengaruh?',
    'Gandakan torsi dari 2 menjadi 4 N·m. Apa yang terjadi pada α? Pada ω di akhir (setelah 5 putaran)? Mengapa ω akhir naik √2 kali, bukan 2 kali?',
    'Hentikan simulasi (Jeda) di tengah putaran dan hitung L = I ω sendiri dari angka di layar. Cocokkah dengan L di layar? Apakah L naik secara linear terhadap waktu, mengapa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rolling'),
  sliders: [
    { id: 'angle', label: 'Sudut bidang miring (θ)', kind: 'range', unit: '°', min: 5, max: 40, step: 1, default: 20 },
    { id: 'length', label: 'Panjang bidang (L)', kind: 'range', unit: 'm', min: 1, max: 5, step: 0.5, default: 3 },
    { id: 'radius', label: 'Jari-jari benda (r), hanya ukuran gambar', kind: 'range', unit: 'm', min: 0.05, max: 0.3, step: 0.05, default: 0.15 },
  ],
  lesson: [
    {
      heading: 'Menggelinding tanpa selip',
      body: [
        'Benda bulat yang menggelinding bergerak lurus (pusatnya berpindah) sambil berputar. Bila ia menggelinding tanpa selip, titik yang menyentuh bidang diam sesaat terhadap bidang itu, dan jarak yang ditempuh pusat sama dengan panjang busur yang digulirkan: s = R θ. Jadi kecepatan, dan percepatan lurus pusatnya, terkait langsung dengan gerak putarnya.',
        'Energi kinetik totalnya adalah energi gerak lurus pusat ditambah energi putar. Dengan I = k M R² dan ω = v / R, energi putar menjadi ½ I ω² = ½ k M v², jadi',
      ],
      formulas: ['v = ω R,  a = α R', 'E<sub>k</sub> = ½ M v² + ½ I ω² = ½ M v² (1 + k)'],
    },
    {
      heading: 'Penurunan 1: lewat kekekalan energi',
      body: [
        'Benda dilepas dari diam di puncak bidang miring dengan sudut θ dan panjang L, jadi turun setinggi h = L sin θ. Karena menggelinding tanpa selip (gesekan statis tidak membuang energi, lihat di bawah), energi mekanik kekal: energi potensial yang hilang menjadi energi kinetik lurus dan putar.',
      ],
      formulas: ['M g h = ½ M v² (1 + k)'],
      steps: [
        { text: 'Massa M tercoret di kedua ruas, dan R bahkan tidak pernah muncul:', formula: 'v² = 2 g L sin θ / (1 + k)' },
        { text: 'Dari gerak lurus dipercepat beraturan dari diam, v² = 2 a L. Dengan membandingkan keduanya:', formula: 'a = g sin θ / (1 + k)' },
      ],
    },
    {
      heading: 'Penurunan 2: lewat gaya dan torsi',
      body: [
        'Cara kedua tidak memakai energi, melainkan hukum Newton untuk gerak lurus dan untuk rotasi pusat massa. Gaya yang bekerja: berat M g (komponen sepanjang bidang M g sin θ ke bawah), gaya normal, dan gesekan statis f sepanjang bidang ke atas. Gesekan statis inilah yang membuat benda berputar, sebab satu-satunya gaya yang punya torsi terhadap pusat benda.',
      ],
      steps: [
        { text: 'Gerak lurus sepanjang bidang:', formula: 'M g sin θ − f = M a' },
        { text: 'Rotasi terhadap pusat (hanya f yang punya torsi; lengannya R) dengan α = a / R:', formula: 'f R = I α = k M R² · (a / R)   ⟹   f = k M a' },
        { text: 'Masukkan f ke persamaan pertama:', formula: 'M g sin θ − k M a = M a   ⟹   a = g sin θ / (1 + k)' },
        { text: 'Hasilnya sama dengan penurunan lewat energi. Gesekan yang dibutuhkan:', formula: 'f = k M g sin θ / (1 + k)' },
      ],
    },
    {
      heading: 'Mengapa massa dan jari-jari tidak berpengaruh',
      body: [
        'Pada kedua penurunan, M tercoret karena gaya berat dan inersia sama-sama sebanding dengan massa. Jari-jari R juga tercoret karena momen inersia berupa k M R² dan torsi gesekan berupa f R, sehingga R² dalam I habis dibagi oleh R dari lengan torsi f R dan R dari α = a / R. Yang tersisa hanya k, yaitu bentuk, dan sudut bidang.',
        'Akibatnya, silinder 1 kg dan silinder 10 kg, atau silinder besar dan kecil, tiba di dasar bersamaan. Urutan keempat benda juga sama di setiap sudut bidang: benda dengan k terkecil paling cepat.',
      ],
    },
    {
      heading: 'Contoh hitungan: θ = 20°, L = 3 m',
      body: [
        'Pengaturan awal simulasi: g sin 20° = 9,80665 × 0,34202 = 3,354 m/s². Tinggi turunnya h = 3 × sin 20° = 1,026 m. Waktu t = √(2 L / a) dan kecepatan di dasar v = a t.',
      ],
      steps: [
        { text: 'Meluncur tanpa gesekan (k = 0):', formula: 'a = 3,35 m/s²,  t = 1,34 s,  v = 4,49 m/s' },
        { text: 'Bola pejal (k = 2/5):', formula: 'a = 3,354 / 1,4 = 2,40 m/s²,  t = 1,58 s,  v = 3,79 m/s' },
        { text: 'Silinder pejal (k = 1/2):', formula: 'a = 3,354 / 1,5 = 2,24 m/s²,  t = 1,64 s,  v = 3,66 m/s' },
        { text: 'Cincin (k = 1):', formula: 'a = 3,354 / 2 = 1,68 m/s²,  t = 1,89 s,  v = 3,17 m/s' },
        { text: 'Periksa lewat energi untuk bola: g h = 9,80665 × 1,026 = 10,06 J/kg, dan ½ v² (1 + k) = ½ × 3,791² × 1,4 = 10,06 J/kg. Sama.' },
      ],
    },
    {
      heading: 'Meluncur dan menggelinding',
      body: [
        'Benda yang meluncur tanpa gesekan tidak berputar, jadi seluruh energi potensialnya menjadi energi gerak lurus dan ia selalu paling cepat. Benda yang menggelinding menyimpan sebagian energinya sebagai energi putar, sebesar k / (1 + k) dari energi kinetik totalnya: bola 2/7 (28,6%), silinder 1/3 (33,3%), cincin 1/2 (50%). Makin banyak energi yang tersimpan sebagai putaran, makin lambat gerak lurusnya.',
        'Apakah gesekan pada benda yang menggelinding membuang energi? Tidak, selama tidak ada selip. Gesekan statis bekerja pada titik kontak yang diam sesaat, jadi tidak melakukan kerja. Ia memang memperlambat gerak lurus pusat benda, tetapi sekaligus memberi torsi yang menambah energi putar dengan jumlah yang sama persis. Total energi mekanik tetap. Energi hanya terbuang bila benda selip, karena gesekan geser mengubahnya menjadi panas.',
      ],
    },
    {
      heading: 'Gesekan minimum agar tidak selip',
      body: [
        'Gesekan statis hanya bisa sebesar yang dibutuhkan, paling besar μ N dengan N = M g cos θ. Agar menggelinding tanpa selip, gesekan yang dibutuhkan f tidak boleh melebihi nilai itu.',
      ],
      formulas: ['f ≤ μ N', 'μ ≥ f / (M g cos θ) = tan θ · k / (1 + k)'],
      steps: [
        { text: 'Dengan θ = 20°, tan 20° = 0,364:', formula: 'μ<sub>bola</sub> = 0,364 × 0,4/1,4 = 0,104,  μ<sub>silinder</sub> = 0,364 × 0,5/1,5 = 0,121,  μ<sub>cincin</sub> = 0,364 × 1/2 = 0,182' },
        { text: 'Makin curam bidangnya, makin besar gesekan yang dibutuhkan. Bila μ sebenarnya lebih kecil dari nilai ini, benda selip dan rumus a = g sin θ / (1 + k) tidak berlaku. Benda yang meluncur tanpa gesekan tidak butuh gesekan (k = 0).' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Keempat benda dilepas bersamaan dari diam. Tiap lajur adalah jarak sepanjang bidang dari start sampai finis (L); gambar kecil di kiri atas menunjukkan sudut bidangnya. Benda yang menggelinding berputar sebesar jarak dibagi jari-jari (θ = s / r); pada gambar, kondisi ini dijaga dalam skala gambar supaya benda tampak tidak selip, dan jejak redup muncul bila putarannya cepat. Jari-jari r di penggeser hanya mengubah ukuran gambar: hasil waktu dan kecepatan tidak bergantung padanya. Benda yang meluncur digambar sebagai kotak yang tidak berputar.',
        'Setelah benda tiba, waktunya ditulis di ujung lajur dan urutannya muncul di bawah. Waktu pada layar diperlambat bila perlombaan terlalu cepat (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Benda dianggap padat dan seragam, bidang lurus dan kasar secukupnya untuk menahan selip, dan hambatan udara serta hambatan menggelinding diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Siapa yang tiba pertama dan terakhir? Cocokkah waktu di layar dengan t = √(2L/a)?',
    'Ubah jari-jari gambar dari 0,05 menjadi 0,30 m. Apa yang berubah pada gambar, dan apa yang tidak berubah pada waktu tiba? Mengapa?',
    'Ubah sudut dari 5° sampai 40°. Apakah urutan tiba berubah? Bagaimana dengan selisih waktu antara benda yang meluncur dan cincin?',
    'Perhatikan bola dan silinder: yang mana lebih cepat, dan apa yang membedakan I keduanya? Mengapa cincin, yang massanya terkumpul di tepi, paling lambat?',
    'Naikkan sudut ke 40° dan baca μ minimum untuk cincin. Apakah masuk akal bila benda di lantai kayu licin menggelinding tanpa selip di sudut itu? Apa yang terjadi bila gesekannya tidak cukup?',
  ],
};

const manifest: ModuleManifest = {
  id: 'rotation',
  title: 'Rotasi Benda Tegar',
  summary: 'Atur beban di jungkat-jungkit, putar benda dengan torsi, dan adu cincin, silinder, dan bola menuruni bidang miring.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
