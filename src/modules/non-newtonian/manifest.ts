import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-non-newtonian-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/tub'),
  sliders: [
    {
      id: 'fluid',
      label: 'Isi bak',
      kind: 'choice',
      options: [
        { value: 'starch', label: 'Adonan pati' },
        { value: 'ketchup', label: 'Saus tomat' },
        { value: 'water', label: 'Air' },
      ],
      default: 'starch',
    },
    {
      id: 'action',
      label: 'Percobaan',
      kind: 'choice',
      options: [
        { value: 'stir', label: 'Diaduk' },
        { value: 'hit', label: 'Dipukul' },
      ],
      default: 'stir',
    },
    range('stir', 'Laju sendok', 'cm/s', 1, 50, 1, 5),
    range('hit', 'Laju pukulan', 'm/s', 0.2, 3, 0.1, 2),
  ],
  lesson: [
    {
      heading: 'Cair atau padat?',
      body: [
        'Campurkan tepung maizena dengan sedikit air. Bila diaduk pelan, adonannya mengalir seperti cairan. Bila dipukul, permukaannya mendadak keras. Setelah itu adonannya mencair lagi.',
        'Tekan Mulai untuk mengaduknya, lalu geser laju sendok.',
      ],
    },
    {
      heading: 'Kekentalan',
      body: [
        'Kekentalan adalah ukuran seberapa sulit cairan digeser. Kekentalan air sama saja, diaduk pelan atau cepat. Cairan seperti ini disebut fluida Newton. Cairan yang kekentalannya berubah saat digeser lebih cepat disebut fluida non-Newton.',
      ],
    },
    {
      heading: 'Saus dan adonan berlawanan',
      body: ['Pada contoh ini, kekentalannya dibandingkan dengan air:'],
      steps: [
        { text: 'Saus tomat, diaduk 1 cm/s lalu 50 cm/s:', formula: '12.000 kali air, lalu 1.148 kali air' },
        { text: 'Adonan pati, diaduk 1 cm/s lalu 50 cm/s:', formula: '500 kali air, lalu 25.000 kali air' },
      ],
    },
    {
      heading: 'Mengapa bisa begitu?',
      body: [
        'Adonan pati penuh dengan butiran padat yang dilumasi air. Bila digeser pelan, butirannya sempat saling menghindar. Bila digeser cepat, butirannya saling mendesak dan macet, seperti orang yang berebut keluar dari satu pintu.',
        'Pada saus tomat, bahan pengentalnya membentuk ikatan yang lemah. Saat dikocok, ikatan itu lepas, jadi sausnya lebih mudah mengalir.',
      ],
    },
    {
      heading: 'Berlari di atas adonan pati',
      body: [
        'Orang bisa berlari di atas bak besar berisi adonan pati, tetapi tenggelam bila berhenti. Pilih "Dipukul" untuk melihat sebabnya. Pukulan yang cepat memadatkan adonan di bawah tangan, dan bagian padat itu cepat meluas. Tangan jadi harus mendorong gumpalan yang makin berat, lalu tertahan.',
        'Pemadatan ini lebih penting daripada kekentalannya saja. Cara kerjanya masih terus diteliti.',
      ],
      steps: [
        { text: 'Pukulan 2 m/s ke adonan pati:', formula: 'lajunya tinggal sepersepuluh setelah masuk 2,5 cm' },
        { text: 'Pukulan 2 m/s ke air:', formula: 'sampai ke dasar 40 cm dalam 0,23 s' },
      ],
    },
    {
      heading: 'Bagaimana dengan pasir hisap?',
      body: [
        'Pasir hisap juga non-Newton, tetapi kebalikannya: ia mengencer saat diganggu. Di film orang tenggelam sampai hilang. Kenyataannya, pasir hisap kira-kira dua kali lebih padat daripada tubuh kita, jadi tubuh mengapung dan hanya terbenam sampai sekitar pinggang. Yang berbahaya adalah terjebak saat air pasang datang. Bergeraklah pelan dan mintalah bantuan.',
      ],
    },
    {
      heading: 'Mencoba di rumah',
      body: ['Campurkan satu bagian air dengan satu setengah sampai dua bagian tepung maizena. Jangan membuangnya ke wastafel, karena tepungnya mengendap dan bisa menyumbat pipa. Buang ke tempat sampah.'],
    },
  ],
  tryThis: [
    'Naikkan laju sendok dari 5 menjadi 10 cm/s pada adonan pati. Menjadi berapa kali kekentalannya?',
    'Pada laju berapa saus tomat dan adonan pati kira-kira sama kentalnya?',
    'Pilih "Dipukul", lalu pukul adonan pati dengan 0,4 dan 0,5 m/s. Mengapa pukulan yang lebih cepat justru masuk lebih dangkal?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shear'),
  sliders: [
    {
      id: 'fluid',
      label: 'Zat di antara pelat',
      kind: 'choice',
      options: [
        { value: 'ketchup', label: 'Saus tomat' },
        { value: 'starch', label: 'Adonan pati' },
        { value: 'mayo', label: 'Mayones' },
        { value: 'syrup', label: 'Sirop kental' },
      ],
      default: 'ketchup',
    },
    range('stress', 'Tegangan geser', 'Pa', 10, 120, 5, 60),
    range('gap', 'Tebal celah', 'mm', 1, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Menggeser fluida',
      body: [
        'Fluida diletakkan di antara dua pelat, lalu pelat atas ditarik. Tarikan tiap meter persegi pelat disebut tegangan geser τ. Laju geser γ̇ menyatakan seberapa cepat laju berubah dari satu lapisan ke lapisan berikutnya.',
        'Tekan Mulai untuk melihat lapisannya bergeser.',
      ],
      formulas: ['τ = gaya / luas', 'γ̇ = laju pelat / tebal celah'],
    },
    {
      heading: 'Fluida Newton',
      body: ['Pada air, minyak, dan sirop, tegangan geser sebanding dengan laju geser. Grafiknya garis lurus dari nol, dan kemiringannya adalah kekentalan η.'],
      formulas: ['τ = η γ̇'],
    },
    {
      heading: 'Hukum pangkat',
      body: ['Banyak fluida lain cukup baik digambarkan dengan dua angka: K untuk kekentalannya dan n untuk bentuk kurvanya. Bila n kurang dari 1, fluida mengencer saat digeser. Bila n lebih dari 1, fluida mengental.'],
      formulas: ['τ = K γ̇<sup>n</sup>', 'η<sub>semu</sub> = τ / γ̇ = K γ̇<sup>n − 1</sup>'],
      steps: [
        { text: 'Saus tomat, K = 12 dan n = 0,4, pada 60 Pa:', formula: 'γ̇ = (60 / 12)<sup>1/0,4</sup> = 55,9 per sekon' },
        { text: 'Kekentalan semunya:', formula: '60 / 55,9 = 1,07 Pa·s' },
        { text: 'Adonan pati, K = 0,5 dan n = 2, pada 60 Pa:', formula: 'γ̇ = √(60 / 0,5) = 11 per sekon, η semu = 5,48 Pa·s' },
      ],
    },
    {
      heading: 'Tegangan luluh',
      body: [
        'Mayones dan pasta gigi bertahan seperti padatan sampai tegangannya melewati batas τ₀, yang disebut tegangan luluh. Karena itu mayones bisa membentuk puncak yang tidak runtuh, dan pasta gigi tidak menetes dari sikat. Di atas batas itu, bentuk yang paling sederhana adalah garis lurus. Namanya fluida Bingham.',
      ],
      formulas: ['τ = τ<sub>0</sub> + η<sub>p</sub> γ̇'],
      steps: [
        { text: 'Mayones contoh, τ₀ = 60 Pa, pada 60 Pa:', formula: 'tidak mengalir' },
        { text: 'Pada 80 Pa, dengan ηp = 0,5 Pa·s:', formula: 'γ̇ = (80 − 60) / 0,5 = 40 per sekon' },
      ],
    },
    {
      heading: 'Dipilih dengan sengaja',
      body: [
        'Cat dinding dibuat mengencer. Saat dikuas, laju gesernya besar dan cat mudah diratakan. Setelah menempel, laju gesernya kecil dan cat tidak banyak menetes. Bahan yang mengental dipakai di kopling kental pada sebagian mobil.',
      ],
    },
    {
      heading: 'Batas rumusnya',
      body: [
        'Hukum pangkat hanya pendekatan. Untuk n kurang dari 1, rumusnya memberi kekentalan tak terhingga saat diam, padahal kekentalan sungguhan ada batas atas dan batas bawahnya. Beberapa fluida juga berubah seiring waktu: makin lama dikocok, makin encer. Hal itu tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Untuk saus tomat, naikkan tegangan dari 30 ke 60 Pa. Menjadi berapa kali laju gesernya? Bandingkan dengan sirop.',
    'Pilih mayones, lalu cari tegangan terkecil di penggeser yang membuatnya mengalir.',
    'Untuk adonan pati, naikkan tegangan dari 30 ke 120 Pa. Mengapa laju gesernya hanya menjadi dua kali?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pipe'),
  sliders: [
    range('index', 'Indeks aliran n', '', 0.4, 2, 0.1, 1),
    range('yieldStress', 'Tegangan luluh τ₀', 'Pa', 0, 60, 5, 25),
    range('gradient', 'Penurunan tekanan G', 'kPa/m', 1, 20, 1, 10),
    range('radius', 'Jari-jari pipa R', 'mm', 5, 12, 1, 10),
  ],
  lesson: [
    {
      heading: 'Tegangan di dalam pipa',
      body: [
        'Tekanan mendorong fluida, dan gesekan antarlapisan menahannya. Pada aliran tetap, keduanya seimbang untuk setiap silinder berjari-jari r. Hasilnya berlaku untuk fluida apa pun: tegangan gesernya nol di tengah dan terbesar di dinding.',
        'Tekan Mulai untuk melihat fluidanya mengalir.',
      ],
      formulas: ['G π r² = τ 2π r, jadi τ = G r / 2'],
      steps: [{ text: 'G = 10 kPa/m dan R = 10 mm:', formula: 'τ<sub>dinding</sub> = 10.000 × 0,01 / 2 = 50 Pa' }],
    },
    {
      heading: 'Sumbat di tengah',
      body: ['Bagian yang tegangannya di bawah τ₀ tidak bergeser. Bagian itu bergerak utuh, seperti pasta gigi yang keluar dari tabungnya.'],
      formulas: ['r<sub>sumbat</sub> = 2 τ<sub>0</sub> / G'],
      steps: [
        { text: 'τ₀ = 25 Pa dan G = 10 kPa/m:', formula: 'r<sub>sumbat</sub> = 2 × 25 / 10.000 = 5 mm' },
        { text: 'Bila G hanya 5 kPa/m:', formula: 'r<sub>sumbat</sub> = 10 mm = R, jadi tidak mengalir' },
      ],
    },
    {
      heading: 'Bentuk profilnya',
      body: ['Untuk τ₀ = 0, laju di setiap jarak dari sumbu mengikuti rumus berikut. Bila n = 1, hasilnya parabola. Bila n kecil, bagian tengahnya hampir rata, karena fluida paling encer di dekat dinding. Bila n besar, profilnya meruncing.'],
      formulas: ['u(r) = n/(n + 1) × (G / 2K)<sup>1/n</sup> × (R<sup>(n+1)/n</sup> − r<sup>(n+1)/n</sup>)', 'laju tengah / laju rata-rata = (3n + 1) / (n + 1)'],
      steps: [
        { text: 'n = 0,5:', formula: '2,5 / 1,5 = 1,67' },
        { text: 'n = 1:', formula: '4 / 2 = 2' },
        { text: 'n = 2:', formula: '7 / 3 = 2,33' },
      ],
    },
    {
      heading: 'Dua kali tekanan, berapa kali debit?',
      body: ['Pada fluida Newton debit sebanding dengan tekanan. Pada hukum pangkat, debit sebanding dengan G pangkat 1/n.'],
      formulas: ['Q ∝ G<sup>1/n</sup> R<sup>3 + 1/n</sup>'],
      steps: [
        { text: 'n = 1, G dari 10 ke 20 kPa/m, tanpa tegangan luluh:', formula: '19,6 menjadi 39,3 mL/s, 2 kali' },
        { text: 'n = 0,5:', formula: '39,3 menjadi 157 mL/s, 4 kali' },
        { text: 'n = 2:', formula: '14,2 menjadi 20,1 mL/s, 1,41 kali' },
      ],
    },
    {
      heading: 'Mengapa ini penting?',
      body: [
        'Pabrik saus, pengecoran beton, dan pengeboran memompa fluida seperti ini. Bila pompanya berhenti, tegangan luluh membuat isinya diam di pipa. Untuk mulai mengalir lagi, tekanannya harus lebih besar daripada 2τ₀/R untuk setiap meter pipa. Pada lumpur pengeboran, sifat ini berguna: serpihan batu tidak mudah tenggelam saat pompa berhenti.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Rumus ini berlaku untuk aliran laminar yang tetap. Di pipa sungguhan, fluida bertegangan luluh sering juga meluncur di dinding di atas lapisan tipis yang encer. Hal itu tidak dihitung di sini.'],
    },
  ],
  tryThis: [
    'Dengan n = 1, τ₀ = 25 Pa, dan R = 10 mm, cari tekanan terkecil di penggeser yang membuat fluida mengalir.',
    'Setel τ₀ = 0, lalu bandingkan profil n = 0,4 dan n = 2. Mana yang paling dekat dengan parabola n = 1?',
    'Pada setelan awal, naikkan tekanan dari 10 ke 20 kPa/m. Mengapa debitnya naik lebih dari dua kali, padahal n = 1?',
  ],
};

const manifest: ModuleManifest = {
  id: 'non-newtonian',
  title: 'Fluida Non-Newton',
  summary: 'Aduk dan pukul adonan pati yang cair sekaligus keras, bandingkan saus dan mayones saat digeser, lalu alirkan semuanya lewat pipa.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
