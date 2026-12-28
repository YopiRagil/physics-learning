import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-fluorescence-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shine'),
  sliders: [
    choice('lamp', 'Warna lampu', [['uv', 'Ultraviolet'], ['blue', 'Biru'], ['green', 'Hijau'], ['red', 'Merah']]),
    choice('paper', 'Kertas', [['plain', 'Tanpa pemutih'], ['bright', 'Dengan pemutih']]),
    range('brightness', 'Terang lampu', 'tingkat', 1, 10, 1, 5),
    range('seconds', 'Lama menyinari', 'detik', 5, 60, 5, 20),
  ],
  lesson: [
    {
      heading: 'Tiga benda di ruang gelap',
      body: [
        'Di meja ada kertas, coretan stabilo, dan bintang tempel. Ruangannya gelap, jadi satu-satunya cahaya datang dari lampu.',
        'Tekan Mulai. Lampu ultraviolet tidak terlihat oleh mata, tetapi stabilo dan bintang memancarkan cahaya hijau. Setelah lampu mati, stabilo langsung padam, sedangkan bintang masih menyala.',
      ],
    },
    {
      heading: 'Memantulkan dan berpendar itu berbeda',
      body: [
        'Kertas biasa hanya memantulkan. Cahaya merah yang datang tetap merah saat kembali.',
        'Benda yang berpendar menyerap cahaya, lalu memancarkan cahaya baru dengan warna lain. Bila pancarannya berhenti hampir seketika saat lampu mati, namanya fluoresensi. Bila masih berlanjut lama, namanya fosforesensi.',
      ],
    },
    {
      heading: 'Mengapa lampu merah tidak berhasil?',
      body: [
        'Cahaya datang sebagai butiran yang disebut foton. Satu foton biru membawa energi lebih besar daripada satu foton merah. Foton ultraviolet lebih besar lagi.',
        'Satu molekul stabilo umumnya hanya menerima satu foton. Bila energi satu foton itu kurang, molekulnya tidak bisa menyala. Lampu merah yang lebih terang hanya mengirim lebih banyak foton kecil, dan tidak ada satu pun yang cukup.',
      ],
      steps: [
        { text: 'Foton merah 630 nm:', formula: '1,97 eV, kurang untuk stabilo (contoh: 2,5 eV)' },
        { text: 'Foton biru 450 nm:', formula: '2,76 eV, cukup untuk stabilo dan bintang (2,7 eV)' },
        { text: 'Foton ultraviolet 365 nm:', formula: '3,40 eV, cukup untuk semuanya' },
      ],
    },
    {
      heading: 'Mengisi bintang',
      body: [
        'Bintang menyimpan sebagian energi cahaya, lalu melepaskannya pelan-pelan. Untuk warna yang cocok, lampu yang lebih terang atau lebih lama mengisi lebih banyak. Di sini terang memang berguna.',
        'Bintang ini tidak membuat energi sendiri. Tanpa disinari lagi, nyalanya makin redup.',
      ],
      steps: [
        { text: 'Ultraviolet, tingkat 5, 20 detik:', formula: 'terisi 63%, sisa 20% setelah 7 menit' },
        { text: 'Biru, tingkat 5, 20 detik:', formula: 'terisi 30%' },
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Banyak kertas putih dan deterjen diberi pemutih optik. Zat ini menyerap ultraviolet dan memancarkan biru, sehingga kertas tampak lebih putih. Pilih "Dengan pemutih" untuk melihatnya.',
        'Uang kertas sering punya tanda yang hanya tampak di bawah lampu ultraviolet. Tongkat cahaya berbeda lagi: cahayanya berasal dari reaksi kimia di dalamnya, bukan dari cahaya yang diserap. Namanya kemiluminesensi.',
        'Jangan menatap lampu ultraviolet, dan jangan mengarahkannya ke mata atau kulit.',
      ],
    },
  ],
  tryThis: [
    'Pilih lampu merah, lalu naikkan terangnya ke 10. Apakah ada yang berpendar? (Tidak, hanya memantul.)',
    'Dengan lampu hijau, stabilo tampak hijau. Apakah itu pendaran? (Bukan. Energinya 2,34 eV, kurang dari 2,5 eV, jadi hanya pantulan.)',
    'Dengan lampu ultraviolet tingkat 5, berapa lama terpendek di slider supaya bintang terisi lebih dari 90%? (50 detik, terisi 92%.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/levels'),
  sliders: [
    choice('topic', 'Yang diamati', [['jump', 'Satu molekul'], ['count', '100 molekul']]),
    choice('dye', 'Zat pewarna', [['fluorescein', 'Fluoresein'], ['rhodamine', 'Rodamin 6G'], ['quinine', 'Kinina']]),
    range('light', 'Panjang gelombang lampu', 'nm', 300, 600, 5, 470),
  ],
  lesson: [
    {
      heading: 'Energi satu foton',
      body: ['Energi foton hanya bergantung pada panjang gelombangnya. Makin pendek gelombangnya, makin besar energinya. Dalam satuan elektronvolt dan nanometer, h c = 1.240 eV nm.'],
      formulas: ['E = h c / λ', 'E (eV) = 1.240 / λ (nm)'],
      steps: [
        { text: 'Cahaya biru 470 nm:', formula: 'E = 1.240 / 470 = 2,64 eV' },
        { text: 'Pancaran fluoresein 512 nm:', formula: 'E = 1.240 / 512 = 2,42 eV' },
      ],
    },
    {
      heading: 'Naik, turun sedikit, lalu bercahaya',
      body: [
        'Foton yang diserap mengangkat elektron molekul ke keadaan tereksitasi. Kelebihan energinya membuat molekul bergetar. Getaran itu cepat berpindah ke molekul di sekitarnya sebagai panas, sehingga molekul sampai di lantai terendah keadaan tereksitasi.',
        'Dari sana molekul turun ke keadaan dasar sambil memancarkan foton. Biasanya ia mendarat di lantai getaran yang agak tinggi, lalu kehilangan sisa energinya sebagai panas.',
      ],
      steps: [
        { text: 'Fluoresein disinari 470 nm. Energi yang menjadi getaran:', formula: '2,64 − 2,42 = 0,22 eV' },
      ],
    },
    {
      heading: 'Geseran Stokes',
      body: [
        'Karena ada energi yang menjadi panas, foton yang keluar lebih kecil energinya daripada foton yang masuk. Panjang gelombangnya lebih besar. Selisih antara puncak serapan dan puncak pancaran disebut geseran Stokes.',
        'Karena geseran ini, penyaring warna bisa membuang cahaya lampu dan melewatkan pendarannya saja. Mikroskop fluoresensi bekerja dengan cara itu.',
      ],
      steps: [
        { text: 'Fluoresein:', formula: '512 − 494 = 18 nm' },
        { text: 'Kinina, zat dalam air tonik:', formula: '460 − 350 = 110 nm' },
      ],
    },
    {
      heading: 'Warna pancaran tidak ikut warna lampu',
      body: [
        'Ubah panjang gelombang lampu di dalam pita serapan. Banyaknya cahaya yang diserap berubah, tetapi puncak pancarannya tetap. Penyebabnya, molekul selalu turun dulu ke lantai terendah keadaan tereksitasi sebelum bercahaya. Ini disebut kaidah Kasha, dan ada beberapa zat yang melanggarnya.',
      ],
    },
    {
      heading: 'Hasil kuantum dan efisiensi energi',
      body: [
        'Tidak semua molekul yang menyerap foton akan bercahaya. Hasil kuantum Φ adalah banyaknya foton yang keluar dibagi banyaknya foton yang diserap. Pilih "100 molekul" untuk menghitungnya.',
        'Efisiensi energinya selalu lebih kecil lagi, karena tiap foton yang keluar membawa energi lebih sedikit.',
      ],
      formulas: ['Φ = foton keluar / foton diserap', 'η = Φ λ<sub>serap</sub> / λ<sub>pancar</sub>'],
      steps: [
        { text: 'Fluoresein, 470 nm:', formula: 'η = 0,93 × 470 / 512 = 85%' },
        { text: 'Kinina, 350 nm:', formula: 'η = 0,58 × 350 / 460 = 44%' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Hanya pita serapan pertama yang digambar. Zat sungguhan juga menyerap di ultraviolet yang lebih pendek. Sedikit foton yang energinya sedikit kurang juga bisa diserap oleh molekul yang sudah bergetar, dan itu tidak dihitung. Hasil kuantum bergantung pada pelarut dan suhu.'],
    },
  ],
  tryThis: [
    'Untuk fluoresein, cari panjang gelombang terbesar di slider yang masih diserap. (500 nm.)',
    'Zat mana yang berpendar bila lampunya 350 nm? (Hanya kinina, menurut pita yang digambar.)',
    'Pada "100 molekul" dengan rodamin 6G, bandingkan 450 nm dan 530 nm. Apakah banyaknya molekul yang menyala berubah? Efisiensi energinya? (Tetap 95 dari 100. Efisiensinya naik dari 78% menjadi 91%.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/decay'),
  sliders: [
    choice('topic', 'Yang diamati', [['decay', 'Peluruhan'], ['quench', 'Pemadaman'], ['trap', 'Perangkap']]),
    range('radiative', 'Larutan: laju bercahaya k_r', '×10⁸/s', 0.5, 4, 0.1, 2.3),
    range('dark', 'Larutan: laju tanpa cahaya k_nr', '×10⁸/s', 0, 10, 0.1, 0.2),
    range('quencher', 'Pemadaman: kepekatan pemadam', 'mmol/L', 0, 100, 5, 30),
    range('depth', 'Perangkap: kedalaman', 'eV', 0.6, 0.9, 0.05, 0.8),
    range('celsius', 'Perangkap: suhu', '°C', -20, 60, 5, 25),
  ],
  lesson: [
    {
      heading: 'Dua jalan turun yang berlomba',
      body: [
        'Molekul tereksitasi bisa turun dengan memancarkan cahaya (laju k_r) atau tanpa cahaya (laju k_nr). Peluang turun tiap detik adalah jumlah keduanya, dan tidak bergantung pada berapa lama molekul sudah menunggu. Karena itu jumlah yang masih menyala meluruh secara eksponensial.',
        'Umur τ adalah rata-rata lama menunggu. Setelah satu τ, 37% masih tereksitasi.',
      ],
      formulas: ['N = N₀ e<sup>−t/τ</sup>', 'τ = 1 / (k<sub>r</sub> + k<sub>nr</sub>)', 'Φ = k<sub>r</sub> / (k<sub>r</sub> + k<sub>nr</sub>) = k<sub>r</sub> τ'],
      steps: [
        { text: 'Mirip fluoresein, k_r = 2,3 × 10⁸/s dan k_nr = 0,2 × 10⁸/s:', formula: 'τ = 1 / (2,5 × 10⁸) = 4,00 ns' },
        { text: 'Hasil kuantumnya:', formula: 'Φ = 2,3 / 2,5 = 0,92' },
      ],
    },
    {
      heading: 'Umur yang diukur bukan umur cahaya saja',
      body: ['Bila k_nr dinaikkan, cahaya menjadi lebih redup dan juga lebih cepat padam, walaupun k_r tidak berubah. Jadi umur yang terukur selalu mencakup semua jalan turun.'],
      steps: [
        { text: 'k_nr dinaikkan menjadi 2,3 × 10⁸/s:', formula: 'τ = 2,17 ns, Φ = 0,50' },
      ],
    },
    {
      heading: 'Pemadaman',
      body: [
        'Zat pemadam, misalnya oksigen terlarut, mengambil energi molekul tereksitasi saat bertumbukan. Ini menambah jalan turun ketiga, dengan laju k_q[Q].',
        'Perbandingan terang tanpa dan dengan pemadam menjadi garis lurus terhadap kepekatan. Itulah persamaan Stern–Volmer. Dari kemiringannya, kepekatan pemadam bisa diukur.',
        'Persamaan ini berlaku untuk pemadaman lewat tumbukan. Pada jenis lain, pemadam menempel pada molekul sebelum disinari. Terangnya turun, tetapi umurnya tidak berubah.',
      ],
      formulas: ['F₀/F = τ₀/τ = 1 + k<sub>q</sub> τ₀ [Q]', 'k<sub>q</sub> = 8 R T / (3 η)'],
      steps: [
        { text: 'Air 25 °C, η = 0,89 mPa s, bila setiap tumbukan memadamkan:', formula: 'k<sub>q</sub> = 7,4 × 10⁹ L/(mol s)' },
        { text: 'τ₀ = 4 ns dan 30 mmol/L:', formula: 'F₀/F = 1 + 7,4×10⁹ × 4×10⁻⁹ × 0,03 = 1,89' },
      ],
    },
    {
      heading: 'Fosforesensi keadaan triplet',
      body: [
        'Pada sebagian molekul, spin satu elektron berbalik dan molekul masuk ke keadaan triplet. Turun dari sana hampir terlarang oleh aturan spin, jadi k_r-nya sangat kecil. Umurnya bisa milidetik sampai detik.',
        'Peluruhannya tetap eksponensial, hanya jauh lebih lambat. Karena waktunya panjang, jalan tanpa cahaya dan oksigen mudah menang. Fosforesensi seperti ini lebih mudah terlihat pada bahan padat atau pada suhu rendah.',
      ],
    },
    {
      heading: 'Bintang tempel: elektron di dalam perangkap',
      body: [
        'Bahan yang menyala berjam-jam, seperti strontium aluminat, memakai cara lain. Cahaya melepaskan elektron, lalu sebagian terjebak di cacat kristal. Elektron baru bisa keluar bila kebetulan mendapat cukup energi dari getaran panas.',
        'Laju lepasnya sangat peka terhadap kedalaman perangkap dan suhu.',
      ],
      formulas: ['k = s e<sup>−E/(k<sub>B</sub>T)</sup>'],
      steps: [
        { text: 'E = 0,80 eV, 25 °C, s = 10¹² per detik:', formula: 'k = 10¹² × e<sup>−31,1</sup> = 0,03 per detik' },
        { text: 'Separuh simpanan habis setelah 1/k:', formula: '33,3 detik' },
        { text: 'Pada −20 °C:', formula: '2,35 jam' },
      ],
    },
    {
      heading: 'Mengapa redupnya tidak eksponensial?',
      body: [
        'Elektron yang lepas sering terjebak lagi sebelum sampai ke pusat cahaya. Makin banyak perangkap yang sudah kosong, makin sering itu terjadi. Dalam model Garlick–Gibson, laju kosongnya sebanding dengan n², bukan n.',
        'Hasilnya nyala yang cepat redup di awal, lalu bertahan lama sebagai sisa yang lemah. Garis abu-abu menunjukkan peluruhan eksponensial dengan k yang sama. Bila perangkapnya punya banyak kedalaman, ekornya juga menjadi panjang.',
      ],
      formulas: ['dn/dt = −k n²', 'n = 1 / (1 + k t)', 'I ∝ k / (1 + k t)²'],
      steps: [
        { text: '0,80 eV pada 25 °C, setelah 10 menit (k t = 18):', formula: 'n = 5,3%, terang 0,28% dari awal' },
        { text: 'Peluruhan eksponensial pada saat yang sama:', formula: 'e<sup>−18</sup> = 1,5 × 10⁻⁸' },
      ],
    },
    {
      heading: 'Panas membuatnya lebih terang, tetapi lebih singkat',
      body: ['Pada suhu tinggi, elektron lebih cepat lepas. Bintang menyala lebih terang dan lebih cepat habis. Banyaknya cahaya seluruhnya tetap sama bila hasil kuantumnya tidak berubah. Di lemari pembeku, simpanannya bertahan lebih lama tetapi nyalanya redup.'],
    },
    {
      heading: 'Batas model',
      body: ['Semua perangkap dianggap sama dalam dan semula penuh. Rumus n² hanya berlaku bila elektron jauh lebih mudah terjebak lagi daripada langsung bercahaya, dan pada awalnya ini hanya pendekatan. Nilai s adalah contoh, jadi waktu di layar bukan waktu untuk satu merek bintang tempel.'],
    },
  ],
  tryThis: [
    'Pada "Peluruhan" dengan k_r 2,3, cari k_nr yang membuat hasil kuantum tepat 0,50. Mengapa? (2,3 × 10⁸/s, karena kedua lajunya sama.)',
    'Pada "Pemadaman" dengan nilai awal, cari kepekatan terkecil di slider yang memadamkan lebih dari separuh cahaya. (35 mmol/L, F₀/F = 2,04.)',
    'Pada "Perangkap" 0,80 eV, naikkan suhu dari 25 ke 60 °C. Berapa waktu separuhnya? (Dari 33,3 detik menjadi 1,27 detik.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'fluorescence',
  title: 'Fluoresensi dan Benda yang Menyala dalam Gelap',
  summary: 'Sinari stabilo dan bintang tempel dengan berbagai warna lampu, ikuti energinya naik dan turun, lalu lihat mengapa sebagian padam seketika dan sebagian bertahan berjam-jam.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
