import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-mosfet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/tap'),
  sliders: [
    choice('topic', 'Percobaan', [['switch', 'Menyalakan lampu'], ['gate', 'Arus ke gerbang']]),
    range('gate', 'Tegangan gerbang', 'V', 0, 5, 0.1, 4),
    range('battery', 'Tegangan baterai lampu', 'V', 3, 9, 1, 6),
    range('size', 'Arus ke gerbang: kapasitansi gerbang', 'nF', 0.5, 2, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Keran untuk elektron',
      body: [
        'Keran air dibuka dengan memutar gagangnya. Air tidak lewat di dalam gagang itu. MOSFET bekerja mirip keran, tetapi untuk elektron, dan gagangnya adalah tegangan.',
        'Cip prosesor berisi miliaran MOSFET. Tiap MOSFET menjadi saklar yang bisa menyala dan mati tanpa bagian yang bergerak.',
      ],
    },
    {
      heading: 'Bagian-bagiannya',
      body: [
        'Elektron masuk dari source dan keluar di drain. Di antara keduanya ada silikon jenis p, yang hampir tidak punya elektron bebas. Di atasnya ada isolator tipis, lalu gerbang.',
        'Muatan positif di gerbang menarik elektron dan mendorong lubang menjauh. Lubang adalah tempat kosong yang ditinggalkan elektron. Bila tegangan gerbang cukup besar, elektron berkumpul tepat di bawah isolator dan menjadi jembatan. Jembatan ini disebut saluran.',
      ],
    },
    {
      heading: 'Harus melewati ambang',
      body: [
        'Tekan Mulai dan lihat tegangan gerbang naik dari 0. Sampai 2 V lampu tetap padam. Setelah itu saluran terbentuk dan lampu mulai menyala. Tegangan batas ini disebut ambang.',
        'Bila saluran masih tipis, saluran itulah yang membatasi arus. Bila sudah lebar, lampu yang membatasinya.',
      ],
      steps: [
        { text: 'Baterai 6 V, gerbang 2 V:', formula: 'arus 0 A, lampu padam' },
        { text: 'Gerbang 2,5 V:', formula: 'arus 0,13 A, lampu redup' },
        { text: 'Gerbang 4 V:', formula: 'arus 0,48 A, lampu terang' },
      ],
    },
    {
      heading: 'Gerbang hampir tidak memakan arus',
      body: [
        'Isolator menahan muatan, jadi gerbang dan silikon menyerupai kapasitor kecil. Pilih "Arus ke gerbang". Saat kendali dinyalakan, muatan masuk sebentar sampai gerbang penuh. Sesudah itu arusnya habis, tetapi lampu tetap menyala.',
        'Untuk mematikan lampu, muatan itu harus dikeluarkan lagi. Gerbang yang lebih kecil menampung lebih sedikit muatan, sehingga lebih cepat dinyalakan dan dimatikan.',
      ],
      formulas: ['Q = C V'],
      steps: [{ text: 'Gerbang 1 nF, 4 V:', formula: 'Q = 1 nF × 4 V = 4 nC' }],
    },
    {
      heading: 'Arah elektron dan arah arus',
      body: [
        'Elektron bergerak dari source ke drain. Arah arus listrik menurut perjanjian adalah kebalikannya, yaitu dari drain ke source. Keduanya menggambarkan kejadian yang sama.',
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Jenis di simulasi ini disebut MOSFET saluran n. Ada juga saluran p yang menyala dengan tegangan gerbang negatif. Pasangan keduanya menjadi dasar gerbang logika di modul Rangkaian Logika Digital.',
        'Isolator gerbang sangat tipis. Listrik statis dari jari bisa menembusnya. Karena itu teknisi memakai gelang pembumian saat memegang cip.',
      ],
    },
  ],
  tryThis: [
    'Dengan baterai 6 V, berapa tegangan gerbang terkecil yang membuat arus lampu mencapai 0,4 A? (2,9 V.)',
    'Atur gerbang 1,5 V lalu naikkan baterai dari 3 V ke 9 V. Apakah lampu menyala? (Tidak. Belum ada saluran.)',
    'Atur gerbang 2,5 V dan ubah baterai dari 3 V ke 9 V. Arusnya berubah? (Tidak, tetap 0,13 A. Saluran yang membatasinya.)',
    'Pada "Arus ke gerbang", ubah kapasitansi dari 0,5 nF menjadi 2 nF. Apa yang terjadi pada muatan dan lamanya arus? (Muatan 4 kali, dari 2 menjadi 8 nC pada 4 V, dan arusnya berlangsung 4 kali lebih lama.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/channel'),
  sliders: [
    choice('topic', 'Percobaan', [['curve', 'Kurva arus'], ['speed', 'Balapan panjang saluran']]),
    range('gate', 'Tegangan gerbang (V_GS)', 'V', 0, 2, 0.1, 1.5),
    range('drain', 'Tegangan drain (V_DS)', 'V', 0.1, 2, 0.1, 1.5),
    range('length', 'Panjang saluran (L)', 'µm', 2, 10, 1, 4),
  ],
  lesson: [
    {
      heading: 'Muatan di saluran',
      body: [
        'Gerbang, isolator, dan saluran membentuk kapasitor. Kapasitansi tiap satuan luasnya C_{ox}. Tegangan gerbang sampai ambang V_{T} dipakai untuk menyiapkan permukaan silikon. Hanya kelebihannya yang mengisi saluran dengan elektron.',
      ],
      formulas: ['Q = C<sub>ox</sub> (V<sub>GS</sub> − V<sub>T</sub>)', 'C<sub>ox</sub> = ε<sub>r</sub> ε<sub>0</sub> / t<sub>ox</sub>'],
      steps: [
        { text: 'Oksida SiO₂ setebal 4 nm, ε_{r} = 3,9:', formula: 'C<sub>ox</sub> = 8,63 mF/m²' },
        { text: 'V_{GS} = 1,5 V, V_{T} = 0,5 V:', formula: 'Q = 8,63 × 1 = 8,6 mC/m²' },
      ],
    },
    {
      heading: 'Daerah linear',
      body: [
        'Bila tegangan drain kecil, saluran bersifat seperti hambatan. Arusnya naik bersama tegangan drain. Tetapi tegangan di sepanjang saluran juga naik ke arah drain, sehingga selisihnya dengan gerbang mengecil. Muatan di dekat drain ikut menipis, dan kurvanya melengkung.',
      ],
      formulas: ['I = μ C<sub>ox</sub> (W/L) [(V<sub>GS</sub> − V<sub>T</sub>) V<sub>DS</sub> − ½ V<sub>DS</sub>²]'],
      steps: [
        { text: 'W = 10 µm, L = 4 µm, μ = 400 cm²/(V·s):', formula: 'μ C<sub>ox</sub> W/L = 863 µA/V²' },
        { text: 'V_{GS} = 1,5 V, V_{DS} = 0,5 V:', formula: 'I = 863 × (1 × 0,5 − 0,125) = 324 µA' },
      ],
    },
    {
      heading: 'Saluran terjepit',
      body: [
        'Saat V_{DS} mencapai V_{GS} − V_{T}, muatan di ujung drain habis. Ini disebut jepit (pinch-off). Elektron tidak berhenti. Di celah tipis dekat drain ada medan listrik kuat yang menarik mereka ke drain.',
        'Tegangan drain tambahan jatuh di celah itu, bukan di saluran. Karena itu arusnya tidak bertambah lagi. Transistor disebut jenuh.',
      ],
      formulas: ['I = ½ μ C<sub>ox</sub> (W/L) (V<sub>GS</sub> − V<sub>T</sub>)²'],
      steps: [
        { text: 'V_{GS} = 1,5 V:', formula: 'I = ½ × 863 × 1² = 432 µA, mulai V<sub>DS</sub> = 1 V' },
        { text: 'V_{GS} = 1 V:', formula: 'I = ½ × 863 × 0,5² = 108 µA, seperempatnya' },
      ],
    },
    {
      heading: 'Mengapa saluran pendek lebih cepat?',
      body: [
        'Laju elektron sebanding dengan medan, v = μ E, dan medannya kira-kira V/L. Saluran separuhnya berarti jarak separuh dan laju dua kali. Waktu tempuhnya menjadi seperempat.',
        'Waktu ini juga menunjukkan seberapa cepat transistor bisa mengisi gerbang transistor lain yang sama ukurannya. Muatan gerbang mengecil bersama L, sedangkan arus membesar.',
      ],
      formulas: ['t ≈ L / (μ V/L) = L² / (μ V)', 'V = nilai terkecil dari V<sub>DS</sub> dan V<sub>GS</sub> − V<sub>T</sub>'],
      steps: [
        { text: 'L = 4 µm, V = 1 V:', formula: 't = (4 × 10⁻⁶)² / (0,04 × 1) = 400 ps' },
        { text: 'L = 2 µm:', formula: 't = 100 ps, 4 kali lebih cepat, dan arusnya 2 kali: 863 µA' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model ini berlaku untuk saluran panjang. Mobilitas dianggap tetap, dan pemendekan saluran saat terjepit diabaikan. Pada transistor sungguhan arus jenuh masih naik sedikit.',
        'Rumus waktu tempuh adalah perkiraan. Di transistor yang jenuh, hitungan rincinya 4/3 kali lebih lama. Kabel dan beban lain juga memperlambat rangkaian.',
      ],
    },
  ],
  tryThis: [
    'Pada "Kurva arus" dengan V_{GS} = 1,5 V, berapa V_{DS} terkecil yang membuat saluran terjepit? (1 V.)',
    'Naikkan V_{GS} dari 1 V menjadi 1,5 V dengan V_{DS} = 1,5 V. Arusnya menjadi berapa kali? (4 kali, dari 108 menjadi 432 µA.)',
    'Dengan nilai awal, berapa panjang saluran yang memberi arus 863 µA? (2 µm.)',
    'Pada "Balapan panjang saluran", ubah L dari 2 µm menjadi 8 µm. Waktu tempuhnya menjadi berapa kali? (16 kali, dari 100 ps menjadi 1,6 ns.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/limits'),
  sliders: [
    choice('topic', 'Batas', [['swing', 'Bocor saat mati'], ['oxide', 'Isolator tipis'], ['shape', 'Bentuk gerbang'], ['speed', 'Laju tertinggi']]),
    range('temp', 'Bocor: suhu (T)', 'K', 250, 400, 10, 300),
    range('vt', 'Bocor: tegangan ambang (V_T)', 'V', 0.1, 0.5, 0.05, 0.3),
    range('ratio', 'Bocor: C_d / C_ox', '', 0, 1, 0.1, 0.2),
    range('eot', 'Isolator dan bentuk: tebal setara (EOT)', 'nm', 0.8, 2.5, 0.1, 1),
    choice('shape', 'Bentuk: gerbang', [['flat', 'Datar, satu sisi'], ['fin', 'FinFET, tiga sisi'], ['around', 'Melingkari saluran']]),
    range('length', 'Bentuk dan laju: panjang saluran (L)', 'nm', 10, 100, 1, 20),
  ],
  lesson: [
    {
      heading: 'Tidak pernah benar-benar mati',
      body: [
        'Di antara source dan drain ada bukit energi. Gerbang menurunkan bukit itu. Di bawah ambang bukitnya masih tinggi, tetapi energi panas elektron tersebar. Selalu ada sedikit elektron yang cukup berenergi untuk melewatinya.',
        'Akibatnya, arus di bawah ambang turun secara eksponensial, bukan langsung nol. S adalah tegangan gerbang yang diperlukan untuk mengubah arus sepuluh kali (satu orde).',
      ],
      formulas: ['S = ln 10 × (kT/q) × (1 + C<sub>d</sub>/C<sub>ox</sub>)', 'I = I<sub>ambang</sub> × 10<sup>(V<sub>GS</sub> − V<sub>T</sub>)/S</sup>'],
      steps: [
        { text: 'T = 300 K, C_{d} jauh lebih kecil daripada C_{ox}:', formula: 'S = 2,303 × 25,85 mV = 59,5 mV per orde' },
        { text: 'C_{d}/C_{ox} = 0,2:', formula: 'S = 59,5 × 1,2 = 71,4 mV per orde' },
        { text: 'V_{T} = 0,3 V, arus di ambang 100 nA (contoh):', formula: 'bocor = 100 nA × 10<sup>−0,3/0,0714</sup> = 6,3 pA' },
      ],
    },
    {
      heading: 'Mengapa tegangan tidak bisa terus diturunkan?',
      body: [
        'Tegangan ambang yang rendah membuat transistor cepat pada tegangan kecil. Tetapi setiap penurunan V_{T} sebesar S membuat bocoran sepuluh kali lebih besar. Dengan S = 71,4 mV, menurunkan V_{T} dari 0,3 V menjadi 0,2 V menaikkan bocoran dari 6,3 pA menjadi 158,5 pA. Bocoran satu transistor kecil, tetapi satu cip berisi miliaran.',
        'Pada suhu ruang S tidak bisa kurang dari sekitar 60 mV per orde selama elektron melewati bukit karena panas. Membuat bahan yang lebih baik tidak mengubah batas ini.',
      ],
    },
    {
      heading: 'Isolator setebal beberapa atom',
      body: [
        'Saluran yang pendek memerlukan gerbang yang kuat, sehingga isolatornya ikut ditipiskan. Pada tebal sekitar 1 nm, gelombang elektron masih tersisa di sisi seberang, dan elektron menerobos ke gerbang.',
        'Dalam model ini SiO₂ yang menipis 0,2 nm saja sudah bocor sepuluh kali lebih banyak.',
      ],
      formulas: ['bocor ∝ e<sup>−2κt</sup>, κ = √(2 m φ) / ħ'],
      steps: [
        { text: 'SiO₂, φ = 3,1 eV, m = 0,4 mₑ:', formula: '2κ = 11,4 per nm' },
        { text: 'Dari 2 nm menjadi 1 nm:', formula: 'e<sup>11,4</sup> = 9 × 10⁴ kali lebih bocor' },
      ],
    },
    {
      heading: 'Bahan high-k',
      body: [
        'Kapasitansi bergantung pada ε_{r}/t. Bahan dengan ε_{r} besar, seperti HfO₂, boleh lebih tebal dengan kapasitansi yang sama. Lapisan tebal lebih sulit diterobos.',
        'Tebal setara (EOT) adalah tebal SiO₂ yang memberi kapasitansi sama. Di antara silikon dan HfO₂ biasanya tetap ada SiO₂ tipis. Di sini tebalnya 0,5 nm. Produsen cip mulai memakai isolator berbahan hafnium sekitar tahun 2007.',
      ],
      formulas: ['EOT = t<sub>SiO₂</sub> + t<sub>high-k</sub> × 3,9 / ε<sub>r</sub>'],
      steps: [
        { text: 'EOT 1 nm dengan ε_{r} = 22:', formula: 't<sub>high-k</sub> = 0,5 × 22 / 3,9 = 2,8 nm' },
        { text: 'Bocoran model dibanding SiO₂ 2 nm:', formula: '3,6 kali, bukan 9 × 10⁴ kali' },
      ],
    },
    {
      heading: 'Drain ikut campur',
      body: [
        'Di saluran yang pendek, medan dari drain menjangkau sampai ke tengah dan ikut menurunkan bukit. Gerbang kehilangan kuasa, dan transistor bocor. Jangkauan drain digambarkan dengan panjang alami λ.',
        'λ mengecil bila silikonnya tipis, isolatornya tipis, dan gerbang menutup lebih banyak sisi. Itulah alasan FinFET berbentuk sirip dan transistor terbaru dibungkus gerbang dari semua sisi. Aturan praktisnya, L paling sedikit sekitar 5λ.',
      ],
      formulas: ['λ = √[(ε<sub>Si</sub>/ε<sub>ox</sub>) t<sub>Si</sub> t<sub>ox</sub> / n]', 'pengaruh drain di tengah = 1 / [2 cosh(L/2λ)]'],
      steps: [
        { text: 'Silikon 8 nm, EOT 1 nm, satu sisi (n = 1):', formula: 'λ = √24 = 4,9 nm, jadi L paling sedikit 24,5 nm' },
        { text: 'Tiga sisi (n = 3):', formula: 'λ = 2,8 nm, L paling sedikit 14,1 nm' },
        { text: 'Semua sisi (n = 4):', formula: 'λ = 2,4 nm, L paling sedikit 12,2 nm' },
      ],
    },
    {
      heading: 'Elektron punya laju tertinggi',
      body: [
        'Di medan yang kuat, elektron terus menabrak getaran kisi silikon dan kehilangan energi. Lajunya mendekati batas, sekitar 80 km/s di saluran. Rumus v = μE tidak berlaku lagi.',
        'Akibatnya, waktu tempuh kini sebanding dengan L, bukan L². Memendekkan saluran masih mempercepat, tetapi untungnya lebih kecil daripada dulu.',
      ],
      formulas: ['v = μE / (1 + μE / v<sub>maks</sub>)'],
      steps: [
        { text: 'L = 20 nm, V = 0,7 V:', formula: 'μE = 1.400 km/s, tetapi v = 76 km/s' },
        { text: 'Waktu tempuh:', formula: '0,26 ps. Pada L = 10 nm: 0,13 ps, 2,1 kali lebih cepat' },
      ],
    },
    {
      heading: 'Arti "3 nm"',
      body: [
        'Nama seperti "7 nm" atau "3 nm" adalah nama generasi pembuatan. Nama itu bukan ukuran bagian mana pun di transistor. Jarak antargerbang pada generasi "3 nm" sekitar 45–48 nm, dan gerbangnya sendiri lebih panjang daripada 3 nm.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Keempat batas ini terjadi bersamaan di transistor sungguhan dan saling memengaruhi. Di sini masing-masing dihitung sendiri. Penerowongan dihitung tanpa medan listrik dan cacat bahan. λ memakai model satu dimensi. Angka bahan dan ukuran adalah contoh, bukan data satu produk.',
      ],
    },
  ],
  tryThis: [
    'Pada "Bocor saat mati", berapa V_{T} terkecil yang menjaga bocoran di bawah 1 pA dengan nilai awal lainnya? (0,4 V, bocor 0,25 pA.)',
    'Naikkan suhu dari 300 K menjadi 400 K pada V_{T} = 0,3 V. Bocoran menjadi berapa kali? (Sekitar 11 kali, dari 6,3 menjadi 70,8 pA.)',
    'Pada "Isolator tipis", berapa EOT terkecil agar SiO₂ tidak lebih bocor daripada pembanding? (2 nm.) Berapa untuk HfO₂? (1,1 nm.)',
    'Pada "Bentuk gerbang" dengan EOT 1 nm, berapa L terpendek yang masih dikuasai gerbang untuk ketiga bentuk? (25, 15, dan 13 nm.)',
    'Pada "Laju tertinggi", bandingkan L = 100 nm dan L = 10 nm. Kapan membagi dua panjang saluran lebih menguntungkan? (Pada 100 nm: 2,3 kali. Pada 10 nm: hanya 2 kali.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'mosfet',
  title: 'MOSFET: Saklar di Dalam Cip',
  summary: 'Buka saluran elektron dengan tegangan gerbang, lihat saluran terjepit, lalu perkecil transistor sampai elektron mulai bocor.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
