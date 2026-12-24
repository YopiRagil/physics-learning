import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-qubit-design.md. Numbers in the lessons match the screen.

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

const gate = (id: string, label: string): Slider => ({
  id,
  label,
  kind: 'choice',
  options: [
    { value: 'none', label: 'Tidak ada' },
    { value: 'x', label: 'X' },
    { value: 'z', label: 'Z' },
    { value: 'h', label: 'H' },
  ],
  default: 'h',
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/split'),
  sliders: [
    {
      id: 'setup',
      label: 'Percobaan',
      kind: 'choice',
      options: [
        { value: 'guess', label: 'Dugaan lama' },
        { value: 'one', label: 'Satu magnet' },
        { value: 'two', label: 'Dua magnet' },
      ],
      default: 'one',
    },
    range('gradient', 'Gradien medan magnet', 'T/m', 250, 1500, 50, 1000),
    range('angle', 'Putaran magnet kedua', '°', 0, 180, 15, 90),
  ],
  lesson: [
    {
      heading: 'Atom sebagai magnet kecil',
      body: [
        'Atom perak bersifat seperti magnet yang sangat kecil. Bila medan magnet di satu sisi lebih kuat daripada di sisi lain, magnet kecil itu terdorong ke atas atau ke bawah, tergantung arahnya.',
        'Tekan Mulai untuk mengirim atom dari tungku ke layar.',
      ],
    },
    {
      heading: 'Yang diduga dan yang terjadi',
      body: [
        'Magnet biasa bisa menghadap ke mana saja. Jadi atomnya diduga tersebar merata dari atas sampai bawah. Pilih "Dugaan lama" untuk melihatnya.',
        'Pada tahun 1922 Otto Stern dan Walther Gerlach mencobanya. Hasilnya bukan jejak yang melebar, melainkan dua jejak yang terpisah.',
      ],
    },
    {
      heading: 'Spin',
      body: [
        'Sifat yang diukur di sini disebut spin. Pada atom perak, spinnya berasal dari satu elektron terluar. Ke arah mana pun magnetnya dipasang, hasil ukurnya hanya dua: searah atau berlawanan.',
        'Namanya berarti "berputar", tetapi elektron bukan bola yang benar-benar berputar. Spin adalah sifat bawaan, seperti massa dan muatan.',
      ],
    },
    {
      heading: 'Seberapa jauh terpisah?',
      body: ['Jarak kedua noda bertambah bila perubahan medannya lebih tajam. Pada magnet contoh sepanjang 3,5 cm dan atom berkecepatan 550 m/s:'],
      steps: [
        { text: 'Gradien 1.000 T/m:', formula: 'jarak dua noda = 0,21 mm' },
        { text: 'Gradien 500 T/m:', formula: 'jarak dua noda = 0,1 mm' },
      ],
    },
    {
      heading: 'Magnet kedua',
      body: [
        'Pilih "Dua magnet". Atom yang terukur bawah dihentikan, jadi hanya yang terukur atas yang sampai ke magnet kedua. Bila magnet kedua diputar sebesar θ, peluang atom terukur searah dengannya adalah:',
      ],
      formulas: ['P = cos²(θ / 2)'],
      steps: [
        { text: 'θ = 0°, arahnya sama:', formula: 'P = 100%' },
        { text: 'θ = 60°:', formula: 'P = cos² 30° = 75%' },
        { text: 'θ = 90°, tegak lurus:', formula: 'P = cos² 45° = 50%' },
      ],
    },
    {
      heading: 'Mengukur berarti mengubah',
      body: [
        'Setelah melewati magnet yang tegak lurus, atom tidak lagi pasti "atas". Bila diukur dengan arah semula, hasilnya kembali separuh-separuh. Pengukuran di satu arah menghapus keterangan tentang arah yang lain.',
        'Hasil untuk satu atom tidak bisa diramalkan. Yang bisa diramalkan adalah peluangnya, dan itu terlihat setelah banyak atom.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan "Dugaan lama" dengan "Satu magnet". Di bagian mana layar perbedaannya paling jelas?',
    'Pilih dua magnet dan putar magnet kedua ke 120°. Berapa peluang searahnya, dan berapa atom yang benar-benar terukur searah?',
    'Pada sudut berapa tidak ada satu pun atom yang terukur searah magnet kedua? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/sphere'),
  sliders: [
    gate('first', 'Gerbang pertama'),
    range('phase', 'Putaran terhadap sumbu tegak (Rz)', '°', 0, 360, 15, 60),
    gate('last', 'Gerbang terakhir'),
    range('shots', 'Banyak pengukuran', '', 10, 1000, 10, 200),
  ],
  lesson: [
    {
      heading: 'Dari spin ke qubit',
      body: [
        'Bit biasa bernilai 0 atau 1. Qubit adalah sistem kuantum dengan dua hasil ukur, misalnya spin atas dan spin bawah, yang diberi nama |0⟩ dan |1⟩. Sebelum diukur, keadaannya bisa berupa gabungan keduanya, yang disebut superposisi.',
        'Tekan Mulai untuk melihat panahnya diputar lalu diukur.',
      ],
      formulas: ['|ψ⟩ = cos(θ/2) |0⟩ + e<sup>iφ</sup> sin(θ/2) |1⟩'],
    },
    {
      heading: 'Bola Bloch',
      body: [
        'Setiap keadaan satu qubit bisa digambar sebagai panah ke permukaan bola. Kutub atas adalah |0⟩ dan kutub bawah |1⟩. Sudut θ diukur dari kutub atas, dan φ adalah arahnya mengelilingi sumbu tegak.',
      ],
    },
    {
      heading: 'Gerbang memutar panah',
      body: [
        'Gerbang X memutar panah setengah putaran terhadap sumbu x, jadi |0⟩ menjadi |1⟩. Gerbang Z memutar setengah putaran terhadap sumbu tegak. Gerbang H memutar setengah putaran terhadap sumbu miring di antara x dan sumbu tegak, sehingga |0⟩ pindah ke khatulistiwa.',
      ],
    },
    {
      heading: 'Mengukur',
      body: ['Hasil ukur hanya 0 atau 1. Peluangnya ditentukan oleh tinggi ujung panah z, dari −1 di bawah sampai 1 di atas.'],
      formulas: ['P(0) = cos²(θ/2) = (1 + z) / 2'],
      steps: [
        { text: 'H, Rz 60°, lalu H menghasilkan:', formula: 'z = 0,5' },
        { text: 'Peluang hasil 0:', formula: 'P(0) = (1 + 0,5) / 2 = 75%' },
        { text: 'Dari 200 pengukuran di sini:', formula: '149 kali 0, yaitu 74,5%' },
      ],
    },
    {
      heading: 'Fase yang tersembunyi',
      body: [
        'Ganti gerbang terakhir menjadi "Tidak ada", lalu ubah putaran Rz. Panahnya berputar di khatulistiwa, tetapi peluangnya tetap 50%. Pasang lagi H sebagai gerbang terakhir, dan putaran itu mengubah hasilnya. Fase tidak terlihat langsung, tetapi menentukan bagaimana amplitudo saling menguatkan atau menghapus. Peristiwa itu disebut interferensi.',
      ],
      formulas: ['H, Rz(φ), H: P(0) = cos²(φ/2)'],
    },
    {
      heading: 'Bukan sekadar bit yang belum diketahui',
      body: [
        'Setelah satu gerbang H, hasilnya 50% nol dan 50% satu, seperti koin. Tetapi bila H dipasang dua kali tanpa Rz, hasilnya selalu 0. Koin yang dilempar dua kali tidak akan begitu.',
        'Satu pengukuran hanya memberi satu bit. Untuk mengetahui arah panahnya, qubit yang sama harus disiapkan dan diukur berkali-kali.',
      ],
    },
    {
      heading: 'Qubit sungguhan',
      body: [
        'Qubit bisa dibuat dari spin elektron, polarisasi foton, ion yang dijebak, atau rangkaian superkonduktor. Gangguan kecil dari sekitarnya merusak superposisi. Peristiwa itu disebut dekoherensi, dan menjadi salah satu kesulitan terbesar komputer kuantum.',
      ],
    },
  ],
  tryThis: [
    'Setel Rz ke 0° dengan H di awal dan akhir. Mengapa hasilnya selalu 0?',
    'Dengan H di awal dan akhir, berapa Rz yang membuat hasilnya selalu 1?',
    'Pada Rz 60°, bandingkan 10 dan 1.000 pengukuran. Mana yang lebih dekat ke 75%?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/search'),
  sliders: [
    range('qubits', 'Banyak qubit', '', 2, 5, 1, 3),
    range('rounds', 'Banyak putaran', '', 0, 8, 1, 2),
  ],
  lesson: [
    {
      heading: 'Mencari satu di antara banyak',
      body: [
        'Ada N kotak dan hanya satu yang benar. Kita bisa memeriksa apakah sebuah kotak benar, tetapi tidak punya petunjuk lain. Dengan membuka satu per satu, rata-rata diperlukan kira-kira N/2 pemeriksaan. Lov Grover menemukan cara kuantum yang memerlukan kira-kira √N.',
        'Tekan Mulai untuk mengikuti amplitudonya langkah demi langkah.',
      ],
    },
    {
      heading: 'Beberapa qubit, banyak amplitudo',
      body: [
        'Keadaan n qubit memuat N = 2<sup>n</sup> amplitudo, satu untuk setiap deretan 0 dan 1. Amplitudo bisa negatif, dan peluang sebuah hasil adalah kuadratnya. Jumlah semua peluang selalu 1.',
        'Gerbang H pada setiap qubit membagi amplitudo sama rata.',
      ],
      formulas: ['amplitudo awal = 1 / √N'],
    },
    {
      heading: 'Mengapa tidak langsung diukur?',
      body: [
        'Kalau diukur sekarang, kita hanya mendapat satu kotak acak. Superposisi saja tidak memberi jawaban. Amplitudonya harus diolah dulu agar yang benar menguat dan yang lain saling menghapus.',
      ],
    },
    {
      heading: 'Satu putaran',
      body: ['Langkah pertama: penanda membalik tanda amplitudo kotak yang benar. Peluangnya belum berubah. Langkah kedua: semua amplitudo dicerminkan terhadap rata-ratanya.'],
      formulas: ['a menjadi 2 × rata-rata − a'],
      steps: [
        { text: '2 qubit, 4 kotak, amplitudo awal:', formula: '½, ½, ½, ½' },
        { text: 'Tanda yang benar dibalik:', formula: '½, ½, ½, −½, rata-rata ¼' },
        { text: 'Kotak yang salah:', formula: '2 × ¼ − ½ = 0' },
        { text: 'Kotak yang benar:', formula: '2 × ¼ + ½ = 1, jadi peluangnya 100%' },
      ],
    },
    {
      heading: 'Berapa putaran?',
      body: ['Setiap putaran memutar keadaan dengan sudut yang sama ke arah jawaban. Bila diteruskan, keadaannya lewat dari jawaban dan peluangnya turun lagi.'],
      formulas: ['P = sin²[(2k + 1) t], dengan sin t = 1/√N', 'putaran terbaik ≈ π√N / 4'],
      steps: [
        { text: '3 qubit, 8 kotak:', formula: 'k = 1: 78,1%, k = 2: 94,5%, k = 3: 33,0%' },
        { text: '5 qubit, 32 kotak:', formula: 'k = 4: 99,9%' },
        { text: 'Satu juta kotak:', formula: 'sekitar 785 putaran, dibanding rata-rata 500.000 pemeriksaan' },
      ],
    },
    {
      heading: 'Dari mana penanda tahu jawabannya?',
      body: [
        'Penanda tidak menyimpan jawaban. Ia hanya rangkaian yang memeriksa syarat, misalnya apakah sebuah angka memenuhi persamaan. Memeriksa sering jauh lebih mudah daripada mencari.',
      ],
    },
    {
      heading: 'Batasnya',
      body: [
        'Percepatannya hanya akar kuadrat, dan sudah terbukti tidak ada cara kuantum yang jauh lebih cepat untuk pencarian tanpa petunjuk. Komputer kuantum juga tidak lebih cepat untuk semua soal. Gerbang pada perangkat sekarang masih sering meleset, sehingga percepatan ini belum berguna secara praktis.',
      ],
    },
  ],
  tryThis: [
    'Pada 2 qubit, naikkan putaran dari 1 ke 2. Mengapa peluangnya kembali seperti menebak?',
    'Cari banyak putaran terbaik untuk 4 dan 5 qubit. Apakah kotak yang dua kali lebih banyak memerlukan putaran dua kali lebih banyak?',
    'Pada 3 qubit, pilih 6 putaran. Peluangnya hampir 100%. Mengapa 2 putaran tetap pilihan yang lebih baik?',
  ],
};

const manifest: ModuleManifest = {
  id: 'qubit',
  title: 'Spin dan Qubit',
  summary: 'Lihat atom perak terbelah menjadi dua noda, putar panah qubit dengan gerbang, lalu perkuat jawaban yang benar dengan pencarian Grover.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
