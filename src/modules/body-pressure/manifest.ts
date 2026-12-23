import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-body-pressure-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/blood'),
  sliders: [
    range('height', 'Tinggi badan', 'cm', 120, 190, 1, 170),
    range('point', 'Letak titik ukur dari telapak kaki', '% tinggi badan', 0, 100, 1, 0),
    {
      id: 'posture',
      label: 'Posisi',
      kind: 'choice',
      options: [
        { value: 'stand', label: 'Berdiri' },
        { value: 'lie', label: 'Berbaring' },
      ],
      default: 'stand',
    },
  ],
  lesson: [
    {
      heading: 'Darah juga punya berat',
      body: [
        'Makin dalam kamu menyelam, makin besar tekanan airnya. Hal yang sama terjadi di pembuluh darah: darah di kaki memikul berat darah di atasnya.',
        'Tekan Mulai untuk menggeser titik ukur dari telapak kaki sampai kepala.',
      ],
    },
    {
      heading: 'Rumusnya sama dengan zat cair diam',
      body: [
        'Jantung memberi tekanan awal. Di bawah jantung tekanannya bertambah, di atas jantung berkurang. Pada rumus ini, h adalah tinggi titik di atas jantung; h negatif untuk titik di bawahnya.',
      ],
      formulas: ['p = p<sub>jantung</sub> − ρ g h'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Orang setinggi 170 cm berdiri. Jantungnya kira-kira 122 cm dari lantai, dan tekanan rata-rata di sana 93 mmHg (contoh dari 120/80 mmHg). Massa jenis darah 1.060 kg/m³.',
      ],
      steps: [
        { text: 'Tambahan di telapak kaki:', formula: '1.060 × 9,81 × 1,224 = 12.730 Pa' },
        { text: 'Ubah ke mmHg:', formula: '12.730 / 133,3 = 95 mmHg' },
        { text: 'Tekanan di kaki:', formula: '93 + 95 = 189 mmHg (dari angka sebelum dibulatkan)' },
      ],
    },
    {
      heading: 'Berdiri dan berbaring',
      body: [
        'Saat berbaring, seluruh tubuh hampir setinggi jantung, jadi tekanannya hampir sama. Itu sebabnya tekanan darah biasa diukur di lengan atas, yang setinggi jantung.',
        'Jerapah punya masalah yang lebih besar: kepalanya jauh di atas jantung, jadi jantungnya harus memompa dengan tekanan tinggi.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Simulasi ini menunjukkan pengaruh berat darah saja. Angkanya contoh, bukan patokan sehat atau sakit. Untuk pertanyaan kesehatan, tanyakan kepada dokter atau tenaga kesehatan.',
      ],
    },
  ],
  tryThis: [
    'Berapa tekanan di kepala (100%) saat berdiri? Mengapa lebih kecil daripada di jantung?',
    'Ubah posisi menjadi berbaring. Apa yang terjadi pada garis di grafik?',
    'Bandingkan tekanan di kaki orang setinggi 120 cm dan 190 cm.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/vessel'),
  sliders: [
    range('radius', 'Jari-jari pembuluh', 'mm', 0.4, 1, 0.05, 0.7),
    range('drop', 'Beda tekanan kedua ujung', 'mmHg', 0.5, 3, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Mengalir karena beda tekanan',
      body: [
        'Darah mengalir dari tekanan besar ke tekanan kecil. Cairan kental menempel di dinding, jadi yang paling cepat adalah yang di tengah.',
        'Tekan Mulai untuk melihat sel darah mengalir.',
      ],
    },
    {
      heading: 'Hukum Hagen–Poiseuille',
      body: [
        'Untuk aliran tenang dalam pipa bulat yang panjang, debit sebanding dengan jari-jari pangkat empat.',
      ],
      formulas: ['Q = π Δp r<sup>4</sup> / (8 η L)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pembuluh 1 mm sepanjang 5 cm dengan beda tekanan 1 mmHg mengalirkan 18,0 mL tiap menit. Jari-jarinya menyempit menjadi 0,7 mm.',
      ],
      steps: [
        { text: 'Perbandingan debit:', formula: '0,7<sup>4</sup> = 0,24' },
        { text: 'Debit baru:', formula: '0,24 × 18,0 = 4,3 mL/menit' },
      ],
    },
    {
      heading: 'Penyempitan kecil, akibat besar',
      body: [
        'Jari-jari berkurang 30%, tetapi debit berkurang 76%. Untuk mengembalikan debitnya, beda tekanan harus menjadi sekitar 4 kali lipat. Tubuh memakai sifat ini: pembuluh kecil melebar atau menyempit sedikit untuk mengatur aliran darah.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Darah berisi sel, jadi kekentalannya berubah menurut laju aliran. Pembuluh juga lentur, dan aliran dari jantung berdenyut. Rumus ini memberi gambaran, bukan ukuran untuk menilai kesehatan.',
      ],
    },
  ],
  tryThis: [
    'Berapa jari-jari yang membuat debit tinggal separuhnya?',
    'Pada jari-jari 0,7 mm, naikkan beda tekanan sampai debitnya sekitar 13 mL/menit. Berapa beda tekanannya?',
    'Bandingkan kelajuan di tengah dengan kelajuan rata-rata. Berapa kali lebih besar?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tree'),
  sliders: [
    range('height', 'Tinggi pohon', 'm', 1, 100, 1, 30),
    range('radius', 'Jari-jari pembuluh kayu', 'μm', 20, 150, 5, 50),
    range('speed', 'Laju air di pembuluh', 'm/jam', 0, 15, 0.5, 5),
  ],
  lesson: [
    {
      heading: 'Tidak ada pompa di dalam pohon',
      body: [
        'Air naik dari akar ke daun melalui pembuluh kayu (xilem) yang sangat sempit. Pohon tertinggi mencapai sekitar 100 meter. Apa yang mengangkat airnya?',
        'Tekan Mulai untuk melihat air naik dan menguap di daun.',
      ],
    },
    {
      heading: 'Kapilaritas saja tidak cukup',
      body: [
        'Di pipa sempit, air naik sendiri karena tegangan permukaan. Untuk jari-jari 50 μm, naiknya hanya 0,30 m.',
      ],
      formulas: ['h = 2 γ / (ρ g r)'],
      steps: [
        { text: 'Untuk 50 μm:', formula: '2 × 0,0728 / (1.000 × 9,81 × 0,00005) = 0,30 m' },
      ],
    },
    {
      heading: 'Tarikan dari daun',
      body: [
        'Air menguap di daun lewat pori-pori yang jauh lebih sempit. Permukaan air di sana melengkung dan menarik kolom air di bawahnya. Molekul air saling mengikat kuat, jadi seluruh kolom ikut tertarik. Penjelasan ini disebut teori kohesi–tegangan.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pohon 30 m, jari-jari pembuluh 50 μm, laju air 5 m/jam, kekentalan air 0,001 Pa·s.',
      ],
      steps: [
        { text: 'Menahan berat air:', formula: 'ρ g h = 1.000 × 9,81 × 30 = 294 kPa' },
        { text: 'Melawan gesekan:', formula: '8 η h v / r<sup>2</sup> = 133 kPa' },
        { text: 'Jumlahnya:', formula: '294 + 133 = 428 kPa (dari angka sebelum dibulatkan)' },
        { text: 'Pori daun paling lebar:', formula: '2 γ / Δp = 341 nm' },
      ],
    },
    {
      heading: 'Air dalam keadaan tertarik',
      body: [
        'Tarikan 428 kPa lebih besar daripada tekanan udara, sekitar 101 kPa, jadi tekanan air di puncak menjadi negatif: air ditarik, bukan ditekan. Bila ada gelembung, kolomnya bisa putus. Pembuluh yang sempit membantu mencegahnya, tetapi gesekannya lebih besar.',
      ],
    },
  ],
  tryThis: [
    'Pada malam hari penguapan berhenti. Setel laju air ke 0. Berapa tarikan yang masih diperlukan?',
    'Kecilkan jari-jari pembuluh ke 20 μm. Berapa kali gesekannya bertambah?',
    'Mengapa pompa isap di permukaan tanah tidak bisa mengangkat air lebih dari sekitar 10 m, sedangkan pohon bisa?',
  ],
};

const manifest: ModuleManifest = {
  id: 'body-pressure',
  title: 'Tekanan pada Tubuh dan Tumbuhan',
  summary: 'Ukur tekanan darah dari kaki sampai kepala, sempitkan pembuluh darah, dan cari tahu bagaimana air naik ke puncak pohon.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
