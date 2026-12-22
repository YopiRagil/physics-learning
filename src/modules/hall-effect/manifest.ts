import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Hall effect module manifest: the Hall voltage of a slab with current along x and field out of the page, the carrier type and
// concentration from the sign and size of V_H, and the slab as a magnetic-field sensor. Learner-facing text is a DRAFT: `reviewed`
// stays false per level until a physics reviewer has checked the physics and the wording. Formulas come from
// core/physics/hall-effect.ts; material values are rounded and illustrative (see docs/specs/2026-12-21-hall-effect-design.md).
// Numbers in the lessons match the screen. Dasar is an animated 3D scene; Menengah and Lanjut are static scenes.

const material: Slider = {
  id: 'material',
  label: 'Bahan keping',
  kind: 'choice',
  options: [
    { value: 'copper', label: 'Tembaga (elektron, n = 8,5 × 10²⁸ m⁻³)' },
    { value: 'nsi', label: 'Silikon tipe-n (elektron, n = 10²² m⁻³)' },
    { value: 'psi', label: 'Silikon tipe-p (lubang, n = 10²² m⁻³)' },
  ],
  default: 'nsi',
};
const current: Slider = { id: 'current', label: 'Arus (I)', kind: 'range', unit: 'mA', min: 1, max: 20, step: 1, default: 10 };
const field: Slider = { id: 'field', label: 'Medan magnet (B, keluar halaman)', kind: 'range', unit: 'mT', min: 10, max: 500, step: 10, default: 100 };
const thickness: Slider = { id: 'thickness', label: 'Tebal keping (t)', kind: 'range', unit: 'μm', min: 50, max: 500, step: 50, default: 100 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/hall'),
  sliders: [material, current, field],
  lesson: [
    {
      heading: 'Apa itu efek Hall',
      body: [
        'Sebuah keping penghantar dialiri arus I dan diletakkan di dalam medan magnet B yang tegak lurus keping. Arus listrik adalah aliran pembawa muatan, dan pembawa muatan yang bergerak di dalam medan magnet mendapat gaya magnet (gaya Lorentz, lihat modul medan magnet dan partikel bermuatan).',
        'Gaya itu mendorong pembawa muatan ke salah satu tepi keping. Muatan menumpuk di tepi itu, dan tepi seberangnya kekurangan muatan yang sama. Akibatnya muncul beda potensial di antara kedua tepi. Beda potensial ini disebut tegangan Hall V_H, dari nama Edwin Hall yang menemukannya pada tahun 1879.',
      ],
    },
    {
      heading: 'Ke mana pembawa muatan terdorong',
      body: [
        'Di layar arus mengalir ke kanan dan medan magnet tegak lurus keping, mengarah kepada kita (panah biru). Pada tembaga dan silikon tipe-n, pembawa muatannya elektron (beberapa logam justru memberi V_H bertanda lubang), yang bermuatan negatif dan bergerak ke kiri, berlawanan dengan arah arus. Pada silikon tipe-p, pembawa muatannya lubang, yaitu tempat kosong yang ditinggalkan elektron dan berperilaku seperti muatan positif. Lubang bergerak ke kanan, searah arus.',
        'Gaya magnet F_B = q v × B bergantung pada tanda muatan q dan arah gerak v. Karena tanda muatan dan arah geraknya sama-sama berlawanan, elektron dan lubang terdorong ke tepi yang sama: tepi bawah.',
      ],
      formulas: ['F<sub>B</sub> = q <b>v</b> × <b>B</b>'],
    },
    {
      heading: 'Tanda tegangan Hall menunjukkan jenis pembawa',
      body: [
        'Modul ini memakai V_H = V_atas − V_bawah. Bila pembawanya elektron, tepi bawah menjadi negatif dan tepi atas positif, jadi V_H positif. Bila pembawanya lubang, tepi bawah menjadi positif, jadi V_H negatif. Buku lain bisa memakai urutan tepi yang terbalik; tanda V_H lalu ikut terbalik, tetapi tanda R_H tetap.',
        'Dengan membaca tanda tegangan Hall, kita bisa tahu apakah pembawa muatan di suatu bahan bermuatan negatif atau positif. Ini salah satu bukti bahwa di semikonduktor tipe-p arus dibawa oleh muatan yang berperilaku positif.',
      ],
    },
    {
      heading: 'Besar tegangan Hall',
      body: [
        'Muatan tidak menumpuk terus. Muatan di tepi menimbulkan medan listrik melintang, dan gaya listriknya F_E mendorong pembawa ke arah berlawanan dengan F_B. Saat kedua gaya seimbang, pembawa berikutnya bergerak lurus dan tegangan Hall tetap.',
        'Besar tegangan Hall sebanding dengan arus dan medan magnet, dan berbanding terbalik dengan konsentrasi pembawa n (banyaknya pembawa muatan tiap meter kubik) serta tebal keping t. Koefisien Hall R_H = 1/(nq) bernilai negatif untuk elektron dan positif untuk lubang. Tanda R_H tidak bergantung pada urutan tepi yang dipakai untuk menulis V_H.',
      ],
      formulas: ['|V<sub>H</sub>| = I B / (n e t)', 'V<sub>H</sub> = −R<sub>H</sub> I B / t,  R<sub>H</sub> = 1 / (n q)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: silikon tipe-n (n = 10²² m⁻³, pembawa elektron), I = 10 mA, B = 100 mT, t = 100 μm, e = 1,602 × 10⁻¹⁹ C.'],
      steps: [
        { text: 'Besar tegangan Hall:', formula: '|V<sub>H</sub>| = 0,010 × 0,100 / (10<sup>22</sup> × 1,602 × 10<sup>−19</sup> × 1,00 × 10<sup>−4</sup>) = 6,24 × 10<sup>−3</sup> V' },
        { text: 'Pembawanya elektron, jadi tepi atas lebih tinggi:', formula: 'V<sub>H</sub> = +6,24 mV' },
        { text: 'Pada tembaga dengan pengaturan yang sama, n = 8,5 × 10²⁸ m⁻³, sekitar 8,5 juta kali lebih besar, sehingga V_H hanya +0,734 nV.' },
        { text: 'Itulah sebabnya sensor Hall umumnya dibuat dari semikonduktor, bukan dari logam.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Modul ini memakai model satu jenis pembawa muatan dengan n tetap. Nilai bahan dibulatkan dan ilustratif, bukan data satu sampel; pada silikon nyata n bergantung pada doping dan suhu. Tebal keping di tingkat ini tetap 100 μm dan lebarnya 4 mm. Tekan Mulai untuk melihat muatan menumpuk sampai gaya listrik menyamai gaya magnet. Kejadian sebenarnya jauh lebih cepat daripada satu detik. Geser gambar untuk melihatnya dari arah lain. Jumlah tanda muatan di gambar hanya ilustrasi dan tidak ikut berubah dengan besar V_H.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (silikon tipe-n, 10 mA, 100 mT), berapa tegangan Hall? Apa tandanya, dan apa jenis pembawanya?',
    'Ganti bahan ke silikon tipe-p. Berapa V_H sekarang, dan mengapa tandanya berbalik?',
    'Kembali ke silikon tipe-n, lalu naikkan arus ke 20 mA. Berapa V_H, dan berapa kali lipat?',
    'Pada 10 mA, naikkan medan magnet ke 500 mT. Berapa V_H?',
    'Pilih tembaga dengan 10 mA dan 100 mT. Berapa V_H? Mengapa jauh lebih kecil daripada pada silikon?',
    'Pada tembaga, atur arus dan medan magnet ke nilai terbesar. Berapa V_H paling besar yang bisa dicapai?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'field',
  scene: () => import('./scenes/carriers'),
  sliders: [material, current, field, thickness],
  lesson: [
    {
      heading: 'Kecepatan hanyut dan laju hanyut',
      body: [
        'Pembawa muatan di dalam keping bergerak acak dengan laju besar, tetapi rata-ratanya bergeser pelan sepanjang keping. Pergeseran rata-rata ini disebut kecepatan hanyut v (besarnya disebut laju hanyut). Arus yang lewat penampang keping (lebar w kali tebal t) sama dengan banyaknya muatan yang lewat tiap detik.',
        'Pada pengaturan awal (silikon tipe-n, 10 mA, t = 100 μm, w = 4 mm), laju hanyut elektronnya 15,6 m/s. Pada tembaga dengan arus yang sama, lajunya hanya 1,84 μm/s, karena pembawanya jauh lebih banyak.',
      ],
      formulas: ['I = n e v w t  →  v = I / (n e w t)'],
    },
    {
      heading: 'Medan Hall dan tegangan Hall',
      body: [
        'Muatan yang menumpuk di tepi membuat medan listrik melintang E_H. Pada keadaan tunak gaya listrik q E_H sama besar dengan gaya magnet q v B, jadi E_H = v B. Tegangan Hall adalah medan ini dikali lebar keping.',
        'Bila v diganti dengan I/(n e w t), lebar w saling menghilangkan. Jadi besar V_H hanya bergantung pada I, B, n, dan tebal t.',
      ],
      formulas: ['E<sub>H</sub> = v B', 'V<sub>H</sub> = E<sub>H</sub> w = I B / (n e t)'],
      steps: [
        { text: 'Pada pengaturan awal:', formula: 'E<sub>H</sub> = 15,6 m/s × 0,100 T = 1,56 V/m' },
        { text: 'Lebar keping 4 mm:', formula: 'V<sub>H</sub> = 1,56 V/m × 0,004 m = 6,24 × 10<sup>−3</sup> V' },
        { text: 'Pembawanya elektron, jadi tepi atas lebih tinggi dan V_H = +6,24 mV.' },
      ],
    },
    {
      heading: 'Menghitung n dari tegangan terukur',
      body: [
        'Di laboratorium kita tidak tahu n lebih dulu. Kita mengukur I, B, t, dan V_H, lalu menghitung n dengan membalik rumus tegangan Hall. Tanda V_H memberi jenis pembawanya: positif berarti elektron, negatif berarti lubang (dengan V_H = V_atas − V_bawah seperti di layar).',
      ],
      formulas: ['n = I B / (e t |V<sub>H</sub>|)'],
      steps: [
        { text: 'Dari V_H = +6,24 mV pada pengaturan awal:', formula: 'n = 0,010 × 0,100 / (1,602 × 10<sup>−19</sup> × 1,00 × 10<sup>−4</sup> × 6,24 × 10<sup>−3</sup>) = 1,00 × 10<sup>22</sup> m<sup>−3</sup>' },
        { text: 'V_H positif, jadi pembawanya elektron: bahan ini silikon tipe-n.' },
      ],
    },
    {
      heading: 'Keping tipis memberi tegangan lebih besar',
      body: [
        'Karena V_H berbanding terbalik dengan t, keping yang lebih tipis memberi tegangan Hall yang lebih besar untuk arus dan medan yang sama. Pada silikon tipe-n dengan 10 mA dan 100 mT, keping 500 μm memberi 1,25 mV, sedangkan keping 50 μm memberi 12,5 mV, sepuluh kali lebih besar. Pada keping tipis laju hanyutnya juga lebih besar, karena arus yang sama lewat penampang yang lebih kecil.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model satu jenis pembawa muatan dengan n tetap; nilai bahan dibulatkan dan ilustratif. Pada silikon nyata n bergantung pada doping dan suhu, dan pengukuran nyata memakai faktor koreksi (faktor Hall, biasanya mendekati 1) yang tidak dimodelkan di sini. Batang perbandingan di bawah layar memakai skala linear.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa laju hanyut, medan Hall, dan tegangan Hall?',
    'Ubah tebal keping ke 500 μm. Berapa V_H dan laju hanyutnya sekarang?',
    'Cari tebal keping yang memberi V_H = +2,50 mV pada 10 mA dan 100 mT.',
    'Atur tebal keping 50 μm. Berapa kali lebih besar V_H dibanding pada 500 μm?',
    'Ganti ke silikon tipe-p pada pengaturan awal. Berapa V_H dan n yang dihitung balik? Apa yang sama dan apa yang berbeda dengan silikon tipe-n?',
    'Pilih tembaga pada pengaturan awal. Berapa laju hanyut dan n yang dihitung balik?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'field',
  scene: () => import('./scenes/sensor'),
  sliders: [material, current, field, thickness],
  lesson: [
    {
      heading: 'Resistivitas dan mobilitas',
      body: [
        'Mobilitas μ menyatakan seberapa mudah pembawa muatan hanyut: laju hanyut sama dengan μ kali medan listrik yang mendorongnya. Resistivitas ρ bergantung pada banyaknya pembawa n dan mobilitasnya.',
        'Bila resistivitas dan koefisien Hall diukur pada sampel yang sama, keduanya memberi n dan μ sekaligus. Pada model satu pembawa, mobilitas Hall μ_H = |R_H|/ρ sama dengan μ. Nilai di modul ini: tembaga ρ = 1,67 × 10⁻⁸ Ω·m, silikon tipe-n 5,20 × 10⁻³ Ω·m, silikon tipe-p 1,56 × 10⁻² Ω·m.',
      ],
      formulas: ['v = μ E', 'ρ = 1 / (n e μ)', 'μ<sub>H</sub> = |R<sub>H</sub>| / ρ'],
    },
    {
      heading: 'Sudut Hall',
      body: [
        'Di dalam keping ada dua medan listrik: medan E_x sepanjang keping yang mendorong arus, dan medan Hall E_H yang melintang. Medan totalnya miring sedikit terhadap arah arus. Sudut kemiringan ini disebut sudut Hall θ.',
        'Pada silikon tipe-n dengan 100 mT, θ = 0,688°; pada 500 mT, θ = 3,43°. Pada tembaga dengan 100 mT, θ hanya 0,0252°. Di layar sudut ini digambar 10 kali lebih besar supaya terlihat.',
      ],
      formulas: ['tan θ = E<sub>H</sub> / E<sub>x</sub> = v B / (v / μ) = μ B'],
    },
    {
      heading: 'Tegangan memanjang',
      body: [
        'Agar arus mengalir, perlu tegangan V sepanjang keping (panjang L = 10 mm). Perbandingan tegangan Hall dan tegangan memanjang hanya bergantung pada mobilitas, medan, dan bentuk keping.',
      ],
      formulas: ['V = ρ L I / (w t)', '|V<sub>H</sub>| / V = μ B w / L'],
      steps: [
        { text: 'Silikon tipe-n, 10 mA, 100 mT, t = 500 μm:', formula: 'V = 260 mV,  V<sub>H</sub> = +1,25 mV' },
        { text: 'Perbandingannya:', formula: '|V<sub>H</sub>| / V = 0,12 × 0,100 × 4 mm / 10 mm = 0,00480' },
      ],
    },
    {
      heading: 'Keping sebagai sensor medan magnet',
      body: [
        'Untuk I dan t tetap, V_H sebanding dengan B: grafiknya garis lurus melalui titik nol. Karena itu keping Hall bisa dipakai untuk mengukur medan magnet. Sensitivitas arus S menyatakan tegangan Hall tiap ampere arus dan tiap tesla medan. Makin kecil n dan makin tipis keping, makin peka sensornya.',
      ],
      formulas: ['S = |V<sub>H</sub>| / (I B) = 1 / (n e t)', 'B = |V<sub>H</sub>| / (S I)'],
      steps: [
        { text: 'Silikon tipe-n, t = 100 μm:', formula: 'S = 6,24 V/(A·T)' },
        { text: 'Bila terbaca |V_H| = 6,24 mV pada I = 10 mA:', formula: 'B = 6,24 × 10<sup>−3</sup> V / (6,24 V/(A·T) × 0,010 A) = 0,100 T' },
        { text: 'Tembaga dengan tebal yang sama hanya memberi S = 734 nV/(A·T), terlalu kecil untuk sensor yang praktis.' },
      ],
    },
    {
      heading: 'Daya dan pemanasan',
      body: [
        'Arus yang lewat keping menghasilkan daya P = V I yang berubah menjadi kalor. Pada pengaturan awal (silikon tipe-n, 10 mA, t = 100 μm), V = 1,30 V dan P = 13,0 mW. Pada silikon tipe-p dengan 20 mA dan t = 50 μm, V = 15,6 V dan P = 312 mW. Keping nyata akan memanas, sedangkan pada silikon n dan μ berubah dengan suhu. Pemanasan ini tidak dimodelkan.',
      ],
      formulas: ['P = V I'],
    },
    {
      heading: 'Efek Hall kuantum',
      body: [
        'Pada lapisan pembawa yang sangat tipis, suhu sangat rendah, dan medan kuat, resistansi Hall membentuk anak tangga datar pada nilai h/e² = 25.812,807 Ω dibagi bilangan bulat (efek Hall kuantum bilangan bulat).',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model satu jenis pembawa muatan dengan n dan μ tetap; nilai bahan dibulatkan dan ilustratif, bukan data satu sampel. Pembawa ganda (elektron dan lubang bersamaan), faktor Hall, magnetoresistansi, dan pengaruh suhu tidak dimodelkan. Batang perbandingan tiga bahan memakai skala logaritma dari 1 pV sampai 1 V.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa resistivitas, mobilitas Hall, dan sudut Hall?',
    'Naikkan medan magnet ke 500 mT. Berapa sudut Hall, tan θ, dan V_H?',
    'Kembali ke 100 mT dan atur tebal 500 μm. Berapa tegangan memanjang, V_H, dan perbandingan |V_H|/V?',
    'Pada pengaturan awal, bandingkan V_H ketiga bahan di batang skala log. Mengapa silikon tipe-n dan tipe-p sama besar tetapi berlawanan tanda?',
    'Pada silikon tipe-n, atur tebal 50 μm. Berapa sensitivitas S? Bandingkan dengan tebal 100 μm.',
    'Pilih silikon tipe-p, arus 20 mA, dan tebal 50 μm. Berapa tegangan memanjang dan dayanya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'hall-effect',
  title: 'Efek Hall: Tegangan Hall dan Pembawa Muatan',
  summary:
    'Atur bahan, arus, medan magnet, dan tebal keping untuk melihat tegangan Hall, jenis dan konsentrasi pembawa muatan, mobilitas, serta sensitivitas sensor medan magnet.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
