import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-air-drag-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/tubes'),
  sliders: [
    range('mass', 'Massa bola (m)', 'kg', 0.05, 5, 0.05, 0.45),
    range('diameter', 'Garis tengah bola', 'cm', 5, 50, 1, 22),
    range('height', 'Tinggi jatuh (h)', 'm', 10, 200, 10, 50),
  ],
  lesson: [
    {
      heading: 'Benda jatuh di dua tabung',
      body: [
        'Bola yang sama dijatuhkan di tabung berisi udara dan di tabung hampa. Di ruang hampa hanya ada berat, jadi bola makin cepat terus. Di udara ada gaya hambat yang mendorong ke atas.',
        'Tekan Mulai dan perhatikan jarak antara bola-bola pudar. Jarak yang makin lebar berarti bola makin cepat. Jarak yang sama berarti kelajuannya tetap.',
      ],
    },
    {
      heading: 'Hambatan udara tumbuh bersama kelajuan',
      body: [
        'Bola harus menyibak udara. Makin cepat bola, makin besar hambatannya: kelajuan dua kali lipat memberi hambatan empat kali lipat. Bola yang lebih lebar juga lebih terhambat.',
      ],
      formulas: ['F<sub>hambat</sub> = ½ ρ C<sub>d</sub> A v²'],
    },
    {
      heading: 'Kecepatan terminal',
      body: [
        'Pada suatu saat hambatan sama besar dengan berat. Gaya total menjadi nol, sehingga kelajuan tidak bertambah lagi. Kelajuan ini disebut kecepatan terminal.',
      ],
      formulas: ['½ ρ C<sub>d</sub> A v<sub>t</sub>² = m g', 'v<sub>t</sub> = √(2 m g / (ρ C<sub>d</sub> A))'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: bola 0,45 kg bergaris tengah 22 cm, jatuh dari 50 m.'],
      steps: [
        { text: 'Luas penampang bola:', formula: 'A = π × 0,11² = 0,0380 m²' },
        { text: 'Kecepatan terminal:', formula: 'v<sub>t</sub> = √(2 × 0,45 × 9,81 / (1,225 × 0,47 × 0,0380)) = 20,1 m/s' },
        { text: 'Di ruang hampa:', formula: 't = √(2 h / g) = 3,19 s dan v = g t = 31,3 m/s' },
        { text: 'Di udara bola tiba setelah 3,86 s dengan 19,2 m/s, sudah dekat dengan kecepatan terminalnya.' },
      ],
    },
    {
      heading: 'Mengapa batu lebih cepat daripada bulu?',
      body: [
        'Bukan karena gravitasi menarik benda berat lebih cepat: di ruang hampa keduanya jatuh bersamaan. Di udara, benda yang ringan tetapi lebar cepat mencapai kecepatan terminal yang kecil.',
      ],
    },
  ],
  tryThis: [
    'Ringankan bola menjadi 0,05 kg. Berapa kecepatan terminalnya, dan apa yang terjadi pada bola di tabung hampa?',
    'Beratkan bola menjadi 5 kg. Mengapa kedua bola hampir tiba bersamaan?',
    'Gandakan garis tengah bola dari 22 cm menjadi 44 cm. Kecepatan terminalnya menjadi berapa kali? (setengahnya)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/parachute'),
  sliders: [
    range('mass', 'Massa penerjun dan perlengkapan', 'kg', 60, 110, 5, 80),
    range('start', 'Ketinggian lompat', 'm', 2000, 4000, 100, 3000),
    range('openAt', 'Parasut dibuka pada ketinggian', 'm', 600, 1500, 100, 1000),
    range('canopy', 'Luas parasut', 'm²', 20, 50, 1, 25),
  ],
  lesson: [
    {
      heading: 'Dua kali mencapai kecepatan terminal',
      body: [
        'Penerjun mula-mula dipercepat oleh beratnya. Hambatan tumbuh sampai menyamai berat, dan kelajuannya hampir tetap. Saat parasut terbuka, luasnya membesar puluhan kali, hambatan jauh melebihi berat, dan penerjun diperlambat ke kecepatan terminal baru yang kecil.',
        'Tekan Mulai dan bandingkan panjang kedua panah gaya di tiap tahap.',
      ],
    },
    {
      heading: 'Persamaan gerak',
      body: [
        'Hukum kedua Newton dengan arah ke bawah positif. Percepatan berubah terus karena hambatan bergantung pada kelajuan, jadi simulasi menghitungnya langkah demi langkah.',
      ],
      formulas: ['m a = m g − ½ ρ C<sub>d</sub> A v²'],
    },
    {
      heading: 'Mengapa kelajuannya turun sebelum parasut dibuka?',
      body: [
        'Udara di atas lebih tipis. Pada 3.000 m rapat udara hanya sekitar 0,91 kg/m³, dibandingkan 1,225 kg/m³ di permukaan laut. Makin turun, udara makin rapat, sehingga kecepatan terminalnya berkurang pelan-pelan.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 80 kg, koefisien hambat kali luas badan 0,45 m², parasut 25 m² dengan koefisien hambat 1,5.'],
      steps: [
        { text: 'Tanpa parasut, dengan udara di permukaan laut:', formula: 'v<sub>t</sub> = √(2 × 784,5 / (1,225 × 0,45)) = 53,4 m/s' },
        { text: 'Di ketinggian kelajuannya sempat mencapai 59,6 m/s (sekitar 215 km/jam), karena udaranya lebih tipis.' },
        { text: 'Dengan parasut:', formula: 'v<sub>t</sub> = √(2 × 784,5 / (1,225 × (0,45 + 37,5))) = 5,81 m/s' },
        { text: 'Perlambatan terbesar saat parasut mengembang sekitar 5,5 g.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Parasut sungguhan dibuat mengembang bertahap supaya hentakannya kecil, dan parasut olahraga masa kini berbentuk sayap yang bisa dikemudikan. Angka di sini contoh untuk belajar gaya, bukan panduan terjun payung.',
      ],
    },
  ],
  tryThis: [
    'Gandakan luas parasut menjadi 50 m². Apakah kelajuan mendarat menjadi setengahnya? (tidak, 4,12 m/s)',
    'Bandingkan penerjun 60 kg dan 110 kg. Siapa yang jatuh lebih cepat, dan mengapa?',
    'Lompat dari 2.000 m dan 4.000 m. Apakah kelajuan mendaratnya berbeda?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/throw'),
  sliders: [
    range('speed', 'Kelajuan awal (v₀)', 'm/s', 5, 30, 1, 25),
    range('angle', 'Sudut lempar (θ)', '°', 15, 75, 1, 45),
    {
      id: 'ball',
      label: 'Bola',
      kind: 'choice',
      options: [
        { value: 'pingpong', label: 'Tenis meja' },
        { value: 'football', label: 'Sepak bola' },
        { value: 'shot', label: 'Tolak peluru' },
      ],
      default: 'football',
    },
  ],
  lesson: [
    {
      heading: 'Parabola yang tidak lagi parabola',
      body: [
        'Tanpa udara, lintasan bola berbentuk parabola yang simetris. Dengan udara, bola terus kehilangan kelajuan. Bagian turunnya lebih curam daripada bagian naiknya, dan jaraknya lebih pendek.',
        'Tekan Mulai untuk melempar kedua bola bersamaan.',
      ],
    },
    {
      heading: 'Gerak mendatar dan tegak saling terkait',
      body: [
        'Hambatan berlawanan arah dengan kecepatan dan sebanding dengan v². Karena v = √(v<sub>x</sub>² + v<sub>y</sub>²), gerak mendatar dan tegak tidak bisa lagi dihitung terpisah. Tidak ada rumus sederhana untuk jaraknya; simulasi memakai metode Runge-Kutta orde 4.',
      ],
      formulas: ['a<sub>x</sub> = −(g / v<sub>t</sub>²) v v<sub>x</sub>', 'a<sub>y</sub> = −g − (g / v<sub>t</sub>²) v v<sub>y</sub>'],
    },
    {
      heading: 'Satu angka yang menentukan: v₀ / v<sub>t</sub>',
      body: [
        'Semua sifat bola terkumpul di kecepatan terminalnya. Bila v₀ jauh lebih kecil dari v<sub>t</sub>, udara hampir tidak terasa. Bila sebanding atau lebih besar, udara menentukan lintasannya.',
      ],
    },
    {
      heading: 'Contoh hasil pada 25 m/s dan 45°',
      steps: [
        { text: 'Tanpa udara untuk semua bola:', formula: 'R = v₀² sin 2θ / g = 63,7 m' },
        { text: 'Peluru 7,26 kg, v<sub>t</sub> = 147,9 m/s: 62,3 m. Udara hampir tidak berpengaruh.' },
        { text: 'Sepak bola 0,43 kg, v<sub>t</sub> = 19,6 m/s: 30,6 m, kurang dari setengahnya.' },
        { text: 'Bola tenis meja 2,7 g, v<sub>t</sub> = 8,56 m/s: 11,4 m.' },
      ],
    },
    {
      heading: '45° bukan lagi yang terbaik',
      body: [
        'Bola yang terbang lebih rendah menempuh lintasan lebih pendek di udara, sehingga kehilangan kelajuan lebih sedikit. Sudut terbaik turun menjadi 39,5° untuk sepak bola dan 33,1° untuk bola tenis meja pada 25 m/s.',
        'Bola sungguhan juga bisa berputar dan mendapat gaya angkat (efek Magnus), yang tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Pilih sepak bola dan cari sudut dengan jarak terjauh. Cocokkan dengan sudut terbaik di layar.',
    'Turunkan kelajuan menjadi 5 m/s. Mengapa kedua lintasan hampir berimpit untuk sepak bola?',
    'Bandingkan ketiga bola pada pengaturan yang sama. Urutkan menurut kecepatan terminalnya.',
  ],
};

const manifest: ModuleManifest = {
  id: 'air-drag',
  title: 'Jatuh dan Terbang di Udara',
  summary: 'Jatuhkan bola di udara dan di ruang hampa, terjun dengan parasut, dan lihat udara mengubah lintasan bola yang dilempar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
