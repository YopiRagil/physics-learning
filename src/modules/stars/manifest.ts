import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Stars module manifest: colour, size and luminosity of a star, the Hertzsprung-Russell diagram with the life of a star, and distance,
// flux, magnitude and parallax. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked
// the physics and the wording. Formulas come from core/physics/stars.ts; the main-sequence power laws and the end-of-life mass limits
// are rough (see docs/specs/2026-12-22-stars-design.md). Numbers in the lessons match the screen. All levels are static scenes.

const temperature: Slider = { id: 'temperature', label: 'Suhu permukaan (T)', kind: 'range', unit: 'K', min: 2500, max: 30000, step: 100, default: 5800 };
const radius: Slider = {
  id: 'radius',
  label: 'Jari-jari bintang (R)',
  kind: 'choice',
  options: [
    { value: '0.01', label: '0,01 R☉' },
    { value: '0.1', label: '0,1 R☉' },
    { value: '1', label: '1 R☉ (Matahari)' },
    { value: '10', label: '10 R☉' },
    { value: '100', label: '100 R☉' },
    { value: '1000', label: '1.000 R☉' },
  ],
  default: '1',
};
const mass: Slider = { id: 'mass', label: 'Massa awal bintang (M)', kind: 'range', unit: 'M☉', min: 0.2, max: 20, step: 0.1, default: 1 };
const star: Slider = {
  id: 'star',
  label: 'Luminositas bintang (L)',
  kind: 'choice',
  options: [
    { value: '0.01', label: '0,01 L☉ (katai merah)' },
    { value: '1', label: '1 L☉ (seperti Matahari)' },
    { value: '25', label: '25 L☉ (seperti Sirius A)' },
    { value: '10000', label: '10.000 L☉ (sangat terang)' },
  ],
  default: '1',
};
const distance: Slider = { id: 'distance', label: 'Jarak bintang (d)', kind: 'range', unit: 'pc', min: 1, max: 1000, step: 1, default: 10 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/color'),
  sliders: [temperature, radius],
  lesson: [
    {
      heading: 'Warna bintang menunjukkan suhunya',
      body: [
        'Perhatikan langit malam yang gelap: ada bintang yang tampak kemerahan, ada yang putih, ada yang kebiruan. Perbedaan itu berasal dari suhu permukaannya. Bintang yang relatif dingin tampak kemerahan, sedangkan bintang yang sangat panas tampak putih kebiruan.',
        'Ini kebalikan dari tanda pada keran air, yang memakai merah untuk panas dan biru untuk dingin. Pada bintang, biru berarti lebih panas daripada merah.',
        'Matahari bersuhu permukaan sekitar 5.772 K. Simbol ☉ berarti Matahari: 1 R☉ adalah jari-jari Matahari (6,957 × 10⁸ m) dan 1 L☉ adalah luminositas (daya pancar) Matahari (3,828 × 10²⁶ W).',
      ],
    },
    {
      heading: 'Panjang gelombang puncak',
      body: [
        'Bintang memancarkan cahaya dengan banyak panjang gelombang sekaligus. Panjang gelombang yang pancarannya paling kuat disebut panjang gelombang puncak. Makin panas bintang, makin pendek panjang gelombang puncaknya. Hubungan ini disebut hukum pergeseran Wien.',
        'Mata manusia melihat cahaya kira-kira dari 380 nm (ungu) sampai 750 nm (merah). Puncak yang lebih pendek ada di ultraungu, dan puncak yang lebih panjang ada di inframerah.',
      ],
      formulas: ['λ<sub>puncak</sub> = b / T, dengan b = 2,8978 × 10<sup>−3</sup> m K'],
      steps: [
        { text: 'Bintang bersuhu 3.000 K:', formula: 'λ<sub>puncak</sub> = 2,8978 × 10<sup>−3</sup> / 3.000 = 965,9 nm (inframerah)' },
        { text: 'Bintang bersuhu 5.800 K:', formula: 'λ<sub>puncak</sub> = 2,8978 × 10<sup>−3</sup> / 5.800 = 499,6 nm (cahaya tampak)' },
        { text: 'Bintang bersuhu 10.000 K:', formula: 'λ<sub>puncak</sub> = 2,8978 × 10<sup>−3</sup> / 10.000 = 289,8 nm (ultraungu)' },
      ],
    },
    {
      heading: 'Luminositas: daya pancar bintang',
      body: [
        'Luminositas adalah energi yang dipancarkan bintang tiap detik, dalam watt. Nilainya bergantung pada dua hal: luas permukaan dan suhu. Dalam rumus, σ adalah tetapan Stefan-Boltzmann, 5,670 × 10⁻⁸ W m⁻² K⁻⁴.',
        'Suhu berpengaruh sangat kuat karena dipangkatkan empat. Jari-jari dipangkatkan dua.',
      ],
      formulas: ['L = 4πR² σ T<sup>4</sup>'],
      steps: [
        { text: 'Jari-jari 10 kali lebih besar pada suhu yang sama:', formula: 'L menjadi 10² = 100 kali lebih besar' },
        { text: 'Suhu 2 kali lebih tinggi pada jari-jari yang sama:', formula: 'L menjadi 2<sup>4</sup> = 16 kali lebih besar' },
        { text: 'Bintang dingin yang sangat besar tetap bisa sangat terang. Contohnya 100 R☉ dengan suhu 3.500 K:', formula: 'L = 1.352 L☉' },
        { text: 'Sebaliknya, bintang panas yang sangat kecil bisa redup. Contohnya 0,01 R☉ dengan suhu 10.000 K:', formula: 'L = 9,009 × 10<sup>−4</sup> L☉' },
      ],
    },
    {
      heading: 'Kelas spektrum',
      body: [
        'Astronom mengelompokkan bintang menurut suhunya ke dalam kelas O, B, A, F, G, K, dan M, dari yang paling panas ke yang paling dingin. Matahari termasuk kelas G.',
        'Kelas G secara tradisi disebut kuning, padahal cahaya Matahari yang dilihat dari luar atmosfer tampak hampir putih. Karena itu Matahari di layar digambar putih agak hangat. Batas suhu yang dipakai untuk menentukan kelas di layar adalah nilai buku teks yang dibulatkan: M di bawah 3.700 K, K sampai 5.200 K, G sampai 6.000 K, F sampai 7.500 K, A sampai 10.000 K, B sampai 30.000 K, dan O mulai 30.000 K.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Bintang dianggap sebagai benda hitam, yaitu pemancar ideal. Bintang nyata mendekati sifat ini, tetapi tidak persis sama.',
        'Warna di layar hanya perkiraan. Ukuran digambar dengan skala logaritmik: setiap langkah pilihan jari-jari berarti 10 kali lebih besar, walaupun di gambar bertambah sama banyak. Tidak semua kombinasi suhu dan jari-jari ada di alam.',
      ],
    },
  ],
  tryThis: [
    'Atur suhu ke 3.000 K, lalu ke 10.000 K dengan jari-jari 1 R☉. Bagaimana warna dan panjang gelombang puncaknya berubah? (965,9 nm menjadi 289,8 nm)',
    'Pada 5.800 K, ganti jari-jari dari 1 R☉ ke 10 R☉. Berapa kali luminositasnya naik? (100 kali)',
    'Pada 1 R☉, bandingkan luminositas pada 5.000 K dan 10.000 K. Berapa kali perbedaannya? (16 kali)',
    'Pilih 100 R☉ dan 3.500 K. Mengapa bintang yang relatif dingin ini jauh lebih terang daripada Matahari?',
    'Pilih 0,01 R☉ dan 10.000 K. Apakah bintang yang lebih panas daripada Matahari selalu lebih terang?',
    'Cari suhu terendah yang membuat panjang gelombang puncak masuk daerah ultraungu. (7.700 K)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/hr'),
  sliders: [mass],
  lesson: [
    {
      heading: 'Membaca diagram HR',
      body: [
        'Diagram Hertzsprung-Russell (HR) menempatkan setiap bintang sebagai satu titik. Sumbu tegak adalah luminositas dan sumbu datar adalah suhu permukaan. Sumbu suhunya terbalik: bintang panas ada di kiri, bintang dingin ada di kanan.',
        'Kedua sumbu berskala logaritmik, karena luminositas bintang tersebar dari sekitar sepersepuluh ribu sampai sekitar sejuta kali luminositas Matahari.',
        'Titik-titik bintang tidak tersebar merata. Sebagian besar berada pada satu pita miring yang disebut deret utama. Raksasa dan maharaksasa ada di atas pita itu: besar dan terang. Katai putih ada di bawahnya: panas, tetapi kecil dan redup.',
      ],
    },
    {
      heading: 'Massa menentukan tempat di deret utama',
      body: [
        'Bintang deret utama memperoleh energi dari fusi hidrogen menjadi helium di intinya. Makin besar massanya, makin tinggi tekanan dan suhu intinya, sehingga fusi berlangsung jauh lebih cepat.',
        'Di sini dipakai hukum pangkat yang kasar, dengan M, L, dan R dalam satuan Matahari. Suhu permukaan lalu dihitung dari L dan R.',
      ],
      formulas: ['L ≈ M<sup>3,5</sup>', 'R ≈ M<sup>0,8</sup>', 'T = 5.772 K × (L / R²)<sup>1/4</sup>'],
      steps: [
        { text: 'Contoh bintang 2 M☉. Luminositasnya:', formula: 'L ≈ 2<sup>3,5</sup> = 11,31 L☉' },
        { text: 'Jari-jarinya:', formula: 'R ≈ 2<sup>0,8</sup> = 1,741 R☉' },
        { text: 'Suhu permukaannya:', formula: 'T = 5.772 × (11,31 / 1,741²)<sup>1/4</sup> = 8.023 K (dihitung sebelum pembulatan)' },
      ],
    },
    {
      heading: 'Bintang bermassa besar berumur pendek',
      body: [
        'Bahan bakar bintang kira-kira sebanding dengan massanya, sedangkan laju pemakaiannya sebanding dengan luminositas. Jadi umur deret utama sebanding dengan M / L. Matahari diperkirakan berada di deret utama selama sekitar 10 miliar tahun.',
      ],
      formulas: ['umur ≈ 10 miliar tahun × M / L'],
      steps: [
        { text: 'Bintang 0,5 M☉:', formula: '10 × 0,5 / 0,08839 = 56,57 miliar tahun' },
        { text: 'Bintang 2 M☉:', formula: '10 × 2 / 11,31 = 1,768 miliar tahun' },
        { text: 'Bintang 10 M☉:', formula: '10 × 10 / 3.162,3 = 0,03162 miliar tahun = 31,62 juta tahun' },
        { text: 'Bintang 10 M☉ punya bahan bakar 10 kali lebih banyak, tetapi memakainya sekitar 3.162 kali lebih cepat. Karena itu umurnya jauh lebih pendek.' },
      ],
    },
    {
      heading: 'Akhir hidup bintang',
      body: [
        'Setelah hidrogen di inti habis, bintang meninggalkan deret utama. Bintang seperti Matahari mengembang menjadi raksasa merah, melepas lapisan luarnya sebagai nebula planeter, dan menyisakan katai putih. Nebula planeter tidak berhubungan dengan planet; namanya berasal dari bentuknya yang tampak bulat di teleskop zaman dulu.',
        'Bintang yang massanya jauh lebih besar menjadi maharaksasa. Intinya akhirnya runtuh dan lapisan luarnya dapat terlempar dalam ledakan supernova. Yang tersisa adalah bintang neutron atau, untuk bintang yang paling masif, lubang hitam.',
        'Katai merah sangat hemat. Pada model ini bintang 0,2 M☉ bertahan sekitar 559 miliar tahun, sedangkan umur alam semesta sekitar 13,8 miliar tahun. Jadi belum ada katai merah yang sempat mati karena kehabisan bahan bakar.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Hukum pangkat ini hanya perkiraan kasar; bintang nyata menyebar di sekitar garis deret utama. Umur dan suhu bintang yang sangat ringan atau sangat berat bisa cukup berbeda dari angka di layar.',
        'Batas massa untuk akhir hidup (0,5; 8; dan 20 M☉) juga tidak pasti. Hasilnya bergantung pada komposisi, rotasi, dan ada tidaknya bintang pasangan. Daerah raksasa, maharaksasa, dan katai putih di diagram digambar secara kasar.',
      ],
    },
  ],
  tryThis: [
    'Atur massa ke 1 M☉. Apakah titik bintang tepat berada di titik Matahari?',
    'Naikkan massa ke 2 M☉. Berapa luminositas dan umurnya? (11,31 L☉ dan 1,768 miliar tahun)',
    'Atur massa ke 10 M☉. Mengapa umurnya hanya 31,62 juta tahun walaupun bahan bakarnya lebih banyak?',
    'Geser massa dari 0,2 ke 20 M☉. Ke arah mana titik bergerak di diagram, dan bagaimana warnanya berubah?',
    'Bandingkan tahapan hidup pada 7,9 M☉ dan 8 M☉. Mengapa batas ini jangan dianggap tepat?',
    'Cari massa terkecil di slider yang umur deret utamanya kurang dari umur alam semesta, 13,8 miliar tahun. (0,9 M☉, sekitar 13,01 miliar tahun)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/distance'),
  sliders: [star, distance],
  lesson: [
    {
      heading: 'Fluks melemah dengan kuadrat jarak',
      body: [
        'Cahaya bintang menyebar ke segala arah. Pada jarak d, seluruh dayanya terbagi rata pada permukaan bola seluas 4πd². Daya yang diterima tiap meter persegi disebut fluks.',
        'Matahari hanya berjarak 1 satuan astronomi (SA) dari Bumi, sehingga fluksnya di Bumi sekitar 1.361 W/m². Bintang lain jauh lebih jauh, sehingga fluksnya sangat kecil.',
      ],
      formulas: ['F = L / (4πd²)'],
      steps: [
        { text: 'Bintang 1 L☉ pada jarak 10 pc = 3,086 × 10¹⁷ m:', formula: 'F = 3,828 × 10<sup>26</sup> / (4π × (3,086 × 10<sup>17</sup>)²) = 3,199 × 10<sup>−10</sup> W/m²' },
        { text: 'Bila jaraknya 10 kali lebih jauh, yaitu 100 pc, fluksnya 100 kali lebih kecil:', formula: 'F = 3,199 × 10<sup>−12</sup> W/m²' },
      ],
    },
    {
      heading: 'Magnitudo semu',
      body: [
        'Astronom menyatakan terang bintang di langit dengan magnitudo semu. Skalanya terbalik: makin kecil angkanya, makin terang bintangnya. Selisih 5 magnitudo berarti perbandingan fluks 100 kali.',
        'Magnitudo di sini bersifat bolometrik, artinya menghitung semua panjang gelombang. Matahari akan bermagnitudo bolometrik 4,74 bila dilihat dari jarak 10 pc; nilai ini disebut magnitudo mutlak bolometrik.',
      ],
      formulas: ['m = 4,74 − 2,5 log(L / L☉) + 5 log(d / 10 pc)'],
      steps: [
        { text: 'Bintang 25 L☉ pada jarak 3 pc:', formula: 'm = 4,74 − 2,5 log 25 + 5 log 0,3 = 4,74 − 3,49 − 2,61 = −1,37 (dihitung sebelum pembulatan)' },
        { text: 'Bintang 1 L☉ pada jarak 100 pc:', formula: 'm = 4,74 − 0 + 5 log 10 = 9,74' },
        { text: 'Bintang yang sangat terang tetapi jauh bisa tampak sama dengan bintang redup yang dekat. Bintang 10.000 L☉ pada 1.000 pc, 1 L☉ pada 10 pc, dan 0,01 L☉ pada 1 pc semuanya bermagnitudo 4,74.' },
      ],
    },
    {
      heading: 'Mengukur jarak dengan paralaks',
      body: [
        'Ketika Bumi mengelilingi Matahari, bintang dekat tampak sedikit bergeser terhadap bintang latar yang sangat jauh. Sudut paralaks p adalah setengah dari pergeseran total dalam enam bulan, yaitu sudut yang dilihat dari bintang antara Matahari dan Bumi.',
        'Satu parsec (pc) didefinisikan dari cara ini: bintang pada jarak 1 pc mempunyai paralaks 1 detik busur (1″). Satu detik busur adalah 1/3.600 derajat.',
      ],
      formulas: ['p (dalam detik busur) = 1 / d (dalam parsec)'],
      steps: [
        { text: 'Bintang pada jarak 10 pc:', formula: 'p = 1 / 10 = 0,1″' },
        { text: 'Bintang pada jarak 1.000 pc:', formula: 'p = 1 / 1.000 = 0,001″' },
        { text: 'Makin jauh bintangnya, makin kecil paralaksnya dan makin sulit diukur.' },
      ],
    },
    {
      heading: 'Melihat masa lalu',
      body: [
        'Satu tahun cahaya adalah jarak yang ditempuh cahaya dalam satu tahun, sekitar 9,461 × 10¹⁵ m. Satu parsec adalah 3,0857 × 10¹⁶ m, atau sekitar 3,262 tahun cahaya.',
        'Cahaya bintang pada jarak 10 pc memerlukan sekitar 32,62 tahun untuk sampai ke Bumi. Jadi kita melihat bintang itu seperti keadaannya 32,62 tahun lalu. Untuk 1.000 pc, waktunya sekitar 3.262 tahun.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Penyerapan cahaya oleh debu antarbintang diabaikan. Pada jarak ratusan parsec, debu dapat membuat bintang tampak lebih redup daripada hasil hitungan ini.',
        'Batas mata telanjang sekitar magnitudo 6 berlaku untuk cahaya tampak di langit yang gelap. Magnitudo bolometrik tidak persis sama dengan magnitudo visual, terutama untuk bintang yang sangat dingin atau sangat panas, jadi perbandingannya hanya kasar.',
        'Jarak pada gambar berskala logaritmik dan sudut paralaks sangat diperbesar. Besar bulatan bintang hanya penanda luminositas, bukan ukuran sebenarnya. Paralaks bintang yang sebenarnya jauh terlalu kecil untuk digambar.',
      ],
    },
  ],
  tryThis: [
    'Pilih 1 L☉, lalu ubah jarak dari 10 pc ke 20 pc. Berapa kali fluksnya mengecil? (4 kali)',
    'Pilih 1 L☉, lalu ubah jarak dari 10 pc ke 100 pc. Berapa magnitudo semunya bertambah? (5, dari 4,74 menjadi 9,74)',
    'Cari jarak terjauh saat bintang 1 L☉ masih bermagnitudo tidak lebih dari 6. (17 pc)',
    'Atur 25 L☉ pada 3 pc. Berapa magnitudo dan waktu tempuh cahayanya? (−1,37 dan 9,785 tahun)',
    'Buktikan bahwa bintang 10.000 L☉ pada 1.000 pc tampak seterang bintang 1 L☉ pada 10 pc.',
    'Pada jarak berapa paralaksnya 0,05″? (20 pc)',
  ],
};

const manifest: ModuleManifest = {
  id: 'stars',
  title: 'Bintang dan Diagram HR: Warna, Suhu, dan Umur Bintang',
  summary: 'Lihat bagaimana suhu menentukan warna bintang, massa menentukan umur dan akhir hidupnya, dan jarak menentukan seberapa terang ia tampak.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
