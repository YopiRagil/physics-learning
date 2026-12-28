// All learner text is a DRAFT for a physics reviewer (reviewed: false). Numbers follow src/core/physics/plasmon.ts; sources in
// docs/specs/2026-12-28-plasmon-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({ id, label, kind: 'choice', options: options.map(([v, text]) => ({ value: v, label: text })), default: value });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/glass'),
  sliders: [
    choice('object', 'Yang disinari', [['gold', 'Emas nano'], ['silver', 'Perak nano'], ['sheet', 'Emas padat'], ['cup', 'Piala kaca']]),
    choice('lamp', 'Piala: letak lampu', [['behind', 'Di belakang'], ['front', 'Di depan']]),
    range('mass', 'Nano: logam di air', 'mg/L', 0, 60, 5, 40),
    range('thick', 'Piala: tebal kaca', 'mm', 1, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Emas kuning, emas merah',
      body: [
        'Emas perhiasan tampak kuning karena permukaannya memantulkan merah dan kuning, tetapi menelan banyak cahaya biru. Pada hitungan ini, 96% cahaya merah 650 nm kembali, sedangkan biru 450 nm hanya 41%.',
        'Pecah emas yang sama menjadi butiran 20 nm, ribuan kali lebih kecil daripada tebal rambut, lalu sebarkan di air. Airnya menjadi merah. Emasnya tetap emas. Yang berubah hanya ukurannya.',
      ],
    },
    {
      heading: 'Warna yang hilang',
      body: [
        'Cahaya putih berisi semua warna. Butiran emas paling kuat menangkap cahaya hijau di sekitar 523 nm. Cahaya hijau itu sebagian besar ditelan dan menjadi panas.',
        'Pada 40 mg emas tiap liter dan tebal air 1 cm, hanya 12% cahaya hijau 520 nm yang lolos, tetapi merah 650 nm lolos 95%. Mata menerima cahaya putih yang kehilangan hijau, jadi yang terlihat merah.',
      ],
      formulas: ['warna yang dilihat = cahaya putih − warna yang tertahan'],
    },
    {
      heading: 'Perak dan piala kuno',
      body: [
        'Butiran perak 60 nm menahan ungu dan biru, jadi airnya tampak kuning. Perak lebih banyak melempar cahaya ke samping daripada menelannya.',
        'Piala Lycurgus dari zaman Romawi, sekarang di British Museum, berisi sedikit butiran emas dan perak di dalam kacanya. Bila lampu di belakang, pialanya merah. Bila lampu di depan, pialanya hijau. Yang merah adalah cahaya yang lolos, yang hijau adalah cahaya yang dilempar balik.',
        'Butiran logam seperti ini juga dipakai untuk memberi warna merah dan kuning pada kaca patri.',
      ],
    },
    {
      heading: 'Batas gambaran',
      body: ['Butirannya digambar jauh lebih besar dan jauh lebih sedikit daripada yang sebenarnya. Pada 40 mg tiap liter ada sekitar 500 miliar butir dalam satu mililiter air. Kepekatan butiran di kaca piala dipilih sebagai contoh, bukan hasil pengukuran.'],
    },
  ],
  tryThis: [
    'Pilih Emas nano dan geser logam dari 0 sampai 60 mg/L. Warna mana yang paling cepat hilang dari grafik? (Hijau, di sekitar 523 nm.)',
    'Bandingkan Emas nano dengan Emas padat. Warna apa yang sampai ke layar pada masing-masing? (Merah pada emas nano, kuning pada emas padat.)',
    'Pilih Piala kaca, lalu pindahkan lampu dari belakang ke depan. Mengapa warnanya berganti? (Dari belakang terlihat cahaya yang lolos, dari depan cahaya yang dilempar balik.)',
    'Pada Perak nano 5 mg/L, warna apa yang paling sedikit lolos? (Ungu, di sekitar 417 nm.)',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cloud'),
  sliders: [
    choice('topic', 'Percobaan', [['sway', 'Awan elektron berayun'], ['size', 'Ukuran bola']]),
    choice('medium', 'Ayunan: bahan di sekitar emas', [['air', 'Udara'], ['water', 'Air'], ['glass', 'Kaca']], 'water'),
    range('wave', 'Ayunan: panjang gelombang', 'nm', 400, 700, 10, 520),
    range('diameter', 'Ukuran: garis tengah bola', 'nm', 10, 100, 10, 40),
  ],
  lesson: [
    {
      heading: 'Awan elektron seperti beban pada pegas',
      body: [
        'Di dalam logam ada elektron yang bebas bergerak. Medan listrik cahaya mendorong seluruh awan elektron ke satu sisi butiran. Muatan positif yang tertinggal menariknya kembali, seperti pegas.',
        'Bila irama cahaya cocok dengan irama alami awan itu, ayunannya menjadi besar. Ayunan bersama ini disebut plasmon permukaan terlokalisasi. Untuk cahaya 520 nm, satu ayunan hanya 1,73 fs (1 fs = 10⁻¹⁵ s).',
      ],
    },
    {
      heading: 'Syarat resonansi',
      body: [
        'Untuk bola yang jauh lebih kecil daripada panjang gelombang, ukuran tanggapannya adalah polarisabilitas α. Di sini ε sifat listrik logam pada frekuensi itu, dan ε_{m} sifat bahan di sekitarnya, sama dengan kuadrat indeks biasnya.',
        'Nilai α menjadi besar bila penyebutnya mendekati nol. Emas juga menyerap cahaya biru lewat elektron yang terikat, jadi puncaknya sedikit bergeser dari syarat ini.',
      ],
      formulas: ['α = 4πa³ (ε − ε<sub>m</sub>) / (ε + 2ε<sub>m</sub>)', 'resonansi: Re ε ≈ −2ε<sub>m</sub>'],
      steps: [
        { text: 'Air punya indeks bias 1,33, jadi:', formula: 'ε<sub>m</sub> = 1,33² = 1,77 &nbsp;→&nbsp; −2ε<sub>m</sub> = −3,54' },
        { text: 'Data emas mencapai Re ε = −3,54 di sekitar 515 nm. Puncak hitungan penuhnya 522 nm, dekat dengan nilai sekitar 520 nm yang biasa dilaporkan.' },
      ],
    },
    {
      heading: 'Bahan di sekitarnya ikut menentukan',
      body: ['Makin besar indeks bias di sekitar butiran, makin lemah pegasnya, dan puncaknya bergeser ke arah merah: 507 nm di udara, 522 nm di air, 532 nm di kaca. Karena itu butiran emas bisa dipakai sebagai penanda perubahan bahan di permukaannya.'],
    },
    {
      heading: 'Ditelan atau dilempar',
      body: [
        'Cahaya yang tertangkap punya dua nasib. Sebagian ditelan dan menjadi panas, sebagian dilempar lagi ke segala arah. Penampang telan sebanding dengan a³, penampang lempar sebanding dengan a⁶.',
        'Bola 10 nm hampir hanya menelan: yang dilempar 0,1%. Bola 40 nm melempar 7%, dan bola 100 nm melempar 66%.',
        'Rumus bola kecil makin meleset untuk bola besar. Pada 100 nm totalnya hanya 80% dari hitungan penuh, dan puncak sebenarnya sudah bergeser ke 569 nm.',
      ],
      formulas: ['σ<sub>telan</sub> = k Im α', 'σ<sub>lempar</sub> = k⁴ |α|² / 6π', 'k = 2πn / λ'],
      steps: [
        { text: 'Dari 20 nm ke 40 nm, jari-jari menjadi 2 kali:', formula: 'telan: 2³ = 8 kali, &nbsp; lempar: 2⁶ = 64 kali' },
        { text: 'Hitungan penuh memberi 422 → 3.579 nm² (8,5 kali) dan 3,46 → 250 nm² (72 kali). Sedikit lebih besar, karena bola 40 nm sudah tidak benar-benar kecil.' },
      ],
    },
  ],
  tryThis: [
    'Pada Ayunan dengan bahan Air, cari panjang gelombang yang serapannya terbesar. (520 nm di slider; puncaknya 522 nm.)',
    'Ganti bahannya menjadi Kaca. Ke arah mana puncaknya bergeser? (Ke arah merah, menjadi 532 nm.)',
    'Bandingkan ketertinggalan awan pada 520 nm dan 700 nm. Kapan awan ikut hampir serempak? (Pada 700 nm, tertinggal hanya 1°. Pada 520 nm tertinggal 58°.)',
    'Pada Ukuran bola, mulai dari garis tengah berapa cahaya lebih banyak dilempar daripada ditelan? (90 nm: 56%.)',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shape'),
  sliders: [
    choice('topic', 'Percobaan', [['rod', 'Batang emas'], ['gap', 'Celah dua bola'], ['heat', 'Bola yang memanas']]),
    range('aspect', 'Batang: panjang dibagi lebar', '', 1, 5, 0.5, 3),
    range('angle', 'Batang: arah medan cahaya', '°', 0, 90, 15, 0),
    range('gap', 'Celah: lebar', 'nm', 4, 40, 2, 10),
    range('diameter', 'Panas: garis tengah bola', 'nm', 20, 100, 10, 40),
    range('power', 'Panas: intensitas laser', 'mW/µm²', 0.1, 1, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Batang punya dua resonansi',
      body: [
        'Pada butiran lonjong, pegas penarik awan elektron berbeda untuk tiap arah. Ukurannya adalah faktor depolarisasi L. Bola punya L = 1/3 ke semua arah. Pada batang, L sepanjang sumbu panjang mengecil, jadi muatan di kedua ujungnya berjauhan dan tarikannya lemah.',
        'Ayunan memanjang karena itu bergeser jauh ke arah merah: 588 nm pada perbandingan panjang dan lebar 2, 672 nm pada 3, 769 nm pada 4, dan 867 nm pada 5. Ayunan melintang hampir tidak berubah, sekitar 510 nm.',
      ],
      formulas: [
        'α = V (ε − ε<sub>m</sub>) / [ε<sub>m</sub> + L (ε − ε<sub>m</sub>)]',
        'L = (1 − e²)/e² · [ln((1 + e)/(1 − e)) / 2e − 1], &nbsp; e² = 1 − (lebar/panjang)²',
        'resonansi: Re ε ≈ −ε<sub>m</sub> (1 − L)/L',
      ],
      steps: [
        { text: 'Untuk perbandingan 3:', formula: 'e² = 1 − 1/9 = 0,889 &nbsp;→&nbsp; L = 0,109' },
        { text: 'Syarat resonansi di air:', formula: 'Re ε ≈ −1,77 × 0,891 / 0,109 = −14,5' },
        { text: 'Emas mencapai nilai itu di sekitar 670 nm, cocok dengan puncak 672 nm pada grafik.' },
      ],
    },
    {
      heading: 'Medan yang terpusat di celah',
      body: [
        'Awan yang berayun membuat medan listrik kuat tepat di luar permukaan. Di tepi satu bola emas kecil di air, medannya sekitar 6 kali medan cahaya datang.',
        'Bila dua bola berdekatan dan medan cahaya searah garis penghubungnya, keduanya saling memperkuat. Pada celah 10 nm, tengah celah mendapat 7,9 kali medan, jadi intensitasnya 63 kali. Pada celah 20 nm nilainya tinggal 4,5 kali, lebih lemah daripada tepi satu bola.',
        'Model ini menganggap tiap bola sebagai satu dipol. Untuk celah yang lebih sempit daripada jari-jari bola, medan sebenarnya jauh lebih rumit dan bisa lebih kuat, jadi angkanya hanya perkiraan kasar.',
      ],
      formulas: ['g = (ε − ε<sub>m</sub>) / (ε + 2ε<sub>m</sub>), &nbsp; tepi satu bola: |1 + 2g|', 'g′ = g / [1 − 2g (a/d)³], &nbsp; tengah celah: |1 + 4g′ (2a/d)³|'],
    },
    {
      heading: 'Bola yang memanas',
      body: [
        'Cahaya yang ditelan menjadi panas, lalu merambat ke air. Setelah tetap, panas yang masuk sama dengan panas yang keluar, dan kenaikan suhunya turun seperti 1/r.',
        'Bola 40 nm pada 0,5 mW/µm² naik 11,5 °C, dan di jarak dua jari-jari dari pusat hanya separuhnya. Waktu untuk mendekati keadaan itu puluhan sampai ratusan nanodetik.',
      ],
      formulas: ['σ<sub>telan</sub> I = 4π κ a ΔT &nbsp;→&nbsp; ΔT = σ<sub>telan</sub> I / (4π κ a)'],
      steps: [
        { text: 'Daya yang ditelan bola 40 nm:', formula: '3.453 × 10⁻¹⁸ m² × 5 × 10⁸ W/m² = 1,73 µW' },
        { text: 'Kenaikan suhu di permukaan, dengan κ air 0,6 W/(m·K):', formula: 'ΔT = 1,73 × 10⁻⁶ / (4π × 0,6 × 20 × 10⁻⁹) = 11,5 °C' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Batang dianggap elips putar kecil, padahal batang sungguhan berujung tumpul. Sifat emas diambil dari lapisan emas biasa, padahal pada butiran di bawah sekitar 10 nm tumbukan elektron dengan permukaan melebarkan puncaknya. Pemanasan dihitung untuk satu bola saja.'],
    },
  ],
  tryThis: [
    'Pada Batang emas dengan arah medan 0°, cari perbandingan yang puncaknya masuk inframerah dekat (di atas 700 nm). (3,5: puncaknya 720 nm.)',
    'Putar arah medan ke 90°. Ke mana puncaknya berpindah? (Ke sekitar 510 nm, cahaya hijau.)',
    'Pada Celah dua bola, cari celah terlebar yang tengahnya masih lebih kuat daripada tepi satu bola. (14 nm.)',
    'Pada Bola yang memanas, garis tengah berapa yang permukaannya paling panas pada intensitas yang sama? (80 nm.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'plasmon',
  title: 'Emas yang Berwarna Merah: Plasmon',
  summary: 'Sinari butiran emas dan perak yang sangat kecil, lihat awan elektronnya berayun bersama cahaya, lalu ubah warnanya lewat ukuran dan bentuk.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
