import type { LevelConfig, ModuleManifest } from '@/core/types';

// Early quantum physics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Ideal models: one photon frees at most one electron, the
// Bohr model of hydrogen, and non-relativistic electrons in a double slit.
const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/photoelectric'),
  sliders: [
    {
      id: 'metal',
      label: 'Logam',
      kind: 'choice',
      options: [
        { value: 'cesium', label: 'Cesium' },
        { value: 'natrium', label: 'Natrium' },
        { value: 'seng', label: 'Seng' },
        { value: 'tembaga', label: 'Tembaga' },
      ],
      default: 'natrium',
    },
    { id: 'wavelength', label: 'Panjang gelombang cahaya (λ)', kind: 'range', unit: 'nm', min: 200, max: 700, step: 10, default: 400 },
    { id: 'intensity', label: 'Intensitas cahaya', kind: 'range', unit: '%', min: 20, max: 100, step: 20, default: 60 },
  ],
  lesson: [
    {
      heading: 'Cahaya melepaskan elektron',
      body: [
        'Bila cahaya mengenai permukaan logam, kadang elektron terlepas dari logam itu. Gejala ini disebut efek fotolistrik. Menurut teori gelombang cahaya, cahaya yang lebih terang membawa energi lebih besar, jadi seharusnya cahaya yang cukup terang selalu bisa melepaskan elektron. Percobaan menunjukkan hal lain:',
        'Ada frekuensi ambang. Di bawahnya tidak ada elektron yang terlepas, sekalipun cahayanya sangat terang. Di atasnya elektron langsung terlepas, sekalipun cahayanya sangat redup. Energi elektron yang terlepas ditentukan oleh frekuensi cahaya, bukan oleh terangnya.',
      ],
    },
    {
      heading: 'Foton',
      body: [
        'Einstein (1905) menjelaskannya dengan gagasan bahwa cahaya datang dalam paket-paket energi yang disebut foton. Energi satu foton ditentukan oleh frekuensinya, dan konstanta h disebut konstanta Planck.',
      ],
      formulas: ['E = h f = h c / λ', 'h = 6,626 × 10⁻³⁴ J·s'],
      steps: [
        { text: 'Dalam satuan elektronvolt dan nanometer, hasil kali h c kira-kira 1240 eV·nm, sehingga:', formula: 'E ≈ 1240 eV·nm / λ' },
        { text: 'Contoh: cahaya biru dengan λ = 400 nm punya foton berenergi 1240 / 400 = 3,10 eV. Cahaya merah 700 nm hanya 1,77 eV per foton.' },
      ],
    },
    {
      heading: 'Fungsi kerja dan energi elektron',
      body: [
        'Elektron terikat pada logam. Energi minimum untuk melepaskannya dari permukaan disebut fungsi kerja (φ), dan nilainya berbeda untuk tiap logam. Satu foton menyerahkan seluruh energinya kepada satu elektron. Bila energi itu lebih besar daripada φ, selisihnya menjadi energi kinetik elektron.',
      ],
      formulas: ['E<sub>k maks</sub> = h f − φ'],
      steps: [
        { text: 'Disebut energi kinetik maksimum karena elektron yang berasal dari lapisan yang lebih dalam, atau dari keadaan yang terikat lebih kuat daripada φ, keluar dengan energi lebih kecil.' },
        { text: 'Contoh dari simulasi: natrium (φ = 2,36 eV) dan λ = 400 nm:', formula: 'E<sub>k maks</sub> = 3,10 eV − 2,36 eV = 0,74 eV' },
        { text: 'Frekuensi ambang adalah frekuensi yang energi fotonnya tepat sama dengan fungsi kerja. Untuk natrium:', formula: 'f<sub>0</sub> = φ / h = 5,71 × 10¹⁴ Hz,   λ<sub>0</sub> = 525 nm' },
        { text: 'Pada λ = 600 nm foton natrium hanya berenergi 2,07 eV, lebih kecil daripada 2,36 eV, jadi tidak ada elektron terlepas. Seng baru melepaskan elektron di bawah 286 nm, yaitu cahaya ultraungu.' },
      ],
    },
    {
      heading: 'Peran intensitas',
      body: [
        'Intensitas yang lebih besar berarti lebih banyak foton tiap detik. Bila energi tiap foton cukup, lebih banyak foton melepaskan lebih banyak elektron, jadi arus listrik bertambah. Tetapi energi tiap elektron tetap, karena satu elektron hanya bertemu satu foton. Inilah yang tidak bisa dijelaskan oleh teori gelombang klasik dan yang mendorong gagasan kuantum cahaya.',
        'Pada gambar, jumlah foton dan jumlah elektron bertambah bila intensitas dinaikkan, tetapi kecepatan elektron hanya berubah bila panjang gelombang atau logam diganti.',
      ],
    },
    {
      heading: 'Potensial penghenti dan grafik',
      body: [
        'Bila elektron dihentikan oleh tegangan lawan V₀, elektron tercepat berhenti tepat saat e V₀ sama dengan energi kinetik maksimumnya. Tegangan itu disebut potensial penghenti. Contoh natrium pada 400 nm: V₀ = 0,74 V.',
        'Grafik di layar menunjukkan E_k maks terhadap frekuensi. Garis lurus ini berpotongan dengan sumbu di frekuensi ambang f₀, dan kemiringannya h / e (h bila energi dinyatakan dalam joule). Dari kemiringan semacam inilah Millikan (1916) mengukur konstanta Planck.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Modelnya ideal: satu foton melepaskan paling banyak satu elektron dan memberikan semua energinya, sedangkan pada logam nyata hanya sebagian foton yang berhasil melepaskan elektron. Fungsi kerja yang dipakai adalah nilai pendekatan yang berubah menurut permukaan logam dan kebersihannya. Alat ukur dan arus nyata tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Pilih natrium dan atur λ ke 700 nm. Apakah ada elektron terlepas? Perkecil λ sedikit demi sedikit. Pada λ berapa elektron mulai muncul, dan bandingkan dengan λ₀ di rumus?',
    'Naikkan intensitas dari 20% ke 100% dengan λ tetap. Apa yang berubah pada gambar, dan apa yang tidak berubah pada energi kinetik maksimum?',
    'Pilih seng dengan λ = 400 nm, lalu naikkan intensitas ke 100%. Apakah ada elektron? Mengapa? Berapa λ maksimum agar seng melepaskan elektron?',
    'Untuk λ yang sama (misalnya 250 nm), bandingkan energi kinetik maksimum cesium, natrium, seng, dan tembaga. Logam mana yang menghasilkan elektron paling bertenaga, dan apa hubungannya dengan fungsi kerja?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/hydrogen'),
  sliders: [
    { id: 'nInitial', label: 'Tingkat awal (n)', kind: 'range', unit: '', min: 1, max: 7, step: 1, default: 3 },
    { id: 'nFinal', label: 'Tingkat akhir (n)', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Spektrum garis',
      body: [
        'Bila gas hidrogen diberi listrik, gas itu bercahaya, tetapi cahayanya terdiri dari beberapa garis dengan panjang gelombang tertentu saja, bukan semua warna seperti cahaya matahari. Tiap unsur punya garis-garis sendiri, seperti sidik jari. Fisika klasik tidak bisa menjelaskan mengapa atom hanya memancarkan cahaya pada panjang gelombang tertentu.',
        'Tekan Mulai untuk melihat elektron (titik kuning) meloncat berulang kali. Elektron langsung berpindah tingkat, tanpa pernah berada di antaranya, dan setiap loncatan memancarkan atau menyerap satu foton.',
      ],
    },
    {
      heading: 'Tingkat energi (model Bohr)',
      body: [
        'Niels Bohr (1913) mengusulkan bahwa elektron dalam atom hidrogen hanya boleh memiliki energi tertentu yang disebut tingkat energi, bukan sembarang nilai. Energinya negatif karena elektron terikat pada inti: makin negatif, makin kuat terikat.',
      ],
      formulas: ['E<sub>n</sub> = −13,6 eV / n²,   n = 1, 2, 3, ...'],
      steps: [
        { text: 'n = 1 adalah keadaan dasar dengan energi −13,6 eV. Energi 0 berarti elektron lepas dari atom. Jadi diperlukan 13,6 eV untuk mengionisasi hidrogen dari keadaan dasar.' },
        { text: 'Energi beberapa tingkat pertama: E₁ = −13,60 eV, E₂ = −3,40 eV, E₃ = −1,51 eV, E₄ = −0,85 eV. Makin tinggi n, makin rapat tingkatnya.' },
      ],
    },
    {
      heading: 'Loncatan dan foton',
      body: [
        'Elektron bisa berpindah dari satu tingkat ke tingkat lain. Turun ke tingkat lebih rendah memancarkan satu foton, dan naik ke tingkat lebih tinggi menyerap satu foton. Energi foton sama dengan selisih energi kedua tingkat. Elektron tidak pernah berada di antara dua tingkat.',
      ],
      formulas: ['E<sub>foton</sub> = |E<sub>f</sub> − E<sub>i</sub>| = h f = h c / λ'],
      steps: [
        { text: 'Contoh dari simulasi: turun dari n = 3 ke n = 2.', formula: 'E<sub>foton</sub> = −1,51 − (−3,40) = 1,89 eV' },
        { text: 'Panjang gelombangnya, dengan h c ≈ 1240 eV·nm:', formula: 'λ = 1240 eV·nm / 1,89 eV ≈ 656 nm' },
        { text: 'Itu cahaya merah, garis Hα, garis tampak pertama hidrogen.' },
      ],
    },
    {
      heading: 'Deret spektrum',
      body: [
        'Loncatan yang berakhir di tingkat yang sama membentuk satu deret. Berakhir di n = 1 disebut deret Lyman (ultraungu), di n = 2 deret Balmer (sebagian tampak), di n = 3 deret Paschen, di n = 4 deret Brackett, dan di n = 5 deret Pfund (semuanya inframerah). Lima garis Balmer pertama berada di daerah tampak: 656, 486, 434, 410, dan 397 nm (turun dari n = 3, 4, 5, 6, dan 7). Strip warna di bawah gambar menandai kelima garis ini.',
      ],
    },
    {
      heading: 'Serapan',
      body: [
        'Atom hanya menyerap foton yang energinya tepat sama dengan selisih dua tingkat. Bila cahaya putih melewati gas hidrogen, panjang gelombang yang cocok diserap sehingga muncul garis gelap pada spektrum, tepat di posisi garis terang pemancaran. Gas hidrogen yang dingin hampir seluruhnya berada di n = 1, jadi terutama menyerap deret Lyman (ultraungu). Garis gelap Balmer yang tampak memerlukan atom yang sudah berada di n = 2, seperti di atmosfer bintang yang panas. Dengan cara ini komposisi bintang diketahui dari cahayanya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model Bohr berhasil menghitung garis hidrogen dengan sangat mendekati, tetapi hanya untuk atom dengan satu elektron (rincian halus garis tidak dihitung). Ia tidak berlaku untuk atom berelektron banyak, tidak menjelaskan terang-redupnya garis, dan gambaran elektron mengitari inti seperti planet sebenarnya tidak tepat: mekanika kuantum yang menggantikannya menggambarkan elektron sebagai awan kemungkinan. Hasil pentingnya tetap berlaku: energi atom bersifat diskret.',
        'Panjang gelombang di sini dihitung di ruang hampa; di udara nilainya sedikit lebih kecil (sekitar 0,03%).',
      ],
    },
  ],
  tryThis: [
    'Setel n awal 3 dan n akhir 2. Berapa energi dan panjang gelombang fotonnya, dan warna apa? Cocokkan dengan strip warna.',
    'Pertahankan n akhir 2 dan naikkan n awal dari 3 sampai 7. Apa yang terjadi pada energi foton dan panjang gelombangnya? Garis-garisnya makin rapat atau makin renggang?',
    'Setel n awal 2 dan n akhir 1. Foton jenis apa ini, dan mengapa garisnya tidak muncul di strip warna?',
    'Setel n awal 2 dan n akhir 3. Apa yang terjadi, dan berapa energi foton yang harus diserap? Bandingkan dengan pemancaran dari n = 3 ke n = 2.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/matter-wave'),
  sliders: [
    { id: 'voltage', label: 'Tegangan pemercepat (V)', kind: 'range', unit: 'V', min: 1000, max: 10000, step: 500, default: 5000 },
    { id: 'separation', label: 'Jarak antar celah (d)', kind: 'range', unit: 'µm', min: 0.5, max: 1.5, step: 0.25, default: 1 },
    { id: 'distance', label: 'Jarak ke layar (L)', kind: 'range', unit: 'm', min: 0.2, max: 0.6, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Gelombang materi',
      body: [
        'Cahaya yang kita kenal sebagai gelombang ternyata juga datang sebagai foton, partikel yang membawa momentum p = h / λ. Louis de Broglie (1924) membalik gagasan itu: bila gelombang berperilaku seperti partikel, mungkin partikel seperti elektron juga berperilaku seperti gelombang, dengan panjang gelombang yang dihitung dari momentumnya.',
      ],
      formulas: ['λ = h / p'],
    },
    {
      heading: 'Panjang gelombang elektron',
      body: [
        'Elektron yang dipercepat dari diam oleh beda potensial V mendapat energi kinetik e V (lihat modul Listrik Statis), sehingga momentumnya diketahui.',
      ],
      steps: [
        { text: 'Dari ½ m v² = e V, momentumnya:', formula: 'p = m v = √(2 m e V)' },
        { text: 'Sehingga panjang gelombang de Broglie-nya:', formula: 'λ = h / √(2 m e V)' },
        { text: 'Contoh dari simulasi: V = 5000 V memberi p = 3,82 × 10⁻²³ kg·m/s dan λ = 17,3 pm (0,0173 nm). Itu jauh lebih pendek daripada cahaya tampak (sekitar 500 nm), sehingga untuk melihat sifat gelombangnya diperlukan celah yang sangat sempit.' },
        { text: 'Benda besar punya panjang gelombang yang terlalu kecil untuk teramati: bola 0,15 kg yang bergerak 30 m/s memiliki λ ≈ 1,5 × 10⁻³⁴ m.' },
      ],
    },
    {
      heading: 'Celah ganda untuk elektron',
      body: [
        'Pola interferensi dua celah dari modul Gelombang berlaku sama untuk gelombang materi: jarak antar pita terang adalah λ L / d dan polanya dikalikan selubung difraksi tiap celah. Lebar tiap celah di sini tetap 0,1 µm.',
      ],
      formulas: ['Δy = λ L / d'],
      steps: [
        { text: 'Contoh dari simulasi: V = 5000 V, d = 1,0 µm, L = 0,50 m:', formula: 'Δy = (17,34 × 10⁻¹² m · 0,50 m) / (1,0 × 10⁻⁶ m) = 8,67 µm' },
        { text: 'Naikkan tegangan: elektron lebih cepat, λ mengecil, dan pita merapat. Ini sama seperti cahaya biru yang pitanya lebih rapat daripada cahaya merah.' },
      ],
    },
    {
      heading: 'Satu per satu',
      body: [
        'Pada simulasi, elektron ditembakkan satu per satu. Setiap elektron tercatat di layar sebagai satu titik, bukan sebagai pola. Tempat tibanya tidak bisa diramalkan untuk satu elektron, tetapi setelah ribuan elektron titik-titiknya menumpuk menjadi pita terang dan gelap yang sesuai dengan perhitungan gelombang (garis putus).',
        'Jadi elektron memperlihatkan sifat partikel (tercatat sebagai titik di satu tempat) sekaligus sifat gelombang (kemungkinan tibanya mengikuti pola interferensi). Bila dicoba mengetahui lewat celah mana tiap elektron lewat, pola pita hilang. Cara memahami semua ini dibahas di mekanika kuantum.',
      ],
    },
    {
      heading: 'Bukti percobaan',
      body: [
        'Davisson dan Germer (1927) menemukan elektron dipantulkan oleh kristal nikel dengan pola difraksi seperti gelombang. Claus Jönsson (1961) memperlihatkan interferensi elektron pada celah ganda, dan Akira Tonomura dan kawan-kawan (1989) merekam pola yang terbentuk dari elektron yang tiba satu per satu. Simulasi ini hanyalah gambaran, bukan salinan percobaan tertentu.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Elektron dihitung non-relativistik. Pada 10.000 V panjang gelombang yang didapat dengan rumus ini sekitar 0,5% lebih besar daripada hasil relativistik. Celah dianggap ideal, layar jauh, lebar celah tetap, dan jendela layar hanya ±30 µm, jadi bila pita lebar hanya sedikit pita yang tampak. Posisi titik diacak dengan benih tetap, sehingga hasil selalu sama untuk pengaturan yang sama.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan beberapa puluh elektron pertama. Apakah pola sudah terlihat? Berapa kira-kira jumlah elektron yang diperlukan agar pita terlihat jelas?',
    'Gandakan jarak antar celah d. Apa yang terjadi pada jarak antar pita? Cocokkan dengan rumus Δy = λ L / d.',
    'Naikkan tegangan pemercepat dari 1000 V menjadi 4000 V. Berapa kali λ berubah, dan berapa kali jarak pita berubah?',
    'Bandingkan λ elektron pada 5000 V dengan cahaya tampak (sekitar 500 nm). Mengapa celah untuk elektron harus jauh lebih sempit daripada celah untuk cahaya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'quantum',
  title: 'Fisika Kuantum Awal',
  summary: 'Lihat cahaya melepaskan elektron dari logam (foton), loncatan elektron pada atom hidrogen, dan elektron yang membentuk pola gelombang di celah ganda.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
