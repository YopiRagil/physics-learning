// Draft lesson text: needs review by a physics reviewer before public release. See docs/specs/2026-12-30-josephson-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([option, text]) => ({ value: option, label: text })),
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cross'),
  sliders: [
    choice('topic', 'Yang diamati', [['current', 'Menaikkan arus'], ['thickness', 'Menebalkan lapisan']]),
    choice('bridge', 'Menaikkan arus: penghubungnya', [['thin', 'Isolator 1 nm'], ['metal', 'Kawat biasa'], ['thick', 'Isolator 5 nm']]),
    range('current', 'Arus yang dialirkan', 'µA', 0, 150, 5, 60),
    range('thickness', 'Menebalkan: tebal lapisan', 'nm', 1, 1.6, 0.05, 1.2),
  ],
  lesson: [
    { heading: 'Isolator yang dilewati arus', body: [
      'Isolator biasanya menahan arus. Tetapi bila dua superkonduktor hanya dipisahkan isolator setebal beberapa atom, arus bisa menyeberang tanpa perlu tegangan sama sekali. Susunan ini disebut sambungan Josephson.',
      'Brian Josephson meramalkannya pada tahun 1962, saat masih mahasiswa berusia 22 tahun. Beberapa bulan kemudian Philip Anderson dan John Rowell melaporkan pengamatannya.',
    ] },
    { heading: 'Yang menyeberang adalah pasangan', body: [
      'Di dalam superkonduktor, elektron berjalan berpasangan dan semua pasangan bergerak seirama sebagai satu gelombang. Ekor gelombang itu merembes sedikit ke dalam isolator.',
      'Bila isolatornya cukup tipis, ekor dari kiri dan kanan bertemu. Kedua sisi lalu terhubung menjadi satu, dan pasangan bisa lewat tanpa kehilangan energi.',
    ] },
    { heading: 'Ada batasnya', body: ['Setiap sambungan punya arus terbesar yang bisa lewat tanpa tegangan, namanya arus kritis. Di atas batas itu sebagian arus terpaksa dibawa elektron tunggal lewat jalan biasa, jadi muncul tegangan dan panas.'], steps: [
      { text: 'Arus 60 µA, batas 100 µA.', formula: '60 &lt; 100, jadi <b>V = 0</b>' },
      { text: 'Arus 120 µA. Hambatan jalan biasa 2 Ω.', formula: 'V = 2 × √(120² − 100²) = <b>133 µV</b>' },
      { text: 'Kawat biasa 2 Ω dengan arus 60 µA.', formula: 'V = 2 × 60 = <b>120 µV</b>' },
    ] },
    { heading: 'Mengapa harus sangat tipis', body: ['Ekor gelombang mengecil sangat cepat di dalam isolator. Dalam contoh ini, menambah tebal 0,1 nm saja, kurang dari ukuran satu atom, membuat batas arusnya turun hampir tiga kali.'], steps: [
      { text: 'Tebal 1 nm.', formula: '<b>100 µA</b>' },
      { text: 'Tebal 1,1 nm.', formula: '100 ÷ 2,79 = <b>36 µA</b>' },
      { text: 'Tebal 1,2 nm.', formula: '36 ÷ 2,79 = <b>12,9 µA</b>' },
    ] },
  ],
  tryThis: [
    'Pada Menaikkan arus dengan isolator 1 nm, cari arus terkecil yang memunculkan tegangan. (105 µA, karena batasnya 100 µA.)',
    'Alirkan 60 µA lewat isolator 1 nm, lalu ganti dengan kawat biasa. Mana yang menimbulkan panas? (Hanya kawat biasa: 7,2 nW.)',
    'Pada Menebalkan lapisan dengan arus 30 µA, cari lapisan paling tebal yang tegangannya masih nol. (1,1 nm: batasnya 36 µA. Pada 1,15 nm batasnya tinggal 22 µA.)',
    'Berapa kali batas arus turun bila tebalnya naik dari 1 nm ke 1,6 nm? (Sekitar 468 kali.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/phase'),
  sliders: [
    choice('topic', 'Yang diamati', [['pendulum', 'Fase sebagai bandul'], ['slope', 'Arus naik lalu turun'], ['steps', 'Anak tangga tegangan']]),
    range('current', 'Bandul: arus', '% batas', 0, 200, 5, 120),
    range('capacitance', 'Naik lalu turun: kapasitansi', 'pF', 0.5, 20, 0.5, 5),
    range('frequency', 'Anak tangga: frekuensi', 'GHz', 40, 100, 5, 70),
    range('power', 'Anak tangga: kuat gelombang mikro', '% batas', 0, 200, 10, 100),
  ],
  lesson: [
    { heading: 'Beda fase', body: [
      'Gelombang pasangan di kiri dan kanan punya irama masing-masing. Selisih iramanya disebut beda fase φ. Dua aturan Josephson menghubungkan φ dengan arus dan tegangan.',
    ], formulas: [
      'I = I<sub>c</sub> sin φ',
      'V = (Φ<sub>0</sub> / 2π) dφ/dt, Φ<sub>0</sub> = h / 2e',
    ] },
    { heading: 'Sebuah bandul yang dipuntir', body: [
      'Persamaan fase sama bentuknya dengan persamaan bandul. Arus berperan sebagai puntiran, sudut bandul sebagai fase, dan laju putarnya sebagai tegangan.',
      'Puntiran kecil hanya membuat bandul miring lalu diam: ada arus, tidak ada tegangan. Puntiran yang terlalu besar membuat bandul berputar terus: tegangan muncul sebagai denyut yang berulang.',
    ], steps: [
      { text: 'Arus 50% dari batas.', formula: 'sin φ = 0,5, jadi φ = <b>30°</b>' },
      { text: 'Arus 120% dari batas, batas 100 µA dan hambatan 2 Ω.', formula: 'V = 200 µV × √(1,2² − 1) = <b>132,7 µV</b>' },
      { text: 'Banyaknya putaran tiap detik.', formula: '0,1327 mV × 483,6 GHz/mV = <b>64,2 GHz</b>' },
    ] },
    { heading: 'Sambungan yang punya ingatan', body: [
      'Dua superkonduktor yang berhadapan juga menyimpan muatan seperti kapasitor. Kapasitansi bekerja seperti massa pada bola. Bola yang sudah menggelinding sulit berhenti, jadi tegangan tetap ada walau arusnya sudah turun di bawah batas.',
      'Ukurannya adalah angka Stewart-McCumber β_c. Di bawah sekitar 1, jalan naik dan turun sama. Jauh di atas 1, keduanya berbeda.',
    ], formulas: [
      'β<sub>c</sub> = 2π I<sub>c</sub> R² C / Φ<sub>0</sub>',
      'untuk β<sub>c</sub> besar: I<sub>kembali</sub> ≈ 4 I<sub>c</sub> / (π √β<sub>c</sub>)',
    ], steps: [
      { text: 'Kapasitansi 5 pF.', formula: 'β<sub>c</sub> = <b>6,1</b>' },
      { text: 'Perkiraan arus saat tegangan hilang.', formula: '4 ÷ (π × √6,1) = 0,52, hitungan lengkapnya sekitar <b>50%</b>' },
    ] },
    { heading: 'Volt dari frekuensi', body: [
      'Sinari sambungan dengan gelombang mikro, dan putaran fase bisa terkunci pada irama gelombang itu: tepat satu, dua, atau tiga putaran tiap getaran. Tegangannya lalu diam di anak tangga yang tetap walau arusnya digeser. Sidney Shapiro melaporkannya pada tahun 1963.',
      'Tinggi anak tangga hanya bergantung pada frekuensi, h, dan e, bukan pada bahan atau ukuran sambungan. Karena itu lembaga pengukuran memakainya sebagai acuan volt. Satu anak tangga sangat kecil, jadi ribuan sambungan disusun berderet. Pada 1989, NIST di Amerika Serikat sudah membuat rangkaian 19.000 sambungan untuk 12 V.',
    ], formulas: ['V<sub>n</sub> = n f / K<sub>J</sub>, K<sub>J</sub> = 2e/h = 483.597,85 GHz/V'], steps: [
      { text: 'Gelombang mikro 70 GHz, anak tangga pertama.', formula: '70 ÷ 483.597,85 V = <b>144,75 µV</b>' },
      { text: 'Banyaknya sambungan untuk 1 V, dibulatkan ke atas.', formula: '1 ÷ 0,00014475 ≈ <b>6.909 buah</b>' },
    ] },
  ],
  tryThis: [
    'Pada Fase sebagai bandul, atur arus agar bandul berhenti miring 30°. (50% dari batas.)',
    'Naikkan arus dari 105% ke 200%. Berapa kali frekuensinya naik? (Dari 31 GHz ke 167,5 GHz, sekitar 5,4 kali.)',
    'Pada Arus naik lalu turun, cari kapasitansi yang membuat jalan naik dan turun sama. (0,5 pF, dengan β_c sekitar 0,6.)',
    'Pada Anak tangga tegangan, cari frekuensi yang membuat anak tangga pertama paling dekat dengan 100 µV. (50 GHz, yaitu 103,39 µV.)',
    'Dengan 70 GHz, bandingkan kuat gelombang 50% dan 150%. Apa yang berubah? (Lebar anak tangga pertama naik dari sekitar 40% ke 90%, tingginya tetap 144,75 µV.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/field'),
  sliders: [
    choice('topic', 'Yang diamati', [['single', 'Satu sambungan'], ['double', 'Dua sambungan dalam cincin'], ['meter', 'Mengukur medan lemah']]),
    range('field', 'Satu: medan magnet', 'mT', 0, 5, 0.05, 0.8),
    range('width', 'Satu: lebar sambungan', 'µm', 5, 20, 1, 10),
    range('flux', 'Cincin: fluks di lubang', 'Φ₀', 0, 2, 0.05, 0.4),
    range('second', 'Cincin: kekuatan sambungan kedua', '%', 40, 100, 10, 100),
    range('coil', 'Mengukur: garis tengah kumparan', 'mm', 5, 30, 1, 20),
  ],
  lesson: [
    { heading: 'Medan memutar fase di sepanjang sambungan', body: [
      'Medan magnet membuat beda fase tidak sama di setiap tempat. Dari satu tepi ke tepi lain fasenya berputar, satu putaran penuh untuk setiap kuantum fluks Φ₀ yang menembus sambungan.',
      'Di sebagian tempat arus lalu mengalir maju, di tempat lain mundur. Yang terukur hanya jumlahnya. Polanya sama dengan pola cahaya dari satu celah.',
    ], formulas: [
      'Φ = B w (2λ + d)',
      'I<sub>c</sub> = I<sub>c0</sub> |sin(πΦ/Φ<sub>0</sub>) / (πΦ/Φ<sub>0</sub>)|',
    ], steps: [
      { text: 'Tebal yang ditembus medan, contoh film niobium.', formula: '2 × 84 + 1 = 169 nm' },
      { text: 'Medan untuk satu Φ₀, lebar 10 µm.', formula: '2,068 × 10<sup>−15</sup> ÷ (10<sup>−5</sup> × 1,69 × 10<sup>−7</sup>) = <b>1,22 mT</b>' },
      { text: 'Pada 0,8 mT.', formula: 'Φ = 0,65 Φ<sub>0</sub>, batasnya tinggal <b>43%</b>' },
    ] },
    { heading: 'Dua sambungan seperti dua celah', body: [
      'Pasang dua sambungan dalam satu cincin. Arus dari keduanya dijumlahkan seperti dua panah, dan medan yang lewat lubang cincin memutar panah kedua. Lubangnya jauh lebih luas daripada sambungannya, jadi satu Φ₀ tercapai pada medan yang jauh lebih kecil.',
      'Bila kedua sambungan sama kuat, jumlahnya bisa nol. Bila tidak, selalu ada sisa.',
    ], formulas: [
      'I<sub>c</sub> = √(I<sub>1</sub>² + I<sub>2</sub>² + 2 I<sub>1</sub> I<sub>2</sub> cos(2πΦ/Φ<sub>0</sub>))',
      'I<sub>1</sub> = I<sub>2</sub>: I<sub>c</sub> = 2 I<sub>1</sub> |cos(πΦ/Φ<sub>0</sub>)|',
    ], steps: [
      { text: 'Sama kuat, fluks 0,4 Φ₀.', formula: '|cos(0,4 × 180°)| = <b>31%</b>' },
      { text: 'Sambungan kedua 60%, fluks 0,5 Φ₀.', formula: '(1 − 0,6) ÷ (1 + 0,6) = <b>25%</b>' },
    ] },
    { heading: 'Seberapa kecil medan yang bisa dibaca', body: [
      'Alat ini bernama SQUID, dan sudah muncul di modul Superkonduktor. Karena Φ₀ sangat kecil dan sepersekian juta darinya masih terbaca, SQUID termasuk pengukur medan magnet yang paling peka.',
      'Kumparan yang lebih besar menangkap lebih banyak fluks. Alat perekam medan otak mencapai sekitar 2 sampai 3 fT untuk pengukuran 1 detik, sedangkan medan dari korteks sekitar 10 fT. Medan Bumi miliaran kali lebih besar, jadi pengukurannya dilakukan di ruang berpelindung.',
    ], formulas: ['B<sub>min</sub> = δΦ / (k A)'], steps: [
      { text: 'Kumparan 20 mm.', formula: 'A = π × (10 mm)² = 3,14 cm²' },
      { text: 'Derau contoh 5 × 10⁻⁶ Φ₀, dan k = 1% fluks yang sampai.', formula: 'B<sub>min</sub> = <b>3,3 fT</b>' },
    ] },
    { heading: 'Sambungan di dalam qubit', body: [
      'Pada bandul biasa, ayunan kecil punya jarak tingkat energi yang sama. Sambungan Josephson membuat jaraknya sedikit berbeda, sehingga dua tingkat terbawah bisa dipakai sendiri sebagai 0 dan 1. Banyak qubit superkonduktor dibuat dengan cara ini. Lanjutannya ada di modul Spin dan Qubit.',
    ] },
    { heading: 'Yang disederhanakan', body: [
      'Sambungan sungguhan tidak selalu rata, jadi titik nolnya sering tidak tepat nol. Arus cincin juga membuat medan sendiri. Selain itu, superkonduktor di sekitarnya bisa memusatkan medan, sehingga medan di sambungan lebih besar daripada medan di luar.',
    ] },
  ],
  tryThis: [
    'Pada Satu sambungan dengan lebar 10 µm, cari medan pertama yang membuat batas arusnya hampir nol. (Sekitar 1,2 mT.)',
    'Dengan lebar 20 µm, apakah medan untuk nol pertama lebih besar atau lebih kecil? (Lebih kecil, sekitar 0,6 mT, karena sambungannya menangkap fluks dua kali lebih banyak.)',
    'Pada Dua sambungan dengan fluks 0,5 Φ₀, turunkan sambungan kedua ke 40%. Berapa sisa batasnya? (43%, yaitu 0,6 ÷ 1,4.)',
    'Pada Mengukur medan lemah, cari kumparan terkecil yang deraunya masih di bawah sinyal korteks 10 fT. (12 mm, dengan 9,1 fT.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'josephson',
  title: 'Sambungan Josephson: Arus Tanpa Tegangan',
  summary: 'Alirkan arus menembus isolator tanpa tegangan, lihat fasenya berputar seperti bandul, lalu ukur medan magnet yang sangat lemah.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
