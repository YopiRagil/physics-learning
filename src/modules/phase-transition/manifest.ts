import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-phase-transition-design.md. Numbers in the lessons match the screen.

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
const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([key, text]) => ({ value: key, label: text })),
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/crowd'),
  sliders: [
    choice('mode', 'Percobaan', [['hold', 'Suhu tetap'], ['cool', 'Dinginkan perlahan']]),
    range('temperature', 'Suhu (suhu akhir bila didinginkan)', '% suhu kritis', 40, 180, 5, 60),
  ],
  lesson: [
    {
      heading: 'Panah yang meniru tetangganya',
      body: [
        'Bayangkan papan berisi 256 panah kecil. Setiap panah hanya bisa menunjuk ke atas atau ke bawah, dan ia hanya melihat empat tetangga terdekatnya.',
        'Panah lebih suka searah dengan tetangganya. Namun panas mengguncangnya, sehingga kadang ia berbalik melawan tetangganya. Makin panas, makin sering itu terjadi.',
      ],
    },
    {
      heading: 'Tidak ada pemimpin',
      body: [
        'Pasang suhu 60% dan tekan Mulai. Awalnya arah panah acak. Lalu muncul gumpalan yang searah, gumpalan itu saling berebut, dan akhirnya hampir semua panah searah.',
        'Tidak ada yang memberi perintah. Aturannya hanya soal tetangga, tetapi hasilnya terlihat di seluruh papan. Arah yang menang ditentukan oleh kebetulan.',
      ],
    },
    {
      heading: 'Mendadak di satu suhu',
      body: [
        'Pilih "Dinginkan perlahan". Pada suhu tinggi, kira-kira separuh panah ke atas dan separuh ke bawah. Di sekitar suhu tertentu, keteraturan muncul dalam selang suhu yang sempit. Suhu itu disebut suhu kritis.',
        'Perubahan seperti ini disebut perubahan fase. Aturan antarpanah tidak berubah sedikit pun. Yang berubah hanya pemenangnya: meniru atau guncangan.',
      ],
      steps: [
        { text: 'Papan yang sangat besar, 80% suhu kritis:', formula: '98% panah searah' },
        { text: 'Pada 95% suhu kritis:', formula: '92%' },
        { text: 'Pada 100% suhu kritis ke atas:', formula: '50%, tidak ada yang menang' },
      ],
    },
    {
      heading: 'Contoh di alam',
      body: [
        'Besi bekerja dengan cara yang mirip. Magnet kecil di dalamnya saling menyearahkan. Di atas 770 °C, guncangan panas menang dan besi tidak lagi menjadi magnet tetap.',
        'Model ini diusulkan Wilhelm Lenz pada tahun 1920 dan diteliti muridnya, Ernst Ising. Karena itu namanya model Ising.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Papan kita hanya 16 × 16, jadi peralihannya lebih landai daripada garis hijau, dan di dekat suhu kritis arahnya masih bisa berayun. Magnet di dalam besi juga tidak hanya punya dua arah.'],
    },
  ],
  tryThis: [
    'Pilih "Suhu tetap" dan bandingkan 60%, 100%, dan 140%. Pada suhu mana tidak ada arah yang menang?',
    'Pilih "Dinginkan perlahan" sampai 40%. Pada suhu berapa kira-kira garis putih mulai naik dengan cepat?',
    'Pasang 60% dan perhatikan panah putih. Berapa tetangganya yang searah, dan sebesar apa peluangnya untuk berbalik?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lattice'),
  sliders: [
    range('temperature', 'Suhu kT/J', '', 1, 4, 0.05, 2),
    range('field', 'Medan luar h/J', '', -1, 1, 0.1, 0),
    choice('start', 'Keadaan awal', [['random', 'Acak'], ['up', 'Semua atas']]),
    choice('graph', 'Grafik', [['temperature', 'Terhadap suhu'], ['time', 'Terhadap waktu']]),
  ],
  lesson: [
    {
      heading: 'Energi antartetangga',
      body: [
        'Setiap kotak punya spin s yang bernilai +1 (atas) atau −1 (bawah). Dua tetangga yang searah menyumbang energi −J, dan yang berlawanan +J. Garis kuning di gambar menandai pasangan yang berlawanan.',
        'Medan luar h membuat spin yang searah medan lebih disukai.',
      ],
      formulas: ['E = −J Σ s<sub>i</sub> s<sub>j</sub> − h Σ s<sub>i</sub>', 'm = rata-rata s'],
      steps: [
        { text: 'Setiap spin punya 4 tetangga, tiap pasangan dihitung sekali. Semua searah tanpa medan:', formula: 'E = −2J tiap spin' },
      ],
    },
    {
      heading: 'Aturan Metropolis',
      body: [
        'Pilih satu spin secara acak dan hitung perubahan energi ΔE bila ia dibalik. Bila energinya turun atau tetap, balik. Bila naik, balik hanya dengan peluang e^(−ΔE/kT).',
        'Aturan ini membuat setiap susunan akhirnya muncul sesuai distribusi Boltzmann. Ini cara menghitung keadaan setimbang, bukan tiruan gerak atom yang sebenarnya.',
      ],
      formulas: ['ΔE = 2 s (J × jumlah spin tetangga + h)'],
      steps: [
        { text: '4 tetangga searah, h = 0:', formula: 'ΔE = 2 × 4J = 8J' },
        { text: 'Pada kT/J = 2:', formula: 'peluang e<sup>−4</sup> = 1,83%' },
        { text: 'Pada kT/J = 4:', formula: 'peluang e<sup>−2</sup> = 13,53%' },
      ],
    },
    {
      heading: 'Suhu kritis',
      body: ['Lars Onsager memecahkan model dua dimensi ini tanpa medan pada tahun 1944. Di bawah suhu kritis, magnetisasinya tidak nol walaupun tidak ada medan. Di atasnya, magnetisasinya nol.'],
      formulas: ['kT<sub>c</sub> / J = 2 / ln(1 + √2) = 2,269', '|m| = [1 − sinh<sup>−4</sup>(2J/kT)]<sup>1/8</sup>'],
      steps: [
        { text: 'kT/J = 1,5:', formula: '|m| = 0,99' },
        { text: 'kT/J = 2:', formula: '|m| = 0,91' },
        { text: 'kT/J = 2,25:', formula: '|m| = 0,67' },
      ],
    },
    {
      heading: 'Daerah yang berebut',
      body: ['Dari awal yang acak dan suhu rendah, muncul daerah-daerah yang tumbuh dan saling memakan. Batasnya memakan energi, jadi batas yang panjang cenderung menyusut. Kadang dua daerah berbentuk pita lurus dan bertahan sangat lama. Itu belum setimbang, hanya tertahan. Contohnya kT/J = 1,6 dari awal acak: |m| berakhir di 0,13, padahal nilai setimbangnya 0,98.'],
    },
    {
      heading: 'Medan dan keadaan yang tertahan',
      body: [
        'Mulai dari semua atas dengan suhu 1,5 dan medan −0,2. Medan mendorong ke bawah, tetapi hampir semua spin tetap di atas sampai akhir simulasi. Daerah kecil yang berbalik menyusut lagi karena batasnya terlalu mahal.',
        'Dengan medan −0,3, suatu saat muncul daerah yang cukup besar. Daerah itu terus tumbuh sampai seluruh kisi berbalik. Pembekuan air yang sangat dingin juga menunggu inti es yang cukup besar.',
      ],
      steps: [
        { text: 'Medan −0,3, m melewati nol pada:', formula: 'putaran 445' },
        { text: 'Medan −0,5:', formula: 'putaran 57' },
      ],
    },
    {
      heading: 'Batas simulasi',
      body: ['Kisinya hanya 32 × 32 dan berjalan 600 putaran. Di dekat 2,269 hasilnya berayun lambat dan bisa jauh dari garis hijau. Saat h = 0, arah atas dan bawah setara, jadi yang dibandingkan adalah |m|.'],
    },
  ],
  tryThis: [
    'Tanpa medan, bandingkan kT/J = 2 dan 3. Pada suhu mana rata-rata m mendekati nol?',
    'Mulai dari semua atas dengan kT/J = 1,5 dan grafik terhadap waktu. Berapa medan negatif terlemah yang membalik kisi sebelum simulasi selesai?',
    'Pada kT/J = 3, naikkan medan dari 0 ke 0,5. Mengapa m langsung tidak nol walaupun suhunya di atas suhu kritis?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/critical'),
  sliders: [
    choice('topic', 'Yang diamati', [['clusters', 'Gumpalan'], ['order', 'Keteraturan'], ['heat', 'Kapasitas kalor']]),
    range('temperature', 'Suhu T/T_c', '', 0.8, 1.2, 0.01, 1),
    choice('size', 'Lebar kisi L', [['8', '8'], ['16', '16'], ['32', '32'], ['64', '64']], '64'),
  ],
  lesson: [
    {
      heading: 'Panjang korelasi',
      body: [
        'Seberapa jauh sebuah spin masih memengaruhi spin lain? Jarak itu disebut panjang korelasi ξ. Jauh dari suhu kritis nilainya hanya beberapa jarak kisi. Mendekati suhu kritis nilainya membesar tanpa batas.',
        'Rumus di bawah berlaku sepanjang sumbu kisi yang tak berhingga, dengan K = J/kT. Di bawah T_c, ξ adalah jarak hilangnya korelasi simpangan spin dari rata-ratanya.',
      ],
      formulas: ['T > T<sub>c</sub>: 1/ξ = ln(coth K) − 2K', 'T &lt; T<sub>c</sub>: 1/ξ = 2 [2K − ln(coth K)]', 'dekat T<sub>c</sub>: ξ ∝ 1/|T − T<sub>c</sub>|'],
      steps: [
        { text: 'T = 1,1 T_c:', formula: 'ξ = 6,1' },
        { text: 'T = 1,02 T_c:', formula: 'ξ = 28,8' },
        { text: 'T = 1,01 T_c:', formula: 'ξ = 57,1' },
      ],
    },
    {
      heading: 'Gumpalan segala ukuran',
      body: [
        'Gumpalan di sini adalah spin searah yang benar-benar tersambung: dua tetangga searah disambung dengan peluang 1 − e^(−2J/kT). Tanpa peluang itu, spin yang searah karena kebetulan ikut terhitung.',
        'Tepat di suhu kritis tidak ada ukuran yang istimewa. Ada gumpalan 1 spin, puluhan, ratusan, sampai sebesar kisi. Pada grafik berskala pangkat, banyaknya turun hampir lurus. Itu tanda hukum pangkat.',
        'Pada 0,8 T_c, gumpalan berukuran sedang hampir tidak ada: hanya satu gumpalan raksasa dan sisa yang kecil-kecil. Pada 1,2 T_c, gumpalan raksasanya yang hilang.',
        'Zat cair di dekat titik kritisnya menunjukkan hal yang serupa. Rapat dan renggang bercampur dalam ukuran yang sebanding dengan panjang gelombang cahaya, sehingga cairan bening menjadi keruh. Gejala ini disebut opalesensi kritis.',
      ],
    },
    {
      heading: 'Eksponen kritis',
      body: [
        'Di dekat T_c, magnetisasi mengikuti pangkat dari jarak ke suhu kritis. Pangkatnya, β, bernilai 1/8 untuk kisi dua dimensi.',
        'Teori medan rata-rata menganggap setiap spin merasakan rata-rata semua spin. Hasilnya β = 1/2. Teori ini mengabaikan gumpalan, jadi paling keliru justru di dekat T_c. Suhu pada kedua kurva dibagi dengan T_c masing-masing. Medan rata-rata meramalkan kT_c/J = 4, padahal yang benar 2,269.',
      ],
      formulas: ['|m| ∝ (1 − T/T<sub>c</sub>)<sup>β</sup>', 'medan rata-rata: m = tanh(m T<sub>c</sub>/T)'],
      steps: [
        { text: 'T = 0,99 T_c, eksak:', formula: '|m| = 0,686' },
        { text: 'T = 0,99 T_c, medan rata-rata:', formula: '|m| = 0,173' },
        { text: 'Jarak ke T_c dibuat separuhnya, β = 1/8:', formula: '|m| dikali 2<sup>−1/8</sup> = 0,92' },
        { text: 'Dengan β = 1/2:', formula: '|m| dikali 2<sup>−1/2</sup> = 0,71' },
      ],
    },
    {
      heading: 'Puncak kapasitas kalor',
      body: [
        'Memanaskan kisi berarti menambah batas antara spin yang berlawanan. Di dekat T_c, energi paling mudah berubah, sehingga kapasitas kalornya memuncak. Pada kisi tak berhingga puncaknya menuju tak hingga, tetapi sangat lambat, seperti logaritma.',
      ],
      formulas: ['C = (⟨E²⟩ − ⟨E⟩²) / kT²', 'dekat T<sub>c</sub>: C ∝ −ln|T − T<sub>c</sub>|'],
    },
    {
      heading: 'Pengaruh ukuran kisi',
      body: [
        'Perubahan yang benar-benar tajam hanya ada pada sistem tak berhingga. Pada kisi berukuran L, korelasi tidak bisa lebih panjang dari kisinya. Karena itu puncaknya terbatas, melebar, dan bergeser sedikit ke atas T_c.',
        'Benda sehari-hari berisi begitu banyak atom sehingga perubahannya tampak tajam. Pada komputer, ukuran L sengaja diubah-ubah untuk menebak nilai saat L tak berhingga.',
      ],
      steps: [
        { text: 'L = 8, puncak C:', formula: '1,19 k di 1,04 T<sub>c</sub>' },
        { text: 'L = 64, puncak C:', formula: '2,25 k di 1,005 T<sub>c</sub>' },
        { text: 'Tiap L dua kali lipat, puncak naik kira-kira tetap:', formula: '1,19; 1,55; 1,90; 2,25 k' },
        { text: 'Tepat di T_c, |m| untuk L = 8 dan 64:', formula: '0,777 dan 0,596' },
      ],
    },
    {
      heading: 'Universalitas',
      body: [
        'Suhu kritis bergantung pada rincian bahan, tetapi eksponennya tidak. Yang menentukan hanya dimensi ruang dan jenis keteraturannya. Dalam tiga dimensi, model Ising punya β sekitar 0,326. Titik kritis zat cair dan gas termasuk kelompok yang sama dengan model Ising tiga dimensi, walaupun bahannya sama sekali berbeda.',
        'Itulah sebabnya model yang sangat sederhana ini bisa meramalkan perilaku bahan sungguhan di dekat titik kritisnya.',
      ],
    },
  ],
  tryThis: [
    'Pada Gumpalan dengan L = 64, bandingkan 0,8 dan 1,0. Ukuran gumpalan mana yang hilang pada 0,8?',
    'Pada Keteraturan, pasang T/T_c = 1,1 dan ubah L dari 8 ke 64. Ke mana |m| menuju, dan mengapa?',
    'Pada Kapasitas kalor, ubah L dari 8 sampai 64. Apa yang terjadi pada tinggi dan letak puncaknya?',
    'Pada 0,99 T_c, berapa kali lebih besar |m| eksak daripada medan rata-rata?',
  ],
};

const manifest: ModuleManifest = {
  id: 'phase-transition',
  title: 'Model Ising dan Perubahan Fase',
  summary: 'Lihat ratusan panah kecil yang hanya meniru tetangganya mendadak kompak saat didinginkan, lalu selidiki apa yang terjadi tepat di suhu kritis.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
