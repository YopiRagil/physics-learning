import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-electroscope-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/rub'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan',
      kind: 'choice',
      options: [
        { value: 'plastic', label: 'Plastik dan wol' },
        { value: 'glass', label: 'Kaca dan sutra' },
      ],
      default: 'plastic',
    },
    range('strokes', 'Banyak gosokan', 'kali', 1, 30, 1, 10),
    range('distance', 'Jarak ke kertas', 'cm', 1.5, 6, 0.5, 2.5),
  ],
  lesson: [
    {
      heading: 'Menggosok memindahkan elektron',
      body: [
        'Semua benda berisi muatan positif dan negatif yang jumlahnya sama, jadi benda itu netral. Saat dua bahan digosokkan, sebagian elektron pindah dari satu bahan ke bahan lain.',
        'Plastik yang digosok wol biasanya menerima elektron dan menjadi negatif. Kaca yang digosok sutra biasanya kehilangan elektron dan menjadi positif.',
        'Tekan Mulai untuk menggosok batang lalu mendekatkannya ke serpihan kertas.',
      ],
    },
    {
      heading: 'Muatan tidak diciptakan',
      body: [
        'Bila batang mendapat muatan −40 nC, kain mendapat +40 nC. Jumlahnya tetap nol. Hanya elektron yang berpindah; proton tetap di inti atom.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Setelah 10 gosokan, batang di simulasi bermuatan 40,6 nC. Satu elektron bermuatan 1,602 × 10⁻¹⁹ C.',
      ],
      formulas: ['jumlah elektron = Q / e'],
      steps: [
        { text: 'Ubah nC ke C:', formula: '40,6 nC = 40,6 × 10<sup>−9</sup> C' },
        { text: 'Jumlah elektron:', formula: '40,6 × 10<sup>−9</sup> / (1,602 × 10<sup>−19</sup>) = 2,53 × 10<sup>11</sup>, atau 253 miliar' },
      ],
    },
    {
      heading: 'Mengapa kertas netral ikut tertarik',
      body: [
        'Kertasnya tidak bermuatan. Batang membuat muatan di dalam kertas sedikit bergeser: yang berlawanan jenis mendekat, yang sejenis menjauh. Bagian yang dekat ditarik lebih kuat daripada bagian yang jauh ditolak, jadi kertas terangkat.',
        'Tarikan ini cepat melemah dengan jarak. Karena itu batang harus cukup dekat.',
      ],
    },
    {
      heading: 'Hasil percobaanmu bisa berbeda',
      body: [
        'Urutan bahan yang mudah melepas atau menerima elektron tidak selalu sama antar-percobaan. Kelembapan, kebersihan, dan jenis plastik ikut menentukan.',
      ],
    },
  ],
  tryThis: [
    'Dengan 3 gosokan, seberapa dekat batang harus didekatkan agar kertas terangkat?',
    'Naikkan gosokan dari 20 ke 30. Mengapa muatannya hampir tidak bertambah?',
    'Ganti bahan ke kaca dan sutra. Apa yang berubah, dan apakah kertas tetap tertarik?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/induction'),
  sliders: [
    {
      id: 'way',
      label: 'Cara',
      kind: 'choice',
      options: [
        { value: 'near', label: 'Didekatkan saja' },
        { value: 'touch', label: 'Disentuhkan' },
        { value: 'ground', label: 'Dihubungkan ke tanah' },
      ],
      default: 'near',
    },
    {
      id: 'rod',
      label: 'Muatan batang',
      kind: 'choice',
      options: [
        { value: 'minus', label: 'Negatif' },
        { value: 'plus', label: 'Positif' },
      ],
      default: 'minus',
    },
    range('nearest', 'Jarak terdekat', 'cm', 2, 8, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Bagian elektroskop',
      body: [
        'Elektroskop terdiri dari kepala logam, batang logam, dan dua daun logam tipis di dalam wadah kaca. Muatan bebas bergerak di logamnya. Bila kedua daun bermuatan sejenis, keduanya saling menolak dan membuka.',
        'Tekan Mulai untuk melihat urutannya.',
      ],
    },
    {
      heading: 'Didekatkan saja: induksi',
      body: [
        'Batang negatif mendorong elektron kepala turun ke daun. Kepala menjadi positif dan daun menjadi negatif, tetapi jumlah muatannya tetap nol. Saat batang pergi, elektron kembali dan daun menutup.',
      ],
      formulas: ['kepala + daun = +2,00 + (−2,00) = 0 nC'],
    },
    {
      heading: 'Disentuhkan: muatan pindah',
      body: [
        'Bila batang menyentuh kepala, sebagian elektronnya pindah. Setelah batang dijauhkan, elektroskop tetap bermuatan dan daunnya tetap terbuka. Muatannya sejenis dengan batang.',
      ],
    },
    {
      heading: 'Dihubungkan ke tanah: muatan berlawanan',
      body: [
        'Urutannya penting:',
      ],
      steps: [
        { text: 'Dekatkan batang negatif:', formula: 'daun negatif, kepala positif' },
        { text: 'Hubungkan ke tanah:', formula: 'elektron daun mengalir ke tanah, daun menutup' },
        { text: 'Lepas kabel tanah dahulu:', formula: 'kepala tetap positif' },
        { text: 'Baru jauhkan batang:', formula: 'muatan positif menyebar, daun membuka lagi' },
      ],
    },
    {
      heading: 'Mengetahui jenis muatan',
      body: [
        'Elektroskop netral hanya menunjukkan bahwa ada muatan, bukan jenisnya. Untuk mengetahui jenisnya, beri elektroskop muatan yang sudah diketahui. Bila benda yang didekatkan sejenis, daun membuka lebih lebar; bila berlawanan, daun mula-mula menutup.',
      ],
    },
  ],
  tryThis: [
    'Pilih "Dihubungkan ke tanah" dengan batang negatif. Apa jenis muatan elektroskop pada akhirnya?',
    'Apa yang terjadi bila batang dijauhkan sebelum kabel tanah dilepas?',
    'Naikkan jarak terdekat ke 8 cm. Berapa derajat daun membuka sekarang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/angle'),
  sliders: [
    range('charge', 'Muatan tiap daun', 'nC', 0.1, 3, 0.1, 1),
    range('length', 'Panjang daun', 'cm', 3, 8, 0.5, 4),
    range('mass', 'Massa tiap daun', 'mg', 5, 50, 1, 10),
    {
      id: 'air',
      label: 'Udara',
      kind: 'choice',
      options: [
        { value: 'dry', label: 'Kering' },
        { value: 'humid', label: 'Lembap' },
      ],
      default: 'dry',
    },
  ],
  lesson: [
    {
      heading: 'Tiga gaya pada daun',
      body: [
        'Tiap daun ditarik beratnya ke bawah, ditolak daun lain ke samping, dan ditahan di engselnya. Daun berhenti pada sudut ketika ketiganya seimbang.',
        'Tekan Mulai untuk melihat muatan bocor ke udara selama 20 menit.',
      ],
    },
    {
      heading: 'Menurunkan persamaan sudut',
      body: [
        'Muatan dan massa tiap daun dianggap terkumpul di ujungnya. Kedua ujung berjarak 2 l sin θ.',
      ],
      formulas: ['tan θ = F / (m g)', 'F = k q<sup>2</sup> / (2 l sin θ)<sup>2</sup>', 'tan θ sin<sup>2</sup> θ = k q<sup>2</sup> / (4 l<sup>2</sup> m g)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Muatan 1 nC, panjang 4 cm, dan massa 10 mg. Persamaannya diselesaikan dengan mencoba nilai θ sampai kedua ruas sama.',
      ],
      steps: [
        { text: 'Berat tiap daun:', formula: '10 × 10<sup>−6</sup> × 9,81 = 98,1 μN' },
        { text: 'Sudutnya:', formula: 'θ = 13,9°' },
        { text: 'Jarak ujung daun:', formula: '2 × 4 × sin 13,9° = 1,92 cm' },
        { text: 'Gaya tolak:', formula: '9 × 10<sup>9</sup> × (10<sup>−9</sup>)<sup>2</sup> / 0,0192<sup>2</sup> = 24,3 μN' },
        { text: 'Pemeriksaan:', formula: '24,3 / 98,1 = 0,248 = tan 13,9°' },
      ],
    },
    {
      heading: 'Sudut tidak sebanding dengan muatan',
      body: [
        'Untuk sudut kecil, θ sebanding dengan q pangkat ⅔. Muatan 2 nC tidak membuka daun dua kali lebih lebar, melainkan dari 13,9° menjadi 22,1°. Karena itu elektroskop lebih cocok untuk mendeteksi muatan daripada mengukurnya.',
      ],
    },
    {
      heading: 'Muatan bocor',
      body: [
        'Ion di udara dan lapisan air pada penyekat membawa muatan pergi. Udara lembap membuatnya lebih cepat, sehingga percobaan listrik statis sering gagal pada musim hujan.',
      ],
      formulas: ['q = q<sub>0</sub> e<sup>−t/τ</sup>'],
    },
  ],
  tryThis: [
    'Naikkan muatan dari 1 menjadi 3 nC. Berapa kali sudutnya bertambah?',
    'Mengapa daun elektroskop dibuat dari lembaran emas yang sangat tipis? Ubah massanya untuk melihat pengaruhnya.',
    'Tekan Mulai di udara kering lalu di udara lembap. Berapa sudut daun setelah 20 menit?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electroscope',
  title: 'Elektroskop dan Muatan Listrik',
  summary: 'Gosok batang plastik, angkat serpihan kertas, dan lihat daun emas membuka saat didekati muatan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
