import type { LevelConfig, ModuleManifest } from '@/core/types';

// Inductor module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. Ideal long solenoid (uniform field inside), cores with a constant example relative
// permeability (no saturation), ideal battery and wires, and an idealised linear current fall when the switch opens. Numbers in
// the lessons come from core/physics/inductor.ts.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/solenoid'),
  animated: false,
  sliders: [
    { id: 'turns', label: 'Jumlah lilitan (N)', kind: 'range', unit: 'lilitan', min: 100, max: 1000, step: 50, default: 500 },
    { id: 'length', label: 'Panjang kumparan (ℓ)', kind: 'range', unit: 'cm', min: 5, max: 30, step: 1, default: 10 },
    { id: 'radius', label: 'Jari-jari kumparan (r)', kind: 'range', unit: 'cm', min: 0.5, max: 3, step: 0.5, default: 1 },
    {
      id: 'core',
      label: 'Inti kumparan (μr)',
      kind: 'choice',
      options: [
        { value: '1', label: 'Udara (μr = 1)' },
        { value: '100', label: 'Besi lunak, contoh (μr = 100)' },
        { value: '1000', label: 'Besi lunak, contoh (μr = 1000)' },
      ],
      default: '1',
    },
  ],
  lesson: [
    {
      heading: 'Apa itu induktor?',
      body: [
        'Induktor adalah kumparan kawat. Bila arus mengalir di kumparan, timbul medan magnet di dalamnya. Bila arus berubah, medan magnet dan fluks di kumparan ikut berubah, dan menurut hukum Faraday perubahan fluks itu menimbulkan GGL induksi di kumparan itu sendiri.',
        'Menurut hukum Lenz, GGL itu selalu melawan perubahan arus: bila arus naik, GGL menahannya; bila arus turun, GGL berusaha mempertahankannya. Peristiwa ini disebut induksi diri.',
      ],
    },
    {
      heading: 'Induktansi L',
      body: [
        'Induktansi L menyatakan seberapa kuat sebuah kumparan melawan perubahan arus: GGL yang muncul sebanding dengan L dan dengan laju perubahan arus. Satuannya henry (H). Kumparan sehari-hari biasanya bernilai mH (10⁻³ H) atau μH (10⁻⁶ H); simulasi memilih awalan yang pas secara otomatis.',
        'Untuk solenoid panjang (kumparan lurus yang jauh lebih panjang daripada jari-jarinya), L ditentukan oleh bentuk kumparan dan bahan intinya: jumlah lilitan N, luas penampang A = π r², panjang ℓ, dan permeabilitas relatif inti μr. Konstanta μ₀ = 1,257 × 10⁻⁶ N/A² adalah permeabilitas vakum.',
        'L sebanding dengan N², bukan N: menggandakan lilitan menggandakan medan di dalam kumparan dan juga menggandakan jumlah lilitan yang dilingkupi medan itu. L juga sebanding dengan A dan berbanding terbalik dengan ℓ (untuk N yang sama).',
      ],
      formulas: ['L = μ<sub>0</sub> μ<sub>r</sub> N² A / ℓ', 'GGL induksi diri: ε = −L ΔI / Δt'],
    },
    {
      heading: 'Inti besi',
      body: [
        'Inti besi lunak memperkuat medan magnet di dalam kumparan, sehingga L menjadi μr kali nilai dengan inti udara. Simulasi memakai μr = 100 dan 1000 sebagai nilai contoh yang dianggap tetap. Pada besi nyata μr bergantung pada jenis besi dan pada besar arus: bila arus besar, inti menjadi jenuh dan μr efektifnya turun. Model ini tidak memperhitungkan kejenuhan.',
        'Model juga menganggap inti mengisi seluruh jalur medan (seperti inti tertutup). Pada batang besi lurus, medan kembali lewat udara sehingga L naik jauh lebih kecil daripada μr kali.',
      ],
    },
    {
      heading: 'Energi yang tersimpan',
      body: [
        'Untuk membangun arus I di induktor, sumber harus bekerja melawan GGL induksi diri. Kerja itu tersimpan sebagai energi di medan magnet kumparan. Simulasi menampilkan energinya pada arus contoh 1 A.',
      ],
      formulas: ['U = ½ L I²'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: N = 500 lilitan, ℓ = 10 cm, r = 1,0 cm, inti udara.'],
      steps: [
        { text: 'Luas penampang:', formula: 'A = π × (0,01 m)² = 3,14 × 10<sup>−4</sup> m² = 3,14 cm²' },
        { text: 'Induktansi:', formula: 'L = 1,257 × 10<sup>−6</sup> × 1 × 500² × 3,14 × 10<sup>−4</sup> / 0,10 = 9,87 × 10<sup>−4</sup> H = 987 μH' },
        { text: 'Energi pada 1 A:', formula: 'U = ½ × 987 μH × (1 A)² = 493 μJ' },
        { text: 'Ganti inti dengan besi lunak contoh μr = 100: L menjadi 100 kali, 98,7 mH, dan energi pada 1 A menjadi 49,3 mJ. Dengan μr = 1000: L = 987 mH.' },
        { text: 'Kembali ke inti udara. Gandakan N menjadi 1000: L menjadi 4 kali, 3,95 mH. Gandakan ℓ menjadi 20 cm (N tetap 500): L turun separuh menjadi 493 μH. Gandakan r menjadi 2,0 cm: A menjadi 4 kali, jadi L juga 3,95 mH.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Panjang dan jari-jari kumparan digambar dengan skala yang sama, jadi bentuknya sesuai perbandingan ℓ dan r. Satu lilitan pada gambar mewakili 25 lilitan sebenarnya, sehingga kumparan pendek dengan banyak lilitan tampak sangat rapat. Warna inti hanya menandai bahan: inti udara digambar kosong dengan garis putus-putus.',
        'Rumus solenoid panjang menganggap medan di dalam kumparan seragam. Bila kumparan tidak jauh lebih panjang daripada jari-jarinya, medan melemah di dekat ujung dan L sebenarnya lebih kecil dari hasil rumus. Bahkan pada ℓ = 10 r, L sebenarnya masih sekitar 8 % lebih kecil daripada hasil rumus. Layar memberi peringatan bila ℓ kurang dari 10 r.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (500 lilitan, 10 cm, 1,0 cm, udara), hitung L dengan tangan dari L = μ₀ μr N² A / ℓ, lalu cocokkan dengan layar (987 μH).',
    'Gandakan N dari 500 menjadi 1000. Berapa kali L berubah? Jelaskan mengapa bukan 2 kali.',
    'Gandakan r dari 1,0 cm menjadi 2,0 cm. Berapa kali A dan L berubah? Muncul peringatan apa di layar, dan mengapa?',
    'Ganti inti udara dengan besi lunak μr = 100. Berapa L dan energi pada 1 A sekarang?',
    'Gandakan ℓ dari 10 cm menjadi 20 cm dengan N tetap 500. Bagaimana L dan jumlah lilitan per meter berubah?',
    'Cari pengaturan dengan L terkecil di simulasi. Berapa nilainya, dan apa awalan satuannya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rl'),
  animated: false,
  play: 'time',
  sliders: [
    { id: 'voltage', label: 'Tegangan baterai (V)', kind: 'range', unit: 'V', min: 2, max: 24, step: 2, default: 12 },
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'Ω', min: 5, max: 100, step: 5, default: 10 },
    { id: 'inductance', label: 'Induktansi (L)', kind: 'range', unit: 'mH', min: 10, max: 500, step: 10, default: 100 },
    { id: 'time', label: 'Waktu sejak saklar ditutup (t)', kind: 'range', unit: 'τ', min: 0, max: 5, step: 0.1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Menutup saklar pada rangkaian RL',
      body: [
        'Rangkaian RL seri berisi baterai, resistor R, dan induktor L. Tanpa induktor, arus langsung menjadi V / R begitu saklar ditutup. Dengan induktor, arus harus naik dari nol, dan induktor melawan kenaikan itu dengan GGL induksi diri.',
        'Tepat saat saklar ditutup (t = 0), arus masih nol, jadi tegangan di resistor I R juga nol dan seluruh tegangan baterai berada di induktor. Lalu arus naik, tegangan di resistor naik, dan tegangan di induktor turun. Pada setiap saat tegangan baterai sama dengan I R ditambah tegangan di induktor.',
        'Lama-kelamaan arus hampir tetap, laju perubahannya hampir nol, sehingga tegangan di induktor hampir nol dan arus mendekati V / R. Induktor ideal (tanpa hambatan) pada arus tetap berperilaku seperti kawat biasa.',
      ],
    },
    {
      heading: 'Konstanta waktu τ = L / R',
      body: [
        'Seberapa cepat arus naik ditentukan oleh konstanta waktu τ (tau) = L / R, dalam sekon (H / Ω = s). L besar lebih kuat melawan perubahan arus, jadi memperlambat. R besar justru mempercepat: arus awalnya naik dengan laju yang sama, V / L, tetapi arus akhir V / R lebih kecil, sehingga lebih cepat tercapai.',
        'Kenaikan arus berbentuk eksponensial. Pada t = τ arus mencapai 63,2 persen arus akhir; pada 3τ 95,0 persen; pada 5τ 99,3 persen. Arus mencapai separuh nilai akhirnya pada t = τ ln 2 ≈ 0,693 τ dan 99 persen pada t = τ ln 100 ≈ 4,61 τ.',
      ],
      formulas: [
        'I(t) = (V / R)(1 − e<sup>−t/τ</sup>)',
        'V<sub>L</sub>(t) = V e<sup>−t/τ</sup>',
        'τ = L / R,  waktu sampai pecahan f dari arus akhir: t = −τ ln(1 − f)',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: V = 12 V, R = 10 Ω, L = 100 mH.'],
      steps: [
        { text: 'Konstanta waktu dan arus akhir:', formula: 'τ = 0,100 H / 10 Ω = 10,0 ms,  I<sub>akhir</sub> = 12 / 10 = 1,20 A' },
        { text: 'Pada t = 1τ = 10,0 ms:', formula: 'I = 1,20 × (1 − e<sup>−1</sup>) = 759 mA (63,2 %),  V<sub>L</sub> = 12 × e<sup>−1</sup> = 4,41 V' },
        { text: 'Tegangan di resistor pada saat itu I R = 7,59 V. Jumlahnya dengan 4,41 V adalah 12 V, sama dengan tegangan baterai.' },
        { text: 'Pada 3τ = 30,0 ms arus 1,14 A dan tegangan di induktor 597 mV. Pada 5τ = 50,0 ms arus 1,19 A (99,3 %) dan tegangan di induktor 80,9 mV.' },
        { text: 'Arus mencapai 50 persen I akhir pada 6,93 ms dan 99 persen pada 46,1 ms.' },
        { text: 'Energi di induktor pada arus akhir: ½ × 0,100 H × (1,20 A)² = 72,0 mJ. Pada t = τ energinya baru 28,8 mJ.' },
      ],
    },
    {
      heading: 'Bila sumber dilepas',
      body: [
        'Bila baterai diganti kawat penghubung sehingga arus mengalir dalam lingkaran R dan L saja, induktor mempertahankan arus yang sudah ada. Arus tidak langsung hilang, tetapi meluruh secara eksponensial dengan konstanta waktu yang sama, τ = L / R. Energi ½ L I² yang tersimpan berubah menjadi kalor di resistor. Simulasi tingkat ini menampilkan proses naik saja.',
      ],
      formulas: ['I(t) = I<sub>0</sub> e<sup>−t/τ</sup>'],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Penggeser t memilih satu saat, dalam satuan τ, dari 0 sampai 5τ. Grafik atas adalah arus I(t) dan grafik bawah tegangan di induktor, keduanya untuk 0 sampai 5τ. Garis tegak utuh menunjukkan saat t yang dipilih, dan titik pada tiap kurva menunjukkan nilainya pada saat itu.',
        'Garis kuning putus-putus mendatar menandai 63,2 persen arus akhir; garis itu berakhir tepat di 1τ, tempat kurva arus memotongnya. Garis tegak putus-putus menandai 1τ sampai 5τ; waktu sebenarnya untuk 1τ dan 5τ tertulis di bawahnya. Sumbu tegak grafik arus memakai satuan yang sesuai dengan arus akhir (A atau mA).',
        'Rangkaian dianggap ideal: baterai tanpa hambatan dalam, dan hambatan kawat kumparan sudah termasuk dalam R.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, berapa persen arus akhir yang sudah tercapai pada t = 1τ? Cocokkan dengan 63,2 persen. Berapa persen pada 3τ dan 5τ?',
    'Atur t = 0. Berapa arus dan tegangan di induktor? Mengapa seluruh tegangan baterai berada di induktor?',
    'Gandakan L dari 100 menjadi 200 mH. Bagaimana τ dan arus akhir berubah?',
    'Gandakan R dari 10 menjadi 20 Ω. Bagaimana τ dan arus akhir berubah? Bandingkan dengan menggandakan L.',
    'Pada pengaturan awal dan t = 2,0τ, jumlahkan tegangan di resistor dan tegangan di induktor. Bandingkan dengan tegangan baterai.',
    'Cari waktu sampai arus mencapai 99 persen I akhir untuk pengaturan awal (46,1 ms). Berapa kali τ itu?',
    'Atur L = 500 mH dan R = 5 Ω, lalu L = 10 mH dan R = 100 Ω. Berapa τ pada masing-masing, dan dalam satuan apa layar menuliskannya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/interrupt'),
  animated: false,
  play: 'current',
  sliders: [
    { id: 'inductance', label: 'Induktansi (L)', kind: 'range', unit: 'mH', min: 10, max: 500, step: 10, default: 100 },
    { id: 'current', label: 'Arus sebelum diputus (I)', kind: 'range', unit: 'A', min: 0.5, max: 5, step: 0.5, default: 2 },
    {
      id: 'interval',
      label: 'Selang pemutusan (Δt)',
      kind: 'choice',
      options: [
        { value: '0.00001', label: '10 μs' },
        { value: '0.0001', label: '100 μs' },
        { value: '0.001', label: '1 ms' },
        { value: '0.01', label: '10 ms' },
      ],
      default: '0.001',
    },
  ],
  lesson: [
    {
      heading: 'Memutus arus induktor',
      body: [
        'Bila saklar dibuka saat arus I mengalir di induktor, arus dipaksa turun ke nol dalam waktu singkat Δt. Induktor melawan perubahan ini dengan GGL induksi diri yang berusaha mempertahankan arus. Makin cepat arus diputus, makin besar laju perubahan arus, dan makin besar GGL yang muncul.',
        'Bila arus dianggap turun lurus (laju tetap) dari I ke nol dalam Δt, laju perubahan arusnya I / Δt dan besar GGL rata-ratanya L I / Δt. Tegangan ini terutama muncul di antara kedua kontak saklar yang sedang terbuka, dan bisa jauh lebih besar daripada tegangan baterai yang semula mendorong arus.',
      ],
      formulas: ['ε<sub>rata-rata</sub> = L ΔI / Δt = L I / Δt'],
    },
    {
      heading: 'Energi yang harus dilepas',
      body: [
        'Sebelum saklar dibuka, induktor menyimpan energi ½ L I² di medan magnetnya. Ketika arus menjadi nol, energi itu harus berpindah ke tempat lain. Energinya tidak bergantung pada Δt; yang bergantung pada Δt adalah seberapa cepat energi itu dilepas, yaitu daya rata-ratanya.',
      ],
      formulas: ['W = ½ L I²', 'P<sub>rata-rata</sub> = W / Δt'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: L = 100 mH, I = 2,0 A, Δt = 1 ms.'],
      steps: [
        { text: 'Laju perubahan arus:', formula: 'I / Δt = 2,0 A / 0,001 s = 2,00 kA/s' },
        { text: 'GGL rata-rata:', formula: 'ε = 0,100 H × 2,0 A / 0,001 s = 200 V' },
        { text: 'Energi dan daya rata-rata:', formula: 'W = ½ × 0,100 × 2,0² = 200 mJ,  P = 0,200 J / 0,001 s = 200 W' },
        { text: 'Dengan L dan I yang sama tetapi Δt = 10 μs, energinya tetap 200 mJ, tetapi GGL rata-rata menjadi 20,0 kV dan daya rata-rata 20,0 kW, masing-masing 100 kali lebih besar. Dengan Δt = 10 ms, GGL turun menjadi 20,0 V.' },
        { text: 'Pengaturan terbesar di simulasi (L = 500 mH, I = 5,0 A, Δt = 10 μs) memberi GGL rata-rata 250 kV dan energi 6,25 J.' },
      ],
    },
    {
      heading: 'Model linear dan saklar nyata',
      body: [
        'Simulasi menggambar arus yang turun lurus dan GGL yang tetap selama Δt. Ini penyederhanaan supaya hubungan L I / Δt mudah dilihat. Pada saklar nyata, GGL yang besar dapat membuat udara di antara kontak menghantarkan listrik dan timbul busur atau percikan. Arus lalu tidak turun lurus, Δt tidak ditentukan oleh kita, dan GGL sesaat dapat lebih besar atau lebih kecil daripada rata-ratanya.',
        'Energi ½ L I² yang dilepas berubah menjadi bentuk lain, misalnya panas dan cahaya pada busur. Dalam rangkaian elektronik, induktor sering diberi dioda yang dipasang paralel dan terbalik sehingga tidak menghantar saat arus normal; saat arus diputus, arus punya jalan untuk meluruh perlahan, dan energinya menjadi kalor di rangkaian itu.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Gambar atas adalah rangkaian dengan saklar yang sedang dibuka. Grafik di bawahnya memakai sumbu waktu dari −Δt sampai 2Δt: saklar mulai dibuka pada t = 0 dan arus menjadi nol pada t = Δt. Grafik atas adalah arus, grafik bawah adalah GGL rata-rata.',
        'Sumbu tegak grafik GGL menyesuaikan diri dengan nilainya (mV, V, atau kV), jadi tinggi pulsa selalu sama; bandingkan angka di sumbu dan di panel untuk melihat perubahan besarnya. Tanda GGL tidak digambar; grafik menunjukkan besarnya.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (100 mH, 2,0 A, 1 ms), hitung GGL rata-rata dengan tangan dan cocokkan dengan layar (200 V).',
    'Ganti Δt dari 1 ms menjadi 10 μs. Berapa kali GGL rata-rata berubah? Apakah energi yang tersimpan berubah?',
    'Gandakan I dari 2,0 menjadi 4,0 A. Berapa kali GGL berubah, dan berapa kali energinya berubah? Mengapa berbeda?',
    'Gandakan L dari 100 menjadi 200 mH. Bagaimana GGL rata-rata, energi, dan daya rata-rata berubah?',
    'Cari pengaturan dengan GGL rata-rata terkecil di simulasi. Berapa nilainya?',
    'Mengapa model ini disebut ideal? Sebutkan apa yang berbeda pada saklar nyata.',
  ],
};

const manifest: ModuleManifest = {
  id: 'inductor',
  title: 'Induktor dan Rangkaian RL',
  summary: 'Pelajari apa yang menentukan induktansi solenoid, bagaimana arus naik perlahan di rangkaian RL, dan mengapa memutus arus induktor dengan cepat menimbulkan GGL yang besar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
