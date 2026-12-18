import type { LevelConfig, ModuleManifest } from '@/core/types';

// Linear motion module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Bodies are points, constant acceleration in each scene, 1D only.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/uniform'),
  sliders: [
    { id: 'velocity', label: 'Kecepatan (negatif = ke kiri)', kind: 'range', unit: 'm/s', min: -8, max: 8, step: 1, default: 3 },
    { id: 'x0', label: 'Posisi awal', kind: 'range', unit: 'm', min: -20, max: 20, step: 5, default: -15 },
  ],
  lesson: [
    {
      heading: 'Posisi dan perpindahan',
      body: [
        'Untuk menjelaskan gerak lurus, kita pilih satu garis dan satu titik acuan (x = 0). Posisi x adalah letak benda pada garis itu: positif di sebelah kanan acuan, negatif di sebelah kiri. Satuannya meter (m).',
        'Perpindahan adalah perubahan posisi, Δx = x akhir − x awal. Perpindahan punya arah (tanda + atau −), sedangkan jarak tempuh adalah panjang lintasan yang sebenarnya dilalui dan tidak pernah negatif.',
      ],
    },
    {
      heading: 'Kecepatan dan laju',
      body: [
        'Kecepatan v menyatakan seberapa cepat posisi berubah dan ke mana arahnya. Tanda negatif berarti benda bergerak ke arah −x (ke kiri). Laju adalah besar kecepatannya, |v|, jadi tidak pernah negatif. Satuan keduanya m/s.',
      ],
    },
    {
      heading: 'Gerak lurus beraturan (GLB)',
      body: ['GLB adalah gerak pada garis lurus dengan kecepatan tetap. Karena v tidak berubah, posisi berubah dalam jumlah yang sama setiap detik (bertambah bila v positif, berkurang bila v negatif).'],
      formulas: ['x = x<sub>0</sub> + v · t'],
      steps: [
        { text: 'Contoh: x₀ = −15 m, v = 3 m/s, t = 10 s.', formula: 'x = −15 + 3 × 10 = 15 m' },
        { text: 'Perpindahannya:', formula: 'Δx = 15 − (−15) = 30 m (ke kanan)' },
        { text: 'Karena tidak berbalik arah, jarak tempuhnya sama dengan besar perpindahan: |v| · t = 3 × 10 = 30 m.' },
      ],
    },
    {
      heading: 'Grafik posisi terhadap waktu',
      body: [
        'Pada grafik x–t, GLB berupa garis lurus. Kemiringan garis (perubahan x dibagi perubahan t) sama dengan kecepatan: makin curam, makin cepat; garis turun berarti bergerak ke arah −x; garis mendatar berarti diam. Titik tempat garis memotong sumbu tegak (posisi) pada t = 0 adalah posisi awal.',
        'Ingat: grafik ini bukan lintasan. Mobil tetap bergerak lurus di jalannya; grafik hanya menggambar posisinya dari waktu ke waktu.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Penggaris di jalan menunjukkan posisi. Titik-titik di jalan ditandai tiap satu detik: jarak antar titik selalu sama karena kecepatannya tetap. Garis putus-putus pada grafik adalah seluruh gerak (10 detik), garis penuh adalah yang sudah terjadi. Skala penggaris dan grafik menyesuaikan pengaturanmu, jadi bandingkan lewat angka di bawah gambar.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Berapa posisi mobil setelah 10 detik? Cocokkah dengan x₀ + v · t?',
    'Ubah kecepatan menjadi negatif. Ke mana mobil bergerak, dan bagaimana arah garis pada grafik?',
    'Naikkan kecepatan dari 2 ke 4 m/s. Apa yang terjadi pada kemiringan grafik dan pada jarak antar titik di jalan?',
    'Atur kecepatan 0. Seperti apa grafiknya, dan berapa kemiringannya?',
    'Ubah hanya posisi awal. Bagian grafik mana yang bergeser, dan bagian mana yang tetap (kemiringannya)?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/accelerated'),
  sliders: [
    { id: 'acceleration', label: 'Percepatan', kind: 'range', unit: 'm/s²', min: -4, max: 4, step: 0.5, default: 2 },
    { id: 'v0', label: 'Kecepatan awal', kind: 'range', unit: 'm/s', min: -10, max: 10, step: 1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Percepatan',
      body: [
        'Percepatan a menyatakan seberapa cepat kecepatan berubah: a = Δv / Δt, satuan m/s². Percepatan 2 m/s² berarti kecepatan bertambah 2 m/s setiap detik.',
        'Percepatan negatif tidak otomatis berarti melambat. Benda melambat hanya bila a berlawanan arah dengan v (tandanya berbeda). Bila v dan a sama-sama negatif, benda bergerak ke kiri dan makin cepat.',
      ],
    },
    {
      heading: 'Gerak lurus berubah beraturan (GLBB)',
      body: ['GLBB adalah gerak lurus dengan percepatan tetap. Rumusnya, dengan posisi awal x₀ = 0 di simulasi ini:'],
      formulas: ['v = v<sub>0</sub> + a · t', 'x = v<sub>0</sub> · t + ½ · a · t²'],
      steps: [
        { text: 'Contoh: v₀ = 2 m/s, a = 2 m/s², t = 4 s.', formula: 'v = 2 + 2 × 4 = 10 m/s' },
        { text: 'Posisinya:', formula: 'x = 2 × 4 + ½ × 2 × 4² = 8 + 16 = 24 m' },
      ],
    },
    {
      heading: 'Dua grafik yang berbeda bentuk',
      body: [
        'Grafik v–t berupa garis lurus: kemiringannya adalah percepatan a, dan titik potongnya dengan sumbu v adalah v₀. Grafik x–t berupa parabola: kemiringannya (kecepatan sesaat) terus berubah, sehingga kurvanya melengkung.',
      ],
    },
    {
      heading: 'Luas di bawah grafik v–t',
      body: [
        'Luas daerah antara grafik v–t dan sumbu waktu sama dengan perpindahan. Luas di atas sumbu dihitung positif, luas di bawah sumbu dihitung negatif. Pada simulasi, daerah hijau adalah luas positif dan daerah merah adalah luas negatif.',
      ],
      steps: [
        { text: 'Contoh dengan v₀ = 2 m/s dan a = 2 m/s² selama 4 s: grafik v–t berupa trapesium dengan sisi sejajar 2 m/s dan 10 m/s.', formula: 'luas = ½ × (2 + 10) × 4 = 24 m' },
        { text: 'Hasilnya sama dengan x = 24 m dari rumus di atas.' },
      ],
    },
    {
      heading: 'Titik balik: v = 0 bukan a = 0',
      body: [
        'Bila v₀ dan a berlawanan arah, benda melambat, berhenti sesaat, lalu berbalik. Di titik balik kecepatannya nol tetapi percepatannya tetap tidak nol, karena kecepatan masih terus berubah.',
        'Waktu titik balik didapat dari v = 0, yaitu t = −v₀ / a.',
      ],
      steps: [
        { text: 'Contoh: v₀ = 10 m/s, a = −2 m/s². Titik balik terjadi pada', formula: 't = −10 / (−2) = 5 s, x = 10 × 5 + ½ × (−2) × 5² = 25 m' },
        { text: 'Pada t = 8 s posisinya', formula: 'x = 10 × 8 + ½ × (−2) × 8² = 16 m' },
        { text: 'Perpindahannya 16 m, tetapi jarak tempuhnya 25 m maju ditambah 9 m mundur:', formula: '25 + 9 = 34 m' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Mobil selalu mulai dari x = 0. Garis putus-putus pada grafik menunjukkan seluruh gerak 8 detik, garis penuh yang sudah terjadi. Titik merah menandai titik balik. Skala penggaris dan grafik menyesuaikan pengaturanmu, jadi bandingkan lewat angka di bawah gambar. Simulasi ini mengabaikan hambatan dan menganggap percepatan tetap.',
      ],
    },
  ],
  tryThis: [
    'Atur percepatan 2 m/s² dan kecepatan awal 0. Bagaimana bentuk grafik x–t dan v–t? Berapa luas di bawah grafik v–t setelah 4 detik?',
    'Atur kecepatan awal 10 m/s dan percepatan −2 m/s². Kapan mobil berhenti sesaat? Berapa percepatannya saat itu?',
    'Pada pengaturan yang sama, bandingkan perpindahan dan jarak tempuh di akhir 8 detik. Mengapa berbeda?',
    'Atur kecepatan awal −6 m/s dan percepatan −2 m/s². Mobil bergerak ke kiri dengan percepatan negatif: melambat atau makin cepat?',
    'Atur percepatan 0. Gerak apa yang kamu lihat, dan seperti apa grafik v–t-nya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chase'),
  sliders: [
    { id: 'gap', label: 'Jarak awal B di depan A (d)', kind: 'range', unit: 'm', min: 20, max: 200, step: 20, default: 100 },
    { id: 'vA', label: 'Kecepatan mobil A (tetap)', kind: 'range', unit: 'm/s', min: 5, max: 30, step: 1, default: 20 },
    { id: 'vB0', label: 'Kecepatan awal mobil B', kind: 'range', unit: 'm/s', min: 0, max: 20, step: 1, default: 5 },
    { id: 'aB', label: 'Percepatan mobil B', kind: 'range', unit: 'm/s²', min: 0, max: 2, step: 0.5, default: 1 },
  ],
  lesson: [
    {
      heading: 'Dua benda, satu garis',
      body: [
        'Untuk dua benda yang bergerak, kita tulis posisi masing-masing sebagai fungsi waktu pada acuan yang sama. Di sini mobil A mulai di x = 0 dengan kecepatan tetap, dan mobil B mulai d meter di depannya dengan kecepatan awal dan percepatan.',
      ],
      formulas: ['x<sub>A</sub> = v<sub>A</sub> · t', 'x<sub>B</sub> = d + v<sub>B0</sub> · t + ½ · a<sub>B</sub> · t²'],
    },
    {
      heading: 'Kapan mereka bertemu?',
      body: [
        'Bertemu berarti berada di posisi yang sama pada saat yang sama: x_A = x_B. Pada grafik x–t, ini adalah titik tempat kedua kurva berpotongan.',
        'Menyamakan kedua rumus memberi persamaan kuadrat dalam t:',
      ],
      formulas: ['½ · a<sub>B</sub> · t² − (v<sub>A</sub> − v<sub>B0</sub>) · t + d = 0'],
      steps: [
        { text: 'Contoh pengaturan awal: d = 100 m, v_A = 20 m/s, v_B0 = 5 m/s, a_B = 1 m/s².', formula: '½ t² − 15 t + 100 = 0  →  t² − 30 t + 200 = 0' },
        { text: 'Pemfaktorannya:', formula: '(t − 10)(t − 20) = 0  →  t = 10 s dan t = 20 s' },
        { text: 'Di t = 10 s: x_A = 200 m dan x_B = 100 + 50 + 50 = 200 m. Di t = 20 s: x_A = 400 m dan x_B = 100 + 100 + 200 = 400 m.' },
      ],
    },
    {
      heading: 'Bisa nol, satu, atau dua kali bertemu',
      body: [
        'Persamaan kuadrat bisa punya dua akar, satu akar, atau tidak punya akar nyata. Bila a_B = 0, kedua posisi berupa garis lurus sehingga paling banyak bertemu satu kali (hanya bila v_A > v_B0). Bila a_B > 0, B terus dipercepat sehingga ada tiga kemungkinan, ditentukan oleh nilai diskriminan dengan p = v_A − v_B0 (kecepatan A relatif terhadap B di awal):',
      ],
      steps: [
        { text: 'p² − 2 · a_B · d > 0 dan p > 0: dua pertemuan. A menyusul B, lalu B yang dipercepat menyusul balik.' },
        { text: 'p² − 2 · a_B · d = 0 dan p > 0: A hanya menyentuh B satu saat lalu B kembali di depan.' },
        { text: 'p² − 2 · a_B · d < 0, atau p ≤ 0: tidak pernah bertemu.' },
        { text: 'Contoh awal: p = 15, p² − 2 · 1 · 100 = 225 − 200 = 25 > 0, jadi dua pertemuan (cocok dengan t = 10 s dan 20 s).' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Mobil B ada di jalur atas, mobil A di jalur bawah, supaya posisi keduanya mudah dibandingkan. Garis putus-putus putih di jalan dan titik putih bernomor di grafik muncul saat mereka bertemu. Lamanya simulasi menyesuaikan pengaturan agar semua pertemuan terlihat (bila lebih dari 20 detik, animasi dipercepat); skala penggaris dan grafik juga menyesuaikan, jadi bandingkan lewat angka di bawah gambar. Mobil dianggap titik dan hambatan diabaikan; B tidak pernah melambat.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Berapa kali mereka bertemu, dan pada detik berapa? Cocokkah dengan hitungan di penjelasan?',
    'Atur percepatan B menjadi 0. Berapa kali mereka bertemu sekarang, dan mengapa hanya sekali?',
    'Perbesar percepatan B sampai 2 m/s² dengan pengaturan lainnya tetap. Apa yang terjadi pada jumlah pertemuan? Hitung p² − 2·a_B·d untuk memeriksanya.',
    'Cari satu pengaturan sehingga A tidak pernah bertemu B. Ada berapa cara untuk mencapainya (mengubah v_A, v_B0, d, atau a_B)?',
    'Perkecil jarak awal dari 100 m menjadi 60 m. Apa yang terjadi pada waktu pertemuan pertama? Lalu naikkan menjadi 140 m: apakah mereka masih bertemu? Periksa dengan p² − 2·a_B·d.',
  ],
};

const manifest: ModuleManifest = {
  id: 'linear-motion',
  title: 'Gerak Lurus',
  summary: 'Jalankan mobil dan lihat grafik posisinya terbentuk, dari kecepatan tetap, percepatan tetap, sampai dua mobil yang berkejaran.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
