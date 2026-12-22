import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-center-of-mass-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/slope'),
  sliders: [
    range('base', 'Lebar alas (b)', 'cm', 5, 30, 1, 10),
    range('height', 'Tinggi balok (h)', 'cm', 10, 40, 1, 20),
    range('slope', 'Kemiringan papan (θ)', '°', 0, 60, 1, 20),
  ],
  lesson: [
    {
      heading: 'Apa itu titik berat?',
      body: [
        'Setiap bagian benda ditarik Bumi. Semua tarikan kecil itu dapat diganti satu gaya berat yang bekerja di satu titik, yaitu titik berat.',
        'Untuk balok yang bahannya sama di semua bagian, titik beratnya tepat di tengah.',
      ],
    },
    {
      heading: 'Kapan benda terguling?',
      body: [
        'Tarik garis tegak lurus ke bawah dari titik berat. Selama garis itu masih jatuh di dalam alas, gaya berat menahan benda tetap berdiri.',
        'Begitu garis itu keluar dari alas, gaya berat justru memutar benda melewati tepi alasnya, dan benda terguling.',
      ],
      formulas: ['tan θ<sub>kritis</sub> = b / h'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: alas 10 cm, tinggi 20 cm.'],
      steps: [
        { text: 'Cari sudut kritisnya:', formula: 'tan θ<sub>kritis</sub> = 10 / 20 = 0,5, jadi θ<sub>kritis</sub> = 26,57°' },
        { text: 'Pada kemiringan 20° garis berat masih 1,36 cm di dalam alas, jadi balok stabil.' },
        { text: 'Pada kemiringan 27° garis berat sudah 0,10 cm di luar alas, jadi balok terguling.' },
      ],
    },
    {
      heading: 'Dalam kehidupan sehari-hari',
      body: [
        'Mobil balap dibuat rendah dan lebar supaya sulit terguling. Bus bertingkat menaruh mesin di bawah. Saat berdiri di kendaraan yang bergoyang, kita melebarkan kaki supaya alasnya lebih lebar.',
      ],
    },
  ],
  tryThis: [
    'Naikkan kemiringan sampai balok terguling. Cocokkan dengan sudut kritisnya.',
    'Buat balok lebih tinggi tanpa mengubah alasnya. Apa yang terjadi pada sudut kritis?',
    'Buat alas dan tinggi sama besar. Berapa sudut kritisnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'foot',
  scene: () => import('./scenes/plate'),
  sliders: [
    range('width', 'Lebar bagian tegak', 'cm', 2, 10, 1, 4),
    range('height', 'Tinggi bagian tegak', 'cm', 10, 24, 1, 20),
    range('foot', 'Panjang kaki', 'cm', 2, 18, 1, 12),
    range('thickness', 'Tebal kaki', 'cm', 2, 10, 1, 4),
  ],
  lesson: [
    {
      heading: 'Bagi menjadi bentuk sederhana',
      body: [
        'Titik berat persegi panjang ada di tengahnya. Bentuk yang rumit dapat dibagi menjadi beberapa persegi panjang, lalu titik berat tiap bagian dirata-ratakan menurut massanya.',
        'Pada pelat sejenis yang sama tebal, massa sebanding dengan luas, jadi luas dapat dipakai sebagai pengganti massa.',
      ],
      formulas: ['x₀ = (A₁x₁ + A₂x₂) / (A₁ + A₂)', 'y₀ = (A₁y₁ + A₂y₂) / (A₁ + A₂)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: bagian tegak 4 cm × 20 cm dan kaki 12 cm × 4 cm. Titik nol di sudut kiri bawah.'],
      steps: [
        { text: 'Bagian tegak:', formula: 'A₁ = 80 cm², titik berat (2; 10) cm' },
        { text: 'Kaki:', formula: 'A₂ = 48 cm², titik berat (10; 2) cm' },
        { text: 'Arah mendatar:', formula: 'x₀ = (80 × 2 + 48 × 10) / 128 = 5 cm' },
        { text: 'Arah tegak:', formula: 'y₀ = (80 × 10 + 48 × 2) / 128 = 7 cm' },
      ],
    },
    {
      heading: 'Titik berat boleh berada di luar benda',
      body: [
        'Pada contoh tadi, titik (5; 7) cm berada di sudut kosong huruf L, bukan di bahan pelatnya. Hal yang sama terjadi pada cincin dan bumerang.',
      ],
    },
    {
      heading: 'Titik berat dan pusat massa',
      body: [
        'Pusat massa adalah rata-rata letak massa. Titik berat adalah titik kerja gaya berat. Bila gravitasi sama di seluruh benda, seperti pada benda sehari-hari, keduanya berada di titik yang sama.',
      ],
    },
  ],
  tryThis: [
    'Perpanjang kaki. Ke arah mana titik berat bergeser, dan mengapa?',
    'Cari ukuran yang membuat titik berat berada di dalam bahan pelat.',
    'Hitung sendiri x₀ dan y₀ untuk satu pengaturan, lalu cocokkan dengan layar.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'count',
  scene: () => import('./scenes/stack'),
  sliders: [range('count', 'Jumlah balok (n)', '', 1, 20, 1, 4), range('fraction', 'Geseran tiap balok dibanding batasnya', '%', 50, 110, 1, 100)],
  lesson: [
    {
      heading: 'Seberapa jauh tumpukan bisa menjorok?',
      body: [
        'Susun balok identik di tepi meja, masing-masing sedikit lebih maju daripada balok di bawahnya. Syaratnya: titik berat semua balok di atas suatu tepi tidak boleh melewati tepi itu.',
        'Bekerjalah dari atas. Balok teratas boleh maju L/2. Dua balok teratas bersama-sama boleh maju L/4, tiga balok L/6, dan seterusnya.',
      ],
      formulas: ['geseran ke-k = L / (2k)', 'D<sub>maks</sub> = (L/2)(1 + 1/2 + 1/3 + … + 1/n)'],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'Empat balok:', formula: 'D = (L/2)(1 + 1/2 + 1/3 + 1/4) = 1,0417 L' },
        { text: 'Lebih dari satu panjang balok, jadi balok teratas seluruhnya sudah berada di luar meja.' },
        { text: 'Sepuluh balok:', formula: 'D = 1,4645 L' },
      ],
    },
    {
      heading: 'Deret harmonik',
      body: [
        'Jumlah 1 + 1/2 + 1/3 + … tidak punya batas atas, jadi secara teori jorokannya bisa sebesar apa pun. Tetapi pertambahannya sangat lambat: dengan 20 balok baru 1,7989 L.',
        'Rumus ini untuk satu balok di tiap lapisan. Susunan dengan balok pengimbang bisa menjorok lebih jauh.',
      ],
    },
    {
      heading: 'Batas bukan berarti aman',
      body: [
        'Pada 100% garis berat tepat di tepi, sehingga gangguan sekecil apa pun merobohkannya. Dalam praktik geseran harus lebih kecil daripada batas.',
      ],
    },
  ],
  tryThis: [
    'Berapa balok paling sedikit agar balok teratas seluruhnya di luar meja?',
    'Dengan geseran 90%, berapa balok yang dibutuhkan untuk hal yang sama?',
    'Naikkan geseran menjadi 101%. Mengapa menambah balok tidak menolong?',
  ],
};

const manifest: ModuleManifest = {
  id: 'center-of-mass',
  title: 'Titik Berat dan Kestabilan',
  summary: 'Miringkan papan sampai balok terguling, cari titik berat pelat berbentuk L, dan susun balok sejauh mungkin melewati tepi meja.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
