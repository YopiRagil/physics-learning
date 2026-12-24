import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-kite-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/fly'),
  sliders: [
    range('wind', 'Laju angin', 'm/s', 0, 10, 0.5, 4),
    range('run', 'Laju lari melawan angin', 'm/s', 0, 4, 0.5, 0),
    range('mass', 'Massa layang-layang', 'g', 50, 500, 10, 100),
    range('area', 'Luas layar', 'm²', 0.1, 0.6, 0.05, 0.3),
  ],
  lesson: [
    {
      heading: 'Empat gaya pada layang-layang',
      body: [
        'Angin menabrak layar yang miring lalu dibelokkan ke bawah. Karena udara didorong ke bawah, layang-layang didorong ke atas. Dorongan ke atas ini disebut gaya angkat.',
        'Angin juga mendorongnya ke belakang, berat menariknya ke bawah, dan tali menahannya agar tidak terbawa angin.',
        'Tekan Mulai untuk melihat layang-layang naik.',
      ],
    },
    {
      heading: 'Kapan bisa terbang?',
      body: [
        'Layang-layang naik bila gaya angkatnya lebih besar daripada beratnya.',
      ],
      steps: [
        { text: 'Berat layang-layang 100 g:', formula: '0,98 N' },
        { text: 'Gaya angkat pada 2 m/s:', formula: '1,12 N, baru cukup' },
        { text: 'Gaya angkat pada 4 m/s:', formula: '4,49 N, lebih dari cukup' },
      ],
    },
    {
      heading: 'Angin dua kali lebih kencang',
      body: [
        'Bila laju angin menjadi dua kali, gaya angkatnya bukan dua kali, melainkan empat kali. Karena itu tarikan tali cepat sekali terasa berat saat angin menguat.',
      ],
    },
    {
      heading: 'Mengapa kita berlari?',
      body: [
        'Yang penting adalah laju udara yang melewati layar. Saat angin lemah, berlari melawan angin menambah laju udara itu. Di tempat yang lebih tinggi angin biasanya lebih kencang, jadi setelah naik kita sering bisa berhenti berlari.',
      ],
    },
    {
      heading: 'Tali menahan, bukan mengangkat',
      body: [
        'Bila talinya putus, layang-layang hanyut bersama angin. Udara tidak lagi melewati layarnya dengan kencang, jadi gaya angkatnya hilang dan ia jatuh.',
      ],
    },
    {
      heading: 'Bermain dengan aman',
      body: [
        'Bermainlah di lapangan terbuka, jauh dari jalan dan bandara. Jangan pernah bermain di dekat kabel listrik atau saat mendung dan berpetir, dan jangan mengambil layang-layang yang tersangkut di kabel. Jangan memakai kawat atau benang tajam.',
      ],
    },
  ],
  tryThis: [
    'Matikan angin (0 m/s), lalu berlari. Laju lari berapa yang mulai menerbangkannya?',
    'Buat massanya 400 g pada angin 3,5 m/s. Apakah masih terbang? Coba naikkan angin sedikit demi sedikit.',
    'Pada massa 100 g, bandingkan luas 0,1 dan 0,6 m². Mana yang bisa terbang dengan angin lebih lemah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [
    range('wind', 'Laju angin', 'm/s', 1, 12, 0.5, 5),
    range('angle', 'Sudut serang', '°', 5, 25, 1, 15),
    range('area', 'Luas layar', 'm²', 0.1, 0.6, 0.05, 0.3),
    range('mass', 'Massa layang-layang', 'g', 50, 500, 10, 100),
  ],
  lesson: [
    {
      heading: 'Gaya yang saling meniadakan',
      body: [
        'Saat layang-layang diam di udara, jumlah semua gayanya nol. Gaya angkat L tegak lurus angin, gaya hambat D searah angin, dan berat W ke bawah. Sisanya ditanggung oleh tegangan tali T.',
        'Tekan Mulai untuk melihat angin dibelokkan ke bawah oleh layar.',
      ],
    },
    {
      heading: 'Menguraikan tegangan tali',
      body: [
        'Tali menarik ke bawah dan ke arah pemain. Komponen tegaknya mengimbangi L − W, komponen mendatarnya mengimbangi D.',
      ],
      formulas: ['T sin β = L − W', 'T cos β = D', 'tan β = (L − W) / D', 'T = √[(L − W)² + D²]'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Luas 0,3 m², massa 100 g, angin 5 m/s, sudut serang 15°:',
      ],
      steps: [
        { text: 'Tekanan dinamis:', formula: '½ ρ v² = ½ × 1,225 × 5² = 15,3 Pa' },
        { text: 'Gaya angkat, C<sub>L</sub> = 1,24:', formula: 'L = 15,3 × 0,3 × 1,24 = 5,69 N' },
        { text: 'Gaya hambat, C<sub>D</sub> = 0,77:', formula: 'D = 15,3 × 0,3 × 0,77 = 3,53 N' },
        { text: 'Sudut tali:', formula: 'tan β = (5,69 − 0,98) / 3,53, jadi β = 53,2°' },
        { text: 'Tegangan:', formula: 'T = √(4,71² + 3,53²) = 5,89 N' },
      ],
    },
    {
      heading: 'Mengapa sudutnya ada batasnya?',
      body: [
        'Pada angin kencang, berat menjadi tidak berarti dibanding L dan D. Karena L dan D sama-sama sebanding dengan v², perbandingannya tetap. Jadi talinya tidak pernah sampai tegak lurus, sekencang apa pun anginnya.',
      ],
      formulas: ['tan β<sub>batas</sub> = L / D = C<sub>L</sub> / C<sub>D</sub>'],
      steps: [
        { text: 'Sudut serang 15°:', formula: 'β paling besar 58,2°' },
      ],
    },
    {
      heading: 'Tinggi atau kuat?',
      body: [
        'Sudut serang yang kecil membuat hambatannya kecil, jadi talinya lebih tegak. Sudut serang yang besar menambah gaya angkat, tetapi hambatannya bertambah lebih cepat. Layang-layang jadi menarik lebih kuat dan terbang lebih rendah.',
      ],
    },
    {
      heading: 'Dari mana koefisiennya?',
      body: [
        'Layar dianggap pelat tipis yang datar. Sayap yang pendek dan lebar kehilangan sebagian gaya angkat karena udara bocor lewat tepinya. Pengaruh itu diwakili rasio aspek AR, yang di sini 1,6.',
      ],
      formulas: ['C<sub>L</sub> = C<sub>0</sub> / [1 + C<sub>0</sub> / (π AR)], C<sub>0</sub> = 2π α', 'C<sub>D</sub> = 1,28 sin α + C<sub>L</sub>² / (0,7 π AR)'],
    },
  ],
  tryThis: [
    'Naikkan angin dari 5 ke 10 m/s. Berapa kali lipat tegangannya, dan berapa derajat sudut talinya bertambah?',
    'Pada angin 5 m/s, bandingkan sudut serang 5° dan 25°. Mana yang talinya lebih tegak, dan mana yang menarik lebih kuat?',
    'Setel massa 300 g pada angin 5 m/s. Apa yang terjadi pada sudut tali dan tingginya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bridle'),
  sliders: [
    range('knot', 'Letak simpul dari hidung', '% tinggi', 4, 30, 1, 12),
    range('wind', 'Laju angin', 'm/s', 3, 12, 0.5, 5),
    range('tail', 'Panjang ekor', 'm', 0, 4, 0.5, 2),
    range('start', 'Sudut awal setelah hentakan angin', '°', 0, 40, 1, 25),
  ],
  lesson: [
    {
      heading: 'Poros layang-layang',
      body: [
        'Pesawat berputar terhadap pusat massanya. Layang-layang tidak: ia tertahan di simpul tempat tali kekang bertemu tali utama. Simpul itu porosnya, seperti engsel pada pintu. Tegangan tali bekerja tepat di poros, jadi tidak memberi torsi.',
        'Tekan Mulai untuk melihat layang-layang mencari sudutnya setelah dihentak angin.',
      ],
    },
    {
      heading: 'Dua torsi yang berlawanan',
      body: [
        'Dorongan udara bekerja di pusat tekanan dan berat bekerja di pusat massa. Pada contoh ini pusat tekanannya 27% dan pusat massanya 43% dari tinggi layar, diukur dari hidung. Keduanya di belakang simpul: berat menurunkan bagian belakang sehingga hidung terangkat, sedangkan udara mengangkat bagian belakang.',
      ],
      formulas: ['F p = W g<sub>L</sub>', 'p dan g<sub>L</sub>: lengan gaya terhadap simpul'],
    },
    {
      heading: 'Sudut serang memilih dirinya sendiri',
      body: [
        'Gaya udara bertambah bersama sudut serang, sedangkan berat tetap. Di satu sudut tertentu kedua torsinya sama besar.',
      ],
      steps: [
        { text: 'Simpul 12%, angin 5 m/s, ekor 2 m:', formula: 'seimbang di 11,5°' },
        { text: 'Angin 8 m/s:', formula: 'seimbang di 4,5°' },
        { text: 'Simpul digeser ke 18% (5 cm ke belakang):', formula: 'seimbang di 23,8°' },
      ],
    },
    {
      heading: 'Stabil atau tidak?',
      body: [
        'Lihat grafik torsinya. Bila garisnya turun saat memotong nol, sudut yang terlalu besar menghasilkan torsi yang menurunkan hidung, dan sebaliknya. Layang-layang selalu kembali. Bila garisnya tidak pernah memotong nol, hidungnya terus terangkat sampai layarnya berdiri menghadang angin.',
      ],
      formulas: ['stabil: Σ τ = 0 dan dτ / dα &lt; 0'],
    },
    {
      heading: 'Tugas ekor',
      body: [
        'Ekor tidak menambah gaya angkat, tetapi hambatannya menarik bagian belakang layar searah angin. Bila sudut serangnya terlalu besar, tarikan itu menurunkan hidung. Bila terlalu kecil, hidungnya dinaikkan. Pada simpul 12% dan angin kencang batasnya sekitar 13°.',
        'Pada layang-layang sungguhan, ekor terutama mencegah oleng ke kiri dan kanan. Gerak itu tidak dihitung di sini.',
      ],
    },
    {
      heading: 'Menyetel di lapangan',
      body: [
        'Bila angin lemah, simpul digeser sedikit ke belakang agar sudut serangnya lebih besar. Bila angin kencang, simpul digeser ke arah hidung agar tarikannya berkurang. Geseran 1 atau 2 cm sudah terasa.',
      ],
    },
  ],
  tryThis: [
    'Geser simpul ke 25% pada setelan awal lainnya. Apa yang terjadi pada grafik dan layang-layangnya?',
    'Mulai dari sudut 0° lalu dari 40°. Apakah sudut akhirnya sama?',
    'Setel simpul 20% dan angin 12 m/s, lalu bandingkan sudut seimbangnya dengan simpul 12%.',
  ],
};

const manifest: ModuleManifest = {
  id: 'kite',
  title: 'Layang-Layang',
  summary: 'Cari angin yang cukup untuk menaikkan layang-layang, ukur tarikan talinya, dan geser simpul tali kekang sampai terbangnya tenang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
