import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-touchscreen-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/notice'),
  sliders: [
    {
      id: 'thing',
      label: 'Benda',
      kind: 'choice',
      options: [
        { value: 'finger', label: 'Jari' },
        { value: 'medical', label: 'Sarung tangan medis' },
        { value: 'wool', label: 'Sarung tangan wol' },
        { value: 'stylus', label: 'Pena layar' },
        { value: 'pen', label: 'Pena plastik' },
        { value: 'drop', label: 'Tetes air' },
      ],
      default: 'finger',
    },
    range('air', 'Jarak ke kaca', 'mm', 0, 5, 0.1, 0),
    {
      id: 'threshold',
      label: 'Kepekaan layar',
      kind: 'choice',
      options: [
        { value: 'normal', label: 'Biasa (30%)' },
        { value: 'high', label: 'Mode sarung tangan (8%)' },
      ],
      default: 'normal',
    },
  ],
  lesson: [
    {
      heading: 'Layar yang tidak perlu ditekan',
      body: [
        'Di bawah kaca ponsel ada jalur-jalur tipis tembus pandang yang disebut elektrode. Sebagian mengirim sinyal listrik, sebagian lagi menerimanya. Di antara keduanya ada medan listrik yang menembus kaca sampai sedikit di atasnya.',
        'Tekan Mulai untuk melihat benda turun ke kaca.',
      ],
    },
    {
      heading: 'Jari mengambil sebagian medan',
      body: [
        'Tubuh kita menghantarkan listrik. Saat jari mendekat, sebagian garis medan berbelok ke jari, dan yang sampai ke penerima berkurang. Layar mengukur perubahan itu. Arus yang mengalir terlalu kecil untuk terasa.',
      ],
    },
    {
      heading: 'Jarak sangat menentukan',
      body: [
        'Makin jauh jarinya, makin sedikit medan yang diambil. Sinyal jari yang menempel kita sebut 100%.',
      ],
      steps: [
        { text: 'Jari 0,5 mm di atas kaca:', formula: '17%' },
        { text: 'Jari 1 mm di atas kaca:', formula: '9,5%' },
      ],
    },
    {
      heading: 'Sarung tangan dan pena',
      body: [
        'Sarung tangan medis sangat tipis, jadi layar masih bekerja. Wol tebal dan berisi udara, sehingga jari seolah melayang jauh dari kaca. Pena layar punya ujung karet yang menghantarkan listrik ke tangan. Pena plastik tidak menghantarkan listrik, jadi hampir tidak terasa.',
      ],
      steps: [
        { text: 'Sarung tangan medis:', formula: '76%' },
        { text: 'Sarung tangan wol:', formula: '14%' },
        { text: 'Pena plastik:', formula: '0,4%' },
      ],
    },
    {
      heading: 'Mode sarung tangan',
      body: [
        'Layar hanya menganggap ada sentuhan bila sinyalnya melewati ambang. Beberapa ponsel bisa menurunkan ambang ini agar sarung tangan terbaca. Akibatnya gangguan kecil, misalnya tetes air, juga bisa dikira jari.',
      ],
    },
  ],
  tryThis: [
    'Pilih sarung tangan wol, lalu ganti kepekaannya ke mode sarung tangan. Apa yang berubah?',
    'Tetap di mode sarung tangan, pilih tetes air. Mengapa hasilnya mengganggu?',
    'Dengan kepekaan biasa, pada jarak berapa jari mulai diabaikan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/locate'),
  sliders: [
    range('position', 'Letak jari', 'mm', -8, 8, 0.5, 2),
    range('pitch', 'Jarak antarelektrode', 'mm', 3, 10, 0.5, 5),
    range('glass', 'Tebal kaca', 'mm', 0.3, 3, 0.1, 0.7),
    {
      id: 'method',
      label: 'Elektrode yang dihitung',
      kind: 'choice',
      options: [
        { value: 'one', label: 'Yang terkuat saja' },
        { value: 'three', label: '3 di sekitarnya' },
        { value: 'five', label: '5 di sekitarnya' },
      ],
      default: 'three',
    },
  ],
  lesson: [
    {
      heading: 'Lebih teliti daripada jarak elektrodenya',
      body: [
        'Elektrode di layar berjarak beberapa milimeter. Namun layar bisa menunjuk letak jari jauh lebih teliti daripada itu. Rahasianya: jari dirasakan oleh beberapa elektrode sekaligus.',
        'Tekan Mulai untuk menggeser jari dan melihat batang sinyalnya berubah.',
      ],
    },
    {
      heading: 'Rata-rata berbobot',
      body: [
        'Setiap elektrode memberi suara sebesar sinyalnya. Yang lebih kuat lebih menentukan. Caranya sama seperti mencari titik berat beberapa benda di satu garis.',
      ],
      formulas: ['x = Σ x<sub>i</sub> ΔC<sub>i</sub> / Σ ΔC<sub>i</sub>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Jari di 2 mm, elektrode tiap 5 mm, kaca 0,7 mm. Tiga elektrode terkuat ada di −5, 0, dan 5 mm:',
      ],
      steps: [
        { text: 'Bagian sinyalnya:', formula: '4,8%, 48,3%, dan 39,4%' },
        { text: 'Jumlah hasil kali:', formula: '(−5 × 4,8 + 0 × 48,3 + 5 × 39,4) = 173' },
        { text: 'Letak yang terbaca:', formula: 'x = 173 / 92,5 = 1,87 mm' },
      ],
    },
    {
      heading: 'Jarak antarelektrode',
      body: [
        'Bila elektrodenya lebih lebar daripada jari, jari bisa berada seluruhnya di atas satu elektrode. Tetangganya hampir tidak merasakan apa-apa, sehingga pergeseran kecil sulit terbaca. Elektrode yang lebih rapat menolong, tetapi jumlah jalur yang harus dibaca bertambah.',
      ],
    },
    {
      heading: 'Kaca yang lebih tebal',
      body: [
        'Kaca tebal lebih kuat, tetapi jari menjadi lebih jauh dari elektrode. Sinyalnya melemah dan menyebar ke lebih banyak elektrode.',
      ],
      formulas: ['C = ε<sub>0</sub> κ A / d'],
      steps: [
        { text: 'Kaca 0,7 mm:', formula: '4,24 pF' },
        { text: 'Kaca 3 mm:', formula: '1,02 pF' },
      ],
    },
  ],
  tryThis: [
    'Pilih yang terkuat saja, lalu tekan Mulai. Berapa jauh melesetnya paling besar?',
    'Tebalkan kaca dari 0,7 menjadi 3 mm. Apa yang terjadi pada sinyal dan kesalahannya?',
    'Pada kaca 3 mm, ganti dari 3 ke 5 elektrode. Mengapa hasilnya membaik?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/scan'),
  sliders: [
    {
      id: 'method',
      label: 'Yang diukur',
      kind: 'choice',
      options: [
        { value: 'self', label: 'Kapasitansi tiap jalur' },
        { value: 'mutual', label: 'Kapasitansi tiap titik silang' },
      ],
      default: 'mutual',
    },
    {
      id: 'fingers',
      label: 'Jari',
      kind: 'choice',
      options: [
        { value: 'one', label: 'Satu' },
        { value: 'row', label: 'Dua, sebaris' },
        { value: 'cross', label: 'Dua, menyilang' },
      ],
      default: 'cross',
    },
    range('lines', 'Banyak baris (= kolom)', '', 8, 40, 1, 20),
    range('ohm', 'Hambatan jalur tiap kotak', 'Ω', 100, 1000, 50, 500),
    range('samples', 'Pengulangan', 'kali', 1, 64, 1, 16),
  ],
  lesson: [
    {
      heading: 'Dua cara membaca kisi',
      body: [
        'Cara pertama mengukur kapasitansi tiap jalur terhadap tanah. Jari menambah nilainya. Cara kedua mengukur kapasitansi antara satu baris dan satu kolom. Jari mengurangi nilainya, karena sebagian medan diambil jari.',
        'Tekan Mulai untuk melihat jalur diukur bergantian.',
      ],
    },
    {
      heading: 'Titik hantu',
      body: [
        'Pada cara pertama layar hanya tahu baris mana dan kolom mana yang disentuh. Dua jari yang menyilang memberi dua baris dan dua kolom, jadi ada empat titik temu. Dua di antaranya tidak nyata. Pada cara kedua setiap titik silang punya angkanya sendiri, jadi tidak ada hantu.',
      ],
      steps: [
        { text: 'Kisi 20 × 20, tiap jalur:', formula: '20 + 20 = 40 angka' },
        { text: 'Kisi 20 × 20, tiap titik silang:', formula: '20 × 20 = 400 angka' },
      ],
    },
    {
      heading: 'Menunggu jalur terisi',
      body: [
        'Setiap jalur punya hambatan dan kapasitansi. Tegangannya baru mencapai 99,3% setelah 5 τ. Jalur yang lebih panjang punya hambatan dan kapasitansi yang lebih besar, sehingga τ sebanding dengan n².',
      ],
      formulas: ['τ = (n r) (n c)'],
      steps: [
        { text: 'n = 20, r = 500 Ω, c = 2 pF:', formula: 'τ = 10 kΩ × 40 pF = 0,4 µs' },
        { text: 'Isi dan kosongkan:', formula: '2 × 5 τ = 4 µs' },
      ],
    },
    {
      heading: 'Waktu satu pindai',
      body: [
        'Pada cara titik silang semua kolom dibaca bersamaan, jadi langkahnya sebanyak baris. Karena τ sebanding dengan n², waktunya sebanding dengan n³. Layar besar jauh lebih sulit daripada layar ponsel.',
      ],
      steps: [
        { text: 'n = 20, 16 pengulangan:', formula: '20 × 16 × 4 µs = 1,28 ms' },
        { text: 'n = 40, 16 pengulangan:', formula: '8 kali lebih lama = 10,2 ms' },
      ],
    },
    {
      heading: 'Sinyal di antara derau',
      body: [
        'Perubahan karena jari hanya sebagian kecil pikofarad. Layar di bawahnya dan pengisi daya menimbulkan derau. Dengan merata-ratakan N pengukuran, derau acak mengecil menjadi 1/√N, tetapi waktunya N kali lebih lama.',
      ],
      steps: [
        { text: 'Titik silang, sekali baca:', formula: '0,3 / 0,1 = 3 kali derau' },
        { text: 'Titik silang, 16 kali:', formula: '3 × √16 = 12 kali derau' },
      ],
    },
    {
      heading: 'Memakai keduanya',
      body: [
        'Mengukur jalur lebih peka dan bisa merasakan jari yang belum menyentuh kaca. Mengukur titik silang cocok untuk banyak jari. Banyak perangkat memakai kedua cara bergantian.',
      ],
    },
  ],
  tryThis: [
    'Pilih kapasitansi tiap jalur dengan dua jari menyilang. Berapa tempat yang terbaca? Coba juga dua jari sebaris.',
    'Pada cara titik silang dengan 40 baris, turunkan hambatan sampai satu pindai lebih cepat dari 8,3 ms. Berapa hambatannya?',
    'Pada cara titik silang, berapa pengulangan paling sedikit agar sinyalnya 5 kali derau atau lebih?',
  ],
};

const manifest: ModuleManifest = {
  id: 'touchscreen',
  title: 'Layar Sentuh',
  summary: 'Dekatkan jari, sarung tangan, atau tetes air ke layar, cari letak jari di antara elektrode, dan temukan mengapa dua jari bisa memunculkan titik hantu.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
