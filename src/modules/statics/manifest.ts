import type { LevelConfig, ModuleManifest } from '@/core/types';

// Statics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. All bodies are rigid and at rest; g = 9.80665 m/s². Numbers in the lessons come from
// core/physics/statics.ts and match the screen (one decimal for forces and torques, three for the friction coefficient).
// Dasar is an animated 3D scene; Menengah and Lanjut are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/lever'),
  sliders: [
    { id: 'm1', label: 'Massa kiri (m₁)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 4 },
    { id: 'd1', label: 'Jarak kiri ke tumpu (d₁)', kind: 'range', unit: 'm', min: 0.5, max: 3, step: 0.5, default: 2 },
    { id: 'm2', label: 'Massa kanan (m₂)', kind: 'range', unit: 'kg', min: 1, max: 10, step: 1, default: 2 },
    { id: 'd2', label: 'Jarak kanan ke tumpu (d₂)', kind: 'range', unit: 'm', min: 0.5, max: 3, step: 0.5, default: 3 },
  ],
  lesson: [
    {
      heading: 'Benda yang diam',
      body: [
        'Statika mempelajari benda yang diam. Benda diam bila tidak bergeser dan tidak berputar. Supaya tidak bergeser, jumlah semua gaya pada benda harus nol. Supaya tidak berputar, jumlah semua torsi juga harus nol. Kedua syarat ini disebut syarat keseimbangan.',
        'Di simulasi ini sebuah jungkat-jungkit bertumpu di tengah. Beban m₁ diletakkan di kiri pada jarak d₁ dari titik tumpu, dan beban m₂ di kanan pada jarak d₂. Papan dianggap ringan sekali (massanya diabaikan) dan seimbang sendiri tanpa beban.',
      ],
    },
    {
      heading: 'Torsi: kemampuan gaya memutar',
      body: [
        'Gaya yang sama bisa memutar dengan kuat atau lemah, bergantung pada letaknya. Membuka pintu dengan mendorong dekat engsel terasa berat; mendorong di dekat gagang terasa ringan. Ukuran kemampuan gaya memutar disebut torsi (lambang τ).',
        'Torsi adalah gaya dikali lengan gaya, yaitu jarak tegak lurus dari titik putar ke garis kerja gaya. Gaya berat beban arahnya tegak ke bawah dan papan datar, jadi lengan gayanya adalah jarak mendatar beban ke titik tumpu, d. Satuannya newton meter (N·m).',
      ],
      formulas: ['τ = F × d', 'τ = m g d'],
    },
    {
      heading: 'Kapan jungkat-jungkit seimbang?',
      body: [
        'Beban kiri berusaha memutar papan turun ke kiri, beban kanan turun ke kanan. Papan seimbang bila kedua torsi sama besar. Bila tidak, papan berputar ke sisi dengan torsi lebih besar, walaupun massanya lebih kecil.',
        'Gaya pada titik tumpu menahan papan agar tidak jatuh, tetapi tidak memberi torsi karena lengan gayanya nol. Karena itu titik tumpu dipilih sebagai titik putar.',
      ],
      formulas: ['m<sub>1</sub> g d<sub>1</sub> = m<sub>2</sub> g d<sub>2</sub>', 'm<sub>1</sub> d<sub>1</sub> = m<sub>2</sub> d<sub>2</sub>', 'd<sub>2</sub> = m<sub>1</sub> d<sub>1</sub> / m<sub>2</sub>'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: m₁ = 4 kg pada d₁ = 2,0 m dan m₂ = 2 kg pada d₂ = 3,0 m. Simulasi memakai g = 9,80665 m/s² (nilai standar).'],
      steps: [
        { text: 'Torsi kiri:', formula: 'τ<sub>kiri</sub> = 4 × 9,80665 × 2,0 = 78,5 N·m' },
        { text: 'Torsi kanan:', formula: 'τ<sub>kanan</sub> = 2 × 9,80665 × 3,0 = 58,8 N·m' },
        { text: 'Torsi neto (kanan dikurangi kiri) bernilai negatif, jadi papan turun ke kiri:', formula: 'τ<sub>neto</sub> = 58,8 − 78,5 = −19,6 N·m' },
        { text: 'Jarak seimbang untuk m₂:', formula: 'd<sub>2</sub> = 4 × 2,0 / 2 = 4,00 m' },
        { text: 'Jarak 4,00 m lebih jauh dari batas penggeser (3,0 m), jadi m₂ = 2 kg tidak bisa mengimbangi. Ganti m₂ menjadi 4 kg: jarak seimbangnya 2,00 m, dan pada d₂ = 2,0 m kedua torsi sama, 78,5 N·m.' },
        { text: 'Dengan m₂ = 3 kg, jarak seimbangnya 2,67 m, tidak ada di penggeser (langkah 0,5 m). Pada d₂ = 2,5 m torsi kanan 73,5 N·m (turun ke kiri), pada d₂ = 3,0 m torsi kanan 88,3 N·m (turun ke kanan).' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panah kuning adalah gaya berat tiap beban; panjangnya sebanding massa. Garis tipis pada papan berjarak 0,5 m. Kotak hijau putus-putus menandai jarak seimbang untuk m₂ bila jarak itu tidak lebih dari 3,0 m.',
        'Tekan Mulai untuk melepas papan dari keadaan datar: torsi neto memutarnya sampai ujungnya menyentuh lantai. Papan yang seimbang hanya bergoyang karena disentuh pelan. Geser gambar untuk melihatnya dari arah lain. Torsi di layar dihitung saat papan datar. Bila papan miring, untuk beban titik yang dianggap tepat di papan, lengan gaya kedua beban berkurang dengan faktor yang sama, jadi sisi yang menang tidak berubah.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, sisi mana yang turun? Berapa torsi kiri dan kanan?',
    'Tetapkan m₁ = 4 kg dan d₁ = 2,0 m. Cari satu pasangan m₂ dan d₂ yang membuat papan seimbang. Berapa torsi masing-masing?',
    'Letakkan m₁ = 3 kg pada d₁ = 2,0 m dan m₂ = 2 kg. Di mana m₂ harus diletakkan agar seimbang?',
    'Buat beban kanan lebih ringan tetapi papan turun ke kanan. Apa yang harus kamu ubah?',
    'Pada m₁ = 10 kg dan d₁ = 3,0 m, berapa m₂ dan d₂ yang bisa mengimbanginya di penggeser? Mengapa hanya ada satu pilihan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'position',
  scene: () => import('./scenes/beam'),
  sliders: [
    { id: 'beamMass', label: 'Massa balok (M)', kind: 'range', unit: 'kg', min: 5, max: 50, step: 5, default: 20 },
    { id: 'loadMass', label: 'Massa beban (m)', kind: 'range', unit: 'kg', min: 0, max: 100, step: 5, default: 50 },
    { id: 'position', label: 'Posisi beban dari ujung kiri (x)', kind: 'range', unit: 'm', min: 0.5, max: 3.5, step: 0.25, default: 2 },
  ],
  lesson: [
    {
      heading: 'Balok di atas dua tumpuan',
      body: [
        'Sebuah balok seragam sepanjang 4 m diletakkan di atas dua tumpuan: tumpuan A berjarak 0,5 m dari ujung kiri dan tumpuan B berjarak 3,5 m. Sebuah beban bermassa m diletakkan di atas balok pada jarak x dari ujung kiri. Contohnya papan jembatan kecil di atas dua penyangga.',
        'Pertanyaannya: berapa gaya yang ditahan tiap tumpuan? Banyak orang mengira masing-masing setengah berat total. Itu hanya benar bila beban tepat di tengah.',
      ],
    },
    {
      heading: 'Gaya-gaya pada balok',
      body: [
        'Ada empat gaya. Berat balok Mg bekerja di titik tengahnya (pada 2,0 m), karena balok seragam. Berat beban mg bekerja di posisi beban x. Tumpuan A mendorong ke atas dengan gaya N₁, tumpuan B dengan gaya N₂.',
        'Balok diam, jadi kedua syarat keseimbangan berlaku: jumlah gaya nol dan jumlah torsi nol.',
      ],
      formulas: ['N<sub>1</sub> + N<sub>2</sub> = (M + m) g', 'Σ τ = 0'],
    },
    {
      heading: 'Pilih titik putar yang memudahkan',
      body: [
        'Untuk benda yang diam, jumlah torsi nol terhadap titik mana pun. Pilih titik yang menghilangkan satu gaya yang belum diketahui. Di sini dipilih tumpuan A: N₁ bekerja tepat di titik itu sehingga torsinya nol.',
      ],
      steps: [
        { text: 'Lengan gaya terhadap A: N₂ berjarak 3,5 − 0,5 = 3,0 m, berat balok berjarak 2,0 − 0,5 = 1,5 m, berat beban berjarak x − 0,5.' },
        { text: 'Torsi N₂ memutar ke satu arah, torsi kedua berat ke arah sebaliknya. Agar jumlahnya nol:', formula: 'N<sub>2</sub> × 3,0 = M g × 1,5 + m g × (x − 0,5)' },
        { text: 'Bagi dengan 3,0 m untuk mendapat N₂, lalu pakai syarat gaya untuk N₁:', formula: 'N<sub>1</sub> = (M + m) g − N<sub>2</sub>' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: M = 20 kg, m = 50 kg, x = 2,0 m. Berat balok 196,1 N dan berat beban 490,3 N.'],
      steps: [
        { text: 'Torsi terhadap A:', formula: 'N<sub>2</sub> × 3,0 = 196,1 × 1,5 + 490,3 × 1,5 = 1.029,7 N·m (dari nilai tak dibulatkan)' },
        { text: 'Gaya tumpuan B:', formula: 'N<sub>2</sub> = 1.029,7 / 3,0 = 343,2 N' },
        { text: 'Gaya tumpuan A:', formula: 'N<sub>1</sub> = 686,5 − 343,2 = 343,2 N (dari nilai tak dibulatkan)' },
        { text: 'Beban di tengah, jadi kedua tumpuan sama. Sekarang geser beban ke x = 3,0 m: N₂ = (294,2 + 490,3 × 2,5) / 3,0 = 506,7 N dan N₁ = 686,5 − 506,7 = 179,8 N. Jumlahnya tetap 686,5 N; hanya pembagiannya yang berubah.' },
        { text: 'Beban tepat di atas tumpuan B (x = 3,5 m): seluruh berat beban ditahan B. N₁ = 98,1 N (setengah berat balok) dan N₂ = 98,1 + 490,3 = 588,4 N.' },
        { text: 'Pada nilai terbesar (M = 50 kg, m = 100 kg, x = 3,5 m), layar menunjukkan N₁ = 245,2 N dan N₂ = 1.225,8 N.' },
      ],
    },
    {
      heading: 'Mengapa beban dibatasi di antara tumpuan',
      body: [
        'Tumpuan hanya bisa mendorong ke atas, tidak bisa menarik. Selama beban berada di antara kedua tumpuan, N₁ dan N₂ selalu positif. Bila beban diletakkan di luar tumpuan (misalnya di ujung balok yang menjorok), satu tumpuan bisa perlu menarik ke bawah; tanpa itu balok terangkat dan terguling. Karena itu penggeser posisi hanya dari 0,5 m sampai 3,5 m.',
        'Pada gambar, panah hijau adalah gaya tumpuan dan panah kuning adalah berat. Semua panah memakai skala yang sama, jadi panjangnya bisa dibandingkan.',
      ],
    },
  ],
  tryThis: [
    'Dengan beban di x = 2,0 m, apakah N₁ selalu sama dengan N₂, berapa pun massa balok dan beban? Mengapa?',
    'Geser beban dari 0,5 m ke 3,5 m. Bagaimana N₁ dan N₂ berubah? Apakah jumlahnya ikut berubah?',
    'Atur massa beban 0 kg. Berapa gaya tiap tumpuan untuk balok 20 kg?',
    'Pada M = 20 kg dan m = 50 kg, di posisi berapa N₂ sama dengan 506,7 N?',
    'Letakkan beban tepat di atas tumpuan A. Berapa gaya tumpuan B, dan berasal dari berat apa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'position',
  scene: () => import('./scenes/ladder'),
  sliders: [
    { id: 'angle', label: 'Sudut tangga dengan lantai (θ)', kind: 'range', unit: '°', min: 40, max: 80, step: 5, default: 60 },
    { id: 'ladderMass', label: 'Massa tangga (M)', kind: 'range', unit: 'kg', min: 5, max: 30, step: 5, default: 10 },
    { id: 'personMass', label: 'Massa orang (m)', kind: 'range', unit: 'kg', min: 0, max: 90, step: 10, default: 60 },
    { id: 'position', label: 'Posisi orang (s, fraksi panjang dari kaki)', kind: 'range', unit: '', min: 0, max: 1, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Tangga yang bersandar',
      body: [
        'Sebuah tangga seragam sepanjang L = 4 m bersandar pada dinding dengan sudut θ terhadap lantai. Dindingnya dianggap licin (tanpa gesek), lantainya kasar. Seseorang bermassa m berdiri di tangga pada fraksi s dari panjangnya: s = 0 di kaki tangga, s = 1 di puncak.',
        'Pertanyaannya: seberapa besar gesek lantai yang dibutuhkan agar kaki tangga tidak bergeser menjauhi dinding?',
      ],
    },
    {
      heading: 'Lima gaya pada tangga',
      body: [
        'Berat tangga Mg bekerja di tengah tangga. Orang menekan tangga dengan gaya sebesar beratnya mg di titik ia berdiri. Lantai mendorong ke atas dengan gaya normal N dan mendorong mendatar ke arah dinding dengan gaya gesek f. Dinding yang licin hanya bisa mendorong tegak lurus permukaannya, yaitu mendatar menjauhi dinding, dengan gaya F dinding.',
      ],
    },
    {
      heading: 'Syarat gaya',
      body: [
        'Gaya tegak: hanya N ke atas, Mg dan mg ke bawah. Gaya mendatar: hanya F dinding dan f, arahnya berlawanan. Jadi gesek yang dibutuhkan sama besar dengan gaya dinding.',
      ],
      formulas: ['N = (M + m) g', 'f = F<sub>dinding</sub>'],
    },
    {
      heading: 'Syarat torsi terhadap kaki tangga',
      body: [
        'Pilih kaki tangga sebagai titik putar: N dan f bekerja di sana sehingga torsinya nol. Lengan gaya adalah jarak tegak lurus ke garis kerja gaya, bukan jarak sepanjang tangga.',
      ],
      steps: [
        { text: 'Gaya dinding mendatar dan bekerja di puncak, setinggi L sin θ dari lantai. Itulah lengan gayanya:', formula: 'τ<sub>dinding</sub> = F<sub>dinding</sub> L sin θ' },
        { text: 'Gaya berat tegak, jadi lengan gayanya jarak mendatar dari kaki: L/2 cos θ untuk tangga dan s L cos θ untuk orang:', formula: 'τ<sub>berat</sub> = M g (L/2) cos θ + m g s L cos θ' },
        { text: 'Kedua torsi sama besar. L hilang dari persamaan, jadi hasilnya tidak bergantung panjang tangga:', formula: 'F<sub>dinding</sub> = (M/2 + m s) g / tan θ' },
        { text: 'Koefisien gesek statis lantai harus cukup agar gesek f bisa sebesar itu. Karena f ≤ μ N, nilai terkecil yang masih cukup adalah:', formula: 'μ<sub>min</sub> = f / N = (M/2 + m s) / [(M + m) tan θ]' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: θ = 60°, M = 10 kg, m = 60 kg, s = 0,5. Nilai tan 60° = 1,732.'],
      steps: [
        { text: 'Gaya normal lantai:', formula: 'N = 70 × 9,80665 = 686,5 N' },
        { text: 'Gaya dinding dan gesek:', formula: 'F<sub>dinding</sub> = (5 + 60 × 0,5) × 9,80665 / 1,732 = 198,2 N = f' },
        { text: 'Koefisien gesek minimum:', formula: 'μ<sub>min</sub> = 198,2 / 686,5 = 0,289' },
        { text: 'Orang naik ke puncak (s = 1): F dinding = 368,0 N dan μ minimum 0,536, hampir dua kali.' },
        { text: 'Pada θ = 45° dengan orang di puncak: F dinding = 637,4 N dan μ minimum 0,929. Pada θ = 40°: 759,7 N dan μ minimum 1,107.' },
        { text: 'Orang di kaki tangga (s = 0) pada θ = 60°: F dinding hanya 28,3 N dan μ minimum 0,041.' },
      ],
    },
    {
      heading: 'Apa yang menentukan μ minimum?',
      body: [
        'μ minimum tidak ditentukan oleh massa saja. Bila orang berdiri tepat di tengah (s = 0,5), rumus menjadi 1 / (2 tan θ), sama seperti tangga tanpa orang, berapa pun massanya: pada θ = 60° hasilnya 0,289. Yang menaikkan μ minimum adalah tangga yang lebih landai (θ kecil, tan θ kecil) dan orang yang naik lebih tinggi (s besar).',
        'Koefisien gesek statis bergantung pada pasangan permukaan dan keadaannya. Nilai buku teks untuk kebanyakan pasangan permukaan biasa kurang dari 1, walau ada pasangan dengan nilai lebih besar. Karena itu layar memberi peringatan merah bila μ minimum lebih dari 1. Simulasi tidak memodelkan tangga yang tergelincir; ia hanya menghitung gesek yang dibutuhkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa gaya dinding, gaya normal lantai, dan μ minimum?',
    'Pindahkan orang dari kaki tangga (s = 0) ke puncak (s = 1). Bagaimana μ minimum berubah?',
    'Atur s = 0,5 lalu ubah massa orang dari 0 ke 90 kg. Apakah μ minimum berubah? Jelaskan dengan rumus.',
    'Pada orang 60 kg di puncak tangga 10 kg, cari sudut terkecil di penggeser yang membuat μ minimum kurang dari 1.',
    'Mengapa gaya normal lantai tidak berubah ketika sudut tangga diubah?',
    'Cari pengaturan yang memberi μ minimum terbesar di simulasi ini. Berapa nilainya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'statics',
  title: 'Statika dan Keseimbangan Benda Tegar',
  summary:
    'Syarat keseimbangan benda tegar: torsi pada jungkat-jungkit, gaya tumpuan balok di atas dua penyangga, dan gesek yang dibutuhkan tangga yang bersandar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
