import type { ChoiceSlider, LevelConfig, ModuleManifest, RangeSlider } from '@/core/types';

// Fluid dynamics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Ideal fluid: incompressible, no viscosity, steady
// flow along a streamline. Constants: g = 9.80665 m/s², P0 = 101 325 Pa, liquid densities from core/physics/constants.js.
const LIQUID_SLIDER: ChoiceSlider = {
  id: 'liquid',
  label: 'Cairan',
  kind: 'choice',
  options: [
    { value: 'air', label: 'Air tawar' },
    { value: 'airlaut', label: 'Air laut' },
    { value: 'minyak', label: 'Minyak zaitun' },
    { value: 'raksa', label: 'Raksa' },
  ],
  default: 'air',
};

const SPEED_SLIDER: RangeSlider = {
  id: 'v1',
  label: 'Kecepatan di bagian lebar',
  kind: 'range',
  unit: 'm/s',
  min: 0.2,
  max: 2,
  step: 0.1,
  default: 1,
};

const NARROW_SLIDER: RangeSlider = {
  id: 'd2',
  label: 'Diameter bagian sempit',
  kind: 'range',
  unit: 'cm',
  min: 4,
  max: 10,
  step: 1,
  default: 5,
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/continuity'),
  sliders: [SPEED_SLIDER, NARROW_SLIDER],
  lesson: [
    {
      heading: 'Fluida yang mengalir',
      body: [
        'Di modul fluida statis, cairan diam. Sekarang cairan mengalir: air di dalam pipa, sungai, atau udara yang bertiup. Pertanyaannya, bagaimana kecepatan aliran berubah ketika pipa menyempit atau melebar, dan apa akibatnya pada tekanan?',
        'Untuk mulai, kita pakai model fluida ideal: cairan tidak bisa dimampatkan, tidak ada gesekan antar lapisan cairan (viskositas diabaikan), dan alirannya tenang serta tetap. Model ini cukup baik untuk air di pipa yang tidak terlalu panjang dan tidak berpusar.',
      ],
    },
    {
      heading: 'Debit',
      body: [
        'Debit adalah volume cairan yang melewati suatu penampang pipa tiap detik. Satuan SI-nya meter kubik per detik (m³/s). Satu meter kubik sama dengan 1.000 liter, jadi 0,001 m³/s sama dengan 1 liter per detik (L/s).',
      ],
      steps: [
        { text: 'Cairan bergerak dengan kecepatan v. Dalam waktu t, cairan yang lewat membentuk tabung dengan luas penampang A dan panjang v · t. Volumenya:', formula: 'V = A · v · t' },
        { text: 'Debit adalah volume per waktu:', formula: 'Q = V / t = A · v' },
        { text: 'Luas penampang pipa bundar dengan diameter d:', formula: 'A = π · d² / 4' },
      ],
    },
    {
      heading: 'Persamaan kontinuitas',
      body: [
        'Cairan yang tak bisa dimampatkan tidak bisa menumpuk atau hilang di dalam pipa. Jadi volume yang masuk ke suatu bagian tiap detik harus sama dengan volume yang keluar dari bagian itu. Artinya debit sama di semua penampang.',
      ],
      steps: [
        { text: 'Debit di bagian 1 sama dengan debit di bagian 2:', formula: 'A<sub>1</sub> · v<sub>1</sub> = A<sub>2</sub> · v<sub>2</sub>' },
        { text: 'Kecepatan di bagian 2:', formula: 'v<sub>2</sub> = v<sub>1</sub> · A<sub>1</sub> / A<sub>2</sub>' },
        { text: 'Contoh dari simulasi: pipa lebar berdiameter 10 cm (A₁ = 78,5 cm²) dialiri air 1,00 m/s, jadi debitnya 7,85 L/s. Di bagian sempit berdiameter 5 cm (A₂ = 19,6 cm²), kecepatannya:', formula: 'v<sub>2</sub> = 1,00 m/s · 78,5 cm² / 19,6 cm² = 4,00 m/s' },
        { text: 'Diameter menjadi setengahnya, tetapi luas menjadi seperempatnya karena A sebanding dengan d². Itu sebabnya kecepatannya menjadi empat kali, bukan dua kali.' },
      ],
    },
    {
      heading: 'Membaca animasi',
      body: [
        'Titik-titik putih mewakili partikel air yang dilepas satu per satu dengan selang volume yang sama. Di bagian sempit, titik-titik tampak lebih renggang dan bergerak lebih cepat: dalam volume yang sama, panjang pipa yang ditempuh lebih besar karena penampangnya kecil.',
        'Panah kuning di atas pipa menunjukkan kecepatan dengan skala yang sama di kedua bagian. Kecepatan titik di layar adalah kecepatan nyata: satu detik di layar sama dengan satu detik sebenarnya. Panjang pipa digambar berskala (8 m), tetapi diameternya diperbesar.',
      ],
    },
    {
      heading: 'Di kehidupan sehari-hari',
      body: [
        'Ketika ujung selang kamu tutup sebagian dengan jari, lubangnya menyempit dan air memancar lebih cepat dan lebih jauh, walaupun debitnya sedikit berkurang karena aliran di selang ikut tertahan. Sungai yang masuk ke ngarai sempit mengalir lebih deras. Pada keduanya, luas penampang kecil berarti kecepatan besar.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kecepatan di sini adalah kecepatan rata-rata. Pada pipa sungguhan, air di dekat dinding bergerak lebih lambat daripada di tengah karena gesekan. Model ideal mengabaikan hal itu, juga pusaran (turbulen) yang muncul pada aliran yang sangat cepat.',
      ],
    },
  ],
  tryThis: [
    'Setel diameter bagian sempit 10 cm. Bagaimana kecepatan di kedua bagian? Mengapa?',
    'Setel diameter 5 cm, lalu 4 cm. Berapa kali lebih cepat bagian sempit dibanding bagian lebar? Bandingkan dengan perbandingan luasnya.',
    'Naikkan kecepatan di bagian lebar dari 1,0 menjadi 2,0 m/s. Debit dan kecepatan di bagian sempit ikut berubah berapa kali?',
    'Tekan Mulai dan perhatikan jarak antar titik di bagian lebar dan sempit. Mengapa berbeda?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bernoulli'),
  sliders: [
    LIQUID_SLIDER,
    SPEED_SLIDER,
    NARROW_SLIDER,
    { id: 'pressure', label: 'Tekanan ukur di bagian lebar', kind: 'range', unit: 'kPa', min: 0, max: 200, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Dari kecepatan ke tekanan',
      body: [
        'Dari kontinuitas, air yang masuk ke bagian sempit harus dipercepat. Mempercepat benda memerlukan gaya total, jadi di dalam fluida pasti ada perbedaan tekanan yang menyebabkannya. Persamaan Bernoulli menghubungkan kecepatan dan tekanan itu.',
      ],
    },
    {
      heading: 'Tiga bentuk energi per volume',
      body: [
        'Fluida yang mengalir menyimpan energi dalam tiga bentuk, dinyatakan per satuan volume sehingga semuanya bersatuan pascal (Pa = J/m³):',
        'Tekanan P: usaha yang dilakukan tekanan tiap satuan volume fluida yang didorong. Energi gerak ½ρv²: energi kinetik per volume. Energi tinggi ρ g h: energi potensial per volume pada ketinggian h.',
      ],
    },
    {
      heading: 'Persamaan Bernoulli',
      body: [
        'Untuk fluida ideal (tak termampatkan, tanpa gesekan, aliran tetap), jumlah ketiga bentuk energi itu konstan di sepanjang satu garis arus.',
      ],
      formulas: ['P + ½ · ρ · v² + ρ · g · h = konstan'],
    },
    {
      heading: 'Penurunan untuk pipa mendatar',
      body: [
        'Pada pipa mendatar ketinggian tidak berubah, jadi suku ρ g h sama di kedua bagian dan dihilangkan. Kita turunkan lewat teorema usaha-energi.',
      ],
      steps: [
        { text: 'Selama waktu singkat, volume ΔV masuk ke bagian 1 dan, karena kontinuitas, volume yang sama keluar di bagian 2. Tekanan P₁ mendorong ke depan dan P₂ menahan di depan, jadi usaha total oleh tekanan:', formula: 'W = P<sub>1</sub> · ΔV − P<sub>2</sub> · ΔV' },
        { text: 'Volume ΔV itu berubah kecepatan dari v₁ menjadi v₂, jadi energi kinetiknya berubah (massanya ρ · ΔV):', formula: 'ΔE<sub>k</sub> = ½ · ρ · ΔV · (v<sub>2</sub>² − v<sub>1</sub>²)' },
        { text: 'Usaha total sama dengan perubahan energi kinetik. ΔV saling menghilang:', formula: 'P<sub>1</sub> − P<sub>2</sub> = ½ · ρ · (v<sub>2</sub>² − v<sub>1</sub>²)' },
        { text: 'Disusun ulang, inilah persamaan Bernoulli untuk pipa mendatar:', formula: 'P<sub>1</sub> + ½ρv<sub>1</sub>² = P<sub>2</sub> + ½ρv<sub>2</sub>²' },
      ],
    },
    {
      heading: 'Membaca dua batang',
      body: [
        'Setiap batang di gambar adalah P (biru) ditambah ½ρv² (oranye). Tinggi total kedua batang selalu sama, sesuai persamaan Bernoulli. Di bagian sempit airnya lebih cepat, jadi bagian oranye lebih tinggi dan bagian biru, yaitu tekanan, lebih rendah. Karena tekanan atmosfer jauh lebih besar daripada selisihnya, batang digambar dari batas bawah yang dipotong supaya perbedaannya terlihat; nilai batas itu tertulis di bawah gambar. Tinggi batang selalu diskalakan ulang agar muat, jadi bacalah angka kPa di atasnya.',
        'Contoh dari simulasi dengan air tawar (ρ = 998,2 kg/m³), v₁ = 1,00 m/s dan pipa menyempit dari 10 cm ke 5 cm sehingga v₂ = 4,00 m/s: penurunan tekanan P₁ − P₂ = ½ · 998,2 · (4,00² − 1,00²) = 7.486,5 Pa, kira-kira 7,49 kPa. Bila P₁ = 201,325 kPa (tekanan atmosfer ditambah 100 kPa tekanan ukur), maka P₂ ≈ 193,838 kPa.',
      ],
    },
    {
      heading: 'Mengapa tekanan turun? Hati-hati menafsirkan',
      body: [
        'Sering terdengar "kecepatan tinggi menyebabkan tekanan rendah". Yang lebih tepat: air harus dipercepat saat memasuki bagian sempit, dan percepatan itu hanya terjadi bila tekanan di belakang (P₁) lebih besar daripada tekanan di depan (P₂). Persamaan Bernoulli hanya menyatakan hubungan keduanya, bukan mana yang menjadi sebab dan mana yang menjadi akibat.',
      ],
    },
    {
      heading: 'Penerapan',
      body: [
        'Venturimeter mengukur debit pipa dari selisih tekanan antara bagian lebar dan sempit. Pada alat semprot, di aliran udara yang cepat tekanannya lebih rendah daripada tekanan atmosfer di permukaan cairan, sehingga cairan terdorong naik dan ikut tersemprot.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Fluida ideal tanpa gesekan, aliran tetap, dan pipa mendatar. Cairan sebenarnya mulai mendidih dan membentuk gelembung (kavitasi) begitu tekanannya turun sampai tekanan uapnya, untuk air sekitar 2,3 kPa pada 20 °C, dan persamaan tidak berlaku lagi. Simulasi hanya menandai tekanan hasil hitung nol atau negatif, ketika model jelas gagal.',
      ],
    },
  ],
  tryThis: [
    'Setel diameter bagian sempit 10 cm. Apakah tekanan di kedua bagian berbeda? Mengapa?',
    'Naikkan kecepatan di bagian lebar. Perhatikan bagian oranye dan tekanan P₂ di bagian sempit.',
    'Naikkan tekanan ukur di bagian lebar dari 0 sampai 200 kPa. Apakah selisih P₁ − P₂ berubah? Apakah nilai P + ½ρv² berubah? (Batang diskalakan ulang, jadi baca angkanya.)',
    'Pilih raksa, kecepatan 2,0 m/s, dan diameter bagian sempit 4 cm. Apa yang muncul di layar, dan mengapa model gagal?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/jet'),
  sliders: [
    LIQUID_SLIDER,
    { id: 'height', label: 'Tinggi cairan di tangki', kind: 'range', unit: 'm', min: 0.5, max: 2, step: 0.1, default: 1 },
    { id: 'position', label: 'Posisi lubang dari permukaan', kind: 'range', unit: '% tinggi cairan', min: 10, max: 90, step: 5, default: 30 },
  ],
  lesson: [
    {
      heading: 'Bernoulli dengan ketinggian',
      body: [
        'Untuk aliran yang ketinggiannya berubah, persamaan Bernoulli memakai ketiga suku, di sepanjang satu garis arus pada fluida ideal. Di bagian ini kita memakainya pada tangki berlubang.',
      ],
      formulas: ['P<sub>1</sub> + ½ρv<sub>1</sub>² + ρ g h<sub>1</sub> = P<sub>2</sub> + ½ρv<sub>2</sub>² + ρ g h<sub>2</sub>'],
    },
    {
      heading: 'Hukum Torricelli',
      body: [
        'Sebuah tangki lebar berisi cairan, dan di sisinya ada lubang kecil pada kedalaman h di bawah permukaan. Berapa kecepatan pancaran yang keluar? Pilih titik 1 di permukaan cairan dan titik 2 tepat di mulut lubang.',
      ],
      steps: [
        { text: 'Di titik 1, permukaan terbuka ke udara: tekanan P₀, ketinggian h di atas lubang, dan kecepatan hampir nol karena tangki lebar. Di titik 2, pancaran juga terbuka ke udara: tekanan P₀, ketinggian 0, kecepatan v. Dimasukkan ke Bernoulli:', formula: 'P<sub>0</sub> + 0 + ρ g h = P<sub>0</sub> + ½ρv² + 0' },
        { text: 'P₀ saling menghilang, dan ρ juga. Kecepatan pancaran:', formula: 'v = √(2 g h)' },
        { text: 'Ini sama dengan kecepatan benda yang jatuh bebas setinggi h. Massa jenis cairan tidak muncul, jadi air, minyak, dan raksa memancar dengan kecepatan yang sama dari kedalaman yang sama.' },
        { text: 'Mengapa kecepatan permukaan boleh dianggap nol? Dari kontinuitas, A · v<sub>s</sub> = a · v, dengan A luas tangki dan a luas lubang. Bila a jauh lebih kecil dari A, v<sub>s</sub> sangat kecil. Tanpa pendekatan itu, hasil tepatnya:', formula: 'v = √(2 g h / (1 − (a/A)²))' },
      ],
    },
    {
      heading: 'Pancaran sebagai gerak parabola',
      body: [
        'Setelah keluar dari lubang, pancaran bergerak persis seperti bola yang ditendang mendatar (lihat modul Gerak Parabola). Kecepatan mendatarnya v tetap, dan gerak vertikalnya adalah jatuh bebas dari tinggi lubang di atas lantai, y₀ = H − h, dengan H tinggi cairan.',
      ],
      steps: [
        { text: 'Waktu jatuh dari ketinggian y₀:', formula: 't = √(2 (H − h) / g)' },
        { text: 'Jangkauan mendatar: R = v · t. Percepatan g saling menghilang:', formula: 'R = √(2 g h) · √(2 (H − h) / g) = 2 √(h (H − h))' },
        { text: 'Contoh dari simulasi: H = 1,00 m dan lubang di h = 0,25 m. Kecepatan pancaran v = 2,21 m/s, waktu jatuh t = 0,391 s, dan jangkauan:', formula: 'R = 2 √(0,25 · 0,75) = 0,87 m' },
      ],
    },
    {
      heading: 'Di mana lubang memberi jangkauan terjauh?',
      body: [
        'Dari R = 2√(h (H − h)), kuadratkan: R² = 4 h (H − h). Hasil kali dua bilangan yang jumlahnya tetap (h dan H − h berjumlah H) paling besar bila keduanya sama. Jadi jangkauan terjauh terjadi bila h = H/2, yaitu lubang di tengah, dan nilainya R = H.',
        'Karena rumusnya simetris terhadap h dan H − h, lubang di kedalaman h dan di kedalaman H − h memberi jangkauan yang sama (misalnya lubang di 25% dan di 75% dari tinggi cairan, keduanya R = 0,87 m untuk H = 1,00 m). Lubang yang lebih dalam memancar lebih cepat tetapi jatuh dari ketinggian rendah, jadi keduanya saling mengimbangi.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Permukaan dianggap tetap, padahal pada tangki yang tidak diisi ulang permukaan turun dan pancaran melambat. Lubang sungguhan sedikit memperlambat pancaran dan menyempitkannya tepat di luar lubang, jadi debit nyata lebih kecil daripada hitungan. Hambatan udara pada pancaran diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Setel posisi lubang 50%. Bandingkan jangkauan R dengan tinggi cairan H. Mengapa jangkauannya sama dengan H?',
    'Bandingkan jangkauan untuk posisi lubang 25% dan 75%. Mengapa sama, padahal kecepatannya berbeda?',
    'Ganti jenis cairan, termasuk raksa. Apakah kecepatan pancaran berubah?',
    'Gandakan tinggi cairan dengan posisi lubang tetap. Berapa kali kecepatan dan jangkauan membesar? (Petunjuk: v sebanding dengan √h, dan R sebanding dengan H.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'fluid-dynamics',
  title: 'Fluida Dinamis',
  summary: 'Lihat air mengalir di pipa yang menyempit, bagaimana tekanannya berubah (Bernoulli), dan berapa jauh pancaran dari tangki berlubang.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
