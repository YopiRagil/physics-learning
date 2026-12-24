import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-piezoelectric-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/squeeze'),
  sliders: [
    {
      id: 'mode',
      label: 'Percobaan',
      kind: 'choice',
      options: [
        { value: 'press', label: 'Ditekan (pemantik)' },
        { value: 'drive', label: 'Diberi listrik' },
      ],
      default: 'press',
    },
    range('force', 'Gaya tekan (saat ditekan)', 'N', 0, 1000, 50, 800),
    range('gap', 'Celah percikan (saat ditekan)', 'mm', 1, 5, 0.5, 3),
    range('voltage', 'Tegangan (saat diberi listrik)', 'V', -1000, 1000, 100, 1000),
  ],
  lesson: [
    {
      heading: 'Listrik dari tekanan',
      body: [
        'Beberapa kristal menghasilkan listrik saat ditekan. Gejala ini disebut piezoelektrik, dari kata Yunani yang berarti "menekan". Pierre dan Jacques Curie menemukannya pada tahun 1880.',
        'Tekan Mulai untuk menekan kristalnya.',
      ],
    },
    {
      heading: 'Muatan yang bergeser',
      body: [
        'Kristal tersusun dari ion positif dan ion negatif. Saat tidak ditekan, pengaruh keduanya saling menghapus. Saat ditekan, ion-ion itu bergeser ke arah yang berbeda. Satu muka kristal menjadi positif dan muka lainnya negatif.',
        'Tidak ada muatan baru yang dibuat. Muatan yang sudah ada hanya terpisah sedikit.',
      ],
    },
    {
      heading: 'Pemantik kompor',
      body: [
        'Tombol pemantik menarik palu kecil berpegas. Palu itu memukul keramik piezoelektrik, dan muncul tegangan ribuan volt. Udara di celah sempit tertembus, lalu percikannya menyalakan gas.',
        'Untuk menembus udara diperlukan kira-kira 3 kV tiap milimeter celah.',
      ],
      steps: [
        { text: 'Celah 3 mm memerlukan:', formula: '3 mm × 3 kV/mm = 9 kV' },
        { text: 'Gaya 800 N pada kristal contoh memberi:', formula: '10,1 kV, jadi memercik' },
      ],
    },
    {
      heading: 'Mengapa memakai palu?',
      body: [
        'Gaya 800 N setara berat benda 80 kg. Jari tidak sekuat itu, tetapi palu yang berhenti mendadak bisa memberi gaya besar dalam waktu yang sangat singkat. Bila kristal ditekan pelan, muatannya juga sempat bocor sebelum terkumpul.',
      ],
    },
    {
      heading: 'Bisa dibalik',
      body: [
        'Pilih "Diberi listrik". Sekarang tegangan membuat kristal memanjang atau memendek. Perubahannya sangat kecil: 1.000 V hanya mengubah panjangnya 0,37 µm, jauh lebih tipis daripada rambut.',
        'Bila tegangannya bolak-balik, kristal bergetar. Pembangkit ultrasonik dan jam tangan memakai cara ini.',
      ],
    },
    {
      heading: 'Jangan mengutak-atik',
      body: ['Percikan bisa menyalakan gas. Jangan membongkar pemantik atau memainkannya di dekat gas dan bahan yang mudah terbakar.'],
    },
  ],
  tryThis: [
    'Pada celah 3 mm, turunkan gayanya sedikit demi sedikit. Berapa gaya terkecil di penggeser yang masih memercik?',
    'Lebarkan celah menjadi 5 mm. Apakah gaya 1.000 N cukup?',
    'Pilih "Diberi listrik", lalu ubah tegangan dari 1.000 menjadi −1.000 V. Apa yang terjadi pada panjang kristal?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/charge'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan',
      kind: 'choice',
      options: [
        { value: 'quartz', label: 'Kuarsa' },
        { value: 'pzt', label: 'Keramik PZT' },
      ],
      default: 'quartz',
    },
    range('force', 'Gaya tekan F', 'N', 0, 2000, 100, 2000),
    range('side', 'Sisi alas balok', 'mm', 5, 20, 1, 10),
    range('thickness', 'Tebal balok t', 'mm', 5, 20, 1, 10),
    range('cable', 'Kapasitansi kabel', 'pF', 0, 200, 5, 0),
  ],
  lesson: [
    {
      heading: 'Gaya menentukan muatan',
      body: [
        'Muatan yang muncul sebanding dengan gayanya. Tetapannya, d, bergantung pada bahan. Untuk gaya yang tegak lurus muka, ukuran balok tidak berpengaruh pada muatannya.',
        'Tekan Mulai untuk menekan balok.',
      ],
      formulas: ['Q = d F'],
      steps: [
        { text: 'Kuarsa, d = 2,3 pC/N, gaya 2.000 N:', formula: 'Q = 4,6 nC' },
        { text: 'PZT, d = 374 pC/N, gaya 2.000 N:', formula: 'Q = 748 nC' },
      ],
    },
    {
      heading: 'Balok juga sebuah kapasitor',
      body: ['Kedua mukanya berlapis logam dan di antaranya ada bahan isolator, jadi balok itu sekaligus kapasitor. Tegangannya adalah muatan dibagi kapasitansinya.'],
      formulas: ['C = κ ε<sub>0</sub> A / t', 'V = Q / C = d F t / (κ ε<sub>0</sub> A)'],
      steps: [
        { text: 'Kuarsa 10 × 10 × 10 mm, κ = 4,5:', formula: 'C = 0,40 pF, V = 11,5 kV' },
        { text: 'PZT berukuran sama, κ = 1.700:', formula: 'C = 151 pF, V = 5,0 kV' },
      ],
    },
    {
      heading: 'Muatan sedikit, tegangan tinggi',
      body: [
        'Kuarsa hanya memberi 1/163 muatan PZT, tetapi tegangannya lebih tinggi karena kapasitansinya sangat kecil. Balok yang tebal dan ramping juga memberi tegangan lebih tinggi untuk gaya yang sama.',
      ],
    },
    {
      heading: 'Kabel mengubah segalanya',
      body: ['Kabel atau alat ukur punya kapasitansi sendiri. Muatan yang sama harus dibagi ke lebih banyak tempat, jadi tegangannya turun.'],
      formulas: ['V = Q / (C + C<sub>kabel</sub>)'],
      steps: [
        { text: 'Kuarsa dengan kabel 100 pF:', formula: '4,6 nC / 100,4 pF = 45,8 V' },
        { text: 'PZT dengan kabel 100 pF:', formula: '748 nC / 250,5 pF = 3,0 kV' },
      ],
    },
    {
      heading: 'Energinya kecil',
      body: ['Energi listrik yang tersimpan adalah setengah muatan kali tegangan. Untuk percikan, energi sekecil ini cukup karena dilepas di satu titik dalam waktu yang sangat singkat.'],
      formulas: ['E = ½ Q V'],
      steps: [
        { text: 'Kuarsa, 2.000 N, tanpa kabel:', formula: 'E = 0,027 mJ' },
        { text: 'PZT, 2.000 N, tanpa kabel:', formula: 'E = 1,86 mJ' },
      ],
    },
    {
      heading: 'Bisakah lantai menjadi pembangkit listrik?',
      body: [
        'Bisa, tetapi hasilnya sangat sedikit. Satu langkah dengan gaya 800 N pada balok PZT ini memberi 0,30 mJ. Baterai ponsel 15 Wh menyimpan 54.000 J, jadi diperlukan sekitar 180 juta langkah.',
        'Alat yang lebih baik pun dibatasi oleh usaha kaki. Orang 70 kg yang menekan lantai turun 5 mm hanya memberi 3,4 J tiap langkah. Bila semuanya berubah menjadi listrik, ponsel itu tetap memerlukan hampir 16.000 langkah. Karena itu piezoelektrik lebih berguna sebagai sensor atau untuk alat yang sangat hemat daya.',
      ],
    },
  ],
  tryThis: [
    'Gandakan tebal balok kuarsa menjadi 20 mm. Apa yang terjadi pada muatan dan tegangannya?',
    'Sambungkan kabel 5 pF ke balok kuarsa. Menjadi berapa tegangannya, dan apakah masih memercik?',
    'Pilih PZT dan cari ukuran alas yang membuat tegangannya lebih dari 9 kV pada 2.000 N dan tebal 10 mm.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/clock'),
  sliders: [
    {
      id: 'mode',
      label: 'Garpu kuarsa',
      kind: 'choice',
      options: [
        { value: 'drive', label: 'Digetarkan dari luar' },
        { value: 'clock', label: 'Menjadi jam' },
      ],
      default: 'drive',
    },
    range('offset', 'Selisih frekuensi dari 32.768 Hz', 'Hz', -5, 5, 0.1, 0),
    range('q', 'Faktor mutu Q', '', 10000, 100000, 10000, 50000),
    range('temperature', 'Suhu', '°C', -10, 60, 5, 25),
  ],
  lesson: [
    {
      heading: 'Garpu tala sekecil butir beras',
      body: [
        'Di dalam jam kuarsa ada garpu tala dari kristal kuarsa. Tegangan membengkokkan kedua cabangnya, dan cabang yang membengkok menghasilkan tegangan kembali. Karena itu rangkaian listrik bisa mendorong getarannya sekaligus merasakannya.',
        'Tekan Mulai untuk melihat getarannya tumbuh.',
      ],
    },
    {
      heading: 'Mengapa 32.768 Hz?',
      body: ['Angka itu tepat 2<sup>15</sup>. Rangkaian digital membagi dua frekuensinya lima belas kali, dan hasilnya satu denyut tiap detik. Frekuensi garpunya diatur oleh ukuran cabangnya:'],
      formulas: ['f ≈ 0,162 × (tebal / panjang²) × √(E / ρ)'],
      steps: [
        { text: 'Cabang 3 mm, tebal 0,3 mm, E = 10<sup>11</sup> N/m², ρ = 2.625 kg/m³:', formula: 'f ≈ 33.000 Hz' },
        { text: 'Dibagi dua lima belas kali:', formula: '32.768 / 2<sup>15</sup> = 1 Hz' },
      ],
    },
    {
      heading: 'Puncak yang sangat sempit',
      body: [
        'Faktor mutu Q menyatakan seberapa sedikit energi yang hilang tiap getaran. Untuk kuarsa nilainya 10.000 sampai 1.000.000, sedangkan rangkaian kumparan dan kapasitor sekitar 100. Makin besar Q, makin sempit puncak resonansinya.',
      ],
      formulas: ['Δf = f / Q', 'A / A<sub>maks</sub> = 1 / √[1 + Q² (f/f<sub>0</sub> − f<sub>0</sub>/f)²]'],
      steps: [
        { text: 'Q = 50.000:', formula: 'Δf = 0,66 Hz' },
        { text: 'Meleset 0,5 Hz saja:', formula: 'getarannya tinggal 55%' },
        { text: 'Meleset 1 Hz:', formula: 'tinggal 31%' },
      ],
    },
    {
      heading: 'Tidak langsung bergetar penuh',
      body: ['Garpu dengan Q besar kehilangan energi sangat pelan, jadi mengumpulkannya juga pelan. Waktu untuk mencapai 63% getaran penuh:'],
      formulas: ['τ = Q / (π f)'],
      steps: [{ text: 'Q = 50.000:', formula: 'τ = 0,49 s, kira-kira 16.000 getaran' }],
    },
    {
      heading: 'Rangkaian penggantinya',
      body: [
        'Bagi rangkaian listrik, kristal tampak seperti hambatan R₁, induktansi L₁, dan kapasitansi C₁ yang diseri, lalu diparalel dengan kapasitansi elektrodenya C₀. Massa berperan sebagai L₁ dan kekakuan sebagai C₁.',
      ],
      formulas: ['f<sub>seri</sub> = 1 / (2π √(L<sub>1</sub> C<sub>1</sub>))', 'Q = 1 / (2π f C<sub>1</sub> R<sub>1</sub>)', 'f<sub>paralel</sub> ≈ f<sub>seri</sub> [1 + C<sub>1</sub> / (2 C<sub>0</sub>)]'],
      steps: [
        { text: 'Contoh C₁ = 3 fF:', formula: 'L₁ ≈ 7.900 H' },
        { text: 'Dengan Q = 50.000:', formula: 'R₁ ≈ 32 kΩ' },
        { text: 'Dengan C₀ = 1,4 pF:', formula: 'resonansi paralel 35 Hz lebih tinggi' },
      ],
    },
    {
      heading: 'Suhu dan ketepatan jam',
      body: [
        'Pilih "Menjadi jam". Rangkaian osilator mengikuti frekuensi garpu, jadi selisih frekuensi di penggeser tidak dipakai. Yang menggeser jamnya adalah suhu. Garpu jenis ini paling cepat di dekat 25 °C, dan melambat bila lebih panas maupun lebih dingin.',
      ],
      formulas: ['Δf / f = −0,04 × 10<sup>−6</sup> × (T − 25)²'],
      steps: [
        { text: 'Pada 45 °C atau 5 °C:', formula: '−16 ppm, terlambat 1,38 s per hari' },
        { text: 'Pada 0 °C:', formula: '−25 ppm, terlambat 2,16 s per hari' },
      ],
    },
    {
      heading: 'Mengapa jam tangan cukup tepat?',
      body: ['Kulit menjaga jam tangan di dekat suhu terbaiknya. Jam yang lebih teliti mengukur suhunya sendiri lalu mengoreksi hitungannya. Untuk ketelitian yang jauh lebih tinggi dipakai jam atom, seperti pada satelit GPS.'],
    },
  ],
  tryThis: [
    'Geser frekuensi ke 1 Hz, lalu turunkan Q dari 50.000 menjadi 10.000. Mengapa getarannya justru lebih besar dibanding puncaknya?',
    'Setel suhu 45 °C pada "Digetarkan dari luar". Selisih frekuensi berapa yang membuat getarannya paling besar?',
    'Pilih "Menjadi jam", lalu bandingkan 15 °C dan 35 °C. Mengapa keduanya sama-sama terlambat?',
  ],
};

const manifest: ModuleManifest = {
  id: 'piezoelectric',
  title: 'Piezoelektrik',
  summary: 'Tekan kristal sampai memercik, bandingkan muatan dan tegangan kuarsa dengan keramik PZT, lalu getarkan garpu kuarsa yang menjaga ketepatan jam.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
