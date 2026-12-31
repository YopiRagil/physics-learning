import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-31-tsunami-design.md. Numbers in the lessons match the screen.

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

const quake: Slider[] = [
  range('magnitude', 'Besar gempa (Mw)', '', 6.5, 9.2, 0.1, 8.5),
  range('distance', 'Jarak titik gempa ke daratan', 'km', 50, 1000, 10, 200),
  range('focus', 'Kedalaman pusat gempa', 'km', 5, 100, 1, 20),
  range('ocean', 'Kedalaman laut di titik gempa', 'm', 200, 7000, 100, 4000),
];

const direction: Slider = {
  id: 'direction',
  label: 'Arah geser patahan',
  kind: 'choice',
  options: [
    { value: 'naik', label: 'Naik' },
    { value: 'turun', label: 'Turun' },
    { value: 'mendatar', label: 'Mendatar' },
  ],
  default: 'naik',
};

const SAFETY = {
  heading: 'Bila gempa terjadi saat kamu di pantai',
  body: [
    'Jika guncangan terasa kuat, atau lemah tetapi lama, segera pergi ke tempat tinggi atau menjauh dari pantai. Jangan menunggu sirene, dan jangan mendekat untuk melihat air yang surut.',
    'Tetap di tempat aman sampai BMKG menyatakan peringatan berakhir, karena gelombang berikutnya bisa lebih tinggi. Kalkulator ini memakai laut contoh dan tidak bisa menyatakan suatu tempat aman.',
  ],
};

const dasar: LevelConfig = {
  reviewed: false,
  timeline: true,
  scene: () => import('./scenes/story'),
  sliders: [...quake, direction],
  lesson: [
    {
      heading: 'Cara memakai kalkulator ini',
      body: [
        'Geser slider atau ketik angkanya: besar gempa, jaraknya ke daratan, kedalaman pusat gempa, kedalaman laut, dan arah geser patahan. Hasilnya langsung muncul di bawah gambar.',
        'Tekan Mulai untuk menonton kejadiannya. Penggeser waktu di bawah gambar bisa dipakai untuk maju dan mundur.',
      ],
    },
    {
      heading: 'Mengapa gempa bisa membuat tsunami?',
      body: [
        'Kerak bumi di dua sisi patahan tiba-tiba bergeser. Bila dasar laut terangkat atau turun, seluruh air di atasnya, dari dasar sampai permukaan, ikut naik atau turun.',
        'Permukaan laut yang tidak rata itu lalu meluncur ke segala arah sebagai gelombang yang sangat panjang. Itulah tsunami.',
      ],
    },
    {
      heading: 'Arah geser sangat menentukan',
      body: [
        'Sesar naik: satu sisi terdorong ke atas. Sesar turun: satu sisi merosot. Keduanya mengubah tinggi dasar laut, jadi bisa menimbulkan tsunami besar.',
        'Sesar mendatar: kedua sisi bergeser ke samping, sehingga dasar laut hampir tidak naik atau turun. Dengan pengaturan awal, sesar naik memberi puncak 3,6 m, sedangkan sesar mendatar hanya 0,82 m.',
        'Pada gambar sesar mendatar, tanda ⊙ berarti bergerak ke arah kita dan ⊗ berarti menjauh.',
      ],
    },
    {
      heading: 'Berapa lama sampai ke daratan?',
      body: [
        'Kelajuan tsunami hanya bergantung pada kedalaman laut. Di laut sedalam 4.000 m kelajuannya 713 km/jam, secepat pesawat. Di dekat pantai ia melambat dan meninggi.',
        'Dengan pengaturan awal, puncaknya tiba sekitar 23 menit setelah gempa. Getaran gempanya terasa jauh lebih dulu, setelah 57 detik. Selisih itulah waktu untuk menyelamatkan diri.',
      ],
      formulas: ['v = √(g h)', 'waktu = jarak / kelajuan'],
    },
    {
      heading: 'Sejauh apa air masuk ke kota?',
      body: [
        'Tsunami bukan ombak yang pecah lalu kembali. Airnya terus mendorong selama beberapa menit, seperti banjir yang datang cepat. Gelombang kecil hanya membasahi pantai, sedangkan gelombang besar mengalir terus di antara gedung.',
        'Pada tanah datar berbangunan, gelombang 3,6 m diperkirakan masuk sekitar 370 m, dan gelombang 10,3 m sekitar 1,5 km. Coba ubah arah geser menjadi turun untuk melihat bedanya.',
        'Setelah puncaknya lewat, air mengalir kembali ke laut dan menyeret benda-benda. Arus balik ini juga berbahaya.',
      ],
    },
    {
      heading: 'Mengapa laut kadang surut dulu?',
      body: [
        'Pada banyak gempa, dasar laut di sisi pantai justru turun. Bagian air yang rendah itu tiba lebih dulu, sehingga laut tampak surut sebelum puncaknya datang.',
        'Tidak semua tsunami didahului surut. Karena itu, jangan memakai surutnya laut sebagai satu-satunya tanda.',
      ],
    },
    SAFETY,
  ],
  tryThis: [
    'Ubah arah geser dari naik ke mendatar tanpa mengubah angka lain. Berapa kali tinggi puncaknya mengecil?',
    'Ubah jarak titik gempa menjadi 50 km. Berapa menit waktu yang tersisa setelah getaran terasa?',
    'Bandingkan laut sedalam 1.000 m dan 7.000 m. Mana yang memberi waktu lebih lama, dan mengapa?',
    'Naikkan magnitudo dari 7,5 ke 8,5. Apa yang berubah banyak: tinggi puncak atau waktu tibanya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  timeline: true,
  scene: () => import('./scenes/steps'),
  sliders: [
    {
      id: 'view',
      label: 'Yang dihitung',
      kind: 'choice',
      options: [
        { value: 'sumber', label: 'Sumber gempa' },
        { value: 'perjalanan', label: 'Waktu tempuh' },
      ],
      default: 'sumber',
    },
    ...quake,
    direction,
    range('slope', 'Lebar lereng pantai', 'km', 20, 200, 10, 80),
  ],
  lesson: [
    {
      heading: 'Langkah 1: dari magnitudo ke geseran patahan',
      body: [
        'Magnitudo menyatakan momen gempa M_0. Naik satu angka berarti momennya sekitar 32 kali lebih besar.',
        'Ukuran patahan diperkirakan dari data banyak gempa subduksi. Setelah luasnya diketahui, geseran rata-ratanya bisa dihitung. Contoh berikut untuk Mw 8,5.',
      ],
      steps: [
        { text: 'Momen gempa:', formula: 'M<sub>0</sub> = 10<sup>1,5 × 8,5 + 9,1</sup> = 7,1 × 10²¹ N m' },
        { text: 'Panjang patahan:', formula: 'L = 10<sup>−2,477 + 0,585 × 8,5</sup> = 313 km' },
        { text: 'Lebar patahan:', formula: 'W = 10<sup>−0,882 + 0,351 × 8,5</sup> = 126 km' },
        { text: 'Geseran rata-rata, dengan kekakuan batuan μ = 3 × 10¹⁰ Pa:', formula: 'D = M<sub>0</sub> / (μ L W) = 6,0 m' },
      ],
    },
    {
      heading: 'Langkah 2: dari geseran ke permukaan laut',
      body: [
        'Patahan miring, jadi geseran 6 m tidak seluruhnya mengangkat dasar laut. Komputer menghitung bentuknya dengan model Okada untuk batuan yang elastis.',
        'Air hampir tidak bisa dimampatkan, sehingga permukaan laut ikut bergerak. Bentuk yang jauh lebih sempit daripada kedalaman laut menjadi lebih halus. Untuk contoh ini, permukaan naik paling banyak 2,2 m.',
      ],
    },
    {
      heading: 'Langkah 3: waktu tempuh',
      body: [
        'Pilih tampilan Waktu tempuh. Perjalanan dihitung dari tempat permukaan laut paling banyak bergerak, yang tidak selalu tepat di atas titik gempa. Pada contoh ini letaknya 58 km lebih jauh dari pantai.',
        'Di lereng yang rata, kelajuan rata-rata sama dengan rata-rata kelajuan di kedua ujungnya. Hasilnya tepat, bukan perkiraan.',
      ],
      steps: [
        { text: 'Bagian datar, 178 km di laut sedalam 4.000 m:', formula: 't = 178 / 713 jam = 15,0 menit' },
        { text: 'Lereng 80 km, kelajuan turun dari 713 ke 0 km/jam:', formula: 't = 80 / 357 jam = 13,5 menit' },
        { text: 'Seluruhnya:', formula: 't = 28,5 menit' },
      ],
    },
    {
      heading: 'Mengapa simulasi memberi waktu yang sedikit berbeda?',
      body: [
        'Sumber tsunami lebarnya puluhan sampai ratusan kilometer. Sebagian air yang terangkat sudah lebih dekat ke pantai, dan lereng ikut mengubah bentuk gelombang. Karena itu, puncak pada simulasi tiba setelah sekitar 23 menit, dan tanda pertamanya setelah 13 menit.',
        'Untuk keselamatan, yang penting adalah tanda pertama, bukan puncaknya.',
      ],
    },
    {
      heading: 'Langkah 4: perkiraan cepat tinggi gelombang',
      body: [
        'Setengah gelombang bergerak ke pantai dan setengahnya ke laut lepas. Di jalan ia menyebar ke samping, lalu meninggi di air dangkal (hukum Green).',
        'Simulasi memberi 3,6 m di pantai. Perkiraan cepat ini bisa meleset beberapa kali lipat, terutama bila gelombangnya lebih panjang daripada lereng, atau bila gesernya mendatar.',
      ],
      steps: [
        { text: 'Setengah tinggi awal:', formula: '2,16 / 2 = 1,08 m' },
        { text: 'Faktor menyebar, untuk sumber sepanjang 313 km:', formula: '0,95' },
        { text: 'Faktor pendangkalan dari 4.000 m ke 10 m:', formula: '(4.000 / 10)<sup>¼</sup> = 4,47' },
        { text: 'Gelombang datang di air sedalam 10 m:', formula: '1,08 × 0,95 × 4,47 = 4,6 m' },
      ],
    },
    {
      heading: 'Langkah 5: jangkauan air ke darat',
      body: [
        'Jangkauan terjauh H meter air di garis pantai bisa diperkirakan dengan rumus empiris. Angka n menyatakan kekasaran permukaan: makin banyak bangunan atau pohon, makin besar n dan makin pendek jangkauannya. Di sini dipakai n = 0,03 dan tanah yang datar.',
      ],
      formulas: ['x<sub>maks</sub> = 0,06 H<sup>1,33</sup> / n²'],
      steps: [
        { text: 'Untuk puncak 3,6 m:', formula: 'x<sub>maks</sub> = 0,06 × 3,6<sup>1,33</sup> / 0,03² = 370 m' },
        { text: 'Bila tingginya dua kali lipat, jangkauannya:', formula: '2<sup>1,33</sup> = 2,5 kali lebih jauh' },
      ],
    },
    {
      heading: 'Hanya sebagian kecil energi menjadi tsunami',
      body: [
        'Gelombang gempa Mw 8,5 membawa sekitar 3,5 × 10¹⁷ J, sedangkan tsunaminya pada contoh ini 3,4 × 10¹⁴ J, atau sekitar 0,1%.',
      ],
      formulas: ['log E<sub>gempa</sub> = 4,8 + 1,5 M', 'E<sub>tsunami</sub> = ½ ρ g ∫ η² dA'],
    },
    SAFETY,
  ],
  tryThis: [
    'Hitung sendiri waktu tempuh 300 km di laut sedalam 2.500 m, lalu cocokkan cara hitungnya dengan tabel.',
    'Naikkan magnitudo dari 7,5 ke 8,5. Berapa kali momen, luas, dan geserannya bertambah?',
    'Ubah lebar lereng dari 20 km ke 200 km. Apa pengaruhnya pada waktu tiba?',
    'Dengan Mw 7, ubah kedalaman pusat gempa dari 20 km ke 60 km. Mengapa tsunaminya jauh mengecil?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  timeline: true,
  scene: () => import('./scenes/field'),
  sliders: [
    ...quake,
    range('dip', 'Kemiringan patahan (δ)', '°', 5, 90, 1, 15),
    range('rake', 'Sudut geser (λ)', '°', -180, 180, 5, 90),
  ],
  lesson: [
    {
      heading: 'Dua sudut yang menentukan arah geser',
      body: [
        'Kemiringan δ adalah sudut patahan terhadap bidang datar. Di sini patahan selalu miring ke bawah menuju pantai, seperti pada zona subduksi.',
        'Sudut geser λ menunjukkan arah gerak pada bidang patahan: 90° naik, −90° turun, 0° atau 180° mendatar. Di antaranya, gerakannya campuran.',
      ],
      formulas: ['D<sub>kemiringan</sub> = D sin λ', 'D<sub>mendatar</sub> = D cos λ'],
    },
    {
      heading: 'Bentuk dasar laut: model Okada',
      body: [
        'Okada (1985) memberi rumus tertutup untuk pergeseran permukaan bahan elastis akibat patahan persegi panjang. Simulasi memakai bagian tegaknya untuk seluruh daerah di sekitar gempa.',
        'Lapisan air lalu menghaluskan bentuk yang sempit. Makin pendek panjang gelombangnya dibanding kedalaman h, makin sedikit yang sampai ke permukaan.',
      ],
      formulas: ['η̂(k) = û<sub>z</sub>(k) / cosh(k h)'],
    },
    {
      heading: 'Persamaan yang diselesaikan komputer',
      body: [
        'Tsunami jauh lebih panjang daripada kedalaman laut, jadi dipakai persamaan air dangkal yang linear. Laut dibagi menjadi ribuan petak, dan tinggi air serta alirannya dihitung ulang setiap beberapa detik.',
        'Tepi laut dibuat menyerap gelombang. Di sisi pantai, gelombang dipantulkan di air sedalam 10 m, sehingga tinggi yang ditampilkan sudah termasuk pantulan.',
      ],
      formulas: ['∂η/∂t = −∂(hu)/∂x − ∂(hw)/∂y', '∂u/∂t = −g ∂η/∂x', '∂w/∂t = −g ∂η/∂y'],
    },
    {
      heading: 'Membaca grafik tinggi air',
      body: [
        'Grafik di bawah gambar meniru catatan alat pengukur pasang surut di pantai. Garis kuning tegak menunjukkan waktu sekarang. Puncak pertama tidak selalu yang tertinggi.',
      ],
    },
    {
      heading: 'Dibandingkan dengan gempa nyata',
      body: [
        'Tohoku 2011: isi Mw 9,1, jarak 70 km, pusat gempa 29 km, laut 1.500 m, δ 15°, λ 90°. Puncak pada model tiba setelah sekitar 33 menit. Alat di pantai mencatat puncak pertamanya sekitar 26–35 menit setelah gempa. Tinggi di sana jauh melebihi model ini, sampai 40,5 m di darat, karena bentuk teluknya memusatkan air.',
        'Samudra Hindia 2012: isi Mw 8,6, jarak 400 km, pusat gempa 23 km, laut 4.500 m, δ 90°, λ 0°. Model memberi sekitar 0,6 m, sedangkan di Aceh tercatat sampai sekitar 0,8–1 m. Gempanya sangat besar, tetapi gesernya mendatar.',
        'Kecocokan ini hanya kasar. Kedalaman laut dan bentuk patahannya disederhanakan.',
      ],
    },
    {
      heading: 'Yang tidak dihitung',
      body: [
        'Bentuk teluk dan pulau, gesekan di laut, gelombang yang pecah, longsor bawah laut, letusan gunung api, dan pecahnya patahan yang bertahap. Semua ini bisa membuat tsunami nyata jauh lebih besar atau tiba lebih cepat. Aliran di darat pada gambar adalah sketsa yang mengikuti rumus jangkauan, bukan hasil persamaan di atas.',
        'Ukuran patahan memakai data gempa subduksi, jadi untuk sesar turun dan mendatar hasilnya lebih kasar.',
      ],
    },
    SAFETY,
  ],
  tryThis: [
    'Ubah λ dari 90° ke 0° sedikit demi sedikit. Kapan tinggi puncak turun paling cepat?',
    'Dengan λ = 90°, bandingkan kemiringan 10°, 45°, dan 90°. Kemiringan mana yang paling banyak mengangkat laut?',
    'Balik λ dari 90° menjadi −90°. Apa yang terjadi pada bentuk grafik di pantai?',
    'Bandingkan Mw 7 dan Mw 9 pada jarak 800 km. Mengapa tsunami dari patahan pendek lebih cepat melemah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'tsunami',
  title: 'Kalkulator Tsunami',
  summary: 'Masukkan besar gempa, titiknya, kedalaman laut, dan arah gesernya, lalu hitung tinggi tsunami dan waktu tibanya di daratan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
