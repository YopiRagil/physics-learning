import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-hydrogen-orbitals-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cloud'),
  sliders: [
    choice('picture', 'Gambaran elektron', [['cloud', 'Hasil pengukuran'], ['planet', 'Seperti planet']]),
    choice('shape', 'Bentuk orbital', [['s', 's'], ['p', 'p'], ['d', 'd']]),
    range('count', 'Banyak pengukuran', 'kali', 50, 1000, 50, 500),
  ],
  lesson: [
    {
      heading: 'Elektron bukan planet kecil',
      body: [
        'Atom hidrogen punya satu inti dan satu elektron. Gambar yang sering kita lihat: elektron mengelilingi inti seperti planet mengelilingi Matahari. Gambar itu mudah diingat, tetapi keliru.',
        'Pilih "Seperti planet". Kalau elektron benar-benar berputar di satu lintasan, jaraknya dari inti akan selalu sama setiap kali diukur.',
      ],
    },
    {
      heading: 'Setiap pengukuran memberi satu titik',
      body: [
        'Sekarang pilih "Hasil pengukuran" dan tekan Mulai. Setiap kali diukur, elektron ditemukan utuh di satu titik. Pada atom berikutnya yang disiapkan sama persis, titiknya berbeda.',
        'Kita tidak bisa menebak titik berikutnya. Yang bisa dihitung hanya peluangnya.',
      ],
    },
    {
      heading: 'Banyak titik membentuk awan',
      body: [
        'Setelah ratusan pengukuran, titik-titiknya membentuk awan. Tempat yang rapat adalah tempat elektron sering ditemukan. Awan ini disebut orbital.',
        'Awan itu bukan elektron yang hancur menjadi kabut. Awan itu adalah peta peluang.',
      ],
      steps: [
        { text: 'Bentuk s, jarak yang paling sering ditemukan:', formula: 'sekitar 53 pm' },
        { text: 'Dari 500 pengukuran, yang lebih dekat dari itu:', formula: '35%' },
      ],
    },
    {
      heading: 'Bentuk s, p, dan d',
      body: [
        'Awan punya beberapa bentuk. Bentuk s bulat seperti bola. Bentuk p seperti dua balon yang ujungnya bertemu di inti. Bentuk d pada gambar ini punya empat balon.',
        'Geser gambarnya untuk melihat dari arah lain. Di antara dua balon ada bidang kosong. Di bidang itu elektron tidak pernah ditemukan.',
      ],
    },
    {
      heading: 'Seberapa kecil?',
      body: ['Satu pikometer (pm) adalah sepertriliun meter. Sepuluh juta atom hidrogen yang dijajarkan panjangnya hanya sekitar satu milimeter.'],
      steps: [{ text: 'Lebar atom kira-kira 2 × 53 pm:', formula: '106 pm' }],
    },
  ],
  tryThis: [
    'Pilih "Seperti planet", lalu "Hasil pengukuran". Bandingkan grafik jaraknya. Mana yang hanya punya satu batang?',
    'Buat bentuk p dengan 50 pengukuran, lalu 1000. Kapan bentuk dua balonnya mulai terlihat?',
    'Pilih bentuk d dan putar gambarnya sampai keempat balon terlihat jelas.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/numbers'),
  sliders: [
    range('n', 'Bilangan utama n', '', 1, 4, 1, 2),
    range('l', 'Bilangan bentuk l', '', 0, 3, 1, 1),
    range('m', 'Bilangan arah m', '', -3, 3, 1, 0),
    choice('look', 'Tampilan', [['whole', 'Awan utuh'], ['slice', 'Irisan']]),
  ],
  lesson: [
    {
      heading: 'Tiga bilangan untuk satu orbital',
      body: [
        'Setiap orbital punya alamat berupa tiga bilangan bulat. Bilangan n menentukan energi dan ukuran, l menentukan bentuk, dan m menentukan arah.',
        'Tidak semua gabungan boleh. Kalau pilihanmu tidak boleh, gambar memakai nilai terdekat yang boleh dan memberi tahu.',
      ],
      formulas: ['n = 1, 2, 3, …', 'l = 0, 1, …, n − 1', 'm = −l, …, 0, …, +l'],
    },
    {
      heading: 'Huruf s, p, d, f',
      body: ['Nilai l biasa ditulis dengan huruf: l = 0 adalah s, l = 1 adalah p, l = 2 adalah d, l = 3 adalah f. Jadi 3d berarti n = 3 dan l = 2.'],
    },
    {
      heading: 'Energi hanya bergantung pada n',
      body: ['Pada hidrogen, 2s dan 2p energinya sama. Tanda minus berarti elektron terikat: perlu energi untuk melepasnya. (Pada atom dengan banyak elektron, l juga berpengaruh.)'],
      formulas: ['E = −13,6 eV / n²'],
      steps: [
        { text: 'n = 1:', formula: '−13,6 eV' },
        { text: 'n = 2:', formula: '−13,6/4 = −3,4 eV' },
        { text: 'n = 3:', formula: '−13,6/9 = −1,51 eV' },
      ],
    },
    {
      heading: 'Berapa banyak keadaan?',
      body: ['Untuk satu nilai l ada 2l + 1 nilai m. Elektron juga punya spin dengan dua kemungkinan, jadi jumlahnya dikali dua.'],
      formulas: ['jumlah keadaan = 2n²'],
      steps: [
        { text: 'n = 2, orbitalnya 1 (s) + 3 (p):', formula: '4 orbital' },
        { text: 'Dikali dua arah spin:', formula: '2 × 4 = 8 = 2 × 2²' },
      ],
    },
    {
      heading: 'Simpul: tempat yang kosong',
      body: [
        'Simpul adalah permukaan tempat peluangnya nol. Ada simpul berbentuk bola, dan ada simpul berbentuk bidang atau kerucut lewat inti. Pilih "Irisan" untuk melihat bola kosong di dalam awan.',
        'Warna biru dan jingga menunjukkan tanda fungsi gelombang, plus atau minus. Tandanya berganti saat melewati simpul. Itu bukan muatan listrik.',
      ],
      formulas: ['simpul bola = n − l − 1', 'simpul sudut = l', 'jumlah semuanya = n − 1'],
      steps: [
        { text: 'Orbital 2s:', formula: '1 bola di r = 2 a₀' },
        { text: 'Orbital 3s:', formula: '2 bola di r = 1,9 a₀ dan 7,1 a₀' },
        { text: 'Orbital 3p:', formula: '1 bola di r = 6 a₀ dan 1 bidang' },
      ],
    },
    {
      heading: 'Jarak yang paling mungkin',
      body: [
        'Awan 1s paling rapat tepat di inti. Namun ruang di dekat inti sangat sempit, sedangkan kulit bola yang lebih jauh lebih luas. Karena itu jarak yang paling sering muncul bukan nol.',
        'Untuk 1s, puncaknya tepat di satu jari-jari Bohr, a₀ = 52,9 pm. Untuk l terbesar pada setiap n, puncaknya di n² a₀, sama dengan jari-jari lintasan pada model Bohr yang lama.',
      ],
      steps: [
        { text: '1s:', formula: '1 a₀ = 53 pm' },
        { text: '2p:', formula: '4 a₀ = 212 pm' },
        { text: '3d:', formula: '9 a₀ = 476 pm' },
      ],
    },
  ],
  tryThis: [
    'Pilih n = 1, lalu l = 1. Mengapa orbital 1p tidak ada?',
    'Cari orbital dengan tiga simpul bola. Berapa n dan l-nya?',
    'Pilih n = 2, l = 0, tampilan Irisan. Temukan celah kosong berbentuk lingkaran di antara warna biru dan jingga.',
    'Bandingkan energi 3s, 3p, dan 3d. Apakah ada yang berbeda?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/beat'),
  sliders: [
    choice('partner', 'Keadaan 1s dicampur dengan', [['2p', '2p'], ['2s', '2s'], ['3p', '3p'], ['3d', '3d']]),
    range('share', 'Bagian keadaan atas', '%', 0, 100, 10, 50),
    choice('graph', 'Grafik', [['sway', 'Pusat awan'], ['radial', 'Sebaran jarak']]),
  ],
  lesson: [
    {
      heading: 'Fungsi gelombang dalam dua bagian',
      body: ['Penyelesaian persamaan Schrödinger untuk hidrogen bisa dipisah menjadi bagian jarak R dan bagian arah Y. Bagian R punya n − l − 1 simpul, bagian Y punya l simpul.'],
      formulas: ['ψₙₗₘ(r, θ, φ) = Rₙₗ(r) · Yₗₘ(θ, φ)', 'R₁₀ = 2 e^(−r/a₀) / a₀^(3/2)', 'R₂₁ = (r/a₀) e^(−r/2a₀) / (√24 a₀^(3/2))'],
    },
    {
      heading: 'Peluang menurut jarak',
      body: ['Kulit bola tipis berjari-jari r luasnya sebanding dengan r². Karena itu peluang menemukan elektron pada jarak r adalah r²R², bukan R² saja. Luas di bawah grafiknya selalu 1.'],
      formulas: ['P(r) = r² |Rₙₗ(r)|²', '∫ P(r) dr = 1'],
      steps: [
        { text: 'Peluang elektron 1s lebih dekat dari a₀:', formula: '1 − 5e⁻² = 32,3%' },
      ],
    },
    {
      heading: 'Jarak rata-rata',
      body: ['Jarak rata-rata tidak sama dengan jarak yang paling mungkin, karena awannya punya ekor yang panjang ke luar. Atur bagian keadaan atas ke 0% atau 100% untuk melihat satu keadaan saja.'],
      formulas: ['⟨r⟩ = a₀ [3n² − l(l + 1)] / 2'],
      steps: [
        { text: '1s:', formula: '1,5 a₀ (paling mungkin 1 a₀)' },
        { text: '2p:', formula: '(12 − 2)/2 = 5 a₀ (paling mungkin 4 a₀)' },
        { text: '2s:', formula: '12/2 = 6 a₀' },
        { text: '3d:', formula: '(27 − 6)/2 = 10,5 a₀' },
      ],
    },
    {
      heading: 'Dua keadaan sekaligus',
      body: [
        'Satu keadaan energi saja awannya diam. Kalau dua keadaan dicampur, fasenya berputar dengan laju berbeda, dan awannya berubah berulang-ulang. Laju perulangannya ditentukan oleh selisih energi.',
        'Untuk 1s dan 2p, pusat awan naik turun. Muatan yang bergoyang memancarkan cahaya, dan frekuensinya persis frekuensi goyangan itu. Inilah garis Lyman alfa di ultraungu.',
      ],
      formulas: ['f = (E₂ − E₁) / h'],
      steps: [
        { text: 'Selisih energi:', formula: '13,6 − 3,4 = 10,2 eV' },
        { text: 'Frekuensi:', formula: '2,466 × 10¹⁵ Hz, satu goyangan 0,406 fs' },
        { text: 'Panjang gelombang:', formula: '121,6 nm' },
      ],
    },
    {
      heading: 'Aturan seleksi',
      body: [
        'Tidak semua lompatan sama mudahnya. Campur 1s dengan 2s: awannya mengembang dan mengempis, tetapi pusatnya diam. Campur 1s dengan 3d: bentuknya berubah, pusatnya tetap diam juga.',
        'Tanpa goyangan pusat, satu foton tidak bisa dipancarkan dengan cara biasa (dipol listrik). Lompatan seperti itu disebut terlarang. Terlarang di sini berarti sangat jarang, bukan mustahil.',
      ],
      formulas: ['Δl = ±1', 'Δm = 0, ±1'],
    },
    {
      heading: 'Batas gambaran ini',
      body: [
        'Di layar, bagian campurannya tetap. Pada atom sungguhan, elektron di 2p rata-rata bertahan sekitar 1,6 ns sebelum turun ke 1s. Itu cukup untuk hampir empat juta goyangan.',
        'Gambaran awan bergoyang juga belum lengkap. Keadaan 2p murni awannya diam, tetapi tetap bisa memancarkan cahaya. Untuk menjelaskannya, cahayanya juga harus diperlakukan secara kuantum.',
      ],
    },
  ],
  tryThis: [
    'Campur 1s dengan 2p. Pada bagian berapa persen goyangan pusatnya paling jauh?',
    'Pilih 2s dengan grafik Sebaran jarak. Antara berapa a₀ jarak rata-ratanya berdenyut?',
    'Atur bagian ke 100% untuk 3p. Cocokkan jarak rata-ratanya dengan rumus.',
    'Pilih 3p. Mengapa cahayanya lebih pendek gelombangnya daripada 2p?',
  ],
};

export const manifest: ModuleManifest = {
  id: 'hydrogen-orbitals',
  title: 'Orbital Atom Hidrogen',
  summary: 'Elektron bukan planet kecil. Kumpulkan titik demi titik sampai terbentuk awan, lalu lihat awan itu bergoyang dan memancarkan cahaya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
