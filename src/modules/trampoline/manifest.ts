import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-trampoline-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/bounce'),
  sliders: [
    range('height', 'Tinggi lompatan awal', 'm', 0.2, 1.5, 0.1, 1),
    range('mass', 'Massa pelompat', 'kg', 20, 60, 5, 40),
    range('loss', 'Energi yang hilang tiap pantulan', '%', 0, 40, 5, 20),
    {
      id: 'legs',
      label: 'Kaki pelompat',
      kind: 'choice',
      options: [
        { value: 'still', label: 'Diam saja' },
        { value: 'push', label: 'Mendorong lagi' },
      ],
      default: 'still',
    },
  ],
  lesson: [
    {
      heading: 'Energi yang terus berpindah',
      body: [
        'Saat melompat di trampolin, energimu berganti bentuk berkali-kali. Di puncak, energinya berupa energi karena ketinggian. Saat turun, energi itu berubah menjadi energi gerak. Saat matras melendut, energinya disimpan di pegas.',
        'Tekan Mulai dan perhatikan keempat batang. Saat satu batang memendek, batang lain memanjang. Jumlahnya selalu sama.',
      ],
    },
    {
      heading: 'Yang lentur adalah pegasnya',
      body: [
        'Kain matras trampolin kuat dan hampir tidak melar. Yang melar adalah puluhan pegas di sekelilingnya. Makin jauh matras melendut, makin kuat pegas menarik kembali.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Seorang anak 40 kg jatuh dari ketinggian 1 m di atas matras.',
      ],
      formulas: ['energi tinggi = m g h', 'v = √(2 g h)'],
      steps: [
        { text: 'Energi di puncak:', formula: '40 × 9,8 × 1 = 392 J' },
        { text: 'Laju saat menyentuh matras:', formula: '√(2 × 9,8 × 1) = 4,4 m/s' },
      ],
    },
    {
      heading: 'Mengapa lompatan makin rendah?',
      body: [
        'Tiap pantulan, sebagian energi berubah menjadi panas dan bunyi, di matras, pegas, dan udara. Energinya tidak lenyap, tetapi tidak bisa dipakai untuk melompat lagi.',
      ],
      steps: [
        { text: 'Hilang 20% dari 392 J:', formula: 'sekitar 78 J di pantulan pertama' },
        { text: 'Tinggi puncak berikutnya:', formula: '1 m → 0,8 m → 0,64 m → 0,51 m' },
      ],
    },
    {
      heading: 'Kaki menambah energi',
      body: [
        'Pelompat bisa menjaga tingginya dengan mendorong matras memakai kaki. Energi tambahannya berasal dari otot, dan otot mendapatkannya dari makanan. Pilih "Mendorong lagi" untuk melihatnya.',
        'Agar aman, lompatlah bergantian, satu orang saja di atas matras, dan pastikan pegasnya tertutup bantalan.',
      ],
    },
  ],
  tryThis: [
    'Setel energi yang hilang menjadi 40%. Setelah berapa pantulan tinggi lompatan 1 m menjadi kurang dari 0,3 m?',
    'Ubah massa dari 20 menjadi 60 kg. Apakah laju saat menyentuh matras berubah? Bagaimana dengan lendutannya?',
    'Pilih kaki "Mendorong lagi" dengan energi hilang 20%. Berapa joule yang harus ditambahkan kaki tiap pantulan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pushed'),
  sliders: [
    range('length', 'Panjang ayunan', 'm', 1.5, 3, 0.1, 2),
    range('interval', 'Jeda antardorongan', 's', 1.5, 4, 0.1, 2.8),
    range('impulse', 'Kekuatan dorongan', 'N·s', 2, 12, 1, 9),
    range('mass', 'Massa anak', 'kg', 20, 50, 5, 30),
  ],
  lesson: [
    {
      heading: 'Ayunan punya irama sendiri',
      body: [
        'Ayunan adalah bandul. Sekali digerakkan, ia bolak-balik dengan periode yang hampir tetap. Periode itu ditentukan oleh panjang ayunan, bukan oleh massa anak.',
        'Tekan Mulai untuk melihat ayunan yang didorong berkala. Panah kuning muncul setiap kali ada dorongan.',
      ],
      formulas: ['T = 2π √(L / g)'],
      steps: [
        { text: 'L = 2 m:', formula: 'T = 2,84 s' },
        { text: 'L = 3 m:', formula: 'T = 3,48 s' },
      ],
    },
    {
      heading: 'Dorongan kecil yang seirama',
      body: [
        'Bila dorongan datang setiap kali ayunan bergerak maju, energinya terus bertambah. Dorongan kecil pun akhirnya menghasilkan ayunan yang tinggi. Inilah resonansi.',
        'Bila jedanya tidak cocok, sebagian dorongan datang saat ayunan bergerak mundur. Dorongan itu mengerem.',
      ],
      steps: [
        { text: 'Jeda 2,8 s pada L = 2 m:', formula: 'sudut terbesar 25°' },
        { text: 'Jeda 2,4 s, dorongan sama kuat:', formula: 'sudut terbesar hanya 7°' },
      ],
    },
    {
      heading: 'Mengapa tidak naik terus?',
      body: [
        'Hambatan udara dan gesekan di gantungan mengambil energi, dan makin besar ayunannya, makin banyak yang diambil. Selain itu, periode ayunan sedikit memanjang pada sudut besar, sehingga dorongan dengan jeda tetap lama-lama tertinggal. Orang yang mendorong biasanya menyesuaikan iramanya tanpa sadar.',
      ],
    },
    {
      heading: 'Laju di titik terendah',
      body: [
        'Di titik terendah, energi ketinggiannya paling kecil dan lajunya paling besar.',
      ],
      formulas: ['v = √(2 g L (1 − cos θ))'],
      steps: [
        { text: 'L = 2 m, θ = 25°:', formula: 'v = 1,9 m/s' },
        { text: 'L = 2 m, θ = 60°:', formula: 'v = 4,4 m/s' },
      ],
    },
    {
      heading: 'Tarikan tali',
      body: [
        'Di titik terendah, tali tidak hanya menahan berat. Tali juga membelokkan gerak anak ke atas, jadi tarikannya lebih besar daripada berat. Itulah sebabnya tubuh terasa lebih berat di bawah.',
      ],
      formulas: ['tarikan = m g + m v² / L = m g (3 − 2 cos θ)'],
      steps: [
        { text: 'Massa 30 kg, θ = 25°:', formula: 'sekitar 350 N, atau 1,19 kali berat' },
        { text: 'θ = 60°:', formula: '2 kali berat' },
      ],
    },
    {
      heading: 'Aman di taman',
      body: [
        'Dorong dari samping atau dari belakang di luar jangkauan ayunan. Jangan berjalan di depan atau di belakang ayunan yang sedang bergerak.',
      ],
    },
  ],
  tryThis: [
    'Ubah jeda dorongan dari 2,8 menjadi 2,9 s. Mengapa ayunannya sedikit lebih tinggi, padahal periode hitungannya 2,84 s?',
    'Setel panjang ayunan menjadi 3 m tanpa mengubah jeda 2,8 s. Apa yang terjadi, dan berapa jeda yang cocok?',
    'Ubah massa anak dari 30 menjadi 50 kg. Apakah periodenya berubah? Mengapa sudut terbesarnya mengecil?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pumping'),
  sliders: [
    {
      id: 'timing',
      label: 'Waktu berdiri',
      kind: 'choice',
      options: [
        { value: 'right', label: 'Berdiri di bawah, jongkok di ujung' },
        { value: 'wrong', label: 'Terbalik: jongkok di bawah' },
        { value: 'none', label: 'Jongkok terus' },
      ],
      default: 'right',
    },
    range('rise', 'Kenaikan pusat massa d', 'cm', 0, 40, 5, 30),
    range('loss', 'Energi hilang tiap setengah ayunan f', '%', 0, 30, 5, 10),
    range('start', 'Sudut awal', '°', 0, 20, 2, 10),
    range('length', 'Gantungan ke pusat massa saat jongkok L', 'm', 2, 3, 0.1, 2.5),
  ],
  lesson: [
    {
      heading: 'Meninggikan ayunan tanpa didorong',
      body: [
        'Orang yang berdiri di atas ayunan bisa membuatnya makin tinggi sendirian. Caranya: berdiri tegak saat melewati titik terendah, lalu jongkok di kedua ujung. Karena titik terendah dilewati dua kali dalam satu ayunan, ia berdiri dua kali tiap ayunan.',
        'Tekan Mulai dan perhatikan titik kuning, yaitu pusat massanya.',
      ],
    },
    {
      heading: 'Memendekkan bandul di titik terendah',
      body: [
        'Berdiri mendekatkan pusat massa ke gantungan. Di titik terendah, gaya berat dan tarikan tali segaris dengan gantungan, jadi tidak ada momen gaya. Momentum sudut tetap, sehingga lajunya bertambah, seperti penari es yang merapatkan lengannya.',
      ],
      formulas: ['m L² ω = m (L − d)² ω′', 'v′ / v = L / (L − d)'],
      steps: [
        { text: 'L = 2,5 m, d = 0,3 m:', formula: 'v′ / v = 2,5 / 2,2 = 1,14' },
      ],
    },
    {
      heading: 'Pertumbuhan tiap setengah ayunan',
      body: [
        'Laju yang lebih besar dan bandul yang lebih pendek sama-sama menaikkan sudut di ujung. Di ujung ia jongkok lagi, saat ayunan berhenti sesaat, sehingga sudutnya tidak berubah.',
      ],
      formulas: ['1 − cos θ′ = (L / (L − d))³ (1 − cos θ)'],
      steps: [
        { text: 'Tanpa gesekan:', formula: '(2,5 / 2,2)³ = 1,47 kali' },
        { text: 'Gesekan mengambil 10%:', formula: '1,47 × 0,90 = 1,32 kali' },
        { text: 'Mulai dari 10°:', formula: 'setelah 5 ayunan menjadi 41°' },
      ],
    },
    {
      heading: 'Dari mana energinya?',
      body: [
        'Dari otot kaki. Di titik terendah, tarikan tali lebih besar daripada berat, jadi berdiri di sana lebih berat. Saat jongkok di ujung, energi yang dikembalikan lebih sedikit. Selisihnya masuk ke ayunan.',
      ],
      steps: [
        { text: 'Orang 50 kg pada sudut 30°, d = 0,3 m, tanpa gesekan:', formula: 'kaki memberi 195 J di bawah' },
        { text: 'Kembali saat jongkok di ujung:', formula: '118 J' },
        { text: 'Tambahan energi ayunan:', formula: '77 J, dan sudutnya menjadi 36,5°' },
      ],
    },
    {
      heading: 'Ambang melawan gesekan',
      body: [
        'Ayunan hanya membesar bila hasil kalinya lebih dari 1. Di bawah ambang itu, pompaan hanya memperlambat berhentinya ayunan.',
      ],
      formulas: ['(L / (L − d))³ (1 − f) > 1', 'd<sub>min</sub> = L (1 − ∛(1 − f))'],
      steps: [
        { text: 'L = 2,5 m, f = 10%:', formula: 'd minimal 8,6 cm' },
        { text: 'f = 20%:', formula: 'd minimal 17,9 cm' },
      ],
    },
    {
      heading: 'Beda dengan didorong',
      body: [
        'Dorongan dari luar menambah laju dalam jumlah yang sama, walaupun ayunannya diam. Pompaan ini mengalikan energi yang sudah ada. Bila sudutnya nol, hasilnya tetap nol. Cara mengubah panjang bandul seperti ini disebut resonansi parametrik, dan iramanya dua kali irama ayunan.',
      ],
    },
    {
      heading: 'Cara anak-anak di taman',
      body: [
        'Sambil duduk, kebanyakan anak memompa dengan cara lain: mencondongkan badan ke belakang sambil meluruskan kaki, lalu duduk tegak lagi. Di sana putaran badan lebih berperan daripada naik turunnya pusat massa. Berdiri dan jongkok dipakai dalam kiiking, olahraga ayunan dari Estonia.',
        'Model ini mengabaikan massa papan dan tali. Sudutnya dibatasi 70°. Di atas 90°, tali yang lentur bisa mengendur.',
      ],
    },
  ],
  tryThis: [
    'Setel sudut awal 0°. Mengapa ayunan tidak bisa dimulai dengan berdiri dan jongkok saja?',
    'Pilih waktu yang terbalik. Berapa sudutnya setelah 5 ayunan, dan ke mana perginya energi ayunan?',
    'Dengan gesekan 20%, cari kenaikan pusat massa terkecil di penggeser yang masih membuat ayunan membesar.',
  ],
};

const manifest: ModuleManifest = {
  id: 'trampoline',
  title: 'Trampolin dan Ayunan Taman',
  summary: 'Ikuti energi yang berpindah saat melompat di trampolin, dorong ayunan pada saat yang tepat, lalu tinggikan ayunan sendiri dengan berdiri dan jongkok.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
