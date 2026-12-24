import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-maxwell-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/laws'),
  sliders: [
    {
      id: 'law',
      label: 'Hukum',
      kind: 'choice',
      options: [
        { value: 'gauss', label: 'Muatan' },
        { value: 'magnet', label: 'Magnet' },
        { value: 'faraday', label: 'B berubah' },
        { value: 'ampere', label: 'Arus' },
      ],
      default: 'gauss',
    },
    {
      id: 'place',
      label: 'Letak sumber',
      kind: 'choice',
      options: [
        { value: 'inside', label: 'Di dalam' },
        { value: 'outside', label: 'Di luar' },
      ],
      default: 'inside',
    },
    range('strength', 'Kekuatan sumber (minus: dibalik)', '', -5, 5, 1, 3),
  ],
  lesson: [
    {
      heading: 'Empat kalimat tentang listrik dan magnet',
      body: [
        'Hampir semua gejala listrik dan magnet mengikuti empat hukum. James Clerk Maxwell menyatukannya pada tahun 1860-an. Keempatnya menjawab satu pertanyaan: dari mana medan listrik dan medan magnet berasal?',
        'Tekan Mulai untuk melihat medannya bergerak di sepanjang garis.',
      ],
    },
    {
      heading: 'Hukum 1: muatan membuat medan listrik',
      body: [
        'Bungkus sebuah muatan dengan permukaan tertutup, lalu hitung garis medan yang keluar dikurangi yang masuk. Jumlahnya hanya bergantung pada muatan di dalam bungkus itu. Muatan di luar tidak dihitung, karena garisnya masuk lalu keluar lagi.',
      ],
      formulas: ['∮ E · dA = Q / ε<sub>0</sub>'],
      steps: [
        { text: 'Muatan 3 nC di dalam:', formula: '3 × 10<sup>−9</sup> / 8,854 × 10<sup>−12</sup> = 339 V·m' },
        { text: 'Muatan 3 nC di luar:', formula: '0' },
      ],
    },
    {
      heading: 'Hukum 2: tidak ada kutub magnet tunggal',
      body: [
        'Garis medan magnet selalu berputar kembali ke asalnya. Jadi yang keluar dari permukaan tertutup selalu sama dengan yang masuk. Bila magnet dipotong dua, tiap potong tetap punya kutub utara dan selatan.',
      ],
      formulas: ['∮ B · dA = 0'],
    },
    {
      heading: 'Hukum 3: medan magnet yang berubah membuat medan listrik',
      body: [
        'Medan listrik ini tidak berpangkal pada muatan, melainkan melingkar. Bila di sana ada kawat, arus mengalir di dalamnya. Beginilah generator, transformator, dan kompor induksi bekerja.',
      ],
      formulas: ['∮ E · dl = −ΔΦ<sub>B</sub> / Δt'],
      steps: [
        { text: 'B bertambah 3 T tiap detik pada luas 0,01 m²:', formula: '−3 × 0,01 = −0,03 V = −30 mV' },
      ],
    },
    {
      heading: 'Hukum 4: arus membuat medan magnet',
      body: [
        'Medan magnet melingkari arus. Jumlah medan di sepanjang lintasan tertutup hanya bergantung pada arus yang dilingkupinya.',
      ],
      formulas: ['∮ B · dl = μ<sub>0</sub> I'],
      steps: [
        { text: 'Arus 3 A di dalam lintasan:', formula: '1,257 × 10<sup>−6</sup> × 3 = 3,77 µT·m' },
      ],
    },
    {
      heading: 'Masih ada yang kurang',
      body: [
        'Maxwell menyadari hukum keempat belum lengkap. Medan listrik yang berubah juga membuat medan magnet. Tambahan itu dibahas di tingkat Menengah, dan akibatnya sangat besar: cahaya.',
      ],
    },
  ],
  tryThis: [
    'Pilih Muatan dan pindahkan sumbernya ke luar. Bandingkan banyaknya garis yang masuk dan yang keluar.',
    'Pilih Magnet. Adakah kekuatan atau letak yang membuat jumlahnya bukan nol?',
    'Pilih B berubah, lalu ganti kekuatan dari 3 menjadi −3. Apa yang terjadi pada arah medan listriknya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gap'),
  sliders: [
    {
      id: 'place',
      label: 'Letak lintasan',
      kind: 'choice',
      options: [
        { value: 'gap', label: 'Di celah' },
        { value: 'wire', label: 'Di sekitar kawat' },
      ],
      default: 'gap',
    },
    range('current', 'Arus pengisi', 'A', 0.5, 5, 0.5, 1),
    range('plate', 'Jari-jari pelat', 'cm', 2, 8, 1, 5),
    range('loop', 'Jari-jari lintasan', 'cm', 1, 10, 1, 4),
  ],
  lesson: [
    {
      heading: 'Teka-teki di celah kapasitor',
      body: [
        'Saat kapasitor diisi, arus mengalir di kawat, tetapi tidak ada muatan yang menyeberangi celahnya. Apakah medan magnetnya terputus di celah itu? Ternyata tidak.',
        'Tekan Mulai untuk mengisi kapasitornya.',
      ],
    },
    {
      heading: 'Suku tambahan dari Maxwell',
      body: [
        'Di celah ada medan listrik yang terus bertambah. Maxwell mengusulkan bahwa perubahan medan listrik juga membuat medan magnet, sama seperti arus. Ia menamainya arus perpindahan.',
      ],
      formulas: ['∮ B · dl = μ<sub>0</sub> (I + ε<sub>0</sub> ΔΦ<sub>E</sub> / Δt)', 'I<sub>D</sub> = ε<sub>0</sub> A ΔE / Δt'],
    },
    {
      heading: 'Besarnya tepat sama',
      body: [
        'Muatan di pelat bertambah sebesar I tiap detik, dan medan listrik sebanding dengan muatan itu. Karena itu arus perpindahan seluruh celah sama dengan arus di kawat.',
      ],
      steps: [
        { text: 'Arus 1 A, pelat 5 cm:', formula: 'ΔE/Δt = 1 / (8,854 × 10<sup>−12</sup> × 0,00785) = 1,44 × 10<sup>13</sup> V/m tiap detik' },
        { text: 'Arus perpindahan:', formula: 'ε<sub>0</sub> A ΔE/Δt = 1 A' },
        { text: 'Medan mencapai 1.000 kV/m setelah:', formula: '70 ns' },
      ],
    },
    {
      heading: 'Medan magnet di dalam dan di luar pelat',
      body: [
        'Lintasan yang lebih kecil daripada pelat hanya melingkupi sebagian medan listrik. Medan magnetnya tumbuh dari nol di tengah sampai terbesar di tepi pelat, lalu melemah seperti di sekitar kawat.',
      ],
      formulas: ['r < R: B = μ<sub>0</sub> I r / (2π R²)', 'r ≥ R: B = μ<sub>0</sub> I / (2π r)'],
      steps: [
        { text: 'R = 5 cm, r = 4 cm:', formula: 'melingkupi (4/5)² = 0,64 A, jadi B = 3,2 µT' },
        { text: 'Di kawat, r = 4 cm:', formula: 'B = 5 µT' },
        { text: 'Di tepi pelat, r = 5 cm:', formula: 'B = 4 µT, sama di celah dan di kawat' },
      ],
    },
    {
      heading: 'Bukan arus sungguhan',
      body: [
        'Tidak ada yang mengalir di celah itu. Namanya bertahan karena alasan sejarah. Yang nyata adalah medan listrik yang berubah dan medan magnet yang ditimbulkannya.',
      ],
    },
  ],
  tryThis: [
    'Setel lintasan 10 cm. Bandingkan medan magnet di celah dan di sekitar kawat.',
    'Di celah, perkecil lintasan dari 4 ke 2 cm. Menjadi berapa medan magnetnya?',
    'Dengan lintasan 4 cm di celah, besarkan pelat dari 5 ke 8 cm. Mengapa medan magnetnya mengecil?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/wave'),
  sliders: [
    {
      id: 'medium',
      label: 'Medium',
      kind: 'choice',
      options: [
        { value: 'vacuum', label: 'Hampa' },
        { value: 'water', label: 'Air' },
        { value: 'glass', label: 'Kaca' },
      ],
      default: 'vacuum',
    },
    range('speed', 'Laju yang dicoba', '× 10⁸ m/s', 1, 3.5, 0.05, 3),
    range('electric', 'Medan listrik E', 'V/m', 100, 1500, 50, 1000),
  ],
  lesson: [
    {
      heading: 'Medan yang saling menghidupi',
      body: [
        'Hukum ketiga berkata medan magnet yang berubah membuat medan listrik. Hukum keempat yang sudah dilengkapi berkata medan listrik yang berubah membuat medan magnet. Keduanya bisa merambat bersama tanpa muatan dan tanpa arus.',
        'Tekan Mulai untuk melihat muka gelombang melewati kedua lintasan uji.',
      ],
    },
    {
      heading: 'Apa kata hukum Faraday?',
      body: [
        'Pasang lintasan tegak yang dilewati muka gelombang. Fluks magnet di dalamnya bertambah selama muka gelombang maju, jadi harus ada medan listrik di sisinya.',
      ],
      formulas: ['E h = (B h v) → B = E / v'],
    },
    {
      heading: 'Apa kata hukum Ampère–Maxwell?',
      body: [
        'Pasang lintasan mendatar. Kini fluks listriknya yang bertambah, dan harus ada medan magnet di sisinya.',
      ],
      formulas: ['B w = ε μ<sub>0</sub> (E w v) → B = ε μ<sub>0</sub> v E'],
    },
    {
      heading: 'Hanya satu laju yang cocok',
      body: [
        'Kedua hukum harus benar bersamaan. Bila kedua nilai B disamakan, medan E hilang dari persamaan dan tinggal lajunya.',
      ],
      formulas: ['E / v = ε μ<sub>0</sub> v E', 'v = 1 / √(ε μ<sub>0</sub>)'],
      steps: [
        { text: 'Hampa:', formula: '1 / √(8,854 × 10<sup>−12</sup> × 1,257 × 10<sup>−6</sup>) = 2,998 × 10<sup>8</sup> m/s' },
        { text: 'Dicoba 1,5 × 10<sup>8</sup> m/s dengan E = 1.000 V/m:', formula: 'Faraday meminta 6,67 µT, Ampère–Maxwell 1,67 µT' },
      ],
    },
    {
      heading: 'Cahaya di dalam bahan',
      body: [
        'Di dalam bahan, ε lebih besar, jadi lajunya lebih kecil. Perbandingannya adalah indeks bias. Nilai ε harus untuk frekuensi cahaya itu; pada medan listrik yang tetap, ε air jauh lebih besar.',
      ],
      formulas: ['n = √(ε / ε<sub>0</sub>), v = c / n'],
      steps: [
        { text: 'Kaca, n = 1,5:', formula: '2,998 / 1,5 = 1,999 × 10<sup>8</sup> m/s' },
        { text: 'Air, n = 1,333:', formula: '2,249 × 10<sup>8</sup> m/s' },
      ],
    },
    {
      heading: 'Energi yang ikut merambat',
      body: [
        'Vektor Poynting menyatakan daya yang lewat tiap meter persegi. Arahnya tegak lurus terhadap E dan B, yaitu searah dengan rambatan.',
      ],
      formulas: ['S = E B / μ<sub>0</sub>'],
      steps: [
        { text: 'E = 1.000 V/m di hampa:', formula: 'B = 3,34 µT, S = 2.654 W/m²' },
        { text: 'Bila medannya berayun sinus, rata-ratanya setengah:', formula: '1.327 W/m², mendekati sinar Matahari di atas atmosfer (1.361 W/m²)' },
      ],
    },
  ],
  tryThis: [
    'Di hampa, coba laju 2 × 10⁸ m/s. Hukum mana yang meminta medan magnet lebih besar?',
    'Pilih air, lalu cari laju yang membuat kedua hukum cocok.',
    'Di hampa, naikkan E dari 500 menjadi 1.000 V/m. Menjadi berapa kali aliran energinya? Apakah laju yang cocok ikut berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'maxwell',
  title: 'Persamaan Maxwell',
  summary: 'Kenali empat hukum yang merangkum listrik dan magnet, temukan medan magnet di celah kapasitor, lalu cari satu-satunya laju yang membuat kedua medan saling menghidupi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
