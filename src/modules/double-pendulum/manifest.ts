import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-double-pendulum-design.md.

const angle = (id: string, label: string, min: number, max: number, step: number, value: number): Slider => ({
  id,
  label,
  kind: 'range',
  unit: '°',
  min,
  max,
  step,
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/single'),
  sliders: [
    angle('theta1', 'Sudut awal batang atas (θ₁)', -180, 180, 5, 120),
    angle('theta2', 'Sudut awal batang bawah (θ₂)', -180, 180, 5, -10),
  ],
  lesson: [
    {
      heading: 'Bandul di bawah bandul',
      body: [
        'Bandul ganda adalah bandul yang digantungkan pada bandul lain. Di sini kedua bandul bermassa 1 kg dan kedua batang sepanjang 1 m.',
        'Bandul atas menarik bandul bawah, dan bandul bawah menarik balik bandul atas. Karena saling memengaruhi, geraknya bisa jauh lebih rumit daripada ayunan bandul biasa.',
        'Tekan Mulai untuk melepas bandul dari keadaan diam. Garis jingga adalah jejak bandul bawah. Gerak diputar selama 30 detik.',
      ],
    },
    {
      heading: 'Aturannya pasti, geraknya tampak acak',
      body: [
        'Gerak bandul ganda sepenuhnya diatur oleh hukum Newton. Tidak ada unsur untung-untungan: keadaan awal yang sama persis menghasilkan gerak yang sama.',
        'Namun pada sudut yang cukup besar, keadaan awal yang sedikit berbeda dapat menghasilkan gerak yang sangat berbeda setelah beberapa detik. Sifat ini disebut kekacauan (chaos).',
        'Pada sudut kecil bandul ganda justru bergerak teratur. Jadi sistem yang sama bisa teratur atau kacau, bergantung pada keadaan awalnya.',
      ],
    },
    {
      heading: 'Menentukan letak bandul bawah',
      body: [
        'Kedua sudut diukur dari arah tegak ke bawah, dan bernilai positif jika batang miring ke kanan. Letak bandul bawah diperoleh dengan menjumlahkan sumbangan kedua batang.',
      ],
      formulas: [
        'x = l<sub>1</sub> sin θ<sub>1</sub> + l<sub>2</sub> sin θ<sub>2</sub> (ke kanan)',
        'y = l<sub>1</sub> cos θ<sub>1</sub> + l<sub>2</sub> cos θ<sub>2</sub> (ke bawah)',
      ],
      steps: [
        { text: 'Untuk setelan awal θ₁ = 120° dan θ₂ = −10°, hitung letak mendatar.', formula: 'x = 1 × 0,866 + 1 × (−0,174) = 0,69 m' },
        { text: 'Lalu hitung letak tegak.', formula: 'y = 1 × (−0,5) + 1 × 0,985 = 0,48 m' },
        { text: 'Jadi bandul bawah mulai dari 0,69 m di kanan poros dan 0,48 m di bawah poros. Cocokkan dengan angka di bawah panggung sebelum menekan Mulai.' },
      ],
    },
  ],
  tryThis: [
    'Atur θ₁ = 90° dan θ₂ = 0° tanpa menekan Mulai. Di mana bandul bawah? (1,00 m di kanan poros dan 1,00 m di bawahnya.)',
    'Atur kedua sudut 10° lalu tekan Mulai. Berapa kali batang bawah melewati arah tegak ke atas? (0 kali; bandul hanya berayun teratur.)',
    'Jalankan θ₁ = 120°, θ₂ = −10° dua kali. Catat letak bandul bawah di akhir (30 s) untuk tiap percobaan. Apakah sama? (Ya. Aturan dan keadaan awalnya sama, jadi geraknya sama.)',
    'Sekarang ubah θ₁ menjadi 125°, dengan θ₂ tetap −10°. Catat lagi letak bandul bawah di akhir (30 s), lalu bandingkan dengan catatan untuk 120°. (Letak akhirnya jauh berbeda, padahal sudut awalnya hanya berbeda 5°.)',
    'Jalankan θ₁ = −120°, θ₂ = 10°. Apa hubungannya dengan setelan awal? (Geraknya menjadi bayangan cermin kiri-kanan.)',
    'Atur kedua sudut 180°. Mengapa bandul diam? Coba lagi dengan θ₁ = 175°. (Pada 180° bandul setimbang labil; digeser sedikit saja, bandul jatuh.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/twins'),
  sliders: [
    angle('theta1', 'Sudut awal batang atas (θ₁)', 10, 170, 10, 120),
    {
      id: 'delta',
      label: 'Beda sudut awal (δ)',
      kind: 'choice',
      options: [
        { value: '0.001', label: '0,001°' },
        { value: '0.01', label: '0,01°' },
        { value: '0.1', label: '0,1°' },
        { value: '1', label: '1°' },
      ],
      default: '0.01',
    },
  ],
  lesson: [
    {
      heading: 'Dua bandul yang hampir kembar',
      body: [
        'Bandul A dan B sama persis, kecuali sudut awal θ₁ bandul B lebih besar sebesar δ. Sudut awal θ₂ keduanya −10°. Keduanya bergerak sendiri-sendiri dan tidak saling menyentuh.',
        'Mula-mula keduanya tampak berimpit. Pada sudut awal yang besar, jaraknya kemudian membesar dengan cepat sampai keduanya bergerak dengan cara yang sama sekali berbeda.',
      ],
    },
    {
      heading: 'Peka terhadap keadaan awal',
      body: [
        'Pada gerak kacau, selisih kecil rata-rata tumbuh secara eksponensial: dalam selang waktu yang sama, selisih itu berlipat dengan faktor yang kira-kira sama. Laju pertumbuhannya dinyatakan dengan λ, yang disebut eksponen Lyapunov.',
        'Pertumbuhan eksponensial hanya berlaku selama selisihnya masih kecil. Jarak kedua bandul bawah tidak mungkin melebihi 4 m karena setiap bandul hanya menjangkau 2 m dari poros.',
      ],
      formulas: ['d(t) ≈ d<sub>0</sub> e<sup>λt</sup>'],
    },
    {
      heading: 'Mengapa ramalan jangka panjang gagal',
      body: ['Contoh berikut memakai θ₁ = 120°. Kita mencatat kapan jarak kedua bandul bawah pertama kali melebihi 0,5 m.'],
      steps: [
        { text: 'Beda awal 1°.', formula: 't = 4,32 s' },
        { text: 'Beda awal 0,1°.', formula: 't = 6,22 s' },
        { text: 'Beda awal 0,01°.', formula: 't = 8,56 s' },
        { text: 'Beda awal 0,001°.', formula: 't = 11,42 s' },
        { text: 'Beda awal diperkecil 1.000 kali, tetapi waktunya hanya bertambah sedikit.', formula: '11,42 − 4,32 = 7,10 s' },
        { text: 'Dari sini λ untuk contoh ini dapat diperkirakan.', formula: 'λ ≈ ln 1.000 / 7,10 ≈ 0,97 per sekon' },
        { text: 'Jadi mengukur keadaan awal dengan jauh lebih teliti hanya memperpanjang ramalan beberapa detik. Karena pengukuran tidak pernah sempurna, gerak jangka panjangnya tidak dapat diramalkan.' },
      ],
    },
    {
      heading: 'Tidak semua sudut awal kacau',
      body: [
        'Pada sudut awal kecil, selisih kedua bandul tetap kecil selama 30 detik. Geraknya teratur sehingga dapat diramalkan jauh lebih lama.',
        'Kepekaan yang sama juga berlaku pada perhitungan komputer. Galat kecil dari langkah hitung dan pembulatan angka ikut tumbuh, sehingga bagian akhir gerak kacau di layar adalah contoh, bukan ramalan untuk bandul nyata.',
      ],
    },
  ],
  tryThis: [
    'Untuk θ₁ = 120°, jalankan δ = 1° lalu δ = 0,1°. Berapa lama tambahan waktunya sampai jarak melebihi 0,5 m? (Dari 4,32 s menjadi 6,22 s, bertambah 1,90 s.)',
    'Atur θ₁ = 10° dan δ = 1°. Berapa jarak terbesar dalam 30 s? (0,064 m, jadi batas 0,5 m tidak pernah terlampaui.)',
    'Atur θ₁ = 90°, lalu bandingkan δ = 1° dan δ = 0,1°. (Untuk 1° batas terlampaui pada 13,40 s; untuk 0,1° jarak terbesarnya 0,494 m, sedikit di bawah batas.)',
    'Atur θ₁ = 170° dan δ = 0,001°. Kapan jarak melebihi 0,5 m? (9,80 s, padahal beda awalnya hanya seperseribu derajat.)',
    'Pada θ₁ = 120° dan δ = 0,01°, mengapa garis pada grafik tampak datar lama sekali lalu tiba-tiba naik? (Selisih yang berlipat terus-menerus baru terlihat setelah cukup besar.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/energy'),
  sliders: [
    {
      id: 'start',
      label: 'Sudut awal (θ₁, θ₂)',
      kind: 'choice',
      options: [
        { value: 'kecil', label: 'Kecil (10°, 10°)' },
        { value: 'sedang', label: 'Sedang (60°, 60°)' },
        { value: 'besar', label: 'Besar (120°, −10°)' },
      ],
      default: 'besar',
    },
    {
      id: 'mass',
      label: 'Rasio massa (m₂/m₁)',
      kind: 'choice',
      options: [
        { value: '0.2', label: '0,2' },
        { value: '1', label: '1' },
        { value: '3', label: '3' },
      ],
      default: '1',
    },
    {
      id: 'length',
      label: 'Rasio panjang (l₂/l₁)',
      kind: 'choice',
      options: [
        { value: '0.5', label: '0,5' },
        { value: '1', label: '1' },
        { value: '1.5', label: '1,5' },
      ],
      default: '1',
    },
  ],
  lesson: [
    {
      heading: 'Kacau, tetapi energinya tetap',
      body: [
        'Tanpa gesekan, energi mekanik total bandul ganda tetap, baik geraknya teratur maupun kacau. Yang berubah hanya pembagiannya antara energi kinetik (EK) dan energi potensial (EP).',
        'Di halaman ini EP diukur dari posisi terendah, yaitu saat kedua batang lurus ke bawah. Massa m₁ = 1 kg dan panjang l₁ = 1 m tetap; tombol pilihan mengubah m₂ dan l₂.',
      ],
      formulas: [
        'EP = (m<sub>1</sub> + m<sub>2</sub>) g l<sub>1</sub> (1 − cos θ<sub>1</sub>) + m<sub>2</sub> g l<sub>2</sub> (1 − cos θ<sub>2</sub>)',
        'EK = ½ m<sub>1</sub> l<sub>1</sub>² ω<sub>1</sub>² + ½ m<sub>2</sub> [l<sub>1</sub>² ω<sub>1</sub>² + l<sub>2</sub>² ω<sub>2</sub>² + 2 l<sub>1</sub> l<sub>2</sub> ω<sub>1</sub> ω<sub>2</sub> cos(θ<sub>1</sub> − θ<sub>2</sub>)]',
      ],
      steps: [
        { text: 'Pada setelan awal (120°, −10°), bandul dilepas dari keadaan diam, jadi EK = 0 dan E = EP. Hitung bagian batang atas.', formula: '2 × 9,80665 × 1 × (1 + 0,5) = 29,42 J' },
        { text: 'Hitung bagian batang bawah.', formula: '1 × 9,80665 × 1 × (1 − 0,9848) = 0,15 J' },
        { text: 'Jumlahnya adalah energi total sepanjang gerak.', formula: 'E = 29,42 + 0,15 = 29,57 J' },
      ],
    },
    {
      heading: 'Energi membatasi gerak',
      body: [
        'Agar batang bawah dapat melewati arah tegak ke atas, energi total harus cukup. Kebutuhan paling kecil terjadi saat batang atas lurus ke bawah.',
      ],
      formulas: ['E<sub>min</sub> = 2 m<sub>2</sub> g l<sub>2</sub>'],
      steps: [
        { text: 'Untuk m₂ = 1 kg dan l₂ = 1 m.', formula: 'E<sub>min</sub> = 2 × 1 × 9,80665 × 1 = 19,61 J' },
        { text: 'Sudut awal sedang hanya memberi 14,71 J, jadi batang bawah tidak mungkin berputar penuh.' },
        { text: 'Sudut awal besar memberi 29,57 J, jadi putaran penuh mungkin terjadi. Cukup energi belum menjamin putaran itu terjadi.' },
      ],
    },
    {
      heading: 'Sudut kecil: dua ayunan yang dijumlahkan',
      body: [
        'Pada sudut kecil persamaan geraknya hampir linear. Setiap gerak merupakan gabungan dua ayunan dasar yang disebut mode normal: satu lambat dengan kedua bandul searah, satu cepat dengan kedua bandul berlawanan arah.',
        'Rumus berikut berlaku untuk massa yang sama dan panjang batang yang sama.',
      ],
      formulas: ['ω² = (g / l)(2 − √2) untuk mode lambat', 'ω² = (g / l)(2 + √2) untuk mode cepat'],
      steps: [
        { text: 'Periode mode lambat untuk l = 1 m.', formula: 'T = 2π / √(9,80665 × 0,5858) = 2,62 s' },
        { text: 'Periode mode cepat untuk l = 1 m.', formula: 'T = 2π / √(9,80665 × 3,4142) = 1,09 s' },
      ],
    },
    {
      heading: 'Menguji teratur atau kacau',
      body: [
        'Baris terakhir pada panel angka membandingkan gerak ini dengan gerak kedua yang θ₁ awalnya 0,01° lebih besar. Jika jarak bandul bawah keduanya tetap kecil, geraknya teratur dalam 30 detik ini. Jika jaraknya tumbuh sampai ukuran meter, geraknya sangat peka terhadap keadaan awal, yang merupakan ciri gerak kacau.',
        'Sudut awal bukan satu-satunya penentu. Rasio massa dan panjang juga dapat mengubah gerak teratur menjadi kacau.',
        'Lintasan dihitung dengan metode Runge-Kutta orde empat berlangkah 0,001 s. Galat energi yang kecil menunjukkan perhitungannya konsisten, tetapi tidak menjamin letak bandul di akhir gerak kacau tepat.',
      ],
    },
  ],
  tryThis: [
    'Pada setelan awal, jalankan sampai selesai. Berapa energi totalnya di awal dan di akhir? (29,57 J di keduanya.)',
    'Pilih sudut kecil dengan kedua rasio 1. Berapa energi totalnya? (0,45 J, sekitar 66 kali lebih kecil daripada sudut besar.)',
    'Pilih sudut sedang dengan kedua rasio 1 dan amati baris pergeseran sampai selesai. (Tetap di bawah 0,01 m: geraknya teratur.)',
    'Tetap di sudut sedang dan rasio panjang 1, ubah rasio massa menjadi 0,2. Apa yang terjadi pada pergeseran? (Tumbuh sampai lebih dari 1 m: geraknya kini sangat peka.)',
    'Untuk sudut sedang, m₂/m₁ = 3 dan l₂/l₁ = 1, energi totalnya 34,32 J. Mungkinkah batang bawah berputar penuh? (Tidak. Perlu paling sedikit 2 × 3 × 9,80665 × 1 = 58,84 J.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'double-pendulum',
  title: 'Bandul Ganda dan Kekacauan',
  summary: 'Lepaskan bandul ganda dan lihat bagaimana aturan yang pasti menghasilkan gerak yang tidak dapat diramalkan dalam jangka panjang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
