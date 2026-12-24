// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-turbulence-design.md. Numbers in the lessons match the screen.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/thread'),
  sliders: [
    choice('thing', 'Yang diamati', [['pipe', 'Tinta di pipa'], ['tap', 'Air keran'], ['smoke', 'Asap dupa']]),
    choice('fluid', 'Isi pipa', [['water', 'Air'], ['oil', 'Minyak zaitun']]),
    range('speed', 'Laju di pipa', 'cm/s', 2, 40, 1, 8),
    range('tap', 'Aliran keran', 'liter/menit', 0.5, 6, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Dua cara air mengalir',
      body: [
        'Buka keran sedikit saja. Airnya bening dan licin seperti batang kaca. Buka lebih besar, dan airnya menjadi kasar, buram, dan berisik.',
        'Airnya sama. Yang berubah adalah cara mengalirnya. Aliran yang rapi disebut laminar. Aliran yang bergolak disebut turbulen.',
      ],
    },
    {
      heading: 'Percobaan benang tinta',
      body: [
        'Pada tahun 1883 Osborne Reynolds meneliti kapan aliran di dalam pipa berubah dari teratur menjadi bergolak. Untuk melihatnya, kita bisa meneteskan tinta di tengah pipa bening, seperti pada gambar.',
        'Pada aliran pelan, tinta tetap menjadi satu benang lurus. Lapisan air meluncur berdampingan tanpa bercampur. Pada aliran cepat, benangnya meliuk, pecah, dan mewarnai seluruh pipa.',
      ],
      steps: [
        { text: 'Pipa 2 cm berisi air, tenang bila lajunya:', formula: 'di bawah sekitar 11,5 cm/s' },
        { text: 'Bergolak bila lajunya:', formula: 'sekitar 20 cm/s atau lebih' },
      ],
    },
    {
      heading: 'Di antaranya: peralihan',
      body: ['Perubahannya tidak terjadi tepat di satu angka. Di antara kedua batas itu, gumpalan yang bergolak muncul lalu lewat, bergantian dengan bagian yang tenang. Pipa yang bergetar atau ujungnya kasar bergolak lebih cepat. Pipa yang dijaga sangat hati-hati bisa tetap tenang lebih lama.'],
    },
    {
      heading: 'Kental itu menenangkan',
      body: [
        'Ganti isi pipa dengan minyak zaitun. Pada laju 40 cm/s pun tintanya tetap lurus. Kekentalan meredam setiap liukan kecil sebelum sempat membesar.',
        'Jadi ada tiga hal yang membuat aliran mudah bergolak: alirannya cepat, salurannya lebar, dan zatnya encer.',
      ],
    },
    {
      heading: 'Asap yang berubah di tengah jalan',
      body: ['Asap dupa naik lurus, lalu beberapa sentimeter di atasnya mulai meliuk dan bergolak. Udara panas itu makin cepat dan alirannya makin lebar saat naik, jadi makin mudah bergolak.'],
    },
    {
      heading: 'Bergolak tidak selalu buruk',
      body: ['Golakan mencampur dengan cepat. Mengaduk teh membuat gula cepat merata. Tanpa golakan, gula hanya menyebar pelan-pelan. Di sisi lain, golakan memboroskan tenaga pompa.'],
    },
    {
      heading: 'Tentang gambarnya',
      body: ['Liukan dan golakan di layar adalah gambaran, bukan hitungan aliran yang sebenarnya. Golakan sungguhan tidak pernah berulang sama persis. Yang dihitung dari rumus adalah batas tenang dan bergolaknya.'],
    },
  ],
  tryThis: [
    'Pada pipa berisi air, cari laju terkecil yang membuat tintanya tidak lagi lurus terus. (12 cm/s, masuk daerah peralihan)',
    'Naikkan terus sampai tintanya pecah dan menyebar. Berapa lajunya? (20 cm/s)',
    'Ganti isinya dengan minyak zaitun. Bisakah kamu membuatnya bergolak dengan penggeser yang ada? (tidak bisa)',
    'Pada air keran, berapa aliran terbesar yang masih bening dan licin? (1 liter per menit)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/profile'),
  sliders: [
    choice('chart', 'Grafik', [['speed', 'Sebaran laju'], ['friction', 'Gesekan']]),
    choice('fluid', 'Isi pipa', [['water', 'Air'], ['oil', 'Minyak zaitun']]),
    range('speed', 'Laju rata-rata', 'cm/s', 5, 200, 5, 10),
    range('diameter', 'Diameter pipa', 'mm', 10, 50, 5, 20),
  ],
  lesson: [
    {
      heading: 'Bilangan Reynolds',
      body: [
        'Kelembaman membuat gangguan pada aliran terus berlanjut, sedangkan kekentalan meredamnya. Perbandingan kedua pengaruh itu dinyatakan dengan satu angka tanpa satuan, yaitu bilangan Reynolds.',
        'ρ adalah massa jenis, v laju rata-rata, D diameter pipa, dan η kekentalan.',
      ],
      formulas: ['Re = ρ v D / η'],
      steps: [
        { text: 'Air (998 kg/m³, 0,998 × 10⁻³ Pa·s), v = 0,1 m/s, D = 0,02 m:', formula: 'Re = 998 × 0,1 × 0,02 / 0,000998 = 2.000' },
        { text: 'Minyak zaitun (913 kg/m³, 0,081 Pa·s), pipa dan laju sama:', formula: 'Re = 22,5' },
      ],
    },
    {
      heading: 'Batas yang tidak tajam',
      body: [
        'Untuk pipa bundar yang panjang, buku teknik biasanya memakai batas ini. Angkanya kesepakatan yang berguna, bukan hukum alam.',
        'Pada percobaan yang sangat hati-hati, aliran pernah dijaga tetap tenang sampai Re sekitar 100.000. Golakan baru muncul bila ada gangguan yang cukup besar.',
      ],
      formulas: ['Re &lt; 2.300: tenang (laminar)', '2.300 – 4.000: peralihan', 'Re ≥ 4.000: bergolak (turbulen)'],
    },
    {
      heading: 'Bentuk sebaran laju',
      body: [
        'Tepat di dinding, zat cair menempel dan lajunya nol. Pada aliran tenang, lajunya membentuk parabola, dan di tengah tepat dua kali laju rata-rata.',
        'Pada aliran bergolak, gumpalan fluida terus bertukar tempat dan membawa kelajuannya. Akibatnya laju di bagian tengah hampir rata, dan turun tajam di dekat dinding. Bentuknya didekati dengan hukum pangkat sepertujuh.',
      ],
      formulas: ['tenang: u = 2 v (1 − r²/R²)', 'bergolak: u ≈ u<sub>tengah</sub> (1 − r/R)<sup>1/7</sup>, v ≈ 0,817 u<sub>tengah</sub>'],
      steps: [
        { text: 'Rata-rata 10 cm/s, tenang, laju di tengah:', formula: '2 × 10 = 20 cm/s' },
        { text: 'Rata-rata 50 cm/s, bergolak, laju di tengah:', formula: '50 / 0,817 = 61,2 cm/s' },
      ],
    },
    {
      heading: 'Tekanan yang hilang',
      body: ['Gesekan memakan tekanan sepanjang pipa. Besarnya dihitung dengan rumus Darcy–Weisbach dan faktor gesekan f. Rumus f untuk aliran bergolak di sini adalah rumus Blasius untuk dinding licin, yang berlaku sampai Re sekitar 100.000.'],
      formulas: ['Δp = f (L/D) (ρ v² / 2)', 'tenang: f = 64 / Re', 'bergolak: f = 0,3164 / Re<sup>1/4</sup>'],
      steps: [
        { text: 'Air 0,1 m/s di pipa 2 cm sepanjang 10 m:', formula: 'f = 64/2.000 = 0,032, Δp = 80 Pa' },
        { text: 'Air 0,5 m/s, Re = 10.000:', formula: 'f = 0,0316, Δp = 1,97 kPa' },
        { text: 'Air 1 m/s, Re = 20.000:', formula: 'f = 0,0266, Δp = 6,64 kPa' },
      ],
    },
    {
      heading: 'Dua kali lebih cepat, berapa kali lebih berat?',
      body: ['Pada aliran tenang, tekanan yang hilang sebanding dengan laju. Pada aliran bergolak, hampir sebanding dengan kuadrat laju. Karena itu pompa bekerja jauh lebih berat pada aliran yang bergolak.'],
      steps: [
        { text: 'Tenang, dari 5 ke 10 cm/s:', formula: '40 → 80 Pa, 2 kali' },
        { text: 'Bergolak, dari 50 ke 100 cm/s:', formula: '1,97 → 6,64 kPa, 2<sup>1,75</sup> = 3,4 kali' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Pipanya licin, lurus, dan panjang. Pada pipa yang kasar, faktor gesekan aliran bergolak lebih besar. Belokan dan keran juga menambah tekanan yang hilang. Pusaran kecil pada gambar hanya gambaran.'],
    },
  ],
  tryThis: [
    'Pada setelan awal, naikkan diameter sampai alirannya masuk daerah peralihan. Berapa diameternya? (25 mm, Re = 2.500)',
    'Pilih grafik Gesekan. Di daerah peralihan, mengapa muncul dua titik? (dua rumus memberi hasil berbeda, dan tidak ada yang bisa diandalkan)',
    'Untuk air di pipa 20 mm, bandingkan tekanan yang hilang pada 50 dan 100 cm/s. Berapa kali naiknya? (sekitar 3,4 kali)',
    'Isi pipa dengan minyak zaitun, lalu pasang laju dan diameter terbesar. Berapa Re-nya, dan apakah bergolak? (1.127, tetap tenang)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/layer'),
  sliders: [
    choice('mode', 'Yang diamati', [['plate', 'Pelat datar'], ['ball', 'Bola golf'], ['pole', 'Tiang']]),
    range('wind', 'Laju udara', 'm/s', 1, 70, 1, 10),
    range('place', 'Pelat: jarak dari tepi depan', 'cm', 5, 100, 5, 50),
    choice('skin', 'Bola: permukaan', [['dimpled', 'Berlekuk'], ['smooth', 'Halus']]),
    range('pole', 'Tiang: diameter', 'mm', 5, 100, 5, 20),
  ],
  lesson: [
    {
      heading: 'Lapisan batas',
      body: [
        'Udara yang menyentuh permukaan ikut diam bersama permukaan itu. Sedikit lebih jauh, udara sudah melaju penuh. Daerah tipis di antaranya disebut lapisan batas. Tebal δ biasanya diukur sampai lajunya 99% laju udara bebas.',
        'Di luar lapisan ini, kekentalan hampir tidak berpengaruh. Di dalamnya, kekentalan justru menentukan gesekan.',
      ],
    },
    {
      heading: 'Lapisan yang tenang',
      body: ['Makin jauh dari tepi depan, makin banyak udara yang diperlambat, jadi lapisannya menebal. Blasius menghitungnya untuk pelat datar. Di sini Re dihitung dengan jarak x dari tepi depan, dan kekentalan kinematik udara ν = 1,5 × 10⁻⁵ m²/s.'],
      formulas: ['Re<sub>x</sub> = v x / ν', 'δ ≈ 5,0 x / √Re<sub>x</sub>'],
      steps: [
        { text: 'v = 10 m/s, x = 50 cm:', formula: 'Re<sub>x</sub> = 3,33 × 10⁵' },
        { text: 'Tebalnya:', formula: 'δ = 5 × 0,5 / √333.000 = 4,3 mm' },
      ],
    },
    {
      heading: 'Lapisan yang bergolak',
      body: ['Pada jarak tertentu lapisannya mulai bergolak dan menebal lebih cepat. Nilai contoh yang lazim adalah Re<sub>x</sub> = 5 × 10⁵. Permukaan yang kasar membuatnya bergolak lebih awal. Peralihannya sendiri memerlukan jarak, jadi lompatan pada grafik adalah penyederhanaan.'],
      formulas: ['δ ≈ 0,37 x / Re<sub>x</sub><sup>1/5</sup>'],
      steps: [
        { text: 'v = 10 m/s, mulai bergolak pada:', formula: 'x = 5 × 10⁵ × 1,5 × 10⁻⁵ / 10 = 75 cm' },
        { text: 'Pada x = 100 cm:', formula: 'δ = 25,3 mm' },
      ],
    },
    {
      heading: 'Udara yang lepas dari permukaan',
      body: [
        'Di bagian belakang bola, udara bergerak ke daerah bertekanan lebih tinggi. Udara di lapisan batas sudah lambat, sehingga kehabisan dorongan dan lepas dari permukaan. Di belakangnya terbentuk daerah golakan yang tekanannya rendah, dan bola seperti ditarik ke belakang.',
        'Pada bola halus dengan lapisan tenang, udara lepas sekitar 82° dari depan, bahkan sebelum titik terlebar bola.',
      ],
    },
    {
      heading: 'Mengapa bola golf berlekuk?',
      body: [
        'Lekukan membuat lapisan batasnya bergolak lebih awal. Golakan membawa udara cepat dari luar ke dekat permukaan, sehingga udaranya bisa menempel lebih jauh ke belakang. Daerah golakan di belakang bola menyempit dan hambatannya turun.',
        'Gesekan di permukaannya sedikit bertambah, tetapi untuk bola penghematan dari daerah golakan yang menyempit jauh lebih besar. Penurunannya bisa sampai sekitar setengah.',
      ],
      formulas: ['F = ½ ρ v² C<sub>d</sub> A'],
      steps: [
        { text: 'Bola 42,7 mm pada 60 m/s, Re = 1,71 × 10⁵, halus:', formula: 'C<sub>d</sub> = 0,47, F = 1,45 N' },
        { text: 'Berlekuk:', formula: 'C<sub>d</sub> = 0,25, F = 0,77 N' },
      ],
    },
    {
      heading: 'Pusaran yang bergantian',
      body: [
        'Di belakang tiang, pusaran lepas bergantian dari sisi kiri dan kanan. Barisan ini disebut jalan pusaran Kármán. Setiap pusaran mendorong tiang ke samping, sehingga kabel dan kawat bisa berdengung ditiup angin.',
        'Irama pusarannya dinyatakan dengan bilangan Strouhal, St. Untuk tiang bundar nilainya sekitar 0,2 pada Re antara 200 dan 100.000.',
      ],
      formulas: ['f = St v / d'],
      steps: [
        { text: 'Tiang 20 mm, angin 10 m/s:', formula: 'f = 0,2 × 10 / 0,02 = 100 Hz' },
        { text: 'Kawat 5 mm, angin 10 m/s:', formula: 'f = 400 Hz' },
      ],
    },
    {
      heading: 'Dari pusaran besar ke panas',
      body: [
        'Golakan berisi pusaran berbagai ukuran. Pusaran besar mengambil energi dari aliran, lalu pecah menjadi pusaran yang lebih kecil, dan seterusnya. Lewis Fry Richardson menggagas gambaran berantai ini pada tahun 1922.',
        'Pada ukuran yang cukup kecil, kekentalan menang dan energi geraknya berubah menjadi panas. Kolmogorov merumuskan ukuran terkecil itu pada tahun 1941. ε adalah energi yang hilang tiap detik untuk setiap kilogram fluida.',
      ],
      formulas: ['ukuran terkecil ≈ (ν³ / ε)<sup>1/4</sup>'],
      steps: [
        { text: 'Contoh di udara dengan ε = 1 W/kg:', formula: '(3,4 × 10⁻¹⁵)<sup>1/4</sup> m ≈ 0,24 mm' },
      ],
    },
    {
      heading: 'Mengapa sulit dihitung?',
      body: [
        'Persamaan aliran fluida sudah dikenal, yaitu persamaan Navier–Stokes. Namun menghitung semua pusaran dari yang terbesar sampai yang terkecil memerlukan komputer yang sangat besar. Karena itu insinyur memakai rumus dari percobaan, seperti pada modul ini.',
        'Pusaran dan golakan di layar ini digambar supaya mirip, tidak dihitung dari persamaan itu.',
      ],
    },
  ],
  tryThis: [
    'Pada pelat datar dengan titik di 50 cm, cari laju udara terkecil yang membuat lapisan di titik itu bergolak. (15 m/s)',
    'Pada 10 m/s, geser titiknya dari 70 ke 75 cm. Berapa tebalnya sebelum dan sesudah? (5,1 mm lalu 20,1 mm)',
    'Pada bola golf 10 m/s, bandingkan bola halus dan berlekuk. Mengapa hambatannya sama? (Re terlalu kecil, lekukannya belum menolong)',
    'Pada 60 m/s, berapa persen hambatan yang dihemat lekukan? (sekitar 47%)',
    'Pada angin 5 m/s, cari diameter tiang yang pusarannya 20 Hz. (50 mm)',
  ],
};

const manifest: ModuleManifest = {
  id: 'turbulence',
  title: 'Turbulensi dan Lapisan Batas',
  summary: 'Lihat benang tinta yang lurus berubah menjadi golakan, hitung tekanan yang hilang di pipa, lalu cari tahu mengapa bola golf berlekuk.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
