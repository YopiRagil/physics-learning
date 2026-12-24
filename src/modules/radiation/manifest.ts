import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-radiation-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/geiger'),
  sliders: [
    {
      id: 'ray',
      label: 'Jenis sinar',
      kind: 'choice',
      options: [
        { value: 'alpha', label: 'Alfa' },
        { value: 'beta', label: 'Beta' },
        { value: 'gamma', label: 'Gamma' },
      ],
      default: 'beta',
    },
    {
      id: 'shield',
      label: 'Penahan',
      kind: 'choice',
      options: [
        { value: 'none', label: 'Tidak ada' },
        { value: 'paper', label: 'Kertas' },
        { value: 'aluminium', label: 'Aluminium 3 mm' },
        { value: 'lead', label: 'Timbal 1 cm' },
      ],
      default: 'none',
    },
    range('distance', 'Jarak ke pencacah', 'cm', 1, 30, 1, 5),
  ],
  lesson: [
    {
      heading: 'Mendengar yang tidak terlihat',
      body: [
        'Radiasi tidak bisa dilihat atau dirasakan. Pencacah Geiger berisi gas dan kawat bertegangan ratusan volt. Bila partikel radiasi masuk, ia mengionkan gas dan memicu longsoran elektron. Setiap longsoran terdengar sebagai satu bunyi klik.',
        'Tekan Mulai untuk melihat sinarnya menuju tabung.',
      ],
    },
    {
      heading: 'Tiga jenis sinar',
      body: [
        'Alfa adalah inti helium: berat, bermuatan, dan tertahan selembar kertas atau beberapa sentimeter udara. Beta adalah elektron cepat, tertahan beberapa milimeter aluminium. Gamma adalah cahaya berenergi tinggi; timbal hanya mengurangi jumlahnya.',
      ],
    },
    {
      heading: 'Makin jauh, makin sedikit',
      body: [
        'Sinar menyebar ke segala arah. Pada jarak yang jauh, menggandakan jarak membuat cacahannya tinggal seperempat.',
      ],
      steps: [
        { text: 'Beta pada 5 cm:', formula: '166 cacahan per detik' },
        { text: 'Beta pada 10 cm:', formula: '45 cacahan per detik' },
      ],
    },
    {
      heading: 'Radiasi latar',
      body: [
        'Tanpa sumber pun pencacah tetap berbunyi sesekali. Penyebabnya batuan, udara, dan sinar kosmik. Ini disebut radiasi latar.',
      ],
    },
    {
      heading: 'Tidak semua terhitung',
      body: [
        'Gamma sering menembus tabung tanpa meninggalkan jejak, jadi hanya sekitar 1% yang tercacah. Setelah setiap klik, tabung juga perlu waktu sekitar 100 mikrodetik untuk siap lagi.',
      ],
      formulas: ['terbaca = N / (1 + N t<sub>mati</sub>)'],
    },
  ],
  tryThis: [
    'Pilih sinar alfa. Pada jarak berapa cacahannya tinggal radiasi latar?',
    'Pada jarak 5 cm, bandingkan kertas dan aluminium untuk sinar beta.',
    'Pilih gamma dan pasang timbal 1 cm. Mengapa cacahannya tidak nol?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dose'),
  sliders: [
    range('distance', 'Jarak dari sumber', 'm', 0.5, 10, 0.5, 2),
    range('minutes', 'Lama berada di sana', 'menit', 5, 480, 5, 60),
    range('lead', 'Tebal timbal', 'cm', 0, 5, 0.5, 0),
  ],
  lesson: [
    {
      heading: 'Dari sinar menjadi dosis',
      body: [
        'Dosis serap adalah energi radiasi yang diserap tiap kilogram, satuannya gray (Gy). Untuk memperkirakan pengaruhnya, dosis dikalikan faktor bobot sinarnya. Hasilnya dosis ekuivalen, satuannya sievert (Sv).',
        'Tekan Mulai untuk melihat sinar gamma menyebar.',
      ],
      formulas: ['H = w<sub>R</sub> × D'],
      steps: [
        { text: 'Gamma dan beta:', formula: 'w<sub>R</sub> = 1' },
        { text: 'Proton:', formula: 'w<sub>R</sub> = 2' },
        { text: 'Alfa:', formula: 'w<sub>R</sub> = 20' },
      ],
    },
    {
      heading: 'Tiga cara mengurangi dosis',
      body: [
        'Persingkat waktunya, perbesar jaraknya, dan pasang penahan. Ketiganya bisa dipakai bersama.',
      ],
      formulas: ['dosis = laju pada 1 m × t / r² × (½)<sup>x / HVL</sup>'],
      steps: [
        { text: 'Jarak 2 m, 60 menit, tanpa timbal:', formula: '100 / 4 × 1 = 25 µSv' },
        { text: 'Jarak 2 m, 30 menit, timbal 3 cm:', formula: '100 / 4 × 0,5 / 8 = 1,56 µSv' },
      ],
    },
    {
      heading: 'Tebal paruh',
      body: [
        'Tebal paruh (HVL) adalah tebal bahan yang menyisakan setengah sinarnya. Dua tebal paruh menyisakan seperempat, bukan nol. Nilainya bergantung pada bahan dan energi sinar.',
      ],
    },
    {
      heading: 'Hidup bersama radiasi alam',
      body: [
        'Rata-rata orang di dunia menerima sekitar 2,4 mSv per tahun dari alam, terbanyak dari gas radon yang terhirup. Satu rontgen dada sekitar 0,02 mSv. Batas yang dianjurkan untuk umum di luar radiasi alam dan medis adalah 1 mSv per tahun.',
      ],
    },
    {
      heading: 'Bukan alat ukur keselamatan',
      body: [
        'Angka di layar adalah contoh untuk belajar. Perlindungan radiasi yang sebenarnya diatur Badan Pengawas Tenaga Nuklir (Bapeten) dan dikerjakan petugas yang berizin. Pertanyaan tentang pemeriksaan medis sebaiknya dibicarakan dengan dokter.',
      ],
    },
  ],
  tryThis: [
    'Dari setelan awal, pindah dari 2 m ke 4 m. Berapa dosisnya?',
    'Berapa tebal timbal agar dosis pada 2 m selama 60 menit di bawah 1 µSv?',
    'Mana yang lebih mengurangi dosis: waktu setengahnya atau jarak dua kali?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/carbon'),
  sliders: [
    range('age', 'Umur asli', 'tahun', 500, 50000, 500, 17000),
    range('mixed', 'Karbon modern yang tercampur', '%', 0, 2, 0.1, 0),
    range('grams', 'Massa karbon sampel', 'g', 0.5, 5, 0.5, 1),
    range('hours', 'Lama mencacah', 'jam', 12, 96, 12, 24),
  ],
  lesson: [
    {
      heading: 'Jam di dalam tulang',
      body: [
        'Makhluk hidup terus mengambil karbon dari udara, termasuk sedikit karbon-14 yang radioaktif: sekitar 1,25 atom dari setiap 10<sup>12</sup> atom karbon. Setelah mati, pengambilan itu berhenti dan karbon-14-nya meluruh.',
        'Tekan Mulai untuk melihat atomnya meluruh satu per satu.',
      ],
    },
    {
      heading: 'Menghitung umur',
      body: [
        'Waktu paruh karbon-14 sekitar 5.730 tahun, jadi umur rata-rata atomnya 8.267 tahun.',
      ],
      formulas: ['t = 8.267 × ln(N<sub>0</sub> / N)'],
      steps: [
        { text: 'Tersisa setengah:', formula: '8.267 × 0,693 = 5.730 tahun' },
        { text: 'Tersisa 12,8%:', formula: '17.000 tahun' },
      ],
    },
    {
      heading: 'Berapa klik yang didapat?',
      body: [
        'Satu gram karbon modern hanya meluruh sekitar 14 kali per menit. Sampel berumur 17.000 tahun tinggal 1,8 kali per menit, jadi pencacahannya harus lama. Ketidakpastiannya mengecil dengan akar banyaknya cacahan.',
      ],
      formulas: ['ketidakpastian = 8.267 / √(banyak cacahan)'],
      steps: [
        { text: '1 g, 24 jam, 17.000 tahun:', formula: '2.655 cacahan, jadi ± 160 tahun' },
      ],
    },
    {
      heading: 'Musuh terbesar: karbon modern',
      body: [
        'Akar tanaman atau sentuhan tangan bisa menambah karbon baru. Pada sampel tua, sedikit saja sudah merusak hasilnya.',
      ],
      steps: [
        { text: '17.000 tahun, tercampur 1%:', formula: 'terukur sekitar 16.450 tahun' },
        { text: '34.000 tahun, tercampur 1%:', formula: 'terukur sekitar 30.100 tahun' },
      ],
    },
    {
      heading: 'Batas dan kalibrasi',
      body: [
        'Di atas sekitar 50.000 tahun sisa karbon-14 terlalu sedikit. Kadar di udara juga berubah dari masa ke masa, sehingga umur ini dikoreksi dengan cincin pohon dan catatan alam lain. Batuan dan fosil dinosaurus diukur dengan unsur lain yang waktu paruhnya jauh lebih panjang.',
      ],
    },
  ],
  tryThis: [
    'Setel umur 45.000 tahun dan campuran 1%. Berapa umur yang terukur?',
    'Pada sampel bersih 17.000 tahun, berapa jam agar ketidakpastiannya kira-kira setengahnya?',
    'Mengapa karbon-14 tidak bisa dipakai untuk tulang dinosaurus?',
  ],
};

const manifest: ModuleManifest = {
  id: 'radiation',
  title: 'Detektor Radiasi, Dosis, dan Karbon-14',
  summary: 'Dengarkan pencacah Geiger, kecilkan dosis dengan waktu, jarak, dan penahan, lalu ukur umur tulang dari karbon-14.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
