import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-osmosis-design.md. Numbers in the lessons match the screen.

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

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/sides'),
  sliders: [
    choice('topic', 'Percobaan', [['tank', 'Bak bersekat'], ['cell', 'Sel sayuran']]),
    range('left', 'Bak: gula di kiri', 'mg/L', 0, 200, 50, 0),
    range('right', 'Bak: gula di kanan', 'mg/L', 0, 200, 50, 100),
    range('salt', 'Sayuran: garam di air', 'g per 100 mL', 0, 4, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Sekat yang pilih-pilih',
      body: [
        'Bak ini dibagi dua oleh membran, yaitu lapisan tipis dengan lubang yang sangat kecil. Molekul air bisa lewat, sedangkan gula tidak. Membran seperti ini disebut semipermeabel.',
        'Tekan Mulai. Air bergerak ke dua arah, tetapi yang menuju sisi bergula lebih banyak. Permukaan di sisi itu naik. Peristiwa ini disebut osmosis.',
      ],
      steps: [
        { text: 'Kiri air murni, kanan 100 mg gula per liter:', formula: 'kanan naik, selisih akhir 6,7 cm' },
        { text: 'Kanan 200 mg gula per liter:', formula: 'selisih akhir 12,3 cm' },
      ],
    },
    {
      heading: 'Apakah gula menyedot air?',
      body: [
        'Tidak. Gula, garam, dan zat terlarut lain memberi hasil yang hampir sama bila banyak partikelnya sama, asalkan larutannya encer. Jadi penyebabnya bukan tarikan khusus dari gula.',
        'Partikel gula terus bergerak dan terpental dari membran. Setiap kali terpental, gula ikut mendorong air di dekatnya menjauhi membran. Akibatnya dorongan air di mulut lubang pada sisi bergula sedikit lebih lemah, dan air dari sisi lain terdorong masuk.',
      ],
    },
    {
      heading: 'Kapan berhenti?',
      body: [
        'Makin tinggi air di satu sisi, makin kuat tekanannya di membran. Kenaikan berhenti saat tambahan tekanan itu mengimbangi pengaruh gula. Molekul air tetap menyeberang, tetapi sama banyak ke dua arah.',
        'Bila kedua sisi sama pekat, tinggi air tidak berubah.',
      ],
    },
    {
      heading: 'Mengapa sayuran layu di air garam?',
      body: [
        'Sayuran tersusun dari sel. Isinya air dengan banyak zat terlarut, dibungkus membran, lalu dilindungi dinding sel yang kuat. Pilih "Sel sayuran".',
        'Di air tawar, air masuk ke sel dan menekan dindingnya dari dalam. Sel menjadi kencang dan sayuran terasa renyah. Karena itu selada yang agak layu bisa segar lagi setelah direndam air dingin.',
        'Di air garam yang pekat, lebih banyak air yang keluar. Isi sel mengerut dan lepas dari dinding, jadi sayuran lemas dan berair. Itulah yang terjadi saat membuat acar timun.',
      ],
      steps: [
        { text: 'Air garam 0,5%:', formula: 'sel tetap penuh dan kencang' },
        { text: 'Air garam 2%:', formula: 'isi sel tinggal 44%' },
      ],
    },
    {
      heading: 'Contoh lain',
      body: [
        'Ikan asin dan manisan buah lebih awet. Garam atau gula yang pekat membuat air keluar dari bakteri dan jamur, sehingga mereka sulit tumbuh.',
        'Telur yang kulitnya sudah larut dalam cuka masih terbungkus membran. Telur itu membesar di air tawar dan mengerut di sirop. Cuci tangan setelah memegangnya, dan jangan dimakan.',
      ],
    },
  ],
  tryThis: [
    'Isi kiri 100 mg/L dan kanan 200 mg/L. Sisi mana yang naik? (Kanan, selisih 5,4 cm.)',
    'Buat kedua sisi sama pekat. Apakah tingginya berubah? (Tidak.)',
    'Pada sel sayuran, cari kadar garam terkecil di slider yang membuat isi sel mengerut. (1%.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pressure'),
  sliders: [
    choice('topic', 'Percobaan', [['column', 'Kolom yang naik'], ['squeeze', 'Memeras air laut']]),
    choice('solute', 'Kolom: zat terlarut', [['sugar', 'Gula pasir'], ['salt', 'Garam dapur']]),
    range('amount', 'Kolom: kepekatan', 'mmol/L', 1, 50, 1, 10),
    range('celsius', 'Suhu', '°C', 5, 60, 5, 25),
    range('salinity', 'Air laut: garam', 'g/L', 5, 60, 5, 35),
    range('pressure', 'Air laut: tekanan pompa', 'bar', 0, 80, 1, 55),
  ],
  lesson: [
    {
      heading: 'Tekanan osmotik',
      body: [
        'Larutan di dalam kantong membran dicelupkan ke air murni. Air masuk, dan larutan naik di pipa sampai tekanan kolomnya menghentikan aliran. Tekanan yang diperlukan untuk menghentikan osmosis disebut tekanan osmotik, Π.',
        'Untuk larutan encer, rumusnya ditemukan van \'t Hoff. Bentuknya mirip rumus gas ideal.',
      ],
      formulas: ['Π = i c R T', 'R = 8,314 J/(mol K), T dalam kelvin, c dalam mol/m³'],
      steps: [
        { text: 'Gula 10 mmol/L = 10 mol/m³ pada 25 °C:', formula: 'Π = 1 × 10 × 8,314 × 298,15 = 24.790 Pa' },
      ],
    },
    {
      heading: 'Berapa tinggi kolomnya?',
      body: ['Saat seimbang, tekanan kolom ρgh sama dengan Π. Larutan yang encer pun bisa mendorong air naik beberapa meter.'],
      formulas: ['h = Π / (ρ g)'],
      steps: [
        { text: 'Gula 10 mmol/L:', formula: 'h = 24.790 / (997 × 9,807) = 2,54 m' },
        { text: 'Pada 60 °C:', formula: 'Π = 27,7 kPa, h = 2,83 m' },
      ],
    },
    {
      heading: 'Yang dihitung adalah banyaknya partikel',
      body: [
        'Garam dapur terurai menjadi dua ion, Na⁺ dan Cl⁻. Satu mol garam memberi dua mol partikel, jadi i = 2. Gula tidak terurai, jadi i = 1.',
        'Pada kepekatan yang sama, garam memberi tekanan dua kali lipat. Jenis partikelnya hampir tidak berpengaruh selama larutannya encer.',
      ],
      steps: [
        { text: 'Garam 10 mmol/L pada 25 °C:', formula: 'Π = 49,6 kPa, h = 5,07 m' },
      ],
    },
    {
      heading: 'Osmosis terbalik',
      body: [
        'Pilih "Memeras air laut". Tanpa pompa, air tawar masuk ke air garam. Bila air garam ditekan melebihi tekanan osmotiknya, arahnya berbalik: air tawar keluar dan garam tertinggal. Cara ini dipakai untuk membuat air tawar dari air laut.',
        'Air garam 35 g/L kira-kira sepekat air laut. Pabrik air laut memakai sekitar 40 sampai 82 bar supaya alirannya cukup cepat.',
      ],
      formulas: ['air tawar diperas bila P &gt; Π'],
      steps: [
        { text: 'Garam 35 g/L:', formula: 'c = 35.000 / 58,44 = 599 mol/m³' },
        { text: 'Tekanan osmotiknya pada 25 °C:', formula: 'Π = 2 × 599 × 8,314 × 298,15 = 29,7 bar' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus van \'t Hoff hanya tepat untuk larutan encer. Untuk air laut hasilnya sekitar 8% terlalu tinggi: nilai sebenarnya sekitar 27 bar. Air laut juga berisi garam lain, tidak hanya garam dapur.',
        'Membrannya dianggap sempurna. Membran sungguhan melewatkan sedikit garam.',
      ],
    },
  ],
  tryThis: [
    'Berapa kepekatan garam yang memberi tinggi sama dengan gula 40 mmol/L pada 25 °C? (20 mmol/L, tingginya 10,1 m.)',
    'Pada air garam 35 g/L dan 25 °C, cari tekanan pompa terkecil di slider yang menghasilkan air tawar. (30 bar.)',
    'Naikkan suhu ke 60 °C. Apakah 30 bar masih cukup? (Tidak, tekanan osmotiknya menjadi 33,2 bar.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/limits'),
  sliders: [
    choice('topic', 'Yang diamati', [['work', 'Kerja memeras'], ['flux', 'Aliran di membran'], ['strong', 'Larutan pekat']]),
    range('salinity', 'Memeras dan aliran: garam', 'g/L', 10, 60, 5, 35),
    range('recovery', 'Memeras: air yang diambil', '%', 10, 80, 10, 50),
    range('pressure', 'Aliran: tekanan pompa', 'bar', 20, 80, 5, 55),
    range('area', 'Aliran: luas membran', 'm²', 10, 100, 10, 40),
    range('molality', 'Pekat: garam per kg air', 'mol/kg', 0.5, 6, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Asal tekanan osmotik',
      body: [
        'Pada saat seimbang, potensial kimia air sama di kedua sisi membran. Zat terlarut menurunkan potensial kimia air, sedangkan tekanan menaikkannya. Tekanan osmotik adalah tekanan yang tepat menutup penurunan itu.',
        'Di sini a adalah aktivitas air dan V_w volume molarnya. Untuk larutan encer, ln a ≈ −(mol partikel / mol air), dan rumusnya kembali menjadi i c R T.',
      ],
      formulas: ['Π = −(R T / V<sub>w</sub>) ln a'],
    },
    {
      heading: 'Kerja terkecil untuk memisahkan garam',
      body: [
        'Bayangkan pompa yang tekanannya selalu hanya sedikit di atas tekanan osmotik. Saat bagian r dari air sudah diambil, garamnya terkumpul di sisa air, sehingga tekanan osmotiknya naik menjadi Π₀/(1 − r).',
        'Luas hijau pada grafik adalah kerja totalnya. Dibagi banyaknya air tawar, hasilnya adalah energi terkecil per meter kubik. Mesin apa pun, dengan cara apa pun, tidak bisa memakai energi lebih sedikit.',
      ],
      formulas: ['w = (1/r) ∫<sub>0</sub><sup>r</sup> Π₀/(1 − x) dx = (Π₀/r) ln[1/(1 − r)]'],
      steps: [
        { text: 'Mengambil sangat sedikit air (r → 0), 35 g/L:', formula: 'w = Π₀ = 2,97 MJ/m³ = 0,82 kWh/m³' },
        { text: 'Mengambil 50%:', formula: 'w = 0,82 × ln 2 / 0,5 = 1,14 kWh/m³' },
        { text: 'Mengambil 80%:', formula: 'w = 1,66 kWh/m³' },
      ],
    },
    {
      heading: 'Mengapa pabrik memakai lebih banyak',
      body: [
        'Satu pompa bertekanan tetap harus sejak awal sekuat yang dibutuhkan tetes terakhir. Kelebihan tekanannya terbuang menjadi panas. Itu persegi merah pada grafik.',
        'Pabrik sungguhan memakai sekitar 3 kWh/m³. Selain itu ada gesekan, pompa yang tidak sempurna, dan penyaringan awal.',
      ],
      formulas: ['w<sub>tetap</sub> = Π₀ / (1 − r)'],
      steps: [
        { text: '35 g/L, diambil 50%:', formula: '59,4 bar, w = 1,65 kWh/m³' },
      ],
    },
    {
      heading: 'Hubungannya dengan entropi',
      body: [
        'Garam yang tersebar di banyak air punya lebih banyak susunan daripada garam yang terkumpul di sedikit air. Pada larutan ideal, ion-ionnya berperilaku seperti gas yang dimampatkan dari volume V menjadi V(1 − r). Kerja terkecil sama dengan T dikali penurunan entropinya.',
        'Kebalikannya juga berlaku. Bila air sungai bertemu air laut, entropi naik, dan sebagian energinya bisa diambil sebagai listrik.',
      ],
      formulas: ['W = T |ΔS| = n R T ln[1/(1 − r)], n = mol ion'],
      steps: [
        { text: '1 m³ air garam 35 g/L berisi ion:', formula: 'n = 2 × 599 = 1.198 mol' },
        { text: 'Diambil separuh:', formula: 'W = 1.198 × 8,314 × 298,15 × 0,693 = 2,06 MJ' },
        { text: 'Untuk 0,5 m³ air tawar:', formula: '2,06 / 0,5 = 4,12 MJ/m³ = 1,14 kWh/m³' },
      ],
    },
    {
      heading: 'Aliran lewat membran',
      body: [
        'Aliran air J sebanding dengan selisih tekanan pompa dan tekanan osmotik. Pilih "Aliran di membran": air garam mengalir di atas membran, dan sepanjang jalan ia makin pekat.',
        'Karena itu alirannya melemah menuju ujung. Menambah luas membran tidak bisa melewati batas Π₀/(1 − r) = P, seberapa pun luasnya.',
      ],
      formulas: ['J = A (P − Π)', 'r<sub>maks</sub> = 1 − Π₀/P'],
      steps: [
        { text: '35 g/L, 55 bar, batasnya:', formula: '1 − 29,7/55 = 46%' },
        { text: 'Luas 20 m² untuk 1 m³ air garam per jam:', formula: 'didapat 34,6%, rata-rata 17,3 L/m² per jam' },
        { text: 'Luas 40 m²:', formula: 'didapat 44,2%, rata-rata 11,1 L/m² per jam' },
        { text: 'Luas 80 m²:', formula: 'didapat 46%, rata-rata 5,7 L/m² per jam' },
      ],
    },
    {
      heading: 'Saat rumus ideal gagal',
      body: [
        'Koefisien osmotik φ membandingkan hasil ukur dengan rumus ideal. Pada garam yang tidak terlalu pekat, ion positif dan negatif saling menarik, sehingga pengaruhnya berkurang dan φ di bawah 1.',
        'Pada larutan pekat, setiap ion mengikat beberapa molekul air di sekelilingnya, dan ruang yang ditempati ion juga mulai terasa. Air yang bebas tinggal sedikit, φ naik di atas 1, dan tekanannya jauh lebih besar daripada ramalan ideal.',
      ],
      formulas: ['Π = φ i m ρ R T, m = mol garam per kg air'],
      steps: [
        { text: 'm = 1 mol/kg, φ = 0,936:', formula: '46,3 bar, rumus ideal 49,4 bar' },
        { text: 'm = 6 mol/kg (hampir jenuh), φ = 1,273:', formula: '377,6 bar, rumus ideal 296,6 bar' },
        { text: 'Molekul air untuk tiap ion pada m = 6:', formula: '55,5 / 12 = 4,6' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Kerja dan aliran di atas memakai rumus ideal, jadi untuk air laut hasilnya sekitar 8% terlalu tinggi. Pada membran sungguhan, garam menumpuk di dekat permukaannya sehingga tekanan osmotik di sana lebih besar. Hal itu dan garam yang bocor tidak dihitung.'],
    },
  ],
  tryThis: [
    'Pada "Kerja memeras" dengan 35 g/L, sampai berapa persen air bisa diambil bila pompanya paling kuat 80 bar? (60%, perlu 74 bar.)',
    'Pada "Aliran di membran" dengan 35 g/L dan 40 m², cari tekanan terkecil di slider yang memberi lebih dari 50% air tawar. (65 bar.)',
    'Pada "Larutan pekat", di mana rumus ideal hampir tepat? Apakah itu berarti larutannya ideal? (Sekitar 2 sampai 2,5 mol/kg. Tidak, dua pengaruh yang berlawanan kebetulan saling menutupi.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'osmosis',
  title: 'Osmosis dan Tekanan Osmotik',
  summary: 'Lihat air menyeberangi membran dan sayuran menjadi layu, ukur tekanan osmotiknya, lalu peras air tawar dari air laut.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
