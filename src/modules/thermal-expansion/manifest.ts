import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Thermal expansion module manifest: rod and plate with a hole, liquid in a glass flask (with the anomaly of water), and the
// bimetal strip. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics
// and the wording. Formulas come from core/physics/thermal-expansion.ts; coefficients are rounded textbook values (see
// docs/specs/2026-12-22-thermal-expansion-design.md). Numbers in the lessons match the screen. All levels are static scenes.

const material: Slider = {
  id: 'material',
  label: 'Bahan',
  kind: 'choice',
  options: [
    { value: 'aluminium', label: 'Aluminium' },
    { value: 'brass', label: 'Kuningan' },
    { value: 'copper', label: 'Tembaga' },
    { value: 'iron', label: 'Besi' },
    { value: 'glass', label: 'Kaca biasa' },
  ],
  default: 'iron',
};
const solidLength: Slider = { id: 'length', label: 'Panjang batang dan sisi pelat (L₀)', kind: 'range', unit: 'cm', min: 10, max: 100, step: 10, default: 50 };
const solidTemperature: Slider = { id: 'temperature', label: 'Suhu akhir (T)', kind: 'range', unit: '°C', min: -20, max: 120, step: 10, default: 100 };
const liquid: Slider = {
  id: 'liquid',
  label: 'Cairan',
  kind: 'choice',
  options: [
    { value: 'ethanol', label: 'Etanol (alkohol)' },
    { value: 'glycerin', label: 'Gliserin' },
    { value: 'mercury', label: 'Raksa' },
    { value: 'water', label: 'Air' },
  ],
  default: 'water',
};
const volume: Slider = { id: 'volume', label: 'Volume awal pada 20 °C (V₀)', kind: 'range', unit: 'mL', min: 100, max: 500, step: 100, default: 200 };
const liquidTemperature: Slider = { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: '°C', min: 0, max: 40, step: 1, default: 40 };
const pair: Slider = {
  id: 'pair',
  label: 'Pasangan logam',
  kind: 'choice',
  options: [
    { value: 'alfe', label: 'Aluminium dan besi' },
    { value: 'brfe', label: 'Kuningan dan besi' },
    { value: 'cufe', label: 'Tembaga dan besi' },
  ],
  default: 'alfe',
};
const thickness: Slider = { id: 'thickness', label: 'Tebal keping seluruhnya (h)', kind: 'range', unit: 'mm', min: 0.5, max: 2, step: 0.5, default: 1 };
const stripLength: Slider = { id: 'length', label: 'Panjang keping (L)', kind: 'range', unit: 'cm', min: 5, max: 20, step: 5, default: 10 };
const stripTemperature: Slider = { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: '°C', min: 0, max: 120, step: 10, default: 120 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'temperature',
  scene: () => import('./scenes/solid'),
  sliders: [material, solidLength, solidTemperature],
  lesson: [
    {
      heading: 'Benda memuai saat dipanaskan',
      body: [
        'Hampir semua benda padat bertambah besar saat dipanaskan dan menyusut saat didinginkan. Peristiwa bertambah besar karena suhu naik ini disebut pemuaian.',
        'Benda padat tersusun dari partikel yang terus bergetar. Saat suhu naik, getarannya makin kuat dan jarak rata-rata antarpartikel sedikit bertambah. Jumlah partikelnya tetap; hanya jaraknya yang berubah.',
        'Perubahannya sangat kecil. Karena itu perubahan ukuran pada gambar dibuat 100 kali lebih besar daripada seharusnya, sedangkan angkanya adalah nilai sebenarnya.',
      ],
    },
    {
      heading: 'Pemuaian panjang',
      body: [
        'Pertambahan panjang batang bergantung pada tiga hal: bahannya, panjang awalnya, dan kenaikan suhunya. Batang yang dua kali lebih panjang bertambah dua kali lebih banyak. Kenaikan suhu dua kali lebih besar juga memberi pertambahan dua kali lebih banyak.',
        'Sifat bahan dinyatakan oleh koefisien muai panjang α (alfa). Makin besar α, makin mudah bahan memuai. Di sini panjang awal L₀ diukur pada 20 °C. Kenaikan suhu 1 °C sama dengan kenaikan 1 K (kelvin).',
      ],
      formulas: ['ΔT = T − 20 °C', 'ΔL = α L<sub>0</sub> ΔT', 'L = L<sub>0</sub> + ΔL'],
      steps: [
        { text: 'Pengaturan awal: batang besi 50 cm (500 mm) dipanaskan dari 20 °C ke 100 °C, jadi ΔT = 80 K.', formula: 'ΔL = 12 × 10<sup>−6</sup> /K × 500 mm × 80 K = 0,480 mm' },
        { text: 'Bahan diganti aluminium, yang lain sama:', formula: 'ΔL = 23 × 10<sup>−6</sup> /K × 500 mm × 80 K = 0,920 mm' },
        { text: 'Bahan diganti kaca biasa:', formula: 'ΔL = 9 × 10<sup>−6</sup> /K × 500 mm × 80 K = 0,360 mm' },
        { text: 'Aluminium memuai paling banyak, kaca paling sedikit di antara lima bahan ini.' },
      ],
    },
    {
      heading: 'Didinginkan: menyusut',
      body: [
        'Bila suhu akhir di bawah 20 °C, ΔT bernilai negatif. Rumusnya tetap sama, tetapi ΔL juga negatif. Artinya batang menjadi lebih pendek.',
      ],
      steps: [
        { text: 'Batang aluminium 100 cm didinginkan ke −20 °C, jadi ΔT = −40 K:', formula: 'ΔL = 23 × 10<sup>−6</sup> /K × 1.000 mm × (−40 K) = −0,920 mm' },
        { text: 'Panjang akhirnya 999,080 mm.' },
      ],
    },
    {
      heading: 'Pemuaian luas dan lubang yang ikut membesar',
      body: [
        'Pelat memuai ke dua arah: panjang dan lebar. Karena itu pertambahan luasnya memakai 2α, bukan α.',
        'Bagaimana dengan lubang di tengah pelat? Banyak orang mengira lubang akan menyempit. Kenyataannya lubang ikut membesar. Bayangkan foto pelat yang diperbesar: semua bagian foto membesar, termasuk lubangnya. Lubang memuai seolah-olah terisi bahan yang sama.',
        'Di layar, A₀ adalah luas persegi penuh, yaitu sisi × sisi, dan diameter lubang d₀ adalah setengah sisi pelat.',
      ],
      formulas: ['ΔA = 2α A<sub>0</sub> ΔT', 'Δd = α d<sub>0</sub> ΔT'],
      steps: [
        { text: 'Pelat besi bersisi 50 cm (A₀ = 2.500 cm²) dipanaskan ke 100 °C:', formula: 'ΔA = 2 × 12 × 10<sup>−6</sup> /K × 2.500 cm<sup>2</sup> × 80 K = 4,800 cm<sup>2</sup>' },
        { text: 'Lubang berdiameter 25 cm (250 mm) pada pelat itu:', formula: 'Δd = 12 × 10<sup>−6</sup> /K × 250 mm × 80 K = 0,2400 mm' },
      ],
    },
    {
      heading: 'Pemuaian di sekitar kita',
      body: [
        'Sambungan rel kereta: pada rel yang disambung dengan celah, celah itu memberi ruang bagi rel untuk memuai saat hari panas.',
        'Tutup botol logam: tutup logam yang seret pada botol kaca menjadi sedikit lebih longgar saat hangat, karena logam tutup memuai lebih banyak daripada kaca.',
        'Kawat listrik di antara dua tiang: pada siang hari yang panas kawat sedikit lebih panjang, sehingga tampak lebih kendur daripada saat udara dingin.',
      ],
      steps: [
        { text: 'Rel besi sepanjang 10 m (10.000 mm) yang suhunya naik 50 K:', formula: 'ΔL = 12 × 10<sup>−6</sup> /K × 10.000 mm × 50 K = 6,0 mm' },
        { text: 'Jadi tiap batang rel 10 m bertambah panjang sekitar 6 mm.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Nilai α adalah nilai buku teks yang dibulatkan. Pada benda nyata nilainya berubah sedikit terhadap suhu dan bergantung pada campuran bahannya. Rumus 2α untuk luas adalah pendekatan yang sangat baik karena pemuaiannya kecil. Benda dianggap bebas memuai, tidak dijepit.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (besi, 50 cm, 100 °C), berapa pertambahan panjang batang?',
    'Ubah panjang menjadi 100 cm. Apakah ΔL menjadi dua kali lipat, yaitu 0,960 mm?',
    'Dengan panjang 50 cm dan suhu 100 °C, coba kelima bahan. Urutkan dari yang paling sedikit memuai sampai yang paling banyak.',
    'Pilih aluminium, 100 cm, lalu turunkan suhu ke −20 °C. Berapa ΔL? Apa arti tanda minusnya?',
    'Pilih tembaga dengan sisi 10 cm dan suhu 80 °C. Berapa pertambahan luas pelatnya?',
    'Perhatikan lubang pada pelat saat suhu dinaikkan, lalu diturunkan di bawah 20 °C. Kapan lubang membesar dan kapan mengecil?',
    'Atur suhu ke 20 °C. Mengapa semua perubahan menjadi 0?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'temperature',
  scene: () => import('./scenes/liquid'),
  sliders: [liquid, volume, liquidTemperature],
  lesson: [
    {
      heading: 'Pemuaian volume cairan',
      body: [
        'Cairan tidak punya bentuk tetap, jadi yang dibahas adalah perubahan volumenya. Pertambahan volume sebanding dengan volume awal dan kenaikan suhu. Koefisien muai volumenya ditulis γ (gama).',
        'Pada umumnya cairan memuai lebih banyak daripada benda padat. Koefisien yang dipakai di sini adalah nilai buku teks yang dibulatkan: etanol 1,1 × 10⁻³ /K, gliserin 5,0 × 10⁻⁴ /K, dan raksa 1,8 × 10⁻⁴ /K.',
      ],
      formulas: ['ΔV = γ V<sub>0</sub> ΔT'],
      steps: [
        { text: 'Etanol 200 mL dari 20 °C ke 40 °C (ΔT = 20 K):', formula: 'ΔV = 1,1 × 10<sup>−3</sup> /K × 200 mL × 20 K = 4,4000 mL' },
        { text: 'Raksa dengan volume dan kenaikan suhu yang sama:', formula: 'ΔV = 1,8 × 10<sup>−4</sup> /K × 200 mL × 20 K = 0,7200 mL' },
      ],
    },
    {
      heading: 'Wadahnya ikut memuai',
      body: [
        'Labu kaca juga memuai, dan ruang di dalamnya bertambah besar seolah-olah terisi kaca, sama seperti lubang pada pelat di tingkat Dasar. Untuk benda padat, koefisien muai volume sekitar tiga kali koefisien muai panjang, karena benda memuai ke tiga arah.',
        'Labu di layar tepat penuh pada 20 °C. Bila dipanaskan, cairan yang tumpah adalah selisih pertambahan volume cairan dan pertambahan ruang wadah. Bila selisih ini negatif, permukaan cairan turun di dalam leher labu.',
      ],
      formulas: ['γ<sub>kaca</sub> = 3α<sub>kaca</sub> = 3 × 9 × 10<sup>−6</sup> /K = 27 × 10<sup>−6</sup> /K', 'tumpah = ΔV<sub>cairan</sub> − ΔV<sub>wadah</sub>'],
      steps: [
        { text: 'Ruang di dalam labu 200 mL saat dipanaskan ke 40 °C:', formula: 'ΔV<sub>wadah</sub> = 27 × 10<sup>−6</sup> /K × 200 mL × 20 K = 0,1080 mL' },
        { text: 'Etanol yang tumpah:', formula: '4,4000 mL − 0,1080 mL = 4,2920 mL' },
        { text: 'Raksa yang tumpah:', formula: '0,7200 mL − 0,1080 mL = 0,6120 mL' },
        { text: 'Etanol 500 mL yang didinginkan ke 0 °C justru turun:', formula: '−11,0000 mL − (−0,2700 mL) = −10,7300 mL' },
      ],
    },
    {
      heading: 'Termometer cairan',
      body: [
        'Termometer berisi cairan memakai gagasan yang sama. Cairan di dalam tabung kaca memuai lebih banyak daripada kacanya, sehingga permukaannya naik di pipa yang sempit. Pipa sempit membuat perubahan volume yang kecil terlihat sebagai perubahan tinggi yang jelas.',
      ],
    },
    {
      heading: 'Air itu berbeda',
      body: [
        'Volume air tidak berubah mengikuti garis lurus. Bila air didinginkan dari 20 °C, volumenya mengecil hanya sampai sekitar 4 °C. Bila didinginkan lagi dari 4 °C ke 0 °C, volumenya justru bertambah. Peristiwa ini disebut anomali air.',
        'Karena tidak lurus, air tidak memakai satu nilai γ. Volumenya dihitung dari massa jenis ρ: massa airnya tetap, jadi volume terkecil terjadi saat massa jenis terbesar.',
      ],
      formulas: ['V = V<sub>0</sub> ρ(20 °C) / ρ(T)'],
      steps: [
        { text: 'Air 200 mL dipanaskan ke 40 °C:', formula: 'V = 200 mL × 998,21/992,22 = 201,21 mL,  tumpah 1,0997 mL' },
        { text: 'Didinginkan ke 4 °C, massa jenisnya 999,97 kg/m³, yang terbesar:', formula: 'V = 199,65 mL' },
        { text: 'Didinginkan lagi ke 0 °C, massa jenisnya turun menjadi 999,84 kg/m³:', formula: 'V = 199,67 mL' },
        { text: 'Volume pada 0 °C lebih besar daripada pada 4 °C, walaupun suhunya lebih rendah.' },
        { text: 'Permukaan air di leher labu paling rendah pada sekitar 6 °C, bukan 4 °C, karena labu kacanya juga ikut menyusut.' },
      ],
    },
    {
      heading: 'Mengapa danau membeku dari atas',
      body: [
        'Saat udara sangat dingin, air di permukaan danau mendingin lebih dulu. Selama suhunya di atas 4 °C, air yang lebih dingin lebih rapat, sehingga tenggelam dan digantikan air dari bawah.',
        'Setelah seluruh air mencapai sekitar 4 °C, keadaannya berbalik. Air yang lebih dingin dari 4 °C kurang rapat, jadi tetap berada di atas dan terus mendingin sampai membeku. Air di bagian bawah danau yang cukup dalam dapat tetap cair pada sekitar 4 °C.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Koefisien muai cairan dianggap tetap; sumber lain bisa berbeda sekitar 10 %. Massa jenis air memakai rumus Tanaka dkk. (2001) untuk air murni pada tekanan 1 atm, berlaku 0 sampai 40 °C. Pembekuan dan penguapan tidak dihitung.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (air, 200 mL, 40 °C), berapa mililiter air yang tumpah?',
    'Ganti cairan ke etanol. Berapa yang tumpah sekarang? Kira-kira berapa kali lebih banyak daripada air?',
    'Kembali ke air. Turunkan suhu perlahan dari 20 °C ke 0 °C sambil melihat angka "Perubahan volume cairan". Pada suhu berapa nilainya paling negatif, artinya volume air paling kecil?',
    'Bandingkan volume air pada 4 °C dan 0 °C. Mana yang lebih besar?',
    'Pilih raksa, 200 mL, 40 °C. Berapa yang akan tumpah bila wadahnya tidak ikut memuai?',
    'Pilih etanol, 500 mL, 0 °C. Berapa mililiter ruang kosong yang muncul di leher labu?',
    'Pilih gliserin, 200 mL, 40 °C, lalu ubah volumenya menjadi 400 mL. Apakah yang tumpah menjadi dua kali lipat?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'temperature',
  scene: () => import('./scenes/bimetal'),
  sliders: [pair, thickness, stripLength, stripTemperature],
  lesson: [
    {
      heading: 'Dua logam yang direkatkan',
      body: [
        'Keping bimetal terdiri atas dua lapisan logam berbeda yang direkatkan sepanjang permukaannya. Bila dipanaskan, kedua logam ingin memuai dengan pertambahan panjang yang berbeda. Karena saling terikat, keping tidak bisa tetap lurus: ia melengkung.',
        'Saat dipanaskan, logam yang memuai lebih besar berada di sisi luar lengkungan, karena busur luar lebih panjang. Jadi keping menekuk ke sisi logam yang memuai lebih kecil. Saat didinginkan di bawah suhu acuan 20 °C, logam yang sama menyusut lebih banyak, sehingga keping menekuk ke sisi sebaliknya.',
      ],
      steps: [
        { text: 'Aluminium 10 cm yang bebas, ΔT = 100 K:', formula: 'ΔL = 23 × 10<sup>−6</sup> /K × 100 mm × 100 K = 0,2300 mm' },
        { text: 'Besi 10 cm yang bebas, ΔT = 100 K:', formula: 'ΔL = 12 × 10<sup>−6</sup> /K × 100 mm × 100 K = 0,1200 mm' },
        { text: 'Selisihnya hanya 0,1100 mm, tetapi cukup untuk menggerakkan ujung keping beberapa milimeter.' },
      ],
    },
    {
      heading: 'Jari-jari lengkung',
      body: [
        'Bila suhu keping seragam, keping membentuk busur lingkaran berjari-jari R. Untuk dua lapisan yang sama tebal dan sama kaku (modulus elastis sama), keseimbangan gaya dan momen di dalam keping memberi rumus berikut. Di sini h adalah tebal seluruh keping dan Δα adalah selisih kedua koefisien muai.',
        'R kecil berarti lengkungannya tajam. Keping makin melengkung bila lebih tipis, selisih koefisiennya lebih besar, atau perubahan suhunya lebih besar. Pada ΔT = 0 keping lurus, jadi R tak terhingga.',
      ],
      formulas: ['Δα = α<sub>1</sub> − α<sub>2</sub>', 'R = 2h / (3 Δα |ΔT|)'],
      steps: [
        { text: 'Pengaturan awal: aluminium dan besi, h = 1,0 mm, T = 120 °C, jadi ΔT = 100 K:', formula: 'R = 2 × 1,0 × 10<sup>−3</sup> m / (3 × 11 × 10<sup>−6</sup> /K × 100 K) = 0,6061 m' },
        { text: 'Tembaga dan besi, h = 1,0 mm, T = 70 °C, jadi ΔT = 50 K:', formula: 'R = 2 × 1,0 × 10<sup>−3</sup> m / (3 × 5 × 10<sup>−6</sup> /K × 50 K) = 2,667 m' },
      ],
    },
    {
      heading: 'Simpangan ujung bebas',
      body: [
        'Keping dijepit di satu ujung. Panjang busurnya L, jadi sudut lengkungnya L/R (dalam radian), dan ujung bebasnya bergeser sejauh δ dari posisi lurus.',
        'Bila sudutnya kecil, δ mendekati L²/(2R). Artinya simpangan kira-kira sebanding dengan kuadrat panjang: keping dua kali lebih panjang bergeser hampir empat kali lebih jauh.',
      ],
      formulas: ['sudut = L / R', 'δ = R (1 − cos(L/R))', 'sudut kecil: δ ≈ L<sup>2</sup> / (2R)'],
      steps: [
        { text: 'L = 10 cm dan R = 0,6061 m:', formula: 'L/R = 0,1650 rad = 9,454°,  δ = 8,231 mm' },
        { text: 'L = 20 cm dengan R yang sama:', formula: 'L/R = 18,91°,  δ = 32,70 mm' },
        { text: 'Keping tipis dan panjang, h = 0,5 mm dan L = 20 cm (R = 0,3030 m):', formula: 'L/R = 37,82°,  δ = 63,64 mm' },
        { text: 'Untuk keping terakhir, pendekatan L²/(2R) memberi 66,00 mm. Selisihnya mulai terasa karena sudutnya besar.' },
      ],
    },
    {
      heading: 'Saklar termostat',
      body: [
        'Pada termostat sederhana, keping bimetal menjadi bagian dari saklar. Saat suhu berubah cukup banyak, ujung keping bergerak sampai memutus atau menyambung kontak listrik, sehingga pemanas mati atau menyala dengan sendirinya.',
        'Misalkan kontak berjarak 5 mm dari ujung keping yang lurus. Perubahan suhu yang diperlukan bisa dihitung dari rumus simpangan kecil. Garis hijau di layar menandai jarak 5 mm ini; angka 5 mm hanya contoh.',
      ],
      formulas: ['ΔT ≈ 4 h δ / (3 Δα L<sup>2</sup>)'],
      steps: [
        { text: 'Aluminium dan besi, h = 1,0 mm, L = 10 cm, δ = 5 mm:', formula: 'ΔT ≈ 60,61 K' },
        { text: 'Jadi keping perlu mencapai sekitar 20 °C + 61 °C = 81 °C. Pada 80 °C (ΔT = 60 K) simpangannya 4,946 mm, hampir 5 mm.' },
        { text: 'Dengan L = 20 cm, cukup 15,15 K. Keping yang panjang lebih peka terhadap suhu.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Koefisien muai adalah nilai buku teks yang dibulatkan dan dianggap tetap. Kedua logam dianggap sama kaku; pada pasangan nyata, misalnya aluminium dan besi, kekakuannya berbeda, sehingga hasil sebenarnya sedikit berbeda. Berat keping diabaikan. Untuk sudut lengkung beberapa puluh derajat, anggap hasilnya sebagai ilustrasi.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (aluminium dan besi, 1 mm, 10 cm, 120 °C), berapa R dan simpangan ujungnya? Ke sisi logam mana keping menekuk?',
    'Turunkan suhu ke 20 °C. Bagaimana bentuk keping? Lalu turunkan ke 0 °C: ke mana arah tekukannya sekarang?',
    'Atur suhu ke 80 °C. Apakah ujung keping sudah mencapai garis 5 mm?',
    'Kembali ke 120 °C, lalu ubah tebal dari 1 mm menjadi 2 mm. Apakah R menjadi dua kali lipat? Berapa simpangannya?',
    'Dengan tebal 1 mm dan suhu 120 °C, ubah panjang dari 10 cm menjadi 20 cm. Kira-kira berapa kali lipat simpangannya?',
    'Dengan tebal 1 mm, panjang 10 cm, dan suhu 120 °C, bandingkan ketiga pasangan logam. Mana yang paling melengkung, dan mengapa?',
  ],
};

const manifest: ModuleManifest = {
  id: 'thermal-expansion',
  title: 'Pemuaian Zat: Panjang, Volume, Air, dan Bimetal',
  summary:
    'Ubah bahan, ukuran, dan suhu untuk melihat batang dan pelat memuai, cairan tumpah dari labu kaca, keanehan air di sekitar 4 °C, serta keping bimetal yang melengkung.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
