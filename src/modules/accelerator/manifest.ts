// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-accelerator-design.md. Numbers in the lessons match the screen.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ring'),
  sliders: [
    {
      id: 'mode',
      label: 'Yang diamati',
      kind: 'choice',
      options: [
        { value: 'ring', label: 'Cincin pemercepat' },
        { value: 'detector', label: 'Tabrakan di detektor' },
      ],
      default: 'ring',
    },
    range('kick', 'Dorongan tiap putaran (cincin)', 'MeV', 0.1, 1, 0.1, 0.5),
    range('magnet', 'Medan magnet terkuat (cincin)', 'T', 1, 8.3, 0.1, 8.3),
    range('event', 'Nomor tabrakan (detektor)', '', 1, 12, 1, 8),
  ],
  lesson: [
    {
      heading: 'Mengapa partikel ditabrakkan?',
      body: [
        'Benda sekecil proton tidak bisa dibuka dengan obeng atau dilihat dengan mikroskop cahaya. Caranya: tabrakkan dua proton sekeras mungkin, lalu pelajari apa yang keluar.',
        'Energi tabrakan bisa berubah menjadi partikel baru yang sebelumnya tidak ada. Dengan cara ini partikel Higgs ditemukan pada tahun 2012 di LHC, cincin sepanjang 27 km di bawah tanah dekat Jenewa.',
      ],
    },
    {
      heading: 'Dorongan kecil, berkali-kali',
      body: [
        'Bayangkan mendorong ayunan. Satu dorongan kecil tidak berarti banyak, tetapi seribu dorongan pada saat yang tepat membuatnya tinggi. Pemercepat bekerja dengan cara serupa.',
        'Di satu tempat pada cincin ada alat berisi medan listrik. Setiap kali proton lewat, ia mendapat sedikit energi. Tekan Mulai untuk melihatnya.',
        'Energi partikel diukur dalam elektronvolt (eV). Satu MeV adalah sejuta eV, dan satu TeV adalah sejuta MeV.',
      ],
      steps: [
        { text: 'Dorongan 0,5 MeV tiap putaran, dari 0,45 TeV sampai 6,98 TeV:', formula: 'sekitar 13 juta putaran' },
        { text: 'Proton berputar 11.245 kali tiap detik, jadi lamanya:', formula: 'sekitar 19 menit' },
      ],
    },
    {
      heading: 'Magnet membelokkan, bukan mempercepat',
      body: [
        'Tanpa magnet, proton akan melaju lurus dan menabrak dinding. Magnet di sepanjang cincin membelokkannya sedikit demi sedikit. Magnet tidak menambah energi.',
        'Makin besar energi proton, makin sulit ia dibelokkan. Karena itu magnetnya harus ikut menguat. Bila magnet sudah mencapai batasnya, energi proton tidak bisa dinaikkan lagi.',
      ],
      steps: [
        { text: 'Magnet terkuat 8,3 T:', formula: 'energi akhir 6,98 TeV' },
        { text: 'Magnet terkuat 4 T:', formula: 'energi akhir 3,36 TeV' },
      ],
    },
    {
      heading: 'Detektor berlapis seperti bawang',
      body: [
        'Pilih "Tabrakan di detektor". Detektor tersusun dari beberapa lapisan, dan setiap lapisan menangkap hal yang berbeda.',
        'Pelacak di bagian dalam mencatat jejak partikel bermuatan. Medan magnet membuat jejak itu melengkung. Partikel netral tidak meninggalkan jejak di sini.',
        'Kalorimeter menghentikan partikel dan mengukur energinya. Elektron dan foton berhenti di kalorimeter pertama. Hadron, misalnya proton dan neutron, berhenti di kalorimeter kedua.',
        'Muon menembus semuanya dan baru tercatat di lapisan terluar. Dari pola ini setiap partikel bisa dikenali.',
      ],
    },
    {
      heading: 'Seberapa besar energinya?',
      body: ['Energi 6,98 TeV hanya sekitar 1,1 mikrojoule (sepersejuta joule), kira-kira energi gerak seekor nyamuk 2,5 mg yang terbang 1 m/s. Yang luar biasa: seluruh energi itu dibawa oleh satu proton.'],
    },
    {
      heading: 'Bukan hanya untuk penelitian',
      body: ['Pemercepat kecil juga dipakai di rumah sakit untuk terapi radiasi, dan di industri untuk mensterilkan alat. Kebanyakan pemercepat di dunia jauh lebih kecil daripada LHC.'],
    },
  ],
  tryThis: [
    'Ubah dorongan dari 0,5 menjadi 1 MeV. Berapa lama sekarang, dan apakah energi akhirnya berubah? (9,7 menit; tidak berubah)',
    'Cari medan magnet terkuat yang memberi energi akhir sekitar 3,5 TeV. (4,2 T)',
    'Pada detektor, cari dua tabrakan yang tidak menghasilkan muon. (nomor 9 dan 11)',
    'Pada tabrakan nomor 8, partikel mana yang tidak meninggalkan jejak di pelacak? (foton dan hadron netral)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bend'),
  sliders: [
    {
      id: 'mode',
      label: 'Yang diamati',
      kind: 'choice',
      options: [
        { value: 'bend', label: 'Magnet pembelok' },
        { value: 'collide', label: 'Cara menabrakkan' },
      ],
      default: 'bend',
    },
    range('field', 'Medan magnet penuh B', 'T', 1, 16, 0.1, 8.3),
    range('radius', 'Jari-jari lengkung r', 'km', 0.1, 10, 0.1, 2.8),
  ],
  lesson: [
    {
      heading: 'Momentum dari lengkungan',
      body: [
        'Gaya magnet q v B membuat proton berbelok dengan jari-jari r. Hubungan momentum dan jari-jarinya sangat sederhana, dan tetap berlaku pada laju mendekati cahaya.',
        'Bila momentum ditulis dalam GeV/c, B dalam tesla, dan r dalam meter, angkanya menjadi 0,2998. Satu GeV sama dengan 1,602 × 10⁻¹⁰ J.',
      ],
      formulas: ['p = q B r', 'p [GeV/c] = 0,2998 × B [T] × r [m]'],
      steps: [
        { text: 'B = 8,3 T dan r = 2.800 m:', formula: 'p = 0,2998 × 8,3 × 2.800 ≈ 6.970 GeV/c = 6,97 TeV/c' },
        { text: 'Rancangan LHC, 8,33 T dan 2.804 m:', formula: 'p = 7,00 TeV/c' },
      ],
    },
    {
      heading: 'Mengapa medannya harus dinaikkan?',
      body: [
        'Pipa tempat proton lewat tidak bisa bergeser, jadi r harus tetap. Karena p = q B r, medan harus naik seirama dengan momentum. Pemercepat seperti ini disebut sinkrotron.',
        'Bila medannya dibiarkan, lintasan proton makin lurus dan akhirnya menabrak dinding pipa. Garis jingga putus-putus menunjukkannya.',
      ],
      steps: [{ text: 'LHC menerima proton pada 450 GeV, jadi medannya mulai dari:', formula: '8,33 T × 450/7.000 = 0,54 T' }],
    },
    {
      heading: 'Lajunya mentok, energinya tidak',
      body: [
        'Saat masuk, proton sudah hampir secepat cahaya. Selama dipercepat, lajunya hampir tidak bertambah, tetapi momentum dan energinya naik lebih dari 15 kali.',
        'Pada energi seperti ini, energi hampir sama dengan momentum dikali c.',
      ],
      formulas: ['E² = (p c)² + (m c²)²', 'v / c = p c / E'],
      steps: [
        { text: 'Proton 6,97 TeV lebih lambat daripada cahaya hanya:', formula: '2,72 m/s' },
        { text: 'Setelah berlomba sejauh 1 km, ia tertinggal:', formula: '9,07 µm' },
        { text: 'Pada B = 1 T dan r = 0,1 km (30 GeV), lebih lambat:', formula: '147 km/s' },
      ],
    },
    {
      heading: 'Mengapa cincinnya besar?',
      body: ['Hanya ada dua jalan menuju momentum yang lebih besar: magnet yang lebih kuat atau jari-jari yang lebih besar. Medan yang kuat memerlukan kumparan superkonduktor yang sangat dingin, sekitar 1,9 K di LHC.'],
      steps: [{ text: 'Jari-jari dua kali lebih kecil dengan medan sama:', formula: 'momentum juga setengahnya, 3,48 TeV/c' }],
    },
    {
      heading: 'Diadu atau menembak sasaran diam?',
      body: [
        'Pilih "Cara menabrakkan". Bila satu berkas menabrak proton diam, momentum totalnya harus tetap ada sesudah tabrakan. Akibatnya sebagian besar energi terbuang untuk gerak maju bersama.',
        'Bila dua berkas yang sama diadu dari depan, jumlah momentumnya nol. Semua energinya bisa dipakai membuat partikel baru.',
      ],
      formulas: ['diadu: W = 2 E', 'sasaran diam: W = √(2 E m c² + 2 (m c²)²) ≈ √(2 E m c²)'],
      steps: [
        { text: 'Berkas 7 TeV diadu:', formula: 'W = 14 TeV' },
        { text: 'Berkas 7 TeV pada proton diam:', formula: 'W = √(2 × 7.000 × 0,938) ≈ 115 GeV' },
        { text: 'Berkas yang diperlukan agar sasaran diam memberi 14 TeV:', formula: 'sekitar 104.000 TeV = 104 PeV' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Cincin sungguhan tidak seluruhnya berisi magnet pembelok. Keliling LHC 26,7 km, sedangkan 2π × 2.804 m hanya 17,6 km. Sisanya untuk detektor, pendorong, dan magnet lain.',
        'Berkas juga harus dijaga tetap sempit dengan magnet pemfokus, yang tidak digambar di sini.',
      ],
    },
  ],
  tryThis: [
    'Dengan r = 2,8 km, berapa medan yang diperlukan untuk momentum sekitar 13,4 TeV/c? (16 T)',
    'Pilih B = 1 T dan r = 0,1 km, lalu tekan Mulai. Apakah laju proton masih terlihat bertambah? (ya, saat masuk baru 0,90 c)',
    'Pada "Cara menabrakkan", ubah r dari 2,8 menjadi 1,4 km. Energi yang diadu menjadi setengahnya. Bagaimana dengan sasaran diam? (dari 114 menjadi 80,9 GeV, hanya turun √2 kali)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tracks'),
  sliders: [
    {
      id: 'mode',
      label: 'Yang diamati',
      kind: 'choice',
      options: [
        { value: 'mass', label: 'Jejak dan massa' },
        { value: 'light', label: 'Radiasi sinkrotron' },
      ],
      default: 'mass',
    },
    range('field', 'Medan pelacak B (jejak)', 'T', 0.5, 4, 0.1, 3.8),
    range('error', 'Kesalahan lengkung Δs (jejak)', 'µm', 50, 1500, 50, 250),
    range('count', 'Banyak pasangan muon (jejak)', '', 100, 3000, 100, 1500),
    {
      id: 'particle',
      label: 'Partikel (radiasi)',
      kind: 'choice',
      options: [
        { value: 'electron', label: 'Elektron' },
        { value: 'proton', label: 'Proton' },
      ],
      default: 'electron',
    },
    range('beam', 'Energi berkas (radiasi)', 'GeV', 10, 150, 5, 100),
    range('radius', 'Jari-jari lengkung (radiasi)', 'km', 1, 10, 0.5, 3),
  ],
  lesson: [
    {
      heading: 'Membaca satu jejak',
      body: [
        'Pelacak berada di dalam medan magnet yang sejajar berkas. Jejak partikel bermuatan melengkung, dan jari-jarinya memberi momentum yang tegak lurus medan. Arah lengkungnya memberi tanda muatan: μ⁺ dan μ⁻ membelok berlawanan arah.',
        'Yang diukur sebenarnya adalah sagita s, yaitu seberapa jauh tengah jejak menyimpang dari garis lurus antara kedua ujungnya. L adalah panjang jejak di pelacak, di sini 1,1 m.',
      ],
      formulas: ['p = 0,2998 B R', 's ≈ L² / (8R) = 0,2998 B L² / (8p)'],
      steps: [
        { text: 'p = 5 GeV/c, B = 3,8 T:', formula: 'R = 4,4 m, s = 34,5 mm' },
        { text: 'p = 50 GeV/c:', formula: 's = 3,45 mm' },
      ],
    },
    {
      heading: 'Makin kencang, makin sulit diukur',
      body: ['Bila letak titik-titiknya meleset sehingga s salah sebesar Δs, momentumnya ikut salah dengan bagian yang sama. Karena s mengecil saat p membesar, ketelitian memburuk sebanding dengan p. Obatnya medan yang kuat dan pelacak yang lebar, sebab L dikuadratkan.'],
      formulas: ['Δp / p = Δs / s = 8 p Δs / (0,2998 B L²)'],
      steps: [
        { text: 'Δs = 250 µm, B = 3,8 T, p = 5 GeV/c:', formula: '0,250 / 34,5 = 0,73%' },
        { text: 'p = 50 GeV/c:', formula: '7,3%' },
      ],
    },
    {
      heading: 'Dari dua jejak ke satu massa',
      body: [
        'Partikel Υ (upsilon) terdiri dari kuark bottom dan antikuarknya. Ia langsung meluruh, antara lain menjadi μ⁺ dan μ⁻. Dari momentum dan arah kedua muon, massa induknya dihitung.',
        'Υ punya tiga keadaan yang massanya berdekatan: 9,46, 10,02, dan 10,36 GeV/c². Puncaknya hanya terpisah bila goyangan massanya jauh lebih kecil daripada jarak antarpuncak.',
      ],
      formulas: ['M² c<sup>4</sup> = (E<sub>1</sub> + E<sub>2</sub>)² − |p<sub>1</sub> + p<sub>2</sub>|² c²', 'ΔM / M ≈ (Δp / p) / √2 untuk dua muon yang sama'],
      steps: [
        { text: 'B = 3,8 T, Δs = 250 µm:', formula: 'ΔM ≈ 52 MeV/c²' },
        { text: 'Jarak Υ(2S) ke Υ(3S):', formula: '332 MeV/c², terpisah jelas' },
        { text: 'B = 1 T:', formula: 'ΔM ≈ 196 MeV/c², dua puncak itu melebur' },
      ],
    },
    {
      heading: 'Harga berputar: radiasi sinkrotron',
      body: [
        'Muatan yang berbelok dipercepat ke arah pusat, jadi ia memancarkan cahaya. Pilih "Radiasi sinkrotron". Cahayanya melesat searah gerak, seperti lumpur yang terlempar dari roda.',
        'Energi yang hilang tiap putaran sebanding dengan γ⁴. Karena γ = E/(m c²), pada energi yang sama partikel ringan rugi jauh lebih banyak.',
      ],
      formulas: ['U = e² γ⁴ / (3 ε<sub>0</sub> r)', 'elektron: U [keV] ≈ 88,5 × E⁴ [GeV⁴] / r [m]'],
      steps: [
        { text: 'Elektron 100 GeV, r = 3 km:', formula: '88,5 × 10⁸ / 3.000 ≈ 2,95 × 10⁶ keV = 2,95 GeV' },
        { text: 'Proton 7 TeV di LHC, r = 2.804 m:', formula: 'U ≈ 6,7 keV' },
        { text: 'Elektron dibanding proton pada energi sama:', formula: '(1.836)⁴ ≈ 1,1 × 10¹³ kali' },
      ],
    },
    {
      heading: 'Jadi elektron atau proton?',
      body: [
        'LEP, pendahulu LHC di terowongan yang sama, mengadu elektron dan positron sampai sekitar 100 GeV. Kehilangan hampir 3% tiap putaran membuatnya sulit melaju lebih jauh. Proton hampir tidak rugi, tetapi dibatasi oleh kekuatan magnet.',
        'Cahaya ini juga berguna. Sumber cahaya sinkrotron sengaja membelokkan elektron untuk mendapat sinar-X yang sangat terang, misalnya untuk mempelajari protein dan bahan baru.',
      ],
    },
    {
      heading: 'Mengenali partikel dengan cahaya Cherenkov',
      body: [
        'Jejak hanya memberi momentum. Untuk tahu jenisnya, lajunya juga perlu diukur. Partikel yang melaju lebih cepat daripada cahaya di dalam suatu bahan memancarkan cahaya berbentuk kerucut. Sudutnya memberi laju, lalu massanya didapat dari momentum.',
        'Ini tidak melanggar relativitas, karena cahaya di dalam bahan memang lebih lambat daripada c.',
      ],
      formulas: ['cos θ = 1 / (n β)', 'p<sub>ambang</sub> c = m c² / √(n² − 1)'],
      steps: [
        { text: 'Gas C₄F₁₀, n = 1,00137, ambang pion / kaon:', formula: '2,7 / 9,4 GeV/c' },
        { text: 'Pada 20 GeV/c, sudut pion / kaon:', formula: '2,97° / 2,64°' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Di sini semua gerak dianggap tegak lurus berkas, dan semua sumber kesalahan digabung menjadi satu angka Δs. Pada muon berenergi rendah, hamburan di bahan detektor sebenarnya lebih menentukan. Perbandingan tinggi ketiga puncak dipilih sebagai contoh.'],
    },
  ],
  tryThis: [
    'Dengan Δs = 250 µm, cari medan terkecil yang masih memisahkan ketiga puncak. (1,8 T)',
    'Kembali ke 3,8 T. Berapa Δs terbesar yang masih memisahkan ketiga puncak? (500 µm)',
    'Pada radiasi sinkrotron, elektron 100 GeV: gandakan jari-jari dari 3 menjadi 6 km. Berapa yang hilang sekarang? (1,47 GeV, setengahnya)',
    'Turunkan energi elektron dari 100 menjadi 50 GeV pada r = 3 km. Berapa kali lebih kecil kehilangannya? (16 kali: 184 MeV)',
  ],
};

const manifest: ModuleManifest = {
  id: 'accelerator',
  title: 'Pemercepat dan Detektor Partikel',
  summary: 'Dorong proton jutaan kali di dalam cincin raksasa, adu dua berkasnya, lalu baca jejak yang tertinggal di detektor.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
