import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-quantum-dots-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/vials'),
  sliders: [
    range('size', 'Garis tengah titik', 'nm', 2.2, 6.5, 0.1, 3),
    choice('lamp', 'Warna lampu', [['uv', 'Ultraviolet'], ['blue', 'Biru'], ['green', 'Hijau'], ['red', 'Merah']]),
    range('amount', 'Kepekatan', 'tingkat', 1, 5, 1, 3),
  ],
  lesson: [
    {
      heading: 'Satu bahan, banyak warna',
      body: [
        'Semua botol di rak berisi bahan yang sama, yaitu kadmium selenida (CdSe). Bahannya tidak dicampur pewarna. Yang berbeda hanya ukuran butirnya.',
        'Tekan Mulai. Di bawah lampu ultraviolet, butir yang kecil menyala biru dan butir yang besar menyala merah.',
      ],
    },
    {
      heading: 'Seberapa kecil?',
      body: [
        'Butir ini disebut titik kuantum. Garis tengahnya hanya beberapa nanometer. Satu nanometer sama dengan sepersejuta milimeter.',
        'Satu titik berisi ratusan sampai ribuan atom. Titik 3 nm berisi sekitar 520 atom, dan titik 6 nm sekitar 4.100 atom.',
      ],
    },
    {
      heading: 'Mengapa ukuran mengubah warna?',
      body: [
        'Cahaya membuat elektron di dalam titik bergerak. Dalam ruang yang sempit, elektron perlu energi lebih besar. Saat elektron kembali, energi itu keluar sebagai cahaya.',
        'Titik kecil melepas energi besar, jadi cahayanya biru. Titik besar melepas energi lebih kecil, jadi cahayanya merah.',
      ],
      steps: [
        { text: 'Titik 2,2 nm:', formula: '483 nm, biru' },
        { text: 'Titik 3 nm:', formula: '548 nm, hijau' },
        { text: 'Titik 5 nm:', formula: '609 nm, jingga' },
        { text: 'Titik 6 nm:', formula: '626 nm, merah' },
      ],
    },
    {
      heading: 'Lampunya juga harus cocok',
      body: [
        'Satu foton lampu harus membawa energi sedikitnya sebesar energi yang diperlukan titik. Foton ultraviolet cukup untuk semua ukuran di sini. Foton merah hanya cukup untuk titik yang paling besar.',
        'Menaikkan kepekatan menambah jumlah titik. Cahayanya lebih terang, tetapi warnanya tetap.',
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Sebagian layar televisi memakai titik kuantum untuk membuat warna hijau dan merah dari cahaya biru.',
        'Hadiah Nobel Kimia 2023 diberikan kepada Moungi Bawendi, Louis Brus, dan Aleksey Yekimov untuk penemuan dan pengembangan titik kuantum.',
        'Ini simulasi, bukan percobaan untuk dicoba di rumah. Sinar ultraviolet merusak mata dan kulit. Kadmium di dalam CdSe beracun, jadi bahan seperti ini hanya ditangani orang terlatih di laboratorium.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Warna dihitung dari hasil ukur puncak serapan CdSe. Pancaran sungguhan sedikit lebih merah. Terang di gambar tidak berskala, dan batas lampu dibuat tegas supaya mudah dibaca.'],
    },
  ],
  tryThis: [
    'Dengan lampu ultraviolet, cari titik terkecil yang menyala merah. (5,9 nm, sekitar 625 nm.)',
    'Naikkan kepekatan dari 1 ke 5. Apakah warnanya berubah? (Tidak, hanya lebih terang.)',
    'Pilih lampu merah. Ukuran berapa yang mulai menyala? (6,3 nm.)',
    'Pilih lampu hijau, lalu titik 2,6 nm. Mengapa gelap? (Titik itu perlu 2,37 eV, sedangkan foton hijau hanya 2,34 eV.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/confine'),
  sliders: [
    choice('graph', 'Grafik', [['terms', 'Susunan energi'], ['size', 'Energi terhadap ukuran'], ['real', 'Rumus dan hasil ukur']]),
    choice('material', 'Bahan', [['cdse', 'CdSe'], ['inp', 'InP (tanpa kadmium)']]),
    range('size', 'Garis tengah titik', 'nm', 2, 12, 0.1, 5),
  ],
  lesson: [
    {
      heading: 'Elektron dan lubang',
      body: [
        'Foton lampu mengangkat satu elektron melewati celah energi. Tempat yang ditinggalkan disebut lubang, dan ia bergerak seperti muatan positif.',
        'Di titik kuantum, keduanya terkurung dalam bola yang sama. Saat bertemu lagi, energinya keluar sebagai satu foton.',
      ],
    },
    {
      heading: 'Gelombang di dalam bola',
      body: [
        'Elektron punya sifat gelombang. Di dalam bola berjari-jari R, gelombang paling sederhana habis tepat di dinding. Bola yang lebih kecil memaksa gelombang lebih pendek, dan gelombang yang lebih pendek berarti energi lebih besar.',
        'Awan titik kuning dan ungu menunjukkan tempat keduanya mungkin ditemukan. Tempat itu paling rapat di tengah dan jarang di dekat dinding.',
      ],
      formulas: ['E<sub>kurung</sub> = ħ²π²/(2R²) · (1/m<sub>e</sub> + 1/m<sub>h</sub>)'],
    },
    {
      heading: 'Rumus Brus',
      body: [
        'Energi foton tersusun dari tiga bagian: celah bahan, energi kurungan yang menambah, dan tarikan listrik elektron dengan lubang yang mengurangi.',
        'Energi kurungan sebanding dengan 1/R², sedangkan tarikan sebanding dengan 1/R. Jadi pada titik kecil, kurungan yang menang.',
      ],
      formulas: ['E = E<sub>g</sub> + E<sub>kurung</sub> − 1,786 e²/(4π ε ε₀ R)', 'λ = h c/E'],
      steps: [
        { text: 'CdSe 5 nm, kurungan:', formula: '0,60 eV' },
        { text: 'Tarikan:', formula: '0,10 eV' },
        { text: 'Jumlahnya:', formula: '1,74 + 0,60 − 0,10 = 2,24 eV, atau 554 nm' },
      ],
    },
    {
      heading: 'Kapan terkurung kuat?',
      body: [
        'Di bongkah besar, elektron dan lubang punya jarak alami, yaitu jari-jari Bohr eksiton. Dengan nilai di sini jaraknya 5,56 nm untuk CdSe dan 9,37 nm untuk InP.',
        'Bila R jauh lebih kecil dari jarak itu, dindinglah yang mengatur keduanya. Bila R lebih besar, pasangan bergerak bersama dan rumus Brus tidak cocok lagi.',
      ],
      formulas: ['a<sub>B</sub> = 0,0529 nm × ε × (m<sub>0</sub>/m<sub>e</sub> + m<sub>0</sub>/m<sub>h</sub>)'],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus ini menganggap dinding tak tertembus dan memakai massa efektif bongkah besar. Untuk titik kecil hasilnya terlalu tinggi. Pilih grafik "Rumus dan hasil ukur" untuk melihatnya.',
        'Karena itu warna di tingkat Dasar memakai hasil ukur, bukan rumus ini. Nilai InP adalah nilai contoh dan tidak punya data ukur di halaman ini.',
      ],
      steps: [
        { text: 'CdSe 4 nm:', formula: 'rumus 2,55 eV, hasil ukur 2,12 eV' },
        { text: 'CdSe 3 nm:', formula: 'rumus 3,24 eV, hasil ukur 2,26 eV' },
      ],
    },
  ],
  tryThis: [
    'Pada CdSe, kecilkan titik dari 6 ke 3 nm. Berapa kali energi kurungannya? (4 kali, dari 0,41 menjadi 1,66 eV.)',
    'Pada langkah yang sama, berapa kali energi tariknya? (2 kali, dari 0,08 menjadi 0,16 eV.)',
    'Menurut rumus, mulai ukuran berapa titik CdSe memancarkan ultraviolet? (3,1 nm ke bawah. Hasil ukur masih menunjukkan cahaya tampak.)',
    'Pilih InP dan 12 nm. Cahaya apa yang keluar? (Inframerah, sekitar 853 nm.)',
    'Pada CdSe, mulai ukuran berapa titik dinilai terlalu besar? (11,2 nm, karena R 5,6 nm melewati 5,56 nm.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/crowd'),
  sliders: [
    choice('show', 'Yang dilihat', [['spread', 'Sebaran ukuran'], ['bulk', 'Bongkah 3D'], ['well', 'Lembaran 2D'], ['wire', 'Kawat 1D'], ['dot', 'Titik 0D']]),
    range('size', 'Ukuran atau tebal', 'nm', 3, 5.5, 0.1, 4),
    range('spread', 'Sebaran (untuk Sebaran ukuran)', '%', 0, 12, 1, 5),
  ],
  lesson: [
    {
      heading: 'Mengapa garis warnanya melebar?',
      body: [
        'Satu titik memancarkan garis yang cukup sempit. Dalam satu botol ada sangat banyak titik, dan ukurannya tidak persis sama. Tiap ukuran punya warna sendiri, jadi cahaya gabungannya lebih lebar.',
        'Tekan Mulai. Grafik mengumpulkan foton satu per satu sampai mengikuti garis putih, yaitu jumlah cahaya semua titik.',
      ],
      formulas: ['ΔE ≈ |dE/dD| · ΔD'],
      steps: [
        { text: 'Rata-rata 4 nm, semua sama:', formula: 'lebar 17 nm' },
        { text: 'Sebaran 5%:', formula: 'lebar 21 nm' },
        { text: 'Sebaran 10%:', formula: 'lebar 31 nm' },
      ],
    },
    {
      heading: 'Titik kecil lebih peka',
      body: [
        'Kurva energi terhadap ukuran lebih curam untuk titik kecil. Sebaran 10% memberi lebar 37 nm pada titik 3 nm, tetapi 29 nm pada titik 5,5 nm.',
        'Karena itu, membuat ukuran seragam sangat penting. Cara Bawendi pada 1993 menghasilkan titik yang jauh lebih seragam daripada sebelumnya.',
      ],
    },
    {
      heading: 'Rapat keadaan',
      body: [
        'Rapat keadaan g(E) menghitung berapa banyak keadaan elektron yang tersedia pada tiap energi. Bentuknya berubah bila satu, dua, atau tiga arah dikurung.',
        'Pilih bongkah, lembaran, kawat, lalu titik. Garis abu-abu adalah bongkah besar sebagai pembanding.',
      ],
      steps: [
        { text: 'Bongkah 3D:', formula: 'g ∝ √E' },
        { text: 'Lembaran 2D:', formula: 'g tetap di tiap anak tangga' },
        { text: 'Kawat 1D:', formula: 'g ∝ 1/√(E − E<sub>n</sub>)' },
        { text: 'Titik 0D:', formula: 'hanya garis terpisah' },
      ],
    },
    {
      heading: 'Energi awal ikut naik',
      body: ['Tiap arah yang dikurung menambah energi terendah yang sama besar, bila tebalnya sama. Contoh berikut untuk elektron CdSe dengan tebal 4 nm.'],
      formulas: ['E<sub>1</sub> = h²/(8 m* L²)'],
      steps: [
        { text: 'Lembaran:', formula: '1 × 0,181 = 0,18 eV' },
        { text: 'Kawat:', formula: '2 × 0,181 = 0,36 eV' },
        { text: 'Titik:', formula: '3 × 0,181 = 0,54 eV' },
      ],
    },
    {
      heading: 'Dipakai di layar',
      body: [
        'Layar mencampur merah, hijau, dan biru. Makin sempit garis tiap warna, makin murni warnanya, dan makin luas campuran yang bisa ditampilkan.',
        'Titik kuantum berbahan kadmium lazimnya punya lebar garis sekitar 20 sampai 30 nm. Titik InP tanpa kadmium sekitar 40 sampai 50 nm. Bahan baru terus dikembangkan.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Lebar satu titik 60 meV adalah nilai contoh. Semua titik dianggap sama terang dan bentuk sebarannya lonceng. Untuk ukuran di luar 2,2 sampai 6,5 nm, kurva ukur diperpanjang.',
        'Rapat keadaan dihitung untuk satu elektron dalam kotak dengan dinding tak tertembus. Titik sungguhan lebih mirip bola, jadi angka tingkatnya berbeda, tetapi tetap terpisah.',
      ],
    },
  ],
  tryThis: [
    'Pada rata-rata 4 nm, berapa sebaran terbesar yang masih disebut garis sempit? (7%, lebar 25 nm.)',
    'Dengan sebaran 10%, bandingkan 3 nm dan 5,5 nm. Mana yang lebih lebar? (3 nm: 37 nm. Yang 5,5 nm hanya 29 nm.)',
    'Pilih Titik 0D, lalu ubah tebal dari 4 ke 5 nm. Ke mana energi awalnya? (Turun dari 0,54 ke 0,35 eV.)',
    'Pilih Bongkah 3D dan geser ukuran. Mengapa grafiknya tetap? (Tidak ada arah yang terkurung.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'quantum-dots',
  title: 'Titik Kuantum: Warna dari Ukuran',
  summary: 'Ubah ukuran butir selebar beberapa nanometer dan lihat warnanya bergeser dari biru ke merah, lalu hitung energi elektron yang terkurung dan sebab garis warnanya melebar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
