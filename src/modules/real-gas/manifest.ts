import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-real-gas-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/molecules'),
  sliders: [
    {
      id: 'gas',
      label: 'Gas',
      kind: 'choice',
      options: [
        { value: 'n2', label: 'Nitrogen' },
        { value: 'co2', label: 'Karbon dioksida' },
        { value: 'he', label: 'Helium' },
      ],
      default: 'co2',
    },
    range('volume', 'Isi untuk 1 mol', 'L', 0.08, 1, 0.02, 0.3),
    range('temperature', 'Suhu', 'K', 250, 500, 10, 300),
  ],
  lesson: [
    {
      heading: 'Dua hal yang diabaikan gas ideal',
      body: [
        'Rumus gas ideal menganggap molekul hanya titik tanpa ukuran dan tidak saling menarik. Pada udara biasa anggapan ini hampir benar, karena jarak antarmolekulnya jauh.',
        'Tekan Mulai untuk melihat molekulnya bergerak dan bertumbukan.',
      ],
    },
    {
      heading: 'Molekul butuh tempat',
      body: [
        'Bila gas dimampatkan, sebagian ruangnya sudah terisi molekul lain. Ruang geraknya menyempit, dinding lebih sering ditumbuk, dan tekanannya lebih besar daripada perkiraan rumus gas ideal.',
      ],
    },
    {
      heading: 'Molekul saling menarik',
      body: [
        'Molekul yang berdekatan saling menarik lemah. Molekul yang hendak menumbuk dinding ditahan oleh teman-temannya, jadi tekanannya lebih kecil. Pengaruh ini paling terasa pada suhu rendah, saat molekulnya lambat.',
      ],
    },
    {
      heading: 'Persamaan van der Waals',
      body: [
        'Pada tahun 1873 Johannes van der Waals menambahkan dua koreksi: b untuk ukuran molekul dan a untuk tarikannya.',
      ],
      formulas: ['P = R T / (V − b) − a / V²'],
      steps: [
        { text: 'Karbon dioksida, 0,3 L tiap mol, 300 K:', formula: 'P = 24,94 / (0,3 − 0,0427) − 3,6 / 0,3²' },
        { text: 'Hasilnya:', formula: '96,9 − 40 = 57 bar' },
        { text: 'Rumus gas ideal:', formula: '24,94 / 0,3 = 83 bar' },
      ],
    },
    {
      heading: 'Setiap gas berbeda',
      body: [
        'Molekul karbon dioksida saling menarik lebih kuat daripada nitrogen. Pada 300 K dan 0,3 L, nitrogen bertekanan 80 bar, hampir sama dengan gas ideal, sedangkan karbon dioksida hanya 57 bar. Atom helium hampir tidak saling menarik, jadi tekanannya selalu lebih besar daripada gas ideal.',
      ],
    },
  ],
  tryThis: [
    'Setel nitrogen 300 K, lalu kecilkan isinya dari 1 L ke 0,1 L. Kapan tarikannya menang dan kapan ukurannya menang?',
    'Pilih karbon dioksida 0,2 L dan naikkan suhunya ke 500 K. Mengapa tekanannya lebih dekat ke gas ideal?',
    'Pilih karbon dioksida, 250 K, 0,2 L. Apa yang terjadi pada sebagian molekulnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/isotherm'),
  sliders: [
    {
      id: 'gas',
      label: 'Zat',
      kind: 'choice',
      options: [
        { value: 'co2', label: 'Karbon dioksida' },
        { value: 'n2', label: 'Nitrogen' },
        { value: 'h2o', label: 'Air' },
      ],
      default: 'co2',
    },
    range('temperature', 'Suhu dibanding suhu kritis', '%', 85, 120, 1, 90),
    range('volume', 'Volume dibanding volume kritis', 'kali', 0.5, 4, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Menekan gas pada suhu tetap',
      body: [
        'Gas ditekan pelan-pelan sambil suhunya dijaga tetap. Mula-mula tekanannya naik. Bila suhunya cukup rendah, pada satu saat muncul cairan.',
        'Tekan Mulai untuk mendorong pistonnya dari 4 sampai 0,5 kali volume kritis.',
      ],
    },
    {
      heading: 'Tekanan yang tidak mau naik',
      body: [
        'Selama cairan dan gas ada bersama, menekan piston hanya mengubah gas menjadi cairan. Tekanannya tetap. Setelah semuanya cair, tekanannya melonjak karena cairan sulit dimampatkan.',
      ],
      steps: [
        { text: 'Karbon dioksida pada 90% suhu kritis, 271 K:', formula: 'mencair pada 47 bar' },
        { text: 'Pada 1,5 kali volume kritis:', formula: '49% molekulnya sudah cair' },
      ],
    },
    {
      heading: 'Aturan luas sama',
      body: [
        'Persamaan van der Waals memberi kurva bergelombang di daerah ini, bukan garis datar. James Clerk Maxwell menunjukkan letak garis datarnya: kedua daerah di antara garis dan gelombang harus sama luas.',
      ],
      formulas: ['luas di atas garis = luas di bawah garis'],
    },
    {
      heading: 'Titik kritis',
      body: [
        'Makin tinggi suhunya, makin pendek garis datarnya. Pada suhu kritis garis itu lenyap. Di atasnya, gas yang dimampatkan menjadi makin padat tanpa pernah terbentuk permukaan cairan.',
      ],
      formulas: ['V<sub>k</sub> = 3b', 'T<sub>k</sub> = 8a / (27 R b)', 'P<sub>k</sub> = a / (27 b²)'],
      steps: [
        { text: 'Karbon dioksida:', formula: 'T<sub>k</sub> = 301 K, P<sub>k</sub> = 73 bar' },
        { text: 'Hasil pengukuran:', formula: '304 K dan 74 bar' },
      ],
    },
    {
      heading: 'Tabung di sekitar kita',
      body: [
        'Tabung pemadam karbon dioksida pada suhu ruang berisi cairan dan gas, karena suhu kritisnya 31 °C. Nitrogen dan oksigen di tabung biasa tetap berupa gas, sekuat apa pun ditekan, karena suhu kritisnya jauh di bawah suhu ruang.',
      ],
    },
  ],
  tryThis: [
    'Pada 90%, tekan dari 4 kali volume kritis. Di volume berapa cairan pertama muncul, dan kapan semuanya cair?',
    'Naikkan suhu dari 85% ke 99%. Apa yang terjadi pada panjang garis datarnya?',
    'Pilih nitrogen pada 120%. Bisakah dicairkan hanya dengan ditekan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/linde'),
  sliders: [
    {
      id: 'gas',
      label: 'Gas',
      kind: 'choice',
      options: [
        { value: 'n2', label: 'Nitrogen' },
        { value: 'o2', label: 'Oksigen' },
        { value: 'h2', label: 'Hidrogen' },
        { value: 'he', label: 'Helium' },
      ],
      default: 'n2',
    },
    {
      id: 'exchanger',
      label: 'Penukar kalor',
      kind: 'choice',
      options: [
        { value: 'on', label: 'Ada' },
        { value: 'off', label: 'Tidak ada' },
      ],
      default: 'on',
    },
    range('pressure', 'Tekanan masuk', 'bar', 20, 200, 10, 200),
    range('start', 'Suhu awal', 'K', 20, 400, 10, 300),
  ],
  lesson: [
    {
      heading: 'Mendinginkan tanpa kulkas',
      body: [
        'Gas bertekanan tinggi dialirkan lewat katup yang sangat sempit. Di sebelah katup tekanannya rendah, jadi gasnya mengembang. Tidak ada kalor yang masuk dan tidak ada mesin yang diputar, tetapi suhunya berubah. Ini efek Joule–Thomson.',
        'Tekan Mulai untuk melihat gasnya berputar di dalam mesin.',
      ],
    },
    {
      heading: 'Mengapa menjadi dingin?',
      body: [
        'Saat menjauh, molekul harus melawan tarikan satu sama lain. Energinya diambil dari gerak mereka, jadi mereka melambat. Gas ideal tidak punya tarikan, sehingga suhunya tidak berubah.',
      ],
      formulas: ['H<sub>sebelum</sub> = H<sub>sesudah</sub>'],
      steps: [
        { text: 'Nitrogen 300 K, 200 bar ke 1 bar:', formula: 'turun menjadi 264 K dalam model ini' },
        { text: 'Hasil pengukuran:', formula: 'sekitar 270 K' },
      ],
    },
    {
      heading: 'Suhu inversi',
      body: [
        'Pada suhu tinggi, tolakan karena ukuran molekul lebih berperan daripada tarikan, dan gasnya malah menghangat. Batasnya untuk gas renggang disebut suhu inversi.',
      ],
      formulas: ['T<sub>inversi</sub> = 2a / (R b) = 27/4 T<sub>k</sub>'],
      steps: [
        { text: 'Nitrogen:', formula: '852 K menurut model, 621 K menurut pengukuran' },
        { text: 'Hidrogen:', formula: '224 K' },
        { text: 'Helium:', formula: '35 K menurut model, sekitar 40 K menurut pengukuran' },
      ],
    },
    {
      heading: 'Menumpuk dingin sedikit demi sedikit',
      body: [
        'Satu kali lewat katup belum cukup. Pada mesin Linde, gas dingin yang keluar dialirkan kembali di samping gas yang baru datang. Gas berikutnya menjadi lebih dingin sebelum sampai ke katup, dan seterusnya sampai mencair.',
      ],
      steps: [
        { text: 'Nitrogen 200 bar, putaran 1 sampai 4:', formula: '300 → 264 → 219 → 161 → 85 K' },
        { text: 'Putaran ke-5:', formula: 'mulai mencair' },
      ],
    },
    {
      heading: 'Dipakai untuk apa?',
      body: [
        'William Hampson dan Carl von Linde mematenkan cara ini pada tahun 1895. Udara cair kemudian dipisahkan menjadi nitrogen, oksigen, dan argon. Hidrogen dan helium harus didinginkan lebih dulu dengan cara lain sebelum cara ini bisa dipakai.',
      ],
    },
  ],
  tryThis: [
    'Matikan penukar kalornya. Berapa suhu akhirnya, dan mengapa tidak turun lagi?',
    'Pilih hidrogen pada 300 K, lalu turunkan suhu awalnya ke 80 K. Apa bedanya?',
    'Turunkan tekanan masuk nitrogen dari 200 ke 50 bar. Berapa putaran sampai mencair?',
  ],
};

const manifest: ModuleManifest = {
  id: 'real-gas',
  title: 'Gas Nyata',
  summary: 'Lihat ukuran dan tarikan molekul mengacaukan rumus gas ideal, tekan gas sampai mencair, lalu dinginkan gas lewat katup sempit sampai menjadi cairan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
