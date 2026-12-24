import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-fuel-cell-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cell'),
  sliders: [
    range('flow', 'Aliran hidrogen', 'mL/menit', 2, 20, 2, 10),
    {
      id: 'state',
      label: 'Keadaan',
      kind: 'choice',
      options: [
        { value: 'run', label: 'Terhubung' },
        { value: 'closed', label: 'Udara ditutup' },
        { value: 'cut', label: 'Kabel diputus' },
      ],
      default: 'run',
    },
  ],
  lesson: [
    {
      heading: 'Listrik tanpa api',
      body: [
        'Hidrogen bisa dibakar dengan oksigen. Hasilnya air dan panas. Sel bahan bakar mempertemukan kedua gas itu tanpa api, sehingga sebagian energinya langsung menjadi listrik.',
        'Tekan Mulai untuk mengikuti molekulnya.',
      ],
      formulas: ['2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O'],
    },
    {
      heading: 'Berpisah, lalu bertemu lagi',
      body: [
        'Di pelat kiri, setiap molekul hidrogen terurai menjadi dua proton dan dua elektron. Di tengah ada membran, yaitu lapisan tipis yang hanya melewatkan proton. Elektron harus memutar lewat kabel, dan di situlah lampu dipasang.',
        'Di pelat kanan, proton dan elektron bertemu oksigen dari udara dan menjadi air.',
      ],
    },
    {
      heading: 'Pelat yang membantu',
      body: [
        'Kedua pelat dilapisi sedikit platina. Platina mempercepat reaksi tanpa ikut habis. Bahan seperti ini disebut katalis. Harganya mahal, jadi para peneliti berusaha memakai sesedikit mungkin.',
      ],
    },
    {
      heading: 'Semuanya harus lengkap',
      body: [
        'Bila kabelnya diputus, elektron tidak bisa lewat dan reaksinya berhenti. Bila udaranya ditutup, tidak ada oksigen yang menerima elektron. Karena itu hidrogen hanya terpakai saat listriknya dipakai.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Aliran 10 mL hidrogen tiap menit, bila semuanya terpakai:',
      ],
      steps: [
        { text: 'Arus:', formula: '1,31 A' },
        { text: 'Daya pada 0,7 V:', formula: '0,7 × 1,31 = 0,92 W' },
        { text: 'Air yang terbentuk tiap jam:', formula: '0,44 g' },
      ],
    },
    {
      heading: 'Bedanya dengan baterai',
      body: [
        'Bahan di dalam baterai lama-lama habis, lalu baterainya harus diisi atau diganti. Sel bahan bakar terus bekerja selama gasnya dialirkan. William Grove membuat sel pertama sekitar tahun 1838, dan sejak 1960-an sel seperti ini memberi listrik di pesawat antariksa.',
      ],
    },
    {
      heading: 'Hati-hati dengan hidrogen',
      body: [
        'Hidrogen mudah terbakar: campuran dengan udara sudah bisa menyala mulai kadar 4%, bahkan oleh percikan yang sangat kecil. Jangan membuat atau menyimpannya sendiri di rumah.',
      ],
    },
  ],
  tryThis: [
    'Naikkan aliran hidrogen dari 10 menjadi 20 mL/menit. Menjadi berapa kali arus dan air yang terbentuk?',
    'Tekan Mulai, lalu bandingkan ketiga batang. Mengapa oksigen yang terpakai hanya separuh hidrogen?',
    'Pilih "Kabel diputus". Mengapa hidrogennya tidak ikut terpakai?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/stack'),
  sliders: [
    range('density', 'Rapat arus', 'A/cm²', 0, 1.5, 0.05, 0.6),
    range('cells', 'Banyak sel', '', 10, 400, 10, 100),
    {
      id: 'membrane',
      label: 'Membran',
      kind: 'choice',
      options: [
        { value: 'wet', label: 'Lembap' },
        { value: 'dry', label: 'Agak kering' },
      ],
      default: 'wet',
    },
    {
      id: 'air',
      label: 'Aliran udara',
      kind: 'choice',
      options: [
        { value: 'good', label: 'Cukup' },
        { value: 'poor', label: 'Kurang' },
      ],
      default: 'good',
    },
  ],
  lesson: [
    {
      heading: 'Tegangan paling tinggi',
      body: [
        'Energi yang bisa menjadi listrik dari satu mol hidrogen adalah 237 kJ. Setiap molekul memberi dua elektron, jadi tegangan paling tingginya bisa dihitung.',
        'Tekan Mulai untuk mengalirkan gas dan arusnya.',
      ],
      formulas: ['E = ΔG / (2F)'],
      steps: [
        { text: 'Pada 25 °C:', formula: '237.130 / (2 × 96.485) = 1,23 V' },
        { text: 'Pada 80 °C, suhu kerja sel ini:', formula: '1,18 V' },
      ],
    },
    {
      heading: 'Tiga kerugian',
      body: [
        'Saat arus diambil, tegangannya turun. Pertama, reaksi perlu dorongan untuk mulai, terutama di sisi oksigen. Kerugian ini langsung besar walaupun arusnya kecil. Kedua, membran menghambat proton, sebanding dengan arusnya. Ketiga, pada arus besar gas tidak sempat sampai ke katalis, sehingga tegangannya jatuh tajam.',
      ],
      formulas: ['V = E − A ln(j / j<sub>0</sub>) − j r − B ln[j<sub>maks</sub> / (j<sub>maks</sub> − j)]'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Rapat arus 0,6 A/cm², membran lembap, udara cukup:',
      ],
      steps: [
        { text: 'Tegangan satu sel:', formula: '1,18 − 0,44 − 0,07 − 0,02 = 0,65 V' },
        { text: 'Daya tiap cm²:', formula: '0,6 × 0,65 = 0,39 W' },
        { text: 'Efisiensi:', formula: '0,65 / 1,48 = 44%' },
      ],
    },
    {
      heading: 'Mengapa dibagi 1,48 V?',
      body: [
        'Seluruh energi reaksinya 286 kJ tiap mol, setara dengan 1,48 V. Selisihnya dari tegangan sel menjadi panas. Pada contoh ini panasnya 10 kW, lebih besar daripada listriknya. Mobil dan gedung harus membuang atau memakai panas ini.',
      ],
    },
    {
      heading: 'Ditumpuk agar kuat',
      body: [
        'Satu sel hanya memberi kurang dari 1 V. Karena itu banyak sel ditumpuk dan dihubungkan seri.',
      ],
      steps: [
        { text: '100 sel:', formula: '100 × 0,65 = 65 V' },
        { text: 'Arus pada luas 200 cm²:', formula: '0,6 × 200 = 120 A' },
        { text: 'Daya tumpukan:', formula: '65,2 V × 120 A = 7,8 kW' },
      ],
    },
    {
      heading: 'Titik kerja terbaik',
      body: [
        'Daya terbesar tercapai di sekitar 1,33 A/cm², tetapi efisiensinya tinggal kira-kira 31%. Bila hemat lebih penting, sel dijalankan pada arus yang lebih kecil dan jumlah selnya ditambah. Jadi tidak ada satu titik yang terbaik untuk semua keperluan.',
      ],
    },
    {
      heading: 'Membran harus lembap',
      body: [
        'Proton bergerak di membran dengan bantuan air. Bila membran mengering, hambatannya naik. Bila airnya terlalu banyak, jalan gasnya tersumbat. Mengatur air adalah salah satu pekerjaan tersulit pada sel jenis ini.',
      ],
    },
  ],
  tryThis: [
    'Setel rapat arus 0. Mengapa tegangannya tidak sampai 1,18 V, dan mengapa dayanya nol?',
    'Pada 0,6 A/cm², ganti membran menjadi agak kering. Berapa daya tumpukan 100 sel sekarang?',
    'Pilih udara kurang, lalu naikkan rapat arus sampai 0,9 A/cm². Apa yang terjadi, dan mengapa mendadak?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chain'),
  sliders: [
    range('maker', 'Efisiensi elektrolisis', '%', 60, 90, 2, 74),
    range('bar', 'Tekanan tangki', 'bar', 50, 700, 50, 700),
    range('cell', 'Efisiensi sel bahan bakar', '%', 40, 80, 5, 50),
    range('battery', 'Efisiensi baterai bolak-balik', '%', 80, 98, 2, 90),
  ],
  lesson: [
    {
      heading: 'Hidrogen adalah pembawa energi',
      body: [
        'Hidrogen murni hampir tidak ditambang seperti batu bara; ia harus dibuat lebih dulu. Salah satu caranya elektrolisis: listrik memecah air menjadi hidrogen dan oksigen. Sel bahan bakar lalu membalik reaksi itu. Jadi hidrogen menyimpan energi, seperti baterai.',
        'Tekan Mulai untuk mengirim 100 kWh lewat kedua jalur.',
      ],
    },
    {
      heading: 'Batas dari termodinamika',
      body: [
        'Seluruh energi reaksinya ΔH = 286 kJ/mol, tetapi yang bisa menjadi kerja listrik pada 25 °C hanya ΔG = 237 kJ/mol. Sisanya, TΔS, harus dilepas sebagai panas karena dua gas berubah menjadi cairan yang lebih teratur.',
      ],
      formulas: ['ΔG = ΔH − TΔS', 'η<sub>maks</sub> = ΔG / ΔH = 83%'],
    },
    {
      heading: 'Bukan mesin kalor',
      body: [
        'Batas Carnot berlaku untuk mesin yang mengubah kalor menjadi kerja. Sel bahan bakar mengubah energi kimia langsung menjadi listrik, jadi batasnya berbeda. Tetapi sel bukan selalu pemenangnya: makin panas selnya, ΔG makin kecil, sedangkan batas Carnot naik.',
      ],
      steps: [
        { text: 'Carnot pada 600 K ke 298 K:', formula: '1 − 298 / 600 = 50%' },
        { text: 'Carnot pada 1.000 K ke 298 K:', formula: '1 − 298 / 1.000 = 70%' },
        { text: 'Sel nyata:', formula: 'sekitar 40–60%' },
      ],
    },
    {
      heading: 'Perjalanan 100 kWh',
      body: [
        'Setelan awal: elektrolisis 74%, tangki 700 bar, sel 50%.',
      ],
      steps: [
        { text: 'Untuk 1 kg hidrogen:', formula: '39,4 / 0,74 = 53,2 kWh, ditambah 4,8 kWh untuk menekan' },
        { text: 'Hidrogen yang didapat:', formula: '100 / 58,0 = 1,72 kg, berisi 67,9 kWh' },
        { text: 'Kembali menjadi listrik:', formula: '50% × 67,9 = 34 kWh' },
        { text: 'Lewat baterai 90%:', formula: '90 kWh' },
      ],
    },
    {
      heading: 'Mengapa harus ditekan?',
      body: [
        'Pada tekanan biasa, 1 kg hidrogen memenuhi sekitar 12.000 L. Pada 700 bar hanya sekitar 25 L. Kerapatannya tidak naik 700 kali, karena pada tekanan setinggi itu ukuran molekulnya sendiri mulai terasa.',
      ],
      formulas: ['W = [R T ln(p / p<sub>0</sub>) + b (p − p<sub>0</sub>)] / η'],
      steps: [
        { text: 'Sampai 350 bar:', formula: '23 kg/m³, 4,2 kWh tiap kg' },
        { text: 'Sampai 700 bar:', formula: '39 kg/m³, 4,8 kWh tiap kg' },
      ],
    },
    {
      heading: 'Lalu kapan hidrogen dipilih?',
      body: [
        'Dalam efisiensi, baterai unggul. Dalam berat, ceritanya berbeda. Satu kilogram hidrogen memuat 39,4 kWh, sedangkan satu kilogram baterai litium-ion paling banyak sekitar 0,35 kWh. Tangkinya memang berat: hidrogennya hanya sekitar 5,7% dari berat seluruhnya. Tetapi tangki yang lebih besar menambah simpanan tanpa menambah sel.',
        'Karena itu pilihannya bergantung pada keperluan: seberapa berat, seberapa lama disimpan, seberapa cepat diisi, dan dari mana hidrogennya. Sebagian besar hidrogen sekarang dibuat dari gas alam dengan cara yang melepaskan karbon dioksida.',
      ],
    },
  ],
  tryThis: [
    'Turunkan tekanan tangki dari 700 ke 50 bar. Berapa kWh yang dihemat, dan menjadi berapa besar tangkinya?',
    'Setel elektrolisis 90% dan sel bahan bakar 80%. Apakah jalur hidrogen mengalahkan baterai 80%?',
    'Mana yang lebih menaikkan hasil akhirnya: sel dari 50% ke 60%, atau tekanan dari 700 ke 350 bar?',
  ],
};

const manifest: ModuleManifest = {
  id: 'fuel-cell',
  title: 'Sel Bahan Bakar Hidrogen',
  summary: 'Pertemukan hidrogen dan oksigen lewat membran sampai lampu menyala, cari arus terbaik untuk tumpukan sel, lalu bandingkan penyimpanan lewat hidrogen dan baterai.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
