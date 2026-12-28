import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-magnetic-nanoparticles-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/liquid'),
  sliders: [
    choice('topic', 'Percobaan', [['pull', 'Magnet mendekat'], ['sink', 'Mengendap atau tidak']]),
    range('gap', 'Magnet: jarak terdekat', 'cm', 2, 10, 0.5, 3),
    choice('grain', 'Mengendap: butir pembanding', [['10', '10 µm'], ['1', '1 µm'], ['50', '50 µm']]),
  ],
  lesson: [
    {
      heading: 'Cairan yang ditarik magnet',
      body: [
        'Besi cair terlalu panas untuk bermagnet. Tetapi ada cara lain membuat cairan yang ditarik magnet: campurkan butir bahan magnet yang sangat kecil ke dalam minyak. Campuran itu disebut cairan magnet, atau ferrofluid.',
        'Butirnya hanya sekitar 10 nanometer. Sepuluh ribu butir yang dijajarkan baru sepanjang 0,1 mm, kira-kira setebal rambut.',
      ],
    },
    {
      heading: 'Mengapa muncul duri?',
      body: [
        'Tiap butir menjadi magnet kecil saat ada medan magnet. Butir menyeret minyak di sekitarnya, sehingga seluruh cairan ikut tertarik.',
        'Bila permukaan sedikit menonjol, medan magnet berkumpul di puncak tonjolan itu dan menariknya makin tinggi. Berat cairan dan tegangan permukaan menariknya kembali. Saat medan cukup kuat, tonjolan menang dan menjadi duri. Pada cairan contoh ini, batasnya 19,8 militesla (mT).',
        'Saat magnet dijauhkan, permukaan kembali rata.',
      ],
    },
    {
      heading: 'Medan cepat melemah dengan jarak',
      body: ['Geser magnet dan baca medannya. Sedikit menjauh saja sudah berpengaruh besar.'],
      steps: [
        { text: 'Magnet contoh pada jarak 3 cm:', formula: '60,3 mT: berduri' },
        { text: 'Pada jarak 6 cm:', formula: '13,4 mT: rata' },
      ],
    },
    {
      heading: 'Mengapa butirnya tidak mengendap?',
      body: [
        'Pasir di air turun ke dasar. Butir nano tidak, karena molekul minyak terus menabraknya dari segala arah. Dorongan acak itu lebih kuat daripada beratnya yang sangat kecil.',
        'Butir yang seribu kali lebih lebar terlalu berat untuk dilawan. Butir 10 µm turun 5 cm dalam 36 menit.',
        'Butir nano juga diberi lapisan pelindung supaya tidak saling menempel. Tanpa lapisan itu, butir bergumpal lalu mengendap juga.',
      ],
    },
    {
      heading: 'Hati-hati dengan magnet kuat',
      body: [
        'Magnet kuat dapat menjepit jari dan pecah saat beradu. Jauhkan dari anak kecil, karena berbahaya bila tertelan, dan dari orang yang memakai alat medis di tubuhnya, seperti alat pacu jantung. Simulasi ini cukup untuk belajar tanpa magnet sungguhan.',
      ],
    },
  ],
  tryThis: [
    'Berapa jarak magnet terjauh di slider yang masih membuat cairan berduri? (5 cm: medannya 20,7 mT. Pada 5,5 cm hanya 16,5 mT.)',
    'Dekatkan magnet dari 4 cm ke 2 cm. Medannya menjadi berapa? (Dari 33,9 menjadi 117,1 mT, sekitar tiga setengah kali.)',
    'Pada "Mengendap atau tidak", butir mana yang paling cepat sampai di dasar? (Butir 50 µm: 86 detik. Butir 1 µm perlu 2,5 hari.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/align'),
  sliders: [
    choice('topic', 'Percobaan', [['curve', 'Arah butir dan medan'], ['off', 'Dibandingkan magnet biasa']]),
    range('size', 'Garis tengah butir', 'nm', 5, 20, 1, 10),
    range('field', 'Arah butir: medan', 'mT', 0, 200, 10, 50),
    range('temperature', 'Suhu', 'K', 250, 400, 10, 300),
  ],
  lesson: [
    {
      heading: 'Satu butir, satu magnet',
      body: [
        'Magnet besar terbagi menjadi banyak daerah dengan arah berbeda. Butir yang cukup kecil hanya memuat satu daerah. Arah magnet semua atomnya terkait menjadi satu, sehingga satu butir bekerja seperti satu jarum magnet.',
        'Kekuatan jarum itu disebut momen magnet m. Besarnya sebanding dengan volume butir.',
      ],
      formulas: ['m = M<sub>s</sub> V'],
      steps: [
        { text: 'Magnetit, M_{s} = 446 kA/m, butir 10 nm:', formula: 'm = 446.000 × 5,24 × 10⁻²⁵ = 2,34 × 10⁻¹⁹ A·m²' },
      ],
    },
    {
      heading: 'Medan melawan panas',
      body: [
        'Medan ingin membuat semua panah searah. Getaran panas mengacaknya. Yang menentukan adalah perbandingan kedua energi itu, disebut x.',
      ],
      formulas: ['x = μ<sub>0</sub> m H / (kT)'],
      steps: [
        { text: 'Butir 10 nm, μ_{0}H = 50 mT, suhu 300 K:', formula: 'x = 2,34 × 10⁻¹⁹ × 0,05 / (4,14 × 10⁻²¹) = 2,82' },
      ],
    },
    {
      heading: 'Kurva Langevin',
      body: [
        'Rata-rata semua panah memberi magnetisasi M. Bila x kecil, M naik lurus, kira-kira x/3. Bila x besar, hampir semua panah sudah searah dan M mendekati nilai jenuh M_{s}.',
      ],
      formulas: ['M/M<sub>s</sub> = coth x − 1/x'],
      steps: [
        { text: 'Untuk x = 2,82:', formula: 'M/M<sub>s</sub> = 0,652, atau 65,2% dari jenuh' },
      ],
    },
    {
      heading: 'Butir lebih besar lebih mudah jenuh',
      body: [
        'Garis tengah dua kali lipat berarti volume dan x delapan kali lipat. Karena itu butir 20 nm sudah mencapai 77,9% pada medan 10 mT, sedangkan butir 5 nm baru 41,7% pada 200 mT.',
      ],
    },
    {
      heading: 'Tidak ada sisa kemagnetan',
      body: [
        'Magnet biasa tetap bermagnet setelah medan dimatikan. Sekumpulan butir nano tidak: panasnya langsung mengacak semua panah, sehingga rata-ratanya kembali nol.',
        'Sifat ini disebut superparamagnetik. "Super" karena momen satu butir ribuan kali lebih besar daripada momen satu atom, "paramagnetik" karena kemagnetannya hilang bersama medan. Itulah sebabnya duri cairan magnet lenyap saat magnet dijauhkan.',
      ],
    },
  ],
  tryThis: [
    'Butir 10 nm pada 300 K: berapa medan terkecil di slider yang memberi sedikitnya 80% dari jenuh? (90 mT: 80,3%.)',
    'Pada 50 mT dan 10 nm, turunkan suhu dari 300 K ke 250 K. Magnetisasinya menjadi berapa? (Dari 65,2% menjadi 70,7%.)',
    'Pilih "Dibandingkan magnet biasa". Saat medan nol, berapa kemagnetan yang tersisa? (Magnet biasa contoh 90,5%, butir nano 0%.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/flips'),
  sliders: [
    choice('topic', 'Percobaan', [['flip', 'Satu butir membalik'], ['disk', 'Hard disk 10 tahun'], ['ripple', 'Kapan duri muncul']]),
    range('temperature', 'Suhu butir', 'K', 100, 400, 10, 300),
    range('size', 'Membalik: garis tengah', 'nm', 10, 36, 1, 20),
    range('bit', 'Hard disk: garis tengah butir', 'nm', 5, 12, 0.5, 8),
    range('aniso', 'Hard disk: anisotropi K', 'kJ/m³', 100, 500, 10, 300),
    range('field', 'Duri: medan luar', 'mT', 0, 60, 1, 25),
    range('tension', 'Duri: tegangan permukaan', 'mN/m', 15, 40, 1, 25),
  ],
  lesson: [
    {
      heading: 'Bukit energi di antara dua arah',
      body: [
        'Kristal punya sumbu yang disukai kemagnetannya. Ke atas atau ke bawah sama mudahnya, tetapi untuk berbalik butir harus melewati bukit energi setinggi KV. K adalah tetapan anisotropi bahan dan V volume butir.',
        'Panas kadang memberi cukup energi untuk melompat. Peluangnya turun secara eksponensial terhadap KV/kT. Rata-rata waktu di antara dua lompatan disebut waktu Néel.',
      ],
      formulas: ['τ = τ<sub>0</sub> e<sup>KV/kT</sup>, dengan τ<sub>0</sub> sekitar 1 ns'],
      steps: [
        { text: 'Magnetit, K = 13,5 kJ/m³, butir 20 nm, 300 K:', formula: 'KV/kT = 13,7, jadi τ = 850 µs' },
        { text: 'Butir 25 nm:', formula: 'KV/kT = 26,7, jadi τ = 6,3 menit' },
        { text: 'Butir 28 nm:', formula: 'KV/kT = 37,5, jadi τ = 215 hari' },
      ],
    },
    {
      heading: 'Terkunci atau tidak bergantung pada lama mengukur',
      body: [
        'Bila arah butir berbalik berkali-kali selama pengukuran, rata-ratanya nol dan butir tampak superparamagnetik. Bila tidak sempat berbalik, butir disebut terkunci.',
        'Untuk pengukuran 100 detik, batasnya KV = kT ln(100 s / 1 ns), sekitar 25,3 kT. Dari situ diperoleh suhu penguncian T_{B} untuk tiap ukuran, atau ukuran batas untuk tiap suhu: 24,6 nm pada 300 K.',
      ],
      formulas: ['T<sub>B</sub> = KV / [k ln(t<sub>ukur</sub>/τ<sub>0</sub>)]'],
      steps: [{ text: 'Butir 20 nm:', formula: 'T<sub>B</sub> = 162 K' }],
    },
    {
      heading: 'Batas ukuran bit di hard disk',
      body: [
        'Hard disk ingin butir sekecil mungkin supaya datanya padat. Tetapi butir yang terlalu kecil berbalik sendiri. Supaya τ sama dengan 10 tahun, KV harus 40,3 kT. Itu belum cukup: bila τ tepat 10 tahun, 43% butir sudah berubah arah setelah 10 tahun.',
        'Ukuran butir juga tidak seragam, dan medan dari butir tetangga merendahkan bukitnya. Karena itu biasanya dipakai patokan sekitar 60 kT. Pada 60 kT hanya sekitar 3 dari semiliar butir berubah dalam 10 tahun.',
        'Memperbesar K memungkinkan butir lebih kecil, tetapi medan untuk menulis juga harus lebih kuat. Salah satu jalan keluarnya adalah memanaskan titik kecil sesaat ketika menulis.',
      ],
      steps: [
        { text: 'Butir contoh 8 nm, tinggi 15 nm, K = 300 kJ/m³, 300 K:', formula: 'KV/kT = 54,6' },
        { text: 'Butir 7 nm:', formula: 'KV/kT = 41,8; setelah 10 tahun 17,7% berubah' },
      ],
    },
    {
      heading: 'Kapan permukaan cairan menjadi duri?',
      body: [
        'Gelombang kecil di permukaan ditahan oleh berat dan tegangan permukaan σ, tetapi diperkuat oleh medan. Bila ω² negatif untuk suatu bilangan gelombang k, tonjolan dengan jarak itu tumbuh, bukan berayun.',
        'Titik kritisnya terjadi pada satu k saja, dan jarak antarduri pertama hanya bergantung pada σ dan massa jenis ρ. Besaran r menyatakan betapa mudah cairan dimagnetkan (permeabilitas relatif rata-rata).',
      ],
      formulas: [
        'ω² = gk + σk³/ρ − μ<sub>0</sub>M²k² / [ρ(1 + 1/r)]',
        'μ<sub>0</sub>M<sub>c</sub>² / (1 + 1/r) = 2√(ρgσ)',
        'λ<sub>c</sub> = 2π√(σ/ρg)',
      ],
      steps: [
        { text: 'Cairan contoh, σ = 25 mN/m, ρ = 1.200 kg/m³:', formula: 'batas = 34,3 Pa; λ<sub>c</sub> = 9,2 mm' },
        { text: 'Medan luar yang diperlukan:', formula: '19,8 mT' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Butir dianggap seragam dan tidak saling memengaruhi, serta K dan M_{s} tidak berubah dengan suhu. Rumus waktu Néel paling tepat bila KV jauh lebih besar daripada kT. Nilai τ_{0} dalam pustaka berkisar dari 10⁻¹³ sampai 10⁻⁹ s, dan K efektif butir nano sering lebih besar daripada K kristal besar, sehingga ukuran batas sungguhan bisa jauh lebih kecil. Di dalam cairan, butir juga bisa berputar seluruhnya, bukan hanya arah magnetnya.',
        'Rumus duri hanya memberi saat mulainya dan jarak pertamanya. Tinggi serta bentuk duri di layar hanya gambaran.',
      ],
    },
  ],
  tryThis: [
    'Pada 300 K, berapa garis tengah terkecil di slider yang terkunci selama pengukuran 100 detik? (25 nm: rata-rata 6,3 menit. Pada 24 nm hanya 18 detik.)',
    'Dinginkan butir 20 nm. Mulai suhu berapa di slider butir itu terkunci? (160 K; batas hitungannya 162 K.)',
    'Pada "Hard disk 10 tahun" dengan butir 8 nm dan 300 K, berapa K terkecil di slider yang mencapai 60 kT? (330 kJ/m³.)',
    'Pada "Kapan duri muncul", naikkan tegangan permukaan dari 25 ke 40 mN/m. Medan terkecil di slider menjadi berapa? (Dari 20 menjadi 23 mT, dan jarak puncak dari 9,2 menjadi 11,6 mm.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'magnetic-nanoparticles',
  title: 'Nanopartikel Magnetik dan Cairan Magnet',
  summary: 'Dekatkan magnet sampai cairan berduri, lihat panas mengacak arah butir nano, lalu cari ukuran terkecil yang masih bisa menyimpan data.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
