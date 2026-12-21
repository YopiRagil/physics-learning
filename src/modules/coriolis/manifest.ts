import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Coriolis module manifest: a ball rolled across a turntable seen from outside and from the table, the fictitious forces on a
// bead on a rotating rod, and the Coriolis effect on the Earth (f-plane: inertial circle, Foucault pendulum, geostrophic wind).
// Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the
// wording. Formulas come from core/physics/coriolis.ts; see docs/specs/2026-12-21-coriolis-design.md. Numbers in the lessons
// match the screen. Dasar is a finite animated run (Mulai/Ulang); Menengah and Lanjut are static. No weather forecasting claims.

const rpm: Slider = { id: 'rpm', label: 'Putaran meja', kind: 'range', unit: 'rpm', min: 0, max: 30, step: 5, default: 15 };
const ballSpeed: Slider = { id: 'speed', label: 'Laju bola (v)', kind: 'range', unit: 'm/s', min: 0.5, max: 4, step: 0.5, default: 2 };
const direction: Slider = {
  id: 'direction',
  label: 'Arah putar meja (dilihat dari atas)',
  kind: 'choice',
  options: [
    { value: 'ccw', label: 'Berlawanan arah jarum jam' },
    { value: 'cw', label: 'Searah jarum jam' },
  ],
  default: 'ccw',
};
const omega: Slider = { id: 'omega', label: 'Laju sudut batang (ω)', kind: 'range', unit: 'rad/s', min: 0.5, max: 5, step: 0.5, default: 2 };
const beadSpeed: Slider = { id: 'speed', label: 'Laju manik terhadap batang (u)', kind: 'range', unit: 'm/s', min: 0, max: 4, step: 0.5, default: 1 };
const radius: Slider = { id: 'radius', label: 'Jarak manik dari sumbu (r)', kind: 'range', unit: 'm', min: 0.5, max: 2, step: 0.5, default: 1 };
const mass: Slider = { id: 'mass', label: 'Massa manik (m)', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 };
const latitude: Slider = { id: 'latitude', label: 'Lintang (φ, positif = utara)', kind: 'range', unit: '°', min: -80, max: 80, step: 10, default: 40 };
const windSpeed: Slider = { id: 'speed', label: 'Laju benda (v)', kind: 'range', unit: 'm/s', min: 5, max: 40, step: 5, default: 20 };
const duration: Slider = { id: 'duration', label: 'Lama gerak (t)', kind: 'range', unit: 'jam', min: 1, max: 24, step: 1, default: 12 };
const gradient: Slider = { id: 'gradient', label: 'Gradien tekanan', kind: 'range', unit: 'hPa per 100 km', min: 1, max: 10, step: 1, default: 2 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/carousel'),
  sliders: [rpm, ballSpeed, direction],
  lesson: [
    {
      heading: 'Satu bola, dua pengamat',
      body: [
        'Bayangkan meja putar besar yang licin dengan jari-jari 2 m. Sebuah bola diluncurkan dari pusat meja lurus ke arah tanda merah di tepi meja. Tekan Mulai dan lihat dua gambar di layar. Keduanya menunjukkan bola yang sama pada saat yang sama.',
        'Gambar kiri dilihat oleh orang yang berdiri diam di luar meja. Gambar kanan dilihat oleh orang yang duduk di atas meja dan ikut berputar bersamanya.',
      ],
    },
    {
      heading: 'Dari luar: bola bergerak lurus',
      body: [
        'Meja licin, jadi meja tidak bisa mendorong bola ke samping. Tidak ada gaya mendatar pada bola, sehingga menurut hukum Newton pertama bola bergerak lurus dengan laju tetap.',
        'Sementara itu meja terus berputar di bawah bola. Ketika bola sampai di tepi, tanda merah sudah berpindah. Bola tidak mengenai tanda merah, walaupun bola tidak pernah membelok, kecuali bila meja berputar tepat satu atau dua putaran penuh; saat itu tanda merah kembali tepat di depan bola, walau lintasan di atas meja tetap melengkung.',
      ],
    },
    {
      heading: 'Dari atas meja: lintasan melengkung',
      body: [
        'Bagi orang yang ikut berputar, mejanya terasa diam dan tanda merah selalu di tempat yang sama. Dari sudut pandang ini lintasan bola melengkung dan bola meleset dari tanda merah, kecuali bila meja berputar tepat satu atau dua putaran penuh; saat itu tanda merah kembali tepat di depan bola, walau lintasan di atas meja tetap melengkung.',
        'Bila meja berputar berlawanan arah jarum jam (dilihat dari atas), bola tampak membelok ke kanan dari arah geraknya. Bila meja berputar searah jarum jam, bola tampak membelok ke kiri. Belokan ini bukan karena ada yang mendorong bola, tetapi karena pengamatnya ikut berputar. Belokan semacam ini disebut efek Coriolis.',
      ],
    },
    {
      heading: 'Menghitung berapa jauh meja berputar',
      body: [
        'Bola menempuh jari-jari meja R dengan laju v, jadi waktu sampai tepi t = R/v. Putaran meja dinyatakan dalam rpm (putaran per menit) dan diubah menjadi laju sudut ω dalam radian per sekon. Selama waktu t, meja berputar sebesar sudut ωt, dan tepi meja bergeser sepanjang busur R ω t.',
      ],
      formulas: ['t = R / v', 'ω = 2π × rpm / 60', 'sudut putar meja = ω t,  busur tepi = R ω t'],
      steps: [
        { text: 'Pengaturan awal, 15 rpm dan v = 2,0 m/s:', formula: 't = 2 / 2,0 = 1,000 s,  ω = 2π × 15 / 60 = 1,571 rad/s' },
        { text: 'Sudut putar meja dan busur tepi:', formula: 'ω t = 1,571 × 1,000 = 1,571 rad = 90°,  busur = 2 × 1,571 × 1,000 = 3,142 m' },
        { text: 'Di kerangka meja, bola tiba di titik (0; −2) m, seperempat putaran dari tanda merah. Panjang lintasan melengkung yang terlihat di atas meja 2,647 m, sedangkan dari luar bola hanya menempuh 2,000 m.' },
        { text: '10 rpm dan v = 1,0 m/s:', formula: 't = 2,000 s,  ω t = 120°,  titik tiba (−1; −1,732) m,  busur 4,189 m,  lintasan di meja 3,030 m' },
        { text: '5 rpm dan v = 4,0 m/s: t = 0,500 s, meja hanya berputar 15°, busur 0,5236 m, dan lintasan di meja 2,023 m, hampir lurus.' },
        { text: '30 rpm dan v = 0,5 m/s: t = 4,000 s, meja berputar 720° (dua putaran penuh), dan lintasan di meja menjadi spiral sepanjang 12,86 m dan bola tiba tepat di tanda merah.' },
      ],
    },
    {
      heading: 'Kapan belokannya besar?',
      body: [
        'Belokan makin besar bila meja berputar lebih cepat atau bola bergerak lebih lambat, karena meja sempat berputar lebih jauh sebelum bola sampai di tepi. Pada 0 rpm meja tidak berputar, jadi kedua pengamat melihat lintasan lurus yang sama sepanjang 2 m.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Meja dianggap licin sempurna dan bola dianggap titik yang meluncur tanpa gesekan (bola meluncur, tidak menggelinding), jadi meja tidak menyeret bola. Bila geraknya terlalu cepat, waktu pada layar diperlambat dan layar menyebutkan berapa kali.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (15 rpm, v = 2,0 m/s), tekan Mulai. Berapa lama bola sampai di tepi dan berapa derajat meja berputar?',
    'Ganti arah putar menjadi searah jarum jam. Ke mana bola tampak membelok di atas meja sekarang?',
    'Atur 10 rpm dan v = 1,0 m/s. Di titik mana bola tiba di kerangka meja, dan berapa panjang lintasannya di atas meja?',
    'Atur 0 rpm. Apakah kedua gambar menunjukkan lintasan yang sama? Mengapa?',
    'Atur 30 rpm dan v = 0,5 m/s. Berapa putaran meja selama bola meluncur, dan seperti apa lintasannya di atas meja?',
    'Dari gambar kiri, apakah ada gaya yang membelokkan bola? Jelaskan mengapa pada pengaturan awal bola tetap meleset dari tanda merah.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/forces'),
  sliders: [omega, beadSpeed, radius, mass],
  lesson: [
    {
      heading: 'Kerangka berputar dan gaya semu',
      body: [
        'Hukum Newton berlaku apa adanya hanya di kerangka acuan yang tidak dipercepat (kerangka inersia). Kerangka yang berputar selalu dipercepat, karena setiap titiknya bergerak melingkar.',
        'Supaya kita tetap bisa memakai F = m a di kerangka yang berputar, kita menambahkan gaya semu. Gaya semu tidak berasal dari benda lain: tidak ada tarikan tali, dorongan, atau tarikan gravitasi yang menyebabkannya. Gaya ini muncul karena kita memilih ikut berputar. Untuk kerangka yang berputar dengan laju sudut tetap ω, ada dua gaya semu.',
      ],
      formulas: ['F<sub>sentrifugal</sub> = m ω² r  (ke luar, menjauhi sumbu)', 'F<sub>Coriolis</sub> = 2 m ω u  (tegak lurus u)'],
    },
    {
      heading: 'Gaya sentrifugal dan gaya Coriolis',
      body: [
        'Gaya sentrifugal bekerja pada setiap benda di kerangka berputar, juga yang diam, dan arahnya menjauhi sumbu putar. Besarnya bertambah dengan jarak r dari sumbu.',
        'Gaya Coriolis hanya bekerja pada benda yang bergerak terhadap kerangka berputar, dengan laju u. Arahnya tegak lurus arah gerak: ke kanan arah gerak bila kerangka berputar berlawanan arah jarum jam, dan ke kiri bila searah jarum jam. Benda yang diam di kerangka berputar (u = 0) tidak mengalami gaya Coriolis sama sekali. Gaya inilah, bersama gaya sentrifugal, yang di tingkat Dasar membuat bola tampak membelok di atas meja putar.',
      ],
    },
    {
      heading: 'Manik pada batang yang berputar',
      body: [
        'Di layar, batang licin berputar berlawanan arah jarum jam dengan laju sudut tetap ω. Sebuah manik bermassa m berada pada jarak r dari sumbu dan bergerak keluar sepanjang batang dengan laju tetap u. Laju u dijaga tetap oleh tali di sepanjang batang yang diulur dengan laju tetap u. Batang licin, jadi batang hanya bisa mendorong manik tegak lurus batang.',
        'Dilihat oleh pengamat yang ikut berputar bersama batang, manik hanya bergerak lurus di sepanjang batang dengan laju tetap, jadi gaya totalnya nol. Tegangan tali T mengimbangi gaya sentrifugal, dan gaya normal batang N mengimbangi gaya Coriolis.',
      ],
      formulas: ['T = F<sub>sentrifugal</sub> = m ω² r', 'N = F<sub>Coriolis</sub> = 2 m ω u'],
      steps: [
        { text: 'Pengaturan awal, m = 0,5 kg, ω = 2,0 rad/s, r = 1,0 m, u = 1,0 m/s:', formula: 'F<sub>sentrifugal</sub> = 0,5 × 2,0² × 1,0 = 2,000 N,  F<sub>Coriolis</sub> = 2 × 0,5 × 2,0 × 1,0 = 2,000 N' },
        { text: 'm = 1,0 kg, ω = 3,0 rad/s, r = 2,0 m, u = 2,0 m/s:', formula: 'F<sub>sentrifugal</sub> = 18,00 N,  F<sub>Coriolis</sub> = N = 12,00 N' },
        { text: 'm = 2,0 kg, ω = 5,0 rad/s, r = 2,0 m, u = 2,0 m/s:', formula: 'F<sub>sentrifugal</sub> = 100,0 N,  F<sub>Coriolis</sub> = N = 40,00 N' },
        { text: 'Gaya sentrifugal sebanding ω², sedangkan gaya Coriolis sebanding ω. Melipatduakan ω membuat gaya sentrifugal empat kali lipat, tetapi gaya Coriolis hanya dua kali lipat.' },
      ],
    },
    {
      heading: 'Manik yang diam terhadap batang',
      body: [
        'Atur u = 0. Manik ikut berputar bersama batang tetapi tidak bergeser di sepanjang batang. Gaya Coriolis nol, jadi batang tidak perlu mendorong ke samping (N = 0). Yang tersisa hanya gaya sentrifugal, yang diimbangi tegangan tali.',
      ],
      steps: [{ text: 'm = 0,1 kg, ω = 0,5 rad/s, r = 0,5 m, u = 0:', formula: 'F<sub>sentrifugal</sub> = 0,1 × 0,5² × 0,5 = 0,01250 N,  F<sub>Coriolis</sub> = 0 N' }],
    },
    {
      heading: 'Fisika yang sama dari luar',
      body: [
        'Sekarang lihat manik yang sama dari luar, dari kerangka diam. Di kerangka ini tidak ada gaya semu; yang bekerja hanya gaya nyata T dan N. Manik bergerak melingkar sambil menjauh dari sumbu, jadi percepatannya punya dua bagian.',
        'Bagian ke pusat ω² r adalah percepatan sentripetal gerak melingkar, dan diberikan oleh tegangan tali T. Bagian menyinggung 2 ω u muncul karena manik makin jauh dari sumbu sehingga laju kelilingnya ω r terus bertambah, dan juga karena arah gerak keluarnya ikut berputar. Bagian ini diberikan oleh gaya normal batang N.',
      ],
      formulas: ['a<sub>pusat</sub> = ω² r,  T = m a<sub>pusat</sub>', 'a<sub>singgung</sub> = 2 ω u,  N = m a<sub>singgung</sub>'],
      steps: [
        { text: 'Pengaturan awal:', formula: 'a<sub>pusat</sub> = 2,0² × 1,0 = 4,000 m/s²,  T = 0,5 × 4,000 = 2,000 N' },
        { text: 'Dan:', formula: 'a<sub>singgung</sub> = 2 × 2,0 × 1,0 = 4,000 m/s²,  N = 0,5 × 4,000 = 2,000 N' },
        { text: 'Angka T dan N sama di kedua kerangka. Gaya nyata tidak bergantung pada pengamat; yang berbeda hanya cara kita menjelaskannya. Dari dalam kerangka berputar, T dan N "mengimbangi gaya semu"; dari luar, T dan N "memberi percepatan".' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Batang licin, laju sudut ω tetap, dan tali menjaga laju u tetap pada saat yang digambar. Tanpa tali, gaya sentrifugal tidak diimbangi dan manik akan meluncur keluar makin cepat. Gaya gravitasi tegak lurus bidang gambar dan tidak digambar. Gaya berat diimbangi dorongan tegak batang; N di layar hanya bagian mendatar. Panjang panah gaya sebanding besarnya, dengan panjang paling kecil supaya gaya kecil tetap terlihat.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (m = 0,5 kg, ω = 2,0 rad/s, r = 1,0 m, u = 1,0 m/s), berapa gaya sentrifugal dan gaya Coriolis?',
    'Atur u = 0. Gaya mana yang hilang, dan berapa gaya normal batang?',
    'Gandakan ω dari 2,0 menjadi 4,0 rad/s pada pengaturan awal. Berapa kali gaya sentrifugal dan gaya Coriolis berubah?',
    'Atur m = 1,0 kg, ω = 3,0 rad/s, r = 2,0 m, u = 2,0 m/s. Berapa F sentrifugal, F Coriolis, dan N?',
    'Ubah r tanpa mengubah yang lain. Gaya mana yang berubah dan gaya mana yang tetap? Mengapa?',
    'Dari kerangka diam, gaya apa yang memberi manik percepatan ke pusat, dan gaya apa yang memberi percepatan menyinggung?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/earth'),
  sliders: [latitude, windSpeed, duration, gradient],
  lesson: [
    {
      heading: 'Bumi adalah kerangka yang berputar',
      body: [
        'Bumi berputar terhadap bintang-bintang dengan laju sudut Ω = 7,2921159 × 10⁻⁵ rad/s, satu putaran dalam satu hari sideris (86.164,0905 s, sekitar 23 jam 56 menit). Kita ikut berputar bersama Bumi, jadi benda yang bergerak di permukaan Bumi mengalami gaya Coriolis.',
        'Untuk gerak mendatar, yang penting hanya bagian putaran Bumi yang tegak lurus permukaan setempat. Bagian itu bergantung pada lintang φ dan dinyatakan oleh parameter Coriolis f. Di belahan utara f positif, di belahan selatan negatif, dan di ekuator nol.',
      ],
      formulas: ['f = 2 Ω sin φ', 'percepatan Coriolis mendatar = f v  (tegak lurus v)'],
      steps: [
        { text: 'Lintang 10°, 30°, 45°, 60°, dan 80°:', formula: 'f = 2,533 × 10<sup>−5</sup>; 7,292 × 10<sup>−5</sup>; 1,031 × 10<sup>−4</sup>; 1,263 × 10<sup>−4</sup>; 1,436 × 10<sup>−4</sup> s<sup>−1</sup>' },
        { text: 'Pengaturan awal, 40° LU:', formula: 'f = 2 × 7,2921159 × 10<sup>−5</sup> × sin 40° = 9,375 × 10<sup>−5</sup> s<sup>−1</sup>' },
      ],
    },
    {
      heading: 'Ke kanan di utara, ke kiri di selatan',
      body: [
        'Dilihat dari atas kutub utara, Bumi berputar berlawanan arah jarum jam; dilihat dari atas kutub selatan, searah jarum jam. Seperti pada meja putar, benda yang bergerak di belahan utara membelok ke kanan arah geraknya, dan di belahan selatan ke kiri. Di ekuator f = 0, jadi tidak ada belokan mendatar.',
      ],
    },
    {
      heading: 'Lingkaran inersia',
      body: [
        'Model di layar disebut bidang-f: daerah kecil di sekitar satu lintang dianggap datar dan f dianggap tetap. Benda yang bergerak bebas dengan laju v, tanpa gesekan dan tanpa gaya tekanan, hanya dibelokkan oleh gaya Coriolis. Gaya ini selalu tegak lurus gerak, jadi lajunya tetap dan lintasannya lingkaran, yang disebut lingkaran inersia.',
        'Benda di layar mulai bergerak ke timur. Posisinya setelah waktu t, dengan x ke timur dan y ke utara, diberikan oleh rumus di bawah.',
      ],
      formulas: ['R = v / |f|,  T = 2π / |f|', 'x = (v/f) sin(f t),  y = −(v/f)(1 − cos(f t))'],
      steps: [
        { text: 'Pengaturan awal, 40° LU, v = 20 m/s, t = 12 jam:', formula: 'R = 20 / 9,375 × 10<sup>−5</sup> = 213,3 km,  T = 18,62 jam' },
        { text: 'Posisi setelah 12 jam:', formula: 'x = −168,2 km,  y = −344,6 km' },
        { text: '45° LU, v = 10 m/s, 12 jam:', formula: 'R = 96,97 km,  T = 16,92 jam,  posisi (−93,78; −121,6) km' },
        { text: 'Pada 45° LS dengan pengaturan yang sama, posisinya (−93,78; 121,6) km: lingkarannya dicerminkan karena benda membelok ke kiri.' },
        { text: 'Pada 80° LU, v = 5 m/s, dan 24 jam, R = 34,81 km dan T = 12,15 jam, jadi benda hampir dua kali mengelilingi lingkaran dan berada di (−5,444; −0,4283) km, dekat titik mulai.' },
        { text: 'Di ekuator f = 0: R dan T tak terhingga, dan benda bergerak lurus.' },
      ],
    },
    {
      heading: 'Pendulum Foucault',
      body: [
        'Bidang ayun pendulum yang sangat panjang perlahan berputar terhadap lantai, karena Bumi berputar di bawahnya. Di kutub, bidang ayun berputar satu kali dalam satu hari sideris. Di lintang lain hanya bagian sin φ dari putaran Bumi yang berpengaruh, jadi periodenya lebih panjang. Di ekuator bidang ayun tidak berputar sama sekali.',
      ],
      formulas: ['T<sub>Foucault</sub> = hari sideris / |sin φ|'],
      steps: [
        { text: 'Lintang 10°, 30°, 45°, 60°, dan 80°:', formula: 'T<sub>Foucault</sub> = 137,8; 47,87; 33,85; 27,64; 24,30 jam' },
        { text: 'Pada lintang Paris, 48,85°, periodenya 31,79 jam. Pengaturan awal 40° memberi 37,24 jam.' },
      ],
    },
    {
      heading: 'Angin geostrofik',
      body: [
        'Udara terdorong dari tekanan tinggi ke tekanan rendah oleh gradien tekanan. Begitu udara bergerak, gaya Coriolis membelokkannya. Jauh dari permukaan tanah, angin sering mendekati keadaan seimbang: gaya gradien tekanan diimbangi gaya Coriolis, dan angin bertiup sejajar garis tekanan sama (isobar), bukan langsung dari tekanan tinggi ke rendah. Angin dalam keadaan seimbang ini disebut angin geostrofik.',
        'Gradien tekanan di slider ditulis dalam hPa per 100 km; 1 hPa per 100 km sama dengan 0,001 Pa/m. Massa jenis udara ρ = 1,225 kg/m³, nilai atmosfer standar di permukaan laut.',
      ],
      formulas: ['v<sub>g</sub> = |∇p| / (ρ |f|)'],
      steps: [
        { text: 'Pengaturan awal, 2 hPa per 100 km di 40° LU:', formula: 'v<sub>g</sub> = 0,002 / (1,225 × 9,375 × 10<sup>−5</sup>) = 17,42 m/s' },
        { text: 'Dengan gradien yang sama pada 10°, 30°, 45°, 60°, dan 80°:', formula: 'v<sub>g</sub> = 64,47; 22,39; 15,83; 12,93; 11,37 m/s' },
        { text: 'Makin dekat ke ekuator, f makin kecil sehingga laju angin geostrofik menurut rumus makin besar. Di bawah sekitar 15° keseimbangan geostrofik kurang baik, dan di ekuator rumus ini tidak berlaku.' },
      ],
    },
    {
      heading: 'Batas model bidang-f',
      body: [
        'Model bidang-f memakai satu nilai f. Itu cukup baik untuk jarak sampai beberapa ratus kilometer. Bila benda menempuh lebih dari 1000 km, f berubah dengan lintang dan layar memberi peringatan: lintasannya hanya ilustrasi.',
        'Lingkaran inersia murni adalah gerak ideal tanpa gaya tekanan dan gesekan. Angin dan arus laut nyata hampir selalu dipengaruhi gaya tekanan dan gesekan juga. Angka angin geostrofik bergantung pada gradien tekanan yang dipilih dan bukan prakiraan cuaca.',
        'Dalam keadaan sehari-hari, arah putaran air yang mengalir keluar dari bak mandi atau wastafel tidak ditentukan oleh gaya Coriolis, karena pada skala sekecil itu pengaruhnya terlalu kecil dibanding gerak air yang sudah ada.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Ω, hari sideris, dan massa jenis udara adalah nilai buku teks yang dibulatkan. Gaya sentrifugal Bumi dianggap sudah termasuk dalam g dan tidak dibahas di sini. Peta di layar diskalakan supaya lintasan muat, jadi skalanya berubah ketika slider digeser; bacalah batang skala di pojok kiri bawah.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (40° LU, 20 m/s, 12 jam), berapa jari-jari dan periode lingkaran inersia? Ke arah mana benda membelok?',
    'Ganti lintang ke 40° LS. Apa yang berubah pada lintasan, dan apa yang tetap?',
    'Atur lintang 0°. Apa yang terjadi pada lintasan, jari-jari, dan periode Foucault?',
    'Atur 45° LU, v = 10 m/s, 12 jam. Di mana benda berada setelah 12 jam?',
    'Bandingkan periode pendulum Foucault pada 10° dan 80°. Mengapa sangat berbeda?',
    'Atur v = 40 m/s dan t = 24 jam. Peringatan apa yang muncul, dan mengapa?',
    'Pada 40° LU, naikkan gradien tekanan dari 2 ke 4 hPa per 100 km. Berapa kali laju angin geostrofik berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'coriolis',
  title: 'Gaya Coriolis dan Kerangka Berputar: Gaya Semu pada Meja Putar dan Bumi',
  summary:
    'Luncurkan bola di meja putar, atur gaya pada manik di batang yang berputar, dan pilih lintang di Bumi untuk melihat gaya sentrifugal, gaya Coriolis, lingkaran inersia, pendulum Foucault, dan angin geostrofik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
