import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-wave-function-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/uncertainty'),
  sliders: [
    {
      id: 'kind',
      label: 'Partikel',
      kind: 'choice',
      options: [
        { value: 'electron', label: 'Elektron' },
        { value: 'proton', label: 'Proton' },
      ],
      default: 'electron',
    },
    range('spread', 'Ketidakpastian posisi di celah', 'nm', 0.2, 3, 0.1, 0.5),
    range('speed', 'Laju partikel', 'ribu km/s', 1, 5, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Celah yang memastikan posisi',
      body: [
        'Elektron yang lolos dari celah pasti berada di dalam celah itu. Makin sempit celahnya, makin pasti posisinya. Namun setelah lolos, elektronnya justru menyebar ke arah yang berbeda-beda.',
        'Tekan Mulai untuk menembakkan elektron satu per satu.',
      ],
    },
    {
      heading: 'Batas dari alam',
      body: [
        'Werner Heisenberg menemukan pada tahun 1927 bahwa posisi dan momentum tidak bisa sama-sama pasti. Ini bukan karena alat ukurnya buruk, melainkan karena partikel juga bersifat gelombang.',
      ],
      formulas: ['Δx Δp ≥ ħ / 2', 'ħ = h / 2π = 1,055 × 10<sup>−34</sup> J s'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Δx dan Δp di sini adalah simpangan baku, yaitu ukuran sebaran.',
      ],
      steps: [
        { text: 'Celah dengan Δx = 0,5 nm:', formula: 'Δp = 1,055 × 10<sup>−34</sup> / (2 × 0,5 × 10<sup>−9</sup>) = 1,05 × 10<sup>−25</sup> kg m/s' },
        { text: 'Laju elektron ke samping:', formula: 'Δv = Δp / m = 116 km/s' },
        { text: 'Sebaran arah pada laju 1.000 km/s:', formula: 'sekitar 6,6°' },
      ],
    },
    {
      heading: 'Mengapa bola tidak menyebar?',
      body: [
        'Batasnya sama untuk semua benda, tetapi Δv = Δp / m. Proton 1.836 kali lebih berat daripada elektron, jadi sebaran lajunya 1.836 kali lebih kecil. Untuk bola sepak yang posisinya pasti sampai 1 mm, ketidakpastian lajunya hanya sekitar 10<sup>−31</sup> m/s.',
      ],
    },
    {
      heading: 'Mengapa atom tidak runtuh',
      body: [
        'Bila elektron dipaksa berada sangat dekat dengan inti, momentumnya menjadi sangat tidak pasti dan energi geraknya naik. Karena itu elektron tidak jatuh ke inti.',
      ],
      steps: [
        { text: 'Dikurung sampai Δx = 0,05 nm:', formula: 'energi gerak paling sedikit (Δp)² / 2m = 3,8 eV' },
      ],
    },
  ],
  tryThis: [
    'Sempitkan celah dari 0,5 menjadi 0,2 nm. Apa yang terjadi pada jejak di layar?',
    'Lebarkan celah perlahan dari 0,2 sampai 3 nm pada laju 1.000 km/s. Pada celah berapa jejaknya paling sempit?',
    'Ganti elektron dengan proton. Mengapa jejaknya hampir selebar celahnya saja?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/packet'),
  sliders: [
    range('count', 'Banyak gelombang penyusun', '', 1, 41, 2, 21),
    range('start', 'Lebar awal paket', 'nm', 0.4, 2, 0.1, 0.8),
    range('speed', 'Laju paket', 'ribu km/s', 0, 0.5, 0.05, 0.4),
  ],
  lesson: [
    {
      heading: 'Partikel dari gelombang',
      body: [
        'Gelombang dengan satu panjang gelombang membentang di mana-mana. Momentumnya pasti, tetapi posisinya sama sekali tidak pasti. Untuk membuat elektron yang ada di satu tempat, banyak gelombang harus dijumlahkan.',
        'Tekan Mulai untuk menjalankan paketnya selama 30 femtodetik.',
      ],
    },
    {
      heading: 'Paket gelombang',
      body: [
        'Di satu tempat semua gelombang sefase dan saling menguatkan. Di tempat lain gelombangnya saling meniadakan. Tonjolan yang tersisa disebut paket gelombang.',
        'Paket yang sempit memerlukan panjang gelombang yang lebih beragam. Karena p = h / λ, momentumnya juga lebih beragam. Inilah asal batas Heisenberg.',
      ],
    },
    {
      heading: 'Dua macam laju',
      body: [
        'Garis kuning bergerak lebih lambat daripada tonjolannya. Untuk elektron bebas, riak di dalam paket melaju setengah dari laju paket.',
      ],
      formulas: ['laju paket = ħ k / m', 'laju riak = ħ k / 2m'],
      steps: [
        { text: 'Paket 400 km/s:', formula: 'λ = h / (m v) = 1,82 nm, riaknya 200 km/s' },
      ],
    },
    {
      heading: 'Paket yang melebar sendiri',
      body: [
        'Gelombang yang pendek melaju lebih cepat daripada yang panjang. Akibatnya paket melebar walaupun tidak ada gaya. Paket yang awalnya lebih sempit melebar lebih cepat.',
      ],
      formulas: ['Δx(t) = Δx<sub>0</sub> √[1 + (ħ t / 2 m Δx<sub>0</sub>²)²]'],
      steps: [
        { text: 'Lebar awal 0,8 nm, setelah 30 fs:', formula: '2,31 nm' },
        { text: 'Menjadi dua kali lebar setelah:', formula: '19,2 fs' },
      ],
    },
    {
      heading: 'Peluang, bukan bentuk elektron',
      body: [
        'Elektronnya tidak ikut membesar. Yang melebar adalah daerah tempat elektron mungkin ditemukan. Setiap pengukuran tetap menemukan satu elektron utuh di satu tempat.',
      ],
    },
  ],
  tryThis: [
    'Setel satu gelombang saja, lalu naikkan perlahan. Kapan mulai terlihat paket?',
    'Lebar awal 0,8 atau 1,6 nm: mana yang lebih lebar setelah 30 fs?',
    'Setel lebar awal 0,4 nm. Berapa banyak gelombang yang diperlukan agar hanya ada satu paket?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/well'),
  sliders: [
    {
      id: 'mix',
      label: 'Keadaan elektron',
      kind: 'choice',
      options: [
        { value: 'one', label: 'Satu tingkat' },
        { value: 'two', label: 'Dua tingkat' },
        { value: 'swing', label: 'Paket berayun' },
      ],
      default: 'one',
    },
    range('level', 'Bilangan n', '', 0, 6, 1, 2),
    range('spacing', 'Jarak antartingkat', 'eV', 0.1, 1, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Hukum gerak dunia kuantum',
      body: [
        'Hukum Newton meramalkan lintasan. Persamaan Schrödinger (1926) meramalkan bagaimana fungsi gelombang Ψ berubah. Kuadrat besarnya, |Ψ|², adalah peluang menemukan partikel di setiap tempat.',
        'Tekan Mulai untuk melihat Ψ berputar.',
      ],
      formulas: ['iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + V Ψ'],
    },
    {
      heading: 'Ψ punya dua bagian',
      body: [
        'Persamaan itu memuat bilangan i, jadi Ψ mempunyai bagian nyata dan bagian imajiner. Di gambar, bagian nyata mengarah ke atas dan bagian imajiner mengarah ke kita. Bersama-sama keduanya membentuk pilinan.',
      ],
    },
    {
      heading: 'Keadaan stasioner',
      body: [
        'Di sumur parabola, seperti pegas, energinya bertingkat dengan jarak yang sama. Pada satu tingkat, seluruh Ψ berputar bersama. Besarnya tetap, jadi peluangnya tidak berubah.',
      ],
      formulas: ['E<sub>n</sub> = (n + ½) ħω'],
      steps: [
        { text: 'ħω = 0,5 eV, n = 2:', formula: '2,5 × 0,5 = 1,25 eV' },
        { text: 'Energi paling rendah, n = 0:', formula: '0,25 eV, tidak pernah nol' },
      ],
    },
    {
      heading: 'Gerak muncul dari campuran',
      body: [
        'Tingkat yang lebih tinggi berputar lebih cepat. Bila dua tingkat dicampur, di suatu tempat keduanya bergantian menguatkan dan melemahkan. Peluangnya pun bergoyang dengan frekuensi selisih energinya.',
      ],
      formulas: ['f = (E<sub>2</sub> − E<sub>1</sub>) / h'],
      steps: [
        { text: 'Selisih 0,5 eV:', formula: 'satu ayunan 8,3 fs' },
      ],
    },
    {
      heading: 'Kembali ke dunia sehari-hari',
      body: [
        'Campuran banyak tingkat yang tepat menghasilkan paket yang berayun seperti bola di mangkuk tanpa melebar. Namanya keadaan koheren, dan Δx Δp-nya tepat ħ/2.',
      ],
      steps: [
        { text: 'Rata-rata n = 4, ħω = 0,5 eV:', formula: 'simpangan 1,10 nm dan energi 2,25 eV' },
      ],
    },
  ],
  tryThis: [
    'Pilih satu tingkat dan ubah n dari 0 sampai 6. Berapa banyak titik yang peluangnya nol pada tiap n?',
    'Pilih dua tingkat dengan n = 0. Mengapa peluangnya sekarang bergerak?',
    'Naikkan jarak antartingkat dari 0,5 menjadi 1 eV. Apa yang terjadi pada waktu satu ayunan?',
  ],
};

const manifest: ModuleManifest = {
  id: 'wave-function',
  title: 'Heisenberg dan Schrödinger',
  summary: 'Sempitkan celah sampai arah elektron menjadi kabur, susun paket dari banyak gelombang, lalu lihat persamaan Schrödinger memutar fungsi gelombangnya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
