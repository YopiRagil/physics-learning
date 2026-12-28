// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false until a physics reviewer has approved it.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const SAFETY = {
  heading: 'Jangan dicoba pada listrik sungguhan',
  body: [
    'Listrik rumah dan listrik tiga fase dapat mematikan, juga saat hanya satu kabel yang tersentuh. Jangan membuka panel, stopkontak, atau mesin, dan jangan menyambung generator ke instalasi rumah. Pekerjaan itu hanya untuk teknisi listrik yang berwenang.',
  ],
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/hand'),
  sliders: [range('rpm', 'Putaran magnet', 'putaran/menit', 60, 600, 60, 300), range('lamps', 'Lampu yang dipasang', 'lampu', 0, 4, 1, 1)],
  lesson: [
    {
      heading: 'Gerak menjadi listrik',
      body: [
        'Generator mengubah gerak menjadi listrik. Di sini sebuah magnet diputar di antara dua kumparan kawat. Saat kutub utara mendekat lalu menjauh, medan magnet yang menembus kumparan terus berubah. Perubahan itulah yang menimbulkan tegangan.',
        'Kutub utara dan selatan datang bergantian, jadi arah tegangannya juga bergantian. Hasilnya arus bolak-balik. Perhatikan titik kuning pada kabel: mereka maju, berhenti, lalu mundur.',
      ],
    },
    {
      heading: 'Lebih cepat, lebih besar',
      body: ['Jika putarannya dua kali lebih cepat, medan berubah dua kali lebih cepat. Tegangannya menjadi dua kali, dan arah arus juga berganti dua kali lebih sering.'],
      steps: [
        { text: 'Pada 300 putaran tiap menit, tegangan efektif tanpa beban sekitar 3 V. Pada 600 putaran tiap menit:', formula: '2 × 3 V = <b>6 V</b>' },
        { text: 'Tegangan dan arus sama-sama dua kali, jadi daya lampu empat kali:', formula: '4 × 0,551 W ≈ <b>2,2 W</b>' },
      ],
    },
    {
      heading: 'Mengapa engkol menjadi lebih berat',
      body: [
        'Tanpa lampu, tidak ada arus, dan engkol terasa ringan. Begitu lampu dipasang, arus mengalir dan kumparan ikut menjadi magnet. Medan dari arus ini, panah biru pada gambar, selalu melawan perubahan yang membuatnya. Aturan ini disebut hukum Lenz. Akibatnya magnet terasa ditahan.',
        'Jadi listriknya tidak gratis. Setiap joule yang keluar di lampu dan di kumparan harus dimasukkan oleh tanganmu, ditambah sedikit untuk gesekan.',
      ],
      formulas: ['energi dari tangan = energi cahaya dan panas + energi untuk gesekan'],
    },
    {
      heading: 'Yang berputar: magnet atau kumparan?',
      body: [
        'Keduanya bisa. Jika kumparan yang berputar, listriknya diambil lewat dua cincin logam dan sikat yang menempel, disebut cincin geser. Jika magnet yang berputar, kumparannya diam dan kabelnya bisa disambung langsung.',
        'Dinamo sepeda memakai magnet yang berputar. Dinamo di poros roda umumnya memberi sekitar 3 W pada 6 V. Generator besar di pembangkit juga memutar magnetnya, yaitu elektromagnet yang diputar oleh turbin air, uap, atau angin.',
      ],
    },
    SAFETY,
  ],
  tryThis: [
    'Dengan satu lampu, ubah putaran dari 300 menjadi 600. Berapa kali gaya dorong pada engkol membesar? (Dua kali, dari 0,409 N menjadi 0,818 N.)',
    'Lepas semua lampu. Apakah tegangannya hilang? (Tidak. Tegangannya tetap ada, tetapi arusnya nol dan engkol menjadi ringan.)',
    'Pada 300 putaran tiap menit, pasang 4 lampu. Mengapa tiap lampu lebih redup, padahal engkol lebih berat? (Arus totalnya lebih besar, sehingga lebih banyak tegangan habis di kumparan. Tiap lampu tinggal mendapat 0,27 W.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/three'),
  sliders: [
    choice('topic', 'Yang diamati', [['coils', 'Tiga kumparan'], ['line', 'Antarkabel'], ['star', 'Kabel netral']]),
    range('pairs', 'Tiga kumparan: pasang kutub', 'pasang', 1, 4, 1, 1),
    range('rpm', 'Tiga kumparan: putaran', 'putaran/menit', 250, 3000, 250, 3000),
    range('voltage', 'Antarkabel: tegangan fase', 'V', 100, 240, 10, 220),
    range('a', 'Netral: arus beban A', 'A', 0, 10, 1, 6),
    range('b', 'Netral: arus beban B', 'A', 0, 10, 1, 6),
    range('c', 'Netral: arus beban C', 'A', 0, 10, 1, 6),
  ],
  lesson: [
    {
      heading: 'Tiga kumparan, tiga giliran',
      body: [
        'Pasang tiga kumparan mengelilingi satu rotor, masing-masing berjarak 120°. Kutub utara melewati A, lalu B, lalu C. Ketiga tegangannya sama besar, tetapi puncaknya datang bergiliran, sepertiga putaran listrik setelah yang sebelumnya. Urutan A, B, C ini disebut urutan fase.',
        'Jika ketiga tegangan dijumlahkan pada saat yang sama, hasilnya selalu nol.',
      ],
      formulas: ['v<sub>A</sub> + v<sub>B</sub> + v<sub>C</sub> = 0'],
    },
    {
      heading: 'Putaran dan frekuensi',
      body: ['Satu pasang kutub memberi satu gelombang tiap putaran. Dengan p pasang kutub, tiap putaran memberi p gelombang. Jaringan listrik Indonesia memakai 50 Hz, jadi mesin yang lambat harus punya banyak kutub. Turbin air biasanya berputar jauh lebih pelan daripada turbin uap.'],
      formulas: ['f = p n / 60, dengan n dalam putaran tiap menit'],
      steps: [
        { text: 'Dua pasang kutub, 1.500 putaran tiap menit:', formula: 'f = 2 × 1.500 / 60 = <b>50 Hz</b>' },
      ],
    },
    {
      heading: '220 V dan 380 V dari generator yang sama',
      body: [
        'Pada susunan bintang, satu ujung dari ketiga kumparan disatukan di titik netral. Tegangan antara satu kabel fase dan netral disebut tegangan fase. Tegangan antara dua kabel fase lebih besar, tetapi tidak dua kali, sebab keduanya tidak mencapai puncak bersamaan.',
        'Tegangan yang disebut di sini adalah nilai efektif. Puncaknya √2 kali lebih besar. Standar internasional yang lebih baru memakai 230/400 V, dengan perbandingan √3 yang sama.',
      ],
      formulas: ['V<sub>antarkabel</sub> = √3 V<sub>fase</sub>'],
      steps: [{ text: 'Untuk tegangan fase 220 V:', formula: '√3 × 220 V = <b>381 V</b>, biasa ditulis 380 V' }],
    },
    {
      heading: 'Kabel netral yang hampir menganggur',
      body: [
        'Tiga beban yang sama besar menarik tiga arus yang jumlahnya selalu nol. Kabel netral tidak dialiri arus. Tiga beban cukup dilayani tiga kabel, padahal tiga rangkaian terpisah memerlukan enam kabel.',
        'Jika bebannya tidak sama, sisanya kembali lewat netral. Karena itu rumah-rumah di satu jalan dibagi rata ke tiga fase. Netral tetap diperlukan: bila putus saat beban tidak sama, tegangan di sebagian rumah naik dan di rumah lain turun.',
      ],
      formulas: ['I<sub>N</sub> = √(I<sub>A</sub>² + I<sub>B</sub>² + I<sub>C</sub>² − I<sub>A</sub>I<sub>B</sub> − I<sub>B</sub>I<sub>C</sub> − I<sub>C</sub>I<sub>A</sub>)'],
      steps: [{ text: 'Beban 10 A, 6 A, dan 2 A:', formula: '√(100 + 36 + 4 − 60 − 12 − 20) = √48 = <b>6,93 A</b>' }],
    },
    SAFETY,
  ],
  tryThis: [
    'Tiga kumparan: sebuah generator berputar 1.000 kali tiap menit. Berapa pasang kutub yang memberi 50 Hz? (Tiga pasang.)',
    'Antarkabel: atur tegangan fase 230 V. Berapa tegangan antarkabelnya? (398 V, biasa ditulis 400 V.)',
    'Kabel netral: nyalakan hanya A sebesar 10 A, lalu tambahkan B dan C masing-masing 10 A. Apa yang terjadi pada arus netral? (Dari 10 A tetap 10 A saat B ditambah, lalu menjadi 0 saat C ditambah.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/grid'),
  sliders: [
    choice('topic', 'Yang diamati', [['power', 'Daya yang rata'], ['angle', 'Sudut beban'], ['frequency', 'Frekuensi jaringan']]),
    choice('phases', 'Daya: jumlah fase', [['three', 'Tiga'], ['one', 'Satu']]),
    range('lag', 'Daya: arus tertinggal', '°', 0, 60, 10, 0),
    range('power', 'Sudut: daya turbin', 'MW', 0, 130, 10, 60),
    range('emf', 'Sudut: GGL rotor (antarkabel)', 'kV', 8, 16, 1, 12),
    choice('governor', 'Frekuensi: pengatur uap', [['off', 'Mati'], ['on', 'Bekerja']]),
    range('step', 'Frekuensi: perubahan beban', '%', -30, 30, 5, 10),
    range('inertia', 'Frekuensi: konstanta inersia H', 's', 2, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Tiga denyut menjadi satu dorongan rata',
      body: [
        'Daya satu fase berdenyut. Pada jaringan 50 Hz denyutnya 100 kali tiap detik, dan turun sampai nol di antaranya. Bila arus tertinggal dari tegangan, sesaat daya bahkan mengalir balik dari beban ke generator.',
        'Pada tiga fase dengan beban sama besar, ketiga denyut itu bergeser 120° dan bagian yang berdenyut saling menghapus. Totalnya tetap setiap saat, juga ketika arus tertinggal. Poros generator pun ditahan dengan torsi yang rata, sehingga getarannya kecil.',
        'Alasan yang sama membuat tiga fase bisa memutar motor: tiga kumparan diam menghasilkan medan yang besarnya tetap dan arahnya berputar. Medan putar itu dibahas di modul motor listrik.',
      ],
      formulas: ['p<sub>satu fase</sub> = V I [cos φ − cos(2ωt − φ)]', 'p<sub>A</sub> + p<sub>B</sub> + p<sub>C</sub> = 3 V I cos φ'],
    },
    {
      heading: 'Sudut beban: pegas magnetik',
      body: [
        'Generator sinkron berputar tepat seirama dengan jaringan. Saat turbin diberi lebih banyak uap, putarannya tidak menjadi lebih cepat untuk seterusnya. Rotor hanya maju sedikit mendahului medan jaringan, lalu bertahan di sana. Sudut itu disebut sudut beban δ, dan bekerja seperti pegas yang diregangkan.',
        'V adalah tegangan fase jaringan, E adalah GGL yang dibuat medan rotor pada tiap fase, dan X adalah reaktansi sinkron. Hambatan kumparan diabaikan dan rotornya dianggap bulat.',
        'Pegas ini punya batas. Pada δ = 90° daya yang diteruskan sudah terbesar. Bila turbin memberi lebih dari itu, kelebihannya mempercepat rotor sampai lepas dari irama. Mesin sungguhan segera diputus oleh alat pengaman, dan dijalankan jauh di bawah batas.',
      ],
      formulas: ['P = 3 V E sin δ / X', '(2 H S / ω<sub>0</sub>) d²δ/dt² = P<sub>turbin</sub> − P − redaman'],
      steps: [
        { text: 'V dan E antarkabel masing-masing 11 kV dan 12 kV, jadi nilai fasenya dibagi √3. Dengan X = 1,1 Ω:', formula: 'P<sub>maks</sub> = 11 kV × 12 kV / 1,1 Ω = <b>120 MW</b>' },
        { text: 'Turbin memberi 60 MW:', formula: 'sin δ = 60 / 120, jadi δ = <b>30°</b>' },
      ],
    },
    {
      heading: 'Frekuensi adalah pengukur keseimbangan',
      body: [
        'Listrik di jaringan hampir tidak disimpan. Bila beban tiba-tiba lebih besar daripada daya turbin, kekurangannya diambil dari energi gerak semua rotor yang berputar. Rotor melambat, dan frekuensi turun bersama-sama di seluruh jaringan.',
        'Konstanta inersia H adalah energi gerak rotor dibagi daya kemampuannya. Untuk pembangkit biasa nilainya sekitar 2 sampai 10 detik. Makin besar H, makin lambat frekuensi berubah, dan makin banyak waktu untuk bertindak. Panel surya dan baterai tidak punya rotor, jadi inersianya harus ditiru oleh alat elektronik.',
      ],
      formulas: ['df/dt = −f<sub>0</sub> Δp / (2 H), dengan Δp = kelebihan beban dibagi kemampuan pembangkit'],
      steps: [{ text: 'Beban naik 10% dan H = 5 detik:', formula: 'df/dt = −50 × 0,1 / (2 × 5) = <b>−0,5 Hz tiap detik</b>' }],
    },
    {
      heading: 'Pengatur uap',
      body: [
        'Pengatur di setiap turbin membuka katup saat frekuensi turun. Pada contoh ini, daya turbin berubah 100% bila frekuensi berubah 5%. Hasilnya frekuensi berhenti turun, tetapi tenang sedikit di bawah 50 Hz. Operator jaringan lalu menambah daya pelan-pelan untuk mengembalikannya ke 50 Hz. Langkah terakhir itu tidak digambar.',
        'Rentang 47 sampai 52 Hz pada grafik dipakai sebagai batas contoh. Di luar rentang seperti itu, pembangkit diputus untuk melindungi mesinnya, dan padam bisa meluas. Untuk mencegahnya, sebagian beban biasanya diputus lebih dulu.',
      ],
      steps: [{ text: 'Beban naik 10% dengan pengatur bekerja:', formula: 'f = 50 × (1 − 0,05 × 0,1) = <b>49,75 Hz</b>' }],
    },
    SAFETY,
  ],
  tryThis: [
    'Daya: pilih satu fase dengan arus tertinggal 60°. Berapa daya terkecilnya? (−100% dari rata-rata: sesaat daya mengalir balik. Dengan tiga fase tetap 100%.)',
    'Sudut: dengan daya turbin 130 MW, GGL rotor berapa yang menjaga generator tetap seirama? (Mulai 14 kV, sebab batasnya 140 MW. Pada 13 kV batasnya tepat 130 MW, jadi tidak ada cadangan sama sekali.)',
    'Frekuensi: beban naik 10% tanpa pengatur. Bandingkan H = 5 dan H = 10. (Frekuensi turun 0,5 dan 0,25 Hz tiap detik. Dengan H dua kali, waktunya dua kali lebih lama.)',
    'Frekuensi: hidupkan pengatur dengan beban naik 30% dan H = 2. Mengapa frekuensi sempat turun lebih rendah daripada nilai akhirnya? (Katup turbin perlu waktu, dan selama itu rotor terus kehilangan energi: turun sampai 48,62 Hz, lalu tenang di 49,25 Hz.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'generator',
  title: 'Generator dan Listrik Tiga Fase',
  summary: 'Putar magnet untuk menyalakan lampu, lihat tiga tegangan yang bergiliran, dan jaga frekuensi jaringan listrik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
