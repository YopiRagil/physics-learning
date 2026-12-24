import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-crystal-lattice-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cells'),
  sliders: [
    {
      id: 'structure',
      label: 'Susunan',
      kind: 'choice',
      options: [
        { value: 'sc', label: 'Kubus sederhana' },
        { value: 'bcc', label: 'Kubus pusat badan' },
        { value: 'fcc', label: 'Kubus pusat muka' },
        { value: 'salt', label: 'Garam dapur' },
      ],
      default: 'sc',
    },
    range('cells', 'Banyak sel tiap sisi', '', 1, 3, 1, 2),
    {
      id: 'look',
      label: 'Ukuran bola',
      kind: 'choice',
      options: [
        { value: 'touch', label: 'Bersentuhan' },
        { value: 'small', label: 'Dikecilkan' },
      ],
      default: 'touch',
    },
  ],
  lesson: [
    {
      heading: 'Mengapa butir garam berbentuk kubus?',
      body: [
        'Lihat garam dapur dengan kaca pembesar. Banyak butirnya berupa kubus kecil dengan sisi yang rata, padahal tidak ada yang memotongnya.',
        'Jawabannya ada pada susunan atomnya. Tekan Mulai dan lihat bagaimana sebuah kristal tumbuh.',
      ],
    },
    {
      heading: 'Pola yang berulang',
      body: ['Kristal adalah zat padat yang atomnya tersusun menurut pola yang berulang ke segala arah. Bagian terkecil yang diulang disebut sel. Kotak putih pada gambar menunjukkan satu sel. Menumpuk sel seperti menumpuk kardus yang sama besar.'],
    },
    {
      heading: 'Menghitung atom dalam satu sel',
      body: ['Atom di sudut dipakai bersama oleh 8 sel, jadi tiap sel hanya memiliki 1/8 bagiannya. Atom di tengah muka dipakai oleh 2 sel, jadi masing-masing memiliki 1/2.'],
      steps: [
        { text: 'Kubus sederhana, atom hanya di sudut:', formula: '8 × 1/8 = 1 atom' },
        { text: 'Kubus pusat badan, ditambah satu di tengah:', formula: '1 + 1 = 2 atom' },
        { text: 'Kubus pusat muka, ditambah satu di setiap muka:', formula: '1 + 6 × 1/2 = 4 atom' },
      ],
    },
    {
      heading: 'Serapat apa susunannya?',
      body: ['Bola yang ditumpuk selalu menyisakan celah. Makin banyak tetangga yang bersentuhan dengan setiap bola, makin sedikit celahnya. Kubus pusat muka termasuk susunan paling rapat yang mungkin untuk bola yang sama besar. Tumpukan jeruk di pasar sering serapat ini.'],
      steps: [
        { text: 'Kubus sederhana, 6 tetangga:', formula: 'terisi 52%' },
        { text: 'Kubus pusat badan, 8 tetangga:', formula: 'terisi 68%' },
        { text: 'Kubus pusat muka, 12 tetangga:', formula: 'terisi 74%' },
      ],
    },
    {
      heading: 'Kembali ke butir garam',
      body: [
        'Garam tersusun dari ion natrium (Na⁺) dan ion klorida (Cl⁻) yang berselang-seling. Setiap ion dikelilingi 6 ion dari jenis lain.',
        'Ion baru lebih mudah menempel di lapis yang belum penuh, sebab di sana lebih banyak tetangga yang menariknya. Akibatnya satu lapis cenderung penuh dulu sebelum lapis berikutnya dimulai, dan permukaannya tetap rata.',
      ],
      steps: [{ text: 'Sel garam panjangnya 0,564 nm. Pada butir selebar 0,3 mm berjajar kira-kira:', formula: '532.000 sel' }],
    },
    {
      heading: 'Tidak semua zat padat berupa kristal',
      body: ['Logam, es, dan gula tersusun dari kristal. Kaca tidak: atomnya rapat, tetapi letaknya tidak mengikuti pola yang berulang. Karena itu kaca pecah melengkung, sedangkan garam cenderung terbelah pada bidang yang rata.'],
    },
    {
      heading: 'Batas model',
      body: ['Atom di sini digambar sebagai bola keras. Atom sebenarnya tidak punya tepi yang tegas dan selalu bergetar. Kristal asli juga jauh lebih besar dan punya cacat, misalnya atom yang hilang dari tempatnya.'],
    },
  ],
  tryThis: [
    'Hitung bola pada kubus sederhana dengan 2 sel tiap sisi, lalu cocokkan dengan angka di bawah gambar. Mengapa hasilnya 27 dan bukan 8?',
    'Susunan mana yang mengisi ruang paling banyak? Berapa tetangga terdekatnya?',
    'Pilih garam dapur dengan bola dikecilkan. Ikuti satu garis lurus. Pernahkah dua ion sejenis bersebelahan?',
    'Bandingkan kubus pusat badan dan pusat muka pada 1 sel. Di mana letak atom tambahannya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/metal'),
  sliders: [
    {
      id: 'metal',
      label: 'Logam',
      kind: 'choice',
      options: [
        { value: 'iron', label: 'Besi' },
        { value: 'copper', label: 'Tembaga' },
        { value: 'aluminium', label: 'Aluminium' },
        { value: 'tungsten', label: 'Wolfram' },
        { value: 'gold', label: 'Emas' },
        { value: 'lead', label: 'Timbal' },
      ],
      default: 'iron',
    },
    {
      id: 'arrangement',
      label: 'Susunan atom',
      kind: 'choice',
      options: [
        { value: 'own', label: 'Asli' },
        { value: 'sc', label: 'Andai kubus sederhana' },
        { value: 'bcc', label: 'Andai pusat badan' },
        { value: 'fcc', label: 'Andai pusat muka' },
      ],
      default: 'own',
    },
    range('wave', 'Panjang gelombang', 'sel', 4, 12, 1, 6),
  ],
  lesson: [
    {
      heading: 'Menimbang logam tanpa timbangan',
      body: ['Massa jenis logam bisa dihitung dari sesuatu yang sangat kecil: panjang rusuk satu sel dan massa atomnya. Rusuk sel diukur dengan sinar-X.'],
    },
    {
      heading: 'Jarak atom terdekat',
      body: ['Pada kubus pusat badan, atom bersentuhan sepanjang diagonal ruang. Pada kubus pusat muka, sepanjang diagonal muka. Dari situ jaraknya bisa dihitung.'],
      formulas: ['pusat badan: d = (√3 / 2) a', 'pusat muka: d = a / √2'],
      steps: [
        { text: 'Besi, pusat badan, a = 0,287 nm:', formula: 'd = 0,248 nm' },
        { text: 'Tembaga, pusat muka, a = 0,362 nm:', formula: 'd = 0,256 nm' },
      ],
    },
    {
      heading: 'Bagian ruang yang terisi',
      body: ['Jari-jari atom adalah setengah jarak terdekat. Kalikan volume bola dengan banyak atom, lalu bagi dengan volume sel.'],
      formulas: ['terisi = n (4/3) π r³ / a³'],
      steps: [
        { text: 'Pusat badan, n = 2:', formula: 'π√3 / 8 = 68%' },
        { text: 'Pusat muka, n = 4:', formula: 'π / (3√2) = 74%' },
      ],
    },
    {
      heading: 'Massa jenis dari satu sel',
      body: ['Massa satu atom adalah massa molar M dibagi bilangan Avogadro N_A. Satu sel berisi n atom dan volumenya a³.'],
      formulas: ['ρ = n M / (N<sub>A</sub> a³)'],
      steps: [
        { text: 'Besi, n = 2, M = 55,845 g/mol, a = 0,28665 nm:', formula: 'ρ = 7,87 g/cm³' },
        { text: 'Aluminium, n = 4, M = 26,982 g/mol, a = 0,40493 nm:', formula: 'ρ = 2,70 g/cm³' },
        { text: 'Emas, n = 4, M = 196,97 g/mol, a = 0,40786 nm:', formula: 'ρ = 19,28 g/cm³' },
      ],
    },
    {
      heading: 'Rapat belum tentu berat',
      body: [
        'Aluminium tersusun lebih rapat daripada besi, tetapi massa jenisnya sekitar sepertiga besi. Atom aluminium jauh lebih ringan.',
        'Susunan tetap berpengaruh. Andai atom besi yang sama besar disusun menjadi pusat muka, massa jenisnya naik sekitar 9%. Besi sungguhan memang berubah menjadi pusat muka di antara 912 °C dan 1394 °C.',
      ],
      steps: [{ text: 'Besi, andai pusat muka dengan ukuran atom yang sama:', formula: 'ρ = 8,57 g/cm³' }],
    },
    {
      heading: 'Gelombang di antara atom',
      body: ['Atom saling terikat seperti bola yang dihubungkan pegas. Bila satu lapis didorong, dorongannya diteruskan ke lapis berikutnya. Itulah bunyi di dalam logam: bagian yang rapat dan renggang berjalan, sedangkan setiap atom hanya berayun di sekitar tempatnya.'],
      formulas: ['f = v / λ'],
      steps: [
        { text: 'Besi, v = 5.120 m/s, λ = 6 sel = 1,72 nm:', formula: 'f = 2,98 THz' },
        { text: 'Timbal, v = 1.190 m/s, λ = 6 sel = 2,97 nm:', formula: 'f = 0,40 THz' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Cepat bunyi yang dipakai diukur pada batang logam. Di dalam kristal, cepat bunyi bergantung pada arah rambatnya, dan untuk gelombang sependek beberapa sel kecepatannya mulai berkurang. Jadi frekuensinya hanya perkiraan. Ayunan pada gambar juga jauh lebih besar daripada yang sebenarnya.'],
    },
  ],
  tryThis: [
    'Bandingkan tembaga dan aluminium. Susunannya sama dan rusuk selnya hanya berbeda sekitar 12%. Dari mana perbedaan massa jenisnya?',
    'Pilih besi, lalu "Andai pusat muka". Berapa massa jenisnya sekarang, dan mengapa naik?',
    'Untuk besi, ubah panjang gelombang dari 6 menjadi 12 sel. Apa yang terjadi pada frekuensinya?',
    'Perhatikan satu atom saat gelombang lewat. Apakah atom itu ikut berpindah bersama gelombang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/phonon'),
  sliders: [
    {
      id: 'topic',
      label: 'Yang dilihat',
      kind: 'choice',
      options: [
        { value: 'wave', label: 'Gelombang di kisi' },
        { value: 'heat', label: 'Kapasitas kalor' },
      ],
      default: 'wave',
    },
    range('part', 'Gelombang: k terhadap tepi zona', '%', 10, 100, 5, 30),
    {
      id: 'branch',
      label: 'Gelombang: cabang',
      kind: 'choice',
      options: [
        { value: 'acoustic', label: 'Akustik' },
        { value: 'optical', label: 'Optik' },
      ],
      default: 'acoustic',
    },
    range('ratio', 'Gelombang: massa berat / ringan', '', 1, 4, 0.5, 1.5),
    {
      id: 'solid',
      label: 'Kalor: bahan',
      kind: 'choice',
      options: [
        { value: 'lead', label: 'Timbal' },
        { value: 'copper', label: 'Tembaga' },
        { value: 'aluminium', label: 'Aluminium' },
        { value: 'diamond', label: 'Intan' },
      ],
      default: 'copper',
    },
    range('temperature', 'Kalor: suhu', 'K', 5, 600, 5, 100),
  ],
  lesson: [
    {
      heading: 'Kristal yang tidak pernah diam',
      body: ['Kalor di dalam zat padat sebagian besar berupa getaran atom. Getaran itu bukan milik satu atom, melainkan gelombang yang dijalani bersama. Untuk memahami kalor, kita perlu tahu frekuensi apa saja yang diizinkan kisi.'],
    },
    {
      heading: 'Rantai dengan satu jenis atom',
      body: ['Atom bermassa m berjarak a dan terhubung pegas K. Hukum Newton untuk setiap atom memberi hubungan antara frekuensi dan bilangan gelombang k = 2π/λ. Hubungan ini disebut dispersi.'],
      formulas: ['ω = 2√(K/m) |sin(ka/2)|'],
    },
    {
      heading: 'Gelombang panjang adalah bunyi',
      body: ['Bila ka kecil, sin(ka/2) ≈ ka/2, sehingga ω sebanding dengan k. Semua gelombang panjang merambat sama cepat, dan itulah cepat bunyi. Gelombang yang panjangnya hanya beberapa atom merambat lebih lambat.'],
      formulas: ['v = a√(K/m)'],
    },
    {
      heading: 'Tepi zona Brillouin',
      body: ['Gelombang hanya punya arti di tempat yang ada atomnya. Gelombang yang lebih pendek dari 2a menghasilkan letak atom yang sama persis dengan suatu gelombang yang lebih panjang. Jadi cukup melihat k dari −π/a sampai π/a. Daerah ini disebut zona Brillouin pertama. Di tepinya terbentuk gelombang berdiri, sehingga paket gelombang tidak merambat.'],
      formulas: ['k<sub>tepi</sub> = π / a'],
    },
    {
      heading: 'Dua jenis atom, dua cabang',
      body: [
        'Bila satu sel berisi dua atom yang massanya berbeda, setiap k punya dua frekuensi. Di sini a adalah panjang sel yang berisi kedua atom itu.',
        'Pada cabang akustik, atom bertetangga berayun searah saat gelombangnya panjang. Pada cabang optik, keduanya berlawanan arah. Bila atomnya bermuatan seperti pada garam, ayunan ini bisa dipicu cahaya inframerah. Dari situlah namanya.',
      ],
      formulas: ['ω² = K(1/m₁ + 1/m₂) ± K√[(1/m₁ + 1/m₂)² − 4 sin²(ka/2)/(m₁m₂)]'],
    },
    {
      heading: 'Celah frekuensi',
      body: ['Di tepi zona, cabang akustik hanya mengayunkan atom berat dan cabang optik hanya mengayunkan atom ringan. Di antara kedua frekuensi itu tidak ada gelombang yang bisa merambat. Rantai contoh memakai K = 15 N/m dan m = 23 u.'],
      formulas: ['ω<sub>akustik</sub> = √(2K/m<sub>berat</sub>)', 'ω<sub>optik</sub> = √(2K/m<sub>ringan</sub>)'],
      steps: [
        { text: 'Massa 1,5 banding 1, tepi akustik:', formula: 'f = 3,64 THz' },
        { text: 'Tepi optik:', formula: 'f = 4,46 THz' },
        { text: 'Lebar celah:', formula: '0,82 THz' },
        { text: 'Massa 4 banding 1:', formula: 'celah 2,23 THz' },
        { text: 'Massa sama:', formula: 'celah 0, kembali menjadi rantai satu jenis atom' },
      ],
    },
    {
      heading: 'Fonon',
      body: ['Energi setiap gelombang kisi hanya bisa bertambah sedikit demi sedikit, sebesar hf. Satu bagian energi ini disebut fonon, seperti foton pada cahaya. Bila kT jauh lebih kecil daripada hf, gelombang itu hampir tidak pernah terpicu. Kita menyebutnya beku.'],
      formulas: ['E = h f'],
    },
    {
      heading: 'Kapasitas kalor: batas 3R',
      body: ['Menurut fisika klasik, setiap atom menyimpan energi 3kT, sehingga satu mol zat padat punya kapasitas kalor 3R berapa pun suhunya. Dulong dan Petit menemukan nilai ini pada tahun 1819. Pada suhu rendah, hasil ukurnya ternyata jauh di bawah itu.'],
      formulas: ['C = 3R = 24,9 J/(mol K)'],
    },
    {
      heading: 'Einstein lalu Debye',
      body: [
        'Einstein (1907) menganggap semua atom bergetar dengan satu frekuensi. Kapasitas kalornya memang turun, tetapi terlalu cepat di dekat 0 K.',
        'Debye memakai gelombang bunyi dengan segala panjang gelombang sampai suatu batas. Gelombang panjang berfrekuensi rendah, jadi tetap terpicu walaupun dingin. Hasilnya hukum T³, yang cocok dengan percobaan.',
      ],
      formulas: ['C = 9R (T/T<sub>D</sub>)³ ∫<sub>0</sub><sup>T<sub>D</sub>/T</sup> x⁴eˣ/(eˣ − 1)² dx', 'T ≪ T<sub>D</sub>: C ≈ (12π⁴/5) R (T/T<sub>D</sub>)³'],
      steps: [
        { text: 'Tembaga (T_D = 343 K) pada 300 K:', formula: '23,39 J/(mol K), 94% dari 3R' },
        { text: 'Tembaga pada 100 K:', formula: '14,77 J/(mol K), 59%' },
        { text: 'Tembaga pada 20 K, Debye:', formula: '0,39 J/(mol K)' },
        { text: 'Tembaga pada 20 K, Einstein:', formula: '0,01 J/(mol K)' },
      ],
    },
    {
      heading: 'Mengapa intan berbeda',
      body: ['Atom karbon ringan dan ikatannya sangat kaku, jadi frekuensinya tinggi dan suhu Debyenya 2.230 K. Pada suhu ruang, sebagian besar getaran intan masih beku. Timbal kebalikannya: berat dan lunak, dengan suhu Debye hanya 105 K.'],
      steps: [
        { text: 'Intan pada 300 K:', formula: '17% dari 3R' },
        { text: 'Timbal pada 300 K:', formula: '99% dari 3R' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Rantainya satu dimensi dan pegasnya hanya menghubungkan atom bertetangga. Kristal sungguhan punya tiga arah getar dan ikatan yang lebih jauh. Pegas yang sempurna juga tidak bisa menjelaskan pemuaian. Pada logam yang sangat dingin, elektron ikut menyumbang kapasitas kalor, dan sumbangan itu tidak dihitung di sini.'],
    },
  ],
  tryThis: [
    'Pada cabang akustik, naikkan k sampai 100%. Atom mana yang berhenti berayun? Lalu pindah ke cabang optik.',
    'Ubah perbandingan massa menjadi 1. Apa yang terjadi pada celahnya, dan mengapa?',
    'Pilih kapasitas kalor tembaga. Pada suhu berapa nilainya kira-kira setengah dari 3R?',
    'Bandingkan intan dan timbal pada 300 K. Bahan mana yang sudah mendekati batas 3R?',
  ],
};

const manifest: ModuleManifest = {
  id: 'crystal-lattice',
  title: 'Kisi Kristal dan Fonon',
  summary: 'Susun atom menjadi kristal, hitung massa jenis logam dari satu sel, lalu ikuti gelombang di dalam kisi sampai ke kapasitas kalor zat padat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
