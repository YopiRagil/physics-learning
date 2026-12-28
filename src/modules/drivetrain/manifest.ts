import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-drivetrain-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pair'),
  sliders: [
    choice('road', 'Jalan', [['steep', 'Tanjakan 25%'], ['hill', 'Tanjakan 10%'], ['flat', 'Datar']]),
    range('motor', 'Gigi di motor', 'gigi', 8, 40, 2, 12),
    range('wheel', 'Gigi di roda', 'gigi', 8, 40, 2, 36),
  ],
  lesson: [
    {
      heading: 'Gigi yang saling bertaut',
      body: [
        'Dua roda gigi bertaut seperti jari kedua tanganmu. Setiap kali satu gigi motor lewat, satu gigi roda ikut lewat. Tidak ada yang selip.',
        'Roda gigi kecil habis berputar lebih dulu. Kalau motor punya 12 gigi dan roda punya 36 gigi, motor harus berputar 3 kali supaya roda berputar 1 kali. Perhatikan juga arahnya: dua roda gigi yang bertaut selalu berputar berlawanan arah.',
      ],
      formulas: ['putaran roda = putaran motor × gigi motor / gigi roda'],
      steps: [
        { text: 'Motor berputar 5 kali tiap detik, 12 gigi memutar 36 gigi:', formula: '5 × 12 / 36 = 1,67 putaran tiap detik' },
      ],
    },
    {
      heading: 'Pelan tetapi kuat',
      body: [
        'Roda yang berputar 3 kali lebih pelan mendorong 3 kali lebih kuat. Sebaliknya, roda yang berputar 3 kali lebih cepat dorongannya tinggal sepertiga.',
        'Kamu boleh memilih cepat atau kuat, tetapi tidak bisa mendapat keduanya. Roda gigi tidak menambah tenaga, hanya menukarnya.',
      ],
      steps: [
        { text: 'Tanpa perbandingan gigi (sama banyak), dorongan terbesar di roda:', formula: '2 N' },
        { text: '12 gigi memutar 36 gigi, 3 kali lebih kuat:', formula: '3 × 2 N = <b>6 N</b>' },
      ],
    },
    {
      heading: 'Memilih gigi untuk jalan',
      body: [
        'Di jalan datar, mobil mainan ini hanya perlu dorongan 0,4 N. Di tanjakan 25% perlu 5,1 N, karena sebagian beratnya menarik ke belakang. Tanjakan 25% artinya naik 25 cm untuk setiap 1 m mendatar.',
        'Karena itu mobil memakai gigi rendah saat menanjak dan gigi tinggi saat melaju di jalan datar. Mobil sungguhan punya beberapa pasang roda gigi yang bisa dipilih.',
        'Hati-hati: jauhkan jari, rambut, dan ujung baju dari roda gigi yang berputar. Gigi yang bertaut bisa menjepit dengan sangat kuat.',
      ],
    },
  ],
  tryThis: [
    'Di jalan datar, tukar giginya menjadi 36 di motor dan 12 di roda. Berapa lajunya sekarang? (4,71 m/s, dari 0,52 m/s pada 12 dan 36: 9 kali lebih cepat)',
    'Pakai gigi 36 di motor dan 12 di roda di tanjakan 10%. Apa yang terjadi? (Mobil tidak bergerak: dorongannya 0,7 N, padahal perlu 2,3 N)',
    'Di tanjakan 25% dengan 36 gigi di roda, berapa gigi motor terbanyak yang masih sanggup menanjak? (14 gigi, lajunya 0,61 m/s)',
    'Di tanjakan 10% dengan 20 gigi di motor, berapa gigi roda paling sedikit yang sanggup? (24 gigi, dorongannya 2,4 N)',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/clutch'),
  sliders: [
    choice('topic', 'Cara menginjak gas', [['free', 'Gas tetap'], ['held', 'Putaran mesin dijaga']]),
    range('force', 'Gaya tekan kopling', 'N', 1000, 3000, 100, 1200),
    range('gas', 'Gas tetap: torsi mesin', 'N·m', 0, 70, 10, 60),
  ],
  lesson: [
    {
      heading: 'Mesin sudah berputar, mobil masih diam',
      body: [
        'Mesin bensin tidak bisa mulai dari putaran nol sambil menarik beban. Mesin harus sudah berputar, sedangkan roda mobil masih diam. Kopling menyambung keduanya sedikit demi sedikit.',
        'Cakram kopling (biru) terhubung ke roda. Pelat penekan (abu-abu) menjepitnya ke cakram mesin (jingga). Selama putarannya berbeda, permukaannya saling menggesek. Gesekan itu mempercepat mobil dan sekaligus memperlambat mesin, sampai keduanya sama cepat. Pada gambar ada celah supaya ketiganya terlihat.',
      ],
    },
    {
      heading: 'Torsi dari gesekan',
      body: [
        'Gaya geseknya μ N, bekerja sejauh jari-jari rata-rata R dari poros. Cakram dijepit dari dua sisi, jadi ada n = 2 permukaan gesek.',
        'Selama selip, torsi ini tidak bergantung pada selisih putaran. Yang mengaturnya adalah gaya tekan, dan itulah yang diatur kaki pengemudi.',
      ],
      formulas: ['T = μ N R n'],
      steps: [
        { text: 'Gaya tekan 1.200 N, μ = 0,3, R = 0,1 m:', formula: 'T = 0,3 × 1.200 × 0,1 × 2 = <b>72 N·m</b>' },
      ],
    },
    {
      heading: 'Berapa lama selipnya?',
      body: [
        'Mobil 1.000 kg di gigi satu terasa oleh poros kopling seperti roda berat dengan momen inersia I<sub>mobil</sub> = m (r / i)². Di sini r jari-jari roda dan i perbandingan gigi total.',
        'Kopling mempercepat sisi mobil dengan torsi T. Mesin mendapat torsi gas dikurangi T. Selisih putaran mengecil dengan laju tetap, jadi garis di grafiknya lurus.',
      ],
      formulas: ['α<sub>mobil</sub> = T / I<sub>mobil</sub>', 'α<sub>mesin</sub> = (T<sub>gas</sub> − T) / I<sub>mesin</sub>', 't = ω₀ / (α<sub>mobil</sub> − α<sub>mesin</sub>)'],
      steps: [
        { text: 'Momen inersia mobil di poros kopling:', formula: '1.000 × (0,3 / 8)² = 1,41 kg·m²' },
        { text: 'Sisi mobil dan sisi mesin (gas 60 N·m):', formula: '72 / 1,41 = 51,2 rad/s²&nbsp; dan&nbsp; (60 − 72) / 0,2 = −60 rad/s²' },
        { text: 'Mesin mulai 2.000 putaran/menit = 209,4 rad/s:', formula: 't = 209,4 / (51,2 + 60) = <b>1,88 s</b>' },
      ],
    },
    {
      heading: 'Separuh energinya menjadi panas',
      body: [
        'Pilih "Putaran mesin dijaga". Mesin tetap 2.000 putaran/menit, jadi usahanya T ω₀ t. Mobil mulai dari nol, jadi putaran rata-ratanya hanya setengah putaran mesin. Usaha yang sampai ke mobil pun hanya setengahnya.',
        'Sisanya menjadi kalor di permukaan kopling. Dijepit kuat atau pelan, kalornya sama. Yang berubah hanya waktunya, sehingga lebih kuat berarti panasnya datang lebih mendadak.',
      ],
      formulas: ['Q = ½ I<sub>mobil</sub> ω₀² = energi gerak mobil'],
      steps: [
        { text: 'Pada 2.000 putaran/menit:', formula: 'Q = ½ × 1,406 × 209,4² = <b>30,8 kJ</b>, sama dengan energi gerak mobil' },
      ],
    },
    {
      heading: 'Mengapa mesin bisa mati',
      body: [
        'Kalau kopling menjepit terlalu cepat, torsi gesek jauh melebihi torsi mesin. Mesin melambat sebelum mobil sempat menyusul. Pada contoh ini mesin mati di bawah 600 putaran/menit.',
        'Kalau jepitannya terlalu lemah, torsinya kalah oleh torsi gas. Mesin malah makin cepat, sedangkan kopling terus selip dan panas.',
        'Yang disederhanakan: torsi mesin dan gaya tekan dianggap tetap, dan hambatan jalan diabaikan. Ini pelajaran fisika, bukan petunjuk mengemudi atau memperbaiki mobil.',
      ],
    },
  ],
  tryThis: [
    'Dengan gas 60 N·m, berapa gaya tekan terbesar (kelipatan 100) yang tidak mematikan mesin? (1.400 N, menyatu dalam 1,17 detik; pada 1.500 N mesin mati)',
    'Dengan gaya tekan 1.200 N, berapa gas terkecil yang menjaga mesin tetap hidup? (50 N·m)',
    'Atur gas 70 N·m dan gaya tekan 1.000 N. Mengapa mesinnya makin cepat? (Torsi kopling hanya 60 N·m, kalah oleh gas, sehingga dalam 5 detik pun masih selip)',
    'Pilih "Putaran mesin dijaga" dan ubah gaya tekan dari 1.200 N menjadi 2.400 N. Apa yang berubah? (Waktunya setengah, dari 4,09 menjadi 2,05 detik. Kalornya tetap 30,8 kJ)',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/differential'),
  sliders: [
    choice('topic', 'Keadaan', [['bend', 'Menikung'], ['ice', 'Satu roda di jalan licin']]),
    choice('lock', 'Diferensial', [['open', 'Terbuka'], ['locked', 'Terkunci']]),
    range('radius', 'Menikung: jari-jari belokan', 'm', 5, 50, 5, 10),
    range('ice', 'Jalan licin: koefisien gesekan', '', 0.05, 0.8, 0.05, 0.1),
    range('grade', 'Jalan licin: tanjakan', '%', 0, 25, 5, 10),
  ],
  lesson: [
    {
      heading: 'Mengapa kedua roda tidak boleh sama cepat',
      body: [
        'Saat menikung, roda luar menempuh lingkaran yang lebih besar daripada roda dalam dalam waktu yang sama. Kalau kedua roda terpasang di satu poros kaku, salah satunya harus menggosok jalan.',
        'Perbedaan jaraknya tidak bergantung pada jari-jari belokan. Tiap satu lingkaran penuh selisihnya selalu 2π kali jarak antarroda.',
      ],
      formulas: ['ω<sub>luar</sub> = (v / r) (1 + b / 2R)', 'ω<sub>dalam</sub> = (v / r) (1 − b / 2R)'],
      steps: [
        { text: 'Jarak antarroda b = 1,5 m, belokan R = 10 m:', formula: 'luar 2π × 10,75 = 67,5 m,&nbsp; dalam 2π × 9,25 = 58,1 m' },
        { text: 'v = 3 m/s dan r = 0,3 m, putaran tengahnya 95,5 putaran/menit:', formula: 'luar 95,5 × 1,075 = 102,7,&nbsp; dalam 95,5 × 0,925 = 88,3' },
      ],
    },
    {
      heading: 'Cara kerja diferensial',
      body: [
        'Gigi kecil jingga muda memutar gigi besar (jingga). Gigi besar tidak memutar roda secara langsung. Ia membawa dua gigi ungu berkeliling, dan gigi ungu mendorong dua gigi biru di ujung kedua poros roda.',
        'Di jalan lurus, gigi ungu tidak berputar pada porosnya sendiri. Semuanya berkeliling sebagai satu kesatuan. Di tikungan, gigi ungu ikut berputar: satu gigi biru dipercepat dan yang lain diperlambat sama banyak. Jadi rata-ratanya selalu sama dengan putaran gigi besar.',
      ],
      formulas: ['ω<sub>gigi besar</sub> = (ω<sub>kiri</sub> + ω<sub>kanan</sub>) / 2'],
      steps: [
        { text: 'Periksa di tikungan 10 m:', formula: '(88,3 + 102,7) / 2 = 95,5 putaran/menit' },
      ],
    },
    {
      heading: 'Torsinya dibagi rata',
      body: [
        'Gigi ungu bekerja seperti timbangan sama lengan. Ia menyentuh kedua gigi biru pada jarak yang sama dari porosnya, jadi kedua sisi mendapat torsi yang sama besar. Gesekan di dalamnya diabaikan di sini.',
        'Ini baik di tikungan, tetapi merugikan di jalan licin. Roda di jalan licin hanya sanggup mendorong sebesar μ N. Roda di jalan kering ikut mendapat torsi sekecil itu, walaupun cengkeramannya bagus.',
      ],
      formulas: ['terbuka: F<sub>maks</sub> = 2 μ<sub>licin</sub> N', 'terkunci: F<sub>maks</sub> = (μ<sub>licin</sub> + μ<sub>kering</sub>) N'],
      steps: [
        { text: 'μ licin 0,1, beban tiap roda 2.500 N, diferensial terbuka:', formula: 'F = 2 × 0,1 × 2.500 = <b>500 N</b>' },
        { text: 'Yang perlu untuk mobil 1.000 kg di tanjakan 10%:', formula: '1.123 N, jadi mobil tidak maju' },
        { text: 'Diferensial terkunci, μ kering 0,8:', formula: 'F = (0,1 + 0,8) × 2.500 = <b>2.250 N</b>, cukup' },
      ],
    },
    {
      heading: 'Satu roda diam, satu roda dua kali lebih cepat',
      body: [
        'Bila mobil tidak maju, roda di jalan kering diam. Rata-ratanya harus tetap sama dengan putaran gigi besar, jadi roda yang selip berputar dua kali lebih cepat: 191 putaran/menit untuk gigi besar 95,5.',
        'Diferensial terkunci menyatukan kedua poros. Torsinya boleh berbeda, tetapi putarannya harus sama. Di belokan pada jalan kering ini membuat ban tergeser dan poros terbebani, sehingga pengunci hanya dipakai di tempat licin.',
        'Banyak mobil memakai jalan tengah: diferensial selip terbatas, atau rem yang menahan roda selip secara otomatis supaya roda satunya mendapat torsi.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Beban kedua roda dianggap sama dan tetap. Gesekan roda yang selip dianggap sebesar batasnya, padahal biasanya sedikit lebih kecil. Pada diferensial terkunci di belokan, geseran dianggap terbagi rata. Data mobilnya contoh, dan ini bukan petunjuk mengemudi di jalan licin.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan jari-jari belokan ke 5 m. Berapa putaran kedua roda? (Dalam 81,2 dan luar 109,8 putaran/menit; rata-ratanya tetap 95,5)',
    'Bandingkan belokan 10 m dan 50 m. Apakah selisih jarak tiap lingkaran berubah? (Tidak, tetap 9,4 m)',
    'Pada jalan licin dengan diferensial terbuka dan tanjakan 10%, berapa koefisien gesekan terkecil di slider yang membuat mobil berjalan? (0,25, dorongannya 1.250 N)',
    'Kunci diferensialnya dengan koefisien 0,1. Tanjakan paling curam mana yang masih sanggup? (20%, perlu 2.068 N dari 2.250 N)',
  ],
};
const manifest: ModuleManifest = { id: 'drivetrain', title: 'Kopling, Gigi, dan Diferensial', summary: 'Tukar cepat dengan kuat lewat roda gigi, sambungkan mesin ke mobil dengan kopling, lalu lihat diferensial membagi putaran di tikungan dan di jalan licin.', levels: { dasar, menengah, lanjut } };
export default manifest;
