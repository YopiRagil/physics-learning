// Manifest for the "Dunia Nano" module: sizes from a hair to an atom, cutting a cube, atoms at the surface, surface per gram,
// earlier melting and Ostwald ripening. Learner-facing text is a DRAFT: `reviewed` stays false until a physics reviewer signs
// off. See docs/specs/2026-12-28-nano-world-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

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
  scene: () => import('./scenes/scale'),
  sliders: [
    choice('topic', 'Percobaan', [['zoom', 'Masuk ke dunia nano'], ['cut', 'Memotong kubus']]),
    choice('thing', 'Mulai dari', [['hair', 'Rambut'], ['cell', 'Bakteri'], ['virus', 'Virus'], ['nano', 'Nanopartikel'], ['atom', 'Atom']]),
    range('cuts', 'Kubus: banyak pemotongan', 'kali', 0, 20, 1, 3),
  ],
  lesson: [
    {
      heading: 'Seberapa kecil satu nanometer?',
      body: [
        'Nano berarti sepersemiliar. Satu nanometer (nm) adalah satu meter dibagi satu miliar, atau satu milimeter dibagi satu juta.',
        'Tekan Mulai untuk masuk dari sehelai rambut sampai ke satu atom emas. Rambut lebarnya kira-kira 80.000 nm, bakteri kecil 1.000 nm, virus sedang 100 nm, dan atom emas hanya sekitar 0,3 nm.',
        'Ukuran 1 sampai 100 nm biasa disebut skala nano. Butiran seukuran itu dinamakan nanopartikel.',
      ],
      formulas: ['1 nm = 10<sup>−9</sup> m = 0,000000001 m'],
      steps: [
        { text: 'Virus dibandingkan rambut:', formula: '80.000 nm / 100 nm = 800 kali lebih kecil' },
        { text: 'Nanopartikel 10 nm dibandingkan rambut:', formula: '80.000 nm / 10 nm = 8.000 kali lebih kecil' },
      ],
    },
    {
      heading: 'Memotong tanpa menambah bahan',
      body: [
        'Pilih "Memotong kubus". Sebuah kubus berusuk 1 cm dipotong sehingga semua rusuknya menjadi setengahnya. Hasilnya 8 kubus kecil. Bahannya tetap, volumenya tetap 1 cm³.',
        'Tetapi setiap potongan membuka sisi baru yang tadinya ada di dalam. Karena itu luas seluruh permukaannya menjadi 2 kali. Potong lagi, menjadi 4 kali, lalu 8 kali, dan seterusnya.',
      ],
      formulas: ['luas seluruhnya = 6 cm² × 2<sup>banyak pemotongan</sup>'],
      steps: [
        { text: 'Dipotong 3 kali:', formula: '6 cm² × 8 = 48 cm²' },
        { text: 'Dipotong 10 kali:', formula: '6 cm² × 1.024 = 6.144 cm² = 0,61 m²' },
        { text: 'Dipotong 20 kali, rusuknya 9,5 nm:', formula: '6 cm² × 1.048.576 ≈ 629 m²' },
      ],
    },
    {
      heading: 'Mengapa ini penting?',
      body: [
        'Kubus kecil itu semula hanya punya permukaan 6 cm². Setelah menjadi butiran nano, permukaannya lebih luas daripada lapangan basket (420 m²).',
        'Banyak hal terjadi di permukaan: larut, menempel, dan bereaksi. Jadi bahan yang sama bisa bersifat lain ketika butirannya sangat kecil.',
        'Ini percobaan dalam pikiran saja. Jangan membuat atau menghirup serbuk halus di rumah.',
      ],
    },
  ],
  tryThis: [
    'Mulai dari "Virus". Berapa virus berjajar selebar sehelai rambut? (800.)',
    'Pilih "Memotong kubus". Berapa kali dipotong agar luasnya 16 kali semula? (4 kali.)',
    'Berapa kali kubus harus dipotong agar rusuknya di bawah 100 nm? (17 kali, rusuknya 76,3 nm.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/skin'),
  sliders: [
    choice('topic', 'Percobaan', [['atoms', 'Atom di permukaan'], ['react', 'Luas dan reaksi']]),
    range('shells', 'Gugus: banyak lapis atom', 'lapis', 1, 6, 1, 3),
    range('split', 'Reaksi: garis tengah dibagi', 'kali', 1, 4, 1, 3),
  ],
  lesson: [
    {
      heading: 'Berapa atom yang ada di luar?',
      body: [
        'Susun atom emas mengelilingi satu atom, lapis demi lapis. Lapis pertama berisi 12 atom, lapis kedua 42, dan lapis ketiga 92. Atom di lapis terakhir adalah atom permukaan.',
        'Pada gugus kecil hampir semua atomnya ada di permukaan. Makin besar gugusnya, makin banyak atom yang terkurung di dalam. Pada 4 lapis bagian luarnya masih 52,4%, pada 5 lapis tinggal 44,9%.',
      ],
      formulas: ['atom di lapis ke-n = 10n² + 2', 'N = (10n³ + 15n² + 11n + 3) / 3'],
      steps: [
        { text: 'Tiga lapis, seluruhnya:', formula: 'N = (270 + 135 + 33 + 3) / 3 = 147 atom' },
        { text: 'Bagian di luar:', formula: '92 / 147 = 62,6%' },
      ],
    },
    {
      heading: 'Taksiran untuk butir yang lebih besar',
      body: [
        'Menghitung satu per satu tidak praktis. Anggap saja butirnya bola dengan kulit setebal satu atom, t = 0,288 nm. Bagian atom di luar kira-kira sama dengan bagian volume kulit itu. Itulah garis pada grafik.',
        'Cara menghitungnya memengaruhi hasil. Bentuk butir, tebal kulit yang dipakai, dan cara mengukur garis tengah bisa mengubah angkanya beberapa persen.',
      ],
      formulas: ['bagian di luar ≈ 1 − (1 − 2t / d)³'],
      steps: [
        { text: 'd = 5 nm:', formula: '1 − (1 − 0,1152)³ = 30,7%' },
        { text: 'd = 20 nm:', formula: '1 − (1 − 0,0288)³ = 8,4%' },
        { text: 'd = 100 nm:', formula: '1 − (1 − 0,00576)³ = 1,7%' },
      ],
    },
    {
      heading: 'Luas permukaan tiap gram',
      body: [
        'Luas bola adalah π d² dan volumenya π d³/6. Bagilah luas dengan massa, maka yang tersisa hanya massa jenis dan garis tengah. Garis tengah setengahnya berarti luas tiap gram 2 kali.',
        'Emas 20 nm mempunyai 15,5 m² tiap gram. Emas 5 nm mempunyai 62,2 m² tiap gram.',
      ],
      formulas: ['luas / massa = 6 / (ρ d)', 'emas: ρ = 19.300 kg/m³'],
      steps: [
        { text: 'd = 10 nm:', formula: '6 / (19.300 × 10<sup>−8</sup>) = 31.088 m²/kg' },
        { text: 'Dalam gram:', formula: '31,1 m²/g' },
      ],
    },
    {
      heading: 'Mengapa reaksinya lebih cepat?',
      body: [
        'Pada katalis padat, molekul bereaksi saat menyentuh permukaannya. Atom logam di bagian dalam tidak ikut bekerja. Dengan massa emas yang sama, butiran yang lebih kecil menyediakan lebih banyak tempat.',
        'Pilih "Luas dan reaksi". Satu butir 20 nm dibagi menjadi 27 butir 6,7 nm. Massanya sama, luasnya 3 kali, sehingga 1.000 molekul selesai dalam 2,7 detik, bukan 8,0 detik.',
        'Di sini tiap nm² dianggap sama aktifnya. Pada emas yang sebenarnya, keaktifan tiap bagian permukaan juga berubah dengan ukuran dan bentuk, jadi hasilnya bisa lebih atau kurang dari perbandingan luasnya.',
      ],
      formulas: ['laju = laju tiap luas × luas'],
    },
  ],
  tryThis: [
    'Pada berapa lapis atom di dalam mulai lebih banyak daripada di permukaan? (5 lapis.)',
    'Berapa atom dalam gugus 2 lapis, dan berapa persen yang di luar? (55 atom, 76,4%.)',
    'Pilih "Luas dan reaksi". Bagi berapa agar reaksinya selesai dalam 2,0 detik? (4, menjadi 64 butir 5 nm.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/restless'),
  sliders: [
    choice('topic', 'Percobaan', [['melt', 'Titik leleh'], ['ripen', 'Yang besar tumbuh']]),
    range('size', 'Leleh: garis tengah butir', 'nm', 2, 20, 0.5, 5),
    range('temp', 'Leleh: suhu akhir', '°C', 25, 1100, 25, 900),
    range('mean', 'Tumbuh: rata-rata awal', 'nm', 3, 10, 1, 5),
    range('spread', 'Tumbuh: keragaman ukuran', '%', 5, 30, 5, 20),
  ],
  lesson: [
    {
      heading: 'Emas yang leleh lebih awal',
      body: [
        'Atom di permukaan punya lebih sedikit tetangga, jadi ikatannya lebih sedikit. Membuat permukaan membutuhkan energi, yaitu energi permukaan σ tiap satuan luas. Pada butir kecil bagian permukaannya besar, sehingga keadaan padatnya kurang menguntungkan dan ia leleh pada suhu yang lebih rendah.',
        'Persamaan Gibbs–Thomson menyatakan penurunan itu sebanding dengan 1/d. Untuk emas dipakai T_b = 1.337 K, kalor lebur H = 63,7 kJ/kg, ρ = 19.300 kg/m³, dan σ = 0,27 J/m² untuk batas padat dengan cair.',
      ],
      formulas: ['T<sub>leleh</sub>(d) = T<sub>b</sub> (1 − 4σ / (H ρ d))'],
      steps: [
        { text: 'Panjang khas emas:', formula: '4 × 0,27 / (63.700 × 19.300) = 0,88 nm' },
        { text: 'd = 5 nm:', formula: '1.337 × (1 − 0,88/5) = 1.102 K = 829 °C' },
        { text: 'd = 20 nm:', formula: '1.337 × (1 − 0,88/20) = 1.279 K = 1.005 °C' },
      ],
    },
    {
      heading: 'Batas rumus ini',
      body: [
        'Rumus itu memperlakukan butir sebagai bola halus dengan σ yang tetap. Di bawah beberapa nanometer, butirnya tinggal ratusan atom. Permukaannya bersudut, susunannya bisa berubah, dan lelehnya tidak lagi terjadi pada satu suhu yang tajam.',
        'Ada juga model lain. Model Pawlow membandingkan butir padat dan tetes cair yang bermassa sama, sedangkan model kulit cair menganggap permukaannya leleh lebih dahulu. Semuanya memberi penurunan yang kira-kira sebanding dengan 1/d, tetapi dengan angka yang berbeda.',
      ],
    },
    {
      heading: 'Butir kecil lebih mudah larut',
      body: [
        'Alasan yang sama berlaku untuk butir di dalam cairan. Atom lebih mudah lepas dari butir yang kecil, sehingga kelarutan di sekitarnya lebih tinggi. Ini juga persamaan Gibbs–Thomson, kali ini untuk kelarutan.',
        'Atom lalu berpindah dari sekitar butir kecil ke sekitar butir besar. Yang kecil menyusut sampai habis, yang besar tumbuh. Peristiwa ini disebut pematangan Ostwald. Volume seluruhnya tetap, luas permukaannya berkurang.',
      ],
      formulas: ['c(d) = c<sub>∞</sub> exp(4σV<sub>m</sub> / (d R T))'],
      steps: [
        { text: 'Contoh dengan 4σV_m/(RT) = 2,3 nm, d = 5 nm:', formula: 'exp(2,33 / 5) = 1,59 kali' },
        { text: 'd = 10 nm:', formula: 'exp(2,33 / 10) = 1,26 kali' },
      ],
    },
    {
      heading: 'Siapa yang tumbuh?',
      body: [
        'Bila difusi yang menentukan kecepatannya, ada satu ukuran kritis. Butir di atasnya tumbuh, di bawahnya menyusut. Dalam teori Lifshitz, Slyozov, dan Wagner (LSW), ukuran kritis itu sama dengan rata-ratanya. Karena rata-ratanya terus naik, butir yang semula tumbuh pun bisa berbalik menyusut.',
        'Setelah lama, pangkat tiga jari-jari rata-rata bertambah sebanding dengan waktu. Itu sebabnya butiran yang awalnya kecil berubah jauh lebih cepat.',
        'Butir juga bisa bergabung langsung ketika bersentuhan dan dipanaskan. Itu disebut sintering. Pendorongnya sama, yaitu berkurangnya luas permukaan, tetapi jalannya berbeda dan tidak dihitung di sini.',
      ],
      formulas: ['dr/dt = (K / r) (1/r<sub>kritis</sub> − 1/r)', 'r<sub>rata-rata</sub>³ ≈ r<sub>0</sub>³ + (4/9) K t'],
    },
  ],
  tryThis: [
    'Atur suhu 900 °C. Berapa garis tengah terbesar di slider yang sudah cair? (7 nm.)',
    'Butir 3 nm: berapa derajat lebih rendah titik lelehnya daripada emas batangan? (392 °C.)',
    'Pilih "Yang besar tumbuh". Bandingkan rata-rata awal 5 nm dan 10 nm setelah 24 jam. Mana yang kehilangan lebih banyak butir? (Yang 5 nm.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'nano-world',
  title: 'Dunia Nano: Saat Ukuran Mengubah Sifat',
  summary: 'Masuk dari sehelai rambut sampai ke satu atom, potong kubus sampai seukuran nano, lalu lihat mengapa butir kecil lebih cepat bereaksi, leleh lebih awal, dan dimakan butir yang besar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
