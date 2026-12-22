import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Hubble's law and basic cosmology module manifest: recession speed v = H0 d with low redshift and the shifted H-alpha line, the
// age of a flat universe with matter and a cosmological constant with its scale factor, and the distance measures (comoving,
// luminosity, angular diameter), the lookback time and the distance modulus. Learner-facing text is a DRAFT: `reviewed` stays
// false per level until a physics reviewer has checked the physics and the wording. Formulas come from
// core/physics/cosmology.ts (see docs/specs/2026-12-22-cosmology-design.md); numbers in the lessons match the screen. All levels
// are static scenes. No forecast of the fate of the universe (spec non-goal).

const hubble: Slider = { id: 'hubble', label: 'Konstanta Hubble (H₀)', kind: 'range', unit: 'km/s/Mpc', min: 60, max: 80, step: 1, default: 70 };
const distance: Slider = { id: 'distance', label: 'Jarak galaksi (d)', kind: 'range', unit: 'Mpc', min: 10, max: 400, step: 10, default: 100 };
const matter: Slider = { id: 'matter', label: 'Fraksi materi (Ωm)', kind: 'range', unit: '', min: 0.1, max: 1, step: 0.05, default: 0.3 };
const redshift: Slider = { id: 'redshift', label: 'Pergeseran merah (z)', kind: 'range', unit: '', min: 0.1, max: 2, step: 0.1, default: 1 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'distance',
  scene: () => import('./scenes/law'),
  sliders: [hubble, distance],
  lesson: [
    {
      heading: 'Galaksi-galaksi saling menjauh',
      body: [
        'Cahaya dari galaksi-galaksi yang jauh menunjukkan bahwa hampir semuanya menjauh dari kita. Makin jauh sebuah galaksi, makin cepat ia menjauh. Hubungan ini disebut hukum Hubble.',
        'Jarak galaksi diukur dalam megaparsek (Mpc). Satu megaparsek kira-kira 3,2616 juta tahun cahaya. H₀ disebut konstanta Hubble dan satuannya km/s per Mpc: setiap tambahan jarak 1 Mpc menambah laju menjauh sebesar H₀ km/s.',
      ],
      formulas: ['v = H<sub>0</sub> d'],
      steps: [
        { text: 'Pengaturan awal, H₀ = 70 km/s/Mpc dan d = 100 Mpc (326,2 juta tahun cahaya):', formula: 'v = 70 × 100 = 7.000 km/s' },
        { text: 'd = 400 Mpc (1.304,6 juta tahun cahaya):', formula: 'v = 70 × 400 = 28.000 km/s' },
        { text: 'Jarak empat kali lipat, laju juga empat kali lipat. Grafik v terhadap d berupa garis lurus dengan kemiringan H₀.' },
      ],
    },
    {
      heading: 'Tidak ada pusat pemuaian',
      body: [
        'Apakah berarti kita berada di pusat alam semesta? Tidak. Ambil galaksi A pada jarak 100 Mpc dan galaksi B pada 200 Mpc di arah yang sama, dengan H₀ = 70 km/s/Mpc. Dari kita, A menjauh 7.000 km/s dan B menjauh 14.000 km/s.',
        'Dilihat dari galaksi A, B berjarak 100 Mpc dan menjauh 14.000 − 7.000 = 7.000 km/s. Itu sama persis dengan hukum Hubble yang kita lihat. Pengamat di galaksi mana pun melihat galaksi lain menjauh dengan pola yang sama, jadi tidak ada titik pusat pemuaian. Yang memuai adalah jarak antargalaksi.',
      ],
    },
    {
      heading: 'Pergeseran merah',
      body: [
        'Cahaya galaksi yang menjauh tiba dengan panjang gelombang yang lebih panjang, bergeser ke arah merah. Besar pergeseran ditulis sebagai pergeseran merah z. Garis hidrogen-alfa (Hα), yang di laboratorium panjang gelombangnya 656,3 nm (nilai yang dibulatkan), teramati pada λ = λ₀(1 + z).',
        'Untuk galaksi dekat, z kira-kira sama dengan v dibagi laju cahaya c = 299.792 km/s. Pendekatan ini cukup baik bila z kecil; makin mendekati 0,1 dan lebih besar, makin kasar. Untuk z besar, hubungan z dengan jarak dibahas di tingkat Lanjut.',
      ],
      formulas: ['z ≈ v / c', 'λ = λ<sub>0</sub> (1 + z)'],
      steps: [
        { text: 'Pengaturan awal, v = 7.000 km/s:', formula: 'z ≈ 7.000 / 299.792 = 0,02335,  λ = 656,3 × 1,02335 = 671,6 nm' },
        { text: 'd = 400 Mpc, v = 28.000 km/s:', formula: 'z ≈ 0,09340,  λ = 717,6 nm' },
        { text: 'H₀ = 60 km/s/Mpc dan d = 10 Mpc, v = 600 km/s:', formula: 'z ≈ 0,002001,  λ = 657,6 nm (bergeser hanya 1,3 nm)' },
        { text: 'Pada jarak sedekat ini gerak galaksi sendiri (beberapa ratus km/s) bisa sebanding dengan v, jadi hukum Hubble kurang berguna di sini.' },
        { text: 'H₀ = 80 km/s/Mpc dan d = 400 Mpc memberi v = 32.000 km/s, z ≈ 0,1067, dan λ = 726,4 nm. Di sini z sudah di atas 0,1, jadi z ≈ v/c makin kasar.' },
      ],
    },
    {
      heading: 'Berapa nilai H₀?',
      body: [
        'Nilai H₀ yang diperoleh dari berbagai metode pengukuran berbeda, sekitar 67 sampai 73 km/s/Mpc. Perbedaan ini sedang diteliti dan sering disebut ketegangan Hubble. Rentang slider 60 sampai 80 km/s/Mpc hanya ilustrasi supaya efek H₀ mudah dilihat.',
        'Jarak galaksi diukur dengan cara lain, misalnya dengan bintang yang terang aslinya diketahui. Cara-cara ini hanya disebut di sini dan tidak dimodelkan.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model ini mengabaikan gerak galaksi sendiri di dalam gugusnya, yang menambah atau mengurangi laju beberapa ratus km/s. Gambar galaksi dan panjang panah tidak berskala; warna bilah spektrum hanya skema.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (H₀ = 70 km/s/Mpc, d = 100 Mpc), berapa laju menjauh dan panjang gelombang Hα yang teramati?',
    'Ubah d ke 400 Mpc. Berapa kali lipat laju menjauhnya dibanding pada 100 Mpc?',
    'Atur H₀ = 80 km/s/Mpc dan d = 400 Mpc. Berapa z dan λ? Mengapa muncul catatan bahwa z = v/c hanya pendekatan?',
    'Atur H₀ = 60 km/s/Mpc dan d = 10 Mpc. Berapa nm garis Hα bergeser?',
    'Galaksi A berjarak 100 Mpc dan B berjarak 200 Mpc di arah yang sama (H₀ = 70 km/s/Mpc). Berapa laju B dilihat dari A?',
    'Pada grafik v terhadap d, apa yang berubah ketika H₀ dinaikkan dari 60 ke 80 km/s/Mpc?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'matter',
  scene: () => import('./scenes/age'),
  sliders: [hubble, matter],
  lesson: [
    {
      heading: 'Waktu Hubble: perkiraan pertama usia',
      body: [
        'Bila galaksi selalu menjauh dengan laju tetap v = H₀ d, galaksi pada jarak d membutuhkan waktu d/v = 1/H₀ untuk sampai ke jarak itu dari titik yang sama. Waktu 1/H₀ ini disebut waktu Hubble, perkiraan pertama usia alam semesta. Satuan km/s/Mpc diubah dulu: 1/H₀ ≈ 977,8/H₀ miliar tahun.',
        'Jarak c/H₀ disebut jarak Hubble. Pada H₀ = 70 km/s/Mpc jarak Hubble 4.283 Mpc; pada 60 km/s/Mpc 4.997 Mpc; pada 80 km/s/Mpc 3.747 Mpc.',
      ],
      formulas: ['t<sub>H</sub> = 1/H<sub>0</sub>', 'd<sub>H</sub> = c/H<sub>0</sub>'],
      steps: [
        { text: 'H₀ = 60 km/s/Mpc:', formula: '1/H<sub>0</sub> = 16,30 miliar tahun' },
        { text: 'H₀ = 70 km/s/Mpc:', formula: '1/H<sub>0</sub> = 13,97 miliar tahun' },
        { text: 'H₀ = 80 km/s/Mpc:', formula: '1/H<sub>0</sub> = 12,22 miliar tahun' },
        { text: 'Di luar langkah slider: H₀ = 67,4 km/s/Mpc memberi 14,51 miliar tahun dan H₀ = 73 km/s/Mpc memberi 13,39 miliar tahun. H₀ yang lebih besar berarti alam semesta yang lebih muda.' },
      ],
    },
    {
      heading: 'Faktor skala',
      body: [
        'Pemuaian dinyatakan dengan faktor skala a(t): semua jarak antargalaksi sebanding dengan a. Sekarang a = 1; ketika a = 0,5 semua jarak itu separuh jarak sekarang. Laju pemuaian bergantung pada isi alam semesta.',
        'Di modul ini alam semesta dianggap datar dan berisi materi (fraksi Ωm) dan konstanta kosmologi Λ (fraksi ΩΛ = 1 − Ωm). Materi memperlambat pemuaian; Λ mempercepatnya. Grafik a(t) melengkung ke bawah pada awalnya, lalu melengkung ke atas ketika Λ mulai menang.',
      ],
      formulas: [
        'a(t) = (Ω<sub>m</sub>/Ω<sub>Λ</sub>)<sup>1/3</sup> sinh<sup>2/3</sup>(1,5 √Ω<sub>Λ</sub> H<sub>0</sub> t)',
        'hanya materi (Ω<sub>m</sub> = 1): a(t) = (1,5 H<sub>0</sub> t)<sup>2/3</sup>',
      ],
      steps: [
        { text: 'Ωm = 0,30, pada separuh usia sekarang:', formula: 'a(t<sub>0</sub>/2) = 0,5614' },
        { text: 'Ωm = 1,00, pada separuh usia sekarang:', formula: 'a(t<sub>0</sub>/2) = 0,6300' },
        { text: 'Menurut model ini, pada 1,5 kali usia sekarang a = 1,564 untuk Ωm = 0,30 dan a = 1,310 untuk Ωm = 1,00. Dalam model dengan Λ, pemuaian makin cepat.' },
      ],
    },
    {
      heading: 'Usia alam semesta',
      body: [
        'Usia t₀ adalah waktu dari a = 0 sampai a = 1. Untuk alam semesta datar dengan materi dan Λ, hasil persamaan Friedmann (tidak diturunkan di sini) adalah rumus berikut. Bila hanya ada materi, usianya tepat 2/3 waktu Hubble, karena pemuaian dulu lebih cepat lalu diperlambat.',
      ],
      formulas: [
        't<sub>0</sub> = 2 asinh(√(Ω<sub>Λ</sub>/Ω<sub>m</sub>)) / (3 √Ω<sub>Λ</sub>) × 1/H<sub>0</sub>',
        'hanya materi: t<sub>0</sub> = 2/(3H<sub>0</sub>)',
      ],
      steps: [
        { text: 'H₀ = 70 km/s/Mpc, Ωm = 0,30:', formula: 't<sub>0</sub> = 0,964 × 13,97 = 13,47 miliar tahun' },
        { text: 'H₀ = 70 km/s/Mpc, Ωm = 1,00:', formula: 't<sub>0</sub> = 2/3 × 13,968 = 9,312 miliar tahun' },
        { text: 'H₀ = 70 km/s/Mpc, Ωm = 0,10:', formula: 't<sub>0</sub> = 1,278 × 13,97 = 17,85 miliar tahun' },
        { text: 'Pojok slider: H₀ = 60 km/s/Mpc dan Ωm = 0,10 memberi 20,82 miliar tahun; H₀ = 80 km/s/Mpc dan Ωm = 1,00 memberi 8,148 miliar tahun. Di luar langkah slider, H₀ = 67,4 km/s/Mpc dan Ωm = 0,315 memberi 13,80 miliar tahun.' },
      ],
    },
    {
      heading: 'Mengapa 1/H₀ hampir sama dengan usia?',
      body: [
        'Pada H₀ = 70 km/s/Mpc dan Ωm = 0,30, usia 13,47 miliar tahun dan waktu Hubble 13,97 miliar tahun hampir sama: t₀ H₀ = 0,964. Ini bukan aturan umum.',
        'Materi membuat t₀ H₀ lebih kecil dari 1 (hanya materi: 0,667), sedangkan Λ membuatnya lebih besar (Ωm = 0,10: 1,278). Dengan Ωm = 0,25 nilainya 1,014 dan dengan Ωm = 0,30 nilainya 0,964, jadi t₀ H₀ = 1 tepat terjadi di antara keduanya. Bahwa nilai Ωm hasil pengamatan, sekitar 0,3, jatuh di dekat titik itu pada masa kita sekarang sering dianggap kebetulan. Di luar langkah slider, H₀ = 67,4 km/s/Mpc dan Ωm = 0,315 memberi t₀ H₀ = 0,951.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model mengabaikan radiasi (penting hanya pada awal sekali), kelengkungan ruang, dan perubahan Λ. Tidak semua kombinasi slider cocok dengan pengamatan; grafik menunjukkan apa yang dihasilkan model, bukan prakiraan. Kurva putus-putus abu-abu adalah pembanding alam semesta yang hanya berisi materi dengan H₀ yang sama.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (H₀ = 70 km/s/Mpc, Ωm = 0,30), berapa usia t₀, waktu Hubble 1/H₀, dan perbandingan t₀ H₀?',
    'Atur Ωm = 1,00. Berapa usia sekarang? Tunjukkan bahwa nilainya 2/3 waktu Hubble.',
    'Atur Ωm = 0,10. Apakah usia lebih besar atau lebih kecil daripada waktu Hubble? Berapa t₀ H₀?',
    'Naikkan H₀ ke 80 km/s/Mpc dengan Ωm = 1,00. Berapa usia sekarang?',
    'Geser Ωm dari 0,25 ke 0,30 dan amati t₀ H₀. Di antara dua nilai itu, t₀ H₀ melewati angka berapa?',
    'Pada Ωm = 0,30, berapa faktor skala pada separuh usia sekarang? Bandingkan dengan Ωm = 1,00.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'redshift',
  scene: () => import('./scenes/distance'),
  sliders: [hubble, matter, redshift],
  lesson: [
    {
      heading: 'Jarak pada pergeseran merah besar',
      body: [
        'Untuk z besar, hubungan sederhana cz ≈ H₀ d tidak lagi cukup, karena laju pemuaian H berubah selama cahaya menempuh perjalanan. Laju pemuaian pada pergeseran merah z dibanding sekarang adalah E(z).',
        'Jarak komoving D_C adalah jarak ke galaksi itu saat ini, seandainya diukur serentak sekarang (karena a = 1 sekarang, jarak komoving sama dengan jarak sekarang). Waktu tempuh cahaya (lookback time) adalah berapa lama cahaya itu dalam perjalanan.',
      ],
      formulas: [
        'E(z) = √(Ω<sub>m</sub>(1 + z)<sup>3</sup> + Ω<sub>Λ</sub>)',
        'D<sub>C</sub> = (c/H<sub>0</sub>) ∫<sub>0</sub><sup>z</sup> dz′/E(z′)',
        't<sub>L</sub> = (1/H<sub>0</sub>) ∫<sub>0</sub><sup>z</sup> dz′/((1 + z′)E(z′))',
      ],
      steps: [
        { text: 'H₀ = 70 km/s/Mpc, Ωm = 0,30, z = 0,1:', formula: 'D<sub>C</sub> = 418,5 Mpc,  t<sub>L</sub> = 1,301 miliar tahun' },
        { text: 'z = 0,5:', formula: 'D<sub>C</sub> = 1.888,6 Mpc,  t<sub>L</sub> = 5,041 miliar tahun' },
        { text: 'z = 1,0:', formula: 'D<sub>C</sub> = 3.303,8 Mpc (10.776 juta tahun cahaya),  t<sub>L</sub> = 7,715 miliar tahun' },
        { text: 'z = 2,0:', formula: 'D<sub>C</sub> = 5.179,9 Mpc,  t<sub>L</sub> = 10,24 miliar tahun' },
        { text: 'Pada z = 1, D_C dalam juta tahun cahaya (10.776) lebih besar daripada waktu tempuh cahaya dalam juta tahun (7.715), karena ruang terus memuai selama cahaya dalam perjalanan. Dengan usia 13,47 miliar tahun, cahaya dari z = 2 berangkat ketika alam semesta berusia sekitar 3,2 miliar tahun.' },
      ],
    },
    {
      heading: 'Jarak luminositas dan modulus jarak',
      body: [
        'Bila terang asli sebuah benda diketahui, terang yang teramati memberi jarak luminositas D_L. Pemuaian membuat foton tiba lebih jarang dan dengan energi lebih kecil, sehingga benda tampak lebih redup: D_L = (1 + z) D_C. Para astronom menuliskannya sebagai modulus jarak m − M, selisih magnitudo semu dan magnitudo mutlak.',
      ],
      formulas: ['D<sub>L</sub> = (1 + z) D<sub>C</sub>', 'm − M = 5 log<sub>10</sub>(D<sub>L</sub> / 10 pc)'],
      steps: [
        { text: 'z = 0,1:', formula: 'D<sub>L</sub> = 460,3 Mpc,  m − M = 38,32' },
        { text: 'z = 1,0:', formula: 'D<sub>L</sub> = 2 D<sub>C</sub> = 6.607,7 Mpc,  m − M = 44,10' },
        { text: 'z = 2,0:', formula: 'D<sub>L</sub> = 15.539,6 Mpc,  m − M = 45,96' },
      ],
    },
    {
      heading: 'Jarak diameter sudut',
      body: [
        'Bila ukuran asli sebuah benda diketahui, ukuran sudutnya di langit memberi jarak diameter sudut D_A = D_C/(1 + z). Cahaya itu berangkat ketika alam semesta lebih kecil, sehingga benda yang jauh tampak lebih besar daripada yang diduga dari jaraknya sekarang.',
        'Akibatnya D_A tidak terus bertambah. Pada H₀ = 70 km/s/Mpc dan Ωm = 0,30, D_A = 1.651,9 Mpc pada z = 1,0 dan hanya 1.726,6 Mpc pada z = 2,0. Nilai terbesarnya sekitar z = 1,6 (1.747,6 Mpc); D_A pada z = 1,5 dan 1,7 sedikit lebih kecil (1.745,5 dan 1.746,1 Mpc). Dengan H₀ = 80 km/s/Mpc dan Ωm = 1,00, D_A pada z = 2,0 (1.055,9 Mpc) bahkan lebih kecil daripada pada z = 1,0 (1.097,6 Mpc).',
      ],
      formulas: ['D<sub>A</sub> = D<sub>C</sub> / (1 + z)', 'D<sub>L</sub> / D<sub>A</sub> = (1 + z)<sup>2</sup>'],
    },
    {
      heading: 'Pergeseran merah kosmologis bukan efek Doppler',
      body: [
        'Pergeseran merah kosmologis terjadi karena ruang memuai selama cahaya dalam perjalanan, sehingga panjang gelombangnya ikut teregang: 1 + z adalah perbandingan ukuran alam semesta sekarang dan saat cahaya berangkat. Lebih tepat dipahami sebagai peregangan karena ruang memuai, bukan efek Doppler biasa dari gerak galaksi melalui ruang.',
        'Karena itu rumus Doppler relativistik ((1 + z)² − 1)/((1 + z)² + 1) dari modul relativitas khusus bukan laju menjauh galaksi. Rumus itu ditampilkan hanya sebagai pembanding: untuk z = 1,0 ia memberi 0,6000 c dan untuk z = 2,0 memberi 0,8000 c, selalu di bawah c.',
        'Laju bertambahnya jarak ke galaksi itu sekarang adalah H₀ D_C. Pada H₀ = 70 km/s/Mpc dan Ωm = 0,30: untuk z = 1,0 lajunya 231.268 km/s (0,7714 c), dan untuk z = 2,0 lajunya 362.590 km/s (1,209 c), lebih besar dari c. Dalam model ini H₀ D_C melewati c di antara z = 1,4 dan z = 1,5 (sekitar z = 1,46); pada z = 1,5 lajunya 1,019 c. Dengan Ωm = 1,00 batas itu tidak tercapai sampai z = 2,0 (0,8453 c pada z = 2,0). Ini tidak melanggar relativitas khusus, karena yang bertambah adalah jarak akibat ruang memuai, bukan gerak benda melalui ruang di dekat pengamat.',
      ],
      formulas: ['v<sub>Doppler</sub>/c = ((1 + z)<sup>2</sup> − 1) / ((1 + z)<sup>2</sup> + 1)  (hanya pembanding)', 'laju bertambahnya jarak sekarang = H<sub>0</sub> D<sub>C</sub>'],
    },
    {
      heading: 'Pojok slider',
      body: [
        'H₀ = 60 km/s/Mpc, Ωm = 0,10, z = 2,0: D_C = 7.666,3 Mpc, waktu tempuh cahaya 14,53 miliar tahun, D_L = 22.998,9 Mpc, D_A = 2.555,4 Mpc.',
        'H₀ = 80 km/s/Mpc, Ωm = 1,00, z = 2,0: D_C = 3.167,7 Mpc, waktu tempuh cahaya 6,580 miliar tahun, D_L = 9.503,0 Mpc, D_A = 1.055,9 Mpc.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model datar dengan materi dan Λ saja, tanpa radiasi dan kelengkungan; parameter tidak berubah. Integral dihitung secara numerik. Sumbu jarak pada grafik menyesuaikan diri dengan D_L pada z = 2 untuk H₀ dan Ωm yang dipilih.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (H₀ = 70 km/s/Mpc, Ωm = 0,30, z = 1,0), berapa D_C, D_L, dan D_A? Periksa bahwa D_L/D_A = 4.',
    'Berapa waktu tempuh cahaya dari z = 1,0 dan z = 2,0? Berapa bagian dari usia alam semesta 13,47 miliar tahun?',
    'Geser z dari 1,0 sampai 2,0. Pada z berapa D_A paling besar?',
    'Atur H₀ = 80 km/s/Mpc dan Ωm = 1,00. Bandingkan D_A pada z = 1,0 dan z = 2,0.',
    'Pada z = 2,0, berapa laju pembanding Doppler dan berapa H₀ D_C dibagi c? Mengapa keduanya berbeda?',
    'Berapa modulus jarak m − M pada z = 0,1 dan z = 1,0?',
  ],
};

const manifest: ModuleManifest = {
  id: 'cosmology',
  title: 'Hukum Hubble dan Kosmologi Dasar: Pemuaian Alam Semesta, Usia, dan Jarak',
  summary:
    'Atur konstanta Hubble, jarak galaksi, fraksi materi, dan pergeseran merah untuk melihat galaksi menjauh, usia alam semesta, dan berbagai jarak kosmologis.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
