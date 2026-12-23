import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-ferromagnet-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/domains'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan batang',
      kind: 'choice',
      options: [
        { value: 'iron', label: 'Besi lunak' },
        { value: 'steel', label: 'Baja keras' },
      ],
      default: 'steel',
    },
    range('field', 'Medan kumparan terbesar (H)', 'kA/m', 1, 20, 1, 20),
  ],
  lesson: [
    {
      heading: 'Besi penuh dengan magnet kecil',
      body: [
        'Tiap atom besi adalah magnet kecil. Atom yang bertetangga menyearahkan diri dan membentuk daerah yang disebut domain. Pada besi biasa, arah tiap domain berbeda-beda, sehingga dari luar tidak terasa sebagai magnet.',
      ],
    },
    {
      heading: 'Menyearahkan domain',
      body: [
        'Arus di kumparan membuat medan magnet. Domain yang searah medan membesar dan yang lain berbalik. Bila semuanya sudah searah, batang menjadi jenuh: medan yang lebih kuat hampir tidak menambah apa pun.',
        'Tekan Mulai: arus dinaikkan, ditahan, lalu dimatikan.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Baja keras setelah medan 20 kA/m. Kemagnetan jenuhnya 1,8 T.',
      ],
      formulas: ['J = J<sub>jenuh</sub> × bagian searah'],
      steps: [
        { text: 'Saat medan penuh, hampir 100% searah:', formula: 'J = 1,8 × 1,00 = 1,80 T' },
        { text: 'Setelah arus mati, tersisa 76%:', formula: 'J = 1,8 × 0,76 = 1,37 T' },
      ],
    },
    {
      heading: 'Magnet sementara dan magnet tetap',
      body: [
        'Domain besi lunak mudah berbalik, jadi kemagnetannya hampir hilang saat arus mati. Ini cocok untuk elektromagnet pengangkat besi tua. Domain baja keras tersangkut, sehingga batangnya tetap menjadi magnet.',
      ],
    },
  ],
  tryThis: [
    'Ganti baja dengan besi lunak. Berapa persen kemagnetannya yang tersisa?',
    'Pada baja, turunkan medan ke 5 kA/m. Mengapa magnet yang dihasilkan lemah?',
    'Mengapa magnet bisa melemah bila sering dijatuhkan atau dipukul?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/loop'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan',
      kind: 'choice',
      options: [
        { value: 'silicon', label: 'Baja silikon' },
        { value: 'alnico', label: 'Alnico' },
        { value: 'neodymium', label: 'Neodimium' },
      ],
      default: 'silicon',
    },
    range('peak', 'Medan terbesar (kali koersivitas)', '×', 0.5, 4, 0.5, 3),
    range('frequency', 'Frekuensi arus (f)', 'Hz', 10, 400, 10, 50),
  ],
  lesson: [
    {
      heading: 'Kemagnetan yang selalu terlambat',
      body: [
        'Bila medan kumparan dibalik terus-menerus, kemagnetan tidak kembali lewat jalan yang sama. Grafiknya membentuk lingkar yang disebut histeresis.',
        'Tekan Mulai dan ikuti titik putih mengelilingi lingkar.',
      ],
    },
    {
      heading: 'Dua angka penting',
      body: [
        'Kemagnetan yang tersisa saat medan nol disebut remanensi. Medan berlawanan yang dibutuhkan untuk menghapusnya disebut koersivitas. Lebar lingkar adalah dua kali koersivitas.',
      ],
    },
    {
      heading: 'Luas lingkar adalah panas',
      body: [
        'Membalik domain membutuhkan kerja melawan pengait di dalam bahan. Kerja itu menjadi panas. Besarnya tiap putaran sama dengan luas lingkar, jadi dayanya sebanding dengan frekuensi.',
      ],
      formulas: ['P = luas lingkar × f / ρ'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Baja silikon dengan medan tiga kali koersivitas, pada 50 Hz.',
      ],
      steps: [
        { text: 'Energi tiap putaran:', formula: '342,6 J/m³' },
        { text: 'Dibagi kerapatan 7.650 kg/m³:', formula: '0,045 J/kg' },
        { text: 'Kali 50 putaran tiap detik:', formula: '2,2 W/kg' },
      ],
    },
    {
      heading: 'Memilih bahan',
      body: [
        'Inti transformator berbalik 100 kali tiap detik, jadi butuh lingkar yang kurus. Magnet tetap butuh lingkar yang gemuk supaya tidak mudah terhapus.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan koersivitas neodimium dan baja silikon. Berapa kali lipat bedanya?',
    'Naikkan frekuensi dari 50 Hz ke 400 Hz. Berapa kali panasnya bertambah?',
    'Turunkan medan terbesar menjadi 0,5 kali koersivitas. Mengapa lingkarnya hampir hilang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/curie'),
  sliders: [
    {
      id: 'metal',
      label: 'Logam',
      kind: 'choice',
      options: [
        { value: 'iron', label: 'Besi' },
        { value: 'nickel', label: 'Nikel' },
        { value: 'cobalt', label: 'Kobalt' },
        { value: 'gadolinium', label: 'Gadolinium' },
      ],
      default: 'iron',
    },
    range('temperature', 'Suhu (T)', 'K', 50, 1500, 10, 800),
  ],
  lesson: [
    {
      heading: 'Keteraturan melawan panas',
      body: [
        'Magnet atom yang bertetangga saling menyearahkan. Panas mengguncangnya ke segala arah. Pada suhu Curie, guncangan itu menang dan kemagnetan dalam domain hilang.',
        'Tekan Mulai untuk memanaskan logam dari 50 K.',
      ],
    },
    {
      heading: 'Model medan rata-rata',
      body: [
        'Anggap tiap magnet atom merasakan rata-rata semua yang lain. Makin teratur kisinya, makin kuat dorongan untuk tetap teratur. Hasilnya persamaan yang memuat m di kedua sisi.',
      ],
      formulas: ['m = tanh(m T<sub>C</sub> / T)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Besi (T_{C} = 1.043 K) pada 800 K. Persamaannya diselesaikan dengan menebak berulang.',
      ],
      steps: [
        { text: 'Perbandingan suhunya:', formula: '1.043 / 800 = 1,30' },
        { text: 'Mulai dari m = 1:', formula: 'tanh(1,30) = 0,86' },
        { text: 'Masukkan lagi:', formula: 'tanh(1,30 × 0,86) = 0,81' },
        { text: 'Setelah banyak pengulangan:', formula: 'm = 0,75' },
      ],
    },
    {
      heading: 'Mengapa hilangnya mendadak?',
      body: [
        'Bila m mengecil, dorongan untuk teratur ikut mengecil, sehingga penurunannya makin cepat di dekat suhu Curie. Di atasnya, satu-satunya penyelesaian adalah m = 0. Bahan masih tertarik magnet, tetapi sangat lemah.',
      ],
      formulas: ['di atas T<sub>C</sub>: χ = C / (T − T<sub>C</sub>)'],
    },
  ],
  tryThis: [
    'Gadolinium punya suhu Curie 20 °C. Apa yang terjadi bila dipegang di ruang ber-AC, lalu dibawa keluar pada 30 °C?',
    'Pada berapa kelvin kemagnetan nikel tinggal sekitar separuh?',
    'Mengapa magnet neodimium tidak boleh dipakai di dekat mesin yang sangat panas?',
  ],
};


const manifest: ModuleManifest = {
  id: 'ferromagnet',
  title: 'Bahan Magnet dan Histeresis',
  summary: 'Searahkan domain di dalam besi dan baja, ikuti lingkar histeresisnya, lalu panaskan sampai kemagnetannya hilang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
