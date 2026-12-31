// Draft lesson text: needs review by a physics reviewer before public release. See docs/specs/2026-12-30-aharonov-bohm-design.md.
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
  scene: () => import('./scenes/arrivals'),
  sliders: [
    choice('slits', 'Celah yang terbuka', [['both', 'Keduanya'], ['left', 'Kiri saja'], ['right', 'Kanan saja']]),
    range('power', 'Kuat magnet tersembunyi', '%', 0, 100, 10, 0),
    range('count', 'Banyak elektron', '', 500, 2500, 500, 1500),
  ],
  lesson: [
    { heading: 'Titik demi titik menjadi garis', body: [
      'Elektron ditembakkan satu per satu ke arah dua celah yang sangat sempit. Setiap elektron jatuh sebagai satu titik, dan tempat jatuhnya tidak bisa ditebak.',
      'Setelah ratusan elektron, titik-titik itu membentuk garis terang dan gelap. Elektron berperilaku seperti gelombang yang melewati kedua celah, lalu gelombangnya bertemu di layar.',
    ] },
    { heading: 'Magnet yang tidak pernah disentuh', body: [
      'Sekarang selipkan magnet yang sangat tipis tepat di antara kedua jalan. Medannya terkurung di dalam magnet, jadi di jalan yang dilalui elektron tidak ada medan sama sekali.',
      'Kita mungkin menduga tidak ada yang berubah. Ternyata garis-garisnya bergeser. Inilah efek Aharonov–Bohm, yang diterbitkan Yakir Aharonov dan David Bohm pada tahun 1959. Werner Ehrenberg dan Raymond Siday sudah menemukannya di atas kertas pada tahun 1949.',
    ] },
    { heading: 'Makin kuat, makin jauh, lalu kembali', body: ['Di sini 100% berarti magnetnya cukup kuat untuk menggeser pola tepat satu jarak garis.'], steps: [
      { text: 'Magnet 30%.', formula: '30% × 1 jarak garis = <b>0,3 jarak garis</b>' },
      { text: 'Jarak dua garis pada alat contoh 0,184 mm.', formula: '0,3 × 0,184 mm = <b>0,055 mm</b>' },
      { text: 'Pada 50% garis terang pindah ke tempat garis gelap. Pada 100% setiap garis menempati tempat garis sebelahnya, jadi polanya tampak sama seperti semula.' },
    ] },
    { heading: 'Mengapa harus dua celah', body: ['Tutup satu celah, dan garis-garisnya hilang. Magnet tidak punya apa pun untuk digeser. Pengaruhnya baru muncul bila ada dua jalan yang mengelilingi magnet dari dua sisi.'] },
  ],
  tryThis: [
    'Pilih magnet 50%. Apa yang terjadi di tengah layar? (Menjadi gelap, terang di tengah 0%.)',
    'Cari dua setelan magnet yang membuat pola persis sama. (0% dan 100%.)',
    'Dengan magnet 50%, tutup salah satu celah. Apakah magnetnya masih berpengaruh? (Tidak, garisnya tidak ada.)',
    'Pada magnet berapa tengah layar kira-kira sepertiga seterang garis paling terang? (30% memberi 35%. 70% juga.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/phase'),
  sliders: [
    choice('topic', 'Yang diamati', [['clock', 'Jarum fase'], ['loop', 'Jumlah A satu putaran'], ['field', 'Tersembunyi atau biasa']]),
    range('flux', 'Fluks magnet', 'h/e', -2, 2, 0.25, 0.5),
    range('radius', 'Jumlah A: jari-jari lingkaran', 'nm', 40, 80, 10, 60),
    choice('place', 'Jumlah A: letak lingkaran', [['around', 'Mengelilingi magnet'], ['beside', 'Di samping magnet']]),
    choice('kind', 'Topik ketiga: medannya', [['hidden', 'Tersembunyi'], ['open', 'Biasa, di kedua jalan']]),
  ],
  lesson: [
    { heading: 'Setiap jalan punya jarum', body: [
      'Gelombang elektron membawa fase, yang bisa dibayangkan sebagai jarum jam yang terus berputar. Di layar, jarum dari kedua jalan digabungkan. Bila searah, tempat itu terang. Bila berlawanan, gelap.',
      'Magnet di tengah memutar jarum di satu jalan ke satu arah, dan jarum di jalan lain ke arah sebaliknya. Karena itu tempat terangnya pindah.',
    ] },
    { heading: 'Potensial vektor', body: [
      'Di luar magnet yang sangat panjang, medan B nol. Namun ada besaran lain yang tidak nol, yaitu potensial vektor A. Arahnya melingkari magnet, dan besarnya mengecil dengan jarak.',
      'A tidak menimbulkan gaya di sana. Tetapi menurut mekanika kuantum, A memutar fase muatan yang bergerak. Muatan elektron adalah −e, jadi jarumnya mundur saat berjalan searah A.',
    ], formulas: [
      'A = Φ / (2πr)',
      'φ = −(e/ħ) ∫ A·dl',
      '∮ A·dl = Φ',
    ] },
    { heading: 'Satu langkah sama dengan h/e', body: ['Beda fase kedua jalan hanya bergantung pada fluks yang dilingkari, bukan pada bentuk jalannya.'], formulas: [
      'Δφ = e Φ / ħ = 2π Φ / (h/e)',
    ], steps: [
      { text: 'Fluks untuk satu putaran penuh.', formula: 'h/e = 6,626 × 10<sup>−34</sup> ÷ 1,602 × 10<sup>−19</sup> = <b>4,136 × 10<sup>−15</sup> Wb</b>' },
      { text: 'Jarum besi contoh, 2,1 T dengan jari-jari 25 nm.', formula: 'Φ = 2,1 × π × (25 × 10<sup>−9</sup>)² = <b>4,12 × 10<sup>−15</sup> Wb</b>, hampir tepat satu langkah' },
      { text: 'Fluks setengah langkah.', formula: 'Δφ = 2π × 0,5 = <b>180°</b>, tengah layar gelap' },
    ] },
    { heading: 'Bedanya dengan medan biasa', body: [
      'Kalau medan magnet mengenai kedua jalan, setiap elektron dibelokkan gaya Lorentz. Garis dan batas terangnya bergeser bersama, seperti seluruh gambar yang digeser.',
      'Pada magnet tersembunyi, hanya garisnya yang bergeser di bawah batas terang yang diam. Elektron rata-rata tidak berbelok. Dengan begitu kedua keadaan bisa dibedakan.',
    ] },
  ],
  tryThis: [
    'Pada Jarum fase, cari fluks positif terkecil yang membuat tengah layar gelap, dan yang membuatnya terang penuh lagi. (0,5 dan 1 h/e.)',
    'Dengan fluks 0,25 h/e, berapa beda kedua jarum dan berapa terang di tengah? (90° dan 50%.)',
    'Pada Jumlah A, ubah jari-jari dari 40 ke 80 nm dengan lingkaran mengelilingi magnet. Apa yang berubah? (A di lingkaran menjadi setengahnya, tetapi jumlahnya tetap sama dengan fluks.)',
    'Pindahkan lingkaran ke samping magnet. Berapa jumlahnya? (Nol, walau A di lingkaran itu tidak nol.)',
    'Pada topik ketiga dengan fluks 2 h/e, bandingkan kedua jenis medan. Berapa batas terangnya bergeser? (Nol untuk yang tersembunyi, 2 jarak garis untuk medan biasa.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/evidence'),
  sliders: [
    choice('topic', 'Yang diamati', [['toroid', 'Magnet cincin 1986'], ['ring', 'Cincin logam kecil'], ['gauge', 'Memilih potensial']]),
    range('flux', 'Magnet cincin dan potensial: fluks', 'h/e', 0, 2, 0.1, 0.7),
    choice('cold', 'Magnet cincin: suhu', [['cold', '5 K (superkonduktor)'], ['warm', '300 K (logam biasa)']]),
    range('diameter', 'Cincin logam: diameter', 'nm', 400, 1000, 25, 825),
    range('field', 'Cincin logam: medan akhir', 'mT', 10, 50, 5, 40),
    range('choice', 'Potensial: pilihan lain', '', -2, 2, 0.5, 1),
  ],
  lesson: [
    { heading: 'Menutup semua celah keberatan', body: [
      'Percobaan pertama memakai magnet yang medannya sedikit bocor, jadi hasilnya masih bisa diperdebatkan. Pada tahun 1986 Akira Tonomura dan rekan-rekannya memakai magnet berbentuk cincin berukuran beberapa mikrometer. Magnet cincin tidak punya kutub, jadi medannya berputar di dalam.',
      'Cincin itu dibungkus niobium lalu tembaga. Pada suhu 5 K niobium menjadi superkonduktor dan menahan medan agar tidak keluar. Satu bagian gelombang elektron lewat lubang, bagian lain lewat luar. Keduanya tetap berbeda fase.',
    ] },
    { heading: 'Hanya 0 atau π', body: ['Superkonduktor yang melingkar hanya mengizinkan fluks kelipatan h/2e. Arus di selubungnya menambah atau mengurangi fluks sampai pas. Angka 2 muncul karena elektron di superkonduktor berpasangan.'], formulas: [
      'Φ<sub>total</sub> = n × h/2e, jadi Δφ = n π',
    ], steps: [
      { text: 'Magnet membawa 0,7 h/e. Kelipatan h/2e terdekat adalah 0,5 h/e.', formula: 'tambahan arus = 0,5 − 0,7 = <b>−0,2 h/e</b>' },
      { text: 'Beda fasenya.', formula: 'Δφ = 2π × 0,5 = <b>π</b>, garis bergeser setengah' },
    ] },
    { heading: 'Cincin yang hambatannya berombak', body: [
      'Di cincin logam yang sangat kecil dan sangat dingin, elektron masih menjaga irama fasenya saat berjalan lewat kedua sisi. Saat medan dinaikkan, kedua sisi bergantian saling menguatkan dan melemahkan, jadi hambatannya naik turun.',
      'Pada tahun 1985 kelompok Richard Webb mengukur riak sekitar 0,1% di cincin emas.',
    ], formulas: ['ΔB = (h/e) / (π r²)'], steps: [
      { text: 'Diameter 825 nm, jadi r = 412,5 nm.', formula: 'π r² = <b>0,535 µm²</b>' },
      { text: 'Medan untuk satu gelombang.', formula: 'ΔB = 4,136 × 10<sup>−15</sup> ÷ 0,535 × 10<sup>−12</sup> = <b>7,74 mT</b>' },
    ] },
    { heading: 'Potensial boleh dipilih, bedanya tidak', body: ['Potensial A tidak tunggal. Kita boleh menambahkan gradien fungsi apa pun, dan medan magnetnya tetap sama. Fase tiap jalan ikut berubah, tetapi beda fase di titik temu tidak. Hanya beda itu yang bisa diukur.'], formulas: [
      'A → A + ∇χ',
      '∮ ∇χ·dl = 0, jadi ∮ A·dl = Φ selalu',
    ] },
    { heading: 'Apa artinya?', body: [
      'Hasil percobaannya disepakati luas, tetapi maknanya masih dibahas. Banyak fisikawan membacanya sebagai tanda bahwa potensial punya peran nyata dalam mekanika kuantum. Yang lain menekankan bahwa yang berperan hanyalah jumlah A satu putaran, atau bahwa medan di dalam magnet berpengaruh tanpa harus bersentuhan.',
      'Lev Vaidman mengusulkan pada tahun 2012 bahwa efek ini bisa dijelaskan tanpa potensial bila sumber medannya juga diperlakukan secara kuantum. Semua cara baca itu meramalkan pergeseran garis yang sama.',
    ] },
  ],
  tryThis: [
    'Pada Magnet cincin 1986 dengan suhu 5 K, naikkan fluks dari 0,7 ke 0,8 h/e. Apa yang terjadi? (Fluks seluruhnya meloncat dari 0,5 ke 1 h/e, dan garisnya segaris lagi.)',
    'Dengan fluks 0,3 h/e, bandingkan 300 K dan 5 K. (Bergeser 0,3 jarak garis, lalu menjadi 0,5.)',
    'Pada Cincin logam kecil, cari diameter yang membuat satu gelombang kira-kira 21 mT. (500 nm, yaitu 21,06 mT.)',
    'Bila diameter cincin digandakan dari 400 ke 800 nm, berapa kali lebih rapat gelombangnya? (Empat kali: dari 32,91 menjadi 8,23 mT.)',
    'Pada Memilih potensial dengan fluks 0,7 h/e, ubah pilihannya dari −2 sampai 2. Apa yang tetap? (Beda akhirnya, selalu 0,7 putaran.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'aharonov-bohm',
  title: 'Efek Aharonov–Bohm: Terpengaruh Tanpa Tersentuh',
  summary: 'Geser pola elektron dengan magnet yang tidak pernah disentuhnya, ikuti jarum fase di kedua jalan, lalu periksa buktinya di magnet cincin yang terselubung rapat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
