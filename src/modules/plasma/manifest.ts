// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-plasma-design.md. Numbers in the lessons match the screen.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/atoms'),
  sliders: [
    range('temperature', 'Suhu gas', 'K', 3000, 24000, 1000, 14000),
    {
      id: 'field',
      label: 'Beri medan',
      kind: 'choice',
      options: [
        { value: 'none', label: 'Tanpa medan' },
        { value: 'electric', label: 'Pelat listrik' },
        { value: 'magnet', label: 'Magnet' },
      ],
      default: 'none',
    },
  ],
  lesson: [
    {
      heading: 'Gas yang atomnya terurai',
      body: [
        'Atom terdiri dari inti bermuatan positif dan elektron bermuatan negatif. Jumlah muatannya sama, jadi atom itu netral.',
        'Bila gas dibuat sangat panas, atom-atomnya bertabrakan begitu keras sampai ada elektron yang terlepas. Atom yang kehilangan elektron disebut ion. Campuran atom, ion, dan elektron bebas inilah plasma, yang sering disebut wujud zat keempat.',
      ],
      formulas: ['atom + energi → ion<sup>+</sup> + elektron<sup>−</sup>'],
    },
    {
      heading: 'Berapa panas?',
      body: [
        'Tidak ada satu suhu tepat seperti titik didih. Pada hidrogen bertekanan 1 atm, baru sekitar 2% atom yang terurai pada 10.000 K. Pada 14.000 K sekitar 30%, dan pada 20.000 K lebih dari 90%.',
        'Pada gas yang lebih renggang, atom sudah banyak terurai pada suhu yang lebih rendah, karena elektron yang lepas lebih jarang bertemu ion lagi.',
      ],
    },
    {
      heading: 'Apa bedanya dengan gas biasa?',
      body: [
        'Plasma menghantarkan listrik karena muatannya bebas bergerak. Pilih "Pelat listrik": elektron bergerak ke pelat positif dan ion ke pelat negatif.',
        'Plasma juga menanggapi magnet. Muatan bebasnya berputar mengelilingi garis medan, sedangkan atom netral lewat begitu saja.',
        'Plasma sering bercahaya. Elektron menabrak atom, atau bergabung lagi dengan ion, lalu kelebihan energinya keluar sebagai cahaya.',
      ],
    },
    {
      heading: 'Plasma tidak harus panas disentuh',
      body: [
        'Medan listrik yang kuat juga bisa melepaskan elektron. Di dalam lampu neon dan bola plasma, gasnya renggang dan hanya sedikit atomnya yang terurai. Elektronnya sangat cepat, tetapi gasnya sendiri tidak sepanas itu.',
        'Contoh lain adalah saluran petir dan bagian dalam Matahari. Sebagian besar zat biasa yang tampak di alam semesta berwujud plasma.',
      ],
    },
    {
      heading: 'Keselamatan',
      body: ['Alat pembuat plasma memakai tegangan tinggi yang bisa mematikan. Jangan membuat atau membongkarnya sendiri. Amati bola plasma buatan pabrik sesuai petunjuknya, atau cukup lewat simulasi ini.'],
    },
  ],
  tryThis: [
    'Naikkan suhu sedikit demi sedikit dari 3.000 K. Pada suhu berapa atom pertama di gambar terurai? (10.000 K)',
    'Cari suhu terendah yang membuat lebih dari separuh atom terurai. (16.000 K)',
    'Pilih "Magnet" pada 5.000 K, lalu pada 16.000 K. Partikel mana yang menanggapi magnet?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/waves'),
  sliders: [
    {
      id: 'mode',
      label: 'Yang diamati',
      kind: 'choice',
      options: [
        { value: 'swing', label: 'Ayunan elektron' },
        { value: 'radio', label: 'Radio dan ionosfer' },
      ],
      default: 'swing',
    },
    range('density', 'Kerapatan elektron', '× 10¹⁰ per m³', 5, 200, 5, 100),
    range('frequency', 'Frekuensi radio', 'MHz', 1, 100, 1, 7),
    range('angle', 'Kemiringan dari arah tegak', '°', 0, 50, 5, 0),
  ],
  lesson: [
    {
      heading: 'Elektron yang berayun',
      body: [
        'Geser semua elektron plasma sedikit ke kanan. Sisi kanan menjadi negatif dan sisi kiri menjadi positif. Ion yang berat hampir diam, dan menarik elektron kembali.',
        'Elektron melaju melewati tengah, kebablasan, lalu ditarik lagi. Gerakannya seperti beban pada pegas.',
      ],
      formulas: ['E = n e x / ε<sub>0</sub>', 'm a = −e E = −(n e² / ε<sub>0</sub>) x'],
    },
    {
      heading: 'Frekuensi plasma',
      body: ['Rumus pegas memberi frekuensi ayunannya. Frekuensi ini hanya bergantung pada kerapatan elektron n, bukan pada besar geseran.'],
      formulas: ['ω<sub>p</sub> = √(n e² / ε<sub>0</sub> m)', 'f<sub>p</sub> = ω<sub>p</sub> / 2π ≈ 8,98 √n Hz (n dalam per m³)'],
      steps: [
        { text: 'Ionosfer siang hari, sekitar 10¹² elektron tiap m³:', formula: 'f<sub>p</sub> = 8,98 × √10¹² = 8,98 × 10⁶ Hz = 8,98 MHz' },
        { text: 'Kerapatan seperempatnya memberi separuh frekuensi:', formula: 'n = 0,25 × 10¹² → f<sub>p</sub> = 4,49 MHz' },
      ],
    },
    {
      heading: 'Mengapa radio bisa memantul di langit',
      body: [
        'Ionosfer adalah lapisan atas atmosfer yang sebagian atomnya terurai oleh sinar ultraungu dan sinar X Matahari.',
        'Bila gelombang radio lebih lambat bergetar daripada frekuensi plasma, elektron sempat mengikutinya dan gelombang dikembalikan. Bila lebih cepat, elektron tidak sempat mengikuti dan gelombang menembus.',
        'Gelombang yang datang miring lebih mudah dikembalikan. Yang dibandingkan dengan frekuensi plasma adalah f cos θ.',
      ],
      formulas: ['memantul bila f cos θ &lt; f<sub>p</sub>'],
      steps: [{ text: 'Gelombang 12 MHz pada n = 10¹² per m³:', formula: 'tegak: 12 &gt; 8,98, tembus; miring 45°: 12 × cos 45° = 8,49 &lt; 8,98, memantul' }],
    },
    {
      heading: 'Contoh sehari-hari',
      body: [
        'Radio AM (sekitar 1 MHz) dan gelombang pendek (3–30 MHz) bisa dikembalikan ionosfer, sehingga siarannya dapat terdengar sangat jauh. Pada siang hari lapisan bawah ionosfer banyak menyerap gelombang AM, jadi siaran AM jarak jauh lebih mudah ditangkap pada malam hari.',
        'Radio FM (sekitar 100 MHz) dan GPS (1.575 MHz) jauh di atas frekuensi plasma, jadi keduanya menembus. Itu sebabnya sinyal satelit sampai ke tanah.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Lapisan di gambar datar dan rata. Ionosfer yang sebenarnya melengkung mengikuti Bumi, berubah menurut jam, musim, dan kegiatan Matahari, serta menyerap sebagian gelombang.'],
    },
  ],
  tryThis: [
    'Pada "Ayunan elektron", ubah kerapatan dari 100 menjadi 25. Apa yang terjadi pada frekuensinya? (menjadi separuhnya, 4,49 MHz)',
    'Pada "Radio dan ionosfer" dengan kemiringan 0°, cari kerapatan terkecil yang memantulkan 7 MHz. (65 × 10¹⁰ per m³)',
    'Pada kerapatan 100, gelombang 12 MHz tembus bila tegak. Cari kemiringan terkecil yang membuatnya memantul. (45°)',
    'Coba 100 MHz seperti radio FM. Adakah kerapatan atau kemiringan yang memantulkannya? (tidak ada)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/shield'),
  sliders: [
    {
      id: 'mode',
      label: 'Yang diamati',
      kind: 'choice',
      options: [
        { value: 'debye', label: 'Selubung Debye' },
        { value: 'magnet', label: 'Medan magnet' },
      ],
      default: 'debye',
    },
    range('density', 'Kerapatan n = 10 pangkat … per m³', '', 6, 22, 1, 16),
    range('heat', 'Energi panas kT = 10 pangkat … eV', '', -1, 4, 1, 0),
    range('field', 'Medan B = 10 pangkat … T', '', -8, 1, 1, -3),
  ],
  lesson: [
    {
      heading: 'Muatan yang diselubungi',
      body: [
        'Letakkan satu muatan positif di dalam plasma. Elektron di sekitarnya tertarik mendekat dan menutupi muatan itu. Dari jauh, muatannya hampir tidak terasa.',
        'Panas melawan penumpukan ini. Hasilnya adalah potensial yang turun jauh lebih cepat daripada 1/r.',
      ],
      formulas: ['V(r) = (q / 4πε<sub>0</sub> r) e<sup>−r/λ<sub>D</sub></sup>', 'λ<sub>D</sub> = √(ε<sub>0</sub> kT / n e²)'],
      steps: [
        { text: 'Lucutan gas dengan n = 10¹⁶ per m³ dan kT = 1 eV (sekitar 11.600 K):', formula: 'λ<sub>D</sub> = 7,4 × 10⁻⁵ m = 74 µm' },
        { text: 'Pada jarak 3 λ<sub>D</sub>, potensialnya tinggal:', formula: 'e<sup>−3</sup> = 5% dari potensial tanpa plasma' },
      ],
    },
    {
      heading: 'Kapan gas terionisasi disebut plasma?',
      body: ['Selubung yang rapi membutuhkan banyak elektron di dalam bola berjari-jari λ<sub>D</sub>. Ukuran plasmanya juga harus jauh lebih besar daripada λ<sub>D</sub>, dan elektronnya harus sempat berayun sebelum menabrak atom netral.'],
      formulas: ['N<sub>D</sub> = (4/3) π n λ<sub>D</sub>³ ≫ 1'],
      steps: [
        { text: 'Lucutan gas tadi:', formula: 'N<sub>D</sub> ≈ 17.000, selubungnya rapi' },
        { text: 'n = 10²² per m³ dan kT = 0,1 eV:', formula: 'N<sub>D</sub> ≈ 0,5, rumus Debye tidak berlaku' },
      ],
    },
    {
      heading: 'Tekanan plasma melawan tekanan medan',
      body: [
        'Muatan melilit garis medan, jadi plasma sulit bergerak melintasinya. Medan magnet bertindak seperti dinding yang punya tekanan sendiri. Perbandingan kedua tekanan disebut β.',
        'Bila β jauh di bawah 1, medan yang mengatur dan plasma mengikuti garisnya. Bila β jauh di atas 1, plasma yang mengatur. Bila hambatan listrik plasma sangat kecil, plasma dan garis medan bergerak bersama. Keadaan ini disebut medan beku. Pada β besar, aliran plasma yang membawa garis medannya.',
      ],
      formulas: ['p = 2 n kT', 'p<sub>B</sub> = B² / 2μ<sub>0</sub>', 'β = p / p<sub>B</sub>'],
      steps: [
        { text: 'Reaktor fusi, n = 10²⁰ per m³, kT = 10⁴ eV, B = 1 T:', formula: 'β = 3,2 × 10⁵ Pa / 4,0 × 10⁵ Pa = 0,8' },
        { text: 'Medan 10 kali lebih kuat menaikkan tekanan medan 100 kali:', formula: 'B = 10 T → β = 0,008' },
      ],
    },
    {
      heading: 'Orde besaran',
      body: [
        'Ionosfer (n = 10¹² per m³, kT = 0,1 eV): λ<sub>D</sub> sekitar 2,4 mm.',
        'Angin surya dekat Bumi (n = 10⁷ per m³, kT = 10 eV): λ<sub>D</sub> sekitar 7,4 m. Dengan medan 10⁻⁸ T, β sekitar 0,8.',
        'Plasma tokamak (n = 10²⁰ per m³, kT = 10⁴ eV): λ<sub>D</sub> sekitar 74 µm. Kebetulan sama dengan lucutan gas tadi, karena n dan kT sama-sama 10⁴ kali lebih besar.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Rumus selubung ini menganggap gangguannya kecil dan hanya elektron yang bergerak. Untuk β, elektron dan ion dianggap bersuhu dan berkerapatan sama. Tumbukan dan turbulensi tidak dihitung.'],
    },
  ],
  tryThis: [
    'Pada "Selubung Debye", naikkan pangkat kerapatan dari 16 menjadi 18. Berapa kali panjang Debye mengecil? (10 kali)',
    'Pada kT = 1 eV, naikkan kerapatan. Apakah jumlah elektron di dalam bola bertambah atau berkurang? (berkurang, karena bolanya mengecil lebih cepat)',
    'Buat angin surya: pangkat kerapatan 7 (10⁷ per m³), pangkat kT 1 (10 eV), dan pangkat medan −8 (10⁻⁸ T). Siapa yang lebih kuat, plasma atau medan? (hampir seimbang, β ≈ 0,8)',
    'Dengan kerapatan 10²⁰ per m³ dan kT 10⁴ eV, cari medan yang membuat β di bawah 0,1. (10 T)',
  ],
};

const manifest: ModuleManifest = {
  id: 'plasma',
  title: 'Plasma: Wujud Zat Keempat',
  summary: 'Lepaskan elektron dari atom, lihat plasma memantulkan radio, dan ukur seberapa jauh sebuah muatan masih terasa.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
