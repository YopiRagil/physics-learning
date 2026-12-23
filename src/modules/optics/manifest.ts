import type { LevelConfig, ModuleManifest } from '@/core/types';

// Geometric optics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Refractive indices are rounded textbook values for yellow light, and cermin
// dan lensa memakai pendekatan paraksial (see docs/specs/2026-12-16-optics-design.md). All levels are static ray diagrams.
const mediumChoice = {
  id: 'medium',
  label: 'Medium (indeks bias n)',
  kind: 'choice' as const,
  options: [
    { value: 'air', label: 'Air (1,33)' },
    { value: 'kaca', label: 'Kaca (1,50)' },
    { value: 'intan', label: 'Intan (2,42)' },
  ],
  default: 'kaca',
};

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/refraction'),
  sliders: [
    mediumChoice,
    { id: 'angle', label: 'Sudut datang (θᵢ)', kind: 'range', unit: '°', min: 0, max: 80, step: 5, default: 40 },
  ],
  lesson: [
    {
      heading: 'Cahaya sebagai sinar',
      body: [
        'Dalam optik geometri cahaya digambarkan sebagai garis lurus yang disebut sinar. Sinar bergerak lurus di dalam satu medium (udara, air, kaca) dan hanya berubah arah ketika mengenai batas dua medium atau permukaan mengilap. Di batas itu sinar dapat dipantulkan, dibiaskan, atau keduanya.',
        'Semua sudut dalam optik diukur terhadap garis normal, yaitu garis yang tegak lurus permukaan di titik jatuhnya sinar, bukan terhadap permukaannya.',
      ],
    },
    {
      heading: 'Hukum pemantulan',
      body: [
        'Sinar datang, sinar pantul, dan garis normal berada pada satu bidang, dan sudut pantul sama dengan sudut datang. Hukum ini berlaku untuk semua permukaan rata yang memantulkan cahaya, dari cermin sampai permukaan air yang tenang.',
      ],
      formulas: ['θ<sub>r</sub> = θ<sub>i</sub>'],
    },
    {
      heading: 'Indeks bias',
      body: [
        'Cahaya merambat lebih lambat di dalam zat daripada di ruang hampa. Indeks bias n suatu medium adalah perbandingan kecepatan cahaya di ruang hampa (c) dengan kecepatannya di medium itu (v). Makin besar n, makin lambat cahaya, dan makin rapat medium itu secara optik.',
      ],
      formulas: ['n = c / v'],
      steps: [
        { text: 'Nilai yang dipakai di simulasi (dibulatkan, untuk cahaya kuning): udara 1,00; air 1,33; kaca biasa 1,50; intan 2,42. Nilai kaca sebenarnya bervariasi menurut jenisnya.' },
        { text: 'Contoh: kecepatan cahaya di dalam kaca dengan n = 1,50 adalah v = c / 1,50, yaitu dua pertiga kecepatannya di ruang hampa.' },
      ],
    },
    {
      heading: 'Hukum Snell tentang pembiasan',
      body: [
        'Saat sinar masuk ke medium lain, kecepatannya berubah dan arahnya membelok. Hubungan sudut datang dan sudut bias diberikan oleh hukum Snell. Bila sinar masuk ke medium yang indeks biasnya lebih besar, sinar membelok mendekati garis normal; bila masuk ke medium yang indeksnya lebih kecil, sinar menjauhi normal. Sinar yang datang tegak lurus (θ = 0°) menembus lurus tanpa membelok.',
      ],
      formulas: ['n<sub>1</sub> sin θ<sub>1</sub> = n<sub>2</sub> sin θ<sub>2</sub>'],
      steps: [
        { text: 'Contoh dari simulasi: udara (n₁ = 1,00) ke kaca (n₂ = 1,50) dengan sudut datang 40°:', formula: 'sin θ<sub>2</sub> = 1,00 · sin 40° / 1,50 = 0,6428 / 1,50 = 0,4285' },
        { text: 'Jadi θ₂ = 25,4°. Sinar membelok mendekati normal, dari 40° menjadi 25,4°.' },
        { text: 'Pada sudut datang 40° yang sama, sudut biasnya 28,9° di air dan 15,4° di intan. Makin besar n, makin kuat sinar dibelokkan.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Permukaan atas balok adalah batas udara (atas) dan medium (balok berwarna); garis putih di atasnya menandai bidang tempat ketiga sinar berada. Garis putus-putus tegak adalah normal. Sinar kuning adalah sinar datang, merah muda adalah sinar pantul, dan biru adalah sinar bias. Busur menandai ketiga sudut, dan nilainya tertulis di pojok kanan atas. Tebal dan kecerahan sinar tidak menunjukkan intensitas cahaya. Pada kenyataannya, pada sudut datang kecil sebagian besar cahaya masuk ke medium dan hanya sedikit dipantulkan; makin besar sudut datang (mendekati sejajar permukaan), makin besar bagian cahaya yang dipantulkan.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Batas dianggap rata dan halus, medium dianggap bening dan seragam, dan indeks bias satu nilai tetap untuk semua warna. Pada kenyataannya indeks bias sedikit bergantung pada warna cahaya, dan itulah yang membuat prisma menguraikan cahaya putih; hal itu tidak dibahas di sini.',
      ],
    },
  ],
  tryThis: [
    'Naikkan sudut datang dari 0° sampai 80° pada kaca. Bagaimana sudut pantul berubah, dan bagaimana sudut bias berubah?',
    'Ganti medium dari air ke kaca ke intan dengan sudut datang tetap. Medium mana yang membelokkan sinar paling kuat? Hubungkan dengan indeks bias.',
    'Setel sudut datang 0°. Ke mana arah sinar bias dan sinar pantul?',
    'Pilih sudut datang 60° pada kaca. Apakah sinar bias selalu lebih kecil sudutnya daripada sinar datang? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/critical'),
  sliders: [
    { ...mediumChoice, label: 'Medium asal sinar (indeks bias n)' },
    { id: 'angle', label: 'Sudut datang di dalam medium (θᵢ)', kind: 'range', unit: '°', min: 0, max: 85, step: 1, default: 30 },
  ],
  lesson: [
    {
      heading: 'Dari medium rapat ke udara',
      body: [
        'Pada tingkat Dasar cahaya masuk dari udara ke medium. Sekarang arahnya dibalik: sinar berasal dari dalam air, kaca, atau intan dan menuju udara. Hukum Snell tetap berlaku, tetapi karena sinar menuju medium yang indeks biasnya lebih kecil, sinar bias menjauhi garis normal.',
      ],
      formulas: ['n<sub>1</sub> sin θ<sub>1</sub> = n<sub>2</sub> sin θ<sub>2</sub>,   n<sub>1</sub> = n (medium),   n<sub>2</sub> = 1,00 (udara)'],
    },
    {
      heading: 'Sudut kritis',
      body: [
        'Karena sinar bias menjauhi normal, ada sudut datang tertentu yang membuat sudut biasnya tepat 90°: sinar bias menyusuri batas. Sudut datang itu disebut sudut kritis θc. Bila dimasukkan θ₂ = 90° (sin 90° = 1) ke hukum Snell, diperoleh sudut kritis.',
      ],
      formulas: ['n sin θ<sub>c</sub> = 1,00 · sin 90°', 'sin θ<sub>c</sub> = 1 / n,   θ<sub>c</sub> = arcsin (1 / n)'],
      steps: [
        { text: 'Dengan nilai di simulasi: air (n = 1,33) θc = 48,8°; kaca (n = 1,50) θc = 41,8°; intan (n = 2,42) θc = 24,4°.' },
        { text: 'Makin besar indeks bias, makin kecil sudut kritis, sehingga cahaya mudah terperangkap di dalam intan.' },
      ],
    },
    {
      heading: 'Pemantulan sempurna',
      body: [
        'Bila sudut datang lebih besar dari sudut kritis, persamaan Snell menuntut sin θ₂ lebih besar dari 1, yang tidak mungkin. Artinya tidak ada sinar bias: semua cahaya dipantulkan kembali ke dalam medium. Peristiwa ini disebut pemantulan sempurna (pemantulan dalam total).',
        'Syaratnya ada dua: cahaya datang dari medium dengan indeks bias lebih besar menuju yang lebih kecil, dan sudut datangnya lebih besar dari sudut kritis. Dari udara ke air, pemantulan sempurna tidak pernah terjadi.',
      ],
      steps: [
        { text: 'Contoh dari simulasi: kaca ke udara dengan θᵢ = 30° (di bawah θc = 41,8°):', formula: 'sin θ<sub>2</sub> = 1,50 · sin 30° / 1,00 = 0,75 → θ<sub>2</sub> = 48,6°' },
        { text: 'Dengan θᵢ = 42° (di atas θc): sin θ₂ = 1,50 · sin 42° = 1,004, lebih dari 1, jadi tidak ada sinar bias dan seluruh cahaya dipantulkan.' },
      ],
    },
    {
      heading: 'Pemanfaatan',
      body: [
        'Pemantulan sempurna dipakai pada serat optik: cahaya terus memantul di dalam serat kaca yang tipis dan mengikuti belokannya, sehingga data dapat dikirim jarak jauh. Prisma pada teropong dan periskop memakainya sebagai cermin yang hampir tanpa kehilangan cahaya. Kilauan intan berasal dari sudut kritisnya yang kecil bersama bentuk potongannya, sehingga cahaya yang masuk banyak dipantulkan di dalam dan keluar lewat bagian atas.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Sinar datang (kuning) berasal dari kiri bawah, di dalam medium. Garis putus-putus oranye menunjukkan arah sudut kritis. Selama sudut datang di bawah sudut kritis, sinar biru keluar ke udara bersama sinar pantul (pada kenyataannya makin dekat sudut kritis, makin besar bagian cahaya yang dipantulkan, tetapi intensitasnya tidak dihitung). Setelah melewati sudut kritis, sinar bias menghilang dan sinar pantul menjadi satu-satunya sinar. Geser sudut datang satu derajat demi satu derajat di sekitar sudut kritis untuk melihat sinar bias makin mendekati batas.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Batas dianggap rata, medium bening, dan udara dianggap berindeks 1,00. Intensitas sinar pantul dan bias (rumus Fresnel) tidak dihitung, dan serat optik hanya dijelaskan, tidak disimulasikan. Indeks bias adalah nilai buku teks yang dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Pada kaca, naikkan sudut datang dari 0° sampai 85°. Pada sudut berapa sinar bias menghilang? Cocokkan dengan sudut kritis yang tertulis.',
    'Bandingkan sudut kritis air, kaca, dan intan. Medium mana yang paling mudah mengalami pemantulan sempurna, dan mengapa?',
    'Atur sudut datang sedikit di bawah sudut kritis. Ke mana arah sinar bias, dan seberapa besar sudut biasnya?',
    'Mengapa pemantulan sempurna tidak dapat terjadi bila cahaya datang dari udara ke air? Cek dengan hukum Snell pada tingkat Dasar.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'distance',
  scene: () => import('./scenes/lens'),
  sliders: [
    {
      id: 'device',
      label: 'Alat optik',
      kind: 'choice',
      options: [
        { value: 'convexLens', label: 'Lensa cembung' },
        { value: 'concaveLens', label: 'Lensa cekung' },
        { value: 'concaveMirror', label: 'Cermin cekung' },
        { value: 'convexMirror', label: 'Cermin cembung' },
      ],
      default: 'convexLens',
    },
    { id: 'focal', label: 'Jarak fokus (|f|)', kind: 'range', unit: 'cm', min: 4, max: 12, step: 1, default: 8 },
    { id: 'distance', label: 'Jarak benda (s)', kind: 'range', unit: 'cm', min: 2, max: 30, step: 1, default: 18 },
    { id: 'height', label: 'Tinggi benda (h)', kind: 'range', unit: 'cm', min: 1, max: 6, step: 1, default: 3 },
  ],
  lesson: [
    {
      heading: 'Bayangan dan fokus',
      body: [
        'Lensa membiaskan cahaya, dan cermin lengkung memantulkannya, sehingga sinar dari satu titik benda berkumpul di satu titik (bayangan nyata) atau tampak berasal dari satu titik (bayangan maya). Lensa cembung dan cermin cekung mengumpulkan sinar sejajar sumbu ke satu titik, yaitu fokus F. Lensa cekung dan cermin cembung menyebarkannya, seolah-olah berasal dari fokus di belakang.',
        'Jarak fokus f adalah jarak dari fokus ke lensa atau ke cermin. Pada cermin, titik pusat kelengkungan C berada pada jarak dua kali jarak fokus.',
      ],
    },
    {
      heading: 'Tiga sinar istimewa',
      body: [
        'Letak bayangan dapat digambar dengan memakai tiga sinar dari ujung benda yang arah keluarnya sudah diketahui. Perpotongan sinar keluar (atau perpanjangannya) adalah ujung bayangan.',
      ],
      steps: [
        { text: 'Sinar ① sejajar sumbu utama. Setelah lensa atau cermin ia melewati fokus (atau tampak berasal dari fokus pada alat yang menyebarkan cahaya).' },
        { text: 'Sinar ② menuju pusat lensa atau puncak cermin (titik potong cermin dengan sumbu utama). Pada lensa ia diteruskan lurus tanpa membelok, dan pada cermin ia dipantulkan simetris terhadap sumbu (sudut datang sama dengan sudut pantul). Sinar yang menuju titik pusat kelengkungan C dipantulkan kembali pada jalur yang sama; itu juga sinar istimewa, tetapi tidak digambar di sini.' },
        { text: 'Sinar ③ menuju (atau melewati) fokus. Setelah lensa atau cermin ia keluar sejajar sumbu utama.' },
      ],
    },
    {
      heading: 'Persamaan cermin dan lensa tipis',
      body: [
        'Hubungan jarak benda s, jarak bayangan s′, dan jarak fokus f sama untuk lensa tipis dan cermin lengkung (pendekatan paraksial, yaitu sinar dekat sumbu). Perbesaran M adalah perbandingan tinggi bayangan dengan tinggi benda.',
      ],
      formulas: ['1/f = 1/s + 1/s′', 'M = h′ / h = −s′ / s'],
      steps: [
        { text: 'Aturan tanda yang dipakai di sini: f positif untuk lensa cembung dan cermin cekung, negatif untuk lensa cekung dan cermin cembung. Benda selalu nyata (s positif). s′ positif untuk bayangan nyata dan negatif untuk bayangan maya.' },
        { text: 'M negatif berarti bayangan terbalik, M positif berarti tegak. |M| lebih besar dari 1 berarti diperbesar.' },
      ],
    },
    {
      heading: 'Contoh dari simulasi',
      body: [
        'Lensa cembung dengan f = 8 cm dan benda setinggi 3 cm.',
      ],
      steps: [
        { text: 'Benda di s = 18 cm (di luar 2f):', formula: '1/s′ = 1/8 − 1/18 = 5/72 → s′ = 14,4 cm,   M = −14,4 / 18 = −0,80,   h′ = −2,4 cm' },
        { text: 'Bayangannya nyata, terbalik, dan diperkecil. Pada s = 16 cm (tepat 2f) diperoleh s′ = 16 cm dan M = −1: bayangan nyata, terbalik, sama besar.' },
        { text: 'Benda di s = 5 cm (di dalam fokus):', formula: '1/s′ = 1/8 − 1/5 = −3/40 → s′ = −13,3 cm,   M = +2,67' },
        { text: 'Bayangannya maya (s′ negatif), tegak, dan diperbesar: inilah cara kerja kaca pembesar. Bila s = f tepat (8 cm), sinar keluar sejajar dan bayangan berada di tak hingga.' },
      ],
    },
    {
      heading: 'Lensa cekung dan cermin cembung',
      body: [
        'Keduanya memiliki f negatif sehingga untuk benda nyata s′ selalu negatif dan |M| kurang dari 1: bayangannya selalu maya, tegak, dan diperkecil, di mana pun bendanya. Contoh: lensa cekung f = 8 cm dengan benda di s = 18 cm memberi 1/s′ = −1/8 − 1/18 → s′ = −5,54 cm dan M = +0,31. Karena itu cermin cembung dipakai sebagai kaca spion dan cermin pengawas: medan pandangnya luas, tetapi bayangannya lebih kecil, sehingga bendanya terkesan lebih jauh padahal bayangannya sebenarnya lebih dekat ke cermin daripada bendanya.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Lensa atau cermin berada di tengah, sumbu utama mendatar, dan cahaya datang dari kiri. Anak panah putih adalah benda dan anak panah oranye adalah bayangan: pejal bila nyata dan transparan bila maya. Tanda F dan F′ pada lensa adalah titik fokus; pada cermin, F adalah fokus dan C adalah titik pusat kelengkungan (jaraknya 2f dari cermin). Sinar berwarna kuning, hijau, dan merah muda adalah sinar ①, ②, dan ③; garis putus-putus adalah perpanjangan sinar ke belakang untuk bayangan maya. Lengkung cermin hanya skema: kelengkungan gambar tidak sama dengan jari-jari sebenarnya (2f), dan pemantulan dihitung pada bidang tegak di tengah. Skala gambar 6 piksel per cm dan bagian di luar panggung dipotong; bila bayangan terlalu jauh, ia tidak digambar dan angkanya tetap dihitung.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Lensa dianggap tipis dan cermin berukuran kecil dibanding jari-jari kelengkungannya, dengan sinar dekat sumbu (paraksial). Cacat bayangan (aberasi), lensa tebal, gabungan beberapa lensa, benda maya, dan warna cahaya tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Pilih lensa cembung dan geser benda dari jauh (s = 30 cm) mendekati fokus. Bagaimana s′, M, dan sifat bayangan berubah?',
    'Cari s yang membuat bayangan sama besar dengan benda (M = −1). Berapa kali jarak fokus itu?',
    'Setel s sama dengan f pada lensa cembung. Apa yang terjadi pada sinar keluar, dan mengapa bayangan tidak terbentuk?',
    'Bandingkan lensa cembung dan lensa cekung dengan f dan s yang sama. Apa beda sifat bayangannya?',
    'Pilih cermin cekung dan letakkan benda di dalam fokus. Apa sifat bayangannya, dan ke mana ia terletak terhadap cermin?',
  ],
};

const manifest: ModuleManifest = {
  id: 'optics',
  title: 'Optik Geometri',
  summary: 'Lihat cahaya memantul dan membias menurut hukum Snell, pemantulan sempurna dan sudut kritis, serta bayangan yang dibentuk lensa dan cermin lengkung.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
