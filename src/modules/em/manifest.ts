import type { LevelConfig, ModuleManifest } from '@/core/types';

// Electromagnetic waves and spectrum module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Plane waves and a point source in vacuum only; no full Maxwell
// equations, polarization, reflection or refraction, real antennas, Doppler effect, or health claims. Spectrum band edges are a
// rounded convention. Numbers in the lessons come from core/physics/em.ts.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spectrum'),
  animated: false,
  sliders: [{ id: 'exponent', label: 'Pangkat 10 frekuensi (f = 10ˣ Hz)', kind: 'range', unit: '', min: 4, max: 22, step: 0.25, default: 14.75 }],
  lesson: [
    {
      heading: 'Satu keluarga gelombang',
      body: [
        'Gelombang radio, gelombang mikro di oven, cahaya yang kita lihat, sinar-X di rumah sakit, dan sinar gamma tampak seperti hal yang berbeda. Sebenarnya semuanya jenis gelombang yang sama: gelombang elektromagnetik. Yang membedakan hanya frekuensinya (jadi juga panjang gelombang dan energi fotonnya).',
        'Semua gelombang elektromagnetik menjalar dengan laju yang sama di ruang hampa, yaitu c = 299.792.458 m/s, kira-kira 3 × 10⁸ m/s. Gelombang radio, cahaya tampak, dan sinar-X menempuh jarak yang sama dalam waktu yang sama; tidak ada yang "lebih cepat" karena frekuensinya lebih tinggi.',
        'Gelombang elektromagnetik juga tidak memerlukan medium. Bunyi tidak dapat menjalar di ruang hampa, tetapi cahaya Matahari sampai ke Bumi melewati ruang hampa antara Matahari dan Bumi. Penjelasan lebih dalam ada di tingkat Menengah.',
      ],
      formulas: ['c = 299.792.458 m/s ≈ 3 × 10<sup>8</sup> m/s'],
    },
    {
      heading: 'Frekuensi dan panjang gelombang',
      body: [
        'Gelombang elektromagnetik berosilasi sebanyak f kali per detik (frekuensi f, satuan hertz, Hz). Dalam satu osilasi, gelombang menjalar sejauh satu panjang gelombang λ. Jadi laju = panjang gelombang × frekuensi:',
      ],
      formulas: ['c = λ f &nbsp;&nbsp;⟹&nbsp;&nbsp; λ = c / f'],
      steps: [
        { text: 'Oven gelombang mikro, f = 2,45 GHz = 2,45 × 10⁹ Hz:', formula: 'λ = 299.792.458 / (2,45 × 10<sup>9</sup>) = 0,1224 m ≈ 12,2 cm' },
        { text: 'Radio FM, f = 100 MHz = 10⁸ Hz:', formula: 'λ = 299.792.458 / 10<sup>8</sup> = 2,998 m ≈ 3,00 m' },
        { text: 'Cahaya hijau, f = 5,6 × 10¹⁴ Hz:', formula: 'λ = 299.792.458 / (5,6 × 10<sup>14</sup>) = 5,35 × 10<sup>−7</sup> m = 535 nm' },
        { text: 'Makin tinggi frekuensi, makin pendek panjang gelombang. Satuan panjang yang praktis berganti-ganti: km, m, mm, μm (10⁻⁶ m), nm (10⁻⁹ m), pm (10⁻¹² m), dan fm (10⁻¹⁵ m); layar memilihnya otomatis.' },
      ],
    },
    {
      heading: 'Mengapa skala logaritmik?',
      body: [
        'Frekuensi spektrum membentang dari ribuan hertz sampai lebih dari 10²⁰ hertz, selisih lebih dari enam belas kali lipat sepuluh. Pada sumbu biasa, hampir semua pita akan menumpuk di satu titik. Karena itu sumbu dibuat logaritmik: tiap langkah ke kanan adalah 10 kali lipat. Slider mengatur pangkat x pada f = 10ˣ Hz; misalnya x = 8 berarti f = 10⁸ Hz = 100 MHz.',
        'Pada gambar, lebar tiap pita menunjukkan berapa pangkat sepuluh yang dicakupnya, bukan seberapa "banyak" gelombangnya. Cahaya tampak hanya mencakup sekitar 0,27 dari 18 langkah pangkat 10 pada sumbu ini, jadi sangat sempit.',
      ],
    },
    {
      heading: 'Pita-pita spektrum',
      body: [
        'Spektrum dibagi menjadi pita menurut frekuensinya. Pembagian yang dipakai di sini dibulatkan sebagai berikut:',
      ],
      formulas: [
        'Radio: di bawah 300 MHz<br>Gelombang mikro: 300 MHz sampai 300 GHz<br>Inframerah: 300 GHz sampai 400 THz<br>Cahaya tampak: 400 sampai 750 THz<br>Ultraungu: 750 THz sampai 30 PHz<br>Sinar-X: 30 PHz sampai 30 EHz<br>Sinar gamma: di atas 30 EHz',
      ],
      steps: [
        { text: 'Batas antarpita adalah konvensi, bukan batas yang dibuat alam. Gelombang di dekat batas tidak berubah sifatnya tiba-tiba; ia hanya berpindah nama.' },
        { text: 'Buku dan lembaga yang berbeda memakai batas yang sedikit berbeda, dan beberapa pita bertumpang tindih. Sinar-X dan sinar gamma, misalnya, sering dibedakan menurut asalnya (dari elektron atau dari inti atom), sehingga rentang frekuensinya dapat saling menutupi.' },
        { text: 'Oven mikro dan Wi-Fi berada di pita yang sama karena frekuensinya sama-sama sekitar 2,4 GHz; gelombang itu sama jenisnya dengan cahaya, hanya jauh lebih rendah frekuensinya.' },
      ],
    },
    {
      heading: 'Contoh pemakaian tiap pita',
      body: [
        'Daftar ini hanya sebagian kecil dari pemakaian tiap pita dan tidak menilai apa pun tentang keamanan.',
        'Radio: siaran radio AM dan FM dan komunikasi radio. Menurut batas yang dipakai di sini (300 MHz), siaran televisi digital UHF sudah termasuk gelombang mikro. Gelombang mikro: oven mikro (2,45 GHz), Wi-Fi (sekitar 2,4 GHz dan 5 GHz), radar, dan komunikasi satelit. Inframerah: remote kontrol dan kamera termal. Cahaya tampak: penglihatan. Ultraungu: lampu ultraungu dan sebagian dari sinar Matahari. Sinar-X: pencitraan medis (rontgen). Sinar gamma: berasal dari inti atom dan dari peristiwa astronomi.',
      ],
    },
    {
      heading: 'Energi foton',
      body: [
        'Gelombang elektromagnetik juga dapat dipandang sebagai aliran partikel energi yang disebut foton. Energi satu foton bergantung pada frekuensi saja:',
      ],
      formulas: ['E = h f', 'h = 6,626 × 10<sup>−34</sup> J·s,&nbsp; 1 eV = 1,602 × 10<sup>−19</sup> J'],
      steps: [
        { text: 'Cahaya hijau 5,6 × 10¹⁴ Hz:', formula: 'E = 6,626 × 10<sup>−34</sup> × 5,6 × 10<sup>14</sup> = 3,71 × 10<sup>−19</sup> J = 2,32 eV' },
        { text: 'Oven mikro 2,45 GHz:', formula: 'E = 6,626 × 10<sup>−34</sup> × 2,45 × 10<sup>9</sup> = 1,62 × 10<sup>−24</sup> J = 1,01 × 10<sup>−5</sup> eV' },
        { text: 'Energi foton naik tepat sebanding dengan f: frekuensi 10 kali lebih tinggi berarti energi foton 10 kali lebih besar. Elektronvolt (eV) adalah satuan yang praktis untuk energi sekecil ini.' },
        {
          text: 'Energi foton hanyalah satu hal di antara banyak hal yang menentukan bagaimana gelombang berinteraksi dengan suatu benda. Jumlah foton (intensitas atau daya), bahan yang dikenai, dan lamanya juga berperan. Karena itu nama pita atau energi foton saja tidak cukup untuk menilai aman atau tidaknya suatu gelombang, dan modul ini tidak memberi penilaian keselamatan. Untuk soal keselamatan, rujuklah standar resmi dan ahli yang berwenang.',
        },
      ],
    },
    {
      heading: 'Cahaya tampak dan warna',
      body: [
        'Mata kita hanya peka pada pita yang sempit, kira-kira 400 sampai 750 THz (panjang gelombang sekitar 750 sampai 400 nm di ruang hampa). Di dalamnya, frekuensi yang lebih rendah tampak merah dan frekuensi yang lebih tinggi tampak ungu. Nama warna di layar dikaitkan dengan panjang gelombang secara kira-kira: ungu di bawah 450 nm, biru 450 sampai 495 nm, hijau 495 sampai 570 nm, kuning 570 sampai 590 nm, jingga 590 sampai 620 nm, dan merah di atas 620 nm. Batas warna ini juga konvensi dan tidak tegas.',
        'Saat cahaya masuk ke kaca atau air, panjang gelombangnya berubah tetapi frekuensinya tetap. Karena itu warna dikaitkan dengan frekuensi, bukan dengan panjang gelombang di medium apa pun. Angka panjang gelombang di modul ini hanya untuk ruang hampa (di udara hampir sama).',
      ],
    },
    {
      heading: 'Seberapa panjang λ dibanding benda sehari-hari?',
      body: [
        'Layar membandingkan panjang gelombang dengan beberapa ukuran yang dibulatkan: jarak lari maraton (42 km), lapangan sepak bola (sekitar 100 m), bus besar (sekitar 12 m), tinggi orang dewasa (sekitar 1,7 m), telapak tangan (sekitar 10 cm), kuku jari (sekitar 1 cm), kertas (sekitar 0,1 mm), sel darah merah (sekitar 7 μm), bakteri kecil (sekitar 1 μm), virus (orde 100 nm), atom (sekitar 0,1 nm), dan inti atom (orde 10 fm). Perbandingan ini hanya untuk membayangkan orde besarnya; ukuran benda sebenarnya bervariasi.',
        'Contoh: gelombang radio FM 100 MHz panjangnya sekitar 3 m, kira-kira 1,8 kali tinggi orang dewasa. Cahaya hijau 535 nm kira-kira setengah ukuran bakteri kecil.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'x = 8 (f = 100 MHz), pita radio:', formula: 'λ = 2,998 m,&nbsp; E = 4,14 × 10<sup>−7</sup> eV' },
        { text: 'x = 9,5 (f = 3,16 GHz), gelombang mikro:', formula: 'λ = 94,8 mm' },
        { text: 'x = 14,75 (f = 5,62 × 10¹⁴ Hz), cahaya hijau:', formula: 'λ = 533 nm,&nbsp; E = 2,33 eV' },
        { text: 'x = 18 (f = 10¹⁸ Hz), sinar-X:', formula: 'λ = 300 pm,&nbsp; E = 4.140 eV (≈ 4,14 keV)' },
        { text: 'Frekuensi 5,6 × 10¹⁴ Hz (hijau) berada di antara x = 14,5 dan x = 14,75 pada slider; hitungan di atas memberi 535 nm.' },
      ],
    },
  ],
  tryThis: [
    'Setel x = 8 (100 MHz, kira-kira frekuensi siaran FM). Berapa panjang gelombangnya, dan berapa kali tinggi orang dewasa? (sekitar 3 m, kira-kira 1,8 kali)',
    'Geser dari x = 14,5 ke x = 15,0 lewat 14,75. Kamu melewati inframerah, cahaya tampak, lalu ultraungu. Apakah ada "loncatan jenis" gelombang? (Tidak: hanya frekuensi yang berubah.)',
    'Pada langkah 0,25, hanya x = 14,75 yang jatuh di pita cahaya tampak. Mengapa pita ini begitu sempit pada gambar? Hitung lebarnya dalam pangkat sepuluh dari 4 × 10¹⁴ Hz sampai 7,5 × 10¹⁴ Hz.',
    'Bandingkan energi foton di x = 14,75 (2,33 eV) dan x = 18 (4,14 keV). Berapa kali lipat? Cocokkan dengan 10 pangkat selisih x (10³·²⁵ ≈ 1,8 × 10³).',
    'Setel x = 9,5 dan baca pitanya. Gelombang ini disebut gelombang mikro; apa yang sama dan apa yang beda dibanding cahaya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/wave'),
  sliders: [
    {
      id: 'source',
      label: 'Sumber gelombang',
      kind: 'choice',
      options: [
        { value: 'fm', label: 'Radio FM (100 MHz)' },
        { value: 'mikro', label: 'Oven mikro dan Wi-Fi (2,45 GHz)' },
        { value: 'hijau', label: 'Cahaya hijau (5,6 × 10¹⁴ Hz)' },
      ],
      default: 'hijau',
    },
    { id: 'e0', label: 'Amplitudo medan listrik (E₀)', kind: 'range', unit: 'V/m', min: 10, max: 1000, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Gelombang yang terbuat dari medan',
      body: [
        'Gelombang tali terbuat dari tali yang bergerak, gelombang bunyi dari udara yang bergerak. Gelombang elektromagnetik terbuat dari medan listrik E dan medan magnet B yang berosilasi. Medan listrik yang berubah menimbulkan medan magnet, dan medan magnet yang berubah menimbulkan medan listrik; keduanya saling menopang dan menjalar. Hubungan ini dirumuskan Maxwell dalam persamaan-persamaannya (di sini hanya disebut, tidak diturunkan).',
        'Karena yang bergetar adalah medan, bukan benda, gelombang elektromagnetik tidak memerlukan medium. Ia menjalar di ruang hampa, itulah sebabnya cahaya Matahari dapat tiba di Bumi.',
      ],
    },
    {
      heading: 'E dan B: tegak lurus dan sefase',
      body: [
        'Di dalam gelombang bidang, medan listrik, medan magnet, dan arah jalar saling tegak lurus. Pada gambar, E digambar tegak (biru), arah jalar ke kanan, dan B (jingga) digambar miring ke kiri bawah, yang berarti arahnya keluar dari layar ke arah kita saat E menunjuk ke atas. Dengan susunan ini arah jalar (ke kanan) searah dengan E × B.',
        'E dan B sefase: keduanya mencapai puncak, melewati nol, dan mencapai lembah pada tempat dan saat yang sama. Keduanya tidak bergantian (seperti ayunan yang energinya berpindah dari satu bentuk ke bentuk lain). Bila E sedang nol di suatu titik, B di titik itu juga nol; bila E maksimum, B juga maksimum.',
      ],
      formulas: ['E(x, t) = E<sub>0</sub> sin(k x − ω t)', 'B(x, t) = B<sub>0</sub> sin(k x − ω t)', 'k = 2π / λ,&nbsp; ω = 2π f'],
    },
    {
      heading: 'Besaran gelombang',
      body: [
        'Satu panjang gelombang λ adalah jarak antara dua puncak yang berurutan. Waktu yang dibutuhkan satu osilasi adalah periode T. Laju gelombang adalah c:',
      ],
      formulas: ['c = λ f,&nbsp; T = 1 / f'],
      steps: [
        { text: 'Radio FM, f = 100 MHz:', formula: 'λ = 2,998 m ≈ 3,00 m,&nbsp; T = 1 / 10<sup>8</sup> = 10 ns' },
        { text: 'Oven mikro, f = 2,45 GHz:', formula: 'λ = 12,2 cm,&nbsp; T = 0,408 ns = 408 ps' },
        { text: 'Cahaya hijau, f = 5,6 × 10¹⁴ Hz:', formula: 'λ = 535 nm,&nbsp; T = 1,79 fs (1 fs = 10<sup>−15</sup> s)' },
        { text: 'Periode sebenarnya (nanodetik sampai femtodetik) terlalu singkat untuk dilihat, jadi gambar diperlambat: satu osilasi digambar 3 detik. Angka yang ditulis di layar adalah angka sebenarnya.' },
      ],
    },
    {
      heading: 'Dari mana c? Dari tetapan listrik dan magnet',
      body: [
        'Laju gelombang elektromagnetik di ruang hampa dihitung dari dua tetapan alam: permitivitas vakum ε₀ (sifat listrik) dan permeabilitas vakum μ₀ (sifat magnet). Maxwell menghitung nilai ini dan mendapati hasilnya sangat dekat dengan laju cahaya yang telah diukur. Dari sinilah disimpulkan bahwa cahaya adalah gelombang elektromagnetik.',
      ],
      formulas: ['c = 1 / √(μ<sub>0</sub> ε<sub>0</sub>)'],
      steps: [
        { text: 'Dengan μ₀ = 1,25664 × 10⁻⁶ N/A² dan ε₀ = 8,85419 × 10⁻¹² F/m:', formula: 'μ<sub>0</sub> ε<sub>0</sub> = 1,11265 × 10<sup>−17</sup> s²/m²' },
        { text: 'Akar kuadrat, lalu kebalikannya:', formula: '√(μ<sub>0</sub> ε<sub>0</sub>) = 3,33564 × 10<sup>−9</sup> s/m,&nbsp; c = 1 / 3,33564 × 10<sup>−9</sup> = 2,99792 × 10<sup>8</sup> m/s' },
        { text: 'Layar menampilkan 1 / √(μ₀ ε₀) dibulatkan ke m/s; hasilnya sama dengan λ f pada daftar angka. Kedua jalan memberi laju yang sama untuk semua sumber.' },
      ],
    },
    {
      heading: 'Amplitudo B₀ dan amplitudo E₀',
      body: [
        'Di ruang hampa, amplitudo medan magnet B₀ dan medan listrik E₀ terkait oleh c. Satuan: (V/m) dibagi (m/s) sama dengan tesla (T).',
      ],
      formulas: ['B<sub>0</sub> = E<sub>0</sub> / c'],
      steps: [
        { text: 'Untuk E₀ = 100 V/m:', formula: 'B<sub>0</sub> = 100 / 299.792.458 = 3,34 × 10<sup>−7</sup> T = 0,334 μT' },
        { text: 'B₀ tampak sangat kecil karena c sangat besar; ini bukan berarti medan magnetnya "lemah" dalam arti energinya. Pada gelombang ini, energi yang tersimpan pada medan listrik dan medan magnet sama besar.' },
      ],
    },
    {
      heading: 'Intensitas gelombang',
      body: [
        'Intensitas I adalah daya yang melewati satu satuan luas tegak lurus arah jalar (satuan W/m²), dirata-ratakan terhadap waktu. Rata-rata sin² adalah ½, itulah asal faktor ½:',
      ],
      formulas: ['I = ½ ε<sub>0</sub> c E<sub>0</sub>²'],
      steps: [
        { text: 'Untuk E₀ = 100 V/m, dengan ε₀ c = 8,854 × 10⁻¹² × 2,998 × 10⁸ = 2,654 × 10⁻³ (satuan SI):', formula: 'I = ½ × 2,654 × 10<sup>−3</sup> × 100² = 13,27 W/m²' },
        { text: 'Karena I sebanding dengan E₀², E₀ dua kali lebih besar membuat I empat kali lebih besar: E₀ = 10, 100, dan 1000 V/m memberi I = 0,133; 13,3; dan 1.327 W/m².' },
        { text: 'Dalam rumus ini I tidak bergantung pada f. Jumlah foton per detik per m² adalah I / (h f), jadi pada I yang sama gelombang berfrekuensi lebih tinggi membawa lebih sedikit foton, masing-masing dengan energi lebih besar. Sekali lagi, ini bukan penilaian keselamatan; modul ini tidak menilai dampak kesehatan gelombang elektromagnetik.' },
      ],
    },
    {
      heading: 'Cara membaca gambar',
      body: [
        'Gambar bersifat skema. Ia selalu memperlihatkan sekitar 2,5 panjang gelombang dan tinggi E dan B yang tetap, apa pun sumbernya dan berapa pun E₀. Tinggi gambar tidak mengikuti E₀ dan B₀; nilai sebenarnya ada di daftar angka di bawah gambar. Yang berubah menurut sumber hanyalah angka (f, λ, T), bukan bentuk gambar.',
        'Perhatikan juga: yang berjalan ke kanan adalah pola gelombangnya; medan di tiap titik pada sumbu hanya naik turun di tempatnya.',
      ],
    },
  ],
  tryThis: [
    'Pilih Radio FM, lalu Cahaya hijau. Bandingkan λ dan T. Apakah c = λ f tetap 299.792.458 m/s? (Ya, untuk semua sumber.)',
    'Naikkan E₀ dari 100 ke 200 V/m. Berapa kali lipat B₀ dan I menjadi? (B₀ menjadi 2 kali, I menjadi 4 kali: 13,27 W/m² menjadi 53,09 W/m².)',
    'Ubah E₀ lalu perhatikan gambar. Mengapa tinggi gambar tidak berubah? (Gambar skema; nilai sebenarnya ada di angka.)',
    'Amati gambar: adakah saat E nol sementara B maksimum di titik yang sama? (Tidak: E dan B sefase.)',
    'Pilih Oven mikro dan baca T dalam ps. Dalam satu detik ada berapa osilasi? (2,45 × 10⁹, sama dengan f.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/source'),
  animated: true,
  sliders: [
    { id: 'power', label: 'Daya sumber (P)', kind: 'range', unit: 'W', min: 10, max: 1000, step: 10, default: 100 },
    { id: 'distance', label: 'Jarak dari sumber (r)', kind: 'range', unit: 'm', min: 1, max: 50, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Sumber titik dan daya',
      body: [
        'Sumber titik adalah sumber yang sangat kecil dan memancarkan gelombang elektromagnetik sama kuat ke segala arah di ruang hampa. Daya P (satuan watt, W = J/s) adalah energi yang dipancarkan per detik. Model ini ideal: tidak ada antena yang memancar benar-benar sama kuat ke segala arah, dan di sini tidak ada medium yang menyerap gelombang.',
        'Tekan Mulai untuk melihat cahaya mengalir keluar dari sumber. Kotak putih ikut bergerak bersama cahaya: luasnya tumbuh seperti r², sedangkan titik putih pada grafik turun seperti 1/r². Geser gambar untuk melihatnya dari arah lain.',
      ],
    },
    {
      heading: 'Intensitas turun seperti 1/r²',
      body: [
        'Daya yang dipancarkan tersebar merata pada permukaan bola yang berpusat di sumber. Karena tidak ada energi yang hilang (ruang hampa), daya total yang melewati bola mana pun sama dengan P. Makin jauh jaraknya, makin luas bolanya, jadi makin kecil daya per luas.',
      ],
      formulas: ['I = P / A = P / (4π r²)'],
      steps: [
        { text: 'Luas permukaan bola berjari-jari r adalah 4πr². Pada r = 5 m, A = 4π × 25 = 314,2 m².' },
        { text: 'Untuk P = 100 W dan r = 5 m:', formula: 'I = 100 / (4π × 5<sup>2</sup>) = 0,318 W/m²' },
        { text: 'Untuk r dua kali lebih besar (10 m), luas bola 4 kali lebih besar, jadi:', formula: 'I = 100 / (4π × 10<sup>2</sup>) = 0,0796 W/m² = ¼ × 0,318 W/m²' },
        { text: 'Intensitas turun menjadi seperempat, bukan setengah. Itu sebabnya sketsa menunjukkan luas A di jarak r dan 4A di jarak 2r untuk berkas yang sama: tinggi garis di sketsa menjadi dua kali (sisi dua kali) dan luasnya empat kali.' },
      ],
    },
    {
      heading: 'Amplitudo medan pada jarak r',
      body: [
        'Di titik yang jauh dibanding panjang gelombang dan ukuran sumber, gelombang kira-kira berbentuk gelombang bidang, sehingga rumus tingkat Menengah berlaku: I = ½ ε₀ c E₀². Dibalik:',
      ],
      formulas: ['E<sub>0</sub> = √(2 I / (ε<sub>0</sub> c)),&nbsp; B<sub>0</sub> = E<sub>0</sub> / c'],
      steps: [
        { text: 'Untuk I = 0,3183 W/m² (P = 100 W, r = 5 m):', formula: 'E<sub>0</sub> = √(2 × 0,3183 / 2,654 × 10<sup>−3</sup>) = 15,5 V/m' },
        { text: 'Lalu:', formula: 'B<sub>0</sub> = 15,49 / 299.792.458 = 5,17 × 10<sup>−8</sup> T = 51,7 nT' },
        { text: 'Karena I turun seperempat saat r dua kali, dan E₀ sebanding dengan √I, amplitudo E₀ dan B₀ turun menjadi setengah (E₀ sebanding dengan 1/r).' },
      ],
    },
    {
      heading: 'Waktu tempuh cahaya',
      body: [
        'Gelombang elektromagnetik menjalar dengan laju c, jadi waktu untuk menempuh jarak d adalah t = d / c. Pada jarak beberapa meter waktunya hanya nanodetik. Pada jarak astronomi, waktu itu terasa:',
      ],
      formulas: ['t = d / c'],
      steps: [
        { text: 'r = 5 m:', formula: 't = 5 / 299.792.458 = 16,7 ns' },
        { text: 'Bulan, jarak rata-rata sekitar 384.400 km = 3,844 × 10⁸ m (jaraknya berubah karena orbitnya lonjong):', formula: 't = 3,844 × 10<sup>8</sup> / 299.792.458 = 1,28 s' },
        { text: 'Matahari, 1 satuan astronomi (AU) = 1,495978707 × 10¹¹ m:', formula: 't = 1,495978707 × 10<sup>11</sup> / 299.792.458 = 499,0 s ≈ 8 menit 19 detik' },
        { text: 'Jadi kita melihat Bulan sebagaimana 1,28 detik yang lalu dan Matahari sebagaimana sekitar 8 menit 19 detik yang lalu.' },
      ],
    },
    {
      heading: 'Cara membaca layar dan batas model',
      body: [
        'Kurva menunjukkan I terhadap r dari 0,6 kali sampai 2,4 kali jarak yang dipilih; sumbunya dipilih agar muat, jadi rentangnya ikut berubah bersama r. Titik oranye adalah I di r, titik abu-abu I di 2r, tepat seperempatnya. Sketsa di atas memakai perbandingan jarak 1 : 2 yang benar, tetapi bukan skala meter.',
        'Batas model: sumber titik di ruang hampa, memancar sama ke segala arah, tanpa pola antena, tanpa penyerapan, dan E dan B tetap sefase dan tegak lurus seperti di tingkat Menengah. Modul ini tidak menilai keamanan paparan gelombang; angka intensitas dan amplitudo di sini bukan batas keselamatan. Untuk itu rujuklah standar resmi dan ahli.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'P = 10 W, r = 1 m:', formula: 'I = 0,796 W/m²,&nbsp; E<sub>0</sub> = 24,5 V/m,&nbsp; B<sub>0</sub> = 81,7 nT,&nbsp; t = 3,34 ns' },
        { text: 'P = 1000 W, r = 50 m:', formula: 'I = 0,0318 W/m²,&nbsp; E<sub>0</sub> = 4,90 V/m,&nbsp; B<sub>0</sub> = 16,3 nT,&nbsp; t = 167 ns' },
        { text: 'P = 100 W: intensitas turun di bawah 0,1 W/m² mulai r = 9 m (I = 0,0982 W/m²); pada r = 8 m masih 0,124 W/m².' },
      ],
    },
  ],
  tryThis: [
    'Setel P = 100 W, r = 5 m lalu ubah r menjadi 10 m. Berapa kali lipat I berubah? (Menjadi ¼: 0,318 menjadi 0,0796 W/m².)',
    'Pada r = 5 m, naikkan P dari 100 W ke 200 W. Berapa kali I dan E₀ berubah? (I menjadi 2 kali; E₀ menjadi √2 ≈ 1,41 kali, dari 15,5 menjadi 21,9 V/m.)',
    'Dengan P = 100 W, cari jarak terkecil agar I di bawah 0,1 W/m². (r = 9 m.)',
    'Setel r = 50 m dan baca waktu tempuhnya. Bandingkan dengan 1,28 s untuk Bulan. (167 ns; Bulan sekitar 7,7 juta kali lebih lama.)',
    'Amati titik oranye dan abu-abu di grafik pada beberapa r. Apakah I(2r) selalu tepat seperempat I(r), berapa pun P?',
  ],
};

const manifest: ModuleManifest = {
  id: 'em',
  title: 'Gelombang Elektromagnetik dan Spektrum',
  summary: 'Radio, cahaya, dan sinar-X adalah gelombang yang sama: spektrum, medan listrik dan magnet, serta intensitas dari sumber titik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
