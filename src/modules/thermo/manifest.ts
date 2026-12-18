import type { LevelConfig, ModuleManifest } from '@/core/types';

// Heat and thermodynamics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. The specific heats and latent heats are rounded textbook values, and the
// gas is an ideal gas in quasi-static processes (see docs/specs/2026-12-10-thermo-design.md).
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/heating'),
  sliders: [
    { id: 'mass', label: 'Massa es (m)', kind: 'range', unit: 'kg', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'startTemp', label: 'Suhu awal es', kind: 'range', unit: '°C', min: -30, max: -5, step: 5, default: -20 },
    { id: 'endTemp', label: 'Suhu akhir', kind: 'range', unit: '°C', min: 10, max: 150, step: 10, default: 120 },
  ],
  lesson: [
    {
      heading: 'Kalor dan suhu bukan hal yang sama',
      body: [
        'Suhu menyatakan seberapa panas suatu benda. Kalor adalah energi yang berpindah dari benda bersuhu tinggi ke benda bersuhu rendah. Kalor diukur dalam joule (J), sama seperti energi lain; satuan kalori (1 kal ≈ 4,186 J) masih dipakai di beberapa buku.',
        'Benda tidak "menyimpan kalor". Benda memiliki energi dalam, dan kalor adalah energi yang berpindah masuk atau keluar karena ada beda suhu.',
      ],
    },
    {
      heading: 'Kalor yang menaikkan suhu',
      body: [
        'Kalor yang dibutuhkan untuk menaikkan suhu sebanding dengan massa benda dan kenaikan suhunya. Kalor jenis (c) adalah kalor yang dibutuhkan untuk menaikkan suhu 1 kg zat sebesar 1 K, dan nilainya berbeda untuk tiap zat dan tiap wujud.',
      ],
      formulas: ['Q = m c ΔT'],
      steps: [
        { text: 'Kalor jenis es sekitar 2100 J/(kg·K), air 4186 J/(kg·K), dan uap air sekitar 2010 J/(kg·K). Air butuh kalor hampir dua kali lipat es untuk kenaikan suhu yang sama.' },
        { text: 'Contoh dari simulasi: 0,5 kg es dari −20 °C ke 0 °C:', formula: 'Q = 0,5 · 2100 · 20 = 21.000 J = 21 kJ' },
      ],
    },
    {
      heading: 'Kalor yang mengubah wujud',
      body: [
        'Saat es melebur atau air mendidih, kalor tetap masuk tetapi suhu tidak naik. Kalor itu dipakai untuk mengubah susunan dan ikatan antar molekul, bukan untuk membuat molekul bergerak lebih cepat. Kalor yang dibutuhkan untuk mengubah 1 kg zat dari satu wujud ke wujud lain pada suhu tetap disebut kalor laten (L).',
      ],
      formulas: ['Q = m L'],
      steps: [
        { text: 'Kalor lebur es sekitar 334 kJ/kg (pada 0 °C), dan kalor uap air sekitar 2260 kJ/kg (pada 100 °C).' },
        { text: 'Untuk 0,5 kg:', formula: 'melebur: Q = 0,5 · 334.000 = 167.000 J = 167 kJ,   mendidih: Q = 0,5 · 2.260.000 = 1.130.000 J = 1130 kJ' },
        { text: 'Mengubah air menjadi uap butuh kalor sekitar 6,8 kali lebih banyak daripada melebur es dengan massa yang sama.' },
      ],
    },
    {
      heading: 'Menjumlahkan semua tahap',
      body: [
        'Memanaskan es sampai menjadi uap terdiri dari lima tahap yang dijumlahkan: es naik ke 0 °C, es melebur, air naik ke 100 °C, air mendidih, dan uap naik ke suhu akhir. Tahap yang tidak dilalui tidak dihitung; misalnya bila suhu akhir 50 °C, tidak ada tahap mendidih dan uap.',
      ],
      steps: [
        { text: 'Contoh dari simulasi: 0,5 kg es dari −20 °C sampai uap 120 °C pada tekanan 1 atm:', formula: '21 + 167 + 209,3 + 1130 + 20,1 = 1547,4 kJ' },
        { text: 'Hampir tiga perempat dari kalor itu dipakai untuk mendidihkan air, padahal suhunya tidak berubah pada tahap itu.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Gelas menunjukkan es, air, dan uap, dan termometer menunjukkan suhu. Grafik menunjukkan suhu terhadap kalor yang sudah diberikan: bagian yang miring adalah kenaikan suhu (semakin curam, semakin kecil kalor jenisnya), dan bagian yang datar adalah perubahan wujud. Daftar di bawah menunjukkan kalor tiap tahap. Panjang waktu di layar tidak sebanding dengan kalor: tiap tahap diberi waktu minimum agar yang pendek tetap terlihat.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Tekanan dianggap 1 atm, air murni, dan kalor jenis dianggap tetap pada tiap wujud. Tidak ada kalor yang hilang ke sekitar, dan tidak ada penguapan di bawah 100 °C. Nilai kalor jenis dan kalor laten adalah nilai buku teks yang dibulatkan; sumber yang berbeda memberi angka yang sedikit berbeda.',
      ],
    },
  ],
  tryThis: [
    'Atur suhu akhir 50 °C lalu 120 °C. Tahap apa yang bertambah, dan berapa kalor tambahannya?',
    'Gandakan massa es. Apa yang terjadi pada kalor tiap tahap dan pada bentuk grafik?',
    'Cari bagian datar pada grafik. Suhu tidak naik, jadi ke mana perginya kalor yang masuk?',
    'Bandingkan kemiringan grafik saat es naik, air naik, dan uap naik. Mengapa air paling landai?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/calorimeter'),
  sliders: [
    {
      id: 'metal',
      label: 'Jenis logam',
      kind: 'choice',
      options: [
        { value: 'aluminium', label: 'Aluminium' },
        { value: 'besi', label: 'Besi' },
        { value: 'tembaga', label: 'Tembaga' },
      ],
      default: 'aluminium',
    },
    { id: 'metalMass', label: 'Massa logam (m₁)', kind: 'range', unit: 'kg', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'metalTemp', label: 'Suhu awal logam (T₁)', kind: 'range', unit: '°C', min: 60, max: 200, step: 10, default: 150 },
    { id: 'waterMass', label: 'Massa air (m₂)', kind: 'range', unit: 'kg', min: 0.2, max: 1, step: 0.1, default: 0.5 },
    { id: 'waterTemp', label: 'Suhu awal air (T₂)', kind: 'range', unit: '°C', min: 5, max: 40, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Dua benda bertukar kalor',
      body: [
        'Bila logam panas dimasukkan ke air dingin dalam wadah yang terisolasi, kalor berpindah dari logam ke air sampai keduanya bersuhu sama. Suhu yang sama itu disebut suhu akhir (suhu kesetimbangan). Kalorimeter adalah wadah terisolasi yang dipakai untuk mengukur kalor dengan cara ini.',
      ],
    },
    {
      heading: 'Asas Black',
      body: [
        'Bila tidak ada kalor yang keluar dari wadah, kalor yang dilepas benda panas sama besar dengan kalor yang diterima benda dingin. Ini kekekalan energi yang dituliskan untuk kalor.',
      ],
      formulas: ['Q<sub>lepas</sub> = Q<sub>terima</sub>', 'm<sub>1</sub> c<sub>1</sub> (T<sub>1</sub> − T<sub>f</sub>) = m<sub>2</sub> c<sub>2</sub> (T<sub>f</sub> − T<sub>2</sub>)'],
    },
    {
      heading: 'Menurunkan suhu akhir',
      body: [
        'Hasil kali massa dan kalor jenis (C = m c) disebut kapasitas kalor, yaitu kalor yang dibutuhkan untuk menaikkan suhu benda itu 1 K.',
      ],
      steps: [
        { text: 'Mulai dari asas Black, dengan C₁ = m₁c₁ dan C₂ = m₂c₂:', formula: 'C<sub>1</sub> (T<sub>1</sub> − T<sub>f</sub>) = C<sub>2</sub> (T<sub>f</sub> − T<sub>2</sub>)' },
        { text: 'Kumpulkan suku T<sub>f</sub> di satu sisi:', formula: 'C<sub>1</sub>T<sub>1</sub> + C<sub>2</sub>T<sub>2</sub> = (C<sub>1</sub> + C<sub>2</sub>) T<sub>f</sub>' },
        { text: 'Jadi suhu akhirnya adalah rata-rata suhu awal yang diberi bobot kapasitas kalor:', formula: 'T<sub>f</sub> = (C<sub>1</sub>T<sub>1</sub> + C<sub>2</sub>T<sub>2</sub>) / (C<sub>1</sub> + C<sub>2</sub>)' },
      ],
    },
    {
      heading: 'Contoh dari simulasi',
      body: [
        'Aluminium 0,5 kg pada 150 °C dimasukkan ke 0,5 kg air pada 20 °C. Kalor jenis aluminium sekitar 900 J/(kg·K) dan air 4186 J/(kg·K).',
      ],
      steps: [
        { text: 'Kapasitas kalor logam dan air:', formula: 'C<sub>1</sub> = 0,5 · 900 = 450 J/K,   C<sub>2</sub> = 0,5 · 4186 = 2093 J/K' },
        { text: 'Suhu akhir:', formula: 'T<sub>f</sub> = (450 · 150 + 2093 · 20) / (450 + 2093) = 43,0 °C' },
        { text: 'Kalor yang berpindah:', formula: 'Q = 450 · (150 − 43,0) ≈ 48.150 J ≈ 48,15 kJ' },
        { text: 'Suhu akhir jauh lebih dekat ke suhu air daripada ke rata-rata kedua suhu awal (85 °C), karena kapasitas kalor air sekitar 4,7 kali kapasitas kalor logam.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Gambar kiri menunjukkan logam di dalam air, dengan warna yang berubah sesuai suhu. Grafik kanan menunjukkan suhu logam (oranye) dan suhu air (biru) menuju suhu akhir yang sama, dan garis putus menandai suhu akhir. Dua batang di bawah mengukur kalor yang sudah dilepas logam dan kalor yang sudah diterima air; keduanya selalu sama panjang.',
        'Bentuk kurva yang menurun landai adalah model sederhana: kalor berpindah sebanding dengan selisih suhu, dan kedua benda dianggap diaduk sehingga suhunya seragam. Waktu di layar dipercepat. Suhu akhir dan kalor yang berpindah tidak bergantung pada model itu.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Wadah dianggap ideal: tidak menyerap kalor dan tidak membocorkannya. Air tidak menguap, dan kalor jenis dianggap tetap pada rentang suhu yang dipakai. Pada percobaan sungguhan, kalor yang diserap wadah dan yang hilang ke sekitar membuat suhu akhir sedikit berbeda.',
      ],
    },
  ],
  tryThis: [
    'Ganti logam dari aluminium ke tembaga dengan massa dan suhu yang sama. Suhu akhir naik atau turun? Jelaskan dengan kalor jenis.',
    'Gandakan massa air. Suhu akhir bergeser ke arah suhu air atau logam? Cocokkan dengan rumus.',
    'Samakan massa dan suhu, lalu bandingkan suhu akhir ketiga logam. Apakah suhu akhir sama dengan rata-rata kedua suhu awal? Kapan hasilnya mendekati rata-rata?',
    'Perhatikan dua batang kalor di bawah gambar. Apa yang terjadi pada panjangnya selama simulasi, dan apa artinya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gas'),
  sliders: [
    {
      id: 'process',
      label: 'Jenis proses',
      kind: 'choice',
      options: [
        { value: 'isothermal', label: 'Isotermal (suhu tetap)' },
        { value: 'isobaric', label: 'Isobarik (tekanan tetap)' },
        { value: 'isochoric', label: 'Isokhorik (volume tetap)' },
        { value: 'adiabatic', label: 'Adiabatik (tanpa kalor)' },
      ],
      default: 'isothermal',
    },
    {
      id: 'gas',
      label: 'Jenis gas',
      kind: 'choice',
      options: [
        { value: 'monatomic', label: 'Monoatomik (He, Ne)' },
        { value: 'diatomic', label: 'Diatomik (N₂, O₂)' },
      ],
      default: 'monatomic',
    },
    { id: 'moles', label: 'Jumlah gas (n)', kind: 'range', unit: 'mol', min: 0.5, max: 2, step: 0.5, default: 1 },
    { id: 'temperature', label: 'Suhu awal (T₁)', kind: 'range', unit: 'K', min: 300, max: 600, step: 50, default: 300 },
    { id: 'volume', label: 'Volume awal (V₁)', kind: 'range', unit: 'L', min: 10, max: 40, step: 5, default: 20 },
    { id: 'ratio', label: 'Rasio perubahan (r)', kind: 'range', unit: '', min: 0.5, max: 2, step: 0.1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Gas ideal',
      body: [
        'Gas ideal adalah model gas yang molekulnya sangat kecil dan tidak saling tarik. Keadaannya ditentukan oleh tekanan (P), volume (V), suhu mutlak (T dalam kelvin), dan jumlah mol (n). Energi dalam gas ideal hanya bergantung pada suhunya: makin tinggi suhu, makin besar energi dalamnya.',
      ],
      formulas: ['P V = n R T,   R = 8,314 J/(mol·K)', 'U = n C<sub>v</sub> T'],
      steps: [
        { text: 'Gas monoatomik (misalnya helium) hanya bergerak lurus ke segala arah:', formula: 'C<sub>v</sub> = (3/2) R,   C<sub>p</sub> = (5/2) R,   γ = C<sub>p</sub>/C<sub>v</sub> = 5/3' },
        { text: 'Gas diatomik (misalnya nitrogen dan oksigen pada suhu kamar) juga berputar, sehingga:', formula: 'C<sub>v</sub> = (5/2) R,   C<sub>p</sub> = (7/2) R,   γ = 7/5 = 1,4' },
      ],
    },
    {
      heading: 'Hukum pertama termodinamika',
      body: [
        'Kalor yang masuk ke gas menjadi tambahan energi dalam dan usaha yang dilakukan gas pada lingkungannya. Pada simulasi ini W adalah usaha yang dilakukan oleh gas: positif bila gas memuai, negatif bila gas dimampatkan.',
      ],
      formulas: ['ΔU = Q − W'],
    },
    {
      heading: 'Diagram P–V dan usaha',
      body: [
        'Usaha yang dilakukan gas saat volumenya berubah sedikit adalah tekanan kali perubahan volume. Di diagram P–V, usaha adalah luas di bawah kurva proses (daerah kuning pada simulasi). Memuai berarti usaha positif, dan memampat berarti usaha negatif.',
      ],
      formulas: ['W = ∫ P dV'],
    },
    {
      heading: 'Empat proses',
      body: [
        'Pada tiap proses, satu besaran dibuat tetap, dan hukum pertama menentukan ke mana kalor pergi.',
      ],
      steps: [
        { text: 'Isotermal (T tetap): energi dalam tidak berubah, jadi semua kalor menjadi usaha.', formula: 'ΔU = 0,   Q = W = n R T ln(V<sub>2</sub>/V<sub>1</sub>)' },
        { text: 'Isobarik (P tetap): sebagian kalor menaikkan energi dalam dan sebagian menjadi usaha.', formula: 'W = P (V<sub>2</sub> − V<sub>1</sub>),   ΔU = n C<sub>v</sub> ΔT,   Q = n C<sub>p</sub> ΔT' },
        { text: 'Isokhorik (V tetap): volume tidak berubah (piston dikunci), jadi tidak ada usaha dan semua kalor menjadi energi dalam.', formula: 'W = 0,   Q = ΔU = n C<sub>v</sub> ΔT' },
        { text: 'Adiabatik (Q = 0): tidak ada kalor masuk atau keluar, jadi usaha diambil dari energi dalam. Gas yang memuai mendingin, dan gas yang dimampatkan memanas.', formula: 'W = −ΔU = (P<sub>1</sub>V<sub>1</sub> − P<sub>2</sub>V<sub>2</sub>) / (γ − 1),   P V<sup>γ</sup> = tetap,   T V<sup>γ−1</sup> = tetap' },
      ],
    },
    {
      heading: 'Contoh dari simulasi',
      body: [
        '1 mol gas monoatomik pada 300 K dan 20 L memuai menjadi 40 L (r = 2,0).',
      ],
      steps: [
        { text: 'Isotermal:', formula: 'W = Q = 1 · 8,314 · 300 · ln 2 = 1729 J ≈ 1,73 kJ,   ΔU = 0' },
        { text: 'Isobarik: suhunya naik menjadi 600 K, jadi', formula: 'ΔU = 1 · 12,47 · 300 = 3741 J,   W = 2494 J,   Q = 6236 J' },
        { text: 'Adiabatik: dengan γ = 5/3, suhu akhir T<sub>2</sub> = 300 · 2<sup>−2/3</sup> = 189 K, sehingga', formula: 'W = −ΔU = 1385 J,   Q = 0' },
        { text: 'Untuk pemuaian yang sama, usaha terbesar terjadi pada proses isobarik, dan adiabatik menghasilkan usaha paling kecil karena tekanannya turun lebih cepat.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Silinder menunjukkan piston yang bergerak dan gas yang berubah warna menurut suhunya; titik putih bergerak lebih cepat bila gas lebih panas. Pada diagram P–V, titik kuning berjalan di sepanjang kurva proses, daerah kuning adalah usaha, dan garis putus abu-abu adalah isoterm melalui keadaan awal sebagai pembanding. Tiga batang di bawah menunjukkan W, ΔU, dan Q (ke kanan positif, ke kiri negatif); selalu berlaku ΔU = Q − W. Pada proses isokhorik, rasio r mengubah tekanan, bukan volume.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Gas dianggap ideal dan prosesnya sangat pelan (kuasi-statis) sehingga dapat digambar sebagai kurva pada diagram P–V. Kalor jenis molar dianggap tetap: gas diatomik dianggap berputar tetapi tidak bergetar (di atas sekitar 500 K getaran molekul mulai berperan sehingga hasil sebenarnya menyimpang). Satu proses ditampilkan pada satu waktu; siklus mesin kalor, entropi, dan gas nyata tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Pilih isotermal lalu atur rasio 0,5 (gas dimampatkan). Apa tanda W dan Q? Ke mana kalornya pergi?',
    'Bandingkan isobarik dan isokhorik dengan gas yang sama. Mengapa kalor yang dibutuhkan untuk menaikkan suhu yang sama lebih besar pada isobarik?',
    'Pilih adiabatik dan ganti gas dari monoatomik ke diatomik. Suhu akhir dan usaha mana yang lebih besar? Hubungkan dengan γ.',
    'Pada adiabatik dengan rasio 2,0, Q = 0, tetapi suhu turun. Dari mana energi untuk usaha gas berasal?',
  ],
};

const manifest: ModuleManifest = {
  id: 'thermo',
  title: 'Kalor dan Termodinamika',
  summary: 'Lihat es dipanaskan menjadi air dan uap, kalor berpindah dari logam panas ke air (asas Black), dan gas dalam silinder pada empat proses (hukum pertama termodinamika).',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
