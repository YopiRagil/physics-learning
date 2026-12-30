import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-battery-design.md and 2026-12-30-battery-charging-materials-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/dasar'),
  sliders: [
    choice('topic', 'Percobaan', [['cell', 'Membuat baterai'], ['recharge', 'Pakai lalu isi ulang']]),
    {
      id: 'minus',
      label: 'Membuat: kutub negatif',
      kind: 'choice',
      options: [
        { value: 'magnesium', label: 'Magnesium' },
        { value: 'zinc', label: 'Seng' },
        { value: 'iron', label: 'Besi' },
      ],
      default: 'zinc',
    },
    {
      id: 'plus',
      label: 'Membuat: kutub positif',
      kind: 'choice',
      options: [
        { value: 'copper', label: 'Tembaga' },
        { value: 'silver', label: 'Perak' },
      ],
      default: 'copper',
    },
    range('load', 'Membuat: hambatan lampu (R)', 'Ω', 1, 20, 1, 5),
    choice('kind', 'Isi ulang: jenis baterai', [['lithium', 'Litium-ion'], ['alkaline', 'Alkalin (sekali pakai)']]),
  ],
  lesson: [
    {
      heading: 'Dua logam yang berebut elektron',
      body: [
        'Sebagian logam lebih mudah melepas elektron daripada yang lain. Seng mudah melepasnya, tembaga lebih kuat menariknya. Bila keduanya dihubungkan kabel, elektron mengalir dari seng ke tembaga lewat lampu.',
        'Tekan Mulai dan ikuti elektron biru di kabel.',
      ],
    },
    {
      heading: 'Apa yang terjadi di dalam larutan?',
      body: [
        'Atom seng yang kehilangan elektron larut menjadi ion. Di sisi lain, ion tembaga menangkap elektron dan mengendap sebagai logam. Dinding berpori membiarkan ion lewat supaya muatannya tetap seimbang.',
      ],
      formulas: ['Zn → Zn²⁺ + 2e⁻', 'Cu²⁺ + 2e⁻ → Cu'],
    },
    {
      heading: 'Tegangan dari dua potensial',
      body: [
        'Setiap logam punya potensial baku. Tegangan baterai (GGL) adalah selisihnya, jadi hanya bergantung pada pasangan logamnya, bukan pada ukurannya.',
      ],
      formulas: ['ε = E°(+) − E°(−)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Seng dan tembaga dengan lampu 5 Ω. Hambatan di dalam baterainya 0,5 Ω.',
      ],
      steps: [
        { text: 'GGL-nya:', formula: '0,34 − (−0,76) = 1,10 V' },
        { text: 'Arusnya:', formula: '1,10 / (5 + 0,5) = 0,20 A' },
        { text: 'Seng yang larut dalam 1 jam:', formula: '0,20 × 3.600 × 65,4 / (2 × 96.485) = 0,24 g' },
      ],
    },
    {
      heading: 'Mengapa baterai bisa habis?',
      body: [
        'Energi listriknya berasal dari zat yang bereaksi. Bila sengnya habis atau ion tembaganya habis, arus berhenti.',
      ],
    },
    {
      heading: 'Benarkah baterai menyimpan listrik?',
      body: [
        'Sebenarnya tidak. Baterai menyimpan energi kimia. Listrik baru dibuat saat baterai dipakai.',
        'Bayangkan batu yang diangkat ke atas bukit. Batu itu menyimpan energi, dan energinya keluar saat ia menggelinding turun. Di dalam baterai, elektron yang ingin pindah dari satu bahan ke bahan lain berperan seperti batu itu.',
        'Elektron tidak bisa lewat bagian dalam baterai, karena cairannya hanya meneruskan ion. Jalan satu-satunya adalah kabel di luar. Selama kabelnya belum tersambung, reaksinya hampir berhenti dan energinya tersimpan.',
        'Banyaknya elektron di dalam baterai penuh dan baterai kosong praktis sama. Yang berbeda adalah letaknya, jadi yang habis adalah energinya.',
      ],
      formulas: ['dipakai: energi kimia → energi listrik + panas', 'diisi: energi listrik → energi kimia + panas'],
    },
    {
      heading: 'Bagaimana baterai diisi ulang?',
      body: [
        'Pilih "Pakai lalu isi ulang", lalu tekan Mulai. Saat baterai dipakai, elektron mengalir lewat lampu, dan ion litium pindah dari grafit ke oksida.',
        'Pengisi daya memaksa keduanya berbalik arah, seperti mendorong batu kembali ke atas bukit. Setelah ion dan elektron kembali ke tempat semula, baterai siap dipakai lagi.',
      ],
    },
    {
      heading: 'Mengapa ada baterai sekali pakai?',
      body: [
        'Baterai alkalin untuk remot atau jam memakai seng. Saat dipakai, seng berubah menjadi seng oksida. Bila dipaksa balik, bahannya tidak kembali ke susunan semula dan bisa terbentuk gas. Baterainya bisa bocor atau pecah.',
        'Pada baterai isi ulang, ion hanya keluar masuk celah bahan. Rangka bahannya tetap, sehingga bisa dibalik ratusan sampai ribuan kali.',
      ],
    },
    {
      heading: 'Atom apa saja di dalam baterai?',
      body: [
        'Setiap baterai punya tiga bagian: bahan yang mudah melepas elektron (−), bahan yang kuat menarik elektron (+), dan elektrolit yang hanya dilewati ion.',
      ],
      steps: [
        { text: 'Alkalin (remot, jam), 1,5 V:', formula: 'seng Zn | kalium hidroksida KOH | mangan dioksida MnO₂' },
        { text: 'Aki (motor, mobil), sekitar 2 V tiap sel:', formula: 'timbal Pb | asam sulfat H₂SO₄ | timbal dioksida PbO₂' },
        { text: 'Litium-ion (ponsel, laptop), sekitar 3,7 V:', formula: 'grafit C berisi Li | garam litium dalam pelarut organik | oksida seperti LiCoO₂' },
      ],
    },
    {
      heading: 'Mengapa litium begitu disukai?',
      body: [
        'Litium adalah logam paling ringan. Atomnya punya satu elektron terluar yang sangat mudah lepas. Setelah elektron itu lepas, ionnya kecil, sehingga mudah menyelip ke celah bahan lain.',
        'Kekurangannya, logam litium bereaksi dengan air. Karena itu isi baterai litium harus tertutup rapat.',
      ],
    },
    {
      heading: 'Memakai baterai dengan aman',
      body: [
        'Pakai pengisi daya yang sesuai. Jangan mengisi baterai sekali pakai, dan jangan menusuk, membakar, atau menyambung langsung kedua kutubnya.',
        'Bila baterai menggembung, bocor, atau sangat panas, berhenti memakainya. Jangan buang baterai bekas ke tempat sampah biasa. Bawa ke tempat pengumpulan baterai atau limbah elektronik.',
      ],
    },
  ],
  tryThis: [
    'Pasangan mana yang memberi tegangan paling besar? Berapa volt? (Magnesium dan perak, 3,17 V.)',
    'Kecilkan hambatan lampu. Mengapa sengnya lebih cepat larut? (Arusnya lebih besar, jadi lebih banyak atom seng yang harus melepas elektron tiap detik.)',
    'Apakah tegangan menjadi dua kali bila elektrodanya dibuat dua kali lebih besar? (Tidak. Rumusnya hanya berisi potensial kedua logam. Elektroda yang besar hanya membuat baterai tahan lebih lama.)',
    'Pada "Pakai lalu isi ulang", ke mana arah elektron di kabel saat dipakai dan saat diisi? (Saat dipakai dari kutub negatif ke positif. Saat diisi berbalik, didorong masuk ke kutub negatif.)',
    'Ganti ke baterai alkalin. Apa yang terjadi pada isinya saat dihubungkan ke pengisi? (Tetap 10%. Sengnya sudah menjadi seng oksida dan muncul gas, jadi jangan diisi.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/menengah'),
  sliders: [
    choice('topic', 'Percobaan', [['pack', 'Menyusun baterai'], ['charger', 'Mengisi daya'], ['metals', 'Membandingkan logam']]),
    {
      id: 'arrangement',
      label: 'Menyusun: susunan',
      kind: 'choice',
      options: [
        { value: 'series', label: 'Seri' },
        { value: 'parallel', label: 'Paralel' },
      ],
      default: 'series',
    },
    range('count', 'Menyusun: jumlah baterai', 'buah', 1, 6, 1, 4),
    range('internal', 'Menyusun: hambatan dalam tiap baterai (r)', 'Ω', 0.1, 1, 0.1, 0.3),
    range('load', 'Menyusun: hambatan lampu (R)', 'Ω', 0.5, 20, 0.5, 10),
    range('supply', 'Mengisi: tegangan pengisi', 'V', 3.3, 4.5, 0.05, 4.2),
    range('capacity', 'Mengisi dan logam: kapasitas', 'Ah', 1, 5, 0.5, 4),
    choice('metal', 'Logam kutub negatif', [['lithium', 'Litium'], ['sodium', 'Natrium'], ['magnesium', 'Magnesium'], ['aluminium', 'Aluminium'], ['zinc', 'Seng'], ['lead', 'Timbal']]),
  ],
  lesson: [
    {
      heading: 'Baterai punya hambatan sendiri',
      body: [
        'Arus juga harus melewati isi baterai. Sebagian tegangan hilang di sana, dan energinya memanaskan baterai. Makin besar arus, makin turun tegangan di kutubnya.',
        'Tekan Mulai untuk mengecilkan hambatan lampu dari 20 Ω sampai 0,5 Ω.',
      ],
      formulas: ['V = ε − I r', 'I = ε / (R + r)'],
    },
    {
      heading: 'Seri atau paralel?',
      body: [
        'Susunan seri menjumlahkan tegangan, tetapi juga menjumlahkan hambatan dalam. Susunan paralel tidak menaikkan tegangan, tetapi hambatan dalamnya mengecil, sehingga sanggup memberi arus besar.',
      ],
      formulas: ['seri: nε dan nr', 'paralel: ε dan r/n'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Empat baterai 1,5 V seri, r = 0,3 Ω tiap baterai, lampu 10 Ω.',
      ],
      steps: [
        { text: 'GGL dan hambatan dalam susunan:', formula: '4 × 1,5 = 6 V dan 4 × 0,3 = 1,2 Ω' },
        { text: 'Arusnya:', formula: '6 / (10 + 1,2) = 0,54 A' },
        { text: 'Tegangan pada lampu:', formula: '6 − 0,54 × 1,2 = 5,36 V' },
      ],
    },
    {
      heading: 'Daya paling besar',
      body: [
        'Lampu menerima daya terbesar saat hambatannya sama dengan hambatan dalam. Namun pada keadaan itu separuh energinya terbuang di dalam baterai, jadi alat biasa memakai beban yang jauh lebih besar.',
      ],
      formulas: ['P<sub>maks</sub> = ε² / (4 r)'],
    },
    {
      heading: 'Syarat mengisi: tegangan pengisi lebih tinggi',
      body: [
        'Arus hanya masuk ke baterai bila tegangan pengisi lebih tinggi daripada GGL baterai. Selisihnya, dibagi hambatan, menentukan besar arusnya.',
        'Makin penuh baterai, makin tinggi GGL-nya. Selisihnya mengecil dan arusnya ikut mengecil. Itu sebabnya pengisian melambat menjelang penuh.',
      ],
      formulas: ['I = (V<sub>pengisi</sub> − ε) / R'],
      steps: [
        { text: 'Pengisi 4,2 V, baterai litium terisi 40% (ε = 3,65 V), hambatan rangkaian 0,5 Ω:', formula: 'I = (4,2 − 3,65) / 0,5 = 1,1 A' },
        { text: 'Saat baterai terisi 80% (ε = 4 V):', formula: 'I = (4,2 − 4) / 0,5 = 0,4 A' },
      ],
    },
    {
      heading: 'Mengapa tidak boleh lebih dari 4,2 V?',
      body: [
        'Pada sel litium-ion yang umum, tegangan lebih dari 4,2 V menarik terlalu banyak litium dari oksida dan merusak susunannya. Elektrolit juga mulai terurai, dan panasnya bisa memicu kebakaran. Rangkaian pengaman di dalam baterai memutus arus sebelum itu terjadi.',
      ],
    },
    {
      heading: 'Membaca mAh, Wh, dan watt',
      body: [
        'Kapasitas dalam mAh menunjukkan banyaknya muatan. Untuk mendapat energinya dalam Wh, kalikan dengan tegangan. Watt pada pengisi menunjukkan energi yang dikirim tiap detik.',
      ],
      formulas: ['E (Wh) = kapasitas (Ah) × tegangan (V)', 't ≈ E / (P × efisiensi)'],
      steps: [
        { text: 'Baterai ponsel 4.000 mAh, 3,8 V:', formula: 'E = 4 × 3,8 = 15,2 Wh' },
        { text: 'Pengisi 20 W dengan contoh efisiensi 85%:', formula: 't = 15,2 / (20 × 0,85) = 0,89 jam' },
        { text: 'Sungguhnya lebih lama, karena daya dikurangi menjelang penuh.' },
      ],
    },
    {
      heading: 'Sifat atom untuk kutub negatif',
      body: [
        'Pilih "Membandingkan logam". Enam kubus itu menyimpan muatan yang sama. Ada tiga sifat yang menentukan.',
        'Pertama, seberapa mudah atom melepas elektron. Makin negatif potensial bakunya, makin besar tegangan yang bisa dihasilkan.',
        'Kedua, massa atomnya. Atom yang ringan memberi lebih banyak muatan tiap gram. Ketiga, banyaknya elektron yang dilepas tiap atom.',
      ],
      formulas: ['muatan tiap gram = n F / M'],
      steps: [
        { text: 'Litium, 1 elektron, 6,94 g/mol:', formula: '96.485 / (3.600 × 6,94) = 3,86 Ah/g' },
        { text: 'Timbal, 2 elektron, 207,2 g/mol:', formula: '2 × 96.485 / (3.600 × 207,2) = 0,26 Ah/g' },
        { text: 'Untuk muatan yang sama, timbal 15 kali lebih berat:', formula: '3,86 / 0,26 ≈ 15' },
      ],
    },
    {
      heading: 'Mengapa tidak semuanya memakai litium?',
      body: [
        'Setiap bahan punya kelebihan. Natrium melimpah di air laut, tetapi atomnya lebih berat dan ionnya lebih besar. Seng murah dan tahan di dalam larutan berair. Timbal berat, tetapi murah dan sanggup memberi arus besar untuk menyalakan mesin.',
        'Magnesium dan aluminium melepas dua dan tiga elektron. Di atas kertas itu bagus. Masalahnya, ion bermuatan besar tertarik kuat oleh atom di sekitarnya, sehingga sulit bergerak di dalam bahan padat.',
      ],
    },
  ],
  tryThis: [
    'Pakai lampu 1 Ω dan empat baterai (r = 0,3 Ω). Susunan mana yang memberi daya lebih besar? (Seri, 7,44 W. Paralel hanya 1,95 W.)',
    'Dengan satu baterai (r = 0,5 Ω), cari hambatan lampu yang memberi daya terbesar. (0,5 Ω, sama dengan hambatan dalamnya; dayanya 1,13 W.)',
    'Tegangan baterai tua terukur normal tanpa beban, tetapi jatuh saat dipakai. Besaran apa yang berubah? (Hambatan dalamnya naik.)',
    'Pada "Mengisi daya", turunkan tegangan pengisi menjadi 3,65 V. Berapa arusnya? (Nol, karena sama dengan GGL baterai yang terisi 40%.)',
    'Dengan kapasitas 4 Ah, bandingkan pengisi 4 V dan 4,2 V. Sampai isi berapa pengisian berhenti? (Sekitar 77% dan 97%.)',
    'Pada "Membandingkan logam" dengan 4 Ah, berapa gram litium dan berapa gram timbal yang diperlukan? (1,04 g dan 15,5 g.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lanjut'),
  sliders: [
    choice('topic', 'Percobaan', [['lithium', 'Mengosongkan'], ['steps', 'Mengisi dua tahap'], ['hosts', 'Bahan penyimpan ion']]),
    range('capacity', 'Kapasitas', 'Ah', 1, 5, 0.5, 3),
    range('rate', 'Laju arus (kali kapasitas per jam)', 'C', 0.2, 3, 0.2, 1),
    range('resistance', 'Hambatan dalam (R)', 'mΩ', 20, 80, 5, 50),
    choice('anode', 'Bahan: kutub negatif', [['graphite', 'Grafit'], ['titanate', 'Titanat'], ['metal', 'Logam litium']]),
    choice('cathode', 'Bahan: kutub positif', [['cobalt', 'Kobalt oksida'], ['phosphate', 'Besi fosfat']]),
  ],
  lesson: [
    {
      heading: 'Ion yang berpindah rumah',
      body: [
        'Dalam baterai litium-ion tidak ada logam yang larut. Ion litium menyelip di antara lapisan grafit. Saat baterai dipakai, ion keluar dan menyelip di lapisan oksida logam, sedangkan elektronnya lewat kabel. Saat diisi, arahnya dibalik.',
        'Tekan Mulai untuk mengosongkan baterai.',
      ],
    },
    {
      heading: 'Tegangan turun perlahan',
      body: [
        'Tegangan tanpa arus bergantung pada banyaknya litium di tiap sisi, dari sekitar 4,2 V saat penuh sampai 3 V saat hampir kosong. Saat dipakai, tegangan turun lagi sebesar I R.',
      ],
      formulas: ['V = V<sub>diam</sub> − I R'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Kapasitas 3 Ah, laju 1C, hambatan 50 mΩ, isi tersisa separuh.',
      ],
      steps: [
        { text: 'Arus 1C berarti habis dalam satu jam:', formula: 'I = 1 × 3 = 3 A' },
        { text: 'Tegangan yang hilang:', formula: '3 × 0,050 = 0,15 V' },
        { text: 'Tegangan di kutub:', formula: '3,73 − 0,15 = 3,58 V' },
        { text: 'Panas selama satu jam:', formula: '3² × 0,050 × 1 = 0,45 Wh, dari 10,8 Wh yang keluar' },
      ],
    },
    {
      heading: 'Mengapa ponsel bisa mati sebelum 0%?',
      body: [
        'Alat berhenti saat tegangannya menyentuh batas bawah. Bila hambatan dalam naik karena baterai menua atau dingin, batas itu tercapai lebih awal, padahal litiumnya masih ada.',
      ],
    },
    {
      heading: 'Reaksi yang bisa dibalik',
      body: [
        'Panah ke kanan terjadi saat baterai dipakai, panah ke kiri saat diisi. Atom karbon, kobalt, dan oksigen tetap di tempatnya. Hanya litium dan elektron yang pindah.',
      ],
      formulas: ['(−) LiC₆ ⇌ C₆ + Li⁺ + e⁻', '(+) CoO₂ + Li⁺ + e⁻ ⇌ LiCoO₂'],
    },
    {
      heading: 'Mengisi dalam dua tahap',
      body: [
        'Pilih "Mengisi dua tahap". Pada tahap pertama, pengisi menjaga arus tetap. Tegangan di kutub naik sampai 4,2 V.',
        'Pada tahap kedua, tegangan ditahan di 4,2 V. Arus mengecil sendiri karena selisihnya dengan tegangan diam makin kecil. Pengisian berhenti saat arusnya tinggal beberapa persen.',
      ],
      formulas: ['tahap 1: V = V<sub>diam</sub> + I R', 'tahap 2: I = (4,2 V − V<sub>diam</sub>) / R'],
      steps: [
        { text: 'Kapasitas 3 Ah, laju 1C, hambatan 50 mΩ. Tahap 1 berakhir saat:', formula: 'V<sub>diam</sub> = 4,2 − 3 × 0,05 = 4,05 V, isi 85% pada menit ke-51' },
        { text: 'Tahap 2 mengisi sisanya, sampai isi 99%:', formula: '27 menit lagi, seluruhnya 78 menit' },
      ],
    },
    {
      heading: 'Pengisian cepat dan penuaan',
      body: [
        'Laju 3C tidak membuat pengisian tiga kali lebih cepat. Tahap 1 berakhir pada isi 53%, dan panasnya lebih dari dua kali. Karena itu iklan pengisian cepat biasanya menyebut waktu sampai 50% atau 80%.',
        'Bila arus terlalu besar atau baterai di bawah 0 °C, ion tidak sempat masuk ke grafit. Litium lalu mengendap sebagai logam di permukaannya. Endapan ini mengurangi kapasitas dan bisa tumbuh menjadi jarum yang menghubungkan kedua kutub.',
        'Baterai menua lebih cepat bila panas atau lama dibiarkan penuh. Menyimpannya dalam keadaan terisi sebagian di tempat sejuk memperlambat penuaan.',
      ],
    },
    {
      heading: 'Bahan yang menyimpan ion',
      body: [
        'Pilih "Bahan penyimpan ion". Bahan baterai litium bekerja seperti rak: ion masuk dan keluar tanpa merobohkan raknya. Bentuk raknya berbeda-beda.',
      ],
      steps: [
        { text: 'Grafit: lapisan karbon. Satu litium untuk enam karbon.', formula: 'LiC₆, 372 mAh/g, sekitar 0,2 V terhadap logam litium' },
        { text: 'Litium kobalt oksida: lapisan. Hanya sekitar separuh litiumnya boleh keluar supaya lapisannya tidak rusak.', formula: 'LiCoO₂, sekitar 140 mAh/g, 3,9 V' },
        { text: 'Litium besi fosfat: terowongan lurus. Oksigennya terikat kuat pada fosfor, jadi lebih tahan panas.', formula: 'LiFePO₄, sekitar 170 mAh/g, 3,45 V' },
        { text: 'Litium titanat: rangka tiga arah yang ukurannya hampir tidak berubah.', formula: 'Li₄Ti₅O₁₂, sekitar 175 mAh/g, 1,5 V' },
      ],
    },
    {
      heading: 'Seperti apa bahan yang ideal?',
      body: [
        '1. Selisih potensialnya besar. Kutub negatif mudah melepas elektron, kutub positif kuat menariknya, sehingga tegangannya tinggi.',
        '2. Ringan dan muat banyak ion, sehingga energi tiap kilogramnya besar.',
        '3. Ionnya kecil dan bermuatan satu, sehingga mudah bergerak di dalam bahan padat.',
        '4. Rangkanya terbuka dan tidak banyak mengembang atau menyusut. Rangka yang tetap utuh membuat baterai awet.',
        '5. Meneruskan elektron sekaligus ion. Bila tidak, hambatan dalamnya besar.',
        '6. Tidak terus bereaksi dengan elektrolit. Pada grafit, reaksi pertama membentuk lapisan tipis yang melindunginya. Lapisan ini disebut SEI.',
        '7. Aman saat panas, tidak beracun, melimpah, dan murah.',
        'Elektrolit punya syarat sendiri: meneruskan ion, menahan elektron, dan tidak terurai pada tegangan kerja baterai. Air murni mulai terurai pada 1,23 V. Karena itu sel litium memakai pelarut organik, yang sayangnya mudah terbakar.',
      ],
    },
    {
      heading: 'Tidak ada bahan yang sempurna',
      body: [
        'Logam litium paling ringan dan memberi tegangan tertinggi, tetapi saat diisi ia bisa tumbuh menjadi jarum. Titanat sangat awet, tetapi energinya hanya sekitar separuh karena tegangannya rendah. Besi fosfat lebih awet dan stabil, tetapi butuh ruang lebih besar.',
        'Jadi bahan dipilih menurut kebutuhan. Ponsel memerlukan baterai yang kecil, sedangkan bus dan penyimpan listrik rumah lebih memerlukan umur panjang dan keamanan.',
      ],
      formulas: ['energi tiap kg = V / (1/q₋ + 1/q₊)'],
      steps: [
        { text: 'Grafit dan kobalt oksida:', formula: 'V = 3,9 − 0,2 = 3,7 V' },
        { text: 'Muatan tiap gram kedua bahan bersama:', formula: '1 / (1/372 + 1/140) = 102 mAh/g' },
        { text: 'Energinya, belum termasuk bagian lain:', formula: '3,7 × 102 ≈ 376 Wh/kg' },
        { text: 'Sel litium-ion utuh hanya sekitar 160–300 Wh/kg, karena masih ada elektrolit, lembar logam, dan wadah.' },
      ],
    },
  ],
  tryThis: [
    'Pada "Mengosongkan", naikkan laju dari 1C ke 3C. Berapa energi yang keluar sekarang, dan ke mana sisanya? (Dari 10,8 menjadi 9,6 Wh. Sekitar 1,3 Wh menjadi panas, dan 4% isi tertinggal.)',
    'Dengan 3C dan kapasitas 3 Ah, naikkan hambatan ke 80 mΩ. Berapa persen isi yang tertinggal? (17%.)',
    'Mengapa panasnya empat kali lebih besar bila arus dua kali lebih besar pada waktu yang sama? (Daya panas sebanding dengan kuadrat arus, I²R.)',
    'Pada "Mengisi dua tahap" dengan 3 Ah dan 50 mΩ, ubah laju dari 1C ke 3C. Berapa kali lebih cepat? (Hanya 1,6 kali, dari 78 menjadi 48 menit. Panasnya naik dari 0,42 menjadi 1,04 Wh.)',
    'Dengan laju 1C, naikkan hambatan dari 20 ke 80 mΩ, seperti baterai yang menua. Kapan tahap 1 berakhir? (Pada isi 94%, lalu 76%. Baterai tua lebih lama di tahap 2.)',
    'Pada "Bahan penyimpan ion", ganti grafit dengan titanat. Berapa tegangan dan energinya dengan kobalt oksida? (2,4 V dan 187 Wh/kg, sekitar separuhnya.)',
  ],
};


const manifest: ModuleManifest = {
  id: 'battery',
  title: 'Baterai: Dari Reaksi Kimia ke Arus',
  summary: 'Buat baterai dari dua logam, pakai lalu isi ulang, dan bandingkan bahan yang menyimpan ionnya sampai tahu seperti apa baterai yang ideal.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
