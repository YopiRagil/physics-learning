import type { LevelConfig, ModuleManifest } from '@/core/types';

// Eye module manifest (accommodation, myopia and its diverging lens, hyperopia and its converging lens). Learner-facing text is
// a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the wording. Numbers in the
// lessons come from core/physics/eye.ts (reduced eye: one lens 17 mm from the retina; glasses treated as touching the eye;
// near point 25 cm in the Dasar default and the Menengah level). The module is physics only: no health or prescription advice.
// All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/focus'),
  sliders: [
    { id: 'distance', label: 'Jarak benda (dₒ)', kind: 'range', unit: 'cm', min: 10, max: 500, step: 10, default: 50 },
    { id: 'near', label: 'Titik dekat', kind: 'range', unit: 'cm', min: 10, max: 50, step: 5, default: 25 },
  ],
  lesson: [
    {
      heading: 'Mata sebagai sistem lensa',
      body: [
        'Cahaya dari benda masuk ke mata, dibiaskan, lalu bertemu di retina, lapisan peka cahaya di bagian belakang mata. Benda terlihat jelas bila sinar dari satu titik benda bertemu lagi di satu titik pada retina.',
        'Pada mata sungguhan, cahaya dibiaskan oleh kornea dan lensa mata. Model mata tereduksi menggabungkan semuanya menjadi satu lensa tipis yang berjarak tetap 17 mm dari retina (nilai buku teks yang dibulatkan).',
        'Karena jarak lensa ke retina tidak berubah, mata mengatur ketajaman dengan mengubah kekuatan lensanya.',
      ],
    },
    {
      heading: 'Kekuatan lensa dalam dioptri',
      body: [
        'Kekuatan lensa P adalah kebalikan jarak fokusnya, dengan jarak fokus dalam meter. Satuannya dioptri (D), yaitu 1 per meter.',
        'Lensa cembung (mengumpulkan sinar) berkekuatan positif, lensa cekung (menyebarkan sinar) berkekuatan negatif. Makin besar angkanya, makin kuat lensa membelokkan sinar.',
      ],
      formulas: ['P = 1 / f'],
      steps: [
        { text: 'Lensa cembung dengan f = 0,5 m:', formula: 'P = 1 / 0,5 m = +2 D' },
        { text: 'Lensa cekung dengan f = −0,25 m memberi P = −4 D.' },
      ],
    },
    {
      heading: 'Kekuatan yang diperlukan',
      body: [
        'Rumus lensa tipis menghubungkan jarak benda dₒ, jarak bayangan dᵢ, dan kekuatan lensa. Agar bayangan jatuh tepat di retina, dᵢ harus 0,017 m.',
        'Untuk benda yang sangat jauh, 1/dₒ hampir nol, sehingga P = 1/dᵢ. Kekuatan ini disebut kekuatan mata saat rileks.',
      ],
      formulas: ['P = 1/d<sub>o</sub> + 1/d<sub>i</sub>,   d<sub>i</sub> = 0,017 m'],
      steps: [
        { text: 'Mata rileks melihat benda sangat jauh:', formula: 'P = 1 / 0,017 m = 58,8 D' },
        { text: 'Benda 50 cm (pengaturan awal):', formula: 'P = 1/0,50 m + 1/0,017 m = 2,00 D + 58,82 D ≈ +60,8 D' },
        { text: 'Benda 500 cm: P = 0,20 D + 58,8 D = +59,0 D. Makin dekat benda, makin kuat lensa yang diperlukan.' },
      ],
    },
    {
      heading: 'Akomodasi dan titik dekat',
      body: [
        'Tambahan kekuatan di atas kekuatan rileks disebut akomodasi, besarnya 1/dₒ. Akomodasi ada batasnya. Jarak terdekat yang masih bisa difokuskan disebut titik dekat, dan akomodasi maksimumnya 1 dibagi titik dekat.',
        'Buku teks memakai titik dekat 25 cm untuk mata normal, jadi akomodasi maksimumnya 4,00 D. Benda yang lebih dekat dari titik dekat membutuhkan akomodasi lebih besar dari itu. Lensa mata sudah sekuat mungkin, tetapi sinar baru bertemu di belakang retina, sehingga benda tampak kabur.',
      ],
      formulas: ['akomodasi = 1/d<sub>o</sub>', 'akomodasi maksimum = 1 / titik dekat'],
      steps: [
        { text: 'Benda 50 cm, titik dekat 25 cm:', formula: 'akomodasi 2,00 D ≤ 4,00 D: jelas' },
        { text: 'Benda 10 cm, titik dekat 25 cm:', formula: 'akomodasi 10,00 D > 4,00 D: kabur' },
        { text: 'Pada benda 10 cm, lensa mata paling kuat +62,8 D membentuk bayangan 18,93 mm dari lensa, di belakang retina yang berjarak 17 mm.' },
        { text: 'Dengan titik dekat 50 cm, akomodasi maksimum hanya 2,00 D. Benda 25 cm (perlu 4,00 D) menjadi kabur, dengan bayangan 17,60 mm dari lensa.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model mata tereduksi adalah penyederhanaan. Angka 17 mm dan titik dekat 25 cm adalah nilai buku teks yang dibulatkan; titik dekat setiap orang berbeda-beda. Modul ini membahas fisika lensa, bukan pemeriksaan mata.',
        'Di gambar, mata tidak berskala dan geseran titik pertemuan sinar dari retina dibesar-besarkan agar terlihat. Jarak benda di kiri mata memakai skala logaritmik, jadi jarak yang sama di layar berarti perbandingan jarak yang sama.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (benda 50 cm, titik dekat 25 cm), berapa kekuatan lensa mata dan akomodasi yang diperlukan?',
    'Geser jarak benda ke 500 cm. Berapa kekuatan lensa mata sekarang?',
    'Dengan titik dekat 25 cm, berapa jarak benda terdekat yang masih terlihat jelas, dan berapa akomodasinya?',
    'Setel jarak benda 10 cm. Mengapa benda kabur, dan di mana sinar bertemu?',
    'Setel titik dekat 50 cm dan jarak benda 25 cm. Jelas atau kabur?',
    'Titik dekat berapa yang membuat benda 10 cm terlihat jelas?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'object',
  scene: () => import('./scenes/myopia'),
  sliders: [
    { id: 'far', label: 'Titik jauh (PR)', kind: 'range', unit: 'cm', min: 25, max: 200, step: 5, default: 50 },
    { id: 'object', label: 'Jarak benda (dₒ)', kind: 'range', unit: 'cm', min: 25, max: 500, step: 25, default: 100 },
  ],
  lesson: [
    {
      heading: 'Rabun jauh',
      body: [
        'Mata normal melihat benda yang sangat jauh dengan lensa rileks; titik jauhnya di tak hingga. Pada mata rabun jauh (miopi), benda jauh difokuskan di depan retina. Dalam model mata tereduksi, ini berarti lensa mata yang rileks terlalu kuat.',
        'Jarak terjauh yang masih terlihat jelas disebut titik jauh PR. Mata rabun jauh hanya melihat jelas benda di antara titik dekat dan titik jauhnya. Di tingkat ini titik dekat dianggap tetap 25 cm.',
      ],
      steps: [
        { text: 'PR = 50 cm, benda 100 cm tanpa kacamata: benda lebih jauh dari PR, sinar bertemu 16,72 mm dari lensa mata, di depan retina. Benda tampak kabur.' },
      ],
    },
    {
      heading: 'Kacamata lensa cekung',
      body: [
        'Lensa cekung dipilih agar benda yang sangat jauh membentuk bayangan maya tepat di titik jauh. Jadi jarak fokusnya f = −PR dan kekuatannya negatif. Kacamata dianggap menempel pada mata.',
      ],
      formulas: ['P = −1 / PR'],
      steps: [
        { text: 'PR = 50 cm (pengaturan awal):', formula: 'P = −1 / 0,50 m = −2,00 D,   f = −50 cm' },
        { text: 'PR = 200 cm memberi P = −0,50 D, sedangkan PR = 25 cm memberi P = −4,00 D. Makin dekat titik jauh, makin kuat lensa cekung yang diperlukan.' },
      ],
    },
    {
      heading: 'Di mana bayangannya?',
      body: [
        'Mata tidak melihat benda langsung, tetapi bayangan yang dibentuk kacamata. Letaknya dihitung dengan rumus lensa tipis. Nilai dᵢ negatif berarti bayangan maya di depan lensa, di sisi yang sama dengan benda.',
        'Benda terlihat jelas bila bayangan maya itu berada di antara titik dekat 25 cm dan titik jauh.',
      ],
      formulas: ['1/d<sub>i</sub> = P − 1/d<sub>o</sub>'],
      steps: [
        { text: 'PR = 50 cm, benda 100 cm:', formula: '1/d<sub>i</sub> = −2,00 D − 1,00 D = −3,00 D,   d<sub>i</sub> = −33,3 cm' },
        { text: 'Bayangan maya 33,3 cm ada di antara 25 cm dan 50 cm, jadi benda terlihat jelas.' },
        { text: 'Benda 25 cm:', formula: '1/d<sub>i</sub> = −2,00 D − 4,00 D = −6,00 D,   d<sub>i</sub> = −16,7 cm' },
        { text: 'Bayangan 16,7 cm lebih dekat dari titik dekat 25 cm, jadi dengan kacamata benda ini kabur, padahal tanpa kacamata terlihat jelas.' },
        { text: 'Ini terjadi karena titik dekat dianggap tetap 25 cm. Akomodasi mata ini hanya 4,00 D − 1/PR = 4,00 D − 2,00 D = 2,00 D (untuk PR 50 cm). Dengan kacamata −2,00 D, benda terdekat yang bayangannya masih di titik dekat berada di 50 cm, jadi titik dekatnya bergeser dari 25 cm ke 50 cm.' },
        { text: 'Pada mata rabun jauh sungguhan, titik dekat umumnya lebih dekat dari 25 cm, sehingga pergeseran ini tidak sebesar dalam model.' },
        { text: 'Bayangan lensa cekung selalu lebih dekat dari benda dan selalu di dalam titik jauh. Karena itu benda jauh menjadi jelas, tetapi benda yang sangat dekat bisa menjadi kabur dalam model ini.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kacamata dianggap menempel pada mata. Kacamata sungguhan berjarak sekitar 1 sampai 2 cm dari mata, sehingga untuk lensa yang kuat kekuatannya sedikit berbeda. Titik dekat 25 cm dan model mata tereduksi adalah penyederhanaan buku teks.',
        'Modul ini hanya membahas fisika lensa. Resep kacamata sungguhan hanya dibuat oleh tenaga kesehatan mata yang berwenang. Di gambar, jarak memakai skala logaritmik, mata tidak berskala, dan geseran titik fokus dibesar-besarkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (PR 50 cm, benda 100 cm), berapa kekuatan dan jarak fokus kacamata?',
    'Di mana bayangan maya benda 100 cm, dan apakah benda terlihat jelas?',
    'Geser benda ke 25 cm. Di mana bayangannya, dan mengapa dengan kacamata justru kabur?',
    'Setel PR 200 cm. Berapa kekuatan kacamatanya?',
    'Dengan PR 200 cm dan benda 500 cm, di mana bayangan mayanya?',
    'Untuk PR 50 cm, benda pada jarak berapa yang bayangannya tepat di titik dekat 25 cm?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'reading',
  scene: () => import('./scenes/hyperopia'),
  sliders: [
    { id: 'near', label: 'Titik dekat (PP)', kind: 'range', unit: 'cm', min: 30, max: 150, step: 5, default: 100 },
    { id: 'reading', label: 'Jarak baca (s)', kind: 'range', unit: 'cm', min: 20, max: 50, step: 5, default: 25 },
  ],
  lesson: [
    {
      heading: 'Rabun dekat',
      body: [
        'Pada mata rabun dekat, titik dekat PP lebih jauh dari 25 cm. Halaman yang dibaca lebih dekat dari PP membutuhkan akomodasi lebih besar dari yang bisa dicapai mata, sehingga sinar bertemu di belakang retina dan tulisan tampak kabur.',
        'Di tingkat ini titik jauh dianggap tetap di tak hingga, jadi benda jauh tetap terlihat jelas.',
      ],
      steps: [
        { text: 'PP = 100 cm, halaman 25 cm tanpa kacamata: sinar bertemu 17,91 mm dari lensa mata, di belakang retina.' },
      ],
    },
    {
      heading: 'Kacamata lensa cembung',
      body: [
        'Lensa cembung dipilih agar halaman pada jarak baca s membentuk bayangan maya tepat di titik dekat. Bayangan maya berarti dᵢ = −PP. Dari rumus lensa tipis didapat kekuatan lensanya.',
      ],
      formulas: ['P = 1/s − 1/PP', 'f = 1 / P'],
      steps: [
        { text: 'PP = 100 cm, s = 25 cm (pengaturan awal):', formula: 'P = 1/0,25 m − 1/1,00 m = 4,00 D − 1,00 D = +3,00 D,   f = 33,3 cm' },
        { text: 'Periksa letak bayangan:', formula: '1/d<sub>i</sub> = +3,00 D − 4,00 D = −1,00 D,   d<sub>i</sub> = −100 cm' },
        { text: 'PP = 150 cm dan s = 20 cm memberi P = 5,00 D − 0,67 D = +4,33 D dengan f = 23,1 cm.' },
        { text: 'PP = 50 cm dan s = 25 cm memberi P = +2,00 D dengan f = 50 cm.' },
      ],
    },
    {
      heading: 'Halaman di dalam jarak fokus',
      body: [
        'Karena P = 1/s − 1/PP lebih kecil dari 1/s, jarak fokus f selalu lebih panjang dari jarak baca s. Halaman berada di dalam jarak fokus, jadi kacamata bekerja seperti lup dan membentuk bayangan maya, tegak, dan lebih jauh dari halaman.',
      ],
      steps: [
        { text: 'Pada pengaturan awal, s = 25 cm lebih pendek dari f = 33,3 cm, dan bayangannya berada 100 cm di depan lensa.' },
      ],
    },
    {
      heading: 'Kapan tidak perlu lensa',
      body: [
        'Bila jarak baca sudah sama dengan atau lebih jauh dari titik dekat, mata bisa memfokuskan halaman tanpa bantuan. Rumus memberi hasil nol atau negatif, dan kekuatan lensa yang diperlukan adalah 0.',
      ],
      steps: [
        { text: 'PP = 30 cm, s = 40 cm:', formula: '1/0,40 m − 1/0,30 m = 2,50 D − 3,33 D &lt; 0,   P = 0 D' },
        { text: 'PP = 30 cm, s = 30 cm memberi tepat 0 D. Tetapi PP = 30 cm dengan s = 20 cm memberi P = +1,67 D dan f = 60 cm.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kacamata dianggap menempel pada mata. Kacamata sungguhan berjarak sekitar 1 sampai 2 cm dari mata, sehingga untuk lensa yang kuat kekuatannya sedikit berbeda. Model mata tereduksi adalah penyederhanaan buku teks, begitu pula model di tingkat ini (titik jauh tetap di tak hingga, hanya titik dekat yang menjauh).',
        'Modul ini hanya membahas fisika lensa. Resep kacamata sungguhan hanya dibuat oleh tenaga kesehatan mata yang berwenang. Di gambar, jarak memakai skala logaritmik, mata tidak berskala, dan geseran titik fokus dibesar-besarkan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (PP 100 cm, jarak baca 25 cm), berapa kekuatan dan jarak fokus kacamata?',
    'Di mana bayangan maya halaman terbentuk pada pengaturan awal?',
    'Setel PP 150 cm dan jarak baca 20 cm. Berapa kekuatan kacamatanya?',
    'Setel PP 30 cm dan jarak baca 40 cm. Apakah perlu lensa?',
    'Dengan PP 30 cm, jarak baca berapa saja yang tidak memerlukan lensa?',
    'Setel PP 60 cm dan jarak baca 40 cm. Berapa kekuatan dan jarak fokus kacamata?',
  ],
};

const manifest: ModuleManifest = {
  id: 'eye',
  title: 'Mata, Cacat Mata, dan Kacamata',
  summary:
    'Akomodasi mata tereduksi dan titik dekat, rabun jauh dengan kacamata lensa cekung, serta rabun dekat dengan kacamata lensa cembung, lengkap dengan kekuatan lensa dalam dioptri.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
