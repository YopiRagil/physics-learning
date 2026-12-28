import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-scaling-laws-design.md. Numbers in the lessons match the screen.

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

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/grow'),
  sliders: [
    choice('topic', 'Percobaan', [['cube', 'Kubus'], ['ant', 'Semut']]),
    range('cube', 'Kubus: panjang rusuk', 'kali', 1, 5, 1, 3),
    range('ant', 'Semut: panjang tubuh', 'kali', 1, 15, 1, 5),
  ],
  lesson: [
    {
      heading: 'Lebih panjang tidak sama dengan lebih berat',
      body: [
        'Susun kubus yang rusuknya 3 kali lebih panjang. Kubus kecil yang diperlukan bukan 3, melainkan 27, karena kubus itu juga 3 kali lebih lebar dan 3 kali lebih tinggi.',
        'Luas permukaannya hanya menjadi 9 kali. Jadi saat sebuah benda membesar, volumenya tumbuh lebih cepat daripada luasnya. Bila bahannya sama, beratnya tumbuh seperti volume.',
      ],
      formulas: ['panjang: k', 'luas: k²', 'volume dan berat: k³'],
      steps: [
        { text: 'Rusuk 2 kali:', formula: 'luas 2² = 4 kali, volume 2³ = 8 kali' },
        { text: 'Rusuk 5 kali:', formula: 'luas 5² = 25 kali, volume 5³ = 125 kali' },
      ],
    },
    {
      heading: 'Berlaku untuk semua bentuk',
      body: ['Bola, semut, dan gajah mengikuti aturan yang sama, asalkan bentuknya tidak berubah. Foto yang diperbesar 2 kali juga menjadi 4 kali lebih luas.'],
    },
    {
      heading: 'Mengapa semut tampak sangat kuat?',
      body: [
        'Kekuatan otot dan kaki bergantung pada tebalnya, yaitu luas penampangnya. Jadi kekuatan tumbuh k², sedangkan berat tumbuh k³. Makin kecil hewan, makin kuat ia dibandingkan berat tubuhnya.',
        'Semut contoh ini panjangnya 5 mm dan mampu memikul 9 kali berat tubuhnya. Kakinya menahan beban itu ditambah tubuhnya sendiri, yaitu 10 kali berat tubuh.',
      ],
      formulas: ['beban terberat / berat tubuh = 10 / k − 1'],
      steps: [
        { text: 'Panjang 2 kali:', formula: '10 / 2 − 1 = 4 kali berat tubuh' },
        { text: 'Panjang 5 kali:', formula: '10 / 5 − 1 = 1 kali berat tubuh' },
        { text: 'Panjang 10 kali, yaitu 5 cm:', formula: '10 / 10 − 1 = 0, tidak bisa memikul apa pun' },
      ],
    },
    {
      heading: 'Semut raksasa hanya ada di film',
      body: [
        'Lebih dari 10 kali, semut ini tidak kuat menahan tubuhnya sendiri. Hewan besar bisa berdiri karena bentuknya memang berbeda: kakinya jauh lebih tebal daripada kaki semut.',
        'Di alam aturannya tidak persis seperti ini. Pada satu jenis semut pemotong daun, semut yang besar dan yang kecil ternyata mampu membawa kelipatan berat yang hampir sama, karena bentuk dan cara membawanya ikut berpengaruh.',
      ],
    },
  ],
  tryThis: [
    'Berapa kubus kecil yang diperlukan agar rusuknya menjadi 4 kali? (64.)',
    'Pilih "Semut". Berapa kali panjangnya agar semut hanya sanggup memikul 1 kali berat tubuhnya? (5 kali.)',
    'Cari ukuran terkecil di slider yang membuat semut roboh. (11 kali, yaitu 5,5 cm.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/limits'),
  sliders: [
    choice('topic', 'Percobaan', [['bone', 'Tulang kaki'], ['fall', 'Jatuh'], ['warm', 'Kalor']]),
    choice('shape', 'Tulang: bentuknya', [['similar', 'Sebangun'], ['thick', 'Dipertebal']]),
    range('k', 'Tulang: panjang hewan', 'kali', 1, 5, 0.5, 2),
    range('size', 'Jatuh: garis tengah bola kedua', 'cm', 1, 100, 1, 50),
    range('parts', 'Kalor: dibagi tiap sisi', 'bagian', 1, 5, 1, 3),
    range('air', 'Kalor: suhu udara', '°C', 0, 37, 1, 20),
  ],
  lesson: [
    {
      heading: 'Tegangan di tulang kaki',
      body: [
        'Tegangan adalah gaya dibagi luas penampang. Gaya di tulang kaki sebanding dengan berat (k³), sedangkan luas penampang tulang yang sebangun sebanding dengan k². Akibatnya tegangan naik sebanding dengan k.',
        'Saat berlari, tegangan di tulang kaki banyak mamalia mencapai sekitar seperempat sampai setengah dari batas patahnya. Simulasi ini memakai 50 juta Pa dan batas patah 150 juta Pa. Jadi hewan yang sebangun hanya boleh 3 kali lebih panjang.',
      ],
      formulas: ['σ = F / A ∝ k³ / k² = k'],
      steps: [{ text: 'Panjang 4 kali, tulang sebangun:', formula: 'σ = 50 × 4 = 200 juta Pa, melewati 150 juta Pa' }],
    },
    {
      heading: 'Seberapa tebal seharusnya?',
      body: [
        'Agar tegangannya tetap, luas penampang harus ikut tumbuh k³. Garis tengah tulang adalah akar dari luas itu, jadi harus tumbuh k pangkat 1,5. Galileo sudah menjelaskan hal ini pada tahun 1638.',
        'Harganya mahal: bagian tulang dari massa tubuh ikut naik k kali. Karena itu hewan besar tidak mengandalkan tulang tebal saja. Kakinya juga lebih tegak, sehingga gaya pada tulangnya lebih kecil.',
      ],
      formulas: ['d² ∝ k³, jadi d ∝ k<sup>1,5</sup>'],
      steps: [{ text: 'Panjang 4 kali:', formula: 'd = 4<sup>1,5</sup> = 8 kali, bukan 4 kali' }],
    },
    {
      heading: 'Jatuh dari tempat tinggi',
      body: [
        'Laju terminal tercapai saat hambatan udara (sebanding dengan luas, k²) sama dengan berat (k³). Hasilnya, laju terminal sebanding dengan √k.',
        'Bola 1 cm mendarat dengan 14,8 m/s dari ketinggian 100 m, sedangkan bola 50 cm masih mendarat dengan 42,4 m/s. Itulah sebabnya serangga dan hewan yang sangat kecil dapat jatuh dari tempat tinggi dengan benturan yang jauh lebih ringan.',
      ],
      formulas: ['½ ρ<sub>udara</sub> v² C<sub>d</sub> A = m g', 'v<sub>t</sub> ∝ √k'],
      steps: [{ text: 'Bola 25 cm dibanding bola 1 cm:', formula: '√25 = 5, jadi 14,8 × 5 ≈ 73,8 m/s' }],
    },
    {
      heading: 'Kehilangan kalor',
      body: [
        'Kalor lepas lewat permukaan, sedangkan massa mengisi volume. Kalor yang lepas dari tiap kilogram tubuh sebanding dengan luas dibagi volume, yaitu 1/k.',
        'Bola hangat 40 cm dibagi menjadi bola yang lebih kecil tanpa mengubah massa seluruhnya. Dibagi 3 di tiap sisi, ada 27 bola dan luas seluruhnya menjadi 3 kali. Kalor yang lepas juga menjadi 3 kali.',
        'Karena itu hewan kecil berdarah panas harus sering makan, dan es batu kecil lebih cepat mencair daripada balok es.',
      ],
      formulas: ['P = h A ΔT', 'P / m = 6 h ΔT / (ρ d) untuk bola'],
      steps: [{ text: 'Bola 40 cm, 37 °C di udara 20 °C, h = 10 W/(m² K):', formula: 'P = 10 × 0,503 × 17 = 85 W' }],
    },
  ],
  tryThis: [
    'Dengan tulang sebangun, cari ukuran terbesar yang belum patah. (3 kali.) Lalu pilih "Dipertebal" dan naikkan sampai 5 kali.',
    'Pada percobaan jatuh, berapa garis tengah bola yang laju terminalnya 2 kali laju bola 1 cm? (4 cm.)',
    'Pada percobaan kalor, buat suhu udara 37 °C. Mengapa titik kuningnya hilang? (Tidak ada beda suhu, jadi tidak ada kalor yang lepas.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/similarity'),
  sliders: [
    choice('topic', 'Percobaan', [['ship', 'Model kapal'], ['car', 'Terowongan angin'], ['animal', 'Energi hewan']]),
    choice('keep', 'Kapal: yang disamakan', [['froude', 'Froude (Fr)'], ['reynolds', 'Reynolds (Re)']]),
    range('ship', 'Kapal: laju kapal asli', 'm/s', 4, 14, 1, 10),
    range('scale', 'Kapal: model 1 banding', '', 5, 100, 1, 25),
    range('car', 'Mobil: laju mobil asli', 'm/s', 10, 50, 5, 30),
    range('part', 'Mobil: model 1 banding', '', 1, 5, 0.5, 4),
    range('dense', 'Mobil: kerapatan udara terowongan', 'kali', 1, 10, 1, 1),
    choice('animal', 'Hewan', [['mouse', 'Mencit'], ['rat', 'Tikus'], ['guinea', 'Marmot'], ['rabbit', 'Kelinci'], ['sheep', 'Domba'], ['cow', 'Sapi']]),
    choice('power', 'Hewan: pangkat garis', [['34', '3/4'], ['23', '2/3'], ['1', '1']]),
  ],
  lesson: [
    {
      heading: 'Teorema π Buckingham',
      body: [
        'Hambatan kapal F bergantung pada massa jenis air ρ, kekentalan μ, laju v, panjang L, dan gravitasi g. Ada 6 besaran dengan 3 dimensi dasar (massa, panjang, waktu). Teorema π menyatakan hubungan itu cukup ditulis dengan 6 − 3 = 3 bilangan tanpa satuan.',
        'Bilangan Froude membandingkan inersia dengan gravitasi dan menentukan pola ombak. Bilangan Reynolds membandingkan inersia dengan kekentalan dan menentukan gesekan air.',
      ],
      formulas: ['F / (½ ρ v² L²) = f(Fr, Re)', 'Fr = v / √(g L)', 'Re = ρ v L / μ = v L / ν'],
      steps: [{ text: 'Kapal 100 m dengan laju 10 m/s:', formula: 'Fr = 10 / √(9,81 × 100) = 0,32,&nbsp; Re = 10 × 100 / 10<sup>−6</sup> = 10<sup>9</sup>' }],
    },
    {
      heading: 'Model yang serupa',
      body: ['Bila bentuknya sebangun dan semua bilangan tanpa satuannya sama, model berperilaku sama seperti benda asli. Gaya pada benda asli lalu bisa dihitung dari gaya pada model. Rumus f sendiri tidak perlu diketahui.'],
    },
    {
      heading: 'Kapal: dua syarat yang bertentangan',
      body: [
        'Agar Fr sama, model yang lebih kecil harus lebih lambat. Agar Re sama di air yang sama, model harus lebih cepat. Keduanya tidak bisa dipenuhi sekaligus, kecuali model dan kapalnya sama besar.',
        'Perlu cairan dengan kekentalan ν / s pangkat 1,5. Untuk s = 25, cairannya harus 125 kali lebih encer daripada air, dan cairan biasa seperti itu tidak ada.',
        'Kolam uji karena itu menyamakan Fr. Hambatan ombak diukur, sedangkan hambatan gesekan dihitung terpisah untuk Re kapal yang sebenarnya.',
      ],
      formulas: ['Fr sama: v<sub>model</sub> = v / √s', 'Re sama: v<sub>model</sub> = v s', 'λ = 2π v² / g'],
      steps: [
        { text: 'Kapal 10 m/s, model 1 : 25:', formula: 'Fr sama 2 m/s, Re sama 250 m/s' },
        { text: 'Panjang ombak di belakang kapal 10 m/s:', formula: 'λ = 2π × 100 / 9,81 = 64 m = 0,64 L' },
      ],
    },
    {
      heading: 'Mobil: cukup Reynolds, asal jauh dari laju bunyi',
      body: [
        'Mobil tidak membuat ombak air, jadi cukup Re yang disamakan. Model 1 : 4 perlu angin 4 kali lebih cepat. Bila anginnya melewati sekitar 0,3 laju bunyi, udara mulai termampatkan dan modelnya tidak lagi serupa.',
        'Jalan keluarnya adalah terowongan bertekanan. Udara yang p kali lebih rapat menurunkan laju yang diperlukan menjadi 1/p, karena kekentalan μ hampir tidak bergantung pada tekanan.',
        'Pada udara biasa, model dengan Re yang sama mengalami gaya sebesar gaya pada mobil aslinya.',
      ],
      formulas: ['v<sub>model</sub> = v s / p', 'F<sub>model</sub> = F / p'],
      steps: [
        { text: 'Mobil 30 m/s, model 1 : 4, udara biasa:', formula: '120 m/s = 0,35 laju bunyi, terlalu cepat' },
        { text: 'Udara 2 kali lebih rapat:', formula: '60 m/s = 0,17 laju bunyi' },
      ],
    },
    {
      heading: 'Energi hewan: pangkat 3/4 atau 2/3?',
      body: [
        'Bila daya istirahat hanya mengikuti luas permukaan, pangkatnya 2/3. Max Kleiber menemukan bahwa data dari mencit sampai sapi lebih cocok dengan 3/4. Pada grafik log-log, hukum pangkat menjadi garis lurus dan pangkatnya adalah kemiringannya.',
        'Untuk enam hewan di sini, selisih terbesarnya hanya sekitar 6% dengan pangkat 3/4, tetapi mencapai 49% dengan 2/3.',
        'Ini tetap pola dari data, dan masih diperdebatkan. White dan Seymour (2003) mendapat 2/3 dari 619 jenis mamalia setelah memperhitungkan suhu tubuh, pencernaan, dan kekerabatan. Penelitian lain mendapat pangkat yang berbeda antar kelompok hewan.',
      ],
      formulas: ['P ≈ 3,35 M<sup>3/4</sup> (P dalam W, M dalam kg, enam hewan ini)', 'P / M ∝ M<sup>−1/4</sup>'],
      steps: [{ text: 'Tiap kilogram mencit dibanding tiap kilogram sapi:', formula: '8,3 / 0,64 = 13 kali lebih banyak energi' }],
    },
  ],
  tryThis: [
    'Kapal 10 m/s, Froude sama. Model 1 berapa yang lajunya 1 m/s? (1 : 100.)',
    'Mobil 30 m/s dengan udara biasa. Cari model terkecil yang anginnya masih di bawah 0,3 laju bunyi. (1 : 3.)',
    'Pilih sapi, lalu bandingkan ketiga pangkat. Pangkat mana yang garisnya paling dekat? (3/4, sapi 6% di bawah garis.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'scaling-laws',
  title: 'Hukum Skala: Semut, Gajah, dan Raksasa',
  summary: 'Perbesar kubus dan semut, lihat mengapa hewan besar perlu tulang tebal, lalu uji model kapal dan mobil dengan bilangan tanpa satuan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
