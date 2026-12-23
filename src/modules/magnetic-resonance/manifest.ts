import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-magnetic-resonance-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/spin'),
  sliders: [
    range('field', 'Medan magnet (B₀)', 'T', 0.5, 3, 0.5, 1.5),
    {
      id: 'radio',
      label: 'Frekuensi gelombang radio',
      kind: 'choice',
      options: [
        { value: 'low', label: '5% terlalu rendah' },
        { value: 'match', label: 'Tepat sama' },
        { value: 'high', label: '5% terlalu tinggi' },
      ],
      default: 'match',
    },
  ],
  lesson: [
    {
      heading: 'Proton seperti magnet kecil yang berputar',
      body: [
        'Tubuh banyak mengandung air, dan inti hidrogen di dalam air adalah satu proton. Tiap proton berlaku seperti magnet kecil. Di dalam medan magnet kuat, sedikit lebih banyak proton searah medan, sehingga jumlahnya membentuk satu panah: magnetisasi.',
        'Panah yang miring akan berputar mengelilingi medan, mirip gasing. Frekuensinya disebut frekuensi Larmor.',
      ],
      formulas: ['f = γ̄ B₀', 'γ̄ = 42,58 MHz/T untuk proton'],
    },
    {
      heading: 'Resonansi: dorongan yang seirama',
      body: [
        'Tekan Mulai. Gelombang radio yang frekuensinya sama mendorong panah tepat pada saat yang benar di tiap putaran, seperti mendorong ayunan. Panah pun rebah. Bila frekuensinya meleset, dorongannya saling menghapus.',
      ],
    },
    {
      heading: 'Dari mana sinyalnya?',
      body: [
        'Panah yang rebah adalah magnet yang berputar. Magnet yang berputar di dekat kumparan menimbulkan tegangan, sama seperti pada generator. Tegangan inilah yang diukur.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Medan 1,5 T.',
      ],
      steps: [
        { text: 'Frekuensi putar proton:', formula: '42,58 × 1,5 = 63,87 MHz' },
        { text: 'Kelebihan proton searah medan pada 37 °C:', formula: 'h f / (2 k T) = 4,9 tiap sejuta' },
      ],
    },
    {
      heading: 'Mengapa medannya harus kuat?',
      body: [
        'Kelebihan proton itu sangat kecil, tetapi bertambah sebanding dengan medan. Medan lebih kuat memberi sinyal lebih kuat. Modul ini hanya membahas fisikanya; pertanyaan tentang pemeriksaan medis sebaiknya diajukan kepada dokter atau petugas radiologi.',
      ],
    },
  ],
  tryThis: [
    'Pilih radio yang terlalu rendah. Seberapa jauh panahnya rebah?',
    'Berapa frekuensi yang dibutuhkan pada 3 T?',
    'Mengapa gelombang radio yang sama tidak cocok untuk mesin dengan medan berbeda?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/relaxation'),
  sliders: [
    range('flip', 'Sudut rebah (α)', '°', 30, 180, 10, 90),
    {
      id: 'material',
      label: 'Bahan',
      kind: 'choice',
      options: [
        { value: 'fat', label: 'Lemak' },
        { value: 'white', label: 'Materi putih otak' },
        { value: 'gray', label: 'Materi kelabu otak' },
        { value: 'fluid', label: 'Cairan otak' },
      ],
      default: 'white',
    },
  ],
  lesson: [
    {
      heading: 'Dua pemulihan yang berbeda',
      body: [
        'Setelah gelombang radio berhenti, dua hal terjadi bersamaan. Proton-proton tidak lagi serempak sehingga sinyalnya habis (waktu T₂), dan magnetisasi tumbuh kembali ke arah medan (waktu T₁).',
        'Tekan Mulai dan lihat kipas panah biru menyebar, sementara batang hijau kembali memanjang.',
      ],
      formulas: ['M<sub>xy</sub> = M₀ sin α e<sup>−t/T₂</sup>', 'M<sub>z</sub> = M₀ [1 − (1 − cos α) e<sup>−t/T₁</sup>]'],
    },
    {
      heading: 'Mengapa sinyal habis lebih cepat?',
      body: [
        'Tiap proton merasakan medan yang sedikit berbeda dari tetangganya, sehingga putarannya sedikit berbeda. Lama-lama arahnya menyebar ke segala arah dan saling menghapus, walaupun belum kembali searah medan.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Materi putih (T₁ = 780 ms, T₂ = 90 ms) setelah rebah 90°.',
      ],
      steps: [
        { text: 'Sinyal setelah 100 ms:', formula: 'e^(−100/90) = 0,33 = 33%' },
        { text: 'Magnetisasi sepanjang medan setelah 500 ms:', formula: '1 − e^(−500/780) = 0,47 = 47%' },
      ],
    },
    {
      heading: 'Dari waktu menjadi terang dan gelap',
      body: [
        'Tiap jaringan punya T₁ dan T₂ sendiri. Bila sinyal diukur agak lama setelah pulsa, bahan dengan T₂ panjang seperti cairan masih kuat, sedangkan yang lain sudah lemah. Begitulah perbedaan terang pada gambar dibuat.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan sinyal lemak dan cairan otak setelah 100 ms.',
    'Pilih sudut 180°. Mengapa tidak ada sinyal sama sekali?',
    'Pada sudut 180°, kapan magnetisasi materi putih melewati nol? Bandingkan dengan T₁ ln 2 = 541 ms.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gradient'),
  sliders: [
    range('gradient', 'Gradien medan (G)', 'mT/m', 1, 20, 1, 5),
    range('duration', 'Lama pengukuran (T)', 'ms', 0.5, 5, 0.5, 2),
    range('gap', 'Jarak kedua tabung', 'cm', 2, 6, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Bagaimana tempatnya diketahui?',
      body: [
        'Kumparan menerima sinyal dari seluruh tubuh sekaligus. Kuncinya adalah medan tambahan yang makin kuat ke satu arah. Proton di kanan merasakan medan lebih kuat, jadi berputar lebih cepat. Tempat berubah menjadi frekuensi.',
      ],
      formulas: ['f(x) = γ̄ (B₀ + G x)'],
    },
    {
      heading: 'Dari sinyal menjadi gambar',
      body: [
        'Sinyal gabungan tampak rumit, tetapi transformasi Fourier memisahkannya menjadi frekuensi-frekuensi penyusunnya. Banyaknya sinyal pada tiap frekuensi adalah banyaknya air di tiap tempat.',
        'Tekan Mulai. Gambarnya baru jelas setelah puncak sinyal di tengah terlewati: bagian tengah sinyal menentukan terangnya, bagian pinggir menentukan ketajamannya.',
      ],
    },
    {
      heading: 'Rincian terkecil',
      body: [
        'Dua frekuensi yang hampir sama baru bisa dibedakan bila diukur cukup lama. Gradien yang lebih besar menjauhkan frekuensinya, sehingga gambarnya juga lebih tajam.',
      ],
      formulas: ['Δx = 1 / (γ̄ G T)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Gradien 5 mT/m, pengukuran 2 ms, tabung berjarak 4 cm.',
      ],
      steps: [
        { text: 'Beda frekuensi kedua tabung:', formula: '42,58 MHz/T × 0,005 T/m × 0,04 m = 8,5 kHz' },
        { text: 'Rincian terkecil:', formula: '1 / (42,58 × 10⁶ × 0,005 × 0,002) = 2,3 mm' },
      ],
    },
    {
      heading: 'Menjadi gambar dua dimensi',
      body: [
        'Mesin sungguhan mengulang pengukuran dengan gradien ke arah lain, lalu menggabungkan semuanya. Prinsipnya tetap sama: tempat diubah menjadi frekuensi dan fase.',
      ],
    },
  ],
  tryThis: [
    'Dengan gradien 1 mT/m, berapa lama pengukuran supaya kedua tabung terpisah jelas?',
    'Gandakan gradien dan bagi dua lama pengukuran. Apa yang terjadi pada rincian terkecil?',
    'Mengapa puncak kanan lebih rendah daripada yang kiri?',
  ],
};


const manifest: ModuleManifest = {
  id: 'magnetic-resonance',
  title: 'Resonansi Magnetik (MRI)',
  summary: 'Rebahkan magnet kecil proton dengan gelombang radio, dengarkan sinyalnya melemah, lalu susun gambarnya seperti pada mesin MRI.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
