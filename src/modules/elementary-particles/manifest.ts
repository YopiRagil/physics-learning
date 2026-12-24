import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-elementary-particles-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/quarks'),
  sliders: [
    {
      id: 'one',
      label: 'Kuark pertama',
      kind: 'choice',
      options: [
        { value: 'u', label: 'up (+2/3)' },
        { value: 'd', label: 'down (−1/3)' },
        { value: 's', label: 'strange (−1/3)' },
      ],
      default: 'u',
    },
    {
      id: 'two',
      label: 'Kuark kedua',
      kind: 'choice',
      options: [
        { value: 'u', label: 'up (+2/3)' },
        { value: 'd', label: 'down (−1/3)' },
        { value: 's', label: 'strange (−1/3)' },
      ],
      default: 'u',
    },
    {
      id: 'three',
      label: 'Kuark ketiga',
      kind: 'choice',
      options: [
        { value: 'u', label: 'up (+2/3)' },
        { value: 'd', label: 'down (−1/3)' },
        { value: 's', label: 'strange (−1/3)' },
      ],
      default: 'd',
    },
  ],
  lesson: [
    {
      heading: 'Lebih kecil daripada proton',
      body: [
        'Atom berisi elektron dan inti. Inti berisi proton dan neutron. Proton dan neutron ternyata masih tersusun dari tiga kuark. Sejauh yang diketahui sekarang, kuark dan elektron tidak tersusun dari apa pun lagi, sehingga disebut partikel elementer.',
        'Tekan Mulai untuk melihat ketiga kuark dan gluonnya.',
      ],
    },
    {
      heading: 'Muatan pecahan',
      body: [
        'Kuark up bermuatan +2/3 dan kuark down −1/3 dari muatan elementer. Jumlahnya selalu bilangan bulat.',
      ],
      steps: [
        { text: 'Proton, u u d:', formula: '2/3 + 2/3 − 1/3 = +1' },
        { text: 'Neutron, u d d:', formula: '2/3 − 1/3 − 1/3 = 0' },
      ],
    },
    {
      heading: 'Lem yang tidak bisa putus',
      body: [
        'Kuark diikat gluon. Gayanya tidak melemah saat kuark ditarik menjauh. Energi untuk memisahkannya malah berubah menjadi kuark baru, jadi kuark tidak pernah ditemukan sendirian.',
      ],
    },
    {
      heading: 'Massa dari energi',
      body: [
        'Massa ketiga kuark proton hanya sekitar 9 MeV, sedangkan massa proton 938 MeV. Hampir seluruh massa proton, dan juga massa tubuhmu, berasal dari energi gerak dan ikatan di dalamnya.',
      ],
      steps: [
        { text: 'Bagian dari kuarknya:', formula: '9,1 / 938 = 1%' },
      ],
    },
    {
      heading: 'Daftar lengkapnya',
      body: [
        'Model Standar memuat 17 partikel. Enam kuark: up, down, charm, strange, top, bottom. Enam lepton: elektron, muon, tau, dan tiga neutrino. Lima boson: foton, gluon, W, Z, dan Higgs. Gravitasi belum termasuk di dalamnya.',
      ],
    },
  ],
  tryThis: [
    'Rakit neutron. Kuark apa saja yang diperlukan?',
    'Pilih tiga kuark strange. Apa nama partikelnya dan berapa muatannya?',
    'Adakah campuran up, down, dan strange yang muatannya +2?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/collide'),
  sliders: [
    {
      id: 'kind',
      label: 'Pasangan yang ingin dibuat',
      kind: 'choice',
      options: [
        { value: 'muon', label: 'Muon' },
        { value: 'proton', label: 'Proton' },
        { value: 'tau', label: 'Tau' },
        { value: 'w', label: 'Boson W' },
      ],
      default: 'muon',
    },
    range('times', 'Energi dibanding ambang', '%', 50, 300, 10, 150),
  ],
  lesson: [
    {
      heading: 'Materi bertemu antimateri',
      body: [
        'Setiap partikel punya antipartikel dengan massa sama dan muatan berlawanan. Antipartikel elektron adalah positron. Bila keduanya bertemu, mereka lenyap dan energinya menjadi sesuatu yang lain.',
        'Tekan Mulai untuk menumbukkan keduanya.',
      ],
    },
    {
      heading: 'Energi menjadi massa',
      body: [
        'Bila energinya cukup, muncul pasangan partikel yang lebih berat daripada elektron. Syarat paling sedikitnya adalah energi diam kedua partikel baru.',
      ],
      formulas: ['E = m c²', 'E<sub>total</sub> ≥ 2 m c²'],
      steps: [
        { text: 'Pasangan muon:', formula: '2 × 105,7 = 211,3 MeV' },
        { text: 'Pasangan W:', formula: '2 × 80,4 = 160,7 GeV' },
      ],
    },
    {
      heading: 'Bila energinya kurang',
      body: [
        'Pasangan itu tidak bisa terbentuk. Pada energi rendah, hasil yang paling umum adalah dua foton. Bila elektron dan positronnya hampir diam, tiap foton berenergi 0,511 MeV. Alat PET di rumah sakit memakai foton ini.',
      ],
    },
    {
      heading: 'Kelebihan energi menjadi gerak',
      body: [
        'Sisa energi di atas ambang menjadi energi gerak.',
      ],
      formulas: ['v / c = √[1 − (E<sub>ambang</sub> / E)²]'],
      steps: [
        { text: '150% dari ambang:', formula: '√(1 − 1/2,25) = 0,745' },
      ],
    },
    {
      heading: 'Mengapa dua berkas diadu?',
      body: [
        'Bila satu berkas menabrak elektron diam, sebagian besar energinya hanya menjadi gerak bersama. Untuk membuat pasangan muon, positronnya perlu 43,7 GeV. Bila dua berkas diadu, cukup 0,106 GeV masing-masing.',
      ],
    },
  ],
  tryThis: [
    'Pilih muon dan turunkan energi ke 90%. Apa yang keluar?',
    'Berapa energi total untuk membuat pasangan proton dan antiproton tepat di ambang?',
    'Pilih boson W pada 100%. Berapa energi berkas yang perlu bila elektronnya diam?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/mass'),
  sliders: [
    {
      id: 'parent',
      label: 'Partikel induk',
      kind: 'choice',
      options: [
        { value: 'jpsi', label: 'J/ψ' },
        { value: 'z', label: 'Boson Z' },
        { value: 'higgs', label: 'Higgs' },
      ],
      default: 'z',
    },
    range('momentum', 'Momentum induk, dibanding M c', '%', 0, 100, 5, 30),
    range('blur', 'Ketidaktelitian energi', '%', 0.5, 10, 0.5, 2),
    range('count', 'Banyak peristiwa', '', 50, 3000, 50, 600),
  ],
  lesson: [
    {
      heading: 'Mencari yang sudah hilang',
      body: [
        'Boson Z hidup hanya sekitar 10<sup>−25</sup> detik, jadi tidak pernah sampai ke detektor. Yang terlihat adalah hasil peluruhannya. Dari energi dan arah hasil itu, massa induknya bisa dihitung.',
        'Tekan Mulai untuk mengumpulkan peristiwa.',
      ],
    },
    {
      heading: 'Massa invarian',
      body: [
        'Energi dan momentum selalu kekal. Gabungan keduanya memberi massa yang sama bagi semua pengamat, meskipun induknya bergerak. Untuk dua hasil yang massanya bisa diabaikan:',
      ],
      formulas: ['M² c<sup>4</sup> = (ΣE)² − |Σp|² c²', 'M c² = √[2 E<sub>1</sub> E<sub>2</sub> (1 − cos θ)]'],
      steps: [
        { text: 'Induk diam, 45,6 dan 45,6 GeV, θ = 180°:', formula: '√(4 × 45,6²) = 91,2 GeV' },
      ],
    },
    {
      heading: 'Puncak di atas latar',
      body: [
        'Satu peristiwa tidak membuktikan apa-apa, karena dua jejak bisa kebetulan muncul bersama. Kebetulan itu tersebar di semua massa, sedangkan hasil peluruhan menumpuk di satu tempat.',
      ],
    },
    {
      heading: 'Seberapa yakin?',
      body: [
        'Latar yang rata-ratanya B peristiwa naik turun sekitar √B. Fisikawan baru menyebut penemuan bila puncaknya sekitar lima kali goyangan itu.',
      ],
      formulas: ['kejelasan ≈ S / √B'],
    },
    {
      heading: 'Lebar puncak',
      body: [
        'Puncaknya melebar karena dua hal: detektor yang tidak sempurna, dan umur induk yang sangat pendek. Boson Z mempunyai lebar alami 2,5 GeV. Boson Higgs, 125,1 GeV, ditemukan pada tahun 2012 antara lain dari pasangan foton di LHC.',
      ],
    },
  ],
  tryThis: [
    'Pilih Higgs dan kumpulkan hanya 100 peristiwa. Apakah puncaknya sudah meyakinkan?',
    'Naikkan momentum induk ke 100%. Apa yang berubah: energi, sudut, atau massanya?',
    'Naikkan ketidaktelitian ke 10%. Apa pengaruhnya pada puncak?',
  ],
};

const manifest: ModuleManifest = {
  id: 'elementary-particles',
  title: 'Partikel Elementer',
  summary: 'Rakit proton dari kuark, ubah energi menjadi partikel baru, dan temukan partikel yang sudah hilang dari jejaknya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
