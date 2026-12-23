import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-loudspeaker-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/coil'),
  sliders: [
    {
      id: 'mode',
      label: 'Dipakai sebagai',
      kind: 'choice',
      options: [
        { value: 'speaker', label: 'Pengeras suara' },
        { value: 'microphone', label: 'Mikrofon' },
      ],
      default: 'speaker',
    },
    range('level', 'Kuat masukan (arus atau bunyi)', 'dari 10', 1, 10, 1, 5),
    range('field', 'Medan magnet di celah (B)', 'T', 0.5, 1.5, 0.1, 1),
    range('frequency', 'Frekuensi nada', 'Hz', 100, 1000, 50, 200),
  ],
  lesson: [
    {
      heading: 'Dari arus menjadi bunyi',
      body: [
        'Di dalam pengeras suara ada kumparan kawat di celah sebuah magnet. Arus di kawat mendapat gaya dari medan magnet. Arus musik terus berganti arah, sehingga kumparan dan corongnya bergerak maju mundur dan mendorong udara.',
        'Tekan Mulai dan bandingkan arah panah hijau dengan grafik arus.',
      ],
      formulas: ['F = B I ℓ'],
    },
    {
      heading: 'Dibalik menjadi mikrofon',
      body: [
        'Mikrofon dinamis memakai susunan yang sama. Bunyi menggerakkan corong dan kumparan, dan kawat yang bergerak di dalam medan menghasilkan tegangan. Ubah pilihannya untuk melihatnya.',
      ],
      formulas: ['ε = B ℓ v'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Medan 1 T dan kawat 6 m di dalam celah.',
      ],
      steps: [
        { text: 'Pengeras suara dengan arus 1 A:', formula: 'F = 1 × 1 × 6 = 6 N' },
        { text: 'Mikrofon yang kumparannya bergerak 10 mm/s:', formula: 'ε = 1 × 6 × 0,01 = 0,06 V = 60 mV' },
      ],
    },
    {
      heading: 'Keras dan tinggi nada',
      body: [
        'Arus yang lebih besar memberi gaya lebih besar, jadi bunyinya lebih keras. Frekuensi arus menentukan tinggi nada, karena corong bergetar sebanyak arusnya berganti arah.',
      ],
    },
  ],
  tryThis: [
    'Naikkan medan magnet dari 1 T menjadi 1,5 T. Berapa gayanya sekarang?',
    'Naikkan frekuensi dari 200 Hz ke 400 Hz. Mengapa simpangan corong menjadi seperempatnya?',
    'Pilih mikrofon. Kapan tegangannya nol: saat corong di tengah atau di ujung geraknya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/resonance'),
  sliders: [
    range('mass', 'Massa corong dan kumparan (m)', 'g', 5, 40, 1, 12),
    range('stiffness', 'Kekakuan gantungan (k)', 'N/m', 500, 3000, 100, 1000),
    range('factor', 'Faktor gaya (Bℓ)', 'T m', 3, 12, 0.5, 6),
    range('frequency', 'Frekuensi nada', 'Hz', 20, 500, 5, 100),
  ],
  lesson: [
    {
      heading: 'Corong adalah beban pada pegas',
      body: [
        'Gantungan corong bekerja seperti pegas, jadi corong punya frekuensi resonansi sendiri. Tekan Mulai untuk menyapu nada dari 20 sampai 500 Hz.',
      ],
      formulas: ['f<sub>s</sub> = (1/2π) √(k / m)'],
    },
    {
      heading: 'Mengapa bas kecil terdengar lemah?',
      body: [
        'Kerasnya bunyi dari corong kecil mengikuti percepatannya, bukan simpangannya. Di bawah resonansi, pegas menahan simpangan tetap besar, tetapi geraknya lambat sehingga percepatannya kecil. Bunyi melemah sekitar 12 dB tiap frekuensi dibagi dua.',
      ],
      formulas: ['p = ρ S a / (2π r)'],
    },
    {
      heading: 'Magnet juga meredam',
      body: [
        'Kumparan yang bergerak membuat tegangan yang melawan arus. Makin besar Bℓ, makin kuat redaman ini. Q kecil berarti teredam kuat; Q di atas 1 berarti bunyinya menonjol di resonansi dan terdengar berdengung.',
      ],
      formulas: ['Q<sub>es</sub> = 2π f<sub>s</sub> m R / (Bℓ)²'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Pengaturan awal: 12 g, 1.000 N/m, Bℓ = 6 T m, R = 6 Ω.',
      ],
      steps: [
        { text: 'Frekuensi resonansinya:', formula: '(1/2π) × √(1.000 / 0,012) = 45,9 Hz' },
        { text: 'Faktor kualitas listriknya:', formula: '2π × 45,9 × 0,012 × 6 / 6² = 0,58' },
        { text: 'Ditambah gesekan (Q mekanik 3,5):', formula: '0,58 × 3,46 / (0,58 + 3,46) = 0,49' },
      ],
    },
  ],
  tryThis: [
    'Turunkan Bℓ menjadi 3 T m. Apa yang muncul di grafik?',
    'Tambah massa menjadi 24 g. Bagaimana resonansi dan kerasnya nada 500 Hz berubah?',
    'Buat resonansi serendah mungkin. Apa yang dikorbankan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/beam'),
  sliders: [
    range('diameter', 'Garis tengah corong (d)', 'cm', 2, 30, 1, 13),
    range('frequency', 'Frekuensi nada', 'kHz', 0.5, 15, 0.5, 5),
    range('angle', 'Sudut pendengar (θ)', '°', 0, 90, 5, 30),
  ],
  lesson: [
    {
      heading: 'Bunyi dari tiap bagian corong',
      body: [
        'Setiap titik corong memancarkan bunyi. Tepat di depan, semuanya tiba serempak dan saling menguatkan. Di samping, jaraknya berbeda-beda, sehingga sebagian saling menghapus bila panjang gelombangnya tidak jauh lebih besar daripada corong.',
        'Tekan Mulai untuk berjalan dari depan ke samping lalu kembali.',
      ],
      formulas: ['p(θ) / p(0) = |2 J₁(x) / x|', 'x = π d sin θ / λ'],
    },
    {
      heading: 'Kecil atau besar terhadap panjang gelombang',
      body: [
        'Nada rendah dengan panjang gelombang jauh lebih besar daripada corong menyebar ke segala arah. Nada tinggi menjadi berkas sempit. Pola ini sama dengan difraksi cahaya di lubang bulat.',
      ],
      formulas: ['arah senyap pertama: sin θ = 1,22 λ / d'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Corong 13 cm, nada 5 kHz.',
      ],
      steps: [
        { text: 'Panjang gelombangnya:', formula: '343 / 5.000 = 6,9 cm' },
        { text: 'Arah senyap pertama:', formula: 'sin θ = 1,22 × 6,86 / 13 = 0,64, θ = 40°' },
        { text: 'Pada 30°, x = π × 13 × 0,5 / 6,86 = 2,98:', formula: '|2 J₁(2,98) / 2,98| = 0,23 = −12,6 dB' },
      ],
    },
    {
      heading: 'Mengapa satu kotak berisi beberapa corong?',
      body: [
        'Corong besar dibutuhkan untuk bas karena harus menggerakkan banyak udara. Nada tinggi diserahkan ke corong kecil supaya tetap terdengar dari samping.',
      ],
    },
  ],
  tryThis: [
    'Dengan 5 kHz, kecilkan corong sampai pada 30° bunyinya hanya turun sekitar 1 dB.',
    'Putar nada 500 Hz pada corong 30 cm. Apakah sudah mengarah?',
    'Cari dua cara membuat arah senyap pertama jatuh di dekat 30° untuk nada 10 kHz.',
  ],
};


const manifest: ModuleManifest = {
  id: 'loudspeaker',
  title: 'Pengeras Suara dan Mikrofon',
  summary: 'Buka pengeras suara, lihat arus menggerakkan corongnya, cari resonansinya, dan dengar mengapa nada tinggi hanya mengarah ke depan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
