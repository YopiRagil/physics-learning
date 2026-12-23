import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-hydraulics-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/jack'),
  sliders: [
    range('load', 'Massa beban', 'kg', 200, 2000, 50, 1000),
    range('small', 'Diameter piston kecil', 'cm', 1, 4, 0.5, 2),
    range('large', 'Diameter piston besar', 'cm', 8, 20, 1, 12),
  ],
  lesson: [
    {
      heading: 'Mengangkat mobil dengan tangan',
      body: [
        'Tekanan pada minyak di ruang tertutup diteruskan sama besar ke segala arah. Ini hukum Pascal. Piston besar punya luas lebih besar, jadi gayanya lebih besar.',
        'Tekan Mulai untuk memompa enam kali.',
      ],
      formulas: ['F<sub>1</sub> / A<sub>1</sub> = F<sub>2</sub> / A<sub>2</sub>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Beban 1.000 kg, piston kecil 2 cm, piston besar 12 cm.',
      ],
      steps: [
        { text: 'Berat beban:', formula: '1.000 × 9,81 = 9.810 N' },
        { text: 'Perbandingan luas:', formula: '(12 / 2)<sup>2</sup> = 36' },
        { text: 'Gaya tekan yang perlu:', formula: '9.810 / 36 = 272,5 N' },
      ],
    },
    {
      heading: 'Harganya: jarak',
      body: [
        'Minyak yang keluar dari piston kecil sama banyaknya dengan minyak yang masuk ke piston besar. Piston kecil turun 15 cm, beban hanya naik 15 / 36 = 0,42 cm. Usahanya tetap sama.',
      ],
      steps: [
        { text: 'Usaha tanganmu:', formula: '272,5 × 0,15 = 40,9 J' },
        { text: 'Usaha pada beban:', formula: '9.810 × 0,00417 = 40,9 J' },
      ],
    },
    {
      heading: 'Katup satu arah',
      body: [
        'Karena naiknya sedikit, dongkrak dipompa berkali-kali. Katup membiarkan minyak masuk ke silinder besar, tetapi tidak membiarkannya kembali. Saat piston kecil ditarik, ia mengambil minyak baru dari tangki.',
      ],
    },
    {
      heading: 'Keselamatan',
      body: [
        'Jangan pernah berada di bawah mobil yang hanya ditahan dongkrak. Bila segelnya bocor, beban bisa turun tiba-tiba. Selalu pasang penyangga.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan piston kecil menjadi 1 cm. Berapa gaya tekannya, dan berapa pompaan untuk naik 10 cm?',
    'Dua kali lipatkan massa beban. Apakah naiknya tiap pompaan berubah?',
    'Cari ukuran piston yang membuat gaya tekan untuk 2.000 kg kurang dari 100 N.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/brakes'),
  sliders: [
    range('pedal', 'Gaya pada pedal', 'N', 20, 400, 10, 200),
    range('piston', 'Diameter piston rem', 'cm', 3, 6, 0.5, 5),
    range('gas', 'Gas di dalam pipa', 'cm³', 0, 15, 1, 0),
  ],
  lesson: [
    {
      heading: 'Dari pedal ke roda',
      body: [
        'Pedal bekerja sebagai tuas yang melipatkan gaya kakimu 4 kali. Gaya itu menekan minyak di silinder utama. Minyak meneruskan tekanannya ke piston di setiap roda, dan piston menjepitkan kampas ke cakram.',
        'Tekan Mulai untuk mengerem dari 60 km/jam.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pedal ditekan 200 N, diameter silinder utama 2 cm, piston rem 5 cm.',
      ],
      steps: [
        { text: 'Tekanan minyak:', formula: '4 × 200 / (3,14 × 10<sup>−4</sup>) = 2,55 MPa' },
        { text: 'Gaya tiap kampas:', formula: '2,55 × 10<sup>6</sup> × 19,6 × 10<sup>−4</sup> = 5.000 N' },
        { text: 'Perlambatan mobil 1.200 kg:', formula: '5,3 m/s<sup>2</sup>' },
        { text: 'Jarak berhenti dari 16,7 m/s:', formula: 'v<sup>2</sup> / 2a = 26 m' },
      ],
    },
    {
      heading: 'Mengapa memakai minyak',
      body: [
        'Cairan hampir tidak bisa dimampatkan, jadi gerak pedal langsung sampai ke kampas. Tekanannya juga sama di semua roda, sehingga mobil tidak menyimpang saat direm.',
      ],
    },
    {
      heading: 'Gas di dalam pipa berbahaya',
      body: [
        'Gas mudah dimampatkan. Sebagian gerak pedal hanya habis untuk memampatkan gas, sehingga pedal terasa empuk. Bila gasnya banyak, pedal mentok ke lantai sebelum tekanannya cukup. Gas bisa berasal dari udara yang masuk, atau dari minyak rem yang mendidih karena terlalu panas.',
      ],
      formulas: ['p V = tetap (suhu tetap)'],
    },
    {
      heading: 'Roda mengunci',
      body: [
        'Rem yang terlalu kuat membuat roda berhenti berputar, padahal mobil masih meluncur. Mobil yang rodanya mengunci sulit dibelokkan. Sistem ABS mengurangi dan menambah tekanan rem berkali-kali tiap detik supaya roda tetap berputar.',
      ],
    },
  ],
  tryThis: [
    'Berapa gaya pedal yang mulai membuat roda mengunci?',
    'Masukkan gas 5 cm³ pada 200 N. Apa yang berubah: perlambatannya, atau gerak pedalnya?',
    'Tambah gas sampai pedal mentok. Apakah menekan lebih kuat menolong?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lifter'),
  sliders: [
    range('load', 'Massa beban', 'ton', 1, 20, 1, 8),
    range('piston', 'Diameter silinder', 'cm', 6, 15, 1, 10),
    range('flow', 'Debit pompa', 'L/menit', 10, 80, 5, 40),
    range('hose', 'Diameter dalam selang', 'mm', 8, 20, 1, 12),
  ],
  lesson: [
    {
      heading: 'Tekanan memberi gaya, debit memberi laju',
      body: [
        'Pada ekskavator, mesin memutar pompa yang mengalirkan minyak ke silinder. Beban menentukan tekanan yang diperlukan. Debit pompa menentukan seberapa cepat silinder bergerak.',
        'Tekan Mulai untuk mengangkat beban setinggi 1 m.',
      ],
      formulas: ['p = m g / A', 'v = Q / A', 'P = p Q'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Beban 8 ton, silinder 10 cm, debit 40 L/menit.',
      ],
      steps: [
        { text: 'Luas piston:', formula: '78,5 cm<sup>2</sup>' },
        { text: 'Tekanan di silinder:', formula: '8.000 × 9,81 / 0,00785 = 9,99 MPa' },
        { text: 'Laju naik:', formula: '(0,04 / 60) / 0,00785 = 0,085 m/s' },
        { text: 'Daya untuk mengangkat:', formula: '78.480 × 0,0849 = 6,7 kW' },
      ],
    },
    {
      heading: 'Kehilangan tekanan di selang',
      body: [
        'Minyak kental bergesekan dengan dinding selang. Kehilangan tekanannya dihitung dengan persamaan Darcy–Weisbach. Pada aliran tenang f = 64/Re; pada aliran bergolak di pipa halus f ≈ 0,316/Re pangkat 0,25.',
      ],
      formulas: ['Δp = f (L / D) (ρ v<sup>2</sup> / 2)', 'Re = ρ v D / η'],
      steps: [
        { text: 'Selang 12 mm:', formula: 'v = 5,9 m/s, Re = 1.538, Δp = 0,31 MPa' },
        { text: 'Selang 8 mm:', formula: 'v = 13,3 m/s, Re = 2.308, Δp = 2,6 MPa' },
      ],
    },
    {
      heading: 'Katup pengaman',
      body: [
        'Pompa terus mendorong minyak walaupun silinder tertahan, sehingga tekanan bisa naik sampai selang pecah. Katup pengaman membuka pada 25 MPa dan membuang minyak kembali ke tangki. Saat itu semua daya pompa berubah menjadi panas.',
      ],
    },
    {
      heading: 'Memilih ukuran',
      body: [
        'Silinder yang lebih besar memerlukan tekanan lebih kecil, tetapi bergerak lebih lambat pada debit yang sama. Selang yang lebih lebar membuang lebih sedikit daya, tetapi lebih berat dan mahal.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan selang menjadi 8 mm dan naikkan debit menjadi 80 L/menit. Berapa efisiensinya?',
    'Beban 20 ton dengan silinder 10 cm tidak terangkat. Berapa diameter terkecil yang berhasil?',
    'Gandakan debit. Apakah tekanan di silinder ikut berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'hydraulics',
  title: 'Hidrolik: Dongkrak, Rem, dan Alat Berat',
  summary: 'Angkat satu ton dengan tangan, injak rem mobil, dan gerakkan silinder alat berat dengan minyak.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
