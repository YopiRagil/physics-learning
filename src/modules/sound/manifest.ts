import type { LevelConfig, ModuleManifest } from '@/core/types';

// Sound and standing waves module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Ideal models: dry air as an ideal gas, an ideal string
// without damping or stiffness, and air columns without end correction.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/longitudinal'),
  sliders: [
    { id: 'frequency', label: 'Frekuensi (f)', kind: 'range', unit: 'Hz', min: 100, max: 1000, step: 10, default: 440 },
    { id: 'amplitude', label: 'Amplitudo (relatif)', kind: 'range', unit: '%', min: 10, max: 100, step: 10, default: 50 },
    { id: 'temperature', label: 'Suhu udara', kind: 'range', unit: '°C', min: 0, max: 40, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Apa itu bunyi?',
      body: [
        'Bunyi berasal dari benda yang bergetar, seperti senar gitar, garpu tala, atau pita suara. Getaran itu mendorong dan menarik udara di sekitarnya, dan gangguan ini merambat sebagai gelombang. Bunyi memerlukan medium (udara, air, atau zat padat); di ruang hampa tidak ada bunyi.',
        'Berbeda dengan gelombang pada tali, bunyi adalah gelombang longitudinal: lapisan udara bergetar searah dengan rambatan gelombang. Di tempat lapisan berdesakan udara menjadi rapat (rapatan, tekanan naik), dan di tempat lapisan merenggang udara menjadi renggang (renggangan, tekanan turun). Pola rapatan dan renggangan inilah yang merambat.',
      ],
    },
    {
      heading: 'Udara tidak ikut berjalan',
      body: [
        'Pada simulasi, lapisan udara yang diberi warna kuning hanya bergerak maju mundur di sekitar tempat awalnya. Yang berjalan ke kanan adalah pola rapatan (C) dan renggangan (R). Seperti gelombang pada tali, gelombang bunyi memindahkan energi, bukan udaranya.',
      ],
    },
    {
      heading: 'Besaran gelombang bunyi',
      body: [
        'Frekuensi (f) adalah banyaknya getaran per detik dan menentukan tinggi nada: frekuensi tinggi terdengar tinggi. Amplitudo menentukan keras bunyi. Telinga manusia umumnya mendengar sekitar 20 Hz sampai 20.000 Hz; di bawahnya disebut infrasonik dan di atasnya ultrasonik.',
        'Panjang gelombang λ adalah jarak antara dua rapatan yang berurutan, dan periode adalah waktu satu getaran penuh.',
      ],
      formulas: ['λ = v / f', 'T = 1 / f'],
    },
    {
      heading: 'Cepat rambat bunyi',
      body: [
        'Cepat rambat bunyi bergantung pada mediumnya dan, untuk udara, pada suhu: udara yang lebih hangat membuat bunyi merambat lebih cepat. Cepat rambat itu tidak bergantung pada frekuensi atau amplitudo, sehingga semua nada dari alat musik yang jauh tiba bersamaan.',
      ],
      formulas: ['v = 331,3 · √(1 + t / 273,15)   (t dalam °C)'],
      steps: [
        { text: 'Pada 0 °C v = 331,3 m/s, pada 20 °C v = 343,2 m/s, dan pada 40 °C v = 354,7 m/s.' },
        { text: 'Contoh dari simulasi: f = 440 Hz (nada A standar) pada 20 °C:', formula: 'λ = v / f = 343,2 / 440 = 0,780 m' },
        { text: 'Periodenya T = 1 / 440 = 2,27 ms. Pada 1000 Hz panjang gelombangnya 0,343 m, dan pada 100 Hz 3,43 m: nada rendah punya gelombang panjang.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tabung berisi lapisan-lapisan udara tipis (garis biru). Di tempat garis berdesakan terjadi rapatan (C), dan di tempat garis renggang terjadi renggangan (R). Tanda C dan R disembunyikan bila gelombangnya terlalu pendek untuk dibaca. Garis di bawah tabung menunjukkan satu panjang gelombang λ, dan grafik di bawahnya menunjukkan simpangan tiap lapisan dari tempat awalnya.',
        'Getaran bunyi terjadi ratusan kali per detik, jadi gerak diperlambat 200 kali agar terlihat. Simpangan lapisan udara sebenarnya jauh lebih kecil daripada gambar.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Udara dianggap gas ideal kering sehingga rumus kecepatan di atas berlaku. Gelombang dianggap sinus sempurna tanpa redaman, pantulan, atau penyerapan. Besar bunyi (intensitas dan desibel), efek Doppler, dan layangan dibahas di modul Efek Doppler, Desibel, dan Layangan.',
      ],
    },
  ],
  tryThis: [
    'Naikkan frekuensi dari 100 Hz ke 1000 Hz. Apa yang terjadi pada panjang gelombang λ, dan pada kecepatan rambat pola (lihat rapatan dan renggangan bergerak)?',
    'Naikkan suhu dari 0 °C ke 40 °C dengan frekuensi tetap. Apa yang berubah pada v dan λ? Mengapa?',
    'Ubah amplitudo. Apa yang berubah pada gambar, dan apa yang tidak berubah pada v dan λ?',
    'Perhatikan lapisan yang diberi warna kuning. Apakah lapisan itu ikut berjalan ke kanan bersama gelombang? Apa yang sebenarnya merambat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/string'),
  sliders: [
    { id: 'length', label: 'Panjang dawai (L)', kind: 'range', unit: 'm', min: 0.5, max: 1, step: 0.05, default: 0.65 },
    { id: 'tension', label: 'Tegangan dawai (F)', kind: 'range', unit: 'N', min: 40, max: 120, step: 10, default: 80 },
    { id: 'density', label: 'Massa per panjang (μ)', kind: 'range', unit: 'g/m', min: 0.4, max: 1, step: 0.1, default: 0.5 },
    { id: 'harmonic', label: 'Harmonik ke-n', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Gelombang berdiri',
      body: [
        'Pada dawai yang terikat di kedua ujungnya, gelombang yang berjalan memantul di ujung dan kembali. Gelombang yang datang dan gelombang pantulannya sama frekuensi dan amplitudonya tetapi berlawanan arah, dan keduanya dijumlahkan menurut prinsip superposisi (lihat modul Gelombang).',
      ],
      steps: [
        { text: 'Dua gelombang berlawanan arah dengan amplitudo A yang sama:', formula: 'y<sub>1</sub> = A sin(k x − ω t),   y<sub>2</sub> = A sin(k x + ω t)' },
        { text: 'Dengan rumus penjumlahan sinus, jumlahnya:', formula: 'y = 2 A sin(k x) cos(ω t)' },
        { text: 'Bentuk ini tidak berjalan. Tiap titik dawai bergetar naik turun di tempatnya dengan amplitudo 2A |sin(k x)| yang bergantung pada posisinya. Inilah gelombang berdiri.' },
      ],
    },
    {
      heading: 'Simpul dan perut',
      body: [
        'Simpul adalah titik yang selalu diam, tempat gelombang datang dan gelombang pantul selalu saling meniadakan. Perut adalah titik yang bergetar paling besar, tempat keduanya saling menguatkan. Jarak antara dua simpul yang berdekatan (atau dua perut yang berdekatan) adalah setengah panjang gelombang, λ / 2.',
      ],
    },
    {
      heading: 'Mengapa hanya frekuensi tertentu?',
      body: [
        'Ujung dawai terikat, jadi kedua ujung harus berupa simpul. Hal ini hanya mungkin bila panjang dawai berisi bilangan bulat setengah panjang gelombang.',
      ],
      formulas: ['L = n · λ / 2', 'f<sub>n</sub> = n · v / (2 L),   n = 1, 2, 3, ...'],
      steps: [
        { text: 'n = 1 adalah nada dasar (harmonik pertama), f₁ = v / (2 L). Frekuensi lainnya adalah kelipatan bulat f₁: f₂ = 2 f₁, f₃ = 3 f₁, dan seterusnya.' },
        { text: 'Dawai memiliki n + 1 simpul (dua ujung ikut dihitung) dan n perut pada harmonik ke-n.' },
      ],
    },
    {
      heading: 'Cepat rambat pada dawai',
      body: [
        'Cepat rambat gelombang pada dawai bergantung pada tegangan dan massa per panjang dawai, bukan pada frekuensi: dawai yang lebih kencang membuat gelombang lebih cepat, dan dawai yang lebih berat membuatnya lebih lambat.',
      ],
      formulas: ['v = √(F / μ)'],
      steps: [
        { text: 'Contoh dari simulasi: F = 80 N, μ = 0,5 g/m = 5,0 × 10⁻⁴ kg/m:', formula: 'v = √(80 / 5,0 × 10⁻⁴) = 400 m/s' },
        { text: 'Dengan L = 0,65 m, nada dasarnya f₁ = 400 / (2 · 0,65) = 307,7 Hz. Harmonik kedua f₂ = 615,4 Hz dengan λ = 2L / 2 = 0,65 m, tiga simpul dan dua perut.' },
      ],
    },
    {
      heading: 'Alat musik berdawai',
      body: [
        'Rumus f₁ = (1 / 2L) √(F / μ) menjelaskan cara menyetel gitar dan biola. Menekan dawai memperpendek L sehingga nada naik. Mengencangkan dawai menaikkan F sehingga nada naik. Dawai yang lebih tebal (μ lebih besar) menghasilkan nada lebih rendah. Dawai nyata bergetar dengan campuran beberapa harmonik sekaligus, dan campuran itu menentukan warna bunyi (timbre) yang membedakan satu alat musik dari yang lain.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Titik merah adalah simpul, dan lingkaran kuning adalah perut (di puncak garis putus, yaitu selubung gerak dawai). Garis di bawah menunjukkan L dan jarak antar simpul λ/2. Bentuk dawai berubah dengan faktor cos ω t: semua titik mencapai simpangan terbesar dan melewati posisi lurus pada saat yang sama, sedangkan bagian di kiri dan kanan sebuah simpul bergerak berlawanan arah, dan posisi simpul tidak berubah. Getaran terjadi ratusan kali per detik, jadi gerak diperlambat 500 kali, dan simpangan digambar jauh lebih besar dari aslinya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Dawai dianggap ideal: tanpa redaman, tanpa kekakuan, dan kedua ujungnya terikat tetap. Dawai sungguhan sedikit kaku sehingga harmonik tingginya sedikit lebih tinggi daripada kelipatan bulat nada dasar, dan getarannya meredup bila tidak dipetik lagi.',
      ],
    },
  ],
  tryThis: [
    'Pilih n = 1, lalu naikkan n sampai 6. Berapa banyak simpul dan perut pada tiap n, dan bagaimana frekuensi berubah?',
    'Dengan n = 1, pendekkan dawai dari 1,0 m ke 0,5 m. Berapa kali frekuensi nada dasar berubah? Cocokkan dengan rumus.',
    'Gandakan tegangan F. Apa yang terjadi pada cepat rambat dan pada nada dasar? Mengapa tidak berubah dua kali?',
    'Gandakan massa per panjang μ (dari 0,5 g/m ke 1,0 g/m). Nada naik atau turun, dan berapa kali nada dasar berubah? Cocokkan dengan rumus f₁ = (1 / 2L) √(F / μ).',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pipe'),
  sliders: [
    {
      id: 'kind',
      label: 'Jenis pipa',
      kind: 'choice',
      options: [
        { value: 'tertutup', label: 'Tertutup di satu ujung' },
        { value: 'terbuka', label: 'Terbuka di kedua ujung' },
      ],
      default: 'tertutup',
    },
    { id: 'length', label: 'Panjang pipa (L)', kind: 'range', unit: 'm', min: 0.2, max: 1, step: 0.05, default: 0.5 },
    { id: 'mode', label: 'Mode resonansi ke-n', kind: 'range', unit: '', min: 1, max: 4, step: 1, default: 1 },
    { id: 'temperature', label: 'Suhu udara', kind: 'range', unit: '°C', min: 0, max: 40, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Resonansi',
      body: [
        'Setiap benda yang dapat bergetar punya frekuensi alami tertentu. Bila ia digetarkan pada frekuensi itu, getarannya menjadi besar; ini disebut resonansi. Kolom udara di dalam pipa juga punya frekuensi resonansi, dan itulah yang menentukan nada suling, organa, dan botol yang ditiup. Pada resonansi, gelombang bunyi yang masuk dan pantulannya di ujung pipa membentuk gelombang berdiri di dalam pipa.',
      ],
    },
    {
      heading: 'Ujung pipa menentukan simpul dan perut',
      body: [
        'Di ujung tertutup udara tidak dapat bergerak, jadi di sana ada simpul simpangan. Di ujung terbuka udara bebas bergerak, jadi di sana ada perut simpangan. Tekanan berperilaku sebaliknya: di tempat simpangan udara nol (simpul), udara paling ditekan dan direnggangkan sehingga perubahan tekanan terbesar (perut tekanan); di ujung terbuka tekanan sama dengan tekanan luar sehingga perubahan tekanan nol.',
      ],
    },
    {
      heading: 'Pipa terbuka di kedua ujung',
      body: [
        'Kedua ujung berupa perut, jadi panjang pipa berisi bilangan bulat setengah panjang gelombang. Semua harmonik dapat beresonansi.',
      ],
      formulas: ['L = n · λ / 2', 'f<sub>n</sub> = n · v / (2 L),   n = 1, 2, 3, ...'],
    },
    {
      heading: 'Pipa tertutup di satu ujung',
      body: [
        'Satu ujung simpul dan satu ujung perut, jadi panjang pipa berisi seperempat panjang gelombang, tiga perempat, lima perempat, dan seterusnya. Hanya harmonik ganjil yang dapat beresonansi.',
      ],
      formulas: ['L = (2n − 1) · λ / 4', 'f<sub>n</sub> = (2n − 1) · v / (4 L),   n = 1, 2, 3, ...'],
      steps: [
        { text: 'Contoh dari simulasi: pipa tertutup, L = 0,50 m, 20 °C (v = 343,2 m/s):', formula: 'f<sub>1</sub> = 343,2 / (4 · 0,50) = 171,6 Hz,   λ = 4 L = 2,00 m' },
        { text: 'Mode kedua adalah harmonik ketiga: f = 3 · 171,6 = 514,8 Hz dengan λ = 0,667 m.' },
        { text: 'Pipa terbuka dengan panjang yang sama (0,50 m) bernada dasar 343,2 / (2 · 0,50) = 343,2 Hz, jadi nada dasar pipa tertutup setengahnya: satu oktaf lebih rendah.' },
      ],
    },
    {
      heading: 'Pengaruh suhu',
      body: [
        'Frekuensi resonansi sebanding dengan cepat rambat bunyi, dan cepat rambat naik bila suhu naik. Pipa tertutup sepanjang 0,50 m menghasilkan nada dasar 165,7 Hz pada 0 °C tetapi 177,4 Hz pada 40 °C. Itu sebabnya alat tiup menjadi lebih tinggi nadanya bila udara di dalamnya hangat, dan pemain menyetelnya ulang.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Garis biru adalah lapisan-lapisan udara di dalam pipa, dan lapisan kuning membantu melihat gerakannya. Huruf N menandai simpul simpangan dan P menandai perut simpangan. Grafik biru menunjukkan amplitudo simpangan di sepanjang pipa, dan grafik oranye menunjukkan amplitudo perubahan tekanan; keduanya bergeser seperempat panjang gelombang. Getaran terjadi ratusan sampai ribuan kali per detik, jadi gerak diperlambat 500 kali, dan simpangan digambar jauh lebih besar dari aslinya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Pipa dianggap ideal dan tanpa redaman. Pada pipa nyata ujung terbuka bertindak seperti pipa sedikit lebih panjang (koreksi ujung, sekitar 0,6 kali jari-jari pipa), dan itu diabaikan di sini. Udara dianggap gas ideal kering untuk menghitung cepat rambat bunyi. Bunyi yang keluar dari pipa, intensitas, dan harmonik campuran tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Pilih pipa tertutup dan naikkan mode n dari 1 ke 4. Harmonik ke berapa yang beresonansi pada tiap mode, dan berapa frekuensinya?',
    'Bandingkan pipa tertutup dan pipa terbuka dengan panjang yang sama, mode 1. Berapa perbandingan nada dasarnya? Mengapa?',
    'Perhatikan huruf N dan P dan grafik tekanan. Mengapa di ujung tertutup perubahan tekanannya terbesar, padahal udaranya tidak bergerak?',
    'Naikkan suhu dari 0 °C ke 40 °C. Apa yang terjadi pada frekuensi resonansi dan pada panjang gelombang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'sound',
  title: 'Bunyi dan Gelombang Berdiri',
  summary: 'Lihat bunyi sebagai rapatan dan renggangan udara, gelombang berdiri pada dawai dengan simpul dan perut, dan nada dari pipa terbuka dan tertutup.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
