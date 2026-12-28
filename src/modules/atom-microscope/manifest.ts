import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-atom-microscope-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([option, text]) => ({ value: option, label: text })),
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/scan'),
  sliders: [
    choice('topic', 'Yang diamati', [['scan', 'Meraba permukaan'], ['light', 'Mengapa bukan cahaya?']]),
    choice('surface', 'Meraba: bentuk permukaan', [['flat', 'Rata'], ['extra', 'Atom tambahan'], ['hole', 'Atom hilang'], ['step', 'Undakan']], 'extra'),
    range('tip', 'Jari-jari ujung jarum', 'nm', 0.1, 2, 0.1, 0.2),
    range('wave', 'Cahaya: panjang gelombang', 'nm', 400, 700, 50, 550),
  ],
  lesson: [
    {
      heading: 'Meraba, bukan melihat',
      body: [
        'Bayangkan membaca huruf braille dengan ujung jari. Kamu tahu bentuknya tanpa melihat. Mikroskop jarum bekerja seperti itu, tetapi jarinya diganti jarum yang ujungnya hampir seruncing satu atom.',
        'Jarum bergerak baris demi baris di atas permukaan. Di setiap titik, komputer mencatat tinggi jarum. Kumpulan angka itu lalu menjadi peta.',
      ],
    },
    {
      heading: 'Mengapa bukan cahaya?',
      body: [
        'Mikroskop cahaya biasa hanya bisa membedakan benda sampai kira-kira setengah panjang gelombang cahaya. Jarak antaratom ribuan kali lebih kecil. Bagi gelombang sepanjang itu, deretan atom terasa rata.',
        'Tekan Mulai pada "Mengapa bukan cahaya?" untuk memperbesar gambar sampai atomnya terlihat.',
      ],
      formulas: ['λ / a = panjang gelombang / jarak antaratom'],
      steps: [{ text: 'Cahaya hijau 550 nm dan jarak antaratom 0,25 nm:', formula: '550 / 0,25 = 2.200 kali' }],
    },
    {
      heading: 'Jarum runcing dan jarum tumpul',
      body: [
        'Jarum yang runcing bisa turun di antara atom, sehingga tiap atom terbaca. Jarum yang tumpul tertahan di puncak-puncak atom, seperti bola besar di atas kelereng.',
        'Alat juga punya derau, yaitu getaran kecil yang mengacaukan bacaan. Di sini beda tinggi di bawah 10 pm dianggap tidak terbaca. Satu pm adalah seperseribu nm.',
      ],
      steps: [
        { text: 'Ujung berjari-jari 0,2 nm turun:', formula: '52,3 pm, atom terbaca' },
        { text: 'Ujung berjari-jari 1,5 nm turun:', formula: '9,6 pm, atom-atom menyatu' },
      ],
    },
    {
      heading: 'Warna yang tidak sungguhan',
      body: [
        'Peta atom sering berwarna-warni. Warna itu dipilih komputer untuk menandai tinggi dan rendah. Atom tidak berwarna seperti itu.',
        'Bila ada undakan atau atom tambahan, warnanya dipakai untuk beda tinggi yang besar. Gelombang kecil di antara atom jadi kurang jelas di peta meskipun angkanya masih terbaca.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Atom dan ujung jarum digambar sebagai bola keras. Jarum sungguhan tidak benar-benar menggesek permukaan seperti ini. Cara merasakannya, dengan arus listrik atau gaya, dibahas di tingkat Menengah dan Lanjut.'],
    },
  ],
  tryThis: [
    'Pada permukaan rata, mulai dari jari-jari berapa atom-atomnya menyatu? (1,5 nm.)',
    'Pilih "Atom hilang" dengan ujung 1,5 nm. Apakah lubangnya masih terbaca? (Masih. Jarum turun 19,3 pm di lubang.)',
    'Pada "Mengapa bukan cahaya?", berapa atom yang muat dalam satu gelombang 400 nm? (1.600 atom.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/current'),
  sliders: [
    choice('topic', 'Yang diamati', [['gap', 'Arus dan jarak'], ['follow', 'Arus dijaga tetap'], ['level', 'Tinggi jarum tetap']]),
    range('gap', 'Arus: jarak jarum (d)', 'nm', 0.3, 1, 0.05, 0.5),
    range('work', 'Arus: fungsi kerja (φ)', 'eV', 3, 6, 0.5, 4.5),
    range('voltage', 'Arus: tegangan (V)', 'V', 0.05, 0.5, 0.05, 0.1),
    range('gain', 'Arus tetap: penguatan (g)', '', 0.02, 1.1, 0.02, 0.5),
    range('speed', 'Arus tetap: laju pindai', 'nm/s', 50, 200, 50, 100),
    range('height', 'Tinggi tetap: celah', 'nm', 0.3, 1, 0.05, 0.5),
    range('bump', 'Tinggi tetap: undakan', 'nm', 0, 0.6, 0.05, 0),
  ],
  lesson: [
    {
      heading: 'Arus yang menyeberangi celah',
      body: [
        'STM (scanning tunneling microscope) memakai jarum logam yang didekatkan ke permukaan penghantar tanpa menyentuhnya. Karena elektron bersifat gelombang, sebagian menembus celah. Inilah arus terowongan.',
        'Arus itu mengecil secara eksponensial terhadap jarak. Untuk fungsi kerja φ sekitar 4,5 eV, tambahan 0,1 nm mengurangi arus kira-kira sembilan kali. Fungsi kerja adalah energi untuk melepas elektron dari logam.',
      ],
      formulas: ['I ∝ V e<sup>−2κd</sup>', 'κ = √(2mφ) / ħ'],
      steps: [
        { text: 'Untuk φ = 4,5 eV:', formula: 'κ = 10,87 nm<sup>−1</sup>' },
        { text: 'Tambah jarak 0,1 nm:', formula: 'e<sup>−2 × 10,87 × 0,1</sup> = 11,4%' },
        { text: 'Dari d = 0,5 nm ke 0,6 nm pada 0,1 V:', formula: '148 pA menjadi 16,8 pA' },
      ],
    },
    {
      heading: 'Mengapa hanya atom terdepan?',
      body: ['Atom kedua di jarum berada lebih jauh dari permukaan. Selisih 0,25 nm saja membuat arusnya ratusan kali lebih kecil. Jadi hampir seluruh arus lewat atom paling depan, dan jarum bekerja seolah-olah ujungnya satu atom.'],
      steps: [{ text: 'Selisih 0,25 nm:', formula: 'e<sup>2 × 10,87 × 0,25</sup> ≈ 229 kali' }],
    },
    {
      heading: 'Arus dijaga tetap',
      body: [
        'Bila arus naik, berarti jarum terlalu dekat, lalu pengatur mengangkatnya. Bila arus turun, jarum diturunkan. Gerak naik turun jarum itulah yang dicatat sebagai gambar.',
        'Penguatan g menentukan seberapa besar tiap koreksi. Terlalu kecil: jarum terlambat dan undakan menjadi kabur. Terlalu besar: jarum kebablasan, berayun, dan bisa menabrak.',
      ],
      formulas: ['z<sub>baru</sub> = z + g (d<sub>tujuan</sub> − d<sub>terbaca</sub>)'],
      steps: [
        { text: 'Laju 100 nm/s, g = 0,1:', formula: 'kesalahan 24,9 pm, kabur' },
        { text: 'Laju 100 nm/s, g = 0,5:', formula: 'kesalahan 7,8 pm, tajam' },
        { text: 'Laju 100 nm/s, g = 1,1:', formula: 'jarum menabrak' },
      ],
    },
    {
      heading: 'Tinggi jarum tetap',
      body: [
        'Cara lain adalah menahan jarum pada satu ketinggian dan mencatat arusnya. Karena jarum tidak perlu naik turun, pindainya bisa cepat. Tetapi undakan setinggi celah akan tertabrak, jadi cara ini hanya cocok untuk permukaan yang sangat rata.',
      ],
      steps: [{ text: 'Gelombang atom setinggi 20 pm pada celah 0,5 nm:', formula: 'arus naik turun 95,8 sampai 148 pA' }],
    },
    {
      heading: 'Batas model',
      body: ['Permukaan harus menghantarkan listrik. Gambar STM sebenarnya menunjukkan sebaran elektron, bukan hanya tinggi atom. Besar arus di sini memakai faktor depan contoh, jadi hanya perkiraan orde. Rumusnya berlaku untuk tegangan yang jauh lebih kecil dari φ.'],
    },
  ],
  tryThis: [
    'Pada "Arus dan jarak" dengan nilai awal, mulai dari jarak berapa arus kurang dari 1 pA? (0,75 nm.)',
    'Pada "Arus dijaga tetap" dengan laju 100 nm/s, berapa penguatan terkecil yang membuat gambar tajam? (0,38.)',
    'Pada "Tinggi jarum tetap" dengan celah 0,5 nm, undakan setinggi berapa yang mulai menabrak? (0,5 nm.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/force'),
  sliders: [
    choice('topic', 'Yang diamati', [['approach', 'Mendekat dan melompat'], ['shift', 'Pergeseran frekuensi'], ['lever', 'Tuas cahaya'], ['drag', 'Menggeser atom']]),
    choice('spring', 'Mendekat: kekakuan balok (k)', [['0.5', '0,5 N/m'], ['5', '5 N/m'], ['40', '40 N/m'], ['1800', '1.800 N/m']], '5'),
    range('radius', 'Mendekat: jari-jari ujung (R)', 'nm', 5, 20, 1, 10),
    range('distance', 'Frekuensi: jarak antarpusat atom', 'nm', 0.25, 0.8, 0.01, 0.3),
    range('bond', 'Frekuensi: energi ikatan', 'eV', 0.5, 2.5, 0.5, 2),
    range('length', 'Tuas: panjang balok (L)', 'µm', 50, 300, 10, 100),
    range('screen', 'Tuas: jarak penerima (D)', 'mm', 20, 80, 5, 40),
    range('bend', 'Tuas: gerak ujung (z)', 'nm', 0.1, 10, 0.1, 1),
    range('well', 'Geser: tarikan jarum (W)', 'meV', 10, 400, 10, 200),
    range('barrier', 'Geser: penahan permukaan (U₀)', 'meV', 5, 120, 5, 40),
  ],
  lesson: [
    {
      heading: 'Merasakan gaya',
      body: [
        'AFM (atomic force microscope) tidak memakai arus, jadi bisa memindai isolator. Jarumnya menempel di ujung balok lentur yang bekerja seperti pegas. Lengkung balok menunjukkan gaya.',
        'Dari jauh, jarum ditarik gaya van der Waals. Setelah bersentuhan, jarum ditolak. Di sini ujung jarum dianggap bola berjari-jari R dan H adalah tetapan Hamaker.',
      ],
      formulas: ['F = k z', 'F<sub>tarik</sub> = −H R / (6 d<sup>2</sup>)'],
      steps: [{ text: 'Untuk R = 10 nm, tarikan terbesar saat tersentuh:', formula: '6,1 nN' }],
    },
    {
      heading: 'Melompat menempel',
      body: [
        'Makin dekat, tarikan bertambah makin curam. Bila bertambahnya lebih curam daripada kekakuan balok k, pegas kalah dan jarum melompat ke permukaan. Saat diangkat, jarum baru lepas di tempat yang lebih tinggi, sehingga jalur turun dan naik berbeda.',
      ],
      formulas: ['∂F/∂z = H R / (3 d<sup>3</sup>) &gt; k'],
      steps: [
        { text: 'k = 5 N/m, R = 10 nm:', formula: 'melompat dari 0,41 nm' },
        { text: 'k = 1.800 N/m:', formula: 'tidak melompat, karena paling curam hanya 74,2 N/m' },
      ],
    },
    {
      heading: 'Mendengar frekuensi',
      body: [
        'Balok yang kaku bisa digetarkan sangat dekat dengan permukaan tanpa melompat. Tarikan atom bekerja seperti pegas tambahan yang melemahkan balok, sehingga getarannya melambat sedikit. Pergeseran frekuensi itu diukur.',
        'Yang terbaca adalah perubahan gaya terhadap jarak, bukan gaya itu sendiri. Karena itu Δf mendekati nol tepat saat tarikan paling kuat.',
      ],
      formulas: ['Δf = −(f₀ / 2k) ∂F/∂z'],
      steps: [
        { text: 'Jarak 0,30 nm, ∂F/∂z = 39,4 N/m:', formula: 'Δf = −25.000 / 3.600 × 39,4 = −274 Hz' },
        { text: 'Jarak 0,26 nm, tarikan hampir terbesar:', formula: 'Δf = +19 Hz' },
      ],
    },
    {
      heading: 'Tuas cahaya',
      body: ['Lengkung balok terlalu kecil untuk dilihat. Sinar laser dipantulkan dari ujung balok ke penerima yang jauh. Kemiringan kecil di balok menjadi geseran bintik yang jauh lebih besar. Penerima terbagi dua, dan selisih terangnya menunjukkan arah lengkung.'],
      formulas: ['θ = 3z / (2L)', 'geseran = 2 θ D = 3 D z / L'],
      steps: [{ text: 'L = 100 µm, D = 40 mm, z = 0,1 nm:', formula: '1.200 × 0,1 nm = 120 nm' }],
    },
    {
      heading: 'Menggeser atom',
      body: [
        'Atom di permukaan berada di lembah energi. Jarum yang didekatkan membuat lembah tambahan. Bila tarikan terbesarnya melebihi tahanan permukaan, atom ikut berpindah bersama jarum.',
        'Pada 1989 peneliti IBM menyusun 35 atom xenon di permukaan nikel menjadi tulisan IBM. Suhunya sekitar 4 K, supaya atom tidak berpindah sendiri karena panas.',
        'Gaya untuk menggeser atom kobalt pernah diukur: sekitar 210 pN di platina dan 17 pN di tembaga.',
      ],
      formulas: ['F<sub>tahan</sub> = π U₀ / a', 'F<sub>tarik</sub> = 0,607 W / w'],
      steps: [
        { text: 'U₀ = 40 meV, a = 0,256 nm:', formula: 'tahanan 79 pN' },
        { text: 'W = 200 meV, w = 0,15 nm:', formula: 'tarikan 130 pN, atom ikut' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Bentuk lembah pada "Menggeser atom" adalah model, dan angka awalnya contoh. Lompatan atom karena panas tidak dihitung. Pada "Pergeseran frekuensi" hanya satu pasang atom yang dihitung, padahal bagian jarum lain juga menarik. Di udara, lapisan air tipis menambah tarikan pada jarum.'],
    },
  ],
  tryThis: [
    'Pada "Mendekat dan melompat" dengan k = 40 N/m, mulai dari jari-jari berapa jarumnya melompat? (6 nm.)',
    'Pada "Pergeseran frekuensi" dengan energi ikatan 2 eV, di jarak berapa Δf paling negatif? (0,29 nm, −298 Hz.)',
    'Pada "Menggeser atom" dengan penahan 40 meV, berapa tarikan jarum terkecil yang berhasil? (130 meV, 84 pN.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'atom-microscope',
  title: 'Melihat dan Menggeser Atom: STM dan AFM',
  summary: 'Raba permukaan dengan jarum seruncing atom, jaga arus terowongan tetap, rasakan gaya antaratom, lalu geser satu atom ke tempat baru.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
