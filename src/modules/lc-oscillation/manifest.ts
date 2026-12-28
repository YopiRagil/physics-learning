import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-lc-oscillation-design.md. Numbers in the lessons match the screen.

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

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/swing'),
  sliders: [
    range('voltage', 'Tegangan awal', 'V', 2, 12, 1, 10),
    range('inductance', 'Induktansi kumparan (L)', 'mH', 10, 100, 10, 40),
    range('capacitance', 'Kapasitansi (C)', 'µF', 20, 200, 20, 100),
  ],
  lesson: [
    {
      heading: 'Listrik yang berayun',
      body: [
        'Kapasitor menyimpan muatan di dua pelat. Kumparan adalah kawat yang digulung. Bila kapasitor yang sudah terisi dihubungkan ke kumparan, muatannya tidak sekadar habis. Muatan itu bolak-balik dari satu pelat ke pelat lain, seperti ayunan.',
        'Tekan Mulai. Bola merah adalah muatan positif dan bola biru muatan negatif. Titik kuning di kawat menunjukkan arah arus, yaitu arah gerak muatan positif.',
      ],
    },
    {
      heading: 'Energi yang berpindah tempat',
      body: [
        'Saat pelat penuh, semua energi ada di medan listrik di antara pelat (panah kuning). Saat pelat kosong, arusnya paling besar, dan semua energi ada di medan magnet kumparan (panah biru).',
        'Pada ayunan taman, di titik tertinggi ayunan berhenti sejenak: energinya energi ketinggian. Di titik terendah ayunan paling cepat: energinya energi gerak. Kapasitor penuh mirip titik tertinggi, dan arus terbesar mirip titik terendah.',
      ],
      formulas: ['energi listrik + energi magnet = tetap'],
    },
    {
      heading: 'Mengapa arus tidak berhenti saat pelat kosong?',
      body: [
        'Kumparan menentang perubahan arus. Saat pelat kosong, arus masih mengalir, dan kumparan mempertahankannya. Muatan positif terus terbawa ke pelat seberang, sehingga kapasitor terisi lagi dengan kutub terbalik. Lalu semuanya berulang ke arah sebaliknya.',
        'Ayunan juga begitu: di titik terendah ia tidak berhenti, tetapi lewat dan naik di sisi lain.',
      ],
    },
    {
      heading: 'Berapa lama sekali bolak-balik?',
      body: [
        'Waktu satu kali bolak-balik disebut periode, T. Kumparan yang lebih besar (L besar) membuat arus lebih lambat berubah. Kapasitor yang lebih besar (C besar) menampung lebih banyak muatan. Keduanya membuat ayunan lebih lambat.',
        'Tegangan awal tidak mengubah periode. Tegangan hanya mengubah besarnya arus dan energi.',
      ],
      formulas: ['T = 2π √(L C)'],
      steps: [
        { text: 'L = 40 mH = 0,04 H dan C = 100 µF = 0,0001 F:', formula: 'T = 2π √(0,04 × 0,0001) = 0,0126 s = 12,6 ms' },
        { text: 'Banyak ayunan tiap detik:', formula: 'f = 1 / T = 79,6 Hz' },
        { text: 'L dibuat empat kali lebih kecil (10 mH):', formula: 'T = 6,28 ms, setengahnya' },
      ],
    },
    {
      heading: 'Di dunia nyata',
      body: [
        'Kawat sungguhan punya hambatan, jadi ayunannya mengecil dan akhirnya berhenti. Itu dibahas di tingkat Menengah. Rangkaian seperti ini dipakai di radio, pengisi daya nirkabel, dan detektor logam.',
        'Hati-hati: kapasitor bisa tetap menyimpan muatan setelah alat dimatikan. Kapasitor besar di dalam alat listrik dan lampu kilat dapat menyengat dengan berbahaya. Jangan membuka atau menyentuhnya.',
      ],
    },
  ],
  tryThis: [
    'Ubah tegangan awal dari 5 V menjadi 10 V. Apakah periodenya berubah? Bagaimana energinya? (Periode tetap. Energi menjadi empat kali: 1,25 mJ menjadi 5 mJ.)',
    'Dengan C = 100 µF, L = 20 mH memberi periode 8,89 ms. Berapa L supaya periodenya dua kali? (80 mH, periodenya 17,8 ms.)',
    'Dengan tegangan awal 10 V dan L = 20 mH, cari C supaya arus terbesarnya 1 A. (200 µF.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/damping'),
  sliders: [
    choice('topic', 'Yang diamati', [['ring', 'Satu rangkaian'], ['race', 'Tiga hambatan berlomba']]),
    range('resistance', 'Satu rangkaian: hambatan (R)', 'Ω', 2, 150, 2, 4),
    range('inductance', 'Induktansi (L)', 'mH', 10, 100, 10, 40),
    range('capacitance', 'Kapasitansi (C)', 'µF', 20, 200, 20, 100),
  ],
  lesson: [
    {
      heading: 'Ayunan yang meredam',
      body: [
        'Hambatan mengubah sebagian energi menjadi panas setiap kali arus lewat. Karena itu tegangan kapasitor berayun makin kecil. Kapasitor mulai dengan 10 V dan arus nol, lalu dilepas. Tidak ada baterai yang mengisi lagi.',
        'Tabung di bawah rangkaian menunjukkan pembagian energi. Energi listrik dan magnet bergantian naik turun, sedangkan panas hanya bertambah. Jumlah ketiganya tetap.',
      ],
      formulas: ['L di/dt + R i = v, dan i = −C dv/dt'],
    },
    {
      heading: 'Selubung',
      body: [
        'Puncak-puncak ayunan mengikuti kurva eksponensial (garis abu-abu). Lajunya ditentukan oleh α. Makin besar R dan makin kecil L, makin cepat ayunannya hilang.',
      ],
      formulas: ['α = R / (2L)', 'selubung ∝ e<sup>−α t</sup>'],
      steps: [
        { text: 'R = 4 Ω dan L = 40 mH:', formula: 'α = 4 / 0,08 = 50 per detik' },
        { text: 'Setelah 20 ms selubungnya tinggal:', formula: 'e<sup>−50 × 0,02</sup> = e<sup>−1</sup> = 37%' },
        { text: 'Setelah satu ayunan penuh, tegangan tinggal 53%, jadi energinya:', formula: '0,532² = 28%' },
      ],
    },
    {
      heading: 'Frekuensinya sedikit bergeser',
      body: [
        'Hambatan juga memperlambat ayunan. Untuk hambatan kecil pergeserannya hampir tidak terasa. Mendekati batas kritis, ayunannya menjadi sangat lambat lalu hilang.',
      ],
      formulas: ['ω<sub>d</sub> = √(ω₀² − α²), dengan ω₀ = 1/√(L C)', 'f<sub>d</sub> = f₀ √(1 − ζ²), dengan ζ = R / R<sub>k</sub>'],
      steps: [
        { text: 'L = 40 mH, C = 100 µF, tanpa hambatan:', formula: 'f₀ = 79,6 Hz' },
        { text: 'Dengan R = 4 Ω (ζ = 0,1):', formula: 'f<sub>d</sub> = 79,2 Hz' },
        { text: 'Dengan R = 24 Ω (ζ = 0,6):', formula: 'f<sub>d</sub> = 79,6 × 0,8 = 63,7 Hz' },
      ],
    },
    {
      heading: 'Tiga macam redaman',
      body: [
        'Redaman kurang (R < R_k): tegangan berayun melewati nol. Redaman kritis (R = R_k): kapasitor kosong tanpa berbalik tanda. Redaman lebih (R > R_k): juga tidak berbalik, tetapi lebih lambat karena hambatan yang besar membatasi arus.',
        'Penutup pintu dan peredam kejut mobil memakai gagasan yang sama supaya geraknya cepat tenang.',
      ],
      formulas: ['R<sub>k</sub> = 2 √(L / C)'],
      steps: [
        { text: 'L = 40 mH dan C = 100 µF:', formula: 'R<sub>k</sub> = 2 √(0,04 / 0,0001) = 40 Ω' },
      ],
    },
    {
      heading: 'Siapa yang paling cepat kosong?',
      body: [
        'Pilih "Tiga hambatan berlomba". Hambatannya seperempat, tepat, dan tiga kali hambatan kritis. Dianggap kosong bila tegangannya tidak lagi melewati 2% dari tegangan awal.',
        'Di antara rangkaian yang tidak berbalik tanda, redaman kritis yang tercepat. Bila boleh lewat sedikit, hambatan yang sedikit di bawah kritis bisa lebih cepat lagi untuk batas 2% itu.',
      ],
      steps: [
        { text: 'L = 40 mH dan C = 100 µF, hambatan 10 / 40 / 120 Ω:', formula: '28,2 / 11,7 / 46 ms' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Nilai R, L, dan C dianggap tetap. Hambatan kawat kumparan dianggap sudah termasuk di dalam R. Pada kumparan berinti besi, L berubah menurut arusnya, dan itu tidak dihitung.',
        'Kapasitor di sini harus jenis yang boleh dibalik kutubnya. Kapasitor elektrolit biasa bisa rusak atau pecah bila terisi terbalik.',
      ],
    },
  ],
  tryThis: [
    'Dengan L = 90 mH dan C = 100 µF, cari hambatan terkecil di penggeser yang membuat tegangan tidak berbalik tanda. (60 Ω.)',
    'Dengan L = 40 mH dan C = 100 µF, bandingkan R = 4 Ω dan 24 Ω. Berapa frekuensinya? (79,2 Hz dan 63,7 Hz.)',
    'Naikkan R sampai 120 Ω. Mengapa kapasitor malah lebih lama kosong? (Hambatan besar membatasi arus, jadi muatannya mengalir keluar lebih pelan.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tuning'),
  sliders: [
    choice('topic', 'Yang diamati', [['parallel', 'RLC paralel'], ['filter', 'Tapis RC'], ['tuner', 'Penala radio']]),
    choice('kind', 'Tapis: jenis', [['low', 'Lolos rendah'], ['high', 'Lolos tinggi']]),
    range('frequency', 'Paralel dan tapis: frekuensi', 'kHz', 0.1, 10, 0.1, 5),
    range('resistance', 'Paralel dan tapis: hambatan', 'kΩ', 0.5, 10, 0.5, 4),
    range('capacitance', 'Penala: kapasitor putar', 'pF', 40, 320, 1, 125),
    range('quality', 'Penala: faktor kualitas (Q)', '', 5, 150, 5, 40),
  ],
  lesson: [
    {
      heading: 'RLC paralel',
      body: [
        'Pada susunan paralel, ketiga komponen mendapat tegangan yang sama, dan arusnya yang bercabang. Arus di C mendahului tegangan 90°, arus di L tertinggal 90°. Keduanya selalu berlawanan arah.',
        'Saat resonansi, arus L dan C sama besar sehingga saling menutup. Sumber hanya perlu memberi arus untuk R, dan tegangannya mencapai nilai terbesar. Ini kebalikan rangkaian seri (lihat modul Arus Bolak-Balik dan RLC), yang arusnya terbesar saat resonansi.',
      ],
      formulas: ['V = I / √[(1/R)² + (ωC − 1/(ωL))²]', 'tan φ = R (1/(ωL) − ωC), φ: tegangan mendahului arus sumber'],
      steps: [
        { text: 'L = 10 mH dan C = 100 nF:', formula: 'f₀ = 1 / (2π √(L C)) = 5,03 kHz' },
        { text: 'I = 1 mA, R = 4 kΩ, f = 5 kHz:', formula: 'V = 3,95 V, hampir I R = 4 V' },
        { text: 'Pada 4 kHz:', formula: 'V = 0,673 V, tegangan mendahului 80,3°' },
      ],
    },
    {
      heading: 'Arus yang berputar di dalam',
      body: [
        'Pada 5 kHz, arus di kumparan 12,6 mA, padahal sumber hanya memberi 1 mA. Tidak ada energi yang muncul dari ketiadaan. Arus itu bolak-balik antara L dan C, seperti pada tingkat Dasar, dan sumber hanya mengganti energi yang menjadi panas di R.',
        'Perbandingan arus dalam dan arus sumber saat resonansi adalah faktor kualitas Q. Pada susunan paralel, R yang besar berarti kehilangan yang kecil, jadi Q naik bersama R. Pada susunan seri justru sebaliknya.',
      ],
      formulas: ['Q<sub>paralel</sub> = R √(C / L)', 'Q<sub>seri</sub> = (1/R) √(L / C)'],
      steps: [
        { text: 'R = 4 kΩ:', formula: 'Q = 4.000 × √(10<sup>−7</sup> / 0,01) = 12,6' },
        { text: 'R = 10 kΩ:', formula: 'Q = 31,6' },
      ],
    },
    {
      heading: 'Tapis RC',
      body: [
        'Kapasitor lebih mudah dilewati arus berfrekuensi tinggi. Bila keluaran diambil di kapasitor, frekuensi tinggi seperti dihubung singkat, dan yang tersisa frekuensi rendah: tapis lolos rendah. Bila keluaran diambil di resistor, yang lolos frekuensi tinggi.',
        'Batasnya frekuensi f_c. Di sana tegangan keluar tinggal 1/√2 atau 71%, dan dayanya separuh. Dalam desibel nilainya −3,01 dB. Batas ini tidak tajam: jauh di luar batas, keluaran berkurang sepuluh kali (20 dB) untuk setiap sepuluh kali frekuensi.',
      ],
      formulas: ['f<sub>c</sub> = 1 / (2π R C)', 'lolos rendah: 1 / √[1 + (f/f<sub>c</sub>)²], fase −arctan(f/f<sub>c</sub>)', 'lolos tinggi: (f/f<sub>c</sub>) / √[1 + (f/f<sub>c</sub>)²], fase +arctan(f<sub>c</sub>/f)', 'dB = 20 log<sub>10</sub>(V<sub>keluar</sub>/V<sub>masuk</sub>)'],
      steps: [
        { text: 'R = 4 kΩ dan C = 100 nF:', formula: 'f<sub>c</sub> = 1 / (2π × 4.000 × 10<sup>−7</sup>) = 398 Hz' },
        { text: 'Lolos rendah, 5 kHz:', formula: '7,9% = −22 dB, tertinggal 85,5°' },
        { text: 'Lolos tinggi, 5 kHz:', formula: '99,7%, mendahului 4,55°' },
      ],
    },
    {
      heading: 'Penala radio',
      body: [
        'Antena menerima semua stasiun sekaligus. Rangkaian LC memberi tanggapan besar hanya di sekitar frekuensi resonansinya. Kapasitor putar mengubah luas pelat yang berhadapan, sehingga C dan frekuensi yang dipilih ikut berubah.',
        'Stasiun A, B, C, dan D di sini (600, 900, 1.000, dan 1.400 kHz) hanya contoh.',
      ],
      formulas: ['C = 1 / [(2π f₀)² L]', 'tanggapan = 1 / √[1 + Q² (f/f₀ − f₀/f)²]'],
      steps: [
        { text: 'Untuk 900 kHz dengan L = 250 µH:', formula: 'C = 1 / [(5,655 × 10<sup>6</sup>)² × 2,5 × 10<sup>−4</sup>] = 125 pF' },
        { text: 'Q = 40: stasiun C yang bertetangga masih terdengar sebesar:', formula: '11,8% dari puncak' },
        { text: 'Q = 5:', formula: '68,9%, jadi B dan C bercampur' },
      ],
    },
    {
      heading: 'Q yang terlalu besar juga merugikan',
      body: [
        'Lebar pita adalah f₀/Q. Siaran AM memakai pita di kiri dan kanan frekuensi pembawanya, selebar dua kali nada tertinggi yang dikirim. Bila pita penala lebih sempit dari itu, nada tinggi melemah dan suara terdengar redam.',
        'Pembicaraan dan musik AM dengan nada sampai 4,5 kHz memerlukan sekitar 9 kHz. Pada 900 kHz, itu berarti Q sampai 100 masih aman.',
      ],
      formulas: ['Δf = f₀ / Q'],
      steps: [
        { text: 'f₀ = 900 kHz, Q = 40:', formula: 'Δf = 22,5 kHz' },
        { text: 'f₀ = 900 kHz, Q = 150:', formula: 'Δf = 6 kHz, terlalu sempit' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Semua hasil di tingkat ini berlaku setelah getaran awal mereda. Kumparan sungguhan punya hambatan kawat, dan Q-nya berubah menurut frekuensi. Radio yang baik memakai beberapa rangkaian penala sekaligus dan memindahkan sinyal ke satu frekuensi tetap sebelum menyaringnya.',
      ],
    },
  ],
  tryThis: [
    'Pada "Tapis RC" dengan R = 2 kΩ, cari frekuensi yang lolos sekitar 71%. (0,8 kHz.)',
    'Pada "Penala radio" dengan C = 125 pF, berapa Q terkecil di penggeser yang membuat stasiun B jauh lebih kuat daripada yang lain? (15.)',
    'Tala ke stasiun D. Berapa pikofarad? (Sekitar 52 pF.)',
    'Pada "RLC paralel" dengan f = 5 kHz, naikkan R dari 1 ke 10 kΩ. Apa yang terjadi pada puncak kurva? (Lebih tinggi dan lebih sempit, Q naik dari 3,16 menjadi 31,6.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'lc-oscillation',
  title: 'Osilasi LC, Tapis, dan Penala Radio',
  summary: 'Lepaskan muatan kapasitor ke kumparan dan lihat energinya berayun, redam dengan hambatan, lalu pilih satu stasiun radio.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
