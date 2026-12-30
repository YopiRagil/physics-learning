import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// Numbers follow src/core/physics/neutrino.ts; sources in docs/specs/2026-12-30-neutrino-design.md.
const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({ id, label, kind: 'choice', options: options.map(([v, text]) => ({ value: v, label: text })), default: value });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/through'),
  sliders: [
    choice('target', 'Yang ditembus', [['hand', 'Tanganmu'], ['earth', 'Seluruh Bumi'], ['lead', 'Timbal yang sangat tebal']]),
    choice('hour', 'Tangan: waktu', [['day', 'Siang'], ['night', 'Malam']]),
    range('years', 'Tangan: lama menunggu', 'tahun', 5, 80, 5, 20),
    range('area', 'Bumi: luas bidang', 'cm²', 1, 10, 1, 2),
    range('thickness', 'Timbal: tebal', 'tahun cahaya', 0.5, 20, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Hujan yang tidak terasa',
      body: [
        'Matahari bersinar karena inti-inti hidrogen bergabung di pusatnya. Setiap penggabungan juga melepas partikel sangat ringan yang tidak bermuatan. Namanya neutrino.',
        'Tiap detik sekitar 65 miliar neutrino menembus setiap sentimeter persegi di Bumi. Lewat telapak tanganmu yang luasnya kira-kira 100 cm², jumlahnya 6,5 triliun tiap detik.',
      ],
      steps: [{ text: 'Banyaknya yang lewat tangan tiap detik:', formula: '65 miliar × 100 = 6.500 miliar = 6,5 triliun' }],
    },
    {
      heading: 'Mengapa tidak terasa?',
      body: [
        'Atom hampir seluruhnya ruang kosong, dan neutrino tidak ditarik atau ditolak oleh listrik di dalamnya. Ia hanya bereaksi lewat gaya lemah, yang jangkauannya sangat pendek. Jadi hampir semuanya lewat begitu saja.',
        'Pada hitungan ini, satu neutrino Matahari menabrak elektron atau inti atom di tanganmu rata-rata sekali dalam 2,3 tahun. Karena tabrakannya begitu jarang dan begitu lemah, tubuh tidak merasakannya.',
      ],
    },
    {
      heading: 'Malam hari pun sama',
      body: [
        'Pada malam hari, Matahari ada di balik Bumi. Neutrinonya menembus Bumi lebih dulu, lalu menembus kasur dan tubuhmu dari bawah. Jumlahnya hampir sama dengan siang hari.',
        'Dari sekitar 38 miliar neutrino yang masuk lewat tengah Bumi, rata-rata hanya satu yang menabrak sesuatu. Itu pun umumnya hanya berbelok.',
      ],
    },
    {
      heading: 'Kalau temboknya timbal?',
      body: [
        'Satu tahun cahaya adalah jarak yang ditempuh cahaya selama setahun, sekitar 9,5 triliun kilometer. Agar separuh neutrino Matahari yang paling umum menabrak sesuatu, timbalnya harus setebal kira-kira 5 tahun cahaya. Bila tebalnya satu tahun cahaya, 87% lolos tanpa satu tabrakan pun.',
        'Angka ini bergantung pada energi neutrino. Makin besar energinya, makin mudah ia menabrak.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Semua neutrino dianggap berenergi 0,27 MeV dan berjenis elektron. Sebagian neutrino Matahari berenergi lebih besar, dan sebagian sudah berganti jenis di jalan. Karena itu angkanya hanya perkiraan. Waktu tabrakan di layar adalah contoh acak yang tetap.'],
    },
  ],
  tryThis: [
    'Pilih Tanganmu dan tunggu 40 tahun. Berapa rata-rata tabrakannya? (17,2 kali.)',
    'Ganti Siang menjadi Malam. Apakah rata-ratanya berubah? (Tidak. Bumi hampir tidak menghalangi.)',
    'Pilih Seluruh Bumi dengan bidang 1 cm². Berapa yang menabrak tiap detik? (Rata-rata 1,7, dari 65 miliar yang datang.)',
    'Pilih Timbal. Setebal apa agar separuh neutrino menabrak? (5 tahun cahaya.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/catch'),
  sliders: [
    choice('topic', 'Percobaan', [['count', 'Menunggu tabrakan'], ['cone', 'Kerucut cahaya'], ['ring', 'Cincin di dinding']]),
    range('mass', 'Menunggu: massa air', 'ribu ton', 0.5, 50, 0.5, 22.5),
    range('energy', 'Menunggu: energi neutrino', 'MeV', 2, 15, 0.5, 10),
    range('beta', 'Kerucut: laju partikel', 'c', 0.6, 0.99, 0.01, 0.98),
    choice('kind', 'Cincin: partikel', [['muon', 'Muon'], ['electron', 'Elektron']]),
    range('distance', 'Cincin: jarak ke dinding', 'm', 3, 8, 1, 7),
    range('tilt', 'Cincin: arah naik', '°', 0, 15, 5, 0),
  ],
  lesson: [
    {
      heading: 'Menangkap yang hampir tidak bisa ditangkap',
      body: [
        'Peluang satu neutrino menabrak sangat kecil, tetapi tidak nol. Jadi caranya: sediakan sasaran sebanyak mungkin, lalu tunggu.',
        'Tabrakan yang bisa dilihat di sini adalah tabrakan dengan elektron. φ adalah banyaknya neutrino yang datang tiap cm² tiap detik. σ adalah penampang tabrakan, yaitu luas sasaran yang setara untuk satu elektron. n adalah banyaknya elektron di dalam tangki, dan t lama menunggu.',
      ],
      formulas: ['N = φ σ n t'],
      steps: [
        { text: 'Satu gram air berisi 3,34 × 10²³ elektron. Dalam 22,5 ribu ton air:', formula: 'n = 7,52 × 10<sup>33</sup>' },
        { text: 'Neutrino berenergi tinggi dari Matahari, 10 MeV:', formula: 'φ = 5,25 × 10<sup>6</sup> /(cm² s), σ = 9,21 × 10<sup>−44</sup> cm²' },
        { text: 'Dalam satu hari, 86.400 s:', formula: 'N = 314 tabrakan' },
      ],
    },
    {
      heading: 'Yang terlihat lebih sedikit',
      body: [
        'Super-Kamiokande di Jepang memakai 22,5 ribu ton air di bagian yang dihitung. Peneliti memperkirakan sekitar 300 tabrakan tiap hari dari neutrino jenis ini, tetapi hanya sekitar 20 yang teramati. Banyak elektron terlalu lemah untuk dilihat, dan sebagian neutrino sudah berganti jenis.',
        'Detektor seperti ini dibangun jauh di bawah tanah. Batuan di atasnya menahan sinar kosmik yang bisa mengganggu, sedangkan neutrino tetap lewat.',
      ],
    },
    {
      heading: 'Makin besar energi, makin mudah menabrak',
      body: ['Pada energi beberapa MeV ke atas, penampang tabrakan dengan elektron naik hampir sebanding dengan energi. Dari 5 MeV ke 10 MeV, banyaknya tabrakan menjadi sekitar 2,1 kali.'],
    },
    {
      heading: 'Lebih cepat daripada cahaya di air',
      body: [
        'Elektron yang tertabrak terpental hampir secepat cahaya. Di dalam air, cahaya sendiri hanya berjalan 0,75 c. Jadi elektron itu mendahului cahaya yang dipancarkannya, seperti perahu cepat yang meninggalkan gelombang berbentuk V.',
        'Gelombang cahaya dari semua titik di jalurnya bertumpuk menjadi kerucut. Inilah cahaya Cherenkov, yang tampak kebiruan.',
      ],
      formulas: ['syarat: β &gt; 1/n', 'cos θ = 1 / (n β)'],
      steps: [
        { text: 'Ambang di air, n = 1,33:', formula: 'β = 0,752' },
        { text: 'Laju 0,98 c:', formula: 'cos θ = 1/(1,33 × 0,98), jadi θ = 39,9°' },
        { text: 'Laju hampir c:', formula: 'θ = 41,2°' },
      ],
    },
    {
      heading: 'Cincin yang bercerita',
      body: [
        'Kerucut cahaya itu mengenai dinding tangki sebagai cincin. Ribuan sensor mencatatnya. Letak cincin memberi arah partikel, dan arah itu dekat dengan arah datang neutrinonya. Dengan cara ini Matahari bisa "dipotret" dari bawah tanah.',
        'Bentuk cincin memberi jenis partikelnya. Muon berjalan hampir lurus, sehingga tepi luar cincinnya tajam. Elektron memicu banyak jejak kecil yang sedikit menyimpang, sehingga cincinnya kabur.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Tangki di layar tidak sebanding, dan energi semua neutrino dianggap sama. Partikel sungguhan melambat di air, sehingga sudutnya mengecil di ujung jejak. Penyimpangan jejak elektron 0,12 rad adalah angka contoh.'],
    },
  ],
  tryThis: [
    'Pada Menunggu tabrakan, kurangi air dari 22,5 menjadi 1 ribu ton. Berapa tabrakan tiap hari yang tersisa? (14.)',
    'Dengan air 22,5 ribu ton, energi berapa yang memberi tepat di atas 200 tabrakan tiap hari? (6,5 MeV.)',
    'Pada Kerucut cahaya, berapa laju terkecil di slider yang menghasilkan cahaya? (0,76 c, sudutnya 8,4°.)',
    'Pada laju 0,76 c itu, bandingkan energi gerak elektron dan muon. (0,28 MeV dan 57 MeV.)',
    'Pada Cincin di dinding, ubah jarak dari 7 menjadi 4 m. Berapa jari-jari cincinnya? (Dari 6,1 menjadi 3,5 m.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/flavour'),
  sliders: [
    choice('topic', 'Asal neutrino', [['reactor', 'Reaktor'], ['air', 'Udara di atas Bumi'], ['sun', 'Matahari']]),
    range('distance', 'Reaktor: jarak', 'km', 5, 300, 5, 65),
    range('energy', 'Reaktor: energi', 'MeV', 2, 8, 0.5, 4),
    range('spread', 'Reaktor: sebaran energi', '%', 0, 30, 5, 0),
    range('angle', 'Udara: arah datang (0 = atas)', '°', 0, 180, 5, 180),
    range('airEnergy', 'Udara: energi', 'GeV', 1, 30, 1, 25),
    range('sunEnergy', 'Matahari: energi', 'MeV', 0.3, 15, 0.1, 10),
  ],
  lesson: [
    {
      heading: 'Tiga jenis, tiga massa',
      body: [
        'Neutrino punya tiga jenis: elektron, muon, dan tau. Jenis menentukan partikel apa yang muncul saat ia menabrak. Tetapi yang berjalan dengan irama tetap bukan jenisnya, melainkan tiga keadaan bermassa tertentu.',
        'Setiap jenis adalah campuran keadaan massa. Seberapa kuat campurannya dinyatakan dengan sudut campur θ. Selama perjalanan, gelombang tiap massa bergetar dengan irama yang sedikit berbeda, sehingga campurannya bergeser. Saat diukur, neutrino bisa muncul sebagai jenis lain.',
      ],
    },
    {
      heading: 'Rumus dua jenis',
      body: ['Bila hanya dua massa yang berperan, peluang untuk tetap berjenis sama berayun terhadap L/E. L dalam km, E dalam GeV, dan Δm² = m₂² − m₁² dalam eV².'],
      formulas: ['P = 1 − sin²2θ · sin²(1,267 Δm² L / E)'],
      steps: [
        { text: 'Titik terendah pertama:', formula: '1,267 Δm² L / E = π/2' },
        { text: 'Reaktor, Δm² = 7,49 × 10⁻⁵ eV², E = 0,004 GeV:', formula: 'L = 1,571 × 0,004 / (1,267 × 7,49 × 10<sup>−5</sup>) = 66 km' },
        { text: 'Di sana yang tetap hanya:', formula: '1 − 0,851 = 0,149, sekitar 15%' },
      ],
    },
    {
      heading: 'Mengapa ini berarti bermassa',
      body: [
        'Bila semua massa sama, termasuk bila semuanya nol, maka Δm² = 0. Iramanya sama, tidak ada yang bergeser, dan P selalu 1. Jadi jenis yang berganti di ruang hampa membuktikan bahwa paling sedikit dua neutrino bermassa.',
        'Yang terukur hanya selisih kuadrat massanya. Dari Δm² sekitar 2,5 × 10⁻³ eV², yang paling berat sedikitnya 0,05 eV. Itu sekitar sepuluh juta kali lebih ringan daripada elektron.',
      ],
    },
    {
      heading: 'Energi yang beragam menghapus pola',
      body: ['Reaktor memancarkan antineutrino dengan banyak energi. Tiap energi punya panjang ayunan sendiri. Makin jauh, makin acak fasenya, dan rata-ratanya mendekati 1 − ½ sin²2θ, sekitar 57%. KamLAND di Jepang, yang rata-rata 180 km dari reaktor, melihat ayunannya dengan mengurutkan data menurut L/E. JUNO di Tiongkok dibangun pada 52,5 km, dekat titik terendah pertama.'],
    },
    {
      heading: 'Dari atas dan dari bawah',
      body: [
        'Sinar kosmik yang menabrak udara menghasilkan neutrino muon di segala arah. Yang datang dari atas hanya berjalan sekitar 15 km. Yang datang dari bawah menembus Bumi sejauh 12.757 km, sehingga sempat berganti jenis, terutama menjadi jenis tau.',
        'Super-Kamiokande menemukan lebih sedikit neutrino muon dari bawah daripada dari atas. Untuk energi beberapa GeV, yang dari bawah tinggal sekitar separuh.',
      ],
    },
    {
      heading: 'Neutrino Matahari yang "hilang"',
      body: [
        'Percobaan Homestake sejak akhir 1960-an hanya mendapat sekitar sepertiga neutrino Matahari yang diperkirakan. Detektor SNO di Kanada kemudian menghitung semua jenis sekaligus. Jumlah totalnya cocok dengan perkiraan, dan sekitar 34% yang masih berjenis elektron. Jadi mereka tidak hilang, hanya berganti jenis.',
        'Di pusat Matahari, elektron yang rapat mengubah campurannya (efek MSW). Neutrino berenergi tinggi keluar hampir seluruhnya sebagai satu keadaan massa, dan peluangnya terlihat sebagai jenis elektron adalah sin²θ, sekitar 31%. Pada energi rendah pengaruh ini kecil dan peluangnya mendekati 57%.',
      ],
    },
    {
      heading: 'Tiba sebelum cahaya',
      body: [
        'Pada 1987 sebuah bintang meledak sekitar 168.000 tahun cahaya dari sini. Tiga detektor menangkap sekitar dua lusin neutrinonya, dua sampai tiga jam sebelum cahayanya terlihat. Neutrino tidak lebih cepat daripada cahaya. Ia hanya lolos lebih dulu dari dalam bintang, sedangkan cahaya baru keluar setelah gelombang kejut sampai ke permukaan.',
        'Massa yang kecil membuat neutrino sedikit terlambat. Untuk 1 eV dan 10 MeV, keterlambatannya hanya 0,027 detik setelah 168.000 tahun.',
      ],
      formulas: ['Δt ≈ (L / 2c) (m c² / E)²'],
    },
    {
      heading: 'Batas model',
      body: ['Setiap topik hanya memakai dua jenis. Perhitungan lengkap memakai tiga jenis, dan sudut campur ketiga menambah riak kecil. Urutan massa neutrino dan massa pastinya belum diketahui.'],
    },
  ],
  tryThis: [
    'Pada Reaktor, 4 MeV dan satu energi, di jarak berapa yang tetap paling sedikit? (65 km di slider, sekitar 15%.)',
    'Naikkan energinya menjadi 8 MeV. Ke mana titik terendahnya pindah? (Ke sekitar 130 km, dua kali lebih jauh.)',
    'Pada 300 km, 4 MeV, naikkan sebaran energi dari 0 menjadi 30%. Mendekati berapa peluangnya? (Sekitar 57%, ayunannya hilang.)',
    'Pada Udara dengan 25 GeV, bandingkan arah 0° dan 180°. (Lebih dari 99,9% dan 9,9%.)',
    'Pada Matahari, pada energi berapa tepat separuh yang tetap jenis elektron? (Sekitar 1,9 MeV.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'neutrino',
  title: 'Neutrino: Partikel yang Menembus Bumi',
  summary: 'Lihat neutrino Matahari menembus tangan dan Bumi, tangkap segelintir dengan tangki air raksasa, lalu ikuti jenisnya yang berganti di perjalanan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
