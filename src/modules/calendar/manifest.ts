import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-calendar-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/leap'),
  sliders: [
    {
      id: 'rule',
      label: 'Aturan kabisat',
      kind: 'choice',
      options: [
        { value: 'none', label: 'Tanpa kabisat' },
        { value: 'julian', label: 'Tiap 4 tahun' },
        { value: 'gregorian', label: 'Aturan sekarang' },
      ],
      default: 'none',
    },
    range('years', 'Lama', 'tahun', 4, 1000, 4, 100),
  ],
  lesson: [
    {
      heading: 'Setahun tidak bulat',
      body: [
        'Bumi kembali ke musim yang sama setelah 365,2422 hari. Kalender hanya bisa memakai hari yang utuh. Sisanya, hampir seperempat hari, harus diurus dengan cara lain.',
        'Tekan Mulai untuk melihat tempat Bumi pada setiap 1 Januari.',
      ],
    },
    {
      heading: 'Tanpa kabisat',
      body: [
        'Bila setiap tahun 365 hari, tanggal datang terlalu awal, sedikit demi sedikit.',
      ],
      steps: [
        { text: 'Setiap tahun:', formula: '0,2422 hari' },
        { text: 'Setelah 100 tahun:', formula: '24 hari' },
        { text: 'Setelah 750 tahun:', formula: 'sekitar 182 hari, musimnya terbalik' },
      ],
    },
    {
      heading: 'Kabisat tiap empat tahun',
      body: [
        'Kalender Julius menambah satu hari setiap empat tahun. Rata-ratanya 365,25 hari, sedikit terlalu panjang. Tanggalnya terlambat satu hari setiap 128 tahun.',
      ],
    },
    {
      heading: 'Aturan sekarang',
      body: [
        'Pada 1582, kalender Gregorius melompati 10 hari untuk memperbaiki kesalahan yang sudah menumpuk. Aturannya juga diperketat: tahun abad hanya kabisat bila habis dibagi 400. Jadi 2000 kabisat, tetapi 1900 dan 2100 tidak.',
      ],
      formulas: ['365 + 1/4 − 1/100 + 1/400 = 365,2425 hari'],
    },
    {
      heading: 'Seberapa tepat?',
      body: [
        'Selisihnya tinggal 0,0003 hari tiap tahun, atau satu hari dalam sekitar 3.200 tahun.',
      ],
    },
  ],
  tryThis: [
    'Pilih Tanpa kabisat. Setelah berapa tahun 1 Januari bergeser sebulan?',
    'Pilih Tiap 4 tahun selama 1.000 tahun. Berapa hari meleset, dan ke arah mana?',
    'Apakah tahun 2400 kabisat? Bagaimana dengan 2300?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/hijri'),
  sliders: [
    {
      id: 'feast',
      label: 'Tanggal Hijriah',
      kind: 'choice',
      options: [
        { value: 'muharram', label: '1 Muharam' },
        { value: 'ramadan', label: '1 Ramadan' },
        { value: 'shawwal', label: '1 Syawal' },
        { value: 'adha', label: '10 Zulhijah' },
      ],
      default: 'ramadan',
    },
    range('year', 'Tahun pertama', 'H', 1440, 1480, 1, 1447),
  ],
  lesson: [
    {
      heading: 'Kalender yang mengikuti Bulan',
      body: [
        'Kalender Hijriah memakai Bulan. Satu bulan berlangsung dari Bulan baru ke Bulan baru berikutnya, rata-rata 29,53 hari. Karena itu panjang bulannya 29 atau 30 hari.',
        'Tekan Mulai untuk melihat tanggal yang sama selama 33 tahun Hijriah.',
      ],
    },
    {
      heading: 'Sebelas hari lebih pendek',
      body: [
        'Dua belas bulan Hijriah lebih pendek daripada setahun Masehi.',
      ],
      steps: [
        { text: 'Dua belas bulan:', formula: '12 × 29,5306 = 354,37 hari' },
        { text: 'Selisihnya:', formula: '365,24 − 354,37 = 10,88 hari' },
      ],
    },
    {
      heading: 'Berkeliling semua musim',
      body: [
        'Karena maju sekitar 11 hari tiap tahun, Ramadan berpindah ke semua bulan Masehi. Setelah sekitar 33,6 tahun Masehi, Ramadan kembali ke musim yang sama. Kadang satu tahun Masehi berisi dua kali awal Ramadan, misalnya sekitar 2030.',
      ],
    },
    {
      heading: 'Kabisat juga ada',
      body: [
        'Dua belas bulan bukan 354 hari tepat, tetapi 354,37. Kalender tabular menambah 11 hari dalam 30 tahun.',
      ],
      formulas: ['354 + 11/30 = 354,3667 hari'],
    },
    {
      heading: 'Hitungan dan penetapan',
      body: [
        'Tanggal di sini memakai hitungan rata-rata. Awal bulan yang resmi di Indonesia ditetapkan pemerintah lewat sidang isbat, yang memakai hisab dan rukyat. Hasilnya bisa berbeda satu sampai dua hari.',
      ],
    },
  ],
  tryThis: [
    'Pada tahun Hijriah berapa 1 Ramadan jatuh paling dekat dengan 1 Januari?',
    'Pilih 1 Muharam. Apakah pergeserannya sama?',
    'Seseorang berumur 33 tahun Masehi. Kira-kira berapa umurnya dalam tahun Hijriah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cycle'),
  sliders: [
    range('years', 'Panjang daur', 'tahun', 1, 30, 1, 19),
  ],
  lesson: [
    {
      heading: 'Mempertemukan Bulan dan Matahari',
      body: [
        'Kalender Tionghoa, Ibrani, dan beberapa kalender lain memakai bulan yang mengikuti Bulan, tetapi tahunnya tetap mengikuti musim. Caranya dengan menyisipkan bulan ke-13 pada tahun tertentu.',
        'Tekan Mulai untuk melihat fase Bulan pada tanggal yang sama tiap tahun.',
      ],
    },
    {
      heading: 'Mencari daur yang pas',
      body: [
        'Kita mencari jumlah tahun yang hampir sama dengan jumlah bulan yang utuh. Dalam setahun ada 12,3683 bulan, jadi satu tahun saja tidak cukup.',
      ],
      steps: [
        { text: '8 tahun = 99 bulan:', formula: 'meleset 1,59 hari' },
        { text: '11 tahun = 136 bulan:', formula: 'meleset 1,50 hari' },
        { text: '19 tahun = 235 bulan:', formula: 'meleset 0,09 hari' },
      ],
    },
    {
      heading: 'Daur Meton',
      body: [
        'Daur 19 tahun dikenal sejak zaman Yunani kuno dan Babilonia. Selisihnya hanya sekitar 2 jam, jadi fase Bulan pada hari ulang tahunmu yang ke-19 hampir sama dengan saat kamu lahir.',
      ],
      formulas: ['235 × 29,53059 = 6.939,69 hari', '19 × 365,24219 = 6.939,60 hari'],
    },
    {
      heading: 'Tujuh bulan sisipan',
      body: [
        'Sembilan belas tahun berisi 19 × 12 = 228 bulan biasa. Supaya menjadi 235, perlu 7 bulan sisipan. Jadi 12 tahun berisi 12 bulan, dan 7 tahun berisi 13 bulan.',
      ],
    },
    {
      heading: 'Pecahan berantai',
      body: [
        'Pecahan yang baik ditemukan dengan pecahan berantai dari 12,3683. Tiap langkah memberi pendekatan yang lebih baik: 12/1, 25/2, 37/3, 99/8, 136/11, lalu 235/19.',
      ],
    },
  ],
  tryThis: [
    'Coba 3 tahun, lalu 6 tahun. Mengapa selisihnya menjadi dua kali?',
    'Daur mana yang lebih baik daripada 8 tahun, tetapi lebih pendek daripada 19 tahun?',
    'Coba 30 tahun. Dari dua daur mana 30 tahun tersusun?',
  ],
};

const manifest: ModuleManifest = {
  id: 'calendar',
  title: 'Kalender: Matahari dan Bulan',
  summary: 'Cari tahu mengapa ada tahun kabisat, mengapa Ramadan maju tiap tahun, dan mengapa 19 tahun itu istimewa.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
