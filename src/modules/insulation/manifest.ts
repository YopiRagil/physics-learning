import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-insulation-design.md. Numbers in the lessons match the screen.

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

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/flask'),
  sliders: [
    {
      id: 'vessel',
      label: 'Wadah',
      kind: 'choice',
      options: [
        { value: 'mug', label: 'Cangkir' },
        { value: 'bottle', label: 'Botol plastik' },
        { value: 'foam', label: 'Termos busa' },
        { value: 'vacuum', label: 'Termos hampa' },
      ],
      default: 'vacuum',
    },
    range('start', 'Suhu awal', '°C', 60, 100, 1, 95),
    range('room', 'Suhu ruangan', '°C', 18, 35, 1, 28),
    range('litres', 'Isi', 'liter', 0.25, 1.5, 0.05, 1),
  ],
  lesson: [
    {
      heading: 'Tiga jalan keluar bagi kalor',
      body: [
        'Kalor bisa keluar lewat konduksi (merambat dalam bahan), konveksi (terbawa udara atau air yang bergerak), dan radiasi (sinar inframerah). Wadah yang baik menutup ketiganya.',
        'Tekan Mulai untuk mempercepat 12 jam menjadi 10 detik.',
      ],
    },
    {
      heading: 'Cara kerja termos hampa',
      body: [
        'Termos punya dua dinding dengan ruang hampa di antaranya. Tanpa udara, tidak ada konduksi dan konveksi di sana. Permukaannya dilapisi logam mengilap yang memantulkan radiasi. Sebagian besar kalor yang masih lolos keluar lewat leher dan tutup.',
      ],
    },
    {
      heading: 'Makin panas, makin cepat dingin',
      body: [
        'Kalor yang keluar sebanding dengan selisih suhu. Karena itu kurvanya turun cepat di awal, lalu melandai.',
      ],
      formulas: ['P = K (T − T<sub>ruang</sub>)'],
      steps: [
        { text: 'Cangkir 1 liter, 95 °C, ruang 28 °C:', formula: '1,1 × 67 = 74 W' },
        { text: 'Termos hampa:', formula: '0,045 × 67 = 3 W' },
      ],
    },
    {
      heading: 'Isi penuh lebih awet',
      body: [
        'Air yang lebih banyak menyimpan lebih banyak kalor, sedangkan luas dindingnya bertambah lebih sedikit. Jadi satu liter lebih lama panas daripada seperempat liter.',
      ],
    },
    {
      heading: 'Termos juga menjaga dingin',
      body: [
        'Termos tidak membuat panas. Termos hanya memperlambat kalor lewat, ke dua arah. Es di dalam termos juga lebih lama mencair.',
      ],
    },
  ],
  tryThis: [
    'Berapa lama air di termos hampa tetap di atas 60 °C? Bandingkan dengan botol plastik.',
    'Kecilkan isi termos menjadi 0,25 liter. Berapa suhunya setelah 12 jam?',
    'Naikkan suhu ruangan. Apakah minuman mendingin lebih lambat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/window'),
  sliders: [
    {
      id: 'filling',
      label: 'Isi celah',
      kind: 'choice',
      options: [
        { value: 'air', label: 'Udara' },
        { value: 'argon', label: 'Argon' },
        { value: 'vacuum', label: 'Hampa' },
      ],
      default: 'air',
    },
    {
      id: 'coating',
      label: 'Lapisan kaca',
      kind: 'choice',
      options: [
        { value: 'plain', label: 'Kaca biasa' },
        { value: 'low', label: 'Lapisan pemantul' },
      ],
      default: 'plain',
    },
    range('gap', 'Lebar celah', 'mm', 2, 30, 1, 12),
    range('outside', 'Suhu luar', '°C', 28, 45, 1, 34),
  ],
  lesson: [
    {
      heading: 'Udara diam adalah isolator',
      body: [
        'Udara menghantarkan kalor jauh lebih buruk daripada kaca. Wol, bulu, busa, dan jaket tebal bekerja dengan cara yang sama: menjebak udara supaya tidak bergerak.',
        'Tekan Mulai untuk melihat kalor masuk ke ruangan ber-AC 24 °C.',
      ],
    },
    {
      heading: 'Nilai U',
      body: [
        'Nilai U menunjukkan kalor yang lewat tiap meter persegi untuk setiap beda 1 °C. Makin kecil, makin baik.',
      ],
      formulas: ['q = U ΔT', '1/U = 1/h<sub>dalam</sub> + 1/h<sub>luar</sub> + 1/h<sub>celah</sub>'],
      steps: [
        { text: 'Kaca tunggal:', formula: '5,94 × 10 = 59 W/m<sup>2</sup>' },
        { text: 'Kaca ganda, udara 12 mm:', formula: '3,15 × 10 = 31 W/m<sup>2</sup>' },
      ],
    },
    {
      heading: 'Mengapa celah tidak dibuat selebar mungkin',
      body: [
        'Melebarkan celah memperlambat konduksi. Namun pada celah yang lebar, udara mulai berputar: naik di sisi panas dan turun di sisi dingin. Setelah itu melebarkan celah hampir tidak menolong lagi.',
      ],
    },
    {
      heading: 'Radiasi tetap menyeberang',
      body: [
        'Pada kaca biasa, sekitar dua pertiga kalor menyeberangi celah sebagai radiasi. Membuang udaranya saja tidak menghentikan radiasi. Lapisan logam yang sangat tipis memantulkannya.',
      ],
      formulas: ['h<sub>radiasi</sub> = 4 σ T<sup>3</sup> / (1/ε<sub>1</sub> + 1/ε<sub>2</sub> − 1)'],
    },
    {
      heading: 'Hampa dan pemantul bersama-sama',
      body: [
        'Celah hampa dengan lapisan pemantul adalah termos dalam bentuk jendela. Kalor yang masuk turun menjadi sekitar sepersepuluh kaca tunggal.',
      ],
    },
  ],
  tryThis: [
    'Pilih Hampa dengan kaca biasa. Mengapa kalornya masih besar?',
    'Pilih udara dan lapisan pemantul. Pada lebar celah berapa gasnya mulai berputar?',
    'Mana yang lebih menolong pada celah 12 mm: mengganti udara dengan argon, atau menambah lapisan pemantul?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pipe'),
  sliders: [
    range('radius', 'Jari-jari pipa', 'mm', 1, 20, 0.5, 2),
    range('thickness', 'Tebal lapisan', 'mm', 0, 50, 0.5, 5),
    range('k', 'Daya hantar lapisan k', 'W/m°C', 0.03, 0.3, 0.01, 0.2),
    range('film', 'Koefisien udara h', 'W/m²°C', 5, 25, 1, 10),
  ],
  lesson: [
    {
      heading: 'Lapisan yang membuang panas',
      body: [
        'Lapisan isolasi punya dua akibat. Kalor harus melewati bahan yang lebih tebal, tetapi permukaan luarnya juga menjadi lebih luas sehingga lebih mudah membuang kalor. Pada pipa atau kawat kecil, akibat kedua bisa menang.',
        'Tekan Mulai untuk melihat kalor keluar dari pipa.',
      ],
    },
    {
      heading: 'Dua hambatan berurutan',
      body: [
        'Hambatan lapisan tumbuh menurut logaritma, sedangkan hambatan udara mengecil saat jari-jari luar r bertambah.',
      ],
      formulas: ['q = 2π ΔT / [ ln(r / r<sub>1</sub>) / k + 1 / (h r) ]'],
    },
    {
      heading: 'Jari-jari kritis',
      body: [
        'Turunkan penyebutnya terhadap r dan samakan dengan nol. Penyebut paling kecil, dan kalor paling besar, terjadi pada jari-jari kritis.',
      ],
      formulas: ['1/(k r) − 1/(h r<sup>2</sup>) = 0', 'r<sub>kritis</sub> = k / h'],
      steps: [
        { text: 'k = 0,2 dan h = 10:', formula: 'r = 0,02 m = 20 mm' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pipa berjari-jari 2 mm, 50 °C lebih panas daripada udara.',
      ],
      steps: [
        { text: 'Tanpa lapisan:', formula: '2π × 50 × 10 × 0,002 = 6,3 W/m' },
        { text: 'Lapisan 5 mm:', formula: '15,3 W/m, lebih dari dua kali' },
        { text: 'Lapisan 18 mm, tepat di jari-jari kritis:', formula: '19,0 W/m, yang terbesar' },
      ],
    },
    {
      heading: 'Kapan ini penting',
      body: [
        'Pada kabel listrik, efek ini menguntungkan: selubung plastiknya ikut membantu membuang panas. Pada pipa air panas dengan busa yang baik (k = 0,04), jari-jari kritisnya hanya 4 mm, lebih kecil daripada pipanya, sehingga lapisan selalu menolong.',
      ],
    },
  ],
  tryThis: [
    'Setel k = 0,04 dan jari-jari 10 mm. Apakah ada lapisan yang menambah kalor keluar?',
    'Naikkan h menjadi 25 (berangin). Ke mana jari-jari kritis bergeser?',
    'Pada pipa 2 mm dengan k = 0,2, apakah lapisan 50 mm sudah lebih baik daripada tanpa lapisan?',
  ],
};

const manifest: ModuleManifest = {
  id: 'insulation',
  title: 'Termos dan Isolasi Panas',
  summary: 'Jaga minuman tetap panas, pilih jendela yang menahan kalor, dan temukan lapisan yang justru membuang panas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
