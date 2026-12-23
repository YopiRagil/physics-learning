import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-units-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/steps'),
  sliders: [
    {
      id: 'kind',
      label: 'Besaran',
      kind: 'choice',
      options: [
        { value: 'length', label: 'Panjang' },
        { value: 'area', label: 'Luas' },
        { value: 'volume', label: 'Volume' },
      ],
      default: 'volume',
    },
    {
      id: 'pair',
      label: 'Satuan besar',
      kind: 'choice',
      options: [
        { value: 'km', label: 'km' },
        { value: 'hm', label: 'hm' },
        { value: 'dam', label: 'dam' },
        { value: 'm', label: 'm' },
        { value: 'dm', label: 'dm' },
        { value: 'cm', label: 'cm' },
      ],
      default: 'dm',
    },
    range('amount', 'Banyaknya', 'satuan besar', 0.5, 10, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Besaran punya nilai dan satuan',
      body: [
        'Besaran adalah sesuatu yang bisa diukur, misalnya panjang dan waktu. Hasilnya ditulis dengan angka dan satuan. "Panjang meja 2" belum berarti apa-apa; "2 meter" baru jelas.',
        'Tekan Mulai untuk mengisi satu satuan besar dengan satuan kecil.',
      ],
    },
    {
      heading: 'Tujuh besaran pokok',
      body: [
        'Sistem Internasional (SI) memakai tujuh besaran pokok: panjang (meter), massa (kilogram), waktu (sekon), kuat arus (ampere), suhu (kelvin), jumlah zat (mol), dan intensitas cahaya (kandela).',
        'Besaran lain dibentuk dari ketujuhnya dan disebut besaran turunan. Luas berasal dari panjang × panjang, dan kelajuan berasal dari panjang / waktu.',
      ],
    },
    {
      heading: 'Tangga satuan',
      body: [
        'Tiap turun satu anak tangga, satuan panjang menjadi 10 kali lebih kecil. Untuk luas, tiap sisi mendapat 10 bagian, jadi 10 × 10 = 100. Untuk volume 10 × 10 × 10 = 1.000.',
      ],
      formulas: ['1 dm = 10 cm', '1 dm<sup>2</sup> = 100 cm<sup>2</sup>', '1 dm<sup>3</sup> = 1.000 cm<sup>3</sup>'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Sebuah kotak berisi 2 dm³ air.',
      ],
      steps: [
        { text: 'Dalam cm³:', formula: '2 × 1.000 = 2.000 cm<sup>3</sup>' },
        { text: 'Dalam liter:', formula: '1 dm<sup>3</sup> = 1 liter, jadi 2 liter' },
        { text: 'Dalam m³:', formula: '2 / 1.000 = 0,002 m<sup>3</sup>' },
      ],
    },
  ],
  tryThis: [
    'Berapa cm² dalam 3 dm²? Tebak dahulu, lalu periksa.',
    'Pilih volume dan satuan m. Berapa liter air dalam 1 m³?',
    'Mengapa 1 km² bukan 1.000 m²? Pakai tangga satuan untuk menjelaskannya.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/speed'),
  sliders: [
    range('speed', 'Kelajuan', 'km/jam', 10, 110, 1, 72),
    range('minutes', 'Lama perjalanan', 'menit', 1, 60, 1, 5),
  ],
  lesson: [
    {
      heading: 'Satu kelajuan, dua satuan',
      body: [
        'Kelajuan 72 km/jam dan 20 m/s adalah kelajuan yang sama. Angkanya berbeda karena satuannya berbeda.',
        'Tekan Mulai. Mobil menjatuhkan satu bendera tiap detik, jadi jarak antarbendera menunjukkan kelajuannya dalam m/s.',
      ],
    },
    {
      heading: 'Mengubah km/jam menjadi m/s',
      body: [
        'Ganti kilometer dengan 1.000 meter dan jam dengan 3.600 sekon.',
      ],
      formulas: ['1 km/jam = 1.000 m / 3.600 s', 'v (m/s) = v (km/jam) / 3,6'],
      steps: [
        { text: '72 km/jam:', formula: '72 × 1.000 / 3.600 = 20 m/s' },
        { text: 'Sebaliknya, 10 m/s:', formula: '10 × 3,6 = 36 km/jam' },
      ],
    },
    {
      heading: 'Samakan satuan sebelum menghitung',
      body: [
        'Kesalahan yang sering terjadi adalah mengalikan km/jam dengan menit. Ubah dahulu salah satunya.',
      ],
      steps: [
        { text: 'Lama 5 menit:', formula: '5 × 60 = 300 s' },
        { text: 'Jarak pada 20 m/s:', formula: '20 × 300 = 6.000 m = 6 km' },
        { text: 'Hasil yang salah:', formula: '72 × 5 = 360, tetapi satuannya km · menit / jam' },
      ],
    },
    {
      heading: 'Satuan ikut dihitung',
      body: [
        'Satuan bisa dikalikan dan dicoret seperti angka. Pada (m / s) × s, sekonnya habis dan tersisa meter. Bila satuan akhirnya tidak cocok dengan yang dicari, pasti ada langkah yang keliru.',
      ],
    },
  ],
  tryThis: [
    'Berapa m/s kelajuan 54 km/jam? Hitung dahulu, lalu periksa dengan simulasi.',
    'Cari kelajuan yang membuat jarak antarbendera 10 m.',
    'Pada 60 km/jam, berapa kilometer yang ditempuh tiap menit? Mengapa angkanya mudah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dimension'),
  sliders: [
    {
      id: 'a',
      label: 'Pangkat panjang tali l',
      kind: 'choice',
      options: [
        { value: '0', label: '0' },
        { value: '0.5', label: '½' },
        { value: '1', label: '1' },
      ],
      default: '1',
    },
    {
      id: 'b',
      label: 'Pangkat gravitasi g',
      kind: 'choice',
      options: [
        { value: '-1', label: '−1' },
        { value: '-0.5', label: '−½' },
        { value: '0', label: '0' },
        { value: '0.5', label: '½' },
      ],
      default: '0',
    },
    range('length', 'Panjang tali', 'm', 0.25, 2, 0.05, 2),
    {
      id: 'place',
      label: 'Tempat',
      kind: 'choice',
      options: [
        { value: 'earth', label: 'Bumi' },
        { value: 'moon', label: 'Bulan' },
      ],
      default: 'earth',
    },
  ],
  lesson: [
    {
      heading: 'Menebak rumus dari satuan',
      body: [
        'Periode bandul mungkin bergantung pada panjang tali l, gravitasi g, dan massa m. Tanpa percobaan pun kita bisa menyaring rumusnya: ruas kiri bersatuan sekon, jadi ruas kanan juga harus sekon.',
        'Pilih pangkat l dan g, lalu tekan Mulai. Bandul merah muda berayun menurut tebakanmu, dan bandul hijau berayun menurut rumus sebenarnya.',
      ],
    },
    {
      heading: 'Mencocokkan pangkat',
      body: [
        'Satuan l adalah m, dan satuan g adalah m/s². Massa bersatuan kg, sedangkan tidak ada besaran lain yang bisa menghapus kg, jadi massa tidak mungkin ikut.',
      ],
      formulas: ['T = C l<sup>a</sup> g<sup>b</sup>'],
      steps: [
        { text: 'Satuan ruas kanan:', formula: 'm<sup>a + b</sup> s<sup>−2b</sup>' },
        { text: 'Meter harus hilang:', formula: 'a + b = 0' },
        { text: 'Sekon harus berpangkat satu:', formula: '−2b = 1, jadi b = −½' },
        { text: 'Maka:', formula: 'a = ½, sehingga T = C √(l / g)' },
      ],
    },
    {
      heading: 'Yang tidak bisa ditentukan',
      body: [
        'Analisis satuan tidak memberi nilai tetapan C karena C tidak bersatuan. Untuk ayunan kecil, hukum Newton memberi C = 2π. Tebakan di simulasi memakai C yang dicocokkan untuk tali 1 m di Bumi.',
      ],
    },
    {
      heading: 'Cocok sekali belum berarti benar',
      body: [
        'Tebakan T = C l tepat untuk tali 1 m di Bumi. Untuk tali 2 m, tebakan itu memberi 4,01 s, padahal yang benar 2,84 s.',
        'Tebakan T = C √l lolos untuk semua panjang tali di Bumi, tetapi gagal di Bulan: untuk tali 1 m, tebakannya 2,01 s dan yang benar 4,94 s. Satuannya memang bukan sekon.',
        'Sebaliknya, rumus yang satuannya benar masih harus diuji. Satuan yang cocok adalah syarat, bukan bukti.',
      ],
    },
  ],
  tryThis: [
    'Cari pasangan pangkat yang membuat kedua bandul selalu berayun bersama.',
    'Pilih pangkat ½ dan 0 di Bumi. Apakah tebakannya tampak benar? Lalu pindah ke Bulan.',
    'Satuan energi adalah kg · m²/s². Manakah yang mungkin menjadi rumus energi: m v, m v², atau m² v?',
  ],
};

const manifest: ModuleManifest = {
  id: 'units',
  title: 'Besaran dan Satuan',
  summary: 'Isi satu meter kubik dengan kubus kecil, ubah km/jam menjadi m/s, dan uji rumus hanya dengan melihat satuannya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
