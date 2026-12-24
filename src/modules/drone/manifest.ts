import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-drone-design.md. Numbers in the lessons match the screen.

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

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/quad'),
  sliders: [
    {
      id: 'move',
      label: 'Gerakan',
      kind: 'choice',
      options: [
        { value: 'level', label: 'Naik-turun' },
        { value: 'tilt', label: 'Maju' },
        { value: 'yaw', label: 'Menoleh' },
      ],
      default: 'level',
    },
    range('spin', 'Putaran baling-baling', 'per menit', 4000, 8000, 100, 6300),
    range('mass', 'Massa drone', 'kg', 0.5, 1.5, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Mendorong udara ke bawah',
      body: [
        'Baling-baling yang berputar mendorong udara ke bawah. Udara membalas dengan mendorong baling-baling ke atas, sama kuat. Inilah aksi dan reaksi.',
        'Tekan Mulai untuk menerbangkan drone dari ketinggian 5 m.',
      ],
    },
    {
      heading: 'Naik, melayang, atau turun',
      body: ['Drone melayang diam bila dorongan ke atas sama dengan beratnya. Bila dorongannya lebih besar, drone naik. Bila lebih kecil, drone turun.'],
      steps: [
        { text: 'Berat drone 1 kg:', formula: '1 × 9,8 = 9,8 N' },
        { text: 'Dorongan tiap baling-baling saat melayang:', formula: '9,8 ÷ 4 = 2,5 N (dibulatkan)' },
      ],
    },
    {
      heading: 'Putaran dua kali, dorongan empat kali',
      body: ['Baling-baling yang berputar lebih cepat mendorong lebih banyak udara, dan udaranya juga lebih kencang. Karena itu dorongannya sebanding dengan kuadrat putaran.'],
      steps: [
        { text: 'Putaran 4.000 per menit:', formula: 'dorongan 4,4 N' },
        { text: 'Putaran 8.000 per menit:', formula: 'dorongan 17,4 N, empat kalinya' },
      ],
    },
    {
      heading: 'Miring untuk maju',
      body: [
        'Drone tidak punya baling-baling yang menghadap ke belakang. Untuk maju, baling-baling belakang dipercepat sebentar sehingga badannya miring. Dorongannya sekarang sebagian ke atas dan sebagian ke depan.',
        'Bagian yang ke atas menjadi lebih kecil. Jadi saat miring, putarannya harus ditambah agar drone tidak turun.',
      ],
    },
    {
      heading: 'Mengapa arah putarnya berbeda?',
      body: [
        'Saat motor memutar baling-baling ke kiri, badan drone terdorong berputar ke kanan. Bila keempatnya berputar searah, badan drone ikut berputar terus.',
        'Karena itu dua baling-baling berputar ke kiri dan dua ke kanan. Yang bersebelahan selalu berlawanan, jadi pengaruhnya saling menghapus.',
      ],
    },
    {
      heading: 'Menoleh dengan sengaja',
      body: ['Pilih "Menoleh". Baling-baling biru dipercepat dan yang jingga diperlambat. Jumlah dorongannya tetap, jadi drone tidak naik atau turun, tetapi badannya berputar.'],
    },
    {
      heading: 'Terbang dengan aman',
      body: ['Jauhkan jari dan wajah dari baling-baling. Terbangkan drone di tempat terbuka, jauh dari orang dan bandara, dan ikuti aturan setempat.'],
    },
  ],
  tryThis: [
    'Buat massanya 0,5 kg. Pada putaran berapa drone kira-kira melayang? Apakah tepat setengah dari 6.000?',
    'Pilih "Maju" pada 6.000 putaran per menit. Mengapa drone turun, dan putaran berapa yang mencegahnya?',
    'Pilih "Menoleh". Berapa dorongan baling-baling yang cepat dan yang lambat? Berapa jumlah keempatnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/hover'),
  sliders: [
    range('battery', 'Massa baterai', 'kg', 0.1, 2, 0.1, 0.3),
    range('body', 'Massa drone tanpa baterai', 'kg', 0.3, 1.5, 0.1, 0.9),
    range('radius', 'Jari-jari baling-baling', 'cm', 6, 25, 1, 12),
  ],
  lesson: [
    {
      heading: 'Melayang pun butuh daya',
      body: [
        'Buku di atas meja tidak butuh energi untuk tetap di tempatnya. Drone berbeda: ia harus terus mendorong udara baru ke bawah, dan udara itu membawa pergi energi gerak.',
        'Tekan Mulai untuk melayang sampai baterainya hampir habis.',
      ],
    },
    {
      heading: 'Dari momentum ke daya',
      body: ['Baling-baling dianggap cakram tipis seluas A. Udara melewatinya dengan laju v, lalu melaju sampai 2v jauh di bawah. Dorongannya sama dengan momentum yang diberikan ke udara tiap detik.'],
      formulas: ['T = (ρ A v) × 2v', 'v = √[T / (2 ρ A)]', 'P = T v = √[T³ / (2 ρ A)]'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Drone 0,9 kg, baterai 0,3 kg, empat baling-baling berjari-jari 12 cm:'],
      steps: [
        { text: 'Dorongan:', formula: 'T = 1,2 × 9,81 = 11,8 N' },
        { text: 'Luas keempatnya:', formula: 'A = 4 × π × 0,12² = 0,181 m²' },
        { text: 'Laju udara di cakram:', formula: 'v = √[11,8 / (2 × 1,225 × 0,181)] = 5,2 m/s' },
        { text: 'Daya ke udara:', formula: 'P = 60,6 W' },
        { text: 'Daya dari baterai, bila separuhnya terbuang:', formula: '121 W' },
      ],
    },
    {
      heading: 'Baling-baling besar lebih hemat',
      body: [
        'Untuk dorongan yang sama, lebih baik mendorong banyak udara pelan-pelan daripada sedikit udara dengan kencang. Jari-jari dua kali berarti luas empat kali dan daya setengahnya.',
        'Karena itu helikopter memakai rotor yang sangat lebar.',
      ],
      steps: [{ text: 'Jari-jari 12 cm menjadi 24 cm:', formula: '121 W menjadi 61 W, 19 menit menjadi 38 menit' }],
    },
    {
      heading: 'Baterai yang memberatkan',
      body: ['Baterai dua kali lebih besar menyimpan energi dua kali lipat. Tetapi drone juga makin berat, dan daya naik lebih cepat daripada massanya. Jadi waktu terbangnya bertambah kurang dari dua kali.'],
      formulas: ['waktu ∝ m<sub>baterai</sub> / (m<sub>drone</sub> + m<sub>baterai</sub>)<sup>3/2</sup>'],
      steps: [
        { text: 'Baterai 0,3 kg:', formula: '19 menit' },
        { text: 'Baterai 0,6 kg:', formula: '27,2 menit' },
        { text: 'Terlama, baterai 2 × 0,9 = 1,8 kg:', formula: '33,8 menit' },
      ],
    },
    {
      heading: 'Di dunia nyata',
      body: ['Drone sungguhan jarang membawa baterai seberat itu. Motornya belum tentu kuat, geraknya menjadi lamban, dan tambahan waktunya di dekat puncak hanya sedikit. Lihat betapa datar grafiknya di sana.'],
    },
  ],
  tryThis: [
    'Gandakan jari-jari dari 12 ke 24 cm. Menjadi berapa bagian dayanya?',
    'Setel massa drone 0,5 kg, lalu cari massa baterai dengan waktu terbang terlama.',
    'Pada setelan awal, bandingkan tambahan waktu dari baterai 0,3 ke 0,6 kg dengan dari 1,5 ke 1,8 kg.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tail'),
  sliders: [
    range('tail', 'Dorongan rotor ekor', 'N', 0, 1200, 5, 200),
    range('mass', 'Massa helikopter', 'kg', 600, 1800, 100, 1000),
    range('radius', 'Jari-jari rotor utama', 'm', 4, 7, 0.5, 5),
  ],
  lesson: [
    {
      heading: 'Satu rotor, satu masalah',
      body: [
        'Mesin memutar rotor ke satu arah, dan rotor memutar badan helikopter ke arah sebaliknya dengan torsi yang sama besar. Drone menghapusnya dengan rotor yang berlawanan arah. Helikopter dengan satu rotor utama butuh cara lain.',
        'Tekan Mulai. Pada setelan awal rotor ekornya kurang kuat.',
      ],
    },
    {
      heading: 'Berapa torsinya?',
      body: ['Daya adalah torsi dikali laju sudut. Daya melayang dihitung dengan teori momentum, lalu dibagi efisiensi rotor η.'],
      formulas: ['P = (1/η) √[T³ / (2 ρ π R²)]', 'τ = P / Ω'],
      steps: [
        { text: 'Helikopter 1.000 kg, R = 5 m, η = 75%:', formula: 'P = 93,3 kW' },
        { text: 'Ujung bilah 210 m/s:', formula: 'Ω = 210 / 5 = 42 rad/s' },
        { text: 'Torsi balik pada badan:', formula: 'τ = 93.300 / 42 ≈ 2.220 N m' },
      ],
    },
    {
      heading: 'Rotor ekor sebagai pengungkit',
      body: ['Rotor kecil di ujung ekor mendorong ke samping. Karena lengannya panjang, dorongan yang kecil sudah cukup.'],
      formulas: ['F<sub>ekor</sub> × ℓ = τ'],
      steps: [
        { text: 'Lengan dari poros ke rotor ekor:', formula: 'ℓ = 6,2 m' },
        { text: 'Dorongan yang diperlukan:', formula: 'F = 2.220 / 6,2 = 358 N' },
        { text: 'Dibanding berat helikopter:', formula: '358 / 9.807 = 3,7%' },
      ],
    },
    {
      heading: 'Bila tidak seimbang',
      body: ['Torsi bersih memberi percepatan sudut. Badan berputar makin cepat, sampai hambatan udara pada badan dan ekor menahannya. Pilot menoleh dengan cara yang sama: pedal kaki mengubah sudut bilah rotor ekor, sehingga dorongannya sedikit bertambah atau berkurang.'],
      formulas: ['τ − F<sub>ekor</sub> ℓ = I α'],
    },
    {
      heading: 'Setiap kali daya berubah',
      body: ['Helikopter yang lebih berat butuh daya dan torsi lebih besar. Karena τ sebanding dengan T<sup>3/2</sup>, dorongan ekor harus ikut diubah setiap kali pilot menambah daya angkat.'],
      steps: [{ text: 'Massa 1.000 menjadi 1.500 kg:', formula: 'dorongan ekor 358 N menjadi 659 N' }],
    },
    {
      heading: 'Rotor yang lebih lebar',
      body: ['Pada laju ujung bilah yang sama, rotor lebih lebar memerlukan daya lebih kecil tetapi berputar lebih lambat. Kedua pengaruh itu tepat saling menghapus, jadi torsinya tetap. Dorongan ekor turun hanya karena ekornya lebih panjang.'],
      formulas: ['P ∝ 1/R, Ω ∝ 1/R, jadi τ = P/Ω tetap'],
    },
    {
      heading: 'Harga rotor ekor dan pilihan lain',
      body: [
        'Rotor ekor memakai daya, di sini sekitar 3,6 kW, tetapi tidak ikut mengangkat. Sebagian helikopter memakai kipas di dalam sirip ekor, atau semburan udara di sepanjang ekor.',
        'Pilihan lain adalah dua rotor utama yang berlawanan arah, tersusun depan-belakang atau pada satu sumbu. Rotor ekor tidak diperlukan lagi, sama seperti pada drone.',
      ],
    },
  ],
  tryThis: [
    'Setel dorongan ekor 0 N, lalu 500 N. Ke arah mana badan berputar pada masing-masing setelan?',
    'Cari dorongan ekor yang menyeimbangkan helikopter 1.500 kg.',
    'Ubah jari-jari rotor dari 4 ke 7 m. Mana yang berubah: daya, torsi, atau dorongan ekor yang diperlukan?',
  ],
};

const manifest: ModuleManifest = {
  id: 'drone',
  title: 'Drone dan Helikopter',
  summary: 'Terbangkan drone dengan empat baling-baling, cari baterai yang memberi waktu terbang terlama, lalu jaga helikopter agar badannya tidak ikut berputar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
