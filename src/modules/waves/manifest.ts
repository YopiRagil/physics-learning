import type { LevelConfig, ModuleManifest } from '@/core/types';

// Waves module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Ideal undamped sine waves; the double slit assumes monochromatic
// coherent light and a distant screen (far field).
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/travelling'),
  sliders: [
    { id: 'amplitude', label: 'Amplitudo', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'frequency', label: 'Frekuensi', kind: 'range', unit: 'Hz', min: 0.5, max: 3, step: 0.1, default: 1 },
    { id: 'wavelength', label: 'Panjang gelombang', kind: 'range', unit: 'm', min: 0.5, max: 3, step: 0.1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Apa itu gelombang?',
      body: [
        'Gelombang adalah gangguan yang merambat dan membawa energi dari satu tempat ke tempat lain tanpa memindahkan materinya. Riak di air, getaran tali, bunyi, dan cahaya semuanya gelombang.',
        'Pada gelombang transversal, bagian medium bergetar tegak lurus terhadap arah rambat, seperti tali yang dihentakkan naik turun. Pada gelombang longitudinal, getarannya searah dengan arah rambat, seperti bunyi di udara. Simulasi ini memakai gelombang transversal pada tali.',
      ],
    },
    {
      heading: 'Besaran-besaran gelombang',
      body: [
        'Amplitudo (A) adalah simpangan terbesar dari posisi setimbang, dalam meter. Panjang gelombang (λ) adalah jarak antara dua puncak yang berurutan, dalam meter. Periode (T) adalah waktu satu getaran penuh, dalam detik, dan frekuensi (f) adalah banyaknya getaran per detik, dalam hertz (Hz).',
      ],
      formulas: ['T = 1 / f'],
    },
    {
      heading: 'Cepat rambat gelombang',
      body: [
        'Cepat rambat v adalah seberapa cepat puncak gelombang berjalan. Rumus ini berlaku untuk semua jenis gelombang, termasuk bunyi dan cahaya.',
      ],
      steps: [
        { text: 'Dalam satu periode T, setiap getaran selesai dan gelombang maju sejauh satu panjang gelombang λ:', formula: 'v = λ / T' },
        { text: 'Karena 1 / T = f:', formula: 'v = λ · f' },
        { text: 'Hati-hati: pada tali nyata, cepat rambat ditentukan oleh tali (tegangan dan massanya), bukan oleh frekuensi. Bila tali digetarkan lebih cepat (f naik), panjang gelombang mengecil sehingga v tetap. Simulasi ini membiarkan f dan λ diatur bebas supaya hubungan v = λ f terlihat jelas.' },
        { text: 'Contoh dari simulasi: panjang gelombang 2,0 m dan frekuensi 1,0 Hz memberi', formula: 'v = 2,0 m · 1,0 Hz = 2,0 m/s' },
        { text: 'Pada tali yang sama (v tetap 2,0 m/s), bila frekuensi digandakan menjadi 2,0 Hz maka panjang gelombangnya menjadi 1,0 m.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Titik kuning di tali hanya bergerak naik turun di tempatnya, sedangkan puncak gelombang (garis putus-putus) berjalan ke kanan dengan kecepatan v. Inilah ciri gelombang: yang merambat adalah bentuk getaran dan energinya, bukan bagian tali itu sendiri.',
        'Panah kuning di atas menunjukkan arah kecepatan v (panjangnya dibatasi agar muat di layar; angkanya ada di bagian rumus). Garis kuning di sebelah kiri menunjukkan amplitudo, dan panah di bawah gelombang menunjukkan satu panjang gelombang.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Gelombang di sini berbentuk sinus sempurna, tidak melemah, dan hanya berjalan satu arah. Gelombang sungguhan melemah karena gesekan dan bisa memantul di ujung tali.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan titik kuning dan garis putus-putus. Apa yang bergerak ke kanan, dan apa yang hanya naik turun?',
    'Anggap tali yang sama sehingga v tetap 2,0 m/s. Bila frekuensi digandakan menjadi 2,0 Hz, berapa panjang gelombang yang seharusnya? Atur lalu periksa cepat rambat pada rumus.',
    'Gandakan panjang gelombang dengan frekuensi tetap. Apa yang terjadi pada periode dan pada cepat rambat?',
    'Ubah amplitudo. Apakah cepat rambat ikut berubah? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/superposition'),
  sliders: [
    { id: 'a1', label: 'Amplitudo gelombang 1 (A₁)', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'a2', label: 'Amplitudo gelombang 2 (A₂)', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'phase', label: 'Beda fase (φ)', kind: 'range', unit: '°', min: 0, max: 360, step: 15, default: 90 },
  ],
  lesson: [
    {
      heading: 'Persamaan gelombang berjalan',
      body: [
        'Simpangan gelombang sinus yang berjalan ke kanan di posisi x pada waktu t dapat ditulis dengan satu persamaan. Bilangan gelombang k dan frekuensi sudut ω dihitung dari panjang gelombang dan frekuensi.',
      ],
      formulas: ['y(x, t) = A sin(k x − ω t + φ)', 'k = 2π / λ,   ω = 2π f,   v = ω / k = λ f'],
      steps: [
        { text: 'Sudut dalam sinus disebut fase. Bagian φ adalah fase awal: ia menggeser seluruh gelombang. Dua gelombang yang berbeda φ-nya dikatakan memiliki beda fase.' },
      ],
    },
    {
      heading: 'Prinsip superposisi',
      body: [
        'Bila dua gelombang bertemu di suatu titik, simpangan di titik itu sama dengan jumlah simpangan masing-masing gelombang. Gelombang yang berpapasan melanjutkan perjalanannya seperti semula setelah bertemu; mereka tidak saling merusak. Pada simulasi ini kedua gelombang searah dan menumpuk, jadi penjumlahan berlaku terus di setiap titik.',
        'Pada gambar, dua gelombang di bagian atas dijumlahkan titik demi titik menjadi gelombang putih di bagian bawah.',
      ],
    },
    {
      heading: 'Interferensi dua gelombang',
      body: [
        'Kita jumlahkan dua gelombang dengan frekuensi dan panjang gelombang yang sama tetapi beda fase φ. Mulai dari kasus amplitudo sama.',
      ],
      steps: [
        { text: 'Dua gelombang beramplitudo A dengan beda fase φ, pada satu titik dan satu waktu (misalkan sudut θ = k x − ω t):', formula: 'A sin θ + A sin(θ + φ)' },
        { text: 'Dengan rumus penjumlahan sinus, hasilnya masih gelombang sinus dengan amplitudo baru:', formula: '= 2 A cos(φ / 2) · sin(θ + φ / 2)' },
        { text: 'Jadi amplitudo hasil adalah 2 A |cos(φ / 2)|. Bila amplitudonya berbeda, dengan cara menjumlah dua vektor yang berputar (fasor) dan hukum kosinus diperoleh:', formula: 'A = √(A<sub>1</sub>² + A<sub>2</sub>² + 2 A<sub>1</sub> A<sub>2</sub> cos φ)' },
      ],
    },
    {
      heading: 'Konstruktif dan destruktif',
      body: [
        'Bila φ = 0° (atau kelipatan 360°), kedua gelombang sefase: puncak bertemu puncak, dan amplitudonya paling besar, A₁ + A₂. Ini interferensi konstruktif.',
        'Bila φ = 180° (atau 180° ditambah kelipatan 360°), puncak bertemu lembah: amplitudonya paling kecil, |A₁ − A₂|. Jika A₁ = A₂, kedua gelombang saling meniadakan dan jumlahnya nol. Ini interferensi destruktif. Di antara keduanya terjadi interferensi sebagian.',
      ],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'A₁ = A₂ = 0,50 m dan φ = 90°:', formula: 'A = √(0,5² + 0,5² + 2 · 0,5 · 0,5 · cos 90°) = 0,71 m' },
        { text: 'Sama dengan rumus amplitudo sama:', formula: 'A = 2 · 0,5 · cos 45° = 0,71 m' },
        { text: 'Bila φ = 0°, A = 1,00 m, dan bila φ = 180°, A = 0 m.' },
      ],
    },
    {
      heading: 'Intensitas',
      body: [
        'Intensitas gelombang (misalnya intensitas bunyi atau terangnya cahaya) sebanding dengan kuadrat amplitudo. Dua gelombang sama amplitudo yang berinterferensi konstruktif punya amplitudo dua kali lipat, jadi intensitasnya empat kali satu gelombang, bukan dua kali. Pada interferensi destruktif intensitas di titik itu nol. Bila kedua gelombang datang dari sumber di tempat berbeda, seperti dua celah, energi yang "hilang" di tempat gelap muncul di tempat terang, dan rata-rata di seluruh pola intensitasnya sama dengan jumlah intensitas kedua gelombang. Pada simulasi ini kedua gelombang searah dan menumpuk di ruang yang sama, jadi bila saling meniadakan hasilnya memang nol di mana-mana.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kedua gelombang dianggap sinus sempurna dengan frekuensi dan panjang gelombang yang sama (2 m dan 1 Hz) dan berjalan ke arah yang sama. Gelombang berbeda frekuensi menghasilkan layangan, dan gelombang berlawanan arah menghasilkan gelombang berdiri; keduanya tidak dibahas di sini.',
      ],
    },
  ],
  tryThis: [
    'Setel beda fase 0°. Berapa amplitudo jumlah dibanding A₁ + A₂? Setel 180°. Berapa sekarang?',
    'Setel A₁ = A₂ dan φ = 180°, lalu tekan Mulai. Apa yang terjadi pada gelombang putih? Apakah kedua gelombang di atas berhenti?',
    'Setel A₁ = 0,8 dan A₂ = 0,3 dengan φ = 180°. Berapa amplitudo jumlah? Bandingkan dengan |A₁ − A₂|.',
    'Naikkan beda fase dari 0° sampai 180°. Bagaimana amplitudo jumlah berubah, dan bagaimana intensitas relatifnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/double-slit'),
  sliders: [
    { id: 'wavelength', label: 'Panjang gelombang cahaya (λ)', kind: 'range', unit: 'nm', min: 400, max: 700, step: 10, default: 550 },
    { id: 'separation', label: 'Jarak antar celah (d)', kind: 'range', unit: 'mm', min: 0.15, max: 0.5, step: 0.05, default: 0.2 },
    { id: 'width', label: 'Lebar tiap celah (a)', kind: 'range', unit: 'mm', min: 0.02, max: 0.1, step: 0.01, default: 0.05 },
    { id: 'distance', label: 'Jarak ke layar (L)', kind: 'range', unit: 'm', min: 1, max: 3, step: 0.5, default: 2 },
  ],
  lesson: [
    {
      heading: 'Dua sumber, selisih lintasan',
      body: [
        'Cahaya dari dua celah sempit sampai ke satu titik di layar lewat dua lintasan yang panjangnya berbeda. Selisih lintasan Δ menentukan beda fase kedua gelombang di titik itu, dan beda fase menentukan terang atau gelap menurut bagian Menengah.',
        'Tekan Mulai untuk melihat muka gelombang keluar dari kedua celah dan sebuah titik ukur menyusuri layar. Dua garis putih adalah kedua lintasannya. Bila selisihnya kelipatan bulat λ, titik itu terang; bila berlebih setengah λ, titik itu gelap.',
      ],
      steps: [
        { text: 'Untuk layar yang jauh, selisih lintasan dari dua celah berjarak d ke arah sudut θ:', formula: 'Δ = d sin θ' },
        { text: 'Beda fase untuk selisih lintasan Δ (satu panjang gelombang sama dengan 360°):', formula: 'φ = 2π Δ / λ' },
        { text: 'Terang (konstruktif) bila Δ = m λ, dan gelap (destruktif) bila Δ = (m + ½) λ, dengan m = 0, ±1, ±2, ...' },
      ],
    },
    {
      heading: 'Percobaan celah ganda Young',
      body: [
        'Pada layar yang berjarak L, posisi pita terang ke-m diukur dari pusat adalah y dengan y / L = tan θ. Untuk sudut kecil, tan θ dan sin θ hampir sama.',
      ],
      steps: [
        { text: 'Pita terang ke-m:', formula: 'd sin θ = m λ → y<sub>m</sub> ≈ m λ L / d' },
        { text: 'Jarak antar pita terang yang berurutan:', formula: 'Δy = λ L / d' },
        { text: 'Contoh dari simulasi: λ = 550 nm, d = 0,20 mm, L = 2,0 m:', formula: 'Δy = (550 × 10⁻⁹ m · 2,0 m) / (0,20 × 10⁻³ m) = 5,5 mm' },
        { text: 'Makin kecil d, makin lebar jarak pita. Makin besar λ (cahaya merah dibanding biru), makin lebar pula jarak pita.' },
      ],
    },
    {
      heading: 'Intensitas dua celah',
      body: [
        'Dari bagian Menengah, dua gelombang sama amplitudo dengan beda fase φ menghasilkan amplitudo 2A |cos(φ / 2)|, dan intensitas sebanding dengan kuadratnya. Dengan φ = 2π d sin θ / λ:',
      ],
      formulas: ['I = I<sub>0</sub> cos²(π d sin θ / λ)'],
    },
    {
      heading: 'Difraksi pada satu celah',
      body: [
        'Celah yang punya lebar a tidak berperilaku seperti satu titik: gelombang dari berbagai bagian celah itu sendiri berinterferensi dan cahaya menyebar. Hasilnya, intensitas dari satu celah berbentuk lebar dengan puncak pusat dan pita-pita yang lebih lemah. Minimum pertama jatuh di sin θ = λ / a.',
      ],
      formulas: ['I = I<sub>0</sub> (sin α / α)²,   α = π a sin θ / λ', 'y<sub>minimum pertama</sub> ≈ λ L / a'],
      steps: [
        { text: 'Contoh dari simulasi dengan a = 0,05 mm: minimum difraksi pertama di y = 550 nm · 2,0 m / 0,05 mm = 22 mm, jadi pusat difraksi selebar 44 mm.' },
      ],
    },
    {
      heading: 'Pola akhir: hasil kali',
      body: [
        'Pola di layar adalah hasil kali interferensi dua celah (pita rapat) dan difraksi tiap celah (selubung, garis putus-putus pada grafik). Selubung menentukan seberapa terang tiap pita rapat.',
      ],
      formulas: ['I = I<sub>0</sub> cos²(π d sin θ / λ) · (sin α / α)²'],
    },
    {
      heading: 'Pita yang hilang',
      body: [
        'Bila d / a bilangan bulat m, pita terang ke-m, ke-2m, ke-3m, dan seterusnya jatuh tepat di minimum selubung difraksi sehingga hilang. Rasio yang bukan bilangan bulat juga bisa menghilangkan pita: misalnya d / a = 2,5 menghilangkan pita ke-5. Pada nilai awal d / a = 0,20 / 0,05 = 4, jadi pita terang ke-4 pada y = 4 · 5,5 mm = 22 mm hilang. Ubah lebar celah dan lihat pita itu muncul kembali.',
      ],
    },
    {
      heading: 'Jembatan ke fisika kuantum',
      body: [
        'Pola serupa muncul ketika elektron ditembakkan satu per satu ke dua celah yang sangat sempit (dengan panjang gelombang yang jauh lebih kecil daripada cahaya tampak). Itu salah satu percobaan kunci yang menunjukkan sifat gelombang pada partikel. Di sini kita hanya memakai gelombang klasik; percobaan elektron dan maknanya dibahas di jenjang selanjutnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Cahaya dianggap monokromatik dan koheren, celah ideal, dan layar cukup jauh dibanding lebar celah (difraksi jarak jauh atau Fraunhofer). Warna pada pita adalah perkiraan dari panjang gelombang ke warna layar. Cahaya putih memberi pola berwarna karena tiap warna punya Δy sendiri.',
      ],
    },
  ],
  tryThis: [
    'Naikkan panjang gelombang dari 400 ke 700 nm. Apa yang terjadi pada jarak antar pita dan pada warna? Bandingkan dengan rumus Δy = λ L / d.',
    'Gandakan jarak antar celah d. Apa yang terjadi pada jarak antar pita?',
    'Kecilkan lebar celah a. Apa yang terjadi pada lebar selubung difraksi (garis putus-putus)? Apakah jarak antar pita ikut berubah?',
    'Setel d = 0,20 mm dan a = 0,05 mm. Pita terang ke berapa yang hilang? Ubah a menjadi 0,10 mm. Pita ke berapa yang hilang sekarang?',
  ],
};

const manifest: ModuleManifest = {
  id: 'waves',
  title: 'Gelombang',
  summary: 'Lihat gelombang berjalan, penjumlahan dua gelombang (interferensi), dan pola terang-gelap dari celah ganda.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
