import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Compton effect module manifest: wavelength shift, sharing of energy and momentum, and the relativistic limits. Learner-facing text
// is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the wording. Formulas come from
// core/physics/compton.ts (see docs/specs/2026-12-22-compton-design.md). Numbers in the lessons match the screen. Dasar and Menengah
// are animated; Lanjut is a static scene. Free electron at rest; no Klein-Nishina, no bound electrons, no detectors, no safety content (spec non-goals).

const source: Slider = {
  id: 'source',
  label: 'Sumber foton',
  kind: 'choice',
  options: [
    { value: 'visible', label: 'Cahaya hijau (550 nm)' },
    { value: 'xray', label: 'Sinar-X (71,1 pm)' },
    { value: 'gamma', label: 'Sinar gamma (662 keV)' },
  ],
  default: 'xray',
};
const angle: Slider = { id: 'angle', label: 'Sudut hamburan foton (θ)', kind: 'range', unit: '°', min: 0, max: 180, step: 15, default: 90 };
const energyMid: Slider = { id: 'energy', label: 'Energi foton datang (E)', kind: 'range', unit: 'keV', min: 10, max: 1000, step: 10, default: 100 };
const energyHigh: Slider = { id: 'energy', label: 'Energi foton datang (E)', kind: 'range', unit: 'keV', min: 10, max: 3000, step: 10, default: 660 };

const ROUNDING = 'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.';

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/shift'),
  sliders: [source, angle],
  lesson: [
    {
      heading: 'Foton menumbuk elektron',
      body: [
        'Cahaya, sinar-X, dan sinar gamma terdiri dari paket energi yang disebut foton. Foton tidak bermassa, tetapi membawa energi dan momentum.',
        'Karena membawa momentum, foton bisa menumbuk elektron seperti bola menumbuk bola lain. Setelah tumbukan, foton berbelok dan elektron terpental. Peristiwa ini disebut hamburan Compton.',
        'Sudut antara arah foton datang dan arah foton hambur disebut sudut hamburan θ (dibaca "teta").',
        'Tekan Mulai untuk melihat tumbukannya. Perhatikan bahwa gelombang foton baru memanjang setelah mengenai elektron. Laju elektron di gambar hanya ilustrasi.',
      ],
      formulas: ['E = h c / λ', 'p = h / λ = E / c'],
    },
    {
      heading: 'Panjang gelombang bertambah',
      body: [
        'Elektron yang terpental mengambil sebagian energi foton. Energi foton hambur jadi lebih kecil, dan panjang gelombangnya jadi lebih besar.',
        'Pertambahan panjang gelombang Δλ hanya bergantung pada sudut θ. Rumusnya memakai satu tetapan, yaitu panjang gelombang Compton elektron (sekitar 2,4263 pm). Tetapan ini ditulis λ dengan indeks C. Di dalam rumusnya, h adalah tetapan Planck, mₑ massa elektron, dan c laju cahaya.',
      ],
      formulas: ["Δλ = λ' − λ = λ<sub>C</sub> (1 − cos θ)", 'λ<sub>C</sub> = h / (m<sub>e</sub> c) = 2,4263 pm'],
      steps: [
        { text: 'θ = 0° (foton lurus):', formula: 'Δλ = 0' },
        { text: 'θ = 90°:', formula: 'Δλ = 2,4263 pm × (1 − 0) = 2,4263 pm' },
        { text: 'θ = 180° (foton berbalik), pergeseran terbesar:', formula: 'Δλ = 2,4263 pm × (1 − (−1)) = 4,8526 pm' },
        { text: 'Satu pikometer (pm) sama dengan 10⁻¹² m, atau seperseribu nanometer (nm).' },
      ],
    },
    {
      heading: 'Contoh: sinar-X',
      body: ['Sinar-X di layar mempunyai λ = 71,1 pm. Panjang gelombang ini mirip dengan yang dipakai Arthur Compton dalam percobaannya.'],
      steps: [
        { text: 'Panjang gelombang setelah terhambur 90°:', formula: "λ' = 71,1000 pm + 2,4263 pm = 73,5263 pm" },
        { text: 'Pergeseran relatifnya:', formula: 'Δλ/λ = 2,4263 / 71,1 = 3,413 × 10⁻²' },
        { text: 'Energi foton turun:', formula: "E = 17,4380 keV,  E' = 16,8626 keV" },
        { text: 'Perubahan sekitar 3 % ini bisa diukur dengan alat yang teliti.' },
      ],
    },
    {
      heading: 'Mengapa tidak terlihat pada cahaya tampak?',
      body: [
        'Pada sudut yang sama, Δλ sama besar untuk semua sumber. Bedanya terletak pada λ awal. Cahaya hijau mempunyai λ = 550 nm = 550.000 pm, jauh lebih besar daripada Δλ.',
      ],
      steps: [
        { text: 'Cahaya hijau, θ = 90°:', formula: "λ' = 550,002426 nm,  Δλ/λ = 4,411 × 10⁻⁶" },
        { text: 'Perubahannya hanya sekitar empat per sejuta, jadi warna cahaya tampak sama.' },
        { text: 'Sinar gamma 662 keV, θ = 90°:', formula: "λ = 1,8729 pm,  λ' = 4,2992 pm,  Δλ/λ = 1,296" },
        { text: 'Pada sudut 90° ini, pergeseran sinar gamma bahkan lebih besar daripada panjang gelombang awalnya. Makin pendek λ, makin besar pergeseran relatifnya.' },
      ],
    },
    {
      heading: 'Mengapa penting?',
      body: [
        'Menurut teori gelombang klasik, elektron bergetar mengikuti gelombang yang datang lalu memancarkan gelombang dengan panjang gelombang yang sama. Teori itu tidak bisa menjelaskan pergeseran yang bergantung pada sudut.',
        'Pada tahun 1923 Compton menjelaskan pergeseran itu dengan menganggap foton sebagai partikel yang punya energi dan momentum. Hasil ini menjadi bukti kuat bahwa cahaya juga bersifat partikel.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Elektron dianggap bebas dan mula-mula diam. Di dalam bahan, elektron terikat pada atom. Anggapan bebas cukup baik bila energi foton jauh lebih besar daripada energi ikat elektron, seperti pada sinar-X dan sinar gamma. Untuk cahaya tampak anggapan ini tidak tepat, jadi hasilnya di sini hanya untuk membandingkan besar pergeseran.',
        'Semua sudut bisa kamu pilih, tetapi pada kenyataannya peluang tiap sudut berbeda. Peluang itu dijelaskan oleh rumus Klein–Nishina, yang tidak dibahas di sini.',
        'Nilai 71,1 pm dan 662 keV adalah nilai yang dibulatkan.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (sinar-X, 90°), berapa Δλ dan berapa panjang gelombang foton hambur?',
    'Geser θ dari 0° ke 180°. Pada sudut berapa Δλ paling besar, dan berapa nilainya?',
    'Atur θ = 90°, lalu ganti sumber foton. Apakah Δλ berubah? Apakah Δλ/λ berubah?',
    'Pilih cahaya hijau dengan θ = 180°. Berapa Δλ/λ? Mengapa kedua batang tampak sama panjang?',
    "Dengan sinar-X, cari sudut yang memberi λ' = 72,3132 pm.",
    "Pilih sinar gamma dengan θ = 180°. Berapa kali lipat λ' dibandingkan λ?",
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/energy'),
  sliders: [energyMid, angle],
  lesson: [
    {
      heading: 'Dua hukum kekekalan',
      body: [
        'Hamburan Compton dihitung dengan dua hukum: energi total tetap dan momentum total tetap. Elektron mula-mula diam, jadi semua energi kinetik dan momentumnya setelah tumbukan berasal dari foton.',
        'Energi foton dinyatakan dalam kiloelektronvolt (keV). Momentum foton adalah E/c, jadi satuan yang praktis adalah keV/c. Foton 100 keV mempunyai momentum 100 keV/c.',
      ],
      formulas: ["E = E' + K", "<b>p</b> = <b>p'</b> + <b>p</b><sub>e</sub> (jumlah vektor)"],
    },
    {
      heading: 'Energi foton hambur',
      body: ['Rumus pergeseran panjang gelombang bisa ditulis dalam bentuk energi. Energi diam elektron mₑc² = 510,999 keV menjadi pembandingnya.'],
      formulas: ["E' = E / (1 + (E / m<sub>e</sub>c²)(1 − cos θ))", "K = E − E'"],
      steps: [
        { text: 'Foton 100 keV terhambur 90°:', formula: "E' = 100 / (1 + (100 / 510,999) × 1) = 83,633 keV" },
        { text: 'Energi kinetik elektron:', formula: 'K = 100 − 83,633 = 16,367 keV' },
        { text: 'Bagian energi yang diterima elektron:', formula: 'K/E = 0,1637' },
      ],
    },
    {
      heading: 'Sudut pental elektron',
      body: [
        'Foton hambur berbelok ke satu sisi, dan elektron terpental ke sisi lain dengan sudut φ (dibaca "fi"). Dengan begitu, momentum tegak lurus arah datang tetap nol.',
      ],
      formulas: ['cot φ = (1 + E / m<sub>e</sub>c²) tan(θ/2)'],
      steps: [
        { text: 'Untuk 100 keV dan 90°:', formula: 'cot φ = 1,1957 × tan 45° = 1,1957,  φ = 39,91°' },
        { text: 'Untuk 100 keV dan 30°:', formula: 'φ = 72,24°' },
        { text: 'Makin kecil sudut belok foton, makin dekat φ ke 90° (ke samping). Bila foton berbalik (180°), elektron bergerak lurus ke depan (φ = 0°).' },
      ],
    },
    {
      heading: 'Segitiga momentum',
      body: [
        "Panah p' dan pₑ yang disambung menghasilkan panah p. Ketiganya membentuk segitiga tertutup, tanda bahwa momentum kekal.",
        'Momentum elektron dihitung dari energi kinetiknya dengan rumus relativistik.',
        'Tekan Mulai: sebelum tumbukan seluruh energi dan momentum ada pada foton datang, dan baru terbagi dua saat tumbukan.',
      ],
      formulas: ['p<sub>e</sub> c = √(K² + 2 K m<sub>e</sub>c²)'],
      steps: [
        { text: 'Untuk 100 keV dan 90°:', formula: 'p<sub>e</sub> = √(16,367² + 2 × 16,367 × 510,999) = 130,363 keV/c' },
        { text: "Pada θ = 90°, p dan p' saling tegak lurus, jadi hasilnya bisa diperiksa dengan rumus Pythagoras:", formula: 'p<sub>e</sub> = √(100² + 83,633²) = 130,363 keV/c' },
        { text: 'Kedua cara memberi hasil yang sama: energi dan momentum sama-sama kekal.' },
      ],
    },
    {
      heading: 'Makin besar energi foton, makin besar bagian elektron',
      body: ['Bandingkan bagian energi yang diterima elektron pada sudut yang sama, θ = 90°.'],
      steps: [
        { text: 'Foton 10 keV:', formula: 'K = 0,1919 keV,  K/E = 0,0192' },
        { text: 'Foton 100 keV:', formula: 'K = 16,367 keV,  K/E = 0,1637' },
        { text: 'Foton 1.000 keV:', formula: 'K = 661,814 keV,  K/E = 0,6618' },
        { text: 'Bila E jauh lebih kecil daripada 511 keV, foton hampir tidak kehilangan energi. Bila E sebanding atau lebih besar, elektron mengambil bagian yang besar.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Elektron dianggap bebas dan mula-mula diam. Pada θ = 0° tidak ada hamburan: K = 0, dan sudut pental elektron tidak terdefinisi.',
        'Rumus ini memberi hasil untuk sudut yang kamu pilih, tetapi tidak memberi tahu seberapa sering sudut itu terjadi. Peluang tiap sudut (rumus Klein–Nishina) tidak dimodelkan.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (100 keV, 90°), berapa energi foton hambur dan energi kinetik elektron? Jumlahkan keduanya.',
    'Naikkan θ dari 15° ke 180° pada 100 keV. Apakah sudut pental φ membesar atau mengecil?',
    'Atur 100 keV dan θ = 180°. Berapa K, dan ke arah mana elektron terpental?',
    'Atur θ = 90°. Cari energi foton pada slider yang membuat K/E paling dekat dengan 0,5. Bandingkan dengan energi diam elektron.',
    "Atur 1.000 keV dan θ = 90°. Periksa dengan rumus Pythagoras bahwa pₑ sesuai dengan p dan p'.",
    'Atur θ = 0°. Apa yang terjadi pada elektron, dan mengapa φ tidak diberi nilai?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'angle',
  scene: () => import('./scenes/limits'),
  sliders: [energyHigh, angle],
  lesson: [
    {
      heading: 'Membaca grafik',
      body: [
        "Grafik menunjukkan energi foton hambur E' dan energi kinetik elektron K untuk semua sudut dari 0° sampai 180°. Pada setiap sudut, jumlah keduanya sama dengan E.",
        "Pada θ = 0°, E' = E dan K = 0. Saat θ bertambah, E' turun dan K naik. K paling besar pada θ = 180°, yaitu saat foton berbalik arah.",
      ],
      formulas: ["E' = E / (1 + ε(1 − cos θ)),  ε = E / m<sub>e</sub>c²"],
    },
    {
      heading: 'Elektron cepat memerlukan relativitas',
      body: ['Elektron bisa terpental dengan laju mendekati laju cahaya. Rumus K = ½mv² tidak berlaku lagi, jadi lajunya dihitung dari faktor Lorentz γ.'],
      formulas: ['γ = 1 + K / m<sub>e</sub>c²', 'β = v / c = √(1 − 1/γ²)'],
      steps: [
        { text: 'Foton 660 keV, θ = 90°:', formula: 'K = 371,990 keV,  γ = 1 + 371,990 / 510,999 = 1,7280' },
        { text: 'Laju elektron:', formula: 'β = √(1 − 1/1,7280²) = 0,8155' },
        { text: 'Rumus klasik ½mv² memberi hasil yang mustahil, lebih cepat daripada cahaya:', formula: 'v/c = √(2 × 371,990 / 510,999) = 1,207' },
        { text: 'Untuk foton 10 keV pada θ = 180°, β hanya 0,0384. Di sini rumus klasik masih sangat dekat.' },
      ],
    },
    {
      heading: 'Hamburan balik',
      body: ["Pada θ = 180°, cos θ = −1. Energi foton hambur mencapai nilai terkecilnya."],
      formulas: ["E'(180°) = E / (1 + 2ε)"],
      steps: [
        { text: 'Foton 660 keV:', formula: "E'(180°) = 184,194 keV" },
        { text: 'Foton 1.000 keV:', formula: "E'(180°) = 203,504 keV" },
        { text: 'Foton 3.000 keV:', formula: "E'(180°) = 235,447 keV" },
        { text: 'Bila ε sangat besar, angka 1 pada penyebut bisa diabaikan:', formula: "E'(180°) → E / (2E / m<sub>e</sub>c²) = m<sub>e</sub>c² / 2 = 255,5 keV" },
        { text: "Seberapa besar pun energi foton datang, energi foton yang berbalik selalu kurang dari 255,5 keV." },
      ],
    },
    {
      heading: 'Tepi Compton',
      body: ['Energi kinetik terbesar yang bisa diterima elektron disebut tepi Compton. Nilainya dicapai pada hamburan balik.'],
      formulas: ["K<sub>maks</sub> = E − E'(180°) = E · 2ε / (1 + 2ε)"],
      steps: [
        { text: 'Foton 660 keV:', formula: 'ε = 1,2916,  K<sub>maks</sub> = 660 × 2,5832 / 3,5832 = 475,806 keV' },
        { text: 'Bagian terbesarnya:', formula: 'K<sub>maks</sub>/E = 0,7209' },
        { text: 'Foton 100 keV memberi 0,2813 dan foton 3.000 keV memberi 0,9215. Bagian ini mendekati 1, tetapi tidak pernah mencapainya.' },
      ],
    },
    {
      heading: 'Mengapa elektron tidak bisa menerima semua energi?',
      body: ['Andaikan foton lenyap dan seluruh energinya menjadi energi kinetik elektron bebas. Periksa apakah momentumnya cocok.'],
      steps: [
        { text: 'Kekekalan energi memberi:', formula: 'K = E' },
        { text: 'Kekekalan momentum memberi:', formula: 'p<sub>e</sub> c = E' },
        { text: 'Hubungan relativistik untuk elektron:', formula: '(p<sub>e</sub> c)² = K² + 2 K m<sub>e</sub>c²' },
        { text: 'Gabungkan ketiganya:', formula: 'E² = E² + 2 E m<sub>e</sub>c²,  jadi 2 E m<sub>e</sub>c² = 0' },
        { text: 'Ini mustahil karena E dan mₑc² tidak nol. Jadi harus selalu ada foton hambur yang membawa sisa energi dan momentum.' },
        { text: 'Pada efek fotolistrik foton bisa diserap seluruhnya karena elektronnya terikat. Atom atau logam ikut menerima momentum.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Elektron dianggap bebas dan mula-mula diam. Kurva di layar menunjukkan energi pada tiap sudut, bukan peluang terjadinya sudut itu. Peluangnya dijelaskan oleh rumus Klein–Nishina, yang tidak dimodelkan.',
        'Pada energi foton yang tinggi, proses lain juga bisa terjadi antara foton dan bahan. Proses itu tidak dibahas di sini.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (660 keV, 90°), berapa K dan β elektron?',
    "Atur 660 keV dan θ = 180°. Cocokkan K dan E' dengan K maks dan E'(180°).",
    "Naikkan E dari 100 keV ke 3.000 keV. Apakah E'(180°) pernah melewati 255,5 keV?",
    "Cari energi terkecil pada slider yang membuat K maks lebih besar daripada E'(180°). Bandingkan dengan mₑc²/2.",
    'Atur 3.000 keV dan θ = 180°. Berapa β elektron? Mengapa tidak pernah mencapai 1?',
    'Bandingkan bentuk kurva K untuk 10 keV dan 3.000 keV. Pada energi mana elektron sudah menerima lebih dari setengah energi foton pada θ = 45°?',
  ],
};

const manifest: ModuleManifest = {
  id: 'compton',
  title: 'Efek Compton: Hamburan Foton oleh Elektron',
  summary: 'Tumbukkan foton dengan elektron, lalu lihat panjang gelombangnya bertambah dan energinya terbagi menurut sudut hamburan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
