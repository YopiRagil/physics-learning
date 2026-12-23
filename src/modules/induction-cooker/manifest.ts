import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-induction-cooker-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/stoves'),
  sliders: [
    {
      id: 'stove',
      label: 'Jenis kompor',
      kind: 'choice',
      options: [
        { value: 'induction', label: 'Induksi' },
        { value: 'coil', label: 'Listrik' },
        { value: 'gas', label: 'Gas' },
      ],
      default: 'induction',
    },
    range('power', 'Daya masuk', 'W', 500, 2000, 100, 1200),
    range('litres', 'Isi air', 'liter', 0.5, 3, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Panci yang memanaskan dirinya sendiri',
      body: [
        'Di bawah kaca kompor induksi ada kumparan. Arusnya berbalik arah puluhan ribu kali tiap detik dan membuat medan magnet yang terus berubah. Medan itu membangkitkan arus di dasar panci, dan arus itu memanaskan logamnya.',
        'Tekan Mulai untuk mendidihkan air.',
      ],
    },
    {
      heading: 'Mengapa lebih hemat',
      body: [
        'Api gas memanaskan udara, dan banyak udara panas lewat di samping panci. Pada kompor induksi, kalor muncul langsung di dalam logam panci.',
      ],
      formulas: ['t = m c ΔT / (η P)'],
      steps: [
        { text: 'Induksi, 1,5 liter, 1.200 W:', formula: '1,5 × 4.186 × 72 / (0,74 × 1.200) = 509 detik' },
        { text: 'Gas dengan daya sama:', formula: '942 detik' },
      ],
    },
    {
      heading: 'Kacanya tidak ikut panas?',
      body: [
        'Kaca bukan penghantar listrik, jadi tidak ada arus di dalamnya. Namun kaca tetap menjadi panas karena menempel pada panci yang panas. Jangan menyentuhnya setelah memasak.',
      ],
    },
    {
      heading: 'Bedanya dengan kompor listrik',
      body: [
        'Kompor listrik biasa memanaskan kawat, lalu kawat memanaskan panci. Selisih efisiensinya kecil bila pancinya besar, tetapi kompor induksi lebih cepat menanggapi saat dayanya diubah.',
      ],
    },
    {
      heading: 'Hemat energi belum tentu hemat biaya',
      body: [
        'Harga satu kWh listrik dan satu kWh gas berbeda. Untuk membandingkan biaya, kalikan energi yang dipakai dengan harganya di tempatmu.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan energi yang dipakai kompor induksi dan gas untuk 1,5 liter air.',
    'Gandakan daya dari 600 W ke 1.200 W. Apa yang terjadi dengan waktunya, dan dengan energinya?',
    'Berapa watt yang terbuang ke dapur oleh kompor gas 2.000 W?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/skin'),
  sliders: [
    {
      id: 'metal',
      label: 'Bahan panci',
      kind: 'choice',
      options: [
        { value: 'steel', label: 'Baja karbon' },
        { value: 'stainless', label: 'Nirkarat 304' },
        { value: 'aluminium', label: 'Aluminium' },
        { value: 'copper', label: 'Tembaga' },
      ],
      default: 'steel',
    },
    range('frequency', 'Frekuensi', 'kHz', 20, 100, 1, 24),
    range('thickness', 'Tebal dasar', 'mm', 0.5, 5, 0.1, 3),
  ],
  lesson: [
    {
      heading: 'Arus yang menepi ke kulit',
      body: [
        'Arus bolak-balik di dalam logam membuat medannya sendiri yang melawan medan dari kumparan. Akibatnya arus terkumpul di lapisan tipis di permukaan. Tebal lapisan itu disebut kedalaman kulit.',
        'Tekan Mulai untuk melihat arusnya bergoyang.',
      ],
      formulas: ['δ = √[ρ / (π f μ<sub>0</sub> μ<sub>r</sub>)]'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Di kedalaman δ, kuat arusnya tinggal 37%.',
      ],
      steps: [
        { text: 'Baja karbon 24 kHz, ρ = 2,3 × 10<sup>−7</sup>, μ<sub>r</sub> = 200:', formula: 'δ = 0,11 mm' },
        { text: 'Aluminium 24 kHz, ρ = 2,85 × 10<sup>−8</sup>, μ<sub>r</sub> = 1:', formula: 'δ = 0,55 mm' },
      ],
    },
    {
      heading: 'Kulit tipis berarti hambatan besar',
      body: [
        'Arus yang sama harus lewat di lapisan yang sangat tipis, jadi hambatannya besar dan panasnya banyak.',
      ],
      formulas: ['R<sub>permukaan</sub> ≈ ρ / δ'],
      steps: [
        { text: 'Baja karbon:', formula: '2,1 mΩ' },
        { text: 'Aluminium:', formula: '0,052 mΩ, sekitar 40 kali lebih kecil' },
      ],
    },
    {
      heading: 'Mengapa panci aluminium ditolak',
      body: [
        'Hambatan aluminium hampir sekecil hambatan kumparan tembaganya sendiri. Hampir separuh panasnya muncul di kumparan, dan arusnya harus lebih dari enam kali lebih besar. Kompor mengenali hal ini lalu mati.',
      ],
    },
    {
      heading: 'Jalan keluarnya',
      body: [
        'Banyak panci aluminium diberi lapisan baja bermagnet di dasarnya. Uji dengan magnet kulkas: bila menempel, pancinya cocok. Baja nirkarat 304 tidak bermagnet, tetapi dasarnya yang tipis masih bisa dipanaskan oleh sebagian kompor.',
      ],
    },
  ],
  tryThis: [
    'Pilih Nirkarat 304 dan tipiskan dasarnya menjadi 1 mm. Mengapa arus yang dibutuhkan turun?',
    'Naikkan frekuensi dari 25 kHz ke 100 kHz. Menjadi berapa kali kedalaman kulitnya?',
    'Pilih Tembaga. Mengapa tepat separuh panasnya ada di panci bila dasarnya tebal?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/charging'),
  sliders: [
    range('gap', 'Jarak kumparan', 'mm', 2, 50, 1, 5),
    range('offset', 'Pergeseran ke samping', 'mm', 0, 40, 1, 0),
    range('quality', 'Faktor kualitas Q', '', 10, 200, 5, 50),
  ],
  lesson: [
    {
      heading: 'Transformator tanpa inti',
      body: [
        'Alas pengisi dan ponsel masing-masing punya kumparan datar. Arus bolak-balik di alas membuat medan yang menembus kumparan ponsel dan membangkitkan tegangan. Sistem Qi memakai frekuensi sekitar 100 sampai 200 kHz.',
        'Tekan Mulai untuk menyalakan medannya.',
      ],
    },
    {
      heading: 'Kopling',
      body: [
        'Kopling k menunjukkan seberapa besar bagian medan yang dibagi bersama, dari 0 sampai 1. Nilainya turun cepat bila jaraknya sebanding dengan jari-jari kumparan.',
      ],
      formulas: ['k = M / √(L<sub>1</sub> L<sub>2</sub>)'],
      steps: [
        { text: 'Jarak 5 mm:', formula: 'k = 0,79' },
        { text: 'Jarak 40 mm:', formula: 'k = 0,08' },
      ],
    },
    {
      heading: 'Resonansi menolong kopling yang lemah',
      body: [
        'Kedua kumparan diberi kapasitor supaya beresonansi pada frekuensi yang sama. Faktor kualitas Q menunjukkan kecilnya rugi di kumparan. Yang menentukan adalah hasil kali kopling dan Q.',
      ],
      formulas: ['U = k √(Q<sub>1</sub> Q<sub>2</sub>)', 'η<sub>maks</sub> = U<sup>2</sup> / (1 + √(1 + U<sup>2</sup>))<sup>2</sup>'],
      steps: [
        { text: 'k = 0,0796 dan Q = 50:', formula: 'U = 3,98, jadi η = 61%' },
        { text: 'k = 0,0796 dan Q = 200:', formula: 'U = 15,9, jadi η = 88%' },
      ],
    },
    {
      heading: 'Mengapa posisi penting',
      body: [
        'Bila ponsel bergeser, sebagian garis medan menembus kumparan ke atas dan sebagian ke bawah. Pada pergeseran tertentu keduanya saling menghapus dan koplingnya nol. Karena itu pengisi yang lebih baru memakai magnet untuk menempatkan ponsel.',
      ],
    },
    {
      heading: 'Harga kenyamanan',
      body: [
        'Efisiensi di layar hanya untuk kumparannya. Dalam satu pengujian ponsel, pengisian nirkabel memakai energi sekitar 40% lebih banyak daripada kabel, dan 80% lebih banyak bila posisinya meleset. Energi yang hilang menjadi panas di ponsel dan alasnya.',
      ],
    },
  ],
  tryThis: [
    'Pada jarak 5 mm, geser ponsel perlahan. Di sekitar pergeseran berapa koplingnya hampir nol?',
    'Setel jarak 40 mm. Berapa Q yang dibutuhkan supaya efisiensinya di atas 80%?',
    'Pada jarak 5 mm, ubah Q dari 50 menjadi 200. Mengapa hasilnya hampir sama?',
  ],
};

const manifest: ModuleManifest = {
  id: 'induction-cooker',
  title: 'Kompor Induksi dan Pengisian Nirkabel',
  summary: 'Panaskan panci dengan medan magnet, cari tahu mengapa panci aluminium ditolak, dan isi ponsel tanpa kabel.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
