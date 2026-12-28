import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-trebuchet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/throw'),
  sliders: [range('weight', 'Massa beban', 'kg', 20, 100, 10, 50), range('release', 'Bola lepas sebelum lengan tegak', '°', 0, 90, 5, 60)],
  lesson: [
    {
      heading: 'Beban berat, bola ringan',
      body: [
        'Trebuchet adalah alat pelontar dari abad pertengahan. Bentuknya seperti jungkat-jungkit yang berat sebelah: lengan pendek membawa beban berat, lengan panjang membawa bola ringan.',
        'Tekan Mulai. Beban jatuh, lengan pendek ikut turun, dan lengan panjang terayun ke atas. Ujung lengan panjang menempuh lingkaran yang lebih besar dalam waktu yang sama, jadi ujungnya bergerak lebih cepat daripada beban.',
        'Tidak ada karet atau pegas di sini. Tenaganya berasal dari beban yang tadinya diangkat, lalu jatuh.',
      ],
    },
    {
      heading: 'Kapan bola harus lepas?',
      body: [
        'Bola terbang ke arah gerak ujung lengan pada saat lepas. Lengan yang masih rebah mendorong bola lurus ke atas. Lengan yang sudah tegak mendorong bola mendatar.',
        'Lepas terlalu awal: bola melambung tinggi lalu jatuh dekat. Lepas terlambat: bola mendatar dan cepat menyentuh tanah. Yang terjauh ada di antaranya.',
      ],
      steps: [
        { text: 'Beban 50 kg, lepas 60° sebelum tegak:', formula: 'jarak 8,5 m' },
        { text: 'Lepas 30° sebelum tegak:', formula: 'jarak 13,5 m, hampir yang terjauh' },
        { text: 'Lepas tepat saat tegak (0°):', formula: 'jarak 9 m' },
      ],
    },
    {
      heading: 'Beban dua kali, jarak tidak dua kali',
      body: ['Beban yang lebih berat memutar lengan lebih cepat. Tetapi beban itu sendiri juga harus ikut bergerak, dan makin berat makin banyak tenaga yang dipakainya. Karena itu hasilnya bertambah sedikit demi sedikit.'],
      steps: [{ text: 'Lepas 30°, beban 50 kg lalu 100 kg:', formula: '13,5 m menjadi 18,2 m' }],
    },
    {
      heading: 'Aman dulu',
      body: ['Jangan membuat alat seperti ini dalam ukuran besar. Lengan yang tertahan beban menyimpan banyak tenaga dan bisa terlepas tiba-tiba. Untuk percobaan, pakai mainan kecil dengan bola kertas bersama orang dewasa, berdiri di samping, dan jangan pernah mengarahkannya ke orang, hewan, atau rumah.'],
    },
  ],
  tryThis: [
    'Dengan beban 50 kg, cari saat lepas yang paling jauh. (30° sebelum tegak, 13,5 m.)',
    'Atur lepas 90° sebelum tegak. Apa yang terjadi? (Bola naik lurus lalu jatuh di tempat yang sama: jarak 0 m.)',
    'Lepas 45°, ubah beban dari 20 kg ke 100 kg. Bebannya 5 kali. Jaraknya berapa kali? (Sekitar 3,3 kali: 5,2 m menjadi 16,9 m.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/share'),
  sliders: [
    choice('topic', 'Grafik', [['share', 'Pembagian energi'], ['ratio', 'Panjang lengan']]),
    range('weight', 'Massa beban (M)', 'kg', 30, 100, 10, 50),
    range('ball', 'Massa bola (m)', 'kg', 0.5, 3, 0.5, 1),
    range('ratio', 'Lengan panjang / lengan pendek', 'kali', 2, 8, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Energi yang tersedia',
      body: ['Beban bermassa M yang bisa turun setinggi h menyediakan energi M g h. Pada alat contoh ini, lengan pendek 0,5 m mulai 45° di atas mendatar, sehingga h = 0,854 m sampai titik terendahnya.'],
      formulas: ['E = M g h'],
      steps: [{ text: 'Beban 50 kg:', formula: 'E = 50 × 9,81 × 0,854 = 419 J' }],
    },
    {
      heading: 'Batas jarak',
      body: ['Bayangkan alat sempurna: semua energi masuk ke bola bermassa m, dan bola dilempar 45° di tanah datar. Dari E = ½ m v² diperoleh v², lalu jarak R = v²/g.'],
      formulas: ['½ m v² = M g h → v² = 2 g h M/m', 'R<sub>batas</sub> = v² / g = 2 (M/m) h'],
      steps: [{ text: 'M = 50 kg, m = 1 kg:', formula: 'R = 2 × 50 × 0,854 = 85 m' }],
    },
    {
      heading: 'Mengapa hasilnya jauh di bawah batas?',
      body: [
        'Alat sederhana ini hanya mencapai 12,2 m. Saat bola lepas, beban masih bergerak, lengan masih berputar, dan beban belum sampai ke titik terendah. Energi itu tidak ikut terbang bersama bola.',
        'Semua bagian berputar bersama dengan kecepatan sudut ω yang sama. Bagian yang diterima bola bergantung pada momen inersianya dibanding seluruh alat.',
      ],
      formulas: ['E<sub>gerak bola</sub> / E<sub>gerak semua</sub> = m b² / (M a² + m b² + I<sub>lengan</sub>)'],
      steps: [
        { text: 'Beban 50 kg, bola 1 kg, perbandingan 4. Saat bola lepas:', formula: 'bola 18%, gerak beban 36%, lengan 28%, sisa tinggi beban 17%' },
        { text: 'Bola 3 kg:', formula: 'bola membawa 40%, tetapi jaraknya turun menjadi 7,8 m' },
      ],
    },
    {
      heading: 'Tuas dan panjang lengan',
      body: [
        'Bila lengan panjang b empat kali lengan pendek a, ujungnya bergerak empat kali lebih cepat daripada beban. Sebagai gantinya, beban harus melawan berat bola dan balok dengan lengan yang empat kali lebih panjang juga. Ini tuas biasa, hanya bergerak.',
        'Lengan yang pendek kurang cepat di ujungnya. Lengan yang terlalu panjang terlalu berat diayun. Ada panjang terbaik di tengah, dan letaknya bergeser bila bebannya diganti.',
      ],
      formulas: ['v<sub>ujung</sub> = (b/a) v<sub>beban</sub>', 'mulai bergerak bila M a > m b + m<sub>balok</sub> (b − a)/2'],
    },
    {
      heading: 'Batas model',
      body: ['Gesekan dan hambatan udara diabaikan, balok dianggap kaku dan 2 kg tiap meter. Persen lengan sudah termasuk energi untuk mengangkat balok, dan persen bola termasuk ketinggiannya saat lepas. Ukuran alat ini contoh, bukan alat sejarah tertentu.'],
    },
  ],
  tryThis: [
    'Pilih "Panjang lengan" dengan beban 50 kg dan bola 1 kg. Perbandingan berapa yang terjauh? (5 kali, 12,7 m.)',
    'Naikkan beban ke 100 kg. Ke mana letak yang terbaik bergeser? (Ke 6,5 kali, 22,4 m. Beban yang lebih berat sanggup mengayun lengan yang lebih panjang.)',
    'Bandingkan bola 0,5 kg dan 3 kg pada beban 50 kg dan perbandingan 4. Mana yang membawa energi lebih banyak, mana yang lebih jauh? (Bola 3 kg membawa 40% tetapi hanya 7,8 m; bola 0,5 kg membawa 10% dan mencapai 13,8 m.)',
    'Dengan beban 30 kg dan bola 1 kg, perbandingan berapa yang membuat lengan tidak mau berayun? (Mulai 7 kali. Pada 6,5 kali lengan masih bergerak pelan dan jaraknya 2,8 m.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/sling'),
  sliders: [
    choice('topic', 'Grafik', [['energy', 'Energi selama ayunan'], ['release', 'Arah lepas']]),
    choice('load', 'Beban', [['hung', 'Digantung'], ['fixed', 'Dipasang mati']]),
    choice('cup', 'Bola', [['sling', 'Di ambin tali'], ['plain', 'Di mangkuk']]),
    range('weight', 'Massa beban', 'kg', 40, 200, 20, 100),
    range('sling', 'Panjang tali ambin', 'm', 0.8, 2.6, 0.2, 1.8),
    range('release', 'Arah bola saat lepas', '°', 10, 80, 5, 45),
  ],
  lesson: [
    {
      heading: 'Dua perbaikan yang besar',
      body: [
        'Pada alat sederhana, sebagian besar energi tertinggal di beban dan lengan. Trebuchet abad pertengahan memakai dua akal: bola ditaruh di ambin tali yang diikat ke ujung lengan, dan beban digantung supaya bisa berayun sendiri.',
        'Tali membuat lengan pelontar bertambah panjang pada saat yang tepat, tanpa menambah berat balok. Mula-mula bola terseret di tanah, lalu tali berayun mengelilingi ujung lengan dan mempercepat bola menjelang lepas.',
      ],
      steps: [
        { text: 'Beban 100 kg dipasang mati, bola di mangkuk:', formula: '16,9 m, 10% dari batas' },
        { text: 'Beban dipasang mati, tali 1,8 m:', formula: '99,9 m, 58%' },
        { text: 'Beban digantung, tali 1,8 m:', formula: '128 m, 75%' },
      ],
    },
    {
      heading: 'Ke mana energinya pergi?',
      body: [
        'Bandingkan garis biru, yaitu energi gerak beban. Dengan beban digantung dan tali 1,8 m, garis itu naik lalu turun lagi hampir ke nol saat bola lepas. Bola yang terayun menarik tali, tali mengerem lengan, dan lengan mengerem beban. Energinya berpindah ke bola.',
        'Beban yang hampir berhenti saat bola lepas adalah tanda alat yang disetel baik. Beban yang masih cepat berarti energi yang terbuang.',
      ],
      steps: [
        { text: 'Digantung, tali 1,8 m:', formula: 'bola 78%, gerak beban 3%, lengan 8%, sisa tinggi 11%' },
        { text: 'Dipasang mati, di mangkuk:', formula: 'bola 12%, gerak beban 53%, lengan 18%, sisa tinggi 17%' },
      ],
    },
    {
      heading: 'Persamaan geraknya',
      body: [
        'Tiga sudut cukup untuk menggambarkan alat ini: sudut lengan θ, sudut gantungan beban φ, dan sudut tali ψ. Energi gerak T dan energi potensial V ditulis dengan ketiganya, lalu persamaan Euler-Lagrange memberi tiga persamaan yang saling terkait.',
        'Persamaan itu tidak punya penyelesaian rumus yang sederhana, jadi komputer menghitungnya selangkah demi selangkah (Runge-Kutta orde 4, tiap 0,001 detik). Selama bola masih di tanah, ada satu syarat tambahan: tinggi bola tetap. Bola terangkat ketika gaya dorong tanah menjadi nol.',
      ],
      formulas: ['L = T − V', 'd/dt (∂L/∂q̇) − ∂L/∂q = 0, untuk q = θ, φ, ψ'],
      steps: [{ text: 'Pemeriksaan: jumlah semua energi selama ayunan harus tetap.', formula: 'penyimpangannya kurang dari 0,001%' }],
    },
    {
      heading: 'Arah lepas',
      body: [
        'Pada trebuchet sungguhan, satu ujung tali hanya dikaitkan ke pasak di ujung lengan. Ketika tali cukup lurus dengan lengan, kaitannya meluncur lepas. Bentuk pasak mengatur saatnya.',
        'Dengan tali, laju bola menjelang lepas hampir tetap. Yang menentukan jarak tinggal arahnya, dan yang terbaik dekat 45°. Tanpa tali, lengan masih bertambah cepat, sehingga lebih baik lepas sedikit lebih lambat, pada arah yang lebih landai.',
      ],
    },
    {
      heading: 'Beban digantung tidak selalu menang',
      body: [
        'Pada beban 40 kg dan tali 1,8 m, beban yang dipasang mati justru lebih jauh: 43,4 m dibanding 40,1 m. Alat yang ringan bergerak lebih pelan, sehingga beban yang dipasang mati pun sempat terkuras. Pada beban 200 kg, yang digantung menang jauh: 236 m dibanding 140 m.',
        'Panjang tali, panjang lengan, dan perbandingan massa harus dicocokkan bersama. Penelitian dengan model lengkap mendapat alat ideal yang mencapai lebih dari 80% dari batas.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Semua bagian kaku, tali dianggap selalu tegang, dan tidak ada gesekan. Hambatan udara diabaikan, padahal pada laju lebih dari 30 m/s pengaruhnya besar: jarak sungguhan jelas lebih pendek. Ini alat contoh untuk belajar energi, bukan rancangan untuk dibuat.',
        'Jangan membuat trebuchet besar. Beban yang terangkat, tali yang terlepas, dan lengan yang masih berayun sesudah bola lepas dapat melukai orang di sekitarnya.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, ubah panjang tali. Mana yang terjauh? (1,8 m, 128 m. Tali 0,8 m hanya 37,2 m.)',
    'Pilih bola di mangkuk dan arah lepas 45°. Bandingkan beban digantung dan dipasang mati pada 100 kg. (28,5 m dan 16,9 m. Gantungan sudah membantu, tetapi tali membantu jauh lebih banyak.)',
    'Lihat grafik "Arah lepas" untuk bola di mangkuk, beban dipasang mati. Di arah berapa jarak terjauhnya? (33°, bukan 45°, karena lengan masih bertambah cepat.)',
    'Dengan beban digantung dan tali 1,8 m, ubah beban dari 100 kg menjadi 200 kg. Apakah persentase dari batas ikut naik? (Tidak, turun dari 75% ke 69%, walaupun jaraknya menjadi 236 m.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'trebuchet',
  title: 'Trebuchet: Pelontar Beban Jatuh',
  summary: 'Jatuhkan beban berat untuk melontar bola, cari ke mana energinya pergi, lalu lihat bagaimana tali dan beban gantung melipatgandakan jaraknya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
