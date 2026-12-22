import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-xray-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/shadow'),
  sliders: [
    {
      id: 'energy',
      label: 'Energi foton',
      kind: 'choice',
      options: [
        { value: '30', label: '30 keV' },
        { value: '60', label: '60 keV' },
        { value: '100', label: '100 keV' },
      ],
      default: '60',
    },
    range('tissue', 'Tebal seluruhnya', 'cm', 5, 25, 1, 10),
    range('bone', 'Tebal tulang di dalamnya', 'cm', 0, 4, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Cahaya yang menembus tubuh',
      body: [
        'Sinar-X adalah gelombang elektromagnetik seperti cahaya, tetapi energinya jauh lebih besar. Sebagian menembus jaringan lunak. Tulang menyerap lebih banyak karena lebih rapat dan mengandung kalsium.',
        'Foto rontgen adalah foto bayangan. Tempat yang sedikit terkena sinar tampak terang, jadi tulang terlihat putih.',
      ],
    },
    {
      heading: 'Berkurang menurut perbandingan',
      body: ['Setiap lapisan setebal tertentu menyerap bagian yang sama dari sinar yang tersisa. Tebal yang menyisakan separuhnya disebut tebal paruh.'],
      formulas: ['I = I₀ e<sup>−μx</sup>', 'tebal paruh = 0,693 / μ'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 60 keV, tebal 10 cm, tulang 2 cm. Koefisiennya 0,2171 /cm untuk jaringan lunak dan 0,6044 /cm untuk tulang.'],
      steps: [
        { text: 'Lewat jaringan lunak saja:', formula: 'e<sup>−0,2171 × 10</sup> = 11,41%' },
        { text: 'Lewat 8 cm jaringan dan 2 cm tulang:', formula: 'e<sup>−(0,2171 × 8 + 0,6044 × 2)</sup> = 5,26%' },
        { text: 'Sinar di belakang tulang 2,17 kali lebih lemah. Perbedaan inilah yang membentuk gambar.' },
      ],
    },
    {
      heading: 'Mengapa dipakai seperlunya?',
      body: [
        'Sinar-X dapat mengionkan atom di dalam tubuh, sehingga penggunaannya dibatasi dan diatur oleh tenaga terlatih. Simulasi ini hanya menjelaskan fisikanya, bukan panduan pemeriksaan medis.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan kontras pada 30, 60, dan 100 keV. Energi mana yang paling jelas membedakan tulang?',
    'Pada 30 keV, berapa persen sinar yang sampai ke detektor? Apa kerugiannya?',
    'Atur tebal tulang ke 0. Apa yang hilang dari gambar?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tube'),
  sliders: [
    {
      id: 'target',
      label: 'Bahan target',
      kind: 'choice',
      options: [
        { value: 'cu', label: 'Tembaga' },
        { value: 'mo', label: 'Molibdenum' },
        { value: 'w', label: 'Tungsten' },
      ],
      default: 'w',
    },
    range('voltage', 'Tegangan tabung (V)', 'kV', 10, 150, 1, 100),
  ],
  lesson: [
    {
      heading: 'Membuat sinar-X',
      body: [
        'Elektron dari katode panas dipercepat tegangan tinggi lalu menumbuk target logam. Saat elektron direm mendadak, sebagian kecil energinya menjadi sinar-X. Sebagian besar, sekitar 99%, menjadi panas, sehingga target harus tahan panas dan didinginkan.',
      ],
    },
    {
      heading: 'Batas energi yang tajam',
      body: ['Elektron yang dipercepat tegangan V membawa energi eV. Satu foton tidak mungkin membawa energi lebih dari itu, jadi spektrumnya berhenti di satu panjang gelombang terpendek.'],
      formulas: ['eV = hf<sub>maks</sub> = hc / λ<sub>min</sub>', 'λ<sub>min</sub> = 1.239,8 / V, dengan λ dalam pm dan V dalam kV'],
      steps: [{ text: 'Contoh untuk 100 kV:', formula: 'λ<sub>min</sub> = 1.239,8 / 100 = 12,40 pm' }],
    },
    {
      heading: 'Garis khas tiap unsur',
      body: [
        'Bila energi elektron cukup besar, ia dapat mengeluarkan elektron terdalam atom target (kulit K). Elektron dari kulit lebih luar mengisi tempat kosong itu dan memancarkan foton dengan energi tertentu: garis Kα dari kulit L dan Kβ dari kulit M.',
        'Letak garis hanya bergantung pada unsurnya, bukan pada tegangan. Untuk tungsten, garis K baru muncul di atas 69,53 kV.',
      ],
    },
  ],
  tryThis: [
    'Pilih tungsten dan turunkan tegangan sampai garisnya hilang. Pada tegangan berapa?',
    'Ganti target pada tegangan yang sama. Apa yang berubah, dan apa yang tetap?',
    'Naikkan tegangan dua kali lipat. Bagaimana panjang gelombang terpendeknya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/bragg'),
  sliders: [
    {
      id: 'source',
      label: 'Sumber sinar-X',
      kind: 'choice',
      options: [
        { value: 'cu', label: 'Cu Kα (0,154 nm)' },
        { value: 'mo', label: 'Mo Kα (0,071 nm)' },
      ],
      default: 'cu',
    },
    range('spacing', 'Jarak antarbidang (d)', 'nm', 0.2, 0.6, 0.002, 0.282),
    range('angle', 'Sudut dari bidang (θ)', '°', 5, 80, 0.05, 15.85),
  ],
  lesson: [
    {
      heading: 'Kristal sebagai cermin berlapis',
      body: [
        'Panjang gelombang sinar-X kira-kira sebesar jarak antaratom, jadi kristal dapat membuatnya berinterferensi. Tiap bidang atom memantulkan sedikit sinar. Sinar dari bidang yang lebih dalam menempuh jalan tambahan (bagian kuning).',
        'Pantulan hanya kuat bila jalan tambahan itu tepat kelipatan bulat panjang gelombang.',
        'Tekan Mulai untuk melihat gelombang merambat. Gelombang kuning di kanan adalah jumlah dua pantulan: paling tinggi bila keduanya sefase, dan hilang bila berlawanan fase. Kristal nyata punya ribuan bidang, sehingga sedikit saja selisih fase sudah memadamkan pantulan; grafik bawah dihitung untuk 20 bidang.',
      ],
      formulas: ['nλ = 2d sin θ'],
    },
    {
      heading: 'Sudut diukur dari bidang',
      body: ['Pada optik biasa, sudut datang diukur dari garis normal. Pada hukum Bragg, θ diukur dari permukaan bidang kristal. Berkas dibelokkan sebesar 2θ dari arah semula.'],
    },
    {
      heading: 'Contoh: garam dapur',
      body: ['Jarak bidang pada kristal NaCl adalah 0,282 nm. Sumbernya Cu Kα, 0,15406 nm.'],
      steps: [
        { text: 'Orde pertama:', formula: 'sin θ = 0,15406 / (2 × 0,282) = 0,2732, jadi θ = 15,85°' },
        { text: 'Orde kedua dan ketiga:', formula: 'θ = 33,11° dan 55,03°' },
        { text: 'Orde keempat tidak ada karena sin θ akan lebih dari 1.' },
      ],
    },
    {
      heading: 'Untuk apa?',
      body: [
        'Dengan mengukur sudut pantulan kuat, jarak antarbidang dapat dihitung. Cara ini dipakai untuk menemukan susunan atom logam, mineral, protein, dan membantu mengungkap struktur DNA.',
        'Makin banyak bidang yang ikut memantulkan, makin tajam puncaknya.',
      ],
    },
  ],
  tryThis: [
    'Geser θ sedikit dari 15,85°. Seberapa cepat intensitasnya turun?',
    'Ganti sumber ke Mo Kα. Mengapa jumlah ordenya bertambah?',
    'Sebuah kristal memberi orde pertama Cu Kα di 14,2°. Cari jarak antarbidangnya.',
  ],
};

const manifest: ModuleManifest = {
  id: 'xray',
  title: 'Sinar-X: Bayangan, Tabung, dan Kristal',
  summary: 'Lihat mengapa tulang tampak putih di foto rontgen, bagaimana tabung menghasilkan sinar-X, dan cara kristal mengungkap susunan atomnya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
