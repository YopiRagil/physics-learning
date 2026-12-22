import type { LevelConfig, ModuleManifest } from '@/core/types';

// Optical instruments module manifest (magnifier, compound microscope, Keplerian refracting telescope). Learner-facing
// text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the wording.
// Numbers in the lessons come from core/physics/instruments.ts (thin ideal lenses, small-angle approximation, relaxed eye
// unless stated, near point N = 25 cm). All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/magnifier'),
  sliders: [
    { id: 'focal', label: 'Jarak fokus lup (f)', kind: 'range', unit: 'cm', min: 2, max: 20, step: 1, default: 5 },
    {
      id: 'mode',
      label: 'Cara melihat',
      kind: 'choice',
      options: [
        { value: 'relaxed', label: 'Mata rileks (bayangan di tak terhingga)' },
        { value: 'near', label: 'Bayangan di titik dekat (25 cm)' },
      ],
      default: 'relaxed',
    },
  ],
  lesson: [
    {
      heading: 'Besar benda di mata ditentukan oleh sudut',
      body: [
        'Seberapa besar sebuah benda tampak di mata bergantung pada sudut yang dibentuk benda itu di mata, yang disebut sudut tampak. Makin dekat benda, makin besar sudut tampaknya.',
        'Mata tidak bisa melihat jelas benda yang terlalu dekat. Jarak terdekat yang masih terlihat jelas disebut titik dekat. Untuk mata normal, buku teks memakai N = 25 cm sebagai nilai konvensi.',
        'Jadi tanpa alat, benda kecil setinggi h paling besar tampak bila diletakkan pada 25 cm. Untuk sudut kecil (dalam radian), sudut tampaknya kira-kira h dibagi N.',
      ],
      formulas: ['θ<sub>0</sub> ≈ h / N'],
    },
    {
      heading: 'Lup',
      body: [
        'Lup adalah lensa cembung yang diletakkan dekat mata. Benda ditaruh pada atau sedikit di dalam titik fokus lup, sehingga terbentuk bayangan maya, tegak, dan diperbesar di sisi yang sama dengan benda.',
        'Kemampuan lup dinyatakan dengan perbesaran sudut M, yaitu perbandingan sudut tampak lewat lup dengan sudut tampak tanpa lup ketika benda diletakkan di titik dekat.',
      ],
      formulas: ['M = θ / θ<sub>0</sub>'],
    },
    {
      heading: 'Mata rileks: bayangan di tak terhingga',
      body: [
        'Bila benda tepat di titik fokus, sinar dari setiap titik benda keluar dari lup dalam keadaan sejajar. Bayangan mayanya berada di tak terhingga, sehingga mata dapat melihat tanpa berakomodasi (rileks).',
        'Sudut tampaknya kira-kira h dibagi f, jadi perbesarannya N dibagi f. Makin pendek jarak fokus, makin besar perbesarannya.',
      ],
      formulas: ['θ ≈ h / f,   M = N / f'],
      steps: [
        { text: 'Pengaturan awal f = 5 cm:', formula: 'M = 25 cm / 5 cm = 5×' },
        { text: 'f = 10 cm memberi M = 2,5×, sedangkan f = 2 cm memberi M = 12,5×.' },
        { text: 'f = 20 cm hanya memberi M = 1,25×. Lensa dengan jarak fokus panjang kurang cocok dijadikan lup.' },
      ],
    },
    {
      heading: 'Bayangan di titik dekat',
      body: [
        'Bila benda digeser sedikit lebih dekat ke lup, bayangan maya terbentuk di titik dekat, 25 cm di depan lup. Mata harus berakomodasi, tetapi perbesarannya bertambah satu.',
        'Jarak benda d dihitung dari rumus lensa tipis untuk bayangan maya pada jarak N.',
      ],
      formulas: ['M = N / f + 1', 'd = f N / (f + N)'],
      steps: [
        { text: 'f = 5 cm:', formula: 'M = 25 / 5 + 1 = 6×,   d = 5 × 25 / (5 + 25) cm = 4,17 cm' },
        { text: 'f = 10 cm: M = 3,5× dengan jarak benda d = 7,14 cm.' },
        { text: 'Pada kedua cara, benda selalu berada di dalam atau tepat pada titik fokus. Bila benda di luar titik fokus, lensa cembung membentuk bayangan nyata dan terbalik, jadi tidak lagi bekerja sebagai lup.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Lup dianggap lensa tipis ideal, mata dianggap tepat di belakang lensa, dan sudut dihitung dengan pendekatan sudut kecil. N = 25 cm adalah nilai konvensi buku teks; titik dekat orang sebenarnya berbeda-beda.',
        'Di gambar, jarak mendatar berskala (12 piksel per cm) kecuali letak mata, yang digambar sedikit di belakang lup agar sinar tetap terlihat, sedangkan tinggi benda dipilih agar bayangan muat di layar. Garis putus-putus adalah perpanjangan sinar ke belakang, bukan sinar sungguhan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (f = 5 cm, mata rileks), berapa perbesaran sudut lup?',
    'Ganti ke "bayangan di titik dekat". Berapa perbesarannya dan berapa jarak benda ke lup?',
    'Dengan mata rileks, jarak fokus berapa yang memberi perbesaran 12,5×?',
    'Setel f = 10 cm. Bandingkan perbesaran untuk mata rileks dan bayangan di titik dekat.',
    'Setel f = 20 cm dengan mata rileks. Berapa perbesarannya, dan mengapa lensa ini kurang cocok dijadikan lup?',
    'Pada cara mana benda diletakkan tepat di titik fokus?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'tube',
  scene: () => import('./scenes/microscope'),
  sliders: [
    { id: 'objective', label: 'Jarak fokus objektif (f_ob)', kind: 'range', unit: 'cm', min: 0.4, max: 2, step: 0.1, default: 1 },
    { id: 'eyepiece', label: 'Jarak fokus okuler (f_ok)', kind: 'range', unit: 'cm', min: 1, max: 5, step: 0.5, default: 2.5 },
    { id: 'tube', label: 'Panjang tabung (L)', kind: 'range', unit: 'cm', min: 10, max: 20, step: 1, default: 16 },
  ],
  lesson: [
    {
      heading: 'Dua lensa cembung',
      body: [
        'Untuk perbesaran yang jauh lebih besar daripada lup, mikroskop majemuk memakai dua lensa cembung: lensa objektif dekat benda dan lensa okuler dekat mata.',
        'Benda kecil diletakkan sedikit di luar titik fokus objektif. Objektif membentuk bayangan pertama yang nyata, terbalik, dan jauh lebih besar dari benda. Okuler lalu dipakai sebagai lup untuk melihat bayangan pertama itu.',
      ],
    },
    {
      heading: 'Perbesaran objektif',
      body: [
        'Panjang tabung L di sini adalah jarak antara titik fokus belakang objektif dan titik fokus depan okuler. Untuk mata rileks, bayangan pertama berada pada bidang fokus depan okuler (bidang yang melewati titik fokus itu).',
        'Menurut rumus lensa tipis dalam bentuk Newton, perbesaran linear sama dengan jarak bayangan dari titik fokus belakang dibagi jarak fokus. Jarak itu adalah L, jadi perbesaran objektif adalah L dibagi f_ob.',
      ],
      formulas: ['M<sub>ob</sub> = L / f<sub>ob</sub>'],
      steps: [
        { text: 'Pengaturan awal f_ob = 1,0 cm dan L = 16 cm:', formula: 'M<sub>ob</sub> = 16 cm / 1,0 cm = 16×' },
      ],
    },
    {
      heading: 'Perbesaran okuler dan perbesaran total',
      body: [
        'Okuler bekerja seperti lup untuk mata rileks, jadi perbesarannya N dibagi f_ok dengan N = 25 cm. Perbesaran total adalah hasil kali keduanya.',
        'Bayangan akhir terbalik terhadap benda dan berada di tak terhingga.',
      ],
      formulas: ['M<sub>ok</sub> = N / f<sub>ok</sub>', 'M = M<sub>ob</sub> × M<sub>ok</sub> = (L / f<sub>ob</sub>) × (N / f<sub>ok</sub>)'],
      steps: [
        { text: 'f_ok = 2,5 cm:', formula: 'M<sub>ok</sub> = 25 cm / 2,5 cm = 10×' },
        { text: 'Perbesaran total:', formula: 'M = 16 × 10 = 160×' },
        { text: 'f_ob = 0,5 cm (yang lain tetap): M_ob = 32× dan M = 320×. Jarak fokus objektif yang lebih pendek memberi perbesaran lebih besar.' },
        { text: 'Pengaturan paling kuat, f_ob = 0,4 cm, f_ok = 1,0 cm, L = 20 cm: M = 50 × 25 = 1.250×.' },
        { text: 'Pengaturan paling lemah, f_ob = 2,0 cm, f_ok = 5,0 cm, L = 10 cm: M = 5 × 5 = 25×.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kedua lensa dianggap lensa tipis ideal, mata rileks, dan sudut kecil. Banyak mikroskop lama memakai panjang tabung baku sekitar 16 cm; L di sini disederhanakan. Setiap "lensa" pada mikroskop sebenarnya susunan banyak lensa, jadi angka di sini hanya ilustrasi.',
        'Gambar skematis: jarak di kiri objektif digambar tiga kali lebih lebar daripada di kanannya agar benda dan titik fokus depan terlihat. Benda sangat kecil dibanding bayangannya, jadi di gambar benda hanya berupa garis pendek. Angka perbesaran dibulatkan satu desimal; hasil kali dihitung dari nilai yang belum dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa M_ob, M_ok, dan perbesaran total?',
    'Ubah f_ob menjadi 0,5 cm. Berapa perbesaran totalnya sekarang?',
    'Ubah hanya f_ok menjadi 5,0 cm dari pengaturan awal. Berapa perbesaran totalnya?',
    'Cari pengaturan yang memberi perbesaran terbesar. Berapa nilainya?',
    'Dengan f_ob = 1,0 cm dan f_ok = 2,5 cm, berapa perbesaran untuk L = 10 cm dan L = 20 cm?',
    'Apakah bayangan akhir mikroskop tegak atau terbalik terhadap benda?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/telescope'),
  sliders: [
    { id: 'objective', label: 'Jarak fokus objektif (f_ob)', kind: 'range', unit: 'cm', min: 50, max: 200, step: 10, default: 100 },
    { id: 'eyepiece', label: 'Jarak fokus okuler (f_ok)', kind: 'range', unit: 'cm', min: 2, max: 10, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Benda yang sangat jauh',
      body: [
        'Bulan dan bintang tidak bisa didekati, jadi yang bisa diperbesar hanyalah sudut tampaknya. Karena bendanya sangat jauh, sinar dari satu titik benda tiba di teleskop dalam keadaan sejajar.',
        'Teleskop bias jenis Kepler memakai dua lensa cembung. Objektif yang jarak fokusnya panjang mengumpulkan sinar sejajar itu menjadi bayangan nyata dan terbalik di bidang fokusnya (bidang yang melewati titik fokus).',
      ],
    },
    {
      heading: 'Penyetelan normal',
      body: [
        'Pada penyetelan normal, titik fokus belakang objektif berimpit dengan titik fokus depan okuler. Okuler lalu bekerja sebagai lup: sinar keluar sejajar lagi, jadi bayangan akhir di tak terhingga dan mata tidak perlu berakomodasi.',
        'Jarak kedua lensa, yaitu panjang teleskop, sama dengan jumlah kedua jarak fokus.',
      ],
      formulas: ['panjang = f<sub>ob</sub> + f<sub>ok</sub>'],
    },
    {
      heading: 'Perbesaran sudut',
      body: [
        'Misalkan bayangan di bidang fokus bersama (bidang yang melewati titik fokus bersama) setinggi y. Dengan pendekatan sudut kecil, sudut sinar yang masuk objektif kira-kira y dibagi f_ob, dan sudut sinar yang keluar okuler kira-kira y dibagi f_ok. Perbandingan keduanya adalah perbesaran sudut.',
      ],
      formulas: ['α ≈ y / f<sub>ob</sub>,   β ≈ y / f<sub>ok</sub>', 'M = β / α = f<sub>ob</sub> / f<sub>ok</sub>'],
      steps: [
        { text: 'Pengaturan awal f_ob = 100 cm dan f_ok = 5 cm:', formula: 'M = 100 cm / 5 cm = 20×,   panjang = 105 cm' },
        { text: 'Mengganti okuler dengan f_ok = 10 cm menurunkan perbesaran menjadi 10× dan panjangnya menjadi 110 cm.' },
        { text: 'f_ob = 200 cm dan f_ok = 2 cm memberi M = 100× dengan panjang 202 cm. Perbesaran besar butuh objektif yang jarak fokusnya panjang, jadi teleskopnya juga panjang.' },
      ],
    },
    {
      heading: 'Melihat Bulan',
      body: [
        'Dengan mata telanjang, Bulan tampak selebar kira-kira 0,5°. Nilai ini dibulatkan; sudut tampak Bulan sedikit berubah karena jaraknya ke Bumi berubah.',
        'Lewat teleskop, sudut tampaknya kira-kira M kali lebih besar. Bayangannya terbalik, jadi bagian atas Bulan tampak di bawah.',
      ],
      formulas: ['β ≈ M × α'],
      steps: [
        { text: 'Pengaturan awal M = 20×:', formula: 'β ≈ 20 × 0,5° = 10°' },
        { text: 'f_ob = 50 cm dan f_ok = 10 cm: M = 5× dan β ≈ 2,5°.' },
        { text: 'Untuk M = 100× hitungan ini memberi β ≈ 50° (hitungan tepat ≈ 47°). Sudut sebesar itu sudah jauh dari sudut kecil, jadi angkanya hanya perkiraan kasar.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kedua lensa dianggap lensa tipis ideal dan sudut dihitung dengan pendekatan sudut kecil. Modul ini tidak membahas cacat lensa, terang bayangan, maupun kemampuan teleskop memisahkan dua titik yang berdekatan.',
        'Diagram sinar di gambar skematis: jarak tidak berskala dan sudut sinar dibesar-besarkan agar terlihat. Di panel bawah, diameter Bulan sebanding dengan sudut tampaknya.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa perbesaran dan panjang teleskop?',
    'Berapa kira-kira sudut tampak Bulan lewat teleskop pada pengaturan awal?',
    'Pertahankan f_ob = 100 cm. Okuler berapa yang memberi perbesaran 50×?',
    'Setel f_ob = 50 cm dan f_ok = 10 cm. Berapa perbesaran dan sudut tampak Bulan?',
    'Cari pengaturan dengan perbesaran terbesar. Berapa panjang teleskopnya?',
    'Mengapa teleskop dengan perbesaran besar biasanya panjang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'optical-instruments',
  title: 'Alat Optik: Lup, Mikroskop, dan Teleskop',
  summary:
    'Lup dengan mata rileks atau bayangan di titik dekat, mikroskop majemuk dengan perbesaran objektif dan okuler, serta teleskop bias Kepler yang memperbesar sudut tampak Bulan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
