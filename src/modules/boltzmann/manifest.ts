import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-boltzmann-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/sharing'),
  sliders: [
    range('mean', 'Rata-rata paket per partikel', '', 1, 4, 1, 2),
    {
      id: 'start',
      label: 'Pembagian awal',
      kind: 'choice',
      options: [
        { value: 'equal', label: 'Sama rata' },
        { value: 'one', label: 'Satu memegang semua' },
      ],
      default: 'equal',
    },
  ],
  lesson: [
    {
      heading: 'Paket energi yang berpindah',
      body: [
        'Partikel di dalam benda terus bertabrakan dan saling memberi energi. Di sini energi dibagi menjadi paket-paket kecil yang sama besar.',
        'Ada 60 partikel. Setiap undian memilih dua partikel secara acak, lalu yang pertama memberi satu paket kepada yang kedua. Bila yang pertama tidak punya paket, tidak ada yang berpindah.',
      ],
    },
    {
      heading: 'Tangga energi',
      body: ['Partikel berdiri di anak tangga sesuai banyak paketnya. Tanpa paket berarti di lantai paling bawah. Mendapat satu paket berarti naik satu anak tangga, memberi satu paket berarti turun satu.'],
    },
    {
      heading: 'Undiannya adil, hasilnya tidak rata',
      body: [
        'Awalnya setiap partikel punya 2 paket. Tekan Mulai. Setelah banyak undian, sebagian besar partikel hanya punya sedikit paket dan hanya beberapa yang punya banyak.',
        'Tidak ada partikel yang istimewa. Sebabnya soal hitungan: cara membagi paket yang tidak rata jauh lebih banyak daripada cara membagi yang sama rata, dan semua cara sama mungkinnya.',
      ],
      steps: [
        { text: 'Rata-rata 2 paket, ramalan untuk yang tanpa paket:', formula: '20 dari 60 partikel' },
        { text: 'Ramalan untuk 1 paket dan 2 paket:', formula: '13,3 dan 8,9 partikel' },
        { text: 'Tiap naik satu anak tangga, banyaknya dikali:', formula: '2/3 ≈ 0,67' },
      ],
    },
    {
      heading: 'Dingin dan panas',
      body: ['Benda yang lebih panas punya lebih banyak paket untuk dibagi. Partikelnya menyebar lebih tinggi di tangga, tetapi anak tangga terbawah tetap yang paling ramai.'],
      steps: [
        { text: 'Rata-rata 1 paket, tanpa paket:', formula: '30 partikel, lalu × 1/2 tiap anak tangga' },
        { text: 'Rata-rata 4 paket, tanpa paket:', formula: '12 partikel, lalu × 4/5 tiap anak tangga' },
      ],
    },
    {
      heading: 'Pola yang sama dari awal mana pun',
      body: [
        'Pilih "Satu memegang semua". Paketnya perlahan tersebar, lalu polanya menjadi sama. Pola menurun ini disebut distribusi Boltzmann, dari nama Ludwig Boltzmann.',
        'Satu potret selalu bergoyang karena partikelnya hanya 60. Titik hijau adalah rata-rata 100 potret, dan letaknya lebih dekat ke garis ramalan.',
      ],
    },
  ],
  tryThis: [
    'Pilih rata-rata 1 paket, lalu 4 paket. Pada pilihan mana lebih banyak partikel yang tidak punya paket?',
    'Mulai dari "Satu memegang semua". Apakah pola akhirnya mirip dengan awal yang sama rata?',
    'Pada rata-rata 3 paket, tiap naik satu anak tangga banyaknya kira-kira dikali berapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/factor'),
  sliders: [
    {
      id: 'topic',
      label: 'Contoh',
      kind: 'choice',
      options: [
        { value: 'levels', label: 'Dua tingkat energi' },
        { value: 'reaction', label: 'Bukit reaksi' },
      ],
      default: 'levels',
    },
    range('temperature', 'Suhu (dua tingkat)', 'K', 50, 600, 10, 300),
    range('gap', 'Jarak tingkat ΔE (dua tingkat)', 'meV', 10, 100, 5, 25),
    range('states', 'Keadaan di tingkat atas (dua tingkat)', '', 1, 4, 1, 1),
    range('warmth', 'Suhu (reaksi)', 'K', 250, 400, 10, 300),
    range('barrier', 'Tinggi bukit E_a (reaksi)', 'eV', 0.2, 1, 0.05, 0.5),
  ],
  lesson: [
    {
      heading: 'Faktor Boltzmann',
      body: [
        'Pada suhu T, keadaan yang energinya lebih tinggi sebesar ΔE lebih jarang ditempati. Perbandingannya hanya bergantung pada ΔE dibagi kT, dengan k tetapan Boltzmann.',
        'kT adalah ukuran energi panas yang tersedia pada suhu itu.',
      ],
      formulas: ['peluang atas / peluang bawah = e<sup>−ΔE/kT</sup>', 'k = 1,380649 × 10<sup>−23</sup> J/K'],
      steps: [
        { text: 'kT pada 300 K:', formula: '25,9 meV' },
        { text: 'ΔE = 25 meV:', formula: 'e<sup>−0,97</sup> ≈ 0,38' },
        { text: 'Bagian atom di tingkat atas:', formula: '0,38 / 1,38 ≈ 27,5%' },
      ],
    },
    {
      heading: 'Suhu melawan jarak tingkat',
      body: ['Bila kT jauh lebih kecil daripada ΔE, hampir semua atom ada di bawah. Bila kT jauh lebih besar, kedua tingkat hampir sama ramai. Dengan satu keadaan di tiap tingkat, pemanasan tidak pernah membuat tingkat atas lebih ramai daripada tingkat bawah.'],
      steps: [
        { text: 'ΔE = 25 meV, 50 K:', formula: 'perbandingan 0,003' },
        { text: 'ΔE = 25 meV, 600 K:', formula: 'perbandingan 0,617' },
        { text: 'ΔE = 100 meV, 300 K:', formula: 'perbandingan 0,021' },
      ],
    },
    {
      heading: 'Bila tingkat atas punya banyak tempat',
      body: ['Satu tingkat energi bisa terdiri dari beberapa keadaan yang energinya sama. Banyaknya disebut degenerasi, g. Tiap keadaan mendapat faktor Boltzmann yang sama, jadi jumlahnya dikali g.'],
      formulas: ['N<sub>atas</sub> / N<sub>bawah</sub> = g e<sup>−ΔE/kT</sup> (tingkat bawah satu keadaan)'],
      steps: [
        { text: 'g = 3, ΔE = 25 meV, 300 K:', formula: '3 × 0,380 = 1,141' },
        { text: 'Tingkat atas lebih ramai, tetapi tiap keadaannya:', formula: 'tetap hanya 0,38 kali tingkat bawah' },
      ],
    },
    {
      heading: 'Bukit energi pada reaksi',
      body: [
        'Banyak reaksi kimia harus melewati bukit energi dulu, yang disebut energi aktivasi E_a. Hanya sebagian sangat kecil tumbukan yang energinya cukup, dan bagian itu mengikuti faktor Boltzmann. Hubungan ini dikenal sebagai persamaan Arrhenius.',
        'Karena bagiannya sangat kecil, sedikit kenaikan suhu sudah menambahnya banyak. Itu sebabnya makanan lebih awet di lemari es.',
      ],
      formulas: ['laju = A e<sup>−E<sub>a</sub>/kT</sup>'],
      steps: [
        { text: 'E_a = 0,5 eV, 300 K:', formula: 'e<sup>−19,3</sup> ≈ 4 × 10<sup>−9</sup>' },
        { text: 'Naik ke 310 K, lajunya menjadi:', formula: '1,87 kali semula' },
        { text: 'E_a = 0,8 eV, 300 K ke 310 K:', formula: '2,71 kali semula' },
      ],
    },
    {
      heading: 'Aturan "dua kali tiap 10 derajat"',
      body: ['Aturan praktis menyebut laju reaksi naik sekitar dua sampai tiga kali tiap 10 °C. Itu hanya cocok untuk energi aktivasi yang lazim di sekitar suhu ruang. Bukit yang rendah atau suhu yang tinggi memberi kenaikan yang lebih kecil.'],
    },
  ],
  tryThis: [
    'Dengan ΔE = 25 meV dan g = 3, cari suhu saat kedua tingkat hampir sama ramai.',
    'Pada dua tingkat dengan g = 1, naikkan suhu sampai 600 K dan perkecil ΔE. Bisakah perbandingannya melewati 1?',
    'Pilih Bukit reaksi pada 300 K. Berapa tinggi bukit yang membuat laju kira-kira dua kali lipat saat suhu naik 10 K?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/partition'),
  sliders: [
    {
      id: 'system',
      label: 'Sistem',
      kind: 'choice',
      options: [
        { value: 'two', label: 'Dua tingkat' },
        { value: 'ladder', label: 'Tangga tanpa ujung' },
      ],
      default: 'two',
    },
    {
      id: 'quantity',
      label: 'Grafik',
      kind: 'choice',
      options: [
        { value: 'heat', label: 'Kapasitas kalor' },
        { value: 'energy', label: 'Energi' },
        { value: 'entropy', label: 'Entropi' },
      ],
      default: 'heat',
    },
    range('x', 'Suhu kT/ε', '', 0.1, 3, 0.02, 0.4),
    range('states', 'Keadaan di atas (dua tingkat)', '', 1, 4, 1, 1),
  ],
  lesson: [
    {
      heading: 'Menjumlahkan semua bobot',
      body: ['Setiap keadaan punya bobot e^(−E/kT). Jumlah semua bobot disebut fungsi partisi Z. Peluang sebuah keadaan adalah bobotnya dibagi Z. Bila energi keadaan terendah dihitung nol, Z kira-kira menyatakan berapa keadaan yang terjangkau pada suhu itu.'],
      formulas: ['Z = Σ e<sup>−E<sub>i</sub>/kT</sup>', 'p<sub>i</sub> = e<sup>−E<sub>i</sub>/kT</sup> / Z'],
      steps: [
        { text: 'Dua tingkat, kT = ε:', formula: 'Z = 1 + e<sup>−1</sup> = 1,368' },
        { text: 'Tangga berjarak sama, kT = ε:', formula: 'Z = 1 / (1 − e<sup>−1</sup>) = 1,582' },
      ],
    },
    {
      heading: 'Semua besaran keluar dari Z',
      body: ['Dengan β = 1/kT, energi rata-rata didapat dari turunan ln Z. Kapasitas kalor adalah turunan energi terhadap suhu, dan sama dengan ragam (variansi) energi dibagi kT².'],
      formulas: ['⟨E⟩ = −∂ ln Z / ∂β', 'C = ∂⟨E⟩/∂T = (⟨E²⟩ − ⟨E⟩²) / kT²'],
      steps: [
        { text: 'Dua tingkat, kT = ε:', formula: '⟨E⟩ = 0,269 ε, C = 0,197 k' },
      ],
    },
    {
      heading: 'Puncak Schottky',
      body: [
        'Pada sistem dua tingkat, kapasitas kalor kecil saat dingin karena kT belum cukup untuk naik. Saat sangat panas nilainya kecil lagi, karena kedua tingkat sudah hampir seimbang dan energinya hampir tidak bisa bertambah. Di antaranya ada puncak, yang disebut anomali Schottky.',
        'Puncak seperti ini teramati pada garam paramagnetik di suhu rendah. Letaknya memberi tahu jarak antartingkat.',
      ],
      formulas: ['C = k (ε/kT)² g e<sup>−ε/kT</sup> / (1 + g e<sup>−ε/kT</sup>)²'],
      steps: [
        { text: 'g = 1, puncak:', formula: 'kT ≈ 0,417 ε, C ≈ 0,439 k' },
        { text: 'g = 3, puncak:', formula: 'kT ≈ 0,351 ε, C ≈ 1,02 k' },
      ],
    },
    {
      heading: 'Tangga tanpa ujung',
      body: ['Getaran atom sederhana punya anak tangga berjarak sama yang tidak ada habisnya. Tidak ada puncak: saat panas, kapasitas kalornya mendekati k. Itulah nilai klasik untuk satu arah getaran. Saat dingin nilainya jatuh ke nol, seperti yang dijelaskan Einstein untuk zat padat.'],
      formulas: ['⟨E⟩ = ε / (e<sup>ε/kT</sup> − 1), dihitung dari keadaan terendah'],
      steps: [
        { text: 'kT = 0,2 ε:', formula: 'C = 0,171 k' },
        { text: 'kT = ε:', formula: 'C = 0,921 k' },
        { text: 'kT = 3 ε:', formula: 'C = 0,991 k' },
      ],
    },
    {
      heading: 'Hubungannya dengan S = k ln Ω',
      body: [
        'Entropi juga keluar dari Z. Untuk banyak partikel, hasilnya sama dengan menghitung banyak susunan Ω. Pada kT = ε dengan g = 1, sekitar 269 dari 1.000 partikel ada di atas. Banyak cara memilih 269 dari 1.000 memberi ln Ω per partikel 0,579, dekat dengan S = 0,582 k. Makin banyak partikelnya, makin dekat.',
        'Pada suhu sangat tinggi, S dua tingkat mendekati k ln(1 + g): semua keadaan sama mungkin.',
      ],
      formulas: ['S = k ln Z + ⟨E⟩ / T'],
      steps: [
        { text: 'g = 1, batas suhu tinggi:', formula: 'S → k ln 2 = 0,693 k' },
      ],
    },
    {
      heading: 'Suhu negatif',
      body: ['Bila energi punya batas atas, seperti pada dua tingkat, isinya bisa dibalik sehingga keadaan atas lebih ramai. Rumus Boltzmann hanya cocok bila T diberi tanda negatif. Ini bukan lebih dingin dari nol mutlak: energinya malah lebih besar daripada pada suhu positif mana pun. Pemanasan biasa tidak bisa mencapainya. Keadaan ini pernah dibuat pada spin inti kristal litium fluorida pada tahun 1951. Pada tangga tanpa ujung, suhu negatif tidak mungkin, karena jumlah Z menjadi tak hingga.'],
    },
  ],
  tryThis: [
    'Pada dua tingkat dengan g = 1, cari suhu saat kapasitas kalornya paling besar. Berapa nilainya?',
    'Naikkan g menjadi 4. Ke arah mana puncaknya bergeser, dan mengapa?',
    'Pilih Tangga tanpa ujung. Mulai kT/ε berapa kapasitas kalornya melewati 0,9 k?',
  ],
};

const manifest: ModuleManifest = {
  id: 'boltzmann',
  title: 'Distribusi Boltzmann',
  summary: 'Bagikan paket energi secara acak, lihat mengapa keadaan berenergi tinggi jarang ditempati, lalu hitung kapasitas kalor dari fungsi partisi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
