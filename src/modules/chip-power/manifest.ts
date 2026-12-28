import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-chip-power-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/bucket'),
  sliders: [
    choice('topic', 'Percobaan', [['bucket', 'Satu sakelar'], ['chip', 'Cip lawan kompor']]),
    range('clock', 'Kecepatan detak', 'GHz', 1, 5, 0.5, 3),
    range('volts', 'Tegangan', 'V', 0.7, 1.3, 0.1, 1),
    range('busy', 'Cip: sakelar yang bekerja', 'juta', 5, 40, 5, 20),
  ],
  lesson: [
    {
      heading: 'Mengapa komputer menjadi hangat?',
      body: [
        'Di dalam prosesor ada miliaran sakelar sangat kecil yang disebut transistor. Sakelar itu tidak bergerak dan tidak bergesekan. Tetapi setiap kali menyala atau mati, sedikit energi listrik berubah menjadi panas.',
      ],
    },
    {
      heading: 'Ember muatan',
      body: [
        'Bayangkan setiap sakelar harus mengisi ember kecil dengan muatan listrik untuk menulis angka 1, lalu mengosongkannya untuk menulis angka 0. Tekan Mulai dan perhatikan.',
        'Saat ember diisi, muatan mengalir lewat sakelar kiri dan membuatnya panas. Saat dikosongkan, sisa energinya menjadi panas di sakelar kanan. Jadi, semua energi yang diambil dari catu daya akhirnya menjadi panas.',
        'Tegangan ibarat tinggi air di ember. Tegangan yang lebih tinggi berarti muatannya lebih banyak dan jatuhnya juga lebih jauh. Karena itu, tegangan dua kali lipat membuat panasnya empat kali lipat.',
      ],
      steps: [
        { text: 'Panas satu kali isi dan kosong pada 1 V:', formula: '1 fJ, sepersejuta miliar joule' },
        { text: 'Pada 1,3 V:', formula: '1,3 × 1,3 = 1,69 fJ' },
      ],
    },
    {
      heading: 'Kecil, tetapi sangat sering',
      body: [
        '3 GHz berarti 3 miliar detak setiap detik. Bila detaknya lebih cepat, ember diisi dan dikosongkan lebih sering, sehingga panasnya bertambah. Kalikan dengan jutaan sakelar yang bekerja bersama.',
      ],
      steps: [
        { text: 'Satu sakelar, 3 GHz, 1 V:', formula: '1 fJ × 3 miliar = 3 µW' },
        { text: '20 juta sakelar:', formula: '20 juta × 3 µW = 60 W' },
      ],
    },
    {
      heading: 'Lebih rapat daripada kompor',
      body: [
        'Pilih "Cip lawan kompor". Kompor listrik menghasilkan jauh lebih banyak panas daripada cip, tetapi panasnya tersebar di permukaan yang lebar. Panas cip keluar dari bidang sekecil kuku.',
        'Karena itu, panas tiap cm² cip bisa beberapa kali kompor. Cip tidak berpijar karena panasnya terus dibuang oleh logam pendingin dan kipas. Tanpa pendingin, cip akan cepat kepanasan, lalu memperlambat atau mematikan dirinya.',
      ],
      steps: [
        { text: 'Kompor 1.500 W, garis tengah 18 cm:', formula: '1.500 W / 254 cm² = 5,9 W tiap cm²' },
        { text: 'Cip 60 W seluas 1,5 cm²:', formula: '60 / 1,5 = 40 W tiap cm², 6,8 kali kompor' },
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Ponsel terasa dingin saat menganggur karena sedikit sakelar yang bekerja, dan detaknya diturunkan. Saat dipakai bermain gim, hampir semua bagian cip sibuk dan ponsel menjadi hangat.',
        'Bila gawai terasa sangat panas, hentikan pemakaian dan biarkan dingin di tempat terbuka. Jangan membuka gawai atau pengisi dayanya.',
      ],
    },
  ],
  tryThis: [
    'Pada "Satu sakelar", naikkan tegangan dari 1 V menjadi 1,3 V. Panas tiap detak menjadi berapa? (1,69 fJ, naik 69% walaupun tegangannya hanya naik 30%.)',
    'Pada "Cip lawan kompor", mana yang lebih menghemat panas: detak diturunkan separuh dari 3 menjadi 1,5 GHz, atau tegangan diturunkan dari 1 menjadi 0,7 V? (Hampir sama: 30 W dan 29,4 W.)',
    'Dengan 3 GHz dan 1 V, kurangi sakelar yang bekerja sampai 5 juta. Apakah panas tiap cm² cip masih di atas kompor? (Masih: 10 W/cm², 1,7 kali kompor.)',
    'Cari pengaturan yang membuat panas tiap cm² cip lebih kecil daripada kompor. (Misalnya 1 GHz, 1 V, 5 juta sakelar: 3,3 W/cm².)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/task'),
  sliders: [
    choice('topic', 'Percobaan', [['volts', 'Tegangan tetap lawan pas'], ['cores', 'Satu inti lawan banyak inti']]),
    range('clock', 'Detak (total semua inti)', 'GHz', 1, 5, 0.5, 3),
    choice('cores', 'Banyak inti: jumlahnya', [['2', '2 inti'], ['4', '4 inti']]),
    range('work', 'Besarnya tugas', 'miliar detak', 6, 24, 6, 12),
  ],
  lesson: [
    {
      heading: 'Rumus daya cip',
      body: [
        'Setiap keluaran gerbang menggerakkan kapasitansi kecil. Satu kali isi dan kosong mengambil energi C V² dari catu, dan semuanya menjadi panas. Dalam satu detik hal itu terjadi f kali.',
        'Tidak semua gerbang berubah pada setiap detak. Faktor aktivitas α menyatakan bagian yang berubah. Simulasi ini memakai αC = 20 nF untuk satu inti, nilai contoh.',
      ],
      formulas: ['P = α C V<sup>2</sup> f'],
      steps: [{ text: 'f = 3 GHz, V = 1 V:', formula: 'P = 20 nF × 1<sup>2</sup> × 3 GHz = 60 W' }],
    },
    {
      heading: 'Detak lebih cepat meminta tegangan lebih tinggi',
      body: [
        'Gerbang harus selesai mengisi kapasitansinya sebelum detak berikutnya. Tegangan yang lebih tinggi memberi arus yang lebih besar, sehingga pengisian lebih cepat. Jadi, tiap frekuensi punya tegangan terendah yang masih aman.',
        'Karena V ikut naik bersama f, daya naik jauh lebih cepat daripada detaknya. Bila V sebanding dengan f, daya sebanding dengan f³. Pada contoh ini ada bagian tegangan yang tetap, jadi kenaikannya sedikit di bawah pangkat tiga.',
      ],
      formulas: ['V = 0,4 + 0,2 f (contoh; f dalam GHz, V paling rendah 0,6 V)', 'bila V ∝ f, maka P ∝ f<sup>3</sup>'],
      steps: [
        { text: '3 GHz, 1 V:', formula: '60 W' },
        { text: '5 GHz, 1,4 V:', formula: '20 nF × 1,4<sup>2</sup> × 5 GHz = 196 W' },
        { text: 'Detak naik 1,67 kali, daya naik:', formula: '196 / 60 = 3,27 kali' },
      ],
    },
    {
      heading: 'Energi untuk satu tugas',
      body: [
        'Baterai tidak peduli pada daya sesaat, tetapi pada energi seluruh tugas. Waktu tugas adalah N / f, dengan N banyaknya detak yang dibutuhkan. Bila dikalikan dengan daya, f habis terbagi.',
        'Jadi, menurunkan detak saja tidak menghemat energi kerja: dayanya turun, tetapi tugasnya lebih lama. Yang menghemat adalah tegangan yang ikut turun. Lihat kolom merah: tingginya selalu sama pada setiap detak, karena tegangannya tetap 1,4 V.',
      ],
      formulas: ['E = P t = α C V<sup>2</sup> N'],
      steps: [
        { text: '12 miliar detak pada 1,4 V:', formula: 'E = 20 nF × 1,96 × 12 miliar = 470,4 J' },
        { text: 'Pada 1 V (3 GHz):', formula: 'E = 240 J, hemat 49%' },
        { text: 'Pada 0,6 V (1 GHz):', formula: 'E = 86,4 J, tetapi butuh 12 detik, bukan 4 detik' },
      ],
    },
    {
      heading: 'Dua inti pelan lawan satu inti cepat',
      body: [
        'Pilih "Satu inti lawan banyak inti". Dua inti 1,5 GHz bersama-sama mengerjakan 3 miliar detak tiap detik, sama dengan satu inti 3 GHz. Kapasitansi yang bekerja dua kali lebih banyak dan detaknya separuh, jadi keduanya saling meniadakan. Yang tersisa adalah V², dan tegangan inti yang pelan lebih rendah.',
        'Inilah alasan utama prosesor beralih ke banyak inti sejak pertengahan 2000-an. Syaratnya, tugas harus bisa dibagi.',
      ],
      steps: [
        { text: 'Satu inti 3 GHz pada 1 V:', formula: '60 W' },
        { text: 'Dua inti 1,5 GHz pada 0,7 V:', formula: '2 × 20 nF × 0,49 × 1,5 GHz = 29,4 W' },
        { text: 'Waktunya sama, 4 detik. Energinya:', formula: '240 J lawan 117,6 J, hemat 51%' },
      ],
    },
    {
      heading: 'Pengatur otomatis',
      body: [
        'Prosesor modern mengubah tegangan dan detaknya sendiri berkali-kali tiap detik mengikuti beban. Cara ini disebut penskalaan tegangan dan frekuensi dinamis. Batasnya diatur pembuat cip. Menaikkan tegangan sendiri bisa merusak cip dan bukan percobaan yang aman.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Garis tegangan terhadap detak hanya contoh; tiap cip berbeda. Tugas dianggap bisa dibagi rata tanpa bagian yang harus berurutan. Arus bocor belum dihitung. Bila bocornya besar, bekerja terlalu pelan justru boros karena cip bocor lebih lama.',
      ],
    },
  ],
  tryThis: [
    'Pada "Tegangan tetap lawan pas", ubah detak dari 3 menjadi 1 GHz. Apakah energi pada tegangan tetap berubah? (Tidak, tetap 470,4 J. Energi pada tegangan pas turun dari 240 menjadi 86,4 J.)',
    'Pada detak berapa kedua cip sama borosnya? Mengapa? (5 GHz, karena tegangan pas juga 1,4 V.)',
    'Pada "Satu inti lawan banyak inti" dengan detak total 4 GHz, berapa daya satu inti, 2 inti, dan 4 inti? (115,2 W; 51,2 W; 28,8 W.)',
    'Dengan detak total 2 GHz, apakah 4 inti lebih hemat daripada 2 inti? (Tidak, keduanya 14,4 W, karena tegangan sudah mencapai batas terendah 0,6 V.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shrink'),
  sliders: [
    choice('topic', 'Percobaan', [['shrink', 'Mengecilkan transistor'], ['leak', 'Sakelar mati yang bocor']]),
    choice('plan', 'Mengecilkan: caranya', [['dennard', 'Tegangan ikut turun'], ['race', 'Tegangan tetap, detak naik'], ['hold', 'Tegangan tetap, detak tetap']]),
    range('steps', 'Mengecilkan: berapa kali', 'kali', 0, 6, 1, 4),
    range('limit', 'Mengecilkan: batas pendingin', 'W/cm²', 50, 150, 10, 100),
    range('threshold', 'Bocor: tegangan ambang (V_T)', 'V', 0.1, 0.5, 0.05, 0.3),
    range('kelvin', 'Suhu cip', 'K', 280, 380, 10, 300),
  ],
  lesson: [
    {
      heading: 'Resep Dennard',
      body: [
        'Pada 1974, Robert Dennard dan rekan menunjukkan cara mengecilkan transistor tanpa mengubah medan listrik di dalamnya: bagi semua ukuran dan semua tegangan dengan faktor yang sama, κ.',
        'Setiap transistor menjadi lebih cepat dan jauh lebih hemat. Jumlahnya tiap cm² bertambah persis sebanyak penghematannya, sehingga panas tiap cm² tidak berubah. Selama puluhan tahun, cip baru lebih cepat tanpa menjadi lebih panas tiap cm².',
      ],
      formulas: [
        'ukuran, V, I → 1/κ;  C → 1/κ;  f → κ',
        'daya satu transistor V I → 1/κ<sup>2</sup>;  banyaknya tiap luas → κ<sup>2</sup>',
        'panas tiap luas: κ<sup>2</sup> × 1/κ<sup>2</sup> = 1',
      ],
      steps: [
        { text: 'κ = √2 dari 130 nm, 1,3 V, 2 GHz, 40 W/cm². Setelah 2 kali:', formula: '65 nm, 0,65 V, 4 GHz, panas kerja tetap 40 W/cm²' },
      ],
    },
    {
      heading: 'Yang tidak mau mengecil',
      body: [
        'Agar tetap cepat, tegangan ambang V_T harus turun bersama V. Tetapi sakelar yang mati tidak pernah benar-benar mati. Elektron punya energi panas yang tersebar menurut Boltzmann, dan sebagian kecil selalu cukup kuat untuk melewati penghalang.',
        'Makin rendah penghalangnya, makin banyak yang lolos, dan kenaikannya eksponensial. S adalah tegangan gerbang yang mengubah arus bocor 10 kali. Energi panas kT ditentukan oleh suhu, bukan oleh ukuran transistor. Karena itu, S tidak ikut mengecil.',
      ],
      formulas: ['I<sub>bocor</sub> = I<sub>0</sub> × 10<sup>−V_T/S</sup>', 'S = n ln 10 × kT/q, dengan n ≥ 1'],
      steps: [
        { text: 'Batas ideal pada 300 K (n = 1):', formula: 'S = 2,303 × 25,85 mV = 59,5 mV, biasa disebut 60 mV per dekade' },
        { text: 'Transistor contoh, n = 1,5:', formula: 'S = 89,3 mV' },
        { text: 'V_T = 0,3 V, I<sub>0</sub> = 2 µA:', formula: 'I = 2 µA × 10<sup>−3,36</sup> = 0,87 nA' },
        { text: 'V_T = 0,2 V:', formula: 'I = 11,5 nA. Satu miliar sakelar mati pada 1 V membuang 11,5 W' },
      ],
    },
    {
      heading: 'Akhir resep Dennard',
      body: [
        'Pilih "Tegangan ikut turun" dan naikkan jumlah pengecilan. Panas kerjanya tetap 40 W/cm², tetapi panas bocornya melonjak dan akhirnya lebih besar daripada panas kerja. Sekitar tahun 2005, pembuat cip berhenti menurunkan V_T dan V secepat ukurannya.',
        'Dengan tegangan tetap, panas kerja tiap luas naik κ² kali tiap pengecilan bila detaknya juga dinaikkan. Itu dua kali lipat setiap kali. Pendingin tidak bisa mengikuti, sehingga kenaikan detak hampir berhenti di beberapa GHz.',
      ],
      formulas: ['V tetap, f → κ: panas tiap luas → κ<sup>2</sup>', 'V tetap, f tetap: panas tiap luas → κ'],
      steps: [
        { text: 'Tegangan ikut turun, 4 kali, 300 K:', formula: '40 + 31 = 71 W/cm²; 44% di antaranya bocor' },
        { text: 'Tegangan tetap, detak naik, 4 kali:', formula: '640 + 0,2 = 640,2 W/cm²' },
        { text: 'Tegangan tetap, detak tetap, 4 kali:', formula: '160 + 0,2 = 160,2 W/cm²' },
      ],
    },
    {
      heading: 'Silikon gelap',
      body: [
        'Bila panas seluruh cip melewati batas pendingin, sebagian cip harus dipadamkan atau diperlambat. Bagian itu disebut silikon gelap. Sebuah kajian tahun 2011 memperkirakan lebih dari 70% cip 8 nm harus padam. Kenyataannya, perancang memilih banyak cara: detak lebih rendah, memori lebih luas, dan bagian khusus yang hanya menyala saat diperlukan.',
      ],
      formulas: ['bagian padam = 1 − batas / panas'],
      steps: [
        { text: 'Tegangan dan detak tetap, 4 kali, batas 100 W/cm²:', formula: '1 − 100 / 160,2 = 38%' },
        { text: 'Setelah 6 kali:', formula: '1 − 100 / 320,4 = 69%' },
      ],
    },
    {
      heading: 'Panas melahirkan panas',
      body: [
        'Suhu yang lebih tinggi memperbesar S dan kebocoran. Kebocoran menambah panas, dan panas menaikkan suhu. Tanpa pendinginan yang cukup, lingkaran ini bisa lepas kendali. Karena itu cip memantau suhunya dan memperlambat diri.',
      ],
      steps: [{ text: 'V_T = 0,3 V, dari 300 K menjadi 360 K:', formula: 'bocor naik dari 0,87 menjadi 3,17 nA, sekitar 3,6 kali' }],
    },
    {
      heading: 'Lantai paling bawah',
      body: [
        'Landauer menunjukkan bahwa menghapus satu bit informasi paling sedikit melepas panas kT ln 2. Pada 300 K nilainya 2,87 × 10⁻²¹ J. Satu sakelar 1 fF pada 1 V memakai 10⁻¹⁵ J, sekitar 350.000 kali lebih banyak. Jadi yang membatasi cip sekarang adalah kebocoran, kabel, dan keandalan, bukan batas ini.',
      ],
      formulas: ['E ≥ k T ln 2'],
    },
    {
      heading: 'Batas model',
      body: [
        'Angka awal, I₀, n, dan ukuran tiap langkah adalah contoh, bukan data produk. Nama generasi cip modern, misalnya "5 nm", tidak lagi menyatakan ukuran bagian yang sebenarnya. Kebocoran lewat lapisan isolasi, saluran pendek, dan perubahan V_T karena suhu tidak dihitung.',
      ],
    },
  ],
  tryThis: [
    'Pada "Tegangan ikut turun" di 300 K, setelah berapa kali pengecilan panas bocor melebihi panas kerja? (5 kali: 57,8 lawan 40 W/cm².)',
    'Naikkan suhu ke 360 K dengan 4 kali pengecilan. Apa yang terjadi pada panas bocornya? (Naik dari 31 menjadi 44,2 W/cm², dan kini melebihi panas kerja.)',
    'Dengan "Tegangan tetap, detak naik" dan batas 100 W/cm², berapa kali cip bisa dikecilkan tanpa bagian gelap? (Hanya 1 kali.)',
    'Dengan "Tegangan tetap, detak tetap", berapa kali? (2 kali: 80,1 W/cm².)',
    'Pada "Sakelar mati yang bocor" di 300 K, cari V_T terkecil yang membuat satu miliar sakelar membuang kurang dari 1 W. (0,3 V: 0,87 W.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'chip-power',
  title: 'Panas dan Batas GHz',
  summary: 'Lihat sakelar kecil mengubah muatan menjadi panas, bandingkan satu inti cepat dengan banyak inti pelan, lalu cari tahu mengapa detak prosesor berhenti naik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
