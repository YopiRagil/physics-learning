import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-tectonics-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/plates'),
  sliders: [
    {
      id: 'kind',
      label: 'Gerak lempeng',
      kind: 'choice',
      options: [
        { value: 'apart', label: 'Menjauh' },
        { value: 'together', label: 'Bertumbukan' },
        { value: 'slide', label: 'Bergeser' },
      ],
      default: 'apart',
    },
    range('speed', 'Laju', 'mm/tahun', 10, 150, 5, 60),
    range('age', 'Lama', 'juta tahun', 1, 20, 1, 10),
  ],
  lesson: [
    {
      heading: 'Permukaan Bumi terpecah-pecah',
      body: [
        'Kulit terluar Bumi terdiri dari lempeng-lempeng kaku setebal sekitar 100 km atau lebih. Lempeng itu bergerak beberapa sentimeter tiap tahun, kira-kira secepat kuku tumbuh.',
        'Tekan Mulai untuk memutar jutaan tahun dalam 10 detik.',
      ],
    },
    {
      heading: 'Tiga cara bertemu',
      body: [
        'Bila menjauh, magma naik mengisi celah dan membentuk dasar laut baru. Bila bertumbukan, lempeng samudra yang lebih padat menyusup ke bawah lempeng lain. Bila bergeser, keduanya saling menggesek di sepanjang sesar.',
      ],
    },
    {
      heading: 'Pelan tetapi jauh',
      body: [
        'Satu milimeter per tahun sama dengan satu kilometer per sejuta tahun.',
      ],
      formulas: ['jarak = laju × waktu'],
      steps: [
        { text: '60 mm/tahun selama 10 juta tahun:', formula: '600 km' },
        { text: 'Selama hidup 70 tahun:', formula: '4,2 m' },
      ],
    },
    {
      heading: 'Indonesia di pertemuan lempeng',
      body: [
        'Di selatan Jawa dan barat Sumatra, Lempeng Australia menyusup ke bawah lempeng di utaranya dengan laju sekitar 6–7 cm tiap tahun. Air dari lempeng yang menyusup membuat batuan di atasnya lebih mudah meleleh. Magmanya naik dan membentuk deretan gunung api.',
      ],
    },
    {
      heading: 'Mengapa terjadi gempa',
      body: [
        'Di batas lempeng, batuannya sering terkunci oleh gesekan sementara lempengnya terus bergerak. Regangannya menumpuk selama puluhan sampai ratusan tahun, lalu lepas dalam hitungan detik sampai menit.',
      ],
    },
  ],
  tryThis: [
    'Pilih Bertumbukan. Perhatikan garis putih di dasar laut. Ke mana perginya?',
    'Berapa kilometer lempeng bergerak dalam 20 juta tahun dengan laju 70 mm/tahun?',
    'Pilih Bergeser. Berapa lama sampai jalan terpisah 100 km pada 50 mm/tahun?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lava'),
  sliders: [
    {
      id: 'magma',
      label: 'Jenis lava',
      kind: 'choice',
      options: [
        { value: 'basalt', label: 'Basal' },
        { value: 'andesite', label: 'Andesit' },
        { value: 'rhyolite', label: 'Riolit' },
      ],
      default: 'basalt',
    },
    range('slope', 'Kemiringan lereng', '°', 1, 20, 1, 5),
    range('thickness', 'Tebal aliran', 'm', 0.5, 3, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Mengapa ada gunung yang landai dan yang curam',
      body: [
        'Lava encer mengalir jauh sebelum membeku, sehingga gunungnya lebar dan landai, seperti di Hawaii. Lava kental berhenti dekat kawah dan menumpuk menjadi gunung yang curam atau kubah lava.',
        'Tekan Mulai untuk mengalirkan lava sejauh 5 km.',
      ],
    },
    {
      heading: 'Silika membuat lava kental',
      body: [
        'Silika membentuk rantai yang saling mengait. Makin banyak silika dan makin rendah suhunya, makin kental lavanya. Rentangnya sangat besar: riolit bisa sejuta kali lebih kental daripada basal.',
      ],
    },
    {
      heading: 'Menghitung lajunya',
      body: [
        'Berat lava menariknya turun, dan kekentalan menahannya. Untuk aliran yang lebar dan tenang berlaku persamaan Jeffreys.',
      ],
      formulas: ['v = ρ g h<sup>2</sup> sin θ / 3η'],
      steps: [
        { text: 'Basal, h = 1 m, θ = 5°, η = 100 Pa·s:', formula: '2.700 × 9,81 × 1 × 0,0872 / 300 = 7,7 m/s' },
        { text: 'Andesit, η = 3.500 Pa·s:', formula: '0,20 m/s, sekitar 0,7 km/jam' },
      ],
    },
    {
      heading: 'Tebal lebih berpengaruh daripada lereng',
      body: [
        'Laju sebanding dengan kuadrat tebal. Pada aliran andesit, tebal dua kali membuat lajunya empat kali.',
      ],
    },
    {
      heading: 'Bahaya yang lebih cepat',
      body: [
        'Sebagian besar lava bisa dihindari. Yang jauh lebih berbahaya adalah awan panas, yaitu campuran abu, batu, dan gas yang meluncur sangat cepat, serta lahar saat hujan. Ikuti selalu petunjuk PVMBG dan BPBD.',
      ],
    },
  ],
  tryThis: [
    'Pilih Riolit. Berapa lama lavanya menempuh 5 km?',
    'Pada andesit, tebal berapa yang membuatnya lebih cepat daripada orang berjalan (5 km/jam)?',
    'Ubah kemiringan dari 5° menjadi 10° pada andesit. Berapa kali lajunya naik?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/eruption'),
  sliders: [
    {
      id: 'magma',
      label: 'Jenis magma',
      kind: 'choice',
      options: [
        { value: 'rhyolite', label: 'Riolit' },
        { value: 'andesite', label: 'Andesit' },
        { value: 'basalt', label: 'Basal' },
      ],
      default: 'rhyolite',
    },
    range('water', 'Kadar air', '% massa', 0.5, 6, 0.1, 4),
  ],
  lesson: [
    {
      heading: 'Seperti botol minuman bersoda',
      body: [
        'Air larut dalam magma selama tekanannya tinggi. Saat magma naik, tekanannya turun dan airnya keluar sebagai gelembung uap, seperti saat tutup botol soda dibuka.',
        'Tekan Mulai untuk mengikuti magma naik.',
      ],
      formulas: ['n = s √p', 'p = p<sub>0</sub> + ρ g z'],
    },
    {
      heading: 'Di mana gelembung muncul',
      body: [
        'Makin banyak airnya, makin dalam gelembung pertama muncul.',
      ],
      steps: [
        { text: 'Air 4%, s = 4,11 × 10<sup>−6</sup> Pa<sup>−1/2</sup>:', formula: 'p = (0,04 / 4,11 × 10<sup>−6</sup>)<sup>2</sup> = 94,7 MPa' },
        { text: 'Kedalaman pada riolit:', formula: '(94,7 − 0,1) × 10<sup>6</sup> / (2.300 × 9,81) = 4,2 km' },
      ],
    },
    {
      heading: 'Gelembung mengembang',
      body: [
        'Mendekati permukaan, tekanannya kecil sehingga uapnya mengembang ratusan kali. Pertumbuhan paling cepat terjadi di beberapa ratus meter terakhir. Itulah sebabnya magma makin cepat saat makin dekat ke kawah.',
      ],
      formulas: ['V<sub>gas</sub> / m = (n<sub>0</sub> − n) R T / (M p)'],
    },
    {
      heading: 'Busa yang pecah',
      body: [
        'Bila gelembung mengisi sekitar 75% volume, dinding di antara gelembung tidak kuat lagi. Busa magma pecah menjadi abu dan batu apung yang terbawa gas.',
      ],
    },
    {
      heading: 'Mengapa basal jarang meledak',
      body: [
        'Dalam magma encer, gelembung bisa naik mendahului magmanya dan lolos dengan tenang atau menyembur sebagai air mancur lava. Dalam magma kental, gelembung terperangkap. Besar letusan diukur dengan indeks VEI. Tiap naik satu angka, bahan yang dikeluarkan sekitar 10 kali lebih banyak. Merapi 2010 bernilai 4 dan Tambora 1815 bernilai 7.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan kadar air menjadi 1%. Di kedalaman berapa busanya pecah sekarang?',
    'Pilih Basal. Apa yang berbeda pada gelembung dan semburannya?',
    'Pada kurva, di kedalaman berapa isi gas naik paling cepat?',
  ],
};

const manifest: ModuleManifest = {
  id: 'tectonics',
  title: 'Lempeng Tektonik dan Gunung Api',
  summary: 'Gerakkan lempeng selama jutaan tahun, bandingkan laju tiga jenis lava, dan lihat mengapa ada magma yang meledak.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
