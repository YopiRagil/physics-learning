import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-dark-matter-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/orbits'),
  sliders: [
    {
      id: 'pull',
      label: 'Yang menarik bintang',
      kind: 'choice',
      options: [
        { value: 'visible', label: 'Materi tampak saja' },
        { value: 'dark', label: 'Ditambah materi gelap' },
      ],
      default: 'visible',
    },
    range('distance', 'Jarak bintang dari pusat', 'ribu tahun cahaya', 15, 90, 5, 60),
    range('speed', 'Laju bintang', 'km/s', 100, 300, 10, 210),
  ],
  lesson: [
    {
      heading: 'Bintang juga mengorbit',
      body: [
        'Planet mengelilingi Matahari karena ditarik gravitasinya. Bintang di sebuah galaksi juga mengelilingi pusat galaksi, karena ditarik oleh semua materi yang ada di dalam orbitnya.',
        'Tekan Mulai dan ikuti bintang biru.',
      ],
    },
    {
      heading: 'Terlalu cepat',
      body: [
        'Para astronom mengukur laju bintang dan gas di banyak galaksi. Di bagian luar, lajunya ternyata tetap tinggi. Padahal semua bintang dan gas yang terlihat tidak cukup berat untuk menahannya.',
      ],
      steps: [
        { text: 'Batas lepas pada 60 ribu tahun cahaya, bila hanya ada materi tampak:', formula: '167 km/s' },
        { text: 'Laju bintang di galaksi contoh ini:', formula: '210 km/s' },
      ],
    },
    {
      heading: 'Ada yang tidak terlihat',
      body: [
        'Galaksi sungguhan tidak tercerai-berai. Jadi harus ada tarikan tambahan. Penjelasan yang paling banyak diterima adalah materi gelap: materi yang tidak memancarkan, memantulkan, atau menghalangi cahaya, tetapi tetap punya gravitasi.',
        'Pilih "Ditambah materi gelap", lalu tekan Mulai lagi. Materi gelap mengelilingi galaksi seperti bola besar yang disebut halo.',
      ],
    },
    {
      heading: 'Bagian yang terlihat hanya sedikit',
      body: ['Makin jauh dari pusat, makin besar bagian materi gelapnya. Di galaksi contoh ini:'],
      steps: [
        { text: 'Di dalam 15 ribu tahun cahaya, materi tampak:', formula: '67% dari seluruh massa' },
        { text: 'Di dalam 60 ribu tahun cahaya:', formula: '31%' },
        { text: 'Di dalam 90 ribu tahun cahaya:', formula: '22%' },
      ],
    },
    {
      heading: 'Siapa yang menemukannya?',
      body: [
        'Pada 1933 Fritz Zwicky melihat bahwa galaksi-galaksi di sebuah gugus bergerak terlalu cepat untuk massa yang terlihat. Pada 1970-an Vera Rubin dan Kent Ford mengukur laju bintang di banyak galaksi spiral dan menemukan bahwa lajunya hampir sama dari dalam sampai ke luar.',
      ],
    },
    {
      heading: 'Apa sebenarnya materi gelap?',
      body: [
        'Belum ada yang tahu. Mungkin partikel yang belum pernah ditemukan. Semua petunjuknya sejauh ini datang dari gravitasi. Sebagian kecil ilmuwan menduga hukum gravitasinya yang perlu diubah.',
        'Materi gelap bukan lubang hitam raksasa di pusat galaksi, dan bukan sekadar debu gelap. Debu menghalangi cahaya; materi gelap tidak.',
      ],
    },
  ],
  tryThis: [
    'Dengan materi tampak saja dan laju 210 km/s, mulai dari 15 ribu tahun cahaya lalu perbesar jaraknya. Pada jarak berapa bintang mulai lepas?',
    'Pada 60 ribu tahun cahaya dengan materi tampak saja, berapa laju terbesar di penggeser yang masih tertahan?',
    'Tambahkan materi gelap, lalu bandingkan laju 100 dan 210 km/s. Bagaimana bentuk orbitnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/curve'),
  sliders: [
    range('radius', 'Jarak dari pusat r', 'kpc', 2, 40, 1, 20),
    range('visible', 'Massa tampak', '× 10¹⁰ M☉', 2, 10, 1, 6),
    range('halo', 'Laju dari halo di tempat jauh', 'km/s', 0, 250, 10, 200),
    range('core', 'Jari-jari inti halo', 'kpc', 1, 10, 1, 3),
  ],
  lesson: [
    {
      heading: 'Menimbang dengan laju',
      body: [
        'Bintang yang mengorbit melingkar memerlukan gaya ke arah pusat, dan gaya itu berasal dari gravitasi. Untuk massa yang tersebar seperti bola, hanya massa di dalam orbit yang ikut menarik.',
        'Tekan Mulai untuk memutar galaksinya. Bola jaring menandai massa yang ikut dihitung.',
      ],
      formulas: ['G M(r) m / r² = m v² / r', 'v = √[G M(r) / r]', 'M(r) = v² r / G'],
    },
    {
      heading: 'Satuan yang cocok',
      body: [
        'Jarak di galaksi dinyatakan dalam kiloparsek: 1 kpc sama dengan 3.260 tahun cahaya. M☉ adalah massa Matahari. Dalam satuan ini G = 4,30 × 10⁻⁶ kpc (km/s)² / M☉.',
      ],
      steps: [
        { text: 'Laju 210 km/s pada 20 kpc:', formula: 'M = 210² × 20 / (4,30 × 10⁻⁶) = 20,5 × 10¹⁰ M☉' },
        { text: 'Materi tampak di dalam orbit itu:', formula: '5,9 × 10¹⁰ M☉, hanya 29%' },
      ],
    },
    {
      heading: 'Yang seharusnya terlihat',
      body: ['Hampir semua bintang berada di dalam 15 kpc. Di luar itu massa tampak hampir tidak bertambah lagi, jadi lajunya seharusnya turun sebanding dengan 1/√r, seperti planet-planet di Tata Surya.'],
      steps: [
        { text: 'Materi tampak saja, 20 kpc:', formula: '113 km/s' },
        { text: 'Materi tampak saja, 40 kpc:', formula: '80 km/s' },
      ],
    },
    {
      heading: 'Yang diukur',
      body: ['Pada kebanyakan galaksi spiral, kurva rotasinya mendatar. Bila v tetap, rumus M = v² r / G berarti massa di dalam orbit terus bertambah sebanding dengan r. Halo dengan kerapatan yang turun seperti 1/r² memberi hasil itu.'],
      formulas: ['v² = v<sub>tampak</sub>² + v<sub>halo</sub>²'],
      steps: [
        { text: 'Pada 20 kpc:', formula: '√(113² + 177²) = 210 km/s' },
        { text: 'Pada 40 kpc:', formula: '√(80² + 188²) = 205 km/s, tampak tinggal 15%' },
      ],
    },
    {
      heading: 'Bagaimana laju galaksi diukur?',
      body: ['Cahaya bintang dan gelombang radio 21 cm dari gas hidrogen bergeser panjang gelombangnya bila sumbernya mendekat atau menjauh. Gas hidrogen sangat berguna karena masih ada jauh di luar cakram bintang yang terang.'],
    },
    {
      heading: 'Atau hukumnya yang berbeda?',
      body: [
        'Pada 1983 Mordehai Milgrom mengusulkan MOND: pada percepatan yang sangat kecil, di bawah sekitar 1,2 × 10⁻¹⁰ m/s², gravitasi tidak mengikuti hukum Newton. Usulan ini meramalkan laju mendatar dari massa tampak saja, dan cocok untuk banyak galaksi.',
        'Kesulitannya muncul pada gugus galaksi, yang tetap kekurangan massa. Karena itu kebanyakan ahli memilih materi gelap, walaupun partikelnya belum ditemukan.',
      ],
      formulas: ['v⁴ = G M<sub>tampak</sub> a<sub>0</sub>'],
      steps: [{ text: 'Massa tampak 6 × 10¹⁰ M☉:', formula: 'v = 176 km/s' }],
    },
    {
      heading: 'Batas model',
      body: ['Cakram di sini dihitung seolah massanya tersebar dalam bola. Halo sungguhan juga tidak berlanjut tanpa batas. Untuk Bima Sakti sendiri, perkiraan massa totalnya masih berbeda-beda antarpenelitian.'],
    },
  ],
  tryThis: [
    'Setel halo ke 0. Berapa laju di 10 dan 40 kpc, dan bagaimana bentuk kurvanya?',
    'Dengan massa tampak 6, cari laju halo yang membuat laju di 10 dan 40 kpc hampir sama.',
    'Perbesar jari-jari inti halo dari 3 menjadi 10 kpc. Mengapa laju di bagian dalam turun lebih banyak daripada di tepi?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lensing'),
  sliders: [
    range('spread', 'Laju acak di dalam lensa σ', 'km/s', 200, 1200, 50, 1000),
    range('lensShift', 'Pergeseran merah lensa', '', 0.1, 0.9, 0.1, 0.2),
    range('sourceShift', 'Pergeseran merah galaksi jauh', '', 1, 4, 0.5, 2),
    range('offset', 'Galaksi jauh melenceng dari garis lurus', '% cincin', 0, 200, 10, 20),
    range('visible', 'Bintang dan gas dalam massa lensa', '%', 5, 100, 5, 15),
  ],
  lesson: [
    {
      heading: 'Gravitasi membelokkan cahaya',
      body: [
        'Menurut relativitas umum, cahaya yang lewat di dekat massa ikut berbelok. Gugus galaksi bisa bekerja seperti lensa bagi galaksi yang jauh di belakangnya. Yang menentukan hanya massanya, terlihat ataupun tidak.',
        'Tekan Mulai untuk mengirim cahaya dari galaksi jauh ke Bumi.',
      ],
      formulas: ['α = 4 G M / (c² b)'],
    },
    {
      heading: 'Lensa dengan kurva rotasi mendatar',
      body: [
        'Halo dengan kerapatan sebanding 1/r² membelokkan cahaya dengan sudut yang sama di setiap jarak. Bintang atau galaksi di dalamnya bergerak acak dengan laju σ, dan laju orbit melingkarnya √2 σ.',
      ],
      formulas: ['α = 4π (σ / c)²', 'θ<sub>E</sub> = α D<sub>LS</sub> / D<sub>S</sub>'],
      steps: [
        { text: 'Gugus, σ = 1.000 km/s:', formula: 'α = 28,8″' },
        { text: 'Lensa pada z = 0,2 dan galaksi pada z = 2:', formula: 'D<sub>LS</sub> / D<sub>S</sub> = 1.454 / 1.727 = 0,842' },
        { text: 'Jari-jari cincin Einstein:', formula: 'θ<sub>E</sub> = 28,8″ × 0,842 = 24,3″' },
      ],
    },
    {
      heading: 'Cincin, busur, dan gambar ganda',
      body: [
        'Bila galaksi jauh, lensa, dan Bumi tepat segaris, gambarnya menjadi cincin. Bila melenceng sebesar β yang lebih kecil daripada θ<sub>E</sub>, terlihat dua gambar di sisi yang berlawanan, dan bentuknya melengkung. Di luar itu hanya tersisa satu gambar.',
      ],
      formulas: ['θ = β + θ<sub>E</sub> dan θ = β − θ<sub>E</sub>'],
      steps: [{ text: 'Melenceng 20% dari 24,3″:', formula: '29,2″ di satu sisi, 19,4″ di sisi lain' }],
    },
    {
      heading: 'Menimbang dari ukuran cincin',
      body: ['Untuk lensa yang bulat, massa di dalam cincin langsung didapat dari jari-jarinya. Kita tidak perlu tahu massa itu terbuat dari apa atau sedang bergerak bagaimana.'],
      formulas: ['M = θ<sub>E</sub>² c² D<sub>L</sub> D<sub>S</sub> / (4 G D<sub>LS</sub>)'],
      steps: [
        { text: 'Gugus contoh, di dalam 80 kpc:', formula: 'M = 5,9 × 10¹³ M☉' },
        { text: 'Bila bintang dan gasnya 15%:', formula: '8,8 × 10¹² M☉' },
        { text: 'Satu galaksi besar, σ = 250 km/s:', formula: 'θ<sub>E</sub> = 1,52″, M = 2,3 × 10¹¹ M☉' },
      ],
    },
    {
      heading: 'Bandingkan dengan yang terlihat',
      body: [
        'Untuk halo ini, jari-jari cincin sebanding dengan massanya. Bila hanya ada bintang dan gas dengan sebaran yang sama, cincinnya tinggal 15% × 24,3″ = 3,6″. Itulah lingkaran kuning di gambar. Cincin yang jauh lebih besar menunjukkan massa yang tidak terlihat.',
        'Angka 15% dipilih karena di seluruh alam semesta materi biasa kira-kira 4,9 bagian untuk setiap 26,5 bagian materi gelap.',
      ],
    },
    {
      heading: 'Gugus Peluru',
      body: [
        'Pada Gugus Peluru, dua gugus galaksi pernah bertabrakan. Gas panasnya, yang memuat sebagian besar materi biasa, tertahan di tengah. Tetapi lensa gravitasinya paling kuat di dekat galaksi-galaksi yang sudah saling melewati. Jadi sebagian besar massanya tidak berada di gas.',
        'Teori gravitasi yang diubah sulit menjelaskan hal ini tanpa tambahan massa tak terlihat. Sebaliknya, teori seperti MOND berhasil pada banyak kurva rotasi. Sampai sekarang belum ada teori gravitasi baru yang menjelaskan semua pengamatan sekaligus.',
      ],
    },
    {
      heading: 'Yang belum diketahui',
      body: ['Lensa gravitasi menunjukkan di mana massanya, bukan terbuat dari apa. Calonnya antara lain partikel WIMP, axion, dan lubang hitam yang terbentuk di awal alam semesta. Belum ada yang terbukti.'],
    },
  ],
  tryThis: [
    'Setel melencengnya ke 0%, lalu naikkan sampai 100%. Kapan gambar kedua menghilang?',
    'Turunkan σ dari 1.000 menjadi 500 km/s. Menjadi berapa bagian jari-jari cincin dan massanya?',
    'Geser lensa dari z = 0,2 ke 0,9. Mengapa cincinnya mengecil walaupun σ tetap?',
  ],
};

const manifest: ModuleManifest = {
  id: 'dark-matter',
  title: 'Materi Gelap',
  summary: 'Ikuti bintang yang terlalu cepat untuk galaksinya, hitung massa dari kurva rotasi, lalu timbang gugus galaksi dari cincin cahaya yang dibelokkannya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
