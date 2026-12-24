import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-neuron-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/pulse'),
  sliders: [
    {
      id: 'fibre',
      label: 'Serabut saraf',
      kind: 'choice',
      options: [
        { value: 'myelin', label: 'Bermielin' },
        { value: 'bare', label: 'Tanpa mielin' },
      ],
      default: 'myelin',
    },
    range('rise', 'Kuat rangsang', 'mV', 5, 40, 5, 20),
    range('length', 'Panjang jalur', 'm', 0.2, 2, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Kabar dari kaki',
      body: [
        'Saat kakimu menyentuh lantai yang dingin, kabarnya harus sampai ke otak dulu sebelum kamu merasakannya. Kabar itu berupa denyut listrik yang berjalan di sel saraf.',
        'Tekan Mulai untuk mengikuti denyutnya.',
      ],
    },
    {
      heading: 'Listrik dari garam',
      body: [
        'Di kabel, elektron mengalir di sepanjang logam. Di saraf berbeda: yang bergerak adalah ion, yaitu atom yang bermuatan. Di luar sel banyak ion natrium (Na⁺), dan di dalamnya banyak ion kalium (K⁺). Saat tenang, bagian dalam sel kira-kira 70 mV lebih negatif daripada bagian luar.',
        'Saat denyut lewat, Na⁺ masuk dan bagian dalam menjadi positif sesaat. Lalu K⁺ keluar dan keadaannya kembali. Bagian sebelahnya ikut terpicu, dan begitu seterusnya sampai ke ujung.',
      ],
    },
    {
      heading: 'Semua atau tidak sama sekali',
      body: ['Denyut hanya muncul bila tegangannya naik sampai batas tertentu, yang disebut ambang. Pada contoh ini ambangnya −55 mV.'],
      steps: [
        { text: 'Rangsang 10 mV:', formula: '−70 + 10 = −60 mV, belum sampai ambang' },
        { text: 'Rangsang 20 mV:', formula: '−70 + 20 = −50 mV, denyut muncul' },
      ],
    },
    {
      heading: 'Lalu bagaimana kita tahu sentuhannya kuat?',
      body: ['Rangsang yang lebih kuat tidak membuat denyutnya lebih tinggi. Yang berubah adalah jumlahnya: sentuhan yang kuat mengirim lebih banyak denyut tiap detik, dan lebih banyak saraf yang ikut mengirim.'],
    },
    {
      heading: 'Mielin membuatnya cepat',
      body: [
        'Banyak serabut saraf dibungkus lapisan lemak yang disebut mielin. Di antara bungkusnya ada celah kecil. Ion hanya menyeberang di celah itu, jadi denyutnya seperti melompat dari celah ke celah. Serabut tanpa mielin harus memicu setiap titik satu per satu.',
      ],
      formulas: ['waktu = jarak / laju'],
      steps: [
        { text: 'Bermielin, 50 m/s, sepanjang 1,5 m:', formula: '1,5 / 50 = 0,03 s = 30 ms' },
        { text: 'Tanpa mielin, 1 m/s:', formula: '1,5 / 1 = 1,5 s' },
      ],
    },
    {
      heading: 'Mengapa sakitnya datang belakangan?',
      body: ['Saat jari kaki terantuk, sentuhannya terasa lebih dulu, sedangkan rasa nyeri yang tumpul menyusul. Kabar sentuhan lewat serabut yang cepat, dan sebagian kabar nyeri lewat serabut tanpa mielin yang lambat.'],
    },
    {
      heading: 'Jauh lebih lambat daripada kabel',
      body: ['Sinyal di kabel listrik berjalan ratusan juta meter tiap detik. Saraf tercepat hanya sekitar 120 m/s. Tetapi denyut saraf tidak melemah di perjalanan, karena selalu diperbarui di setiap titik.'],
    },
  ],
  tryThis: [
    'Turunkan rangsang sedikit demi sedikit dari 20 mV. Berapa rangsang terkecil di penggeser yang masih menghasilkan denyut?',
    'Naikkan rangsang dari 20 menjadi 40 mV. Apakah puncak denyutnya ikut naik?',
    'Pilih "Tanpa mielin". Berapa panjang jalur yang membuat kabarnya sampai dalam 0,5 s?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/resting'),
  sliders: [
    {
      id: 'state',
      label: 'Keadaan membran',
      kind: 'choice',
      options: [
        { value: 'rest', label: 'Istirahat' },
        { value: 'peak', label: 'Puncak denyut' },
      ],
      default: 'rest',
    },
    range('ko', 'K⁺ di luar sel', 'mM', 2, 20, 1, 5),
    range('nao', 'Na⁺ di luar sel', 'mM', 50, 200, 5, 145),
    range('pna', 'Kemudahan Na⁺ dibanding K⁺ (saat istirahat)', '', 0, 1, 0.02, 0.04),
    range('temperature', 'Suhu', '°C', 0, 40, 1, 37),
  ],
  lesson: [
    {
      heading: 'Dua dorongan yang berlawanan',
      body: [
        'Di dalam sel ada 140 mM K⁺, di luar hanya 5 mM. Bila membran hanya bisa dilewati K⁺, ion itu menyebar keluar. Tetapi setiap K⁺ yang keluar membuat bagian dalam lebih negatif, dan muatan negatif itu menariknya kembali. Pada satu nilai tegangan, kedua dorongan sama kuat.',
        'Tekan Mulai untuk melihat tegangannya terbentuk dari nol.',
      ],
    },
    {
      heading: 'Persamaan Nernst',
      body: ['Tegangan seimbang itu bergantung pada perbandingan konsentrasi, bukan pada selisihnya. z adalah muatan ion.'],
      formulas: ['E = (RT / zF) ln(c<sub>luar</sub> / c<sub>dalam</sub>)', 'RT / F = 26,7 mV pada 37 °C'],
      steps: [
        { text: 'K⁺, 5 dan 140 mM:', formula: 'E = 26,7 × ln(5 / 140) = −89,1 mV' },
        { text: 'Na⁺, 145 dan 10 mM:', formula: 'E = 26,7 × ln(145 / 10) = +71,5 mV' },
        { text: 'Cl⁻, 110 dan 10 mM, z = −1:', formula: 'E = −26,7 × ln(110 / 10) = −64,1 mV' },
      ],
    },
    {
      heading: 'Membran sungguhan melewatkan semuanya',
      body: ['Setiap ion menarik tegangan membran ke arah E-nya sendiri. Yang paling mudah lewat menariknya paling kuat. Persamaan Goldman–Hodgkin–Katz menggabungkannya, dengan P sebagai kemudahan lewat atau permeabilitas:'],
      formulas: ['V = (RT / F) ln[(P<sub>K</sub>K<sub>luar</sub> + P<sub>Na</sub>Na<sub>luar</sub> + P<sub>Cl</sub>Cl<sub>dalam</sub>) / (P<sub>K</sub>K<sub>dalam</sub> + P<sub>Na</sub>Na<sub>dalam</sub> + P<sub>Cl</sub>Cl<sub>luar</sub>)]'],
      steps: [
        { text: 'Saat istirahat, P<sub>K</sub> : P<sub>Na</sub> : P<sub>Cl</sub> = 1 : 0,04 : 0,45. Pembilangnya:', formula: '5 + 0,04 × 145 + 0,45 × 10 = 15,3' },
        { text: 'Penyebutnya:', formula: '140 + 0,04 × 10 + 0,45 × 110 = 189,9' },
        { text: 'Tegangan istirahat:', formula: 'V = 26,7 × ln(15,3 / 189,9) = −67,3 mV' },
      ],
    },
    {
      heading: 'Seimbang bukan berarti diam',
      body: [
        'Tegangan istirahat tidak sama dengan E kalium maupun E natrium. Jadi sedikit K⁺ terus bocor keluar dan sedikit Na⁺ terus bocor masuk. Pompa di membran mengembalikannya: setiap kali bekerja, tiga Na⁺ dikeluarkan dan dua K⁺ dimasukkan. Pompa ini memakai banyak energi.',
      ],
    },
    {
      heading: 'Saat denyut',
      body: ['Pada puncak denyut, saluran Na⁺ terbuka dan Na⁺ menjadi jauh lebih mudah lewat daripada K⁺. Tegangannya lalu ditarik ke arah E natrium.'],
      steps: [{ text: 'Bila Na⁺ 20 kali semudah K⁺:', formula: 'V = +53,7 mV' }],
    },
    {
      heading: 'Berapa banyak ion yang pindah?',
      body: [
        'Sangat sedikit. Membran menyimpan muatan seperti kapasitor, sekitar 1 µF tiap cm². Untuk mengubah tegangannya 100 mV, cukup sekitar 6.200 ion tiap mikrometer persegi. Di serabut berjari-jari 5 µm, itu kira-kira 0,003% dari K⁺ di dalamnya. Karena itu konsentrasinya hampir tidak berubah oleh satu denyut.',
      ],
    },
    {
      heading: 'Suhu',
      body: ['RT/F sebanding dengan suhu mutlak, jadi pengaruhnya di sini kecil. Pada sel hidup, suhu juga mengubah kecepatan pompa dan saluran. Itu tidak dihitung.'],
      steps: [{ text: 'Pada 20 °C:', formula: 'RT / F = 25,3 mV, V = −63,6 mV' }],
    },
  ],
  tryThis: [
    'Naikkan K⁺ di luar dari 5 menjadi 10 mM. Berapa perubahan E kalium dan tegangan istirahatnya?',
    'Kurangi Na⁺ di luar dari 145 menjadi 70 mM. Mengapa tegangan istirahatnya hanya berubah sedikit?',
    'Saat istirahat, geser kemudahan Na⁺ ke 0. Mengapa tegangannya belum tepat sama dengan E kalium?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spike'),
  sliders: [
    {
      id: 'kind',
      label: 'Rangsang',
      kind: 'choice',
      options: [
        { value: 'one', label: 'Satu, 1 ms' },
        { value: 'two', label: 'Dua kali' },
        { value: 'steady', label: 'Terus-menerus' },
      ],
      default: 'one',
    },
    range('amplitude', 'Kuat arus rangsang', 'µA/cm²', 1, 30, 1, 10),
    range('gap', 'Jarak dua rangsang', 'ms', 5, 30, 1, 12),
  ],
  lesson: [
    {
      heading: 'Membran sebagai rangkaian',
      body: [
        'Alan Hodgkin dan Andrew Huxley mengukur arus ion di akson raksasa cumi-cumi, lalu pada 1952 menuliskan persamaannya. Membran dianggap kapasitor yang diparalel dengan saluran Na⁺, saluran K⁺, dan kebocoran.',
        'Tekan Mulai untuk menjalankan satu denyut, 200 kali lebih lambat.',
      ],
      formulas: ['C dV/dt = I − g<sub>Na</sub> m³h (V − E<sub>Na</sub>) − g<sub>K</sub> n⁴ (V − E<sub>K</sub>) − g<sub>L</sub> (V − E<sub>L</sub>)'],
      steps: [
        { text: 'Hantaran terbesar g:', formula: 'Na 120, K 36, bocor 0,3 mS/cm²' },
        { text: 'Tegangan seimbang E:', formula: '+50, −77, dan −54,3 mV' },
        { text: 'Kapasitansi C:', formula: '1 µF/cm²' },
      ],
    },
    {
      heading: 'Gerbang m, h, dan n',
      body: [
        'Setiap gerbang punya peluang terbuka antara 0 dan 1. Saluran Na⁺ perlu tiga gerbang m dan satu gerbang h yang terbuka bersamaan, jadi peluangnya m³h. Saluran K⁺ perlu empat gerbang n, jadi n⁴. Laju membuka α dan laju menutup β bergantung pada tegangan.',
      ],
      formulas: ['dm/dt = α<sub>m</sub>(V) (1 − m) − β<sub>m</sub>(V) m', 'begitu juga untuk h dan n'],
      steps: [{ text: 'Saat istirahat, −65 mV:', formula: 'm = 0,05, h = 0,60, n = 0,32' }],
    },
    {
      heading: 'Lonjakan yang memicu dirinya',
      body: [
        'Saat tegangan naik, gerbang m cepat terbuka. Na⁺ masuk, tegangan makin naik, dan makin banyak gerbang m terbuka. Inilah umpan balik positif yang membuat denyut melonjak.',
        'Gerbang h dan n lebih lambat. Gerbang h menutup saluran Na⁺, sedangkan gerbang n membuka saluran K⁺. Tegangan pun turun, bahkan sampai −76 mV sebelum kembali.',
      ],
      steps: [
        { text: 'Rangsang 10 µA/cm² selama 1 ms:', formula: 'puncaknya +39,1 mV' },
        { text: 'Rangsang 20 µA/cm²:', formula: 'puncaknya +40,2 mV' },
      ],
    },
    {
      heading: 'Ambang bukan angka di persamaan',
      body: ['Tidak ada ambang yang ditulis di persamaannya. Ambang muncul sendiri dari perlombaan antara arus Na⁺ yang masuk dan arus yang keluar.'],
      steps: [
        { text: 'Rangsang 6 µA/cm² selama 1 ms:', formula: 'tertinggi −59,8 mV, lalu pudar' },
        { text: 'Rangsang 7 µA/cm²:', formula: 'tertinggi +35,3 mV, menjadi denyut' },
      ],
    },
    {
      heading: 'Masa sulit dirangsang',
      body: [
        'Setelah denyut, gerbang h masih banyak yang tertutup dan gerbang n masih banyak yang terbuka. Rangsang kedua yang datang terlalu cepat gagal. Karena masa ini, denyut di akson tidak berbalik arah.',
      ],
      steps: [
        { text: 'Dua rangsang 10 µA/cm²:', formula: 'berhasil bila jaraknya paling sedikit 15 ms' },
        { text: 'Dua rangsang 20 µA/cm²:', formula: 'cukup 11 ms' },
      ],
    },
    {
      heading: 'Kuat rangsang menjadi banyak denyut',
      body: ['Pilih "Terus-menerus". Arus yang cukup besar menghasilkan denyut berulang. Makin besar arusnya, makin rapat denyutnya. Denyut kedua dan seterusnya lebih rendah daripada yang pertama, karena gerbangnya belum pulih sepenuhnya.'],
      steps: [
        { text: '3 µA/cm²:', formula: '1 denyut, lalu berhenti' },
        { text: '10 µA/cm²:', formula: '3 denyut dalam 50 ms, berjarak sekitar 15 ms' },
        { text: '30 µA/cm²:', formula: '5 denyut, berjarak sekitar 10 ms' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Angkanya untuk cumi-cumi pada 6,3 °C. Pada suhu tubuh kita, gerbang bergerak jauh lebih cepat dan denyutnya lebih singkat. Model ini menghitung satu potong membran saja, jadi perambatannya tidak tampak. Saluran sungguhan membuka dan menutup secara acak satu per satu; persamaan ini menghitung rata-rata dari banyak saluran.',
      ],
    },
  ],
  tryThis: [
    'Dengan satu rangsang, cari arus terkecil di penggeser yang menghasilkan denyut.',
    'Pilih "Dua kali" pada 10 µA/cm². Berapa jarak terkecil yang menghasilkan dua denyut? Ulangi pada 30 µA/cm².',
    'Pilih "Terus-menerus", lalu bandingkan 5 dan 6 µA/cm². Apa yang berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'neuron',
  title: 'Listrik pada Sel Saraf',
  summary: 'Ikuti denyut listrik dari kaki ke otak, hitung tegangan istirahat dari konsentrasi ion, lalu jalankan persamaan Hodgkin–Huxley dan lihat gerbang salurannya membuka.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
