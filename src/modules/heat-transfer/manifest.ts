import type { LevelConfig, ModuleManifest } from '@/core/types';
import { AIR_FLOWS, ROD_MATERIALS, WALL_MATERIALS, kText } from './scenes/view';

// Heat transfer module manifest (conduction, convection, radiation; steady state). Learner-facing text is a DRAFT: `reviewed`
// stays false per level until a physics reviewer has checked the physics and the wording. Formulas come from
// core/physics/heat-transfer.ts; conductivities k and convection coefficients h are rounded textbook values listed in
// scenes/view.ts. Numbers in the lessons match the screen. All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'hot',
  scene: () => import('./scenes/conduction'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan batang',
      kind: 'choice',
      options: ROD_MATERIALS.map((m) => ({ value: m.id, label: `${m.name} (k ≈ ${kText(m.k)} W/(m·K))` })),
      default: 'copper',
    },
    { id: 'length', label: 'Panjang batang (L)', kind: 'range', unit: 'm', min: 0.1, max: 1.0, step: 0.1, default: 0.5 },
    { id: 'area', label: 'Luas penampang (A)', kind: 'range', unit: 'cm²', min: 1, max: 20, step: 1, default: 10 },
    { id: 'hot', label: 'Suhu ujung panas (ujung dingin tetap 20 °C)', kind: 'range', unit: '°C', min: 40, max: 100, step: 5, default: 100 },
  ],
  lesson: [
    {
      heading: 'Tiga cara kalor berpindah',
      body: [
        'Kalor selalu mengalir dari tempat bersuhu tinggi ke tempat bersuhu rendah. Ada tiga caranya. Konduksi: kalor merambat lewat bahan tanpa bahannya ikut berpindah, misalnya gagang sendok logam yang ikut panas. Konveksi: kalor dibawa oleh fluida (udara atau air) yang bergerak. Radiasi: kalor dipancarkan sebagai gelombang elektromagnetik dan bisa melewati ruang hampa.',
        'Tingkat Dasar membahas konduksi, tingkat Menengah konveksi, dan tingkat Lanjut radiasi.',
      ],
    },
    {
      heading: 'Konduksi lewat batang',
      body: [
        'Partikel di ujung panas bergetar lebih kuat dan meneruskan sebagian energinya ke partikel di sebelahnya. Pada logam, elektron bebas juga ikut membawa energi, sehingga logam menghantarkan kalor dengan baik.',
        'Di simulasi kedua ujung batang dijaga pada suhu tetap. Setelah cukup lama tercapai keadaan tunak: suhu tiap titik tidak berubah lagi, dan laju kalor P (joule per detik, yaitu watt) sama di sepanjang batang. Laju kalor sebanding dengan konduktivitas termal k, luas penampang A, dan beda suhu ΔT, serta berbanding terbalik dengan panjang L.',
      ],
      formulas: ['P = k A ΔT / L'],
    },
    {
      heading: 'Hambatan termal',
      body: [
        'Rumus konduksi bisa ditulis seperti hukum Ohm. Beda suhu berperan seperti tegangan, laju kalor seperti arus, dan hambatan termal R seperti hambatan listrik. Batang yang panjang, tipis, atau dari bahan dengan k kecil memiliki R besar dan menghambat aliran kalor.',
        'Beda suhu 1 K sama besarnya dengan beda suhu 1 °C, jadi ΔT boleh dihitung dari suhu dalam derajat Celsius.',
      ],
      formulas: ['R = L / (k A)', 'P = ΔT / R'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: tembaga (k = 400 W/(m·K)), L = 0,5 m, A = 10 cm² = 0,0010 m², ujung 100 °C dan 20 °C.'],
      steps: [
        { text: 'Beda suhu:', formula: 'ΔT = 100 − 20 = 80 K' },
        { text: 'Hambatan termal:', formula: 'R = 0,5 / (400 × 0,0010) = 1,25 K/W' },
        { text: 'Laju kalor:', formula: 'P = 80 / 1,25 = 64,0 W' },
        { text: 'Dengan batang styrofoam (k = 0,033 W/(m·K)) yang ukurannya sama, R = 15.152 K/W dan P hanya 0,00528 W, sekitar 12 ribu kali lebih kecil.' },
      ],
    },
    {
      heading: 'Grafik suhu sepanjang batang',
      body: [
        'Pada keadaan tunak, suhu turun secara linear dari ujung panas ke ujung dingin, jadi grafiknya garis lurus. Kemiringannya adalah gradien suhu ΔT / L. Pada pengaturan awal gradiennya 80 K / 0,5 m = 160 K/m, dan suhu di tengah batang 60,0 °C, yaitu rata-rata kedua ujung.',
        'Garis lurus ini berlaku untuk bahan apa pun selama keadaannya tunak dan kalor tidak keluar lewat sisi batang. Bahan hanya menentukan berapa besar laju kalornya.',
      ],
    },
    {
      heading: 'Konduktor dan isolator',
      body: [
        'Logam seperti tembaga dan aluminium adalah konduktor kalor yang baik. Kaca, kayu, dan styrofoam adalah isolator: k-nya ratusan sampai puluhan ribu kali lebih kecil daripada tembaga. Styrofoam sangat kecil k-nya karena sebagian besar isinya udara yang terperangkap dalam gelembung kecil.',
        'Nilai k di simulasi adalah nilai buku teks yang dibulatkan. Nilai sebenarnya bergantung pada kemurnian bahan, suhu, dan jenisnya.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa hambatan termal R dan laju kalor P?',
    'Ganti bahan ke aluminium. Berapa laju kalor sekarang?',
    'Kembali ke tembaga, lalu ubah panjang menjadi 1,0 m. Apa yang terjadi pada P?',
    'Kembali ke L = 0,5 m dan naikkan luas penampang ke 20 cm². Berapa P?',
    'Turunkan suhu ujung panas ke 60 °C. Berapa ΔT dan P?',
    'Bandingkan P tembaga dan styrofoam pada pengaturan awal. Berapa kali lebih kecil laju kalor styrofoam?',
    'Apakah suhu di tengah batang berubah bila bahan diganti? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/wall'),
  sliders: [
    {
      id: 'material',
      label: 'Bahan dinding',
      kind: 'choice',
      options: WALL_MATERIALS.map((m) => ({ value: m.id, label: `${m.name} (k ≈ ${kText(m.k)} W/(m·K))` })),
      default: 'brick',
    },
    { id: 'thickness', label: 'Tebal dinding', kind: 'range', unit: 'cm', min: 0.5, max: 30, step: 0.5, default: 20 },
    {
      id: 'air',
      label: 'Udara luar',
      kind: 'choice',
      options: AIR_FLOWS.map((a) => ({ value: a.id, label: `${a.name} (h ≈ ${a.h} W/(m²·K))` })),
      default: 'still',
    },
    { id: 'inside', label: 'Suhu muka dalam (udara luar tetap 0 °C, luas 2,0 m²)', kind: 'range', unit: '°C', min: 10, max: 90, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Konveksi',
      body: [
        'Udara yang menyentuh permukaan hangat ikut menjadi hangat, lalu bergerak menjauh dan digantikan udara yang lebih dingin. Fluida yang bergerak inilah yang membawa kalor. Bila udara bergerak sendiri karena perbedaan suhu, disebut konveksi alami; bila didorong angin atau kipas, disebut konveksi paksa.',
        'Untuk perhitungan sederhana dipakai hukum pendinginan Newton: laju kalor sebanding dengan luas permukaan A dan beda suhu antara permukaan dan fluida. Koefisien konveksi h makin besar bila udara bergerak makin cepat. Di simulasi h hanya orde besar: udara diam 10, angin sepoi 25, dan angin kencang 50 W/(m²·K).',
      ],
      formulas: ['P = h A ΔT'],
      steps: [{ text: 'Contoh: permukaan 1 m² yang 50 K lebih panas dari udara diam:', formula: 'P = 10 × 1 × 50 = 500 W' }],
    },
    {
      heading: 'Dua hambatan seri',
      body: [
        'Kalor dari dalam ruangan harus melewati dinding (konduksi), lalu berpindah dari permukaan luar dinding ke udara (konveksi). Lapisan udara di dekat permukaan juga punya hambatan termal. Karena kalor melewati keduanya berurutan, kedua hambatan dijumlahkan seperti resistor seri.',
        'Pada keadaan tunak, laju kalor lewat dinding sama dengan laju kalor dari permukaan ke udara. Beda suhu total terbagi di antara keduanya sebanding dengan hambatannya.',
      ],
      formulas: [
        'R<sub>dinding</sub> = L / (k A)',
        'R<sub>udara</sub> = 1 / (h A)',
        'P = ΔT / (R<sub>dinding</sub> + R<sub>udara</sub>)',
        'T<sub>permukaan</sub> = T<sub>dalam</sub> − P R<sub>dinding</sub>',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: batu bata (k = 0,8 W/(m·K)) setebal 20 cm = 0,200 m, luas 2,0 m², udara diam (h = 10 W/(m²·K)), muka dalam 20 °C, udara luar 0 °C.'],
      steps: [
        { text: 'Hambatan dinding:', formula: 'R<sub>dinding</sub> = 0,200 / (0,8 × 2,0) = 0,125 K/W' },
        { text: 'Hambatan lapisan udara:', formula: 'R<sub>udara</sub> = 1 / (10 × 2,0) = 0,0500 K/W' },
        { text: 'Laju kalor:', formula: 'P = 20 / (0,125 + 0,0500) = 20 / 0,175 = 114,3 W' },
        { text: 'Suhu permukaan luar:', formula: 'T<sub>permukaan</sub> = 20 − 114,3 × 0,125 = 5,71 °C' },
        { text: 'Porsi beda suhu di dinding 0,125 / 0,175 = 71,4 %, sisanya 28,6 % jatuh di lapisan udara.' },
      ],
    },
    {
      heading: 'Bagian mana yang paling menghambat?',
      body: ['Hambatan yang lebih besar paling menentukan laju kalor. Bandingkan dua dinding berikut dengan udara diam dan muka dalam 20 °C.'],
      steps: [
        { text: 'Kaca tipis 0,5 cm: R dinding hanya 0,00250 K/W, jauh lebih kecil dari R udara 0,0500 K/W.', formula: 'P = 381,0 W, porsi di dinding 4,8 %' },
        { text: 'Di sini lapisan udara yang paling menghambat. Bila angin kencang, R udara turun menjadi 0,0100 K/W dan P naik menjadi 1.600,0 W.' },
        { text: 'Styrofoam 5 cm: R dinding 0,758 K/W, jauh lebih besar dari R udara.', formula: 'P = 24,8 W, porsi di dinding 93,8 %' },
        { text: 'Pada dinding isolator, angin hampir tidak mengubah laju kalor, karena hambatan terbesar ada di dinding.' },
      ],
    },
    {
      heading: 'Membaca grafik suhu',
      body: [
        'Garis kuning menunjukkan suhu dari dalam ke luar. Di dalam dinding suhu turun lurus, seperti batang di tingkat Dasar. Di lapisan udara suhu turun lagi dari suhu permukaan ke suhu udara luar. Lebar lapisan udara di gambar hanya gambaran; yang penting adalah besar penurunan suhunya.',
        'Bar di bawah gambar menunjukkan porsi beda suhu yang jatuh di dinding dan di lapisan udara. Konveksi sebenarnya bergantung pada bentuk permukaan dan pola aliran udara, jadi angka h di sini hanya perkiraan kasar.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa laju kalor, suhu permukaan luar, dan porsi beda suhu di dinding?',
    'Ganti udara luar menjadi angin kencang. Berapa P dan suhu permukaan luar sekarang?',
    'Pilih kaca setebal 0,5 cm dengan udara diam. Bagian mana yang paling menghambat kalor?',
    'Bandingkan styrofoam 5 cm dengan batu bata 20 cm (udara diam, 20 °C). Mana yang laju kalornya lebih kecil?',
    'Tipiskan batu bata dari 20 cm ke 10 cm. Apakah P menjadi dua kali? Mengapa tidak?',
    'Naikkan suhu muka dalam ke 40 °C. Berapa P? Apakah porsi beda suhu di dinding berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/radiation'),
  sliders: [
    { id: 'temperature', label: 'Suhu benda (T, lingkungan tetap 300 K, A = 1 m²)', kind: 'range', unit: 'K', min: 300, max: 6000, step: 100, default: 5800 },
    { id: 'emissivity', label: 'Emisivitas (ε)', kind: 'range', unit: '', min: 0.1, max: 1.0, step: 0.1, default: 1.0 },
  ],
  lesson: [
    {
      heading: 'Radiasi termal',
      body: [
        'Setiap benda yang suhunya di atas nol mutlak memancarkan gelombang elektromagnetik. Radiasi ini tidak memerlukan zat perantara, sehingga energi Matahari bisa sampai ke Bumi melewati ruang hampa. Benda pada suhu kamar memancar terutama di inframerah, yang tidak terlihat mata.',
      ],
    },
    {
      heading: 'Hukum Stefan-Boltzmann',
      body: [
        'Daya yang dipancarkan permukaan sebanding dengan luasnya dan dengan pangkat empat suhu mutlaknya. Emisivitas ε (0 sampai 1) menyatakan seberapa baik permukaan memancar dibanding benda hitam sempurna (ε = 1). Benda abu-abu di simulasi memiliki ε yang sama untuk semua panjang gelombang.',
        'Suhu harus dalam kelvin. Karena pangkat empat, suhu dua kali lipat membuat daya 16 kali lipat.',
      ],
      formulas: ['P = ε σ A T<sup>4</sup>', 'σ = 5,670374419 × 10<sup>−8</sup> W/(m²·K⁴)'],
    },
    {
      heading: 'Daya bersih',
      body: [
        'Benda juga menyerap radiasi dari lingkungannya. Benda abu-abu menyerap dengan emisivitas yang sama, jadi daya bersih yang dilepas bergantung pada selisih pangkat empat kedua suhu. Bila suhu benda sama dengan suhu lingkungan, daya bersihnya nol walaupun benda tetap memancar.',
      ],
      formulas: ['P<sub>bersih</sub> = ε σ A (T<sup>4</sup> − T<sub>s</sub><sup>4</sup>)'],
      steps: [
        { text: 'Contoh: ε = 0,9, A = 1 m², T = 400 K, lingkungan 300 K. Daya dipancarkan:', formula: 'P = 0,9 × σ × 1 × 400<sup>4</sup> = 1.306 W' },
        { text: 'Daya diserap dari lingkungan:', formula: '0,9 × σ × 1 × 300<sup>4</sup> = 413,4 W' },
        { text: 'Daya bersih:', formula: 'P<sub>bersih</sub> = 893,1 W' },
      ],
    },
    {
      heading: 'Hukum pergeseran Wien',
      body: [
        'Benda panas memancar di banyak panjang gelombang sekaligus, tetapi ada satu panjang gelombang dengan pancaran paling kuat. Makin panas benda, makin pendek panjang gelombang puncaknya.',
      ],
      formulas: ['λ<sub>maks</sub> = b / T', 'b = 2,897771955 × 10<sup>−3</sup> m·K'],
      steps: [
        { text: 'Benda pada suhu kamar, 300 K:', formula: 'λ<sub>maks</sub> = b / 300 K = 9,659 µm (inframerah)' },
        { text: 'Benda pada 3.000 K:', formula: 'λ<sub>maks</sub> = 965,9 nm (inframerah dekat)' },
        { text: 'Benda pada 5.800 K, kira-kira suhu permukaan Matahari:', formula: 'λ<sub>maks</sub> = 499,6 nm (cahaya tampak)' },
        { text: 'Puncak di cahaya hijau tidak berarti Matahari tampak hijau: Matahari memancarkan semua warna cahaya tampak sekaligus.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: T = 5.800 K, ε = 1,0, A = 1 m², lingkungan 300 K.'],
      steps: [
        { text: 'Daya dipancarkan:', formula: 'P = 1,0 × σ × 1 × 5.800<sup>4</sup> = 6,417 × 10<sup>7</sup> W' },
        { text: 'Daya diserap dari lingkungan hanya 459,3 W, jadi daya bersihnya juga 6,417 × 10<sup>7</sup> W bila dibulatkan ke empat angka penting.' },
        { text: 'Panjang gelombang puncak:', formula: 'λ<sub>maks</sub> = b / 5.800 K = 499,6 nm' },
      ],
    },
    {
      heading: 'Mengapa memakai skala log?',
      body: [
        'Dari 300 K ke 6.000 K suhu naik 20 kali, sehingga daya naik 20 pangkat 4 = 160.000 kali. Pada bar biasa, daya pada suhu kamar tidak akan terlihat. Karena itu bar daya di layar memakai skala log: setiap garis berarti 10 kali lipat. Pita panjang gelombang juga memakai skala log, dan warnanya hanya perkiraan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa daya yang dipancarkan dan panjang gelombang puncaknya?',
    'Turunkan suhu ke 300 K. Berapa daya bersih? Mengapa nilainya demikian?',
    'Bandingkan daya dipancarkan pada 300 K dan 600 K (ε = 1,0). Berapa kali lipat?',
    'Pada 1.000 K, ubah ε dari 1,0 ke 0,5. Apa yang terjadi pada daya dipancarkan?',
    'Atur T = 3.000 K. Di daerah mana panjang gelombang puncaknya?',
    'Cari suhu terendah di simulasi yang puncaknya sudah masuk cahaya tampak (di simulasi, cahaya tampak 380–750 nm). Berapa λmaks?',
    'Atur ε = 0,9 dan T = 400 K. Periksa bahwa daya bersih 893,1 W.',
  ],
};

const manifest: ModuleManifest = {
  id: 'heat-transfer',
  title: 'Perpindahan Kalor: Konduksi, Konveksi, dan Radiasi',
  summary:
    'Konduksi lewat batang dan hambatan termal R = L/(kA), dinding dengan lapisan udara luar sebagai hambatan seri (konveksi), serta radiasi benda abu-abu dengan hukum Stefan-Boltzmann dan pergeseran Wien.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
