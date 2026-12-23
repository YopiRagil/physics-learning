import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-friction-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/stop'),
  sliders: [
    {
      id: 'road',
      label: 'Jalan',
      kind: 'choice',
      options: [
        { value: 'dry', label: 'Aspal kering' },
        { value: 'wet', label: 'Aspal basah' },
        { value: 'sand', label: 'Jalan berpasir' },
        { value: 'ice', label: 'Es' },
      ],
      default: 'dry',
    },
    range('speed', 'Laju awal (v)', 'km/jam', 10, 40, 2, 20),
    range('reaction', 'Waktu berpikir', 's', 0.5, 3, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Sepeda tidak langsung berhenti',
      body: [
        'Saat melihat bahaya, kamu butuh waktu untuk menekan rem. Selama itu sepeda tetap melaju. Setelah rem ditekan, gesekan antara ban dan jalan memperlambat sepeda.',
        'Tekan Mulai untuk mengerem.',
      ],
    },
    {
      heading: 'Dua jarak yang dijumlahkan',
      body: [
        'Jarak saat berpikir sebanding dengan laju. Jarak saat mengerem sebanding dengan kuadrat laju.',
      ],
      formulas: ['jarak berpikir = v × waktu berpikir', 'jarak rem = v² / (2 μ g)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Laju 20 km/jam di aspal kering (μ = 0,7) dengan waktu berpikir 1 detik.',
      ],
      steps: [
        { text: 'Laju dalam m/s:', formula: '20 / 3,6 = 5,56 m/s' },
        { text: 'Jarak berpikir:', formula: '5,56 × 1 = 5,6 m' },
        { text: 'Jarak rem:', formula: '5,56² / (2 × 0,7 × 9,81) = 2,2 m' },
        { text: 'Seluruhnya:', formula: '5,6 + 2,2 = 7,8 m' },
      ],
    },
    {
      heading: 'Gesekan yang menolong',
      body: [
        'Tanpa gesekan, kamu tidak bisa berjalan, mengerem, atau berbelok. Alur ban membuang air supaya karet tetap menyentuh aspal. Jalan basah, berpasir, atau licin membuat jarak berhenti lebih panjang.',
      ],
    },
  ],
  tryThis: [
    'Gandakan laju dari 20 ke 40 km/jam di aspal kering. Berapa kali jarak remnya?',
    'Bandingkan jarak rem di aspal kering dan di es pada 20 km/jam.',
    'Naikkan waktu berpikir dari 1 ke 2 detik, seperti orang yang melihat ponsel. Berapa meter tambahannya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/contact'),
  sliders: [
    {
      id: 'pair',
      label: 'Pasangan bahan',
      kind: 'choice',
      options: [
        { value: 'wood', label: 'Kayu di atas kayu' },
        { value: 'steel', label: 'Baja di atas baja' },
        { value: 'teflon', label: 'Teflon di atas baja' },
      ],
      default: 'wood',
    },
    {
      id: 'side',
      label: 'Balok bertumpu pada',
      kind: 'choice',
      options: [
        { value: 'flat', label: 'Sisi lebar' },
        { value: 'edge', label: 'Sisi sempit' },
      ],
      default: 'flat',
    },
    range('mass', 'Massa balok (m)', 'kg', 1, 20, 1, 5),
  ],
  lesson: [
    {
      heading: 'Permukaan halus itu kasar',
      body: [
        'Bila diperbesar, permukaan yang halus pun penuh puncak dan lembah. Dua benda hanya bersentuhan di beberapa puncaknya. Luas sentuh yang nyata jauh lebih kecil daripada luas alasnya.',
        'Tekan Mulai untuk menjalankan ban berjalan di bawah balok. Pegas menunjukkan gaya geseknya.',
      ],
    },
    {
      heading: 'Mengapa luas alas tidak berpengaruh?',
      body: [
        'Puncak yang bersentuhan akan penyok sampai cukup luas untuk menahan berat balok. Bila balok ditidurkan, bebannya terbagi ke lebih banyak puncak, tetapi luas nyatanya seluruhnya tetap sama. Gesekan mengikuti luas nyata itu.',
      ],
      formulas: ['f = μ N', 'A<sub>nyata</sub> = N / H, dengan H kekerasan bahan'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Balok kayu 5 kg di atas kayu dengan μ = 0,3 dan kekerasan contoh 30 MPa.',
      ],
      steps: [
        { text: 'Gaya normal:', formula: '5 × 9,81 = 49 N' },
        { text: 'Gaya gesek:', formula: '0,3 × 49 = 14,7 N' },
        { text: 'Luas sentuh nyata:', formula: '49 / 30.000.000 = 1,6 mm²' },
        { text: 'Luas alasnya:', formula: '200 cm² = 20.000 mm²' },
      ],
    },
    {
      heading: 'Batas aturan ini',
      body: [
        'Aturan f = μ N cocok untuk banyak benda padat yang kering. Karet yang lunak tidak mengikutinya dengan tepat. Itulah sebabnya ban balap dibuat lebar.',
      ],
    },
  ],
  tryThis: [
    'Ubah balok dari sisi lebar ke sisi sempit. Apakah gaya geseknya berubah?',
    'Gandakan massa balok dari 5 ke 10 kg. Apa yang terjadi pada gaya gesek dan luas sentuh nyatanya?',
    'Bahan mana yang cocok untuk alas wajan supaya makanan tidak lengket?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/oil'),
  sliders: [
    {
      id: 'liquid',
      label: 'Cairan di antara pelat',
      kind: 'choice',
      options: [
        { value: 'water', label: 'Air' },
        { value: 'light', label: 'Oli encer' },
        { value: 'thick', label: 'Oli kental' },
      ],
      default: 'light',
    },
    {
      id: 'speed',
      label: 'Laju pelat (v)',
      kind: 'choice',
      options: [
        { value: 'v0.001', label: '1 mm/s' },
        { value: 'v0.01', label: '1 cm/s' },
        { value: 'v0.1', label: '10 cm/s' },
        { value: 'v1', label: '1 m/s' },
        { value: 'v10', label: '10 m/s' },
      ],
      default: 'v0.1',
    },
    range('load', 'Tekanan beban (P)', 'MPa', 1, 20, 1, 5),
  ],
  lesson: [
    {
      heading: 'Mengapa mesin butuh oli?',
      body: [
        'Dua logam yang bergesekan menjadi panas dan aus. Oli mengisi celahnya. Saat pelat bergerak cepat, oli terseret masuk ke celah yang menyempit dan mendorong kedua pelat menjauh.',
        'Tekan Mulai untuk melihat pelatnya bergerak.',
      ],
    },
    {
      heading: 'Tiga keadaan',
      body: [
        'Pada laju rendah, logam masih bersentuhan dan gesekannya besar. Pada laju sedang, beban ditanggung bersama oleh logam dan oli. Pada laju tinggi, pelat mengambang penuh dan gesekannya bisa ratusan kali lebih kecil. Grafiknya disebut kurva Stribeck.',
      ],
      formulas: ['h = √(0,96 η v L / P)', 'μ<sub>cairan</sub> = η v / (h P)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Oli encer 0,05 Pa s, laju 1 m/s, panjang pelat 2 cm, dan tekanan 5 MPa.',
      ],
      steps: [
        { text: 'Tebal lapisan:', formula: '√(0,96 × 0,05 × 1 × 0,02 / 5.000.000) = 13,9 mikrometer' },
        { text: 'Gesekan cairan:', formula: '0,05 × 1 / (13,9 × 10⁻⁶ × 5.000.000) = 0,0007' },
      ],
    },
    {
      heading: 'Terlalu kental juga rugi',
      body: [
        'Setelah pelat mengambang, gesekan naik lagi bila lajunya atau kekentalannya bertambah karena oli itu sendiri harus digeser. Karena itu tiap mesin punya oli dengan kekentalan yang dianjurkan.',
      ],
    },
    {
      heading: 'Saat paling berbahaya',
      body: [
        'Mesin paling cepat aus saat baru dinyalakan: porosnya masih pelan dan lapisan olinya belum terbentuk.',
      ],
    },
  ],
  tryThis: [
    'Pakai oli encer dan ubah laju dari 1 mm/s ke 1 m/s. Pada laju berapa logam berhenti bersentuhan?',
    'Ganti oli encer dengan air pada laju 1 m/s. Berapa persen beban yang ditahan logam?',
    'Pada laju 10 m/s, mengapa oli kental memberi gesekan lebih besar daripada oli encer?',
  ],
};


const manifest: ModuleManifest = {
  id: 'friction',
  title: 'Gesekan: Rem, Ban, dan Pelumas',
  summary: 'Rem sepeda di aspal dan di es, lihat titik sentuh yang sebenarnya, dan apungkan logam di atas oli.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
